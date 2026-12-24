/**
 * bz-cart-drawer — Slide-in cart panel with backdrop, free-delivery progress,
 * slotted line items, empty state and checkout footer.
 *
 * Attributes:
 *   open                      Boolean; present = drawer open.
 *   subtotal                  Cart subtotal (number).
 *   currency                  Currency symbol (default "৳").
 *   free-shipping-threshold   Subtotal needed for free delivery (e.g. 1000).
 *   heading                   Panel heading (default "Your Cart").
 *
 * Slots:
 *   default                   Cart line items (light DOM children).
 *
 * Methods: show(), close(), toggle()
 *
 * Events:
 *   bz-drawer-open        {}
 *   bz-drawer-close       {}
 *   bz-checkout-click     { subtotal }
 *   bz-continue-shopping  {}
 *
 * Usage:
 *   <script type="module" src="./components/cart-drawer.js"></script>
 *   <bz-cart-drawer subtotal="2580" free-shipping-threshold="3000">
 *     <bz-cart-line-item name="Cotton Panjabi" price="1290" quantity="2"></bz-cart-line-item>
 *   </bz-cart-drawer>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class BzCartDrawer extends HTMLElement {
  static get observedAttributes() {
    return ['open', 'subtotal', 'currency', 'free-shipping-threshold', 'heading'];
  }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._prevOverflow = '';
    this._wasOpen = false;
    this._onKeydown = (e) => { if (e.key === 'Escape' && this.open) this.close(); };
  }
  get open() { return this.hasAttribute('open'); }
  set open(v) { v ? this.setAttribute('open', '') : this.removeAttribute('open'); }
  get subtotal() {
    const n = parseFloat(this.getAttribute('subtotal'));
    return Number.isFinite(n) ? n : 0;
  }
  money(n) {
    return `${this.getAttribute('currency') || '৳'}${Number(n || 0).toLocaleString('en-IN')}`;
  }
  connectedCallback() {
    this.render();
    document.addEventListener('keydown', this._onKeydown);
    if (this.open) this._syncOpen(true);
  }
  disconnectedCallback() {
    document.removeEventListener('keydown', this._onKeydown);
    if (this._wasOpen) document.body.style.overflow = this._prevOverflow;
  }
  attributeChangedCallback(name) {
    if (!this.shadowRoot.innerHTML) return;
    this.render();
    if (name === 'open') this._syncOpen();
  }
  show() { if (!this.open) this.setAttribute('open', ''); }
  close() { if (this.open) this.removeAttribute('open'); }
  toggle() { this.open ? this.close() : this.show(); }

  _syncOpen(initial = false) {
    const isOpen = this.open;
    if (isOpen && !this._wasOpen) {
      this._prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      this._wasOpen = true;
      if (!initial) this.dispatchEvent(new CustomEvent('bz-drawer-open', { bubbles: true, composed: true, detail: {} }));
      requestAnimationFrame(() => this.shadowRoot.querySelector('.close')?.focus());
    } else if (!isOpen && this._wasOpen) {
      document.body.style.overflow = this._prevOverflow;
      this._wasOpen = false;
      this.dispatchEvent(new CustomEvent('bz-drawer-close', { bubbles: true, composed: true, detail: {} }));
    }
  }
  _updateEmpty() {
    const slot = this.shadowRoot.querySelector('slot');
    const empty = this.shadowRoot.querySelector('.empty');
    const footer = this.shadowRoot.querySelector('.footer');
    if (!slot || !empty) return;
    const hasItems = slot.assignedElements().length > 0;
    empty.hidden = hasItems;
    if (footer) footer.hidden = !hasItems;
  }
  render() {
    const heading = this.getAttribute('heading') || 'Your Cart';
    const threshold = parseFloat(this.getAttribute('free-shipping-threshold'));
    const hasThreshold = Number.isFinite(threshold) && threshold > 0;
    const remaining = hasThreshold ? Math.max(0, threshold - this.subtotal) : 0;
    const pct = hasThreshold ? Math.min(100, Math.round((this.subtotal / threshold) * 100)) : 0;
    const unlocked = hasThreshold && remaining === 0;

    this.shadowRoot.innerHTML = `
    <style>
      :host{font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .overlay{position:fixed;inset:0;z-index:1000;visibility:hidden}
      :host([open]) .overlay{visibility:visible}
      .backdrop{position:absolute;inset:0;background:rgba(2,6,23,.52);opacity:0;transition:opacity .25s ease}
      :host([open]) .backdrop{opacity:1}
      .panel{position:absolute;top:0;right:0;height:100%;width:min(420px,100vw);background:var(--bz-surface,#fff);box-shadow:var(--bz-shadow,-16px 0 48px rgba(15,23,42,.22));display:flex;flex-direction:column;transform:translateX(105%);transition:transform .3s cubic-bezier(.32,.72,.24,1)}
      :host([open]) .panel{transform:none}
      header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid var(--bz-border,#e2e8f0)}
      h2{margin:0;font-size:19px;line-height:1.25}
      .close{border:0;background:var(--bz-surface-muted,#f1f5f9);color:var(--bz-text,#0f172a);width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:18px;display:grid;place-items:center;transition:background .15s}
      .close:hover{background:var(--bz-border,#e2e8f0)}
      .ship{padding:14px 20px;border-bottom:1px solid var(--bz-border,#e2e8f0);background:var(--bz-surface-muted,#f1f5f9)}
      .ship p{margin:0 0 9px;font-size:13.5px}
      .ship p strong{color:var(--bz-primary,#0f766e)}
      .ship.done p strong{color:var(--bz-success,#16a34a)}
      .bar{height:8px;border-radius:999px;background:var(--bz-border,#e2e8f0);overflow:hidden}
      .fill{height:100%;border-radius:inherit;background:var(--bz-accent,#f59e0b);transition:width .35s ease}
      .ship.done .fill{background:var(--bz-success,#16a34a)}
      .items{flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px}
      ::slotted(*){flex:none}
      .empty{text-align:center;padding:44px 12px;color:var(--bz-text-muted,#64748b)}
      .empty .icon{font-size:40px;line-height:1;margin-bottom:12px;color:var(--bz-border,#e2e8f0)}
      .empty h3{margin:0 0 6px;color:var(--bz-text,#0f172a);font-size:16px}
      .empty p{margin:0;font-size:14px}
      .footer{border-top:1px solid var(--bz-border,#e2e8f0);padding:16px 20px 20px;background:var(--bz-surface,#fff)}
      .subtotal{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;font-size:15px}
      .subtotal strong{font-size:19px}
      .note{margin:0 0 14px;font-size:12.5px;color:var(--bz-text-muted,#64748b)}
      .checkout{width:100%;border:0;border-radius:var(--bz-radius,12px);padding:14px 18px;background:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);font:inherit;font-weight:700;font-size:15.5px;cursor:pointer;transition:background .15s,transform .1s}
      .checkout:hover{background:var(--bz-primary-hover,#115e59)}
      .checkout:active{transform:scale(.99)}
      .continue{width:100%;margin-top:9px;border:1px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);padding:12px 18px;background:transparent;color:var(--bz-text,#0f172a);font:inherit;font-weight:600;cursor:pointer;transition:background .15s}
      .continue:hover{background:var(--bz-surface-muted,#f1f5f9)}
      button:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      [hidden]{display:none!important}
      @media (prefers-reduced-motion:reduce){.backdrop,.panel,.fill{transition:none}}
    </style>
    <div class="overlay" aria-hidden="${this.open ? 'false' : 'true'}">
      <div class="backdrop" data-backdrop></div>
      <aside class="panel" role="dialog" aria-modal="true" aria-label="${esc(heading)}">
        <header>
          <h2>${esc(heading)}</h2>
          <button class="close" type="button" aria-label="Close cart">✕</button>
        </header>
        ${hasThreshold ? `
        <div class="ship${unlocked ? ' done' : ''}">
          <p>${unlocked
            ? '<strong>You unlocked free delivery</strong> 🎉'
            : `Add <strong>${esc(this.money(remaining))}</strong> more for free delivery`}</p>
          <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progress to free delivery">
            <div class="fill" style="width:${pct}%"></div>
          </div>
        </div>` : ''}
        <div class="items">
          <slot></slot>
          <div class="empty" hidden>
            <div class="icon" aria-hidden="true">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Add some products and they will show up here.</p>
          </div>
        </div>
        <div class="footer">
          <div class="subtotal"><span>Subtotal</span><strong>${esc(this.money(this.subtotal))}</strong></div>
          <p class="note">Delivery and discounts are calculated at checkout.</p>
          <button class="checkout" type="button">Checkout</button>
          <button class="continue" type="button">Continue shopping</button>
        </div>
      </aside>
    </div>`;

    this.shadowRoot.querySelector('[data-backdrop]').addEventListener('click', () => this.close());
    this.shadowRoot.querySelector('.close').addEventListener('click', () => this.close());
    this.shadowRoot.querySelector('.checkout').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('bz-checkout-click', {
        bubbles: true, composed: true, detail: { subtotal: this.subtotal },
      }));
    });
    this.shadowRoot.querySelector('.continue').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('bz-continue-shopping', { bubbles: true, composed: true, detail: {} }));
      this.close();
    });
    const slot = this.shadowRoot.querySelector('slot');
    slot.addEventListener('slotchange', () => this._updateEmpty());
    this._updateEmpty();
  }
}
if (!customElements.get('bz-cart-drawer')) customElements.define('bz-cart-drawer', BzCartDrawer);
