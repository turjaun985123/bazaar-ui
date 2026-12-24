/**
 * bz-qa-item — one question-and-answer entry for a product page, with
 * Q/A badges and a helpful vote toggle on the answer.
 *
 * Attributes:
 *   question       The question text.
 *   answer         The answer text. "No answer yet" shows when absent.
 *   asker          Name of the person who asked.
 *   answerer       Name of the person who answered.
 *   helpful-count  Starting helpful vote count. Default 0.
 *
 * Events:
 *   bz-helpful-vote  detail: { helpfulCount, voted }
 *
 * Usage:
 *   <script type="module" src="components/qa-item.js"></script>
 *   <bz-qa-item question="Is it waterproof?" asker="Rahim"
 *     answer="Yes, IPX5 splash resistant." answerer="TechBazaar"
 *     helpful-count="18"></bz-qa-item>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

class BzQaItem extends HTMLElement {
  static get observedAttributes() {
    return ['question', 'answer', 'asker', 'answerer', 'helpful-count'];
  }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._voted = false; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  render() {
    const question = this.getAttribute('question') || '';
    const answer = this.getAttribute('answer') || '';
    const asker = this.getAttribute('asker') || '';
    const answerer = this.getAttribute('answerer') || '';
    const helpful = num(this.getAttribute('helpful-count')) + (this._voted ? 1 : 0);

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
      }
      * { box-sizing: border-box; }
      .item {
        padding: 1rem 1.1rem; background: var(--bz-surface, #fff);
        color: var(--bz-text, #0f172a);
        border: 1px solid var(--bz-border, #e2e8f0);
        border-radius: var(--bz-radius, 12px);
        box-shadow: var(--bz-shadow, 0 1px 3px rgba(15, 23, 42, .08));
      }
      .row { display: flex; gap: .7rem; align-items: flex-start; }
      .row + .row { margin-top: .8rem; }
      .badge {
        flex: 0 0 auto; width: 1.55rem; height: 1.55rem; border-radius: 8px;
        display: grid; place-items: center; font-size: .82rem; font-weight: 800;
      }
      .badge.q { background: var(--bz-accent, #f59e0b); color: #1c1005; }
      .badge.a { background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff); }
      .content { min-width: 0; flex: 1; }
      .question { margin: 0; font-weight: 700; line-height: 1.45; overflow-wrap: anywhere; }
      .answer { margin: 0; line-height: 1.55; overflow-wrap: anywhere; }
      .no-answer { margin: 0; font-style: italic; color: var(--bz-text-muted, #64748b); }
      .byline { margin-top: .25rem; font-size: .8rem; color: var(--bz-text-muted, #64748b); }
      .foot { margin-top: .8rem; padding-left: 2.25rem; }
      .helpful {
        padding: .42rem .9rem; font: inherit; font-size: .85rem; font-weight: 600;
        border: 1.5px solid var(--bz-border, #e2e8f0); cursor: pointer;
        border-radius: 999px; background: var(--bz-surface, #fff);
        color: var(--bz-text, #0f172a);
        transition: border-color .15s ease, color .15s ease, background .15s ease;
      }
      .helpful:hover { border-color: var(--bz-primary, #0f766e); color: var(--bz-primary, #0f766e); }
      .helpful[aria-pressed="true"] {
        border-color: var(--bz-primary, #0f766e);
        background: var(--bz-surface-muted, #f1f5f9);
        color: var(--bz-primary, #0f766e);
      }
      .helpful:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { .helpful { transition: none; } }
    </style>
    <div class="item">
      <div class="row">
        <span class="badge q" aria-hidden="true">Q</span>
        <div class="content">
          <p class="question">${esc(question)}</p>
          ${asker ? `<div class="byline">Asked by ${esc(asker)}</div>` : ''}
        </div>
      </div>
      <div class="row">
        <span class="badge a" aria-hidden="true">A</span>
        <div class="content">
          ${answer
            ? `<p class="answer">${esc(answer)}</p>
               ${answerer ? `<div class="byline">Answered by ${esc(answerer)}</div>` : ''}`
            : '<p class="no-answer">No answer yet</p>'}
        </div>
      </div>
      ${answer ? `<div class="foot">
        <button class="helpful" type="button" aria-pressed="${this._voted}">
          Helpful (${helpful.toLocaleString('en-IN')})
        </button>
      </div>` : ''}
    </div>`;

    this.shadowRoot.querySelector('.helpful')?.addEventListener('click', () => {
      this._voted = !this._voted;
      const helpfulCount = num(this.getAttribute('helpful-count')) + (this._voted ? 1 : 0);
      this.render();
      this.dispatchEvent(new CustomEvent('bz-helpful-vote', {
        bubbles: true, composed: true,
        detail: { helpfulCount, voted: this._voted },
      }));
    });
  }
}

if (!customElements.get('bz-qa-item')) customElements.define('bz-qa-item', BzQaItem);
