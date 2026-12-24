/**
 * bz-order-timeline — delivery progress: placed → packed → shipped → delivered.
 *
 * Attributes:
 *   step   Current step: a 0-based index ("0"–"3") or one of
 *          "placed" | "packed" | "shipped" | "delivered" (default "placed").
 *          Steps before it render completed, the step itself is current.
 *   steps  JSON array of { label, detail? }. Defaults to
 *          Order placed / Packed / Shipped / Delivered.
 *
 * Properties:
 *   steps  Same data as the steps attribute, as a live array.
 *
 * Methods: None.
 * Events: None.
 *
 * Usage:
 *   <script type="module" src="components/order-timeline.js"></script>
 *   <bz-order-timeline step="shipped"></bz-order-timeline>
 *   <bz-order-timeline step="1"
 *     steps='[{"label":"Order placed","detail":"12 Dec, 10:24 AM"},
 *             {"label":"Packed"},{"label":"Shipped"},{"label":"Delivered"}]'>
 *   </bz-order-timeline>
 */
const esc = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const DEFAULT_STEPS = [
  { label: 'Order placed' },
  { label: 'Packed' },
  { label: 'Shipped' },
  { label: 'Delivered' },
];
const STEP_NAMES = ['placed', 'packed', 'shipped', 'delivered'];

class BzOrderTimeline extends HTMLElement {
  static observedAttributes = ['step', 'steps'];

  #steps = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  get steps() {
    return this.#resolveSteps();
  }

  set steps(value) {
    this.#steps = Array.isArray(value) ? value : null;
    if (this.isConnected) this.#render();
  }

  connectedCallback() {
    this.#render();
  }

  attributeChangedCallback(name) {
    if (name === 'steps') this.#steps = null;
    if (this.isConnected) this.#render();
  }

  #resolveSteps() {
    if (this.#steps?.length) return this.#steps;
    const raw = this.getAttribute('steps');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.map((step) => ({
            label: String(step?.label ?? ''),
            detail: step?.detail ? String(step.detail) : '',
          }));
        }
      } catch {
        // Malformed JSON falls back to the default delivery steps.
      }
    }
    return DEFAULT_STEPS;
  }

  #resolveCurrent(count) {
    const raw = (this.getAttribute('step') ?? 'placed').trim().toLowerCase();
    const named = STEP_NAMES.indexOf(raw);
    const index = named >= 0 ? named : Number.parseInt(raw, 10);
    if (!Number.isFinite(index)) return 0;
    return Math.min(count - 1, Math.max(0, index));
  }

  #render() {
    const steps = this.#resolveSteps();
    const current = this.#resolveCurrent(steps.length);

    const items = steps.map((step, i) => {
      const state = i < current ? 'done' : i === current ? 'current' : 'upcoming';
      const marker = state === 'done' ? '✓' : '<span class="dot"></span>';
      return `
        <li class="step" data-state="${state}"${state === 'current' ? ' aria-current="step"' : ''}>
          <span class="marker" aria-hidden="true">${marker}</span>
          <span class="text">
            <span class="label">${esc(step.label)}</span>
            ${step.detail ? `<span class="detail">${esc(step.detail)}</span>` : ''}
          </span>
        </li>`;
    }).join('');

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", sans-serif);
          color: var(--bz-text, #0f172a);
        }
        ol {
          display: flex;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .step {
          position: relative;
          flex: 1 1 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
          min-width: 0;
        }
        .step::before,
        .step::after {
          content: "";
          position: absolute;
          top: 15px;
          height: 3px;
          width: 50%;
          background: var(--bz-border, #e2e8f0);
        }
        .step::before { left: 0; }
        .step::after { right: 0; }
        .step:first-child::before,
        .step:last-child::after { display: none; }
        .step[data-state="done"]::before,
        .step[data-state="done"]::after,
        .step[data-state="current"]::before {
          background: var(--bz-primary, #0f766e);
        }
        .marker {
          position: relative;
          z-index: 1;
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          font-size: 15px;
          font-weight: 700;
          background: var(--bz-surface, #fff);
          border: 2px solid var(--bz-border, #e2e8f0);
          color: var(--bz-text-muted, #64748b);
        }
        .step[data-state="done"] .marker {
          background: var(--bz-primary, #0f766e);
          border-color: var(--bz-primary, #0f766e);
          color: var(--bz-on-primary, #fff);
        }
        .step[data-state="current"] .marker {
          border-color: var(--bz-primary, #0f766e);
        }
        .dot {
          width: 12px;
          height: 12px;
          border-radius: 999px;
          background: var(--bz-border, #e2e8f0);
        }
        .step[data-state="current"] .dot {
          background: var(--bz-primary, #0f766e);
          animation: bz-pulse 1.6s ease-in-out infinite;
        }
        .text { display: flex; flex-direction: column; gap: 2px; padding: 0 4px; }
        .label { font-size: 13px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
        .step[data-state="upcoming"] .label { color: var(--bz-text-muted, #64748b); font-weight: 500; }
        .detail { font-size: 12px; line-height: 1.4; color: var(--bz-text-muted, #64748b); overflow-wrap: anywhere; }
        @keyframes bz-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgb(15 118 110 / 0.35); }
          50% { box-shadow: 0 0 0 7px rgb(15 118 110 / 0); }
        }
        @container (max-width: 520px) {
          ol { flex-direction: column; gap: 0; }
          .step {
            flex-direction: row;
            align-items: flex-start;
            text-align: left;
            gap: 14px;
            padding-bottom: 22px;
          }
          .step:last-child { padding-bottom: 0; }
          .step::before { display: none; }
          .step::after {
            top: 34px;
            bottom: 2px;
            left: 14.5px;
            right: auto;
            width: 3px;
            height: auto;
          }
          .step:last-child::after { display: none; }
          .step[data-state="done"]::after { background: var(--bz-primary, #0f766e); }
          .step[data-state="current"]::after { background: var(--bz-border, #e2e8f0); }
          .text { padding: 5px 0 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .step[data-state="current"] .dot { animation: none; }
        }
      </style>
      <ol aria-label="Order progress">${items}</ol>
    `;
  }
}

if (!customElements.get('bz-order-timeline')) {
  customElements.define('bz-order-timeline', BzOrderTimeline);
}
