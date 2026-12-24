/**
 * bz-search-bar — Marketplace search field with a filterable suggestions
 * dropdown and full keyboard support.
 *
 * Attributes:
 *   placeholder  Input placeholder (default "Search products, brands and shops")
 *   value        Current query text
 *   suggestions  JSON array of suggestion strings
 * Properties:
 *   suggestions  Same array as the attribute; setting it re-renders.
 *   value        Current query text (mirrors the input)
 * Events:
 *   bz-search             detail: { query }  (Enter / search button)
 *   bz-suggestion-select  detail: { query }  (a suggestion was chosen)
 *   bz-search-input       detail: { query }  (on every keystroke)
 *
 * Usage:
 *   <script type="module" src="./components/search-bar.js"></script>
 *   <bz-search-bar suggestions='["wireless headphones","wireless mouse","winter jacket"]'></bz-search-bar>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class BzSearchBar extends HTMLElement {
  static get observedAttributes() { return ['placeholder', 'value', 'suggestions']; }
  constructor() {
    super(); this.attachShadow({ mode: 'open' });
    this._suggestions = null; this._open = false; this._active = -1; this._uid = Math.random().toString(36).slice(2, 8);
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'suggestions') this._suggestions = this.parse(value);
    if (!this.shadowRoot || !this.isConnected) return;
    if (name === 'value') {
      const input = this.shadowRoot.querySelector('input');
      if (input && input.value !== (value || '')) input.value = value || '';
      return;
    }
    this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) ? v.map(String) : null; }
    catch { return null; }
  }
  get suggestions() { return this._suggestions || this.parse(this.getAttribute('suggestions')) || []; }
  set suggestions(v) { this._suggestions = Array.isArray(v) ? v.map(String) : null; this.renderList(); }
  get value() { const i = this.shadowRoot.querySelector('input'); return i ? i.value : (this.getAttribute('value') || ''); }
  set value(v) { this.setAttribute('value', v ?? ''); }

  emit(name, query) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: { query } }));
  }
  filtered() {
    const q = this.value.trim().toLowerCase();
    const all = this.suggestions;
    return (q ? all.filter((s) => s.toLowerCase().includes(q)) : all).slice(0, 8);
  }

  render() {
    const placeholder = this.getAttribute('placeholder') || 'Search products, brands and shops';
    const value = this.getAttribute('value') || '';
    const listId = `bz-list-${this._uid}`;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .wrap{position:relative}
      form{display:flex;align-items:stretch;background:var(--bz-surface,#fff);border:2px solid var(--bz-primary,#0f766e);border-radius:999px;overflow:hidden;transition:box-shadow .15s ease}
      form:focus-within{box-shadow:0 0 0 3px var(--bz-surface-muted,#f1f5f9),var(--bz-shadow,0 4px 14px rgba(15,118,110,.18))}
      input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:11px 6px 11px 18px;font:inherit;font-size:15px;color:var(--bz-text,#0f172a)}
      input::placeholder{color:var(--bz-text-muted,#64748b)}
      .go{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;border:0;cursor:pointer;padding:0 20px;background:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);font:inherit;font-size:14.5px;font-weight:700;transition:background .15s ease}
      .go:hover{background:var(--bz-primary-hover,#0b5e57)}
      .go:focus-visible{outline:2px solid var(--bz-accent,#f59e0b);outline-offset:-3px}
      .go svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
      ul{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:60;list-style:none;margin:0;padding:6px;background:var(--bz-surface,#fff);border:1px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);box-shadow:var(--bz-shadow,0 12px 32px rgba(15,23,42,.16));max-height:320px;overflow:auto}
      ul[hidden]{display:none}
      li{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;font-size:14.5px;cursor:pointer;color:var(--bz-text,#0f172a)}
      li .hint{color:var(--bz-text-muted,#64748b);font-size:13px;flex:0 0 auto}
      li[aria-selected="true"],li:hover{background:var(--bz-surface-muted,#f1f5f9)}
      @media (max-width:480px){.go{padding:0 14px}.go .go-label{display:none}input{padding-left:14px}}
      @media (prefers-reduced-motion:reduce){form,.go{transition:none}}
    </style>
    <div class="wrap">
      <form role="search">
        <input type="search" role="combobox" aria-expanded="false" aria-controls="${listId}"
          aria-autocomplete="list" aria-label="Search" autocomplete="off"
          placeholder="${esc(placeholder)}" value="${esc(value)}">
        <button class="go" type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
          <span class="go-label">Search</span>
        </button>
      </form>
      <ul id="${listId}" role="listbox" aria-label="Search suggestions" hidden></ul>
    </div>`;

    const input = this.shadowRoot.querySelector('input');
    const form = this.shadowRoot.querySelector('form');
    input.addEventListener('input', () => {
      this._active = -1; this._open = true; this.renderList();
      this.emit('bz-search-input', input.value);
    });
    input.addEventListener('focus', () => { if (this.suggestions.length) { this._open = true; this.renderList(); } });
    input.addEventListener('blur', () => setTimeout(() => { this._open = false; this.renderList(); }, 120));
    input.addEventListener('keydown', (e) => this.onKey(e));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const items = this.filtered();
      if (this._open && this._active >= 0 && items[this._active] !== undefined) {
        this.choose(items[this._active]);
      } else {
        this._open = false; this.renderList();
        this.emit('bz-search', input.value.trim());
      }
    });
    this.renderList();
  }

  onKey(e) {
    const input = this.shadowRoot.querySelector('input');
    const items = this.filtered();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      this._open = true;
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      this._active = (this._active + dir + items.length) % items.length;
      this.renderList();
      input.setAttribute('aria-activedescendant', `bz-opt-${this._uid}-${this._active}`);
    } else if (e.key === 'Escape') {
      this._open = false; this._active = -1; this.renderList();
      input.removeAttribute('aria-activedescendant');
    } else if (e.key === 'Enter' && this._open && this._active >= 0 && items[this._active] !== undefined) {
      e.preventDefault();
      this.choose(items[this._active]);
    }
  }

  choose(query) {
    const input = this.shadowRoot.querySelector('input');
    input.value = query;
    this._open = false; this._active = -1; this.renderList();
    this.emit('bz-suggestion-select', query);
    this.emit('bz-search', query);
  }

  renderList() {
    const list = this.shadowRoot.querySelector('ul');
    const input = this.shadowRoot.querySelector('input');
    if (!list || !input) return;
    const items = this.filtered();
    const show = this._open && items.length > 0;
    list.hidden = !show;
    input.setAttribute('aria-expanded', String(show));
    list.innerHTML = items.map((s, i) => `
      <li role="option" id="bz-opt-${this._uid}-${i}" data-index="${i}"
        aria-selected="${i === this._active}">
        <span class="hint" aria-hidden="true">↗</span><span>${esc(s)}</span>
      </li>`).join('');
    list.querySelectorAll('li').forEach((li) => {
      li.addEventListener('mousedown', (e) => { e.preventDefault(); this.choose(items[Number(li.dataset.index)]); });
      li.addEventListener('mouseenter', () => { this._active = Number(li.dataset.index); this.renderList(); });
    });
  }
}
if (!customElements.get('bz-search-bar')) customElements.define('bz-search-bar', BzSearchBar);
