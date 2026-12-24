/**
 * bz-skeleton-card — shimmering placeholder shown while content loads.
 *
 * Attributes:
 *   variant  "product" (default) | "line" | "text"
 *            product: image block, title lines, price row, button block.
 *            line:    one horizontal row (avatar + lines), e.g. a list item.
 *            text:    a stack of text lines only.
 *   lines    Number of text lines (default depends on variant, clamped 1–8).
 *
 * Methods: None.
 * Events: None.
 *
 * Usage:
 *   <script type="module" src="components/skeleton-card.js"></script>
 *   <bz-skeleton-card variant="product"></bz-skeleton-card>
 *   <bz-skeleton-card variant="text" lines="4"></bz-skeleton-card>
 */
const esc = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

class BzSkeletonCard extends HTMLElement {
  static observedAttributes = ['variant', 'lines'];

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
    const variant = ['product', 'line', 'text'].includes(this.getAttribute('variant'))
      ? this.getAttribute('variant')
      : 'product';
    const fallbackLines = variant === 'product' ? 2 : variant === 'line' ? 2 : 3;
    const parsed = Number.parseInt(this.getAttribute('lines'), 10);
    const lines = Number.isFinite(parsed)
      ? Math.min(8, Math.max(1, parsed))
      : fallbackLines;

    const widths = ['92%', '78%', '86%', '64%', '88%', '72%', '95%', '58%'];
    const textLines = Array.from({ length: lines }, (_, i) =>
      `<div class="block line" style="width:${widths[i % widths.length]}"></div>`).join('');

    let body = '';
    if (variant === 'product') {
      body = `
        <div class="block image"></div>
        <div class="rows">${textLines}</div>
        <div class="foot">
          <div class="block price"></div>
          <div class="block button"></div>
        </div>`;
    } else if (variant === 'line') {
      body = `
        <div class="block avatar"></div>
        <div class="rows grow">${textLines}</div>`;
    } else {
      body = `<div class="rows">${textLines}</div>`;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", sans-serif);
        }
        .card {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 16px;
          background: var(--bz-surface, #fff);
          border: 1px solid var(--bz-border, #e2e8f0);
          border-radius: var(--bz-radius, 12px);
        }
        .card[data-variant="line"] { flex-direction: row; align-items: center; }
        .block {
          border-radius: 8px;
          background: var(--bz-surface-muted, #f1f5f9);
          background-image: linear-gradient(
            100deg,
            var(--bz-surface-muted, #f1f5f9) 40%,
            var(--bz-border, #e2e8f0) 50%,
            var(--bz-surface-muted, #f1f5f9) 60%
          );
          background-size: 200% 100%;
          animation: bz-shimmer 1.4s ease-in-out infinite;
        }
        .image { aspect-ratio: 4 / 3; border-radius: calc(var(--bz-radius, 12px) - 4px); }
        .avatar { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 999px; }
        .rows { display: flex; flex-direction: column; gap: 9px; }
        .rows.grow { flex: 1 1 auto; min-width: 0; }
        .line { height: 13px; }
        .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .price { width: 34%; height: 18px; }
        .button { width: 38%; height: 36px; border-radius: 10px; }
        .sr-only {
          position: absolute;
          width: 1px; height: 1px;
          margin: -1px; padding: 0;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
          border: 0;
        }
        @keyframes bz-shimmer {
          from { background-position: 120% 0; }
          to { background-position: -80% 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .block { animation: none; }
        }
      </style>
      <div class="card" data-variant="${esc(variant)}" role="status" aria-label="Loading">
        <span class="sr-only">Loading</span>
        <div aria-hidden="true" style="display:contents">${body}</div>
      </div>
    `;
  }
}

if (!customElements.get('bz-skeleton-card')) {
  customElements.define('bz-skeleton-card', BzSkeletonCard);
}
