/**
 * bz-address-form — Delivery address form with Bangladeshi district select
 * and BD mobile validation.
 *
 * Attributes:
 *   name       Prefill full name.
 *   phone      Prefill phone number.
 *   district   Prefill selected district.
 *   address    Prefill full address.
 *   districts  JSON array of district names. Default: Dhaka, Chattogram,
 *              Khulna, Rajshahi, Sylhet, Barishal, Rangpur, Mymensingh,
 *              Cumilla, Narayanganj.
 *
 * Methods:
 *   validate()  Shows inline errors; returns true when the form is valid.
 *
 * Events:
 *   bz-address-submit  { name, phone, district, address, landmark }
 *                      (only fired when valid)
 *
 * Usage:
 *   <script type="module" src="./components/address-form.js"></script>
 *   <bz-address-form name="Arif Rahman" district="Dhaka"></bz-address-form>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT_DISTRICTS = ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Narayanganj'];

class BzAddressForm extends HTMLElement {
  static get observedAttributes() { return ['name', 'phone', 'district', 'address', 'districts']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._built = false;
    this._dirty = {};
    this._submitted = false;
  }
  connectedCallback() { this._build(); this._syncFromAttributes(); }
  attributeChangedCallback() {
    if (!this._built) return;
    this._syncFromAttributes();
  }
  get districts() {
    const raw = this.getAttribute('districts');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.map(String);
      } catch { /* fall through to defaults */ }
    }
    return DEFAULT_DISTRICTS;
  }
  _field(name) { return this.shadowRoot.querySelector(`[data-field="${name}"]`); }

  _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      form{display:flex;flex-direction:column;gap:15px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:15px}
      label{display:block;font-size:13px;font-weight:650;margin-bottom:7px}
      label .req{color:var(--bz-danger,#dc2626)}
      label .opt{color:var(--bz-text-muted,#64748b);font-weight:500}
      input,select,textarea{width:100%;border:1.5px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);background:var(--bz-bg,#fff);color:inherit;font:inherit;font-size:14.5px;padding:12px 13px;transition:border-color .15s,box-shadow .15s}
      textarea{resize:vertical;min-height:76px;line-height:1.45}
      input::placeholder,textarea::placeholder{color:var(--bz-text-muted,#64748b)}
      input:focus,select:focus,textarea:focus{outline:0;border-color:var(--bz-primary,#0f766e);box-shadow:0 0 0 3px color-mix(in srgb,var(--bz-primary,#0f766e) 18%,transparent)}
      [aria-invalid="true"]{border-color:var(--bz-danger,#dc2626)!important}
      .error{display:none;margin:6px 2px 0;font-size:13px;color:var(--bz-danger,#dc2626)}
      .error.show{display:block}
      .hint{margin:6px 2px 0;font-size:12.5px;color:var(--bz-text-muted,#64748b)}
      .save{border:0;border-radius:var(--bz-radius,12px);padding:14px 20px;background:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);font:inherit;font-weight:700;font-size:15px;cursor:pointer;transition:background .15s,transform .1s}
      .save:hover{background:var(--bz-primary-hover,#115e59)}
      .save:active{transform:scale(.99)}
      .save:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (max-width:560px){.grid{grid-template-columns:1fr}}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <form novalidate>
      <div class="grid">
        <div>
          <label for="name">Full name <span class="req" aria-hidden="true">*</span></label>
          <input id="name" data-field="name" type="text" autocomplete="name" placeholder="e.g. Arif Rahman" aria-describedby="err-name">
          <p class="error" id="err-name" role="alert"></p>
        </div>
        <div>
          <label for="phone">Phone <span class="req" aria-hidden="true">*</span></label>
          <input id="phone" data-field="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" aria-describedby="err-phone">
          <p class="error" id="err-phone" role="alert"></p>
        </div>
      </div>
      <div>
        <label for="district">District <span class="req" aria-hidden="true">*</span></label>
        <select id="district" data-field="district" autocomplete="address-level1" aria-describedby="err-district"></select>
        <p class="error" id="err-district" role="alert"></p>
      </div>
      <div>
        <label for="address">Full address <span class="req" aria-hidden="true">*</span></label>
        <textarea id="address" data-field="address" autocomplete="street-address" placeholder="House, road, area…" aria-describedby="err-address"></textarea>
        <p class="error" id="err-address" role="alert"></p>
      </div>
      <div>
        <label for="landmark">Landmark <span class="opt">(optional)</span></label>
        <input id="landmark" data-field="landmark" type="text" placeholder="Near a school, mosque, market…">
        <p class="hint">Helps the delivery rider find you faster.</p>
      </div>
      <button class="save" type="submit">Save Address</button>
    </form>`;

    ['name', 'phone', 'district', 'address', 'landmark'].forEach((name) => {
      const el = this._field(name);
      el.addEventListener('input', () => {
        this._dirty[name] = true;
        if (this._submitted) this._validateField(name);
      });
      el.addEventListener('change', () => { this._dirty[name] = true; });
    });
    this.shadowRoot.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      this._submitted = true;
      if (!this.validate()) {
        this.shadowRoot.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      this.dispatchEvent(new CustomEvent('bz-address-submit', {
        bubbles: true, composed: true,
        detail: {
          name: this._field('name').value.trim(),
          phone: this._field('phone').value.trim(),
          district: this._field('district').value,
          address: this._field('address').value.trim(),
          landmark: this._field('landmark').value.trim(),
        },
      }));
    });
  }
  _syncFromAttributes() {
    // Rebuild district options, preserving the current selection.
    const select = this._field('district');
    const current = this._dirty.district ? select.value : (this.getAttribute('district') || select.value || '');
    select.innerHTML = `<option value="">Select district</option>` +
      this.districts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
    select.value = this.districts.includes(current) ? current : '';
    // Prefill only fields the user has not typed in — never wipe typed input.
    ['name', 'phone', 'address'].forEach((name) => {
      if (!this._dirty[name]) this._field(name).value = this.getAttribute(name) || '';
    });
  }
  _phoneValid(raw) {
    const digits = String(raw || '').replace(/[\s-]/g, '');
    return /^(\+880|880)?01[3-9]\d{8}$/.test(digits);
  }
  _validateField(name) {
    const el = this._field(name);
    const value = el.value.trim();
    let message = '';
    if (name === 'name' && value.length < 2) message = 'Please enter your full name.';
    if (name === 'phone' && !this._phoneValid(value)) message = 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX).';
    if (name === 'district' && !value) message = 'Please select your district.';
    if (name === 'address' && value.length < 8) message = 'Please enter your full address (house, road, area).';
    const error = this.shadowRoot.querySelector(`#err-${name}`);
    if (error) {
      error.textContent = message;
      error.classList.toggle('show', !!message);
    }
    el.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }
  validate() {
    this._submitted = true;
    return ['name', 'phone', 'district', 'address']
      .map((name) => this._validateField(name))
      .every(Boolean);
  }
}
if (!customElements.get('bz-address-form')) customElements.define('bz-address-form', BzAddressForm);
