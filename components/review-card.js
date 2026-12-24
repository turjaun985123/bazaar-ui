/**
 * bz-review-card — a single customer review with star rating, verified
 * purchase marker and a one-time helpful vote toggle.
 *
 * Attributes:
 *   author         Reviewer name.
 *   avatar         Avatar image URL or data URI; initial letter fallback.
 *   rating         Rating given, 0–5.
 *   date           Display date string, e.g. "12 Dec 2026".
 *   title          Review headline.
 *   body           Review text (or use the default slot instead).
 *   helpful-count  Starting helpful vote count. Default 0.
 *   verified       Boolean; shows "Verified purchase".
 *
 * Slots:
 *   (default)  Review body content, used when no body attribute is set.
 *
 * Events:
 *   bz-helpful-vote  detail: { helpfulCount, voted }
 *
 * Usage:
 *   <script type="module" src="components/review-card.js"></script>
 *   <bz-review-card author="Ayesha R." rating="5" date="12 Dec 2026"
 *     title="Great sound" helpful-count="42" verified>
 *     Battery easily lasts the whole day.
 *   </bz-review-card>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const bool = (el, name) => el.hasAttribute(name) && el.getAttribute(name) !== 'false';

class BzReviewCard extends HTMLElement {
  static get observedAttributes() {
    return ['author', 'avatar', 'rating', 'date', 'title', 'body',
      'helpful-count', 'verified'];
  }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._voted = false; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  stars(rating) {
    let out = '';
    for (let i = 1; i <= 5; i++) {
      const fill = Math.max(0, Math.min(1, rating - (i - 1))) * 100;
      out += `<span class="star"><span class="fill" style="width:${fill}%">★</span>★</span>`;
    }
    return out;
  }

  render() {
    const author = this.getAttribute('author') || 'Anonymous';
    const avatar = this.getAttribute('avatar') || '';
    const rating = Math.max(0, Math.min(5, num(this.getAttribute('rating'))));
    const date = this.getAttribute('date') || '';
    const title = this.getAttribute('title') || '';
    const body = this.getAttribute('body') || '';
    const helpful = num(this.getAttribute('helpful-count')) + (this._voted ? 1 : 0);
    const verified = bool(this, 'verified');
    const initial = (author.trim()[0] || 'A').toUpperCase();

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
      }
      * { box-sizing: border-box; }
      .card {
        padding: 1rem 1.1rem; background: var(--bz-surface, #fff);
        color: var(--bz-text, #0f172a);
        border: 1px solid var(--bz-border, #e2e8f0);
        border-radius: var(--bz-radius, 12px);
        box-shadow: var(--bz-shadow, 0 1px 3px rgba(15, 23, 42, .08));
      }
      .head { display: flex; align-items: center; gap: .75rem; }
      .avatar {
        width: 2.6rem; height: 2.6rem; border-radius: 50%; flex: 0 0 auto;
        object-fit: cover; display: block; border: 1px solid var(--bz-border, #e2e8f0);
      }
      .avatar-fallback {
        width: 2.6rem; height: 2.6rem; border-radius: 50%; flex: 0 0 auto;
        display: grid; place-items: center; font-weight: 800;
        background: var(--bz-surface-muted, #f1f5f9); color: var(--bz-primary, #0f766e);
      }
      .who { min-width: 0; flex: 1; }
      .author { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .meta { font-size: .8rem; color: var(--bz-text-muted, #64748b); display: flex; flex-wrap: wrap; gap: .5rem; }
      .verified { color: var(--bz-success, #16a34a); font-weight: 600; }
      .stars { display: inline-flex; gap: .1rem; margin-top: .7rem; }
      .star { position: relative; line-height: 1; font-size: 1rem; color: var(--bz-border, #e2e8f0); }
      .fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: var(--bz-accent, #f59e0b); }
      .title { margin: .45rem 0 0; font-size: 1rem; font-weight: 700; }
      .body { margin: .4rem 0 0; line-height: 1.55; color: var(--bz-text, #0f172a); overflow-wrap: anywhere; }
      ::slotted(*) { margin: 0; }
      .foot { margin-top: .85rem; display: flex; align-items: center; gap: .6rem; }
      .helpful {
        padding: .42rem .9rem; font: inherit; font-size: .85rem; font-weight: 600;
        border: 1.5px solid var(--bz-border, #e2e8f0); cursor: pointer;
        border-radius: 999px; background: var(--bz-surface, #fff);
        color: var(--bz-text, #0f172a);
        transition: border-color .15s ease, color .15s ease, background .15s ease;
      }
      .helpful:hover { border-color: var(--bz-primary, #0f766e); color: var(--bz-primary, #0f766e); }
      .helpful[aria-pressed="true"] {
        border-color: var(--bz-primary, #0f766e);
        background: var(--bz-surface-muted, #f1f5f9);
        color: var(--bz-primary, #0f766e);
      }
      .helpful:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { .helpful { transition: none; } }
    </style>
    <article class="card">
      <div class="head">
        ${avatar
          ? `<img class="avatar" src="${esc(avatar)}" alt="">`
          : `<span class="avatar-fallback" aria-hidden="true">${esc(initial)}</span>`}
        <div class="who">
          <div class="author">${esc(author)}</div>
          <div class="meta">
            ${date ? `<span>${esc(date)}</span>` : ''}
            ${verified ? '<span class="verified">✓ Verified purchase</span>' : ''}
          </div>
        </div>
      </div>
      <div class="stars" role="img" aria-label="Rated ${rating} out of 5">${this.stars(rating)}</div>
      ${title ? `<h3 class="title">${esc(title)}</h3>` : ''}
      <div class="body">${body ? esc(body) : '<slot></slot>'}</div>
      <div class="foot">
        <button class="helpful" type="button" aria-pressed="${this._voted}">
          Helpful (${helpful.toLocaleString('en-IN')})
        </button>
      </div>
    </article>`;

    this.shadowRoot.querySelector('.helpful').addEventListener('click', () => {
      this._voted = !this._voted;
      const helpfulCount = num(this.getAttribute('helpful-count')) + (this._voted ? 1 : 0);
      this.render();
      this.dispatchEvent(new CustomEvent('bz-helpful-vote', {
        bubbles: true, composed: true,
        detail: { helpfulCount, voted: this._voted },
      }));
    });
  }
}

if (!customElements.get('bz-review-card')) customElements.define('bz-review-card', BzReviewCard);
