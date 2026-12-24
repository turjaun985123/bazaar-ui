/**
 * bz-otp-input — One-time-code entry: single-digit boxes with auto-advance,
 * backspace / arrow navigation and paste-to-fill.
 *
 * Attributes:
 *   length  Number of digit boxes (default 6).
 *   value   Current code.
 *
 * Properties:
 *   value   Current code (reflects typed digits).
 *
 * Methods:
 *   clear()  Empties all boxes and focuses the first.
 *
 * Events:
 *   bz-otp-change    { code, complete }
 *   bz-otp-complete  { code }  (when every box is filled)
 *
 * Usage:
 *   <script type="module" src="./components/otp-input.js"></script>
 *   <bz-otp-input length="6"></bz-otp-input>
 */
class BzOtpInput extends HTMLElement {
  static get observedAttributes() { return ['length', 'value']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._builtFor = 0;
    this._syncing = false;
  }
  connectedCallback() { this._build(); this._applyValue(this.getAttribute('value') || ''); }
  attributeChangedCallback(name, _old, value) {
    if (!this._builtFor) return;
    if (name === 'length') {
      const keep = this.value;
      this._build(true);
      this._applyValue(keep);
    } else if (name === 'value' && !this._syncing) {
      // External value update: adopt it without wiping an in-progress entry
      // that already matches, and without firing change events.
      if ((value || '') !== this.value) this._applyValue(value || '');
    }
  }
  get length() {
    const n = parseInt(this.getAttribute('length'), 10);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 10) : 6;
  }
  get _inputs() { return [...this.shadowRoot.querySelectorAll('input')]; }
  get value() { return this._inputs.map((i) => i.value).join(''); }
  set value(v) { this.setAttribute('value', v ?? ''); }
  clear() {
    this._inputs.forEach((i) => { i.value = ''; i.classList.remove('filled'); });
    this._syncing = true;
    this.setAttribute('value', '');
    this._syncing = false;
    this._emit();
    this._inputs[0]?.focus();
  }
  _applyValue(code) {
    const digits = String(code || '').replace(/\D/g, '').slice(0, this.length);
    this._inputs.forEach((input, i) => {
      input.value = digits[i] || '';
      input.classList.toggle('filled', !!digits[i]);
    });
  }
  _emit() {
    const code = this.value;
    const complete = code.length === this.length;
    this.dispatchEvent(new CustomEvent('bz-otp-change', {
      bubbles: true, composed: true, detail: { code, complete },
    }));
    if (complete) {
      this.dispatchEvent(new CustomEvent('bz-otp-complete', {
        bubbles: true, composed: true, detail: { code },
      }));
    }
  }
  _commit() {
    this._syncing = true;
    this.setAttribute('value', this.value);
    this._syncing = false;
    this._emit();
  }
  _build(force = false) {
    const len = this.length;
    if (!force && this._builtFor === len) return;
    this._builtFor = len;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .boxes{display:flex;gap:9px;flex-wrap:wrap}
      input{width:48px;height:56px;text-align:center;font:inherit;font-size:22px;font-weight:700;border:1.5px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);background:var(--bz-bg,#fff);color:inherit;caret-color:var(--bz-primary,#0f766e);transition:border-color .15s,box-shadow .15s,background .15s}
      input.filled{border-color:var(--bz-primary,#0f766e);background:var(--bz-surface-muted,#f1f5f9)}
      input:focus{outline:0;border-color:var(--bz-primary,#0f766e);box-shadow:0 0 0 3px color-mix(in srgb,var(--bz-primary,#0f766e) 18%,transparent)}
      input:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (max-width:420px){.boxes{gap:7px}input{width:42px;height:50px;font-size:20px}}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <div class="boxes" role="group" aria-label="One-time code, ${len} digits">
      ${Array.from({ length: len }, (_, i) => `
      <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1"
        aria-label="Digit ${i + 1} of ${len}" ${i === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"'}>`).join('')}
    </div>`;

    const inputs = this._inputs;
    inputs.forEach((input, i) => {
      input.addEventListener('focus', () => input.select());
      input.addEventListener('input', () => {
        const digits = input.value.replace(/\D/g, '');
        if (digits.length > 1) {
          // Fast typing / autofill landing in one box: distribute it.
          this._fillFrom(i, digits);
          return;
        }
        input.value = digits;
        input.classList.toggle('filled', !!digits);
        if (digits && i < inputs.length - 1) inputs[i + 1].focus();
        this._commit();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
          if (input.value) {
            input.value = '';
            input.classList.remove('filled');
            this._commit();
          } else if (i > 0) {
            e.preventDefault();
            inputs[i - 1].focus();
            inputs[i - 1].value = '';
            inputs[i - 1].classList.remove('filled');
            this._commit();
          }
        } else if (e.key === 'ArrowLeft' && i > 0) {
          e.preventDefault(); inputs[i - 1].focus();
        } else if (e.key === 'ArrowRight' && i < inputs.length - 1) {
          e.preventDefault(); inputs[i + 1].focus();
        } else if (e.key === 'Delete') {
          input.value = '';
          input.classList.remove('filled');
          this._commit();
        }
      });
      input.addEventListener('paste', (e) => {
        e.preventDefault();
        const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '');
        if (text) this._fillFrom(0, text);
      });
    });
  }
  _fillFrom(start, digits) {
    const inputs = this._inputs;
    let last = start;
    for (let k = 0; k < digits.length && start + k < inputs.length; k++) {
      inputs[start + k].value = digits[k];
      inputs[start + k].classList.add('filled');
      last = start + k;
    }
    const next = Math.min(last + 1, inputs.length - 1);
    inputs[next].focus();
    this._commit();
  }
}
if (!customElements.get('bz-otp-input')) customElements.define('bz-otp-input', BzOtpInput);
