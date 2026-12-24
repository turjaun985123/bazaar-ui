/**
 * bz-market-header — Sticky marketplace top bar with brand, search slot,
 * and wishlist / cart / account actions with count badges.
 *
 * Attributes:
 *   brand          Brand name shown when no logo is slotted (default "Bazaar")
 *   cart-count     Number shown on the cart badge (hidden at 0)
 *   wishlist-count Number shown on the wishlist badge (hidden at 0)
 *   account-label  Label for the account action (default "Account")
 * Slots:
 *   logo   Custom logo content (fallback: brand text)
 *   search Search field area (fallback: none)
 * Events:
 *   bz-cart-click, bz-wishlist-click, bz-account-click, bz-logo-click
 *   (detail: {})
 *
 * Usage:
 *   <script type="module" src="./components/market-header.js"></script>
 *   <bz-market-header brand="Bazaar" cart-count="3" wishlist-count="1">
 *     <bz-search-bar slot="search"></bz-search-bar>
 *   </bz-market-header>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class BzMarketHeader extends HTMLElement {
  static get observedAttributes() { return ['brand', 'cart-count', 'wishlist-count', 'account-label']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.shadowRoot) this.render(); }

  emit(name) { this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: {} })); }

  badge(count) {
    const n = Math.max(0, parseInt(count, 10) || 0);
    return n > 0 ? `<span class="badge" aria-hidden="true">${n > 99 ? '99+' : n}</span>` : '';
  }

  render() {
    const brand = this.getAttribute('brand') || 'Bazaar';
    const account = this.getAttribute('account-label') || 'Account';
    const cart = Math.max(0, parseInt(this.getAttribute('cart-count'), 10) || 0);
    const wish = Math.max(0, parseInt(this.getAttribute('wishlist-count'), 10) || 0);
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      header{position:sticky;top:0;z-index:50;background:var(--bz-surface,#fff);border-bottom:1px solid var(--bz-border,#e2e8f0);box-shadow:var(--bz-shadow,0 1px 3px rgba(15,23,42,.06))}
      .bar{display:flex;align-items:center;gap:16px;flex-wrap:wrap;max-width:1280px;margin:0 auto;padding:12px 16px}
      .logo{display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px 2px;cursor:pointer;font:inherit;color:inherit;border-radius:8px}
      .logo:focus-visible,.action:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      .brand{font-size:24px;font-weight:800;letter-spacing:-.02em;color:var(--bz-primary,#0f766e);line-height:1}
      .brand::after{content:".";color:var(--bz-accent,#f59e0b)}
      ::slotted([slot="logo"]){max-height:40px}
      .search{flex:1 1 220px;min-width:0}
      .actions{display:flex;align-items:center;gap:4px;margin-left:auto}
      .action{position:relative;display:inline-flex;flex-direction:column;align-items:center;gap:2px;min-width:56px;padding:7px 8px;background:none;border:0;border-radius:var(--bz-radius,12px);cursor:pointer;font:inherit;color:var(--bz-text,#0f172a);transition:background .15s ease,color .15s ease}
      .action:hover{background:var(--bz-surface-muted,#f1f5f9);color:var(--bz-primary,#0f766e)}
      .action svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      .label{font-size:11px;font-weight:600;line-height:1}
      .badge{position:absolute;top:2px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--bz-accent,#f59e0b);color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;line-height:1}
      @media (max-width:640px){.bar{gap:10px;padding:10px 12px}.search{order:3;flex-basis:100%}.action{min-width:48px}.label{display:none}.brand{font-size:21px}}
      @media (prefers-reduced-motion:reduce){.action{transition:none}}
    </style>
    <header>
      <div class="bar">
        <button class="logo" part="logo" aria-label="${esc(brand)} home">
          <slot name="logo"><span class="brand">${esc(brand)}</span></slot>
        </button>
        <div class="search"><slot name="search"></slot></div>
        <nav class="actions" aria-label="Account actions">
          <button class="action" data-act="wishlist" aria-label="Wishlist${wish ? `, ${wish} items` : ''}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8z"/></svg>
            <span class="label">Wishlist</span>${this.badge(wish)}
          </button>
          <button class="action" data-act="cart" aria-label="Cart${cart ? `, ${cart} items` : ''}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/></svg>
            <span class="label">Cart</span>${this.badge(cart)}
          </button>
          <button class="action" data-act="account" aria-label="${esc(account)}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.2 4.1-4.8 7.5-4.8s6.1 1.6 7.5 4.8"/></svg>
            <span class="label">${esc(account)}</span>
          </button>
        </nav>
      </div>
    </header>`;
    this.shadowRoot.querySelector('.logo').addEventListener('click', () => this.emit('bz-logo-click'));
    this.shadowRoot.querySelectorAll('.action').forEach((b) => {
      b.addEventListener('click', () => this.emit(`bz-${b.dataset.act}-click`));
    });
  }
}
if (!customElements.get('bz-market-header')) customElements.define('bz-market-header', BzMarketHeader);
