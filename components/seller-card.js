/**
 * bz-seller-card — shop / seller summary card with rating, response rate,
 * follower count and follow, chat and visit-shop actions.
 *
 * Attributes:
 *   name           Seller / shop name.
 *   avatar         Avatar image URL or data URI; initial letter fallback.
 *   rating         Average rating, 0–5.
 *   reviews        Review count.
 *   response-rate  Display string, e.g. "98%".
 *   followers      Display string, e.g. "12.4k".
 *   verified       Boolean; shows a verified badge beside the name.
 *   following      Boolean; follow button starts in the following state.
 *
 * Events:
 *   bz-follow-toggle  detail: { name, following }
 *   bz-chat-click     detail: { name }
 *   bz-shop-click     detail: { name }
 *
 * Usage:
 *   <script type="module" src="components/seller-card.js"></script>
 *   <bz-seller-card name="TechBazaar" rating="4.8" reviews="9320"
 *     response-rate="98%" followers="12.4k" verified></bz-seller-card>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const bool = (el, name) => el.hasAttribute(name) && el.getAttribute(name) !== 'false';

class BzSellerCard extends HTMLElement {
  static get observedAttributes() {
    return ['name', 'avatar', 'rating', 'reviews', 'response-rate',
      'followers', 'verified', 'following'];
  }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
  }

  render() {
    const name = this.getAttribute('name') || 'Seller';
    const avatar = this.getAttribute('avatar') || '';
    const rating = Math.max(0, Math.min(5, num(this.getAttribute('rating'))));
    const reviews = num(this.getAttribute('reviews'));
    const responseRate = this.getAttribute('response-rate') || '';
    const followers = this.getAttribute('followers') || '';
    const verified = bool(this, 'verified');
    const following = bool(this, 'following');
    const initial = (name.trim()[0] || 'S').toUpperCase();

    const stats = [
      rating ? `<span><strong>${rating.toFixed(1)}</strong> <span class="star" aria-hidden="true">★</span>${reviews ? ` (${reviews.toLocaleString('en-IN')})` : ''}</span>` : '',
      responseRate ? `<span><strong>${esc(responseRate)}</strong> response</span>` : '',
      followers ? `<span><strong>${esc(followers)}</strong> followers</span>` : '',
    ].filter(Boolean).join('<span class="dot" aria-hidden="true">·</span>');

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
      }
      * { box-sizing: border-box; }
      .card {
        display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;
        padding: 1rem 1.1rem; background: var(--bz-surface, #fff);
        color: var(--bz-text, #0f172a);
        border: 1px solid var(--bz-border, #e2e8f0);
        border-radius: var(--bz-radius, 12px);
        box-shadow: var(--bz-shadow, 0 1px 3px rgba(15, 23, 42, .08));
      }
      .avatar {
        width: 3.6rem; height: 3.6rem; border-radius: 50%; flex: 0 0 auto;
        object-fit: cover; display: block;
        border: 2px solid var(--bz-border, #e2e8f0);
      }
      .avatar-fallback {
        width: 3.6rem; height: 3.6rem; border-radius: 50%; flex: 0 0 auto;
        display: grid; place-items: center; font-size: 1.45rem; font-weight: 800;
        background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff);
      }
      .info { flex: 1 1 10rem; min-width: 0; }
      .name-row { display: flex; align-items: center; gap: .4rem; }
      .name {
        margin: 0; font-size: 1.05rem; font-weight: 700;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .verified {
        flex: 0 0 auto; width: 1.15rem; height: 1.15rem; border-radius: 50%;
        display: grid; place-items: center; font-size: .68rem; font-weight: 800;
        background: var(--bz-success, #16a34a); color: #fff;
      }
      .stats {
        display: flex; flex-wrap: wrap; align-items: center; gap: .45rem;
        margin-top: .3rem; font-size: .85rem; color: var(--bz-text-muted, #64748b);
      }
      .stats strong { color: var(--bz-text, #0f172a); }
      .star { color: var(--bz-accent, #f59e0b); }
      .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
      button {
        padding: .55rem 1rem; font: inherit; font-size: .9rem; font-weight: 700;
        border-radius: calc(var(--bz-radius, 12px) - 4px); cursor: pointer;
        transition: background .15s ease, color .15s ease, border-color .15s ease;
      }
      .follow {
        border: 1.5px solid var(--bz-primary, #0f766e);
        background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff);
      }
      .follow:hover { background: var(--bz-primary-hover, #115e59); }
      .follow[aria-pressed="true"] {
        background: var(--bz-surface, #fff); color: var(--bz-primary, #0f766e);
      }
      .ghost {
        border: 1.5px solid var(--bz-border, #e2e8f0);
        background: var(--bz-surface, #fff); color: var(--bz-text, #0f172a);
      }
      .ghost:hover { border-color: var(--bz-primary, #0f766e); color: var(--bz-primary, #0f766e); }
      button:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }
    </style>
    <div class="card">
      ${avatar
        ? `<img class="avatar" src="${esc(avatar)}" alt="${esc(name)} logo">`
        : `<span class="avatar-fallback" aria-hidden="true">${esc(initial)}</span>`}
      <div class="info">
        <div class="name-row">
          <h3 class="name">${esc(name)}</h3>
          ${verified ? '<span class="verified" role="img" aria-label="Verified seller" title="Verified seller">✓</span>' : ''}
        </div>
        ${stats ? `<div class="stats">${stats}</div>` : ''}
      </div>
      <div class="actions">
        <button class="follow" type="button" aria-pressed="${following}">
          ${following ? 'Following' : 'Follow'}
        </button>
        <button class="ghost chat" type="button">Chat</button>
        <button class="ghost shop" type="button">Visit Shop</button>
      </div>
    </div>`;

    const root = this.shadowRoot;
    root.querySelector('.follow').addEventListener('click', () => {
      const next = !bool(this, 'following');
      if (next) this.setAttribute('following', ''); else this.removeAttribute('following');
      this.emit('bz-follow-toggle', { name, following: next });
    });
    root.querySelector('.chat').addEventListener('click', () => this.emit('bz-chat-click', { name }));
    root.querySelector('.shop').addEventListener('click', () => this.emit('bz-shop-click', { name }));
  }
}

if (!customElements.get('bz-seller-card')) customElements.define('bz-seller-card', BzSellerCard);
