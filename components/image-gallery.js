/**
 * bz-image-gallery — product image gallery with thumbnail strip,
 * previous/next controls, keyboard navigation and click-to-zoom.
 *
 * Attributes:
 *   images  JSON array of image URLs, or objects: [{ "src": "...", "alt": "..." }].
 *           Three built-in placeholders show when none are provided.
 *   label   Accessible label. Default "Product images".
 *
 * Properties:
 *   images  Get/set the image list as an array (strings or {src, alt}).
 *   index   Get the active image index.
 *
 * Events:
 *   bz-image-change  detail: { index }
 *
 * Usage:
 *   <script type="module" src="components/image-gallery.js"></script>
 *   <bz-image-gallery images='["a.jpg", {"src":"b.jpg","alt":"Side view"}]'></bz-image-gallery>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const placeholder = (label, bg, fg) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">` +
  `<rect width="800" height="600" fill="${bg}"/>` +
  `<circle cx="400" cy="255" r="72" fill="none" stroke="${fg}" stroke-width="10"/>` +
  `<path d="M180 480 L340 340 L460 440 L540 375 L640 480 Z" fill="${fg}" opacity=".55"/>` +
  `<text x="400" y="545" font-family="system-ui,sans-serif" font-size="30" fill="${fg}" text-anchor="middle">${label}</text></svg>`);

const DEFAULT_IMAGES = [
  { src: placeholder('Product image 1', '#ccfbf1', '#0f766e'), alt: 'Placeholder product image 1' },
  { src: placeholder('Product image 2', '#fef3c7', '#b45309'), alt: 'Placeholder product image 2' },
  { src: placeholder('Product image 3', '#e0e7ff', '#4338ca'), alt: 'Placeholder product image 3' },
];

class BzImageGallery extends HTMLElement {
  static get observedAttributes() { return ['images', 'label']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._images = null;
    this._index = 0;
    this._zoomed = false;
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name) {
    if (name === 'images') { this._images = null; this._index = 0; this._zoomed = false; }
    if (this.isConnected) this.render();
  }

  get images() {
    if (this._images) return this._images;
    let parsed = null;
    try { parsed = JSON.parse(this.getAttribute('images') || 'null'); } catch { parsed = null; }
    const list = Array.isArray(parsed) ? parsed : [];
    const normalized = list
      .map((item) => typeof item === 'string'
        ? { src: item, alt: '' }
        : { src: String(item?.src ?? ''), alt: String(item?.alt ?? '') })
      .filter((item) => item.src);
    return normalized.length ? normalized : DEFAULT_IMAGES;
  }
  set images(value) {
    this._images = Array.isArray(value) && value.length
      ? value.map((item) => typeof item === 'string'
          ? { src: item, alt: '' }
          : { src: String(item?.src ?? ''), alt: String(item?.alt ?? '') }).filter((i) => i.src)
      : null;
    this._index = 0;
    this._zoomed = false;
    if (this.isConnected) this.render();
  }
  get index() { return this._index; }

  go(index) {
    const count = this.images.length;
    const next = ((index % count) + count) % count;
    if (next === this._index) return;
    this._index = next;
    this._zoomed = false;
    this.render();
    this.dispatchEvent(new CustomEvent('bz-image-change', {
      bubbles: true, composed: true, detail: { index: next },
    }));
  }

  render() {
    const images = this.images;
    this._index = Math.max(0, Math.min(this._index, images.length - 1));
    const active = images[this._index];
    const label = this.getAttribute('label') || 'Product images';

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
        color: var(--bz-text, #0f172a);
      }
      * { box-sizing: border-box; }
      .stage {
        position: relative; overflow: hidden; aspect-ratio: 4 / 3;
        background: var(--bz-surface-muted, #f1f5f9);
        border: 1px solid var(--bz-border, #e2e8f0);
        border-radius: var(--bz-radius, 12px);
      }
      .stage:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      .main {
        width: 100%; height: 100%; object-fit: cover; display: block;
        cursor: zoom-in; transition: transform .3s ease;
      }
      .stage.zoomed .main { transform: scale(1.8); cursor: zoom-out; }
      .nav {
        position: absolute; top: 50%; transform: translateY(-50%);
        width: 2.4rem; height: 2.4rem; border-radius: 50%; cursor: pointer;
        display: grid; place-items: center; font-size: 1.25rem; line-height: 1;
        border: 1px solid var(--bz-border, #e2e8f0);
        background: var(--bz-surface, #fff); color: var(--bz-text, #0f172a);
        box-shadow: var(--bz-shadow, 0 2px 8px rgba(15, 23, 42, .15));
        transition: background .15s ease, color .15s ease;
      }
      .nav:hover { background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff); }
      .nav.prev { left: .6rem; } .nav.next { right: .6rem; }
      .counter {
        position: absolute; bottom: .6rem; right: .6rem; padding: .15rem .55rem;
        border-radius: 999px; font-size: .78rem; font-weight: 600;
        background: rgba(15, 23, 42, .72); color: #fff;
      }
      .thumbs { display: flex; gap: .55rem; margin-top: .6rem; overflow-x: auto; padding-bottom: .2rem; }
      .thumb {
        flex: 0 0 auto; width: 4.2rem; aspect-ratio: 4 / 3; padding: 0; overflow: hidden;
        border: 2px solid var(--bz-border, #e2e8f0); border-radius: calc(var(--bz-radius, 12px) - 4px);
        background: var(--bz-surface-muted, #f1f5f9); cursor: pointer;
        opacity: .65; transition: opacity .15s ease, border-color .15s ease;
      }
      .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .thumb:hover { opacity: 1; }
      .thumb[aria-current="true"] { border-color: var(--bz-primary, #0f766e); opacity: 1; }
      button:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { .main, .nav, .thumb { transition: none; } }
    </style>
    <div class="stage${this._zoomed ? ' zoomed' : ''}" tabindex="0" role="group"
         aria-label="${esc(label)}. Image ${this._index + 1} of ${images.length}. Use arrow keys to browse, click to zoom.">
      <img class="main" src="${esc(active.src)}" alt="${esc(active.alt || `Product image ${this._index + 1}`)}">
      ${images.length > 1 ? `
        <button class="nav prev" type="button" aria-label="Previous image">‹</button>
        <button class="nav next" type="button" aria-label="Next image">›</button>` : ''}
      <span class="counter" aria-hidden="true">${this._index + 1} / ${images.length}</span>
    </div>
    ${images.length > 1 ? `<div class="thumbs" role="listbox" aria-label="${esc(label)} thumbnails">
      ${images.map((img, i) => `
        <button class="thumb" type="button" role="option" data-i="${i}"
          aria-current="${i === this._index}" aria-selected="${i === this._index}"
          aria-label="Show image ${i + 1} of ${images.length}">
          <img src="${esc(img.src)}" alt="" loading="lazy">
        </button>`).join('')}
    </div>` : ''}`;

    const stage = this.shadowRoot.querySelector('.stage');
    stage.addEventListener('click', (e) => {
      if (e.target.closest('.nav')) return;
      this._zoomed = !this._zoomed;
      stage.classList.toggle('zoomed', this._zoomed);
    });
    stage.addEventListener('keydown', (e) => {
      if (e.target.closest('.nav')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.go(this._index - 1); this.refocus(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.go(this._index + 1); this.refocus(); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._zoomed = !this._zoomed;
        stage.classList.toggle('zoomed', this._zoomed);
      }
    });
    this.shadowRoot.querySelector('.prev')?.addEventListener('click', () => this.go(this._index - 1));
    this.shadowRoot.querySelector('.next')?.addEventListener('click', () => this.go(this._index + 1));
    this.shadowRoot.querySelectorAll('.thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => this.go(Number(thumb.dataset.i)));
    });
  }

  refocus() { this.shadowRoot.querySelector('.stage')?.focus({ preventScroll: true }); }
}

if (!customElements.get('bz-image-gallery')) customElements.define('bz-image-gallery', BzImageGallery);
