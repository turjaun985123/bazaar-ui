/**
 * bz-pagination-bar — Page navigation with previous/next controls and
 * ellipsis collapsing for large page counts.
 *
 * Attributes:
 *   page         Current page, 1-based (default 1)
 *   total-pages  Total number of pages (default 1)
 * Properties:
 *   page, totalPages  Numeric mirrors of the attributes.
 * Events:
 *   bz-page-change  detail: { page }
 *
 * Usage:
 *   <script type="module" src="./components/pagination-bar.js"></script>
 *   <bz-pagination-bar page="3" total-pages="24"></bz-pagination-bar>
 */

class BzPaginationBar extends HTMLElement {
  static get observedAttributes() { return ['page', 'total-pages']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.shadowRoot && this.isConnected) this.render(); }

  get totalPages() { return Math.max(1, parseInt(this.getAttribute('total-pages'), 10) || 1); }
  set totalPages(v) { this.setAttribute('total-pages', String(Math.max(1, parseInt(v, 10) || 1))); }
  get page() { return Math.min(this.totalPages, Math.max(1, parseInt(this.getAttribute('page'), 10) || 1)); }
  set page(v) { this.setAttribute('page', String(Math.max(1, parseInt(v, 10) || 1))); }

  /** Page numbers to show, with '…' markers: 1 … 4 5 [6] 7 8 … 24 */
  pageList() {
    const total = this.totalPages;
    const current = this.page;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const out = [];
    let prev = 0;
    for (const p of sorted) {
      if (prev && p - prev > 1) out.push('…');
      out.push(p);
      prev = p;
    }
    return out;
  }

  go(page) {
    const next = Math.min(this.totalPages, Math.max(1, page));
    if (next === this.page) return;
    this.setAttribute('page', String(next));
    this.dispatchEvent(new CustomEvent('bz-page-change', {
      bubbles: true, composed: true, detail: { page: next },
    }));
  }

  render() {
    const page = this.page;
    const total = this.totalPages;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      nav{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px}
      button{min-width:40px;height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--bz-border,#e2e8f0);background:var(--bz-surface,#fff);color:var(--bz-text,#0f172a);font:inherit;font-size:14px;font-weight:650;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .15s ease,color .15s ease,border-color .15s ease}
      button:hover:not(:disabled){border-color:var(--bz-primary,#0f766e);color:var(--bz-primary,#0f766e);background:var(--bz-surface-muted,#f1f5f9)}
      button:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      button[aria-current="page"]{background:var(--bz-primary,#0f766e);border-color:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);box-shadow:var(--bz-shadow,0 4px 12px rgba(15,118,110,.25))}
      button[aria-current="page"]:hover{background:var(--bz-primary-hover,#0b5e57);color:var(--bz-on-primary,#fff)}
      button:disabled{opacity:.42;cursor:not-allowed}
      .ellipsis{min-width:28px;text-align:center;color:var(--bz-text-muted,#64748b);font-weight:700;user-select:none}
      .summary{width:100%;text-align:center;font-size:12.5px;color:var(--bz-text-muted,#64748b);margin-top:2px}
      @media (max-width:480px){button{min-width:36px;height:36px;padding:0 8px}.nav-label{display:none}}
      @media (prefers-reduced-motion:reduce){button{transition:none}}
    </style>
    <nav aria-label="Pagination">
      <button type="button" class="prev" ${page <= 1 ? 'disabled' : ''} aria-label="Previous page">
        <span aria-hidden="true">‹</span><span class="nav-label">Prev</span>
      </button>
      ${this.pageList().map((p) => p === '…'
        ? '<span class="ellipsis" aria-hidden="true">…</span>'
        : `<button type="button" data-page="${p}" ${p === page ? 'aria-current="page"' : ''}
             aria-label="Page ${p}">${p}</button>`).join('')}
      <button type="button" class="next" ${page >= total ? 'disabled' : ''} aria-label="Next page">
        <span class="nav-label">Next</span><span aria-hidden="true">›</span>
      </button>
      <span class="summary">Page ${page} of ${total}</span>
    </nav>`;
    this.shadowRoot.querySelector('.prev').addEventListener('click', () => this.go(page - 1));
    this.shadowRoot.querySelector('.next').addEventListener('click', () => this.go(page + 1));
    this.shadowRoot.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => this.go(Number(btn.dataset.page)));
    });
  }
}
if (!customElements.get('bz-pagination-bar')) customElements.define('bz-pagination-bar', BzPaginationBar);
