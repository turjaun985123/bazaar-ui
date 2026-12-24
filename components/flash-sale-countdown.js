/**
 * bz-flash-sale-countdown — Flash-sale countdown timer in HH : MM : SS
 * boxes, ticking once per second.
 *
 * Attributes:
 *   heading  Heading text (default "Flash Sale ends in")
 *   ends-at  ISO date/time the sale ends, e.g. "2026-12-31T23:59:59"
 *   seconds  Duration in seconds from load (used when ends-at is absent;
 *            defaults to 5 hours when neither is given)
 * Properties: none.
 * Events:
 *   bz-countdown-end  detail: {}  (fired once when the timer hits zero)
 *
 * Usage:
 *   <script type="module" src="./components/flash-sale-countdown.js"></script>
 *   <bz-flash-sale-countdown heading="Flash Sale ends in" seconds="18000"></bz-flash-sale-countdown>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT_SECONDS = 5 * 60 * 60;

class BzFlashSaleCountdown extends HTMLElement {
  static get observedAttributes() { return ['heading', 'ends-at', 'seconds']; }
  constructor() {
    super(); this.attachShadow({ mode: 'open' });
    this._timer = null; this._deadline = null; this._ended = false;
  }
  connectedCallback() { this.start(); }
  disconnectedCallback() { this.stop(); }
  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === 'heading') { this.renderHeading(); return; }
    this.start();
  }

  start() {
    this.stop();
    this._ended = false;
    const endsAt = this.getAttribute('ends-at');
    const parsed = endsAt ? Date.parse(endsAt) : NaN;
    if (Number.isFinite(parsed)) {
      this._deadline = parsed;
    } else {
      const secs = parseInt(this.getAttribute('seconds'), 10);
      const duration = Number.isFinite(secs) && secs > 0 ? secs : DEFAULT_SECONDS;
      this._deadline = Date.now() + duration * 1000;
    }
    this.render();
    this.tick();
    if (!this._ended) this._timer = setInterval(() => this.tick(), 1000);
  }
  stop() {
    if (this._timer !== null) { clearInterval(this._timer); this._timer = null; }
  }

  remaining() { return Math.max(0, Math.floor((this._deadline - Date.now()) / 1000)); }

  tick() {
    const total = this.remaining();
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, '0');
    const set = (sel, val) => {
      const el = this.shadowRoot.querySelector(sel);
      if (el && el.textContent !== val) el.textContent = val;
    };
    set('.h', pad(h)); set('.m', pad(m)); set('.s', pad(s));
    const live = this.shadowRoot.querySelector('.sr');
    if (live) live.textContent = `${h} hours, ${m} minutes, ${s} seconds remaining`;
    if (total <= 0 && !this._ended) {
      this._ended = true;
      this.stop();
      const host = this.shadowRoot.querySelector('.timer');
      if (host) host.classList.add('done');
      this.dispatchEvent(new CustomEvent('bz-countdown-end', {
        bubbles: true, composed: true, detail: {},
      }));
    }
  }

  renderHeading() {
    const el = this.shadowRoot.querySelector('.heading');
    if (el) el.textContent = this.getAttribute('heading') || 'Flash Sale ends in';
  }

  render() {
    const heading = this.getAttribute('heading') || 'Flash Sale ends in';
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .timer{display:flex;flex-wrap:wrap;align-items:center;gap:14px 18px;padding:14px 18px;border-radius:var(--bz-radius,12px);background:linear-gradient(120deg,var(--bz-danger,#dc2626),var(--bz-accent,#f59e0b));color:#fff;box-shadow:var(--bz-shadow,0 8px 20px rgba(220,38,38,.25))}
      .heading{font-size:16px;font-weight:800;letter-spacing:-.01em;display:inline-flex;align-items:center;gap:8px}
      .boxes{display:flex;align-items:center;gap:6px;margin-left:auto}
      .box{min-width:52px;padding:7px 6px 5px;text-align:center;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.35);border-radius:10px}
      .num{display:block;font-size:22px;font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}
      .unit{display:block;font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
      .colon{font-size:20px;font-weight:800;opacity:.9}
      .timer.done{filter:saturate(.35)}
      .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
      @media (max-width:480px){.boxes{margin-left:0}.box{min-width:46px}.num{font-size:19px}.heading{font-size:15px}}
      @media (prefers-reduced-motion:reduce){.timer{transition:none}}
    </style>
    <div class="timer" role="timer" aria-label="${esc(heading)}">
      <span class="heading"><span aria-hidden="true">⚡</span>${esc(heading)}</span>
      <span class="boxes" aria-hidden="true">
        <span class="box"><span class="num h">00</span><span class="unit">Hours</span></span>
        <span class="colon">:</span>
        <span class="box"><span class="num m">00</span><span class="unit">Mins</span></span>
        <span class="colon">:</span>
        <span class="box"><span class="num s">00</span><span class="unit">Secs</span></span>
      </span>
      <span class="sr" aria-live="off"></span>
    </div>`;
  }
}
if (!customElements.get('bz-flash-sale-countdown')) customElements.define('bz-flash-sale-countdown', BzFlashSaleCountdown);
