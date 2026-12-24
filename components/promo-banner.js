/**
 * bz-promo-banner — Gradient promotional banner with a call to action
 * and an optional dismiss button.
 *
 * Attributes:
 *   heading      Main headline (default "Big savings, every day")
 *   subheading   Supporting line under the headline
 *   cta-label    Call-to-action button label (default "Shop now")
 *   href         Call-to-action link target (omit for a button that only emits bz-promo-cta)
 *   dismissible  Boolean attribute; presence shows a dismiss button
 * Slots:
 *   (default) Custom heading-area content; overrides heading/subheading.
 * Events:
 *   bz-promo-cta      detail: {}
 *   bz-promo-dismiss  detail: {}  (the element hides itself)
 *
 * Usage:
 *   <script type="module" src="./components/promo-banner.js"></script>
 *   <bz-promo-banner heading="Winter Sale — up to 60% off"
 *     subheading="On fashion, electronics and more. Limited time only."
 *     cta-label="Shop the sale" href="/sale" dismissible></bz-promo-banner>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class BzPromoBanner extends HTMLElement {
  static get observedAttributes() { return ['heading', 'subheading', 'cta-label', 'href', 'dismissible']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.shadowRoot && this.isConnected) this.render(); }

  emit(name) { this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: {} })); }

  render() {
    const heading = this.getAttribute('heading') || 'Big savings, every day';
    const subheading = this.getAttribute('subheading') || '';
    const cta = this.getAttribute('cta-label') || 'Shop now';
    const href = this.getAttribute('href') || '';
    const dismissible = this.hasAttribute('dismissible');
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif)}
      :host([hidden]){display:none}
      *{box-sizing:border-box}
      .banner{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;padding:26px 28px;border-radius:var(--bz-radius,12px);color:var(--bz-on-primary,#fff);background:linear-gradient(115deg,var(--bz-primary,#0f766e) 0%,var(--bz-primary-hover,#0b5e57) 55%,var(--bz-accent,#f59e0b) 130%);box-shadow:var(--bz-shadow,0 10px 26px rgba(15,118,110,.28))}
      .banner::before,.banner::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.14);pointer-events:none}
      .banner::before{width:220px;height:220px;right:-60px;top:-110px}
      .banner::after{width:140px;height:140px;right:110px;bottom:-90px;background:rgba(255,255,255,.09)}
      .copy{position:relative;z-index:1;flex:1 1 260px;min-width:0}
      h2{margin:0;font-size:clamp(21px,3.4vw,30px);font-weight:850;letter-spacing:-.02em;line-height:1.15}
      p{margin:7px 0 0;font-size:15px;line-height:1.5;opacity:.92;max-width:52ch}
      ::slotted(*){color:var(--bz-on-primary,#fff)}
      .cta{border:0;font:inherit;cursor:pointer;position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;background:var(--bz-surface,#fff);color:var(--bz-primary,#0f766e);font-size:15px;font-weight:800;text-decoration:none;box-shadow:0 4px 14px rgba(15,23,42,.2);transition:transform .15s ease,box-shadow .15s ease}
      .cta:hover{transform:translateY(-1px);box-shadow:0 7px 18px rgba(15,23,42,.24)}
      .cta:focus-visible,.dismiss:focus-visible{outline:2px solid var(--bz-on-primary,#fff);outline-offset:3px}
      .dismiss{position:absolute;top:10px;right:10px;z-index:2;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:var(--bz-on-primary,#fff);font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:background .15s ease}
      .dismiss:hover{background:rgba(255,255,255,.3)}
      @media (max-width:560px){.banner{padding:22px 18px}.cta{width:100%;justify-content:center}}
      @media (prefers-reduced-motion:reduce){.cta,.dismiss{transition:none}.cta:hover{transform:none}}
    </style>
    <section class="banner" aria-label="${esc(heading)}">
      <div class="copy">
        <slot>
          <h2>${esc(heading)}</h2>
          ${subheading ? `<p>${esc(subheading)}</p>` : ''}
        </slot>
      </div>
      ${href
        ? `<a class="cta" href="${esc(href)}">${esc(cta)}<span aria-hidden="true">→</span></a>`
        : `<button type="button" class="cta">${esc(cta)}<span aria-hidden="true">→</span></button>`}
      ${dismissible ? '<button type="button" class="dismiss" aria-label="Dismiss promotion">✕</button>' : ''}
    </section>`;
    this.shadowRoot.querySelector('.cta').addEventListener('click', () => this.emit('bz-promo-cta'));
    const dismiss = this.shadowRoot.querySelector('.dismiss');
    if (dismiss) {
      dismiss.addEventListener('click', () => {
        this.hidden = true;
        this.emit('bz-promo-dismiss');
      });
    }
  }
}
if (!customElements.get('bz-promo-banner')) customElements.define('bz-promo-banner', BzPromoBanner);
