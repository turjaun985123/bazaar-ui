/**
 * bz-rating-stars — star rating display, or an interactive rating input
 * with hover preview and keyboard support.
 *
 * Attributes:
 *   value        Rating value, 0–max. Halves render as a partial fill.
 *   max          Maximum stars. Default 5.
 *   count        Review count shown in display mode as "(1,284)".
 *   interactive  Boolean; stars become selectable radio buttons.
 *   label        Accessible label. Default "Rating".
 *
 * Properties:
 *   value        Get/set the numeric rating value.
 *
 * Events:
 *   bz-rating-change  detail: { value }  (interactive mode only)
 *
 * Usage:
 *   <script type="module" src="components/rating-stars.js"></script>
 *   <bz-rating-stars value="4.5" count="1284"></bz-rating-stars>
 *   <bz-rating-stars interactive label="Rate this product"></bz-rating-stars>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const bool = (el, name) => el.hasAttribute(name) && el.getAttribute(name) !== 'false';

class BzRatingStars extends HTMLElement {
  static get observedAttributes() { return ['value', 'max', 'count', 'interactive', 'label']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._hover = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get value() { return num(this.getAttribute('value')); }
  set value(v) { this.setAttribute('value', String(v)); }
  get max() { return Math.max(1, Math.round(num(this.getAttribute('max'), 5))); }

  starHtml(fillPct) {
    return `<span class="star" aria-hidden="true"><span class="fill" style="width:${fillPct}%">★</span>★</span>`;
  }

  render() {
    const max = this.max;
    const value = Math.max(0, Math.min(max, this.value));
    const count = this.hasAttribute('count') ? num(this.getAttribute('count')) : null;
    const interactive = bool(this, 'interactive');
    const label = this.getAttribute('label') || 'Rating';
    const shown = this._hover ?? value;

    let stars = '';
    for (let i = 1; i <= max; i++) {
      const fill = Math.max(0, Math.min(1, shown - (i - 1))) * 100;
      stars += interactive
        ? `<button class="btn" type="button" role="radio" data-v="${i}"
             aria-checked="${Math.round(value) === i}" aria-label="${i} star${i > 1 ? 's' : ''}"
             tabindex="${(Math.round(value) || 1) === i ? '0' : '-1'}">${this.starHtml(fill)}</button>`
        : this.starHtml(fill);
    }

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: inline-block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
        color: var(--bz-text, #0f172a);
      }
      .wrap { display: inline-flex; align-items: center; gap: .45rem; }
      .stars { display: inline-flex; gap: .12rem; }
      .star { position: relative; display: inline-block; line-height: 1; font-size: 1.05rem;
              color: var(--bz-border, #e2e8f0); }
      .fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: var(--bz-accent, #f59e0b); }
      .meta { font-size: .85rem; color: var(--bz-text-muted, #64748b); }
      .meta strong { color: var(--bz-text, #0f172a); font-weight: 700; }
      .btn {
        padding: .1rem; border: 0; background: none; cursor: pointer; border-radius: 6px;
        transition: transform .12s ease;
      }
      .btn .star { font-size: 1.5rem; }
      .btn:hover { transform: scale(1.15); }
      .btn:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 1px; }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
    </style>
    ${interactive
      ? `<span class="wrap"><span class="stars" role="radiogroup" aria-label="${esc(label)}">${stars}</span>
           <span class="meta" aria-live="polite">${value ? `${value} / ${max}` : ''}</span></span>`
      : `<span class="wrap" role="img" aria-label="${esc(label)}: ${value} out of ${max}${count !== null ? `, ${count.toLocaleString('en-IN')} reviews` : ''}">
           <span class="stars">${stars}</span>
           <span class="meta"><strong>${value.toFixed(1)}</strong>${count !== null ? ` (${count.toLocaleString('en-IN')})` : ''}</span>
         </span>`}`;

    if (!interactive) return;
    const buttons = [...this.shadowRoot.querySelectorAll('.btn')];
    const commit = (v, focus = false) => {
      this._hover = null;
      this.setAttribute('value', String(v));
      this.dispatchEvent(new CustomEvent('bz-rating-change', {
        bubbles: true, composed: true, detail: { value: v },
      }));
      if (focus) this.shadowRoot.querySelector(`.btn[data-v="${v}"]`)?.focus();
    };
    buttons.forEach((btn) => {
      const v = num(btn.dataset.v);
      btn.addEventListener('click', () => commit(v));
      btn.addEventListener('mouseenter', () => { this._hover = v; this.paintPreview(); });
      btn.addEventListener('mouseleave', () => { this._hover = null; this.paintPreview(); });
      btn.addEventListener('focus', () => { this._hover = v; this.paintPreview(); });
      btn.addEventListener('blur', () => { this._hover = null; this.paintPreview(); });
      btn.addEventListener('keydown', (e) => {
        const cur = Math.round(value) || 0;
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(max, cur + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, cur - 1);
        else if (e.key === 'Home') next = 1;
        else if (e.key === 'End') next = max;
        if (next !== null) { e.preventDefault(); commit(next, true); }
      });
    });
  }

  /* Repaint fills for hover/focus preview without rebuilding (keeps focus). */
  paintPreview() {
    const max = this.max;
    const shown = this._hover ?? Math.max(0, Math.min(max, this.value));
    this.shadowRoot.querySelectorAll('.btn').forEach((btn, idx) => {
      const fill = Math.max(0, Math.min(1, shown - idx)) * 100;
      const el = btn.querySelector('.fill');
      if (el) el.style.width = `${fill}%`;
    });
  }
}

if (!customElements.get('bz-rating-stars')) customElements.define('bz-rating-stars', BzRatingStars);
