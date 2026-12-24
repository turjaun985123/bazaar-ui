/**
 * bz-coupon-box — Coupon code entry with apply action and host-driven
 * success / error feedback.
 *
 * Attributes:
 *   placeholder  Input placeholder (default "Enter coupon code").
 *   status       idle | success | error (default idle).
 *   message      Feedback message shown for success / error.
 *   value        Current / applied coupon code.
 *
 * Events:
 *   bz-coupon-apply   { code }
 *   bz-coupon-remove  {}
 *
 * Usage:
 *   <script type="module" src="./components/coupon-box.js"></script>
 *   <bz-coupon-box placeholder="Enter coupon code"></bz-coupon-box>
 *   <!-- host responds: el.setAttribute('status','success');
 *        el.setAttribute('message','EID10 applied — 10% off'); -->
 */
class BzCouponBox extends HTMLElement {
  static get observedAttributes() { return ['placeholder', 'status', 'message', 'value']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._built = false;
  }
  connectedCallback() { this._build(); this._sync(); }
  attributeChangedCallback(name, _old, value) {
    if (!this._built) return;
    if (name === 'value') {
      const input = this.shadowRoot.querySelector('input');
      // Only adopt the attribute when it differs and the field is not being typed in,
      // so host status updates never wipe a typed code.
      if (input && document.activeElement !== this && this.shadowRoot.activeElement !== input) {
        input.value = value || '';
      }
    }
    this._sync();
  }
  get value() { return this.shadowRoot.querySelector('input')?.value ?? this.getAttribute('value') ?? ''; }
  set value(v) { this.setAttribute('value', v ?? ''); }

  _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      label{display:block;font-size:13px;font-weight:650;margin-bottom:8px}
      .row{display:flex;gap:9px}
      .field{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:1.5px dashed var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);padding:0 12px;background:var(--bz-bg,#fff);transition:border-color .15s}
      .field:focus-within{border-color:var(--bz-primary,#0f766e);border-style:solid}
      .field svg{flex:none;color:var(--bz-accent,#f59e0b)}
      input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:14.5px;padding:12px 0;text-transform:uppercase}
      input::placeholder{text-transform:none;color:var(--bz-text-muted,#64748b)}
      .apply{flex:none;border:0;border-radius:var(--bz-radius,12px);padding:0 20px;background:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;transition:background .15s}
      .apply:hover{background:var(--bz-primary-hover,#115e59)}
      .apply:disabled{opacity:.45;cursor:not-allowed}
      .msg{margin:9px 2px 0;font-size:13.5px;display:none}
      .msg.success{display:block;color:var(--bz-success,#16a34a)}
      .msg.error{display:block;color:var(--bz-danger,#dc2626)}
      .chip{display:none;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:var(--bz-radius,12px);background:var(--bz-surface-muted,#f1f5f9);border:1px solid var(--bz-border,#e2e8f0)}
      .chip.show{display:flex}
      .chip .code{font-weight:800;letter-spacing:.05em;color:var(--bz-primary,#0f766e)}
      .chip .tag{font-size:12px;color:var(--bz-text-muted,#64748b)}
      .chip button{margin-left:auto;border:0;background:transparent;color:var(--bz-danger,#dc2626);font:inherit;font-size:13px;font-weight:650;cursor:pointer;padding:4px 6px;border-radius:6px}
      .chip button:hover{text-decoration:underline}
      button:focus-visible,input:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <label for="code">Have a coupon?</label>
    <div class="row">
      <div class="field">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Z"/><path d="M13 5v2m0 4v2m0 4v2"/></svg>
        <input id="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="msg">
      </div>
      <button class="apply" type="button">Apply</button>
    </div>
    <p class="msg" id="msg" role="status" aria-live="polite"></p>
    <div class="chip">
      <span class="code"></span><span class="tag">applied</span>
      <button type="button" class="remove">Remove</button>
    </div>`;

    const input = this.shadowRoot.querySelector('input');
    const applyBtn = this.shadowRoot.querySelector('.apply');
    const syncDisabled = () => { applyBtn.disabled = !input.value.trim(); };
    input.addEventListener('input', syncDisabled);
    const apply = () => {
      const code = input.value.trim().toUpperCase();
      if (!code) return;
      input.value = code;
      this.dispatchEvent(new CustomEvent('bz-coupon-apply', {
        bubbles: true, composed: true, detail: { code },
      }));
    };
    applyBtn.addEventListener('click', apply);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
    this.shadowRoot.querySelector('.remove').addEventListener('click', () => {
      input.value = '';
      this.shadowRoot.querySelector('.chip').classList.remove('show');
      syncDisabled();
      this.dispatchEvent(new CustomEvent('bz-coupon-remove', { bubbles: true, composed: true, detail: {} }));
      input.focus();
    });
    syncDisabled();
  }
  _sync() {
    if (!this._built) return;
    const input = this.shadowRoot.querySelector('input');
    input.placeholder = this.getAttribute('placeholder') || 'Enter coupon code';
    if (this.getAttribute('value') && !input.value) input.value = this.getAttribute('value');
    const status = this.getAttribute('status') || 'idle';
    const message = this.getAttribute('message') || '';
    const msg = this.shadowRoot.querySelector('.msg');
    msg.className = `msg${status === 'success' || status === 'error' ? ` ${status}` : ''}`;
    msg.textContent = (status === 'success' || status === 'error') ? message : '';
    input.setAttribute('aria-invalid', status === 'error' ? 'true' : 'false');
    const chip = this.shadowRoot.querySelector('.chip');
    const appliedCode = (this.getAttribute('value') || input.value || '').trim().toUpperCase();
    const showChip = status === 'success' && !!appliedCode;
    chip.classList.toggle('show', showChip);
    if (showChip) chip.querySelector('.code').textContent = appliedCode;
    const applyBtn = this.shadowRoot.querySelector('.apply');
    applyBtn.disabled = !input.value.trim();
  }
}
if (!customElements.get('bz-coupon-box')) customElements.define('bz-coupon-box', BzCouponBox);
