/**
 * bz-toast-stack — fixed corner stack of transient notifications.
 *
 * Attributes:
 *   None. Configure each toast through push().
 *
 * Methods:
 *   push({ type, title, message, actionLabel, duration }) -> id
 *     type: "success" | "error" | "info" (default "info")
 *     title: short heading text
 *     message: supporting text
 *     actionLabel: optional action button label
 *     duration: auto-dismiss delay in ms (default 4000; 0 keeps it open)
 *   show(options) -> id   Alias of push().
 *   dismiss(id)           Dismiss one toast by id.
 *   clear()               Dismiss every toast.
 *
 * Events:
 *   bz-toast-action  { id }  Action button clicked (toast then dismisses).
 *   bz-toast-dismiss { id }  Toast dismissed for any reason.
 *
 * Usage:
 *   <script type="module" src="components/toast-stack.js"></script>
 *   <bz-toast-stack id="toasts"></bz-toast-stack>
 *   <script>
 *     document.querySelector('#toasts').push({
 *       type: 'success', title: 'Added to cart', message: 'Wireless earbuds',
 *     });
 *   </script>
 */
class BzToastStack extends HTMLElement {
  #seq = 0;
  #timers = new Map();

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          right: 16px;
          bottom: 16px;
          z-index: 2147483000;
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: min(360px, calc(100vw - 32px));
          font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", sans-serif);
          color: var(--bz-text, #0f172a);
          pointer-events: none;
        }
        .toast {
          pointer-events: auto;
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 14px 14px 14px 16px;
          background: var(--bz-surface, #fff);
          border: 1px solid var(--bz-border, #e2e8f0);
          border-left: 4px solid var(--bz-primary, #0f766e);
          border-radius: var(--bz-radius, 12px);
          box-shadow: var(--bz-shadow, 0 12px 32px rgb(15 23 42 / 0.16));
          animation: bz-toast-in 180ms ease-out;
        }
        .toast[data-type="success"] { border-left-color: var(--bz-success, #16a34a); }
        .toast[data-type="error"] { border-left-color: var(--bz-danger, #dc2626); }
        .toast[data-type="info"] { border-left-color: var(--bz-primary, #0f766e); }
        .icon {
          flex: 0 0 auto;
          width: 26px;
          height: 26px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 700;
          color: var(--bz-on-primary, #fff);
          background: var(--bz-primary, #0f766e);
        }
        .toast[data-type="success"] .icon { background: var(--bz-success, #16a34a); }
        .toast[data-type="error"] .icon { background: var(--bz-danger, #dc2626); }
        .body { flex: 1 1 auto; min-width: 0; }
        .title { font-size: 14px; font-weight: 650; line-height: 1.35; overflow-wrap: anywhere; }
        .message {
          margin-top: 2px;
          font-size: 13px;
          line-height: 1.45;
          color: var(--bz-text-muted, #64748b);
          overflow-wrap: anywhere;
        }
        .message:empty { display: none; }
        .action {
          margin-top: 8px;
          padding: 0;
          border: 0;
          background: none;
          font: inherit;
          font-size: 13px;
          font-weight: 650;
          color: var(--bz-primary, #0f766e);
          cursor: pointer;
        }
        .action:hover { color: var(--bz-primary-hover, #115e59); text-decoration: underline; }
        .close {
          flex: 0 0 auto;
          width: 28px;
          height: 28px;
          display: grid;
          place-items: center;
          padding: 0;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--bz-text-muted, #64748b);
          font: inherit;
          font-size: 18px;
          line-height: 1;
          cursor: pointer;
        }
        .close:hover { background: var(--bz-surface-muted, #f1f5f9); color: var(--bz-text, #0f172a); }
        button:focus-visible {
          outline: 2px solid var(--bz-primary, #0f766e);
          outline-offset: 2px;
        }
        @keyframes bz-toast-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .toast { animation: none; }
        }
      </style>
      <div class="stack" role="status" aria-live="polite" aria-atomic="false"></div>
    `;
    this.#stack = this.shadowRoot.querySelector('.stack');
    // The stack container itself carries layout so live-region semantics
    // stay on one stable node while toasts come and go.
    this.#stack.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
  }

  #stack;

  push(options = {}) {
    const {
      type = 'info',
      title = '',
      message = '',
      actionLabel = '',
      duration = 4000,
    } = options ?? {};
    const kind = ['success', 'error', 'info'].includes(type) ? type : 'info';
    const id = `toast-${++this.#seq}`;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.type = kind;
    toast.dataset.id = id;

    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = kind === 'success' ? '✓' : kind === 'error' ? '!' : 'i';

    const body = document.createElement('div');
    body.className = 'body';
    const titleEl = document.createElement('div');
    titleEl.className = 'title';
    titleEl.textContent = String(title ?? '');
    const messageEl = document.createElement('div');
    messageEl.className = 'message';
    messageEl.textContent = String(message ?? '');
    body.append(titleEl, messageEl);

    if (actionLabel) {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'action';
      action.textContent = String(actionLabel);
      action.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('bz-toast-action', {
          bubbles: true, composed: true, detail: { id },
        }));
        this.dismiss(id);
      });
      body.append(action);
    }

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', () => this.dismiss(id));

    toast.append(icon, body, close);
    this.#stack.append(toast);

    const ms = Number(duration);
    if (Number.isFinite(ms) && ms > 0) {
      const start = () => {
        this.#timers.set(id, setTimeout(() => this.dismiss(id), ms));
      };
      const pause = () => {
        clearTimeout(this.#timers.get(id));
        this.#timers.delete(id);
      };
      toast.addEventListener('mouseenter', pause);
      toast.addEventListener('mouseleave', start);
      toast.addEventListener('focusin', pause);
      toast.addEventListener('focusout', start);
      start();
    }
    return id;
  }

  show(options) {
    return this.push(options);
  }

  dismiss(id) {
    const toast = this.#stack.querySelector(`[data-id="${CSS.escape(String(id))}"]`);
    if (!toast) return;
    clearTimeout(this.#timers.get(id));
    this.#timers.delete(id);
    toast.remove();
    this.dispatchEvent(new CustomEvent('bz-toast-dismiss', {
      bubbles: true, composed: true, detail: { id },
    }));
  }

  clear() {
    for (const toast of [...this.#stack.children]) this.dismiss(toast.dataset.id);
  }

  disconnectedCallback() {
    for (const timer of this.#timers.values()) clearTimeout(timer);
    this.#timers.clear();
  }
}

if (!customElements.get('bz-toast-stack')) {
  customElements.define('bz-toast-stack', BzToastStack);
}
