/**
 * bz-empty-state — friendly placeholder for empty carts, searches, and lists.
 *
 * Attributes:
 *   heading    Heading text (default "Nothing here yet").
 *   message    Supporting text under the heading.
 *   cta-label  Optional call-to-action button label. Omit to hide the button.
 *   icon       Emoji or glyph shown in the medallion (default "🛒").
 *   dashed     Boolean; renders a dashed border instead of a solid one.
 *
 * Slots:
 *   default    Extra content rendered under the message (above the CTA).
 *
 * Methods: None.
 *
 * Events:
 *   bz-empty-cta  {}  Call-to-action button clicked.
 *
 * Usage:
 *   <script type="module" src="components/empty-state.js"></script>
 *   <bz-empty-state heading="Your cart is empty"
 *                   message="Add something you love and it will show up here."
 *                   cta-label="Start shopping" dashed></bz-empty-state>
 */
const esc = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

class BzEmptyState extends HTMLElement {
  static observedAttributes = ['heading', 'message', 'cta-label', 'icon', 'dashed'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#render();
  }

  #render() {
    const heading = this.getAttribute('heading') || 'Nothing here yet';
    const message = this.getAttribute('message') || '';
    const ctaLabel = this.getAttribute('cta-label') || '';
    const icon = this.getAttribute('icon') || '🛒';
    const dashed = this.hasAttribute('dashed');

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", sans-serif);
          color: var(--bz-text, #0f172a);
        }
        .wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
          padding: 40px 24px;
          background: var(--bz-surface, #fff);
          border: 1px ${dashed ? 'dashed' : 'solid'} var(--bz-border, #e2e8f0);
          border-radius: var(--bz-radius, 12px);
        }
        .medallion {
          width: 72px;
          height: 72px;
          display: grid;
          place-items: center;
          margin-bottom: 8px;
          border-radius: 999px;
          font-size: 34px;
          line-height: 1;
          background: var(--bz-surface-muted, #f1f5f9);
        }
        h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }
        p {
          margin: 0;
          max-width: 42ch;
          font-size: 14px;
          line-height: 1.55;
          color: var(--bz-text-muted, #64748b);
          overflow-wrap: anywhere;
        }
        p:empty { display: none; }
        .extra { margin-top: 6px; }
        .extra:empty { display: none; }
        button {
          margin-top: 14px;
          padding: 10px 20px;
          border: 0;
          border-radius: 10px;
          background: var(--bz-primary, #0f766e);
          color: var(--bz-on-primary, #fff);
          font: inherit;
          font-size: 14px;
          font-weight: 650;
          cursor: pointer;
        }
        button:hover { background: var(--bz-primary-hover, #115e59); }
        button:focus-visible {
          outline: 2px solid var(--bz-primary, #0f766e);
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          button { transition: none; }
        }
      </style>
      <div class="wrap">
        <div class="medallion" aria-hidden="true">${esc(icon)}</div>
        <h3>${esc(heading)}</h3>
        <p>${esc(message)}</p>
        <div class="extra"><slot></slot></div>
        ${ctaLabel ? `<button type="button">${esc(ctaLabel)}</button>` : ''}
      </div>
    `;

    this.shadowRoot.querySelector('button')?.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('bz-empty-cta', {
        bubbles: true, composed: true, detail: {},
      }));
    });
  }
}

if (!customElements.get('bz-empty-state')) {
  customElements.define('bz-empty-state', BzEmptyState);
}
