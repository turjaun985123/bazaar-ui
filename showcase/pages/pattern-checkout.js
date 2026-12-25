/* BazaarUI showcase pattern: One-page checkout (applier seat 56).
   Binding: docs/redesign/design/showcase-patterns.md sections 4-8.5,
   audits (V-05 blocked commit, H-04 demo data, scope ratification:
   bz-sticky-place-order-bar is DEFER, so the sticky place-order bar is
   a host-owned claim surface, never a lookalike component),
   apply-rulings R-05 (own this file only, scoped styles, no external
   resources, zero emoji, custom inline SVG).
   Route: #/patterns/checkout (routes.json pattern-page; this module is
   the checkout pattern page the dispatcher mounts for slug checkout).
   Query: scenario, section, stage (compact|phone|tablet|desktop|full).
   Guest phone-first, no sign-in wall, OTP only on simulated risk
   step-up, PIN never on this page, simulated order labelled, exact
   poisha totals from the fictional demo cart. Runtime unverified. */

const ICONS = {
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  phone: '<path d="M6.8 3.8h3.2l1.6 4.8-2.2 1.8c1.6.2 3.4 2.2 4.2 4.2l1.8-2.2 4.8 1.6v3.2a2 2 0 0 1-2 2C11 18.8 5.6 13 4.8 6a2 2 0 0 1 2-2.2Z"/>',
};
const FLIP = new Set(['chevron-left', 'chevron-right']);
const icon = (k, s = 20) =>
  `<svg class="pco-ic${FLIP.has(k) ? ' pco-flip' : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
/* Exact poisha to taka text, Latin digits, no rounding. */
const money = (poisha) => {
  const sign = poisha < 0 ? '-' : '';
  const abs = Math.abs(poisha);
  const whole = String(Math.floor(abs / 100));
  const tail = whole.slice(-3); let head = whole.slice(0, -3), grouped = tail;
  while (head.length > 2) { grouped = head.slice(-2) + ',' + grouped; head = head.slice(0, -2); }
  if (head) grouped = head + ',' + grouped;
  return `${sign}\u09F3${grouped}.${String(abs % 100).padStart(2, '0')}`;
};

/* Fictional demo cart (showcase/data/demo.json demo-cart-canonical):
   merchandise 270900, voucher DEMO200 -20000, standard delivery
   6000 + 12000 + 8000 = 26000, payable 276900 poisha. */
const PARCELS = [
  { id: 'demo-parcel-a', seller: 'Nodi Electronics (Demo)', items: 'Wireless earbuds with charging case x 1',
    itemCount: 1, merch: 124900, voucher: 9221, zoneState: 'known', zoneTier: 'metro',
    zoneLabel: 'Inside Dhaka', fees: { standard: 6000, express: 12000 } },
  { id: 'demo-parcel-b', seller: 'Haor Grocery (Demo)', items: 'Mustard oil, 1 litre bottle x 2',
    itemCount: 2, merch: 57000, voucher: 4208, zoneState: 'known', zoneTier: 'sadar',
    zoneLabel: 'District sadar', fees: { standard: 12000, express: 20000 } },
  { id: 'demo-parcel-c', seller: 'Charpara Fashion (Demo)', items: 'Canvas tote bag x 1',
    itemCount: 1, merch: 89000, voucher: 6571, zoneState: 'known', zoneTier: 'suburb',
    zoneLabel: 'Dhaka suburb', fees: { standard: 8000, express: 15000 } },
];
const MERCH = 270900, DISCOUNT = 20000, MOBILE_FEE = 2500;
const COMPONENTS = ['checkout-section', 'phone-field', 'address-form', 'delivery-options',
  'payment-picker', 'otp-input', 'error-summary', 'price-summary'];
const SCENARIOS = [
  ['guest-first-paint', 'Guest checkout, first paint', 'Phone first, no sign-in wall, no one-time code in normal COD, all four sections in the DOM. Try Place order before filling anything: the blocked commit summons the error summary.'],
  ['saved-address', 'Saved address picker', 'A device-saved demo address fills the fields visibly, with the shared-device honesty sentence. The collapsed summary shows the masked phone and area only.'],
  ['otp-step-up', 'Simulated one-time code step-up', 'Simulated: the reason is stated before any code is sent, the panel sits inside section 1, and the section cannot complete while verification is outstanding. Any complete 6-digit code is accepted by the simulated host after 1 second; no code is sent anywhere.'],
  ['stale-after-edit', 'Stale after address edit', 'Delivery and payment are stale with reasons after an address edit. Place order is blocked and names the stale section until each is confirmed again.'],
  ['blocked-error-summary', 'Blocked attempt, error summary', 'An attemptable blocked commit: summary links expand their section and focus the field, and fixing a field repairs the list live.'],
  ['multi-parcel-pending', 'Multi-parcel, pending fee', 'One parcel fee is still pending. A pending fee is never Free, and the incomplete figure is never labelled Total.'],
  ['cod-advance-split', 'COD advance split', 'Due on delivery leads, the delivery-charge advance carries refund terms, the fee is stated before handoff, and no PIN is ever asked for on this page.'],
  ['unknown-outcome', 'Unknown outcome', 'Simulated payment outcome is unknown. Check status is the only primary action; paying again is not offered while the outcome is unknown.'],
];
const STAGES = [['compact', '320', 320], ['phone', '390', 390], ['tablet', '768', 768],
  ['desktop', '1024', 1024], ['full', 'Full', null]];
const DECLARED_EVENTS = new Set(['bz-checkout-section-toggle', 'bz-checkout-section-continue',
  'bz-phone-input', 'bz-phone-change', 'bz-address-change', 'bz-address-invalid',
  'bz-delivery-change', 'bz-delivery-pickup-change', 'bz-delivery-disabled-attempt',
  'bz-payment-change', 'bz-payment-status-check', 'bz-payment-error',
  'bz-otp-change', 'bz-verification-submit', 'bz-verification-resend-request',
  'bz-error-summary-activate', 'bz-error-summary-change']);

const CSS = `
.pco{color:var(--bz-text);font:400 1rem/1.55 var(--bz-font,system-ui,sans-serif);container-type:inline-size;container-name:bz-shell}
.pco *{box-sizing:border-box}.pco [hidden]{display:none!important}
.pco h1{font-size:2rem;line-height:1.15;margin:var(--bz-space-2) 0 var(--bz-space-4)}
.pco h2{font-size:1.375rem;margin:var(--bz-space-10) 0 var(--bz-space-5)}.pco h3{font-size:1.0625rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}
.pco p{max-width:72ch;margin:var(--bz-space-4) 0}.pco .pco-muted{color:var(--bz-text-muted)}
.pco code{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875rem;overflow-wrap:anywhere}
.pco a{color:var(--bz-primary-text)}.pco-ic{flex:none;vertical-align:-4px}
[dir="rtl"] .pco-flip{transform:scaleX(-1)}
.pco :focus-visible{outline:3px solid var(--bz-focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--bz-focus-inner)}
.pco-crumbs{display:flex;gap:var(--bz-space-4);align-items:center;min-height:44px;font-size:.875rem}
.pco-fact{font-size:.8125rem;color:var(--bz-text-muted);font-variant-numeric:tabular-nums}
.pco-nav{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0}
.pco-nav a{display:inline-flex;align-items:center;min-height:44px;padding:calc(var(--bz-space-1) * 3.6) calc(var(--bz-space-1) * 6.4);border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:999px;text-decoration:none;color:var(--bz-text);background:var(--bz-surface)}
.pco-disclosure{display:flex;gap:calc(var(--bz-space-1) * 4.8);align-items:flex-start;border:1.5px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);margin:var(--bz-space-5) 0;background:var(--bz-surface);color:var(--bz-text)}
.pco-chips{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-5) 0}
.pco-chip{display:inline-flex;align-items:center;gap:calc(var(--bz-space-1) * 3.2);min-height:44px;padding:calc(var(--bz-space-1) * 3.6) var(--bz-space-6);border-radius:999px;border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text);font:inherit;font-size:.9375rem;cursor:pointer}
.pco-chip[aria-pressed="true"]{background:var(--bz-primary-soft);box-shadow:inset 0 0 0 2px var(--bz-primary);color:var(--bz-primary-text);font-weight:650}
.pco-toolbar{display:flex;flex-wrap:wrap;gap:var(--bz-space-5) var(--bz-space-8);align-items:center;margin:var(--bz-space-5) 0}
.pco-tool-label{font-size:.8125rem;font-weight:650;display:block;margin-bottom:var(--bz-space-2)}
.pco-stage-scroll{overflow-x:auto}
.pco-stage-frame{border:1px solid var(--bz-border);border-radius:16px;background:var(--bz-surface);padding:var(--bz-space-6)}
.pco-stage{border:1px dashed var(--bz-border-strong,var(--bz-border));border-radius:12px;container-type:inline-size;container-name:bz-shell;margin-inline:auto}
.pco-viewport{max-height:clamp(560px,80dvh,900px);overflow-y:auto;scroll-padding-block:var(--bz-space-13)}
.pco-caption{font-size:.8125rem;color:var(--bz-text);margin-top:var(--bz-space-4)}
.pco-demo{padding:var(--bz-space-6);display:grid;gap:var(--bz-space-6)}
.pco-demo-head{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:baseline;justify-content:space-between}
.pco-demo-head h3{margin:0;font-size:1.25rem}
.pco-progress{font-size:.875rem;color:var(--bz-text-muted);margin:0}
.pco-cols{display:grid;gap:var(--bz-space-6);align-items:start}
.pco-main{display:grid;gap:var(--bz-space-6);min-width:0}
.pco-side{display:grid;gap:var(--bz-space-6);min-width:0}
.pco-bar{position:sticky;inset-block-end:0;z-index:2;background:var(--bz-surface);border-top:1px solid var(--bz-border-strong,var(--bz-border));padding:var(--bz-space-5) var(--bz-space-6);display:grid;gap:calc(var(--bz-space-1) * 2.8)}
.pco-bar-amounts{display:flex;flex-wrap:wrap;gap:var(--bz-space-2) var(--bz-space-6);font-variant-numeric:tabular-nums;font-size:.9375rem}
.pco-bar-amounts strong{font-size:1.0625rem}
.pco-place{min-height:56px;border:0;border-radius:12px;background:var(--bz-primary);color:var(--bz-on-primary);font:inherit;font-weight:700;font-size:1rem;cursor:pointer;padding:calc(var(--bz-space-1) * 4.8) var(--bz-space-7);width:100%}
.pco-place[aria-disabled="true"]{background:var(--bz-surface-muted);color:var(--bz-text-muted);box-shadow:inset 0 0 0 1.5px var(--bz-border-strong,var(--bz-border))}
.pco-bar-note{font-size:.8125rem;color:var(--bz-text);margin:0}
.pco-host-note{font-size:.875rem;border-inline-start:3px solid var(--bz-primary);padding:var(--bz-space-2) var(--bz-space-5);margin:var(--bz-space-4) 0}
.pco-btn{display:inline-flex;align-items:center;gap:calc(var(--bz-space-1) * 3.6);min-height:44px;padding:calc(var(--bz-space-1) * 3.6) calc(var(--bz-space-1) * 7.2);border-radius:10px;border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-primary-text);font:inherit;font-weight:650;cursor:pointer}
.pco-review{margin:0;padding-inline-start:var(--bz-space-7);display:grid;gap:calc(var(--bz-space-1) * 2.8)}
.pco-outcome{border:1.5px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);background:var(--bz-surface-muted)}
.pco-log{border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);margin-top:var(--bz-space-6);background:var(--bz-surface-inset,var(--bz-surface))}
.pco-log ol{margin:var(--bz-space-4) 0;padding-inline-start:var(--bz-space-7);display:grid;gap:calc(var(--bz-space-1) * 2.4);font-size:.875rem}
.pco-log .pco-undeclared{color:var(--bz-danger-text);font-weight:650}
.pco-table-wrap{overflow-x:auto}
.pco table{border-collapse:collapse;width:100%;font-size:.9375rem}
.pco th,.pco td{border:1px solid var(--bz-border);padding:calc(var(--bz-space-1) * 4.4) calc(var(--bz-space-1) * 5.6);text-align:start;vertical-align:top}
.pco th{background:var(--bz-surface-muted)}
.pco-tree{background:var(--bz-surface-inset,var(--bz-surface-muted));border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);overflow-x:auto;font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.8125rem;line-height:1.55;white-space:pre}
.pco-code{background:var(--bz-surface-inset,var(--bz-surface-muted));border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);overflow-x:auto;font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.8125rem;line-height:1.6}
.pco-prevnext{display:grid;gap:var(--bz-space-6);margin-top:var(--bz-space-10)}
.pco-prevnext a{display:grid;gap:calc(var(--bz-space-1) * 1.6);border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);text-decoration:none;color:var(--bz-text);background:var(--bz-surface);min-height:44px}
.pco-prevnext .pco-eyebrow{font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;color:var(--bz-text-muted)}
.pco-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container bz-shell (min-width:900px){
  .pco-cols{grid-template-columns:minmax(0,1fr) 340px}
  .pco-side{position:sticky;inset-block-start:var(--bz-space-6)}
  .pco-bar{position:static;border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px}
}
@container bz-shell (min-width:560px){.pco-prevnext{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.pco *{transition-duration:var(--bz-duration-0)!important;animation:none!important}}
:root[data-bz-motion="reduce"] .pco *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
@media (forced-colors:active){
  .pco-stage-frame,.pco-stage,.pco-log,.pco-outcome,.pco-tree,.pco-code,.pco-prevnext a{background:Canvas;color:CanvasText;border-color:CanvasText}
  .pco-place{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
  .pco-chip[aria-pressed="true"]{box-shadow:inset 0 0 0 2px Highlight}
  .pco :focus-visible{outline:3px solid Highlight;box-shadow:none}
}`;

/* ---------------- demo host ----------------
   The host owns the section state machine, stale propagation, totals
   verification to the poisha, and the simulated order. Phone and OTP
   values are never logged, stored, or put in the URL. */
function freshState(id) {
  const s = {
    id, modified: false, attempt: 0, errors: [], outcome: null,
    phoneValid: false, phoneMasked: null, addressValid: false, otp: null,
    contact: 'current', delivery: 'upcoming', payment: 'upcoming', review: 'upcoming',
    selections: { 'demo-parcel-a': 'standard', 'demo-parcel-b': 'standard', 'demo-parcel-c': 'standard' },
    pendingParcel: null, payValue: null, payStatus: 'idle', stale: {},
    contactSummary: '', deliverySummary: '', paymentSummary: '',
  };
  const done = (summary) => { s.contact = 'complete'; s.contactSummary = summary; s.phoneValid = true; s.addressValid = true; };
  if (id === 'saved-address') { done('+880 17xx xxx 210, Demo area, Dhaka'); s.delivery = 'current'; }
  if (id === 'otp-step-up') { s.otp = 'awaiting'; s.phoneValid = true; s.addressValid = true; s.phoneMasked = '+880 17xx xxx 210'; }
  if (id === 'stale-after-edit') {
    done('+880 17xx xxx 210, Demo area, Dhaka');
    s.delivery = 'stale'; s.payment = 'stale'; s.payValue = 'cod';
    s.stale = { delivery: 'address-changed', payment: 'address-changed' };
    s.deliverySummary = 'Standard courier, 3 parcels'; s.paymentSummary = 'Cash on delivery';
  }
  if (id === 'blocked-error-summary') {
    s.contact = 'needs-attention'; s.delivery = 'complete'; s.payment = 'needs-attention';
    s.deliverySummary = 'Standard courier, 3 parcels';
    s.errors = blockedErrors();
  }
  if (id === 'multi-parcel-pending') {
    done('+880 17xx xxx 210, Demo area, Dhaka');
    s.delivery = 'current'; s.pendingParcel = 'demo-parcel-b';
  }
  if (id === 'cod-advance-split' || id === 'unknown-outcome') {
    done('+880 17xx xxx 210, Demo area, Dhaka');
    s.delivery = 'complete'; s.deliverySummary = 'Standard courier, 3 parcels';
    s.payment = 'complete'; s.payValue = 'cod'; s.paymentSummary = 'Cash on delivery';
    s.review = 'current';
    if (id === 'unknown-outcome') { s.payValue = 'mobile-example'; s.paymentSummary = 'Mobile banking, ExamplePay (demo)'; s.payStatus = 'pending-unknown'; s.outcome = 'unknown'; }
  }
  return s;
}
const blockedErrors = () => [
  { id: 'phone', targetKind: 'field', fieldId: 'phone', sectionLabel: 'Contact and address', code: 'required', message: 'Mobile number is required for delivery updates.' },
  { id: 'district', targetKind: 'field', fieldId: 'district', sectionLabel: 'Contact and address', code: 'required', message: 'District is required. Choose a district.' },
  { id: 'payment', targetKind: 'section', sectionId: 'payment', sectionLabel: 'Payment', code: 'required', message: 'Choose a payment method. Nothing has been charged.' },
];

export async function mount(root, ctx = {}) {
  if (!root) return () => {};
  const query = ctx.query || {};
  const knownScenario = SCENARIOS.some(([id]) => id === query.scenario);
  let scenarioId = knownScenario ? query.scenario : 'guest-first-paint';
  let stage = STAGES.some(([id]) => id === query.stage) ? query.stage : 'phone';
  let heightMode = 'viewport';
  let state = freshState(scenarioId);
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); };

  const page = document.createElement('div');
  page.className = 'pco';
  page.innerHTML = `<style>${CSS}</style>
  <nav class="pco-crumbs" aria-label="Breadcrumb"><a href="#/patterns">Patterns</a>
    <span aria-hidden="true">${icon('chevron-right', 16)}</span>
    <span aria-current="page">One-page checkout</span></nav>
  <h1 tabindex="-1">One-page checkout</h1>
  <p>Guest checkout on one page: phone first, four sections in dependency
  order, delivery and payment stated before commitment, and a place-order
  bar that can always be attempted and always explains a block. The host
  owns the section state machine, stale propagation, and totals verified
  to the poisha; the components own their fields and refuse invented
  defaults.</p>
  <p class="pco-fact">${COMPONENTS.length} components, ${SCENARIOS.length} scenarios,
  plus a host-owned sticky place-order bar. Default stage 390px.</p>
  <nav class="pco-nav" aria-label="On this page">
    ${['demo', 'composition', 'scenarios', 'guidance', 'code', 'accessibility']
      .map((s) => `<a href="#/patterns/checkout?section=${s}" data-section-link="${s}">${s[0].toUpperCase() + s.slice(1)}</a>`).join('')}
  </nav>

  <section data-section="demo" aria-labelledby="pco-demo-h">
    <h2 id="pco-demo-h" tabindex="-1">Demo</h2>
    <p class="pco-disclosure">${icon('info-circle')}<span>Live composition. Demo data is
    fictional: products, prices, sellers, orders, and people are invented;
    the components, arithmetic, and wiring are real. Placing an order here
    is simulated and submits nothing.</span></p>
    <div class="pco-chips" role="group" aria-label="Scenarios" data-chips></div>
    <p data-scenario-caption></p>
    ${query.scenario && !knownScenario ? `<p>Scenario "${esc(query.scenario)}" was not found; the default scenario is shown.</p>` : ''}
    <p data-modified hidden></p>
    <div class="pco-toolbar">
      <div><span class="pco-tool-label" id="pco-stage-label">Stage width</span>
        <div class="pco-chips" role="group" aria-labelledby="pco-stage-label" data-stages style="margin:0"></div></div>
      <div><span class="pco-tool-label" id="pco-height-label">Stage height</span>
        <div class="pco-chips" role="group" aria-labelledby="pco-height-label" data-heights style="margin:0"></div></div>
      <button type="button" class="pco-btn" data-reset>${icon('refresh')}Reset demo</button>
    </div>
    <div class="pco-stage-scroll"><div class="pco-stage-frame" data-frame>
      <div class="pco-stage" data-stage>
        <div class="pco-viewport" data-viewport tabindex="0" role="region" aria-label="Demo viewport, scrolls">
          <div class="pco-demo" role="region" aria-label="Live demo: One-page checkout. Fictional demo data." data-demo></div>
        </div>
      </div>
    </div></div>
    <p class="pco-caption" data-stage-caption></p>
    <div class="pco-log">
      <h3 style="margin-top:0">Events and host wiring</h3>
      <p class="pco-muted">Real events from the live demo, newest first, with the demo
      host response. Latest 50 entries. Phone numbers and codes are withheld by contract.</p>
      <button type="button" class="pco-btn" data-clear-log>${icon('trash')}Clear log</button>
      <ol data-log></ol>
      <p data-log-empty>No events yet. Interact with the demo.</p>
    </div>
  </section>
  <div data-docs></div>
  <nav class="pco-prevnext" aria-label="Previous and next pattern">
    <a href="#/patterns/cart"><span class="pco-eyebrow">Previous pattern</span><span>${icon('chevron-left', 16)} Cart page and drawer</span></a>
    <a href="#/patterns/order-tracking"><span class="pco-eyebrow">Next pattern</span><span>Order tracking ${icon('chevron-right', 16)}</span></a>
  </nav>
  <p class="pco-vh" role="status" aria-live="polite" data-live></p>`;
  root.replaceChildren(page);

  const $ = (sel) => page.querySelector(sel);
  const announce = (msg) => { const el = $('[data-live]'); el.textContent = ''; requestAnimationFrame(() => { el.textContent = msg; }); };
  const syncQuery = () => {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    if (scenarioId === 'guest-first-paint') q.delete('scenario'); else q.set('scenario', scenarioId);
    if (stage === 'phone') q.delete('stage'); else q.set('stage', stage);
    const s = q.toString();
    history.replaceState(history.state, '', '#/patterns/checkout' + (s ? '?' + s : ''));
  };

  /* ---- event log ---- */
  const logEl = $('[data-log]');
  let logCount = 0, dropped = 0;
  const log = (name, detail, response) => {
    $('[data-log-empty]').hidden = true;
    const declared = DECLARED_EVENTS.has(name);
    const SAFE_KEYS = new Set(['sectionId', 'fieldId', 'parcelId', 'valid',
      'kind', 'checkKind', 'attemptRef', 'errors']);
    const safe = Object.entries(detail || {})
      .filter(([k]) => SAFE_KEYS.has(k)
        || (k === 'value' && (name === 'bz-delivery-change' || name === 'bz-payment-change')))
      .map(([k, v]) => `${k}=${v === null ? 'null' : Array.isArray(v) ? v.length : v}`).join(', ');
    const li = document.createElement('li');
    if (!declared) li.className = 'pco-undeclared';
    li.innerHTML = `<code>${esc(name)}</code> ${esc(safe)}${declared ? '' : ' Undeclared event - wiring mismatch.'}
      <span class="pco-muted">${esc(response)}</span>`;
    logEl.prepend(li);
    logCount += 1;
    while (logEl.children.length > 50) { logEl.lastElementChild.remove(); dropped += 1; }
    if (dropped) logEl.dataset.dropped = String(dropped);
  };
  $('[data-clear-log]').addEventListener('click', () => {
    logEl.replaceChildren(); logCount = 0; dropped = 0; $('[data-log-empty]').hidden = false;
  });

  /* ---- money: host verifies every figure to the poisha ---- */
  const deliveryFee = (p) => state.pendingParcel === p.id && state.selections[p.id] === 'standard'
    ? null : p.fees[state.selections[p.id]];
  const totals = () => {
    const fees = PARCELS.map(deliveryFee);
    const pending = fees.some((f) => f === null);
    const delivery = fees.reduce((a, f) => a + (f || 0), 0);
    const base = MERCH - DISCOUNT + delivery;
    const fee = state.payValue === 'mobile-example' ? MOBILE_FEE : 0;
    const total = base + fee;
    const payNow = state.payValue === 'cod' ? delivery
      : state.payValue ? total : null;
    const due = state.payValue === 'cod' ? MERCH - DISCOUNT : state.payValue ? 0 : null;
    return { fees, pending, delivery, base, fee, total, payNow, due };
  };
  const deliveryOptions = (p) => ['standard', 'express'].map((kind) => {
    const pending = state.pendingParcel === p.id && kind === 'standard';
    return {
      value: kind, kind, label: kind === 'standard' ? 'Standard courier' : 'Express courier',
      feeState: pending ? 'pending' : 'exact',
      ...(pending ? { pendingReason: 'Seller is confirming this delivery charge.' }
        : { amountPoisha: p.fees[kind] }),
      eta: { state: 'known', earliestDate: kind === 'standard' ? '2026-12-26' : '2026-12-25',
        latestDate: kind === 'standard' ? '2026-12-28' : '2026-12-26' },
      cod: { state: 'available' },
    };
  });
  const paymentMethods = () => {
    const t = totals();
    return [
      { value: 'cod', kind: 'cod', label: 'Cash on delivery', feeState: 'none', feePoisha: 0,
        baseTotalPoisha: t.base, totalPoisha: t.base, payNowPoisha: t.delivery,
        dueOnDeliveryPoisha: MERCH - DISCOUNT,
        advanceReason: 'Delivery charges paid in advance; merchandise due on delivery.',
        advanceRefundTerms: 'The advance is refunded to your mobile banking account if the order is cancelled before dispatch.',
        inspectionTerms: 'You may inspect the parcel before paying the amount due on delivery.',
        advanceMethodLabel: 'mobile banking' },
      { value: 'mobile-example', kind: 'mobile-banking', label: 'Mobile banking, ExamplePay (demo)',
        providerLabel: 'ExamplePay (demo)', handoffKind: 'redirect', feeState: 'exact',
        feePoisha: MOBILE_FEE, feeChargedBy: 'provider', baseTotalPoisha: t.base,
        totalPoisha: t.base + MOBILE_FEE, payNowPoisha: t.base + MOBILE_FEE },
      { value: 'card', kind: 'card', label: 'Card', gatewayLabel: 'Example Gateway (demo)',
        feeState: 'none', feePoisha: 0, baseTotalPoisha: t.base,
        totalPoisha: t.base, payNowPoisha: t.base },
    ];
  };
  const summaryParcels = () => {
    const t = totals();
    return PARCELS.map((p, i) => ({
      id: p.id, sellerName: p.seller, itemCount: p.itemCount,
      itemsSubtotalPoisha: p.merch,
      delivery: t.fees[i] === null
        ? { state: 'pending', zoneLabel: p.zoneLabel, methodLabel: 'Standard courier' }
        : { state: 'exact', amountPoisha: t.fees[i], zoneLabel: p.zoneLabel,
            methodLabel: state.selections[p.id] === 'standard' ? 'Standard courier' : 'Express courier' },
      ...(state.payValue === 'cod' ? { dueOnDeliveryPoisha: p.merch - p.voucher } : {}),
    }));
  };

  const demoEl = $('[data-demo]');
  let els = {};
  const section = (id, kind, step, next, inner) => `
    <bz-checkout-section section-id="${id}" kind="${kind}" step="${step}" total-steps="4"
      heading-level="4" ${next ? `show-continue next-label="${next}"` : ''} data-sec="${id}">${inner}</bz-checkout-section>`;

  function buildDemo() {
    const saved = scenarioId === 'saved-address' || state.contact === 'complete' || state.otp;
    demoEl.innerHTML = `
    <div class="pco-demo-head"><h3>Checkout (demo shop)</h3>
      <p class="pco-progress">Guest checkout. No account needed. Fictional demo data.</p></div>
    <bz-error-summary data-errors action-label="Fix each one, then tap Place order again." heading-level="4"></bz-error-summary>
    <div class="pco-cols"><div class="pco-main">
      ${section('contact', 'contact-address', 1, 'Delivery', `
        <p class="pco-host-note">We start with your mobile number so the rider can reach
        you. No password, no account, and no code for a normal cash-on-delivery order.</p>
        <bz-phone-field purpose="delivery" name="phone" required entity-id="checkout-phone"></bz-phone-field>
        <div data-otp-slot></div>
        <bz-address-form data-address ${saved ? 'mode="edit"' : ''} allow-save-choice save-scope="device"></bz-address-form>
        ${scenarioId === 'saved-address' ? '<p class="pco-host-note">Saved on this device only. Anyone using this device can see this address; remove it before lending the device.</p>' : ''}`)}
      ${section('delivery', 'delivery', 2, 'Payment',
        PARCELS.map((p) => `<bz-delivery-options parcel-id="${p.id}" parcel-label="${esc(p.seller)}"
          zone-state="${p.zoneState}" zone-tier="${p.zoneTier}" zone-label="${esc(p.zoneLabel)}"
          heading-level="5" data-parcel="${p.id}"></bz-delivery-options>`).join('') +
        '<div data-stale-delivery></div>')}
      ${section('payment', 'payment', 3, 'Review items', `
        <bz-payment-picker required data-payment></bz-payment-picker>
        <p class="pco-host-note">${icon('shield-check', 16)} You enter your PIN only on the
        payment provider's own page, never on this page. This demo opens no provider
        page and takes no payment.</p>
        <div data-stale-payment></div>`)}
      ${section('review', 'review', 4, '', `
        <ul class="pco-review">${PARCELS.map((p) =>
          `<li>${esc(p.items)} - ${esc(p.seller)} - ${money(p.merch)}</li>`).join('')}
          <li>Voucher DEMO200 (demo): -${money(DISCOUNT)} on merchandise</li></ul>
        <p class="pco-host-note">${icon('shield-check', 16)} Demo Bazaar (fictional) covers
        orders placed in this demo up to ${money(500000)} per demo order, refunding the
        amount paid for the affected demo order. Demo policy, valid to 31 December 2027.</p>
        <div data-outcome></div>`)}
    </div>
    <div class="pco-side">
      <bz-price-summary variant="checkout" heading-level="4" tax-state="included" data-summary></bz-price-summary>
      <div class="pco-bar" data-bar>
        <div class="pco-bar-amounts" data-bar-amounts></div>
        <button type="button" class="pco-place" data-place></button>
        <p class="pco-bar-note" data-bar-note></p>
      </div>
    </div></div>`;
    els = {
      errors: demoEl.querySelector('[data-errors]'),
      contact: demoEl.querySelector('[data-sec="contact"]'),
      delivery: demoEl.querySelector('[data-sec="delivery"]'),
      payment: demoEl.querySelector('[data-sec="payment"]'),
      review: demoEl.querySelector('[data-sec="review"]'),
      phone: demoEl.querySelector('bz-phone-field'),
      address: demoEl.querySelector('[data-address]'),
      picker: demoEl.querySelector('[data-payment]'),
      summary: demoEl.querySelector('[data-summary]'),
      place: demoEl.querySelector('[data-place]'),
      barAmounts: demoEl.querySelector('[data-bar-amounts]'),
      barNote: demoEl.querySelector('[data-bar-note]'),
      outcome: demoEl.querySelector('[data-outcome]'),
      otpSlot: demoEl.querySelector('[data-otp-slot]'),
    };
    if (saved) {
      els.address.value = { entityId: 'demo-a01', labelKind: 'home', recipientName: 'Demo Buyer',
        divisionId: 'dhaka', districtId: 'dhaka', localityKind: 'city',
        houseRoad: 'House 12 (Demo), Road 5 (Demo)', landmark: 'Beside the demo school gate',
        postalCode: '1205' };
    }
    if (state.otp) renderOtp();
    apply();
  }

  function renderOtp() {
    els.otpSlot.innerHTML = `
      <p class="pco-host-note">Simulated step-up: this order is above the demo shop's
      verification threshold, so we confirm the number before it can complete.
      In this demo no code is sent; any complete 6-digit code is accepted by the
      simulated host after 1 second.</p>
      <bz-otp-input purpose="checkout-step-up" length="6" channel="sms"
        reason-code="high-value" destination-label="${esc(state.phoneMasked || '+880 17xx xxx 210')}"
        sender-label="Demo Bazaar (fictional)" heading-level="5"
        sent-at="2026-12-24T12:00:00+06:00" expires-at="2026-12-24T12:05:00+06:00"
        resend-available-at="2026-12-24T12:00:30+06:00" server-now="2026-12-24T12:00:00+06:00"
        attempts-remaining="3" attempts-max="3" data-otp></bz-otp-input>`;
  }

  const blockers = () => {
    const list = [];
    if (state.otp === 'awaiting') list.push('phone verification in section 1');
    else if (state.contact !== 'complete') list.push('contact and address');
    if (state.delivery === 'stale') list.push('delivery, which needs review again');
    else if (totals().pending) list.push('a delivery charge that is still pending');
    else if (state.delivery !== 'complete' && state.id !== 'guest-first-paint') list.push('delivery');
    if (state.payment === 'stale') list.push('payment, which needs review again');
    else if (!state.payValue) list.push('a payment method');
    return list;
  };

  function apply() {
    const t = totals();
    const setSec = (el, status, summary, staleReason) => {
      el.setAttribute('status', status);
      if (summary) el.setAttribute('summary', summary); else el.removeAttribute('summary');
      if (staleReason) el.setAttribute('stale-reason', staleReason); else el.removeAttribute('stale-reason');
      if (status === 'current' || status === 'needs-attention' || status === 'stale') el.setAttribute('open', '');
      else el.removeAttribute('open');
      const errs = state.errors.filter((e) => (e.sectionLabel || '').toLowerCase().includes(
        el.dataset.sec === 'contact' ? 'contact' : el.dataset.sec));
      if (errs.length) el.setAttribute('error-count', String(errs.length));
      else el.removeAttribute('error-count');
    };
    setSec(els.contact, state.contact, state.contactSummary);
    if (state.otp === 'awaiting') els.contact.setAttribute('current-label', 'Phone verification outstanding');
    else els.contact.removeAttribute('current-label');
    setSec(els.delivery, state.delivery, state.deliverySummary, state.stale.delivery);
    setSec(els.payment, state.payment, state.paymentSummary, state.stale.payment);
    setSec(els.review, state.review, state.review === 'complete' ? '3 parcels, 4 items' : '');

    for (const p of PARCELS) {
      const el = demoEl.querySelector(`[data-parcel="${p.id}"]`);
      el.setAttribute('options', JSON.stringify(deliveryOptions(p)));
      el.setAttribute('value', state.selections[p.id]);
      el.setAttribute('now', '2026-12-24T12:00:00+06:00');
    }
    demoEl.querySelector('[data-stale-delivery]').innerHTML = state.delivery === 'stale'
      ? '<button type="button" class="pco-btn" data-confirm="delivery">Confirm delivery again</button>' : '';
    demoEl.querySelector('[data-stale-payment]').innerHTML = state.payment === 'stale'
      ? '<button type="button" class="pco-btn" data-confirm="payment">Confirm payment again</button>' : '';

    els.picker.setAttribute('methods', JSON.stringify(paymentMethods()));
    if (state.payValue) els.picker.setAttribute('value', state.payValue);
    else els.picker.removeAttribute('value');
    els.picker.setAttribute('status', state.payStatus);
    if (state.payStatus === 'pending-unknown') {
      els.picker.setAttribute('money-state', 'unknown');
      els.picker.setAttribute('attempt-ref', 'DEMO-ATTEMPT-1 (fictional)');
      els.picker.setAttribute('last-checked-at', '2026-12-24T12:00:00+06:00');
    } else { els.picker.removeAttribute('money-state'); els.picker.removeAttribute('attempt-ref'); }

    const sum = els.summary;
    sum.setAttribute('parcels', JSON.stringify(summaryParcels()));
    sum.setAttribute('discounts', JSON.stringify([{ id: 'demo-v01', kind: 'voucher', code: 'DEMO200',
      state: 'applied', realisedPoisha: DISCOUNT, scope: 'order' }]));
    sum.setAttribute('fees', JSON.stringify(state.payValue === 'mobile-example'
      ? [{ id: 'mobile-fee', kind: 'payment', state: 'exact', amountPoisha: MOBILE_FEE,
          label: 'ExamplePay fee, charged by the provider' }] : []));
    sum.setAttribute('total-poisha', String(t.total));
    if (state.payValue) {
      sum.setAttribute('payment-kind', state.payValue === 'cod' ? 'cod' : 'pay-now');
      sum.setAttribute('pay-now-poisha', String(t.payNow));
      sum.setAttribute('due-on-delivery-poisha', String(t.due));
      if (state.payValue === 'cod') {
        sum.setAttribute('advance-reason', 'Delivery charges paid in advance; merchandise due on delivery.');
        sum.setAttribute('advance-refund-terms', 'The advance is refunded to your mobile banking account if the order is cancelled before dispatch.');
        sum.setAttribute('inspection-terms', 'You may inspect the parcel before paying the amount due on delivery.');
      }
    } else {
      sum.removeAttribute('payment-kind'); sum.removeAttribute('pay-now-poisha');
      sum.removeAttribute('due-on-delivery-poisha');
    }

    els.errors.errors = state.errors;
    els.errors.setAttribute('attempt', String(Math.max(1, state.attempt)));

    /* Sticky place-order claim: one primary commit at every width,
       never natively disabled, amount basis always named (V-05). */
    const blocked = blockers();
    if (state.outcome === 'unknown') {
      els.barAmounts.innerHTML = `<span>Payment outcome unknown for <strong>${money(t.total)}</strong></span>`;
      els.place.textContent = 'Check payment status (simulated)';
      els.place.removeAttribute('aria-disabled');
      els.place.setAttribute('aria-label', `Check payment status, simulated. Outcome unknown for ${money(t.total)}. Do not pay again.`);
      els.barNote.textContent = 'Do not pay again while the outcome is unknown. Simulated check; nothing was charged in this demo.';
    } else if (state.outcome === 'simulated-confirmed') {
      els.barAmounts.innerHTML = `<span>Simulated order placed. No real order exists.</span>`;
      els.place.textContent = 'Place order again (simulated)';
      els.place.removeAttribute('aria-disabled');
      els.barNote.textContent = 'Demo only: nothing was submitted, charged, or saved.';
    } else {
      const basis = t.pending ? `Known total before pending delivery: <strong>${money(t.total)}</strong>`
        : state.payValue === 'cod'
          ? `<span>Pay on delivery <strong>${money(t.due)}</strong></span><span>Pay now (advance) ${money(t.payNow)}</span><span>Total ${money(t.total)}</span>`
          : state.payValue ? `<span>Pay now <strong>${money(t.payNow)}</strong></span><span>Total ${money(t.total)}</span>`
          : `<span>Total <strong>${money(t.total)}</strong></span><span>Choose payment to see the split</span>`;
      els.barAmounts.innerHTML = basis;
      els.place.textContent = state.payValue === 'cod' && !t.pending
        ? `Place order (simulated) - pay ${money(t.payNow)} now`
        : 'Place order (simulated)';
      if (blocked.length) els.place.setAttribute('aria-disabled', 'true');
      else els.place.removeAttribute('aria-disabled');
      els.place.setAttribute('aria-label', blocked.length
        ? `Place order, simulated. Blocked: finish ${blocked.join(', ')}. Activate to see what to fix.`
        : `Place order, simulated demo. ${t.pending ? 'Known total' : 'Total'} ${money(t.total)}.`);
      els.barNote.textContent = blocked.length
        ? `Blocked: finish ${blocked.join(', ')}. Activate Place order to see the list. Simulated; no real submit.`
        : 'Simulated order: activating submits nothing and charges nothing.';
    }
    const mod = $('[data-modified]');
    mod.hidden = !state.modified;
    if (state.modified) mod.textContent = `Modified from the ${SCENARIOS.find(([id]) => id === scenarioId)[1]} scenario. Reset demo restores it.`;
  }

  /* ---- wiring: the host answers exactly the declared events ---- */
  const markModified = () => { if (!state.modified) { state.modified = true; apply(); renderChips(); } };
  const repairErrors = () => {
    state.errors = state.errors.filter((e) =>
      !(e.id === 'phone' && state.phoneValid) &&
      !(e.id === 'district' && state.addressValid) &&
      !(e.id === 'payment' && state.payValue));
    if (!state.errors.length && state.contact === 'needs-attention') state.contact = 'current';
    if (!state.errors.some((e) => e.id === 'payment') && state.payment === 'needs-attention') state.payment = 'current';
  };
  const attemptBlocked = (focusSummary) => {
    state.attempt += 1;
    const errs = [];
    if (!state.phoneValid) errs.push(blockedErrors()[0]);
    if (!state.addressValid) errs.push(blockedErrors()[1]);
    if (state.otp === 'awaiting') errs.push({ id: 'otp', targetKind: 'section', sectionId: 'contact',
      sectionLabel: 'Contact and address', code: 'otp-outstanding',
      message: 'Phone verification is outstanding. Finish the simulated code step in section 1.' });
    if (state.delivery === 'stale') errs.push({ id: 'delivery-stale', targetKind: 'section', sectionId: 'delivery',
      sectionLabel: 'Delivery', code: 'stale', message: 'Your address changed. Confirm the delivery options and charge again.' });
    if (totals().pending) errs.push({ id: 'delivery-pending', targetKind: 'section', sectionId: 'delivery',
      sectionLabel: 'Delivery', code: 'pending-fee', message: 'A delivery charge is still pending, so the final total is not known yet.' });
    if (state.payment === 'stale') errs.push({ id: 'payment-stale', targetKind: 'section', sectionId: 'payment',
      sectionLabel: 'Payment', code: 'stale', message: 'Your address changed. Confirm the payment choice again.' });
    else if (!state.payValue) errs.push(blockedErrors()[2]);
    state.errors = errs;
    if (errs.some((e) => e.sectionLabel === 'Contact and address')) state.contact = 'needs-attention';
    if (errs.some((e) => e.id === 'payment')) state.payment = 'needs-attention';
    apply();
    if (focusSummary && errs.length) {
      els.errors.setAttribute('focus-on-render', '');
      els.errors.scrollIntoView({ block: 'start' });
      els.errors.focus?.();
    }
    return errs;
  };

  demoEl.addEventListener('bz-checkout-section-toggle', (e) => {
    const el = demoEl.querySelector(`[data-sec="${e.detail.sectionId}"]`);
    if (el) el.toggleAttribute('open', Boolean(e.detail.open));
    log(e.type, e.detail, 'Host echoed the open state; section status is unchanged.');
  });
  demoEl.addEventListener('bz-checkout-section-continue', (e) => {
    const id = e.detail.sectionId;
    log(e.type, e.detail, 'Host validates the section before advancing; Continue never completes by itself.');
    if (id === 'contact') {
      state.addressValid = Boolean(els.address.validity?.valid);
      if (state.otp === 'awaiting' || !state.phoneValid || !state.addressValid) { attemptBlocked(true); return; }
      state.contact = 'complete';
      state.contactSummary = `${state.phoneMasked || 'Mobile number saved'}, Demo area, Dhaka`;
      state.delivery = state.delivery === 'complete' ? 'complete' : 'current';
      state.errors = state.errors.filter((x) => x.sectionLabel !== 'Contact and address');
    } else if (id === 'delivery') {
      if (state.delivery === 'stale' || totals().pending) { attemptBlocked(true); return; }
      state.delivery = 'complete'; state.deliverySummary = 'Standard courier, 3 parcels';
      state.payment = state.payment === 'complete' ? 'complete' : 'current';
    } else if (id === 'payment') {
      if (state.payment === 'stale' || !state.payValue) { attemptBlocked(true); return; }
      state.payment = 'complete'; state.review = 'current';
    }
    markModified(); apply();
    const next = { contact: els.delivery, delivery: els.payment, payment: els.review }[id];
    next?.focusHeading?.();
  });
  demoEl.addEventListener('bz-phone-input', (e) =>
    log(e.type, e.detail, 'Counts only; the number itself is withheld by contract.'));
  demoEl.addEventListener('bz-phone-change', (e) => {
    state.phoneValid = Boolean(e.detail.valid);
    if (e.detail.valid && e.detail.value) {
      const v = String(e.detail.value);
      state.phoneMasked = `+880 ${v.slice(-9, -7)}xx xxx ${v.slice(-3)}`;
    }
    repairErrors(); markModified(); apply();
    log(e.type, e.detail, 'Host stored validity and a masked summary only; value withheld by contract.');
  });
  demoEl.addEventListener('bz-address-change', (e) => {
    state.addressValid = Boolean(els.address.validity?.valid);
    if (state.delivery === 'complete' || state.payment === 'complete') {
      if (state.delivery === 'complete') { state.delivery = 'stale'; state.stale.delivery = 'address-changed'; }
      if (state.payment === 'complete') { state.payment = 'stale'; state.stale.payment = 'address-changed'; }
    }
    repairErrors(); markModified(); apply();
    log(e.type, e.detail, 'Host re-resolves the zone; completed delivery and payment go stale with reasons.');
  });
  demoEl.addEventListener('bz-address-invalid', (e) =>
    log(e.type, { errors: (e.detail.errors || []).length }, 'Host mirrors the same wording into the error summary.'));
  demoEl.addEventListener('bz-delivery-change', (e) => {
    state.selections[e.detail.parcelId] = e.detail.value;
    if (state.delivery === 'complete') { state.delivery = 'current'; }
    markModified(); apply();
    log(e.type, e.detail, 'Host echoed the selection and recomputed delivery, methods, summary, and bar to the poisha.');
  });
  demoEl.addEventListener('bz-delivery-pickup-change', (e) =>
    log(e.type, e.detail, 'Host echoed the pickup point.'));
  demoEl.addEventListener('bz-delivery-disabled-attempt', (e) =>
    log(e.type, e.detail, 'Host keeps the current selection; the reason stays visible.'));
  demoEl.addEventListener('bz-payment-change', (e) => {
    state.payValue = e.detail.value;
    state.paymentSummary = e.detail.value === 'cod' ? 'Cash on delivery'
      : e.detail.value === 'mobile-example' ? 'Mobile banking, ExamplePay (demo)' : 'Card';
    if (state.payment === 'needs-attention') state.payment = 'current';
    repairErrors(); markModified(); apply();
    log(e.type, e.detail, 'Host echoed the method and recomputed the split; no PIN is collected on this page.');
  });
  demoEl.addEventListener('bz-payment-status-check', (e) => {
    log(e.type, e.detail, 'Simulated host checks after 1 second; the outcome stays unknown in this scenario.');
    els.picker.setAttribute('checking', '');
    later(() => { els.picker.removeAttribute('checking'); announce('Simulated check: payment outcome is still unknown. Do not pay again.'); apply(); }, 1000);
  });
  demoEl.addEventListener('bz-payment-error', (e) =>
    log(e.type, e.detail, 'Host keeps the previous method and total; nothing is silently substituted.'));
  demoEl.addEventListener('bz-otp-change', (e) =>
    log(e.type, e.detail, 'Filled length only; the code is withheld by contract.'));
  demoEl.addEventListener('bz-verification-submit', (e) => {
    log(e.type, e.detail, 'Simulated host verifies after 1 second; code withheld by contract, nothing sent.');
    const otp = demoEl.querySelector('[data-otp]');
    otp?.setAttribute('status', 'verifying');
    later(() => {
      state.otp = 'done'; state.contact = 'complete';
      state.contactSummary = `${state.phoneMasked || '+880 17xx xxx 210'}, Demo area, Dhaka`;
      state.delivery = 'current'; state.errors = [];
      els.otpSlot.innerHTML = '<p class="pco-host-note">Simulated verification complete. No code was sent or checked anywhere real.</p>';
      markModified(); apply(); els.delivery.focusHeading?.();
      announce('Simulated verification complete. Delivery is next.');
    }, 1000);
  });
  demoEl.addEventListener('bz-verification-resend-request', (e) =>
    log(e.type, e.detail, 'Simulated host would resend; this demo sends nothing.'));
  demoEl.addEventListener('bz-error-summary-activate', (e) => {
    log(e.type, e.detail, 'Host expands the section and focuses the field.');
    const secId = e.detail.sectionId || (e.detail.fieldId === 'payment' ? 'payment' : 'contact');
    const sec = demoEl.querySelector(`[data-sec="${secId}"]`);
    sec?.setAttribute('open', '');
    sec?.scrollIntoView({ block: 'start' });
    if (e.detail.fieldId === 'phone') els.phone.focus?.();
    else if (e.detail.fieldId === 'district') els.address.focusFirstError?.();
    else sec?.focusHeading?.();
  });
  demoEl.addEventListener('bz-error-summary-change', (e) =>
    log(e.type, e.detail, 'Host keeps section error counts in step with the summary.'));
  demoEl.addEventListener('click', (e) => {
    const confirm = e.target.closest('[data-confirm]');
    if (confirm) {
      const which = confirm.dataset.confirm;
      state[which] = 'complete'; delete state.stale[which];
      state.errors = state.errors.filter((x) => x.id !== `${which}-stale`);
      markModified(); apply();
      announce(`${which === 'delivery' ? 'Delivery' : 'Payment'} confirmed again.`);
      return;
    }
    if (!e.target.closest('[data-place]')) return;
    if (state.outcome === 'unknown') {
      els.picker.dispatchEvent(new CustomEvent('bz-payment-status-check', { bubbles: true,
        detail: { value: state.payValue, kind: 'mobile-banking', checkKind: 'manual', attemptRef: 'DEMO-ATTEMPT-1 (fictional)' } }));
      return;
    }
    if (state.outcome === 'simulated-confirmed') {
      state.outcome = null; els.outcome.innerHTML = ''; apply(); return;
    }
    const blocked = blockers();
    if (blocked.length) {
      attemptBlocked(true);
      announce(`Place order is blocked. Finish ${blocked.join(', ')}.`);
      return;
    }
    els.place.textContent = 'Placing simulated order...';
    els.place.setAttribute('aria-disabled', 'true');
    later(() => {
      state.outcome = 'simulated-confirmed'; state.review = 'complete'; markModified(); apply();
      const t = totals();
      els.outcome.innerHTML = `<div class="pco-outcome" tabindex="-1" data-focus data-outcome-box>
        <p><strong>Simulated order (fictional, no order number issued).</strong> No real order was
        placed, nothing was submitted, and nothing was charged.</p>
        <p>${state.payValue === 'cod'
          ? `In a real shop you would pay ${money(t.payNow)} advance now and ${money(t.due)} on delivery, total ${money(t.total)}.`
          : `In a real shop you would pay ${money(t.payNow)} now, total ${money(t.total)}, on the provider page.`}</p></div>`;
      els.outcome.querySelector('[data-outcome-box]').focus();
      announce('Simulated order placed. No real order exists.');
    }, 1000);
  });

  /* ---- scenario, stage, height controls ---- */
  const chipsEl = $('[data-chips]');
  const renderChips = () => {
    chipsEl.innerHTML = SCENARIOS.map(([id, label]) =>
      `<button type="button" class="pco-chip" data-scenario="${id}" aria-label="Scenario: ${esc(label)}" aria-pressed="${id === scenarioId && !state.modified}">${id === scenarioId && !state.modified ? icon('check', 16) : ''}${esc(label)}</button>`).join('');
    $('[data-scenario-caption]').textContent =
      SCENARIOS.find(([id]) => id === scenarioId)[2] + ' Shown at 390px stage width by default.';
  };
  const selectScenario = (id, announceIt = true) => {
    scenarioId = id; state = freshState(id);
    logEl.replaceChildren(); logCount = 0; dropped = 0; $('[data-log-empty]').hidden = false;
    buildDemo(); renderChips(); syncQuery();
    if (announceIt) announce(`Scenario: ${SCENARIOS.find(([s]) => s === id)[1]}. Event log cleared.`);
  };
  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scenario]');
    if (!btn) return;
    selectScenario(btn.dataset.scenario);
    chipsEl.querySelector(`[data-scenario="${btn.dataset.scenario}"]`)?.focus({ preventScroll: true });
  });
  $('[data-reset]').addEventListener('click', () => {
    selectScenario(scenarioId, false);
    announce(`Demo reset to ${SCENARIOS.find(([s]) => s === scenarioId)[1]} scenario.`);
  });
  const stagesEl = $('[data-stages]'), heightsEl = $('[data-heights]');
  const renderStage = () => {
    stagesEl.innerHTML = STAGES.map(([id, label, px]) =>
      `<button type="button" class="pco-chip" data-stage-btn="${id}" aria-pressed="${id === stage}"
        aria-label="Stage width ${px ? px + ' pixels' : 'full'}">${id === stage ? icon('check', 16) : ''}${label}</button>`).join('');
    heightsEl.innerHTML = [['viewport', 'Viewport'], ['full', 'Full page']].map(([id, label]) =>
      `<button type="button" class="pco-chip" data-height-btn="${id}" aria-label="Stage height ${esc(label)}" aria-pressed="${id === heightMode}">${id === heightMode ? icon('check', 16) : ''}${label}</button>`).join('');
    const px = STAGES.find(([id]) => id === stage)[2];
    const stageEl = $('[data-stage]');
    stageEl.style.width = px ? `${px}px` : '100%';
    $('[data-viewport]').classList.toggle('pco-viewport', heightMode === 'viewport');
    $('[data-stage-caption]').textContent =
      `Fictional demo data. Stage ${px ? px + 'px' : 'full width'}${px && px > innerWidth ? `, screen ${innerWidth}px, scrolls` : ''}. ` +
      (heightMode === 'viewport' ? 'Demo viewport scrolls; the place-order bar pins to the stage bottom below 900px stage width.'
        : 'Full page height, not a viewport.');
  };
  stagesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stage-btn]');
    if (btn) { stage = btn.dataset.stageBtn; renderStage(); syncQuery();
      stagesEl.querySelector(`[data-stage-btn="${stage}"]`)?.focus({ preventScroll: true }); }
  });
  heightsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-height-btn]');
    if (btn) { heightMode = btn.dataset.heightBtn; renderStage();
      heightsEl.querySelector(`[data-height-btn="${heightMode}"]`)?.focus({ preventScroll: true }); }
  });
  page.querySelectorAll('[data-section-link]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.dataset.sectionLink;
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    q.set('section', id);
    history.replaceState(history.state, '', `#/patterns/checkout?${q}`);
    const target = page.querySelector(`[data-section="${id}"] h2`);
    target?.scrollIntoView({ block: 'start' }); target?.focus({ preventScroll: true });
  }));

  /* ---- documentation sections ---- */
  const compRows = [
    ['checkout-section', 'bz-checkout-section', 'Four progressive section shells in dependency order', 'Required', 'status is host-controlled; complete needs a summary, stale needs stale-reason'],
    ['phone-field', 'bz-phone-field', 'Guest phone first, purpose delivery', 'Required', 'value is write-only; never log bz-phone-change value'],
    ['address-form', 'bz-address-form', 'Address entry and device-saved honesty', 'Required', 'host reads validity and answers bz-address-change with zone resolution'],
    ['delivery-options', 'bz-delivery-options', 'Per-parcel delivery choices and fees', 'Required, one per parcel', 'host echoes value and recomputes totals on bz-delivery-change'],
    ['payment-picker', 'bz-payment-picker', 'COD advance split and provider handoff choices', 'Required', 'no default selection; PIN entry happens on the provider page only'],
    ['otp-input', 'bz-otp-input', 'Risk step-up verification inside section 1', 'Conditional: only on step-up', 'purpose checkout-step-up with the reason stated before sending'],
    ['error-summary', 'bz-error-summary', 'Blocked-attempt summary above the sections', 'Conditional: absent until first failed attempt', 'errors wording identical to field messages; activate expands and focuses'],
    ['price-summary', 'bz-price-summary', 'Per-parcel ledger and pay-now versus due split', 'Required', 'host verifies total-poisha to the poisha; pending never labelled Total'],
  ];
  const wireRows = [
    ['bz-checkout-section-toggle', 'checkout-section', 'Echo open; status unchanged', 'The section looks stuck or lies about completion'],
    ['bz-checkout-section-continue', 'checkout-section', 'Validate, then complete and advance', 'Sections complete without proof'],
    ['bz-phone-change', 'phone-field', 'Store validity and masked summary only', 'The full number leaks into logs or summaries'],
    ['bz-address-change', 'address-form', 'Re-resolve zone; stale delivery and payment', 'Fees from the old zone survive silently'],
    ['bz-delivery-change', 'delivery-options', 'Echo value; recompute methods, summary, bar', 'The bar total goes stale'],
    ['bz-payment-change', 'payment-picker', 'Echo method; recompute the split', 'Pay-now and due disagree with the summary'],
    ['bz-verification-submit', 'otp-input', 'Verify server-side; complete section 1 only on success', 'Section completes while verification is outstanding'],
    ['bz-error-summary-activate', 'error-summary', 'Expand the section and focus the field', 'Focus falls to the page body'],
    ['bz-payment-status-check', 'payment-picker', 'Check the attempt; keep pay-again unrepresentable while unknown', 'The buyer pays twice for one order'],
  ];
  const snippet = [
    '<!-- Fictional demo values. Guest phone-first; PIN never on this page. -->',
    '<bz-error-summary></bz-error-summary> <!-- absent until first failed attempt -->',
    '<bz-checkout-section section-id="contact" kind="contact-address" step="1"',
    '  total-steps="4" status="current" open show-continue next-label="Delivery">',
    '  <bz-phone-field purpose="delivery" name="phone" required></bz-phone-field>',
    '  <!-- bz-otp-input purpose="checkout-step-up" only on risk step-up -->',
    '  <bz-address-form allow-save-choice save-scope="device"></bz-address-form>',
    '</bz-checkout-section>',
    '<bz-checkout-section section-id="delivery" kind="delivery" step="2" total-steps="4"',
    '  status="upcoming" show-continue next-label="Payment">',
    '  <bz-delivery-options parcel-id="demo-parcel-a" zone-state="known"',
    '    zone-tier="metro" zone-label="Inside Dhaka" options="[...]"></bz-delivery-options>',
    '</bz-checkout-section>',
    '<bz-checkout-section section-id="payment" kind="payment" step="3" total-steps="4"',
    '  status="upcoming" show-continue next-label="Review items">',
    '  <bz-payment-picker required methods="[...]"></bz-payment-picker>',
    '</bz-checkout-section>',
    '<bz-checkout-section section-id="review" kind="review" step="4" total-steps="4"',
    '  status="upcoming"><!-- items, voucher, assurance lines --></bz-checkout-section>',
    '<bz-price-summary variant="checkout" total-poisha="276900" payment-kind="cod"',
    '  pay-now-poisha="26000" due-on-delivery-poisha="250900" tax-state="included"',
    '  parcels="[...]" discounts="[...]" fees="[]"></bz-price-summary>',
    '<!-- Host sticky place-order bar: aria-disabled when blocked, never disabled;',
    '     label carries the pay-now amount when an advance is due. -->',
    '<script type="module">',
    "  host.addEventListener('bz-delivery-change', recomputeTotalsToThePoisha);",
    "  host.addEventListener('bz-address-change', staleDeliveryAndPayment);",
    "  host.addEventListener('bz-error-summary-activate', expandAndFocusField);",
    "  // Never log bz-phone-change value or any one-time code.",
    '</' + 'script>',
  ].join('\n');

  $('[data-docs]').innerHTML = `
  <section data-section="composition" aria-labelledby="pco-comp-h">
    <h2 id="pco-comp-h" tabindex="-1">Composition</h2>
    <div class="pco-tree" tabindex="0" role="region" aria-label="Composition diagram">checkout pattern (host page)
  bz-error-summary            absent until first failed attempt
  section 1 Contact and address   bz-checkout-section kind=contact-address
    bz-phone-field purpose=delivery   phone first, no sign-in wall
    bz-otp-input purpose=checkout-step-up   only on risk step-up
    bz-address-form           device-saved honesty sentence
  section 2 Delivery          bz-checkout-section kind=delivery
    bz-delivery-options       one per parcel, fees never pooled
  section 3 Payment           bz-checkout-section kind=payment
    bz-payment-picker         COD split, provider handoff, no PIN here
  section 4 Review items      bz-checkout-section kind=review
    item lines, voucher, assurance lines (host copy)
  bz-price-summary            sticky column at 900px stage width and up
  sticky place-order bar      host-owned claim, contained below 900px</div>
    <div class="pco-table-wrap" tabindex="0" role="region" aria-label="Components in this pattern">
    <table><thead><tr><th>Component</th><th>Role in this pattern</th><th>Required</th><th>Key contract</th></tr></thead>
    <tbody>${compRows.map(([slug, tag, role, req, key]) =>
      `<tr><td><a href="#/components/${slug}">${slug.replaceAll('-', ' ')}</a><br><code>${tag}</code></td>
       <td>${role}</td><td>${req}</td><td>${key}</td></tr>`).join('')}</tbody></table></div>
    <h3>What the host owns</h3>
    <ul>
      <li>The section state machine and stale propagation after any address, delivery, or price change.</li>
      <li>Zone and fee resolution per parcel; a pending fee stays pending, never Free.</li>
      <li>Totals verification to the poisha across summary, methods, and the place-order bar.</li>
      <li>Payment handoff and return landing; the PIN is entered only on the provider page.</li>
      <li>The sticky place-order bar itself: one primary commit, attemptable while blocked, amount basis named.</li>
      <li>Terms, assurance, and refund copy, stated before commitment.</li>
    </ul>
    <h3>Wiring</h3>
    <div class="pco-table-wrap" tabindex="0" role="region" aria-label="Event wiring">
    <table><thead><tr><th>Event</th><th>From</th><th>Host response</th><th>If the host does nothing</th></tr></thead>
    <tbody>${wireRows.map(([ev, from, resp, breaks]) =>
      `<tr><td><code>${ev}</code></td><td>${from}</td><td>${resp}</td><td>${breaks}</td></tr>`).join('')}</tbody></table></div>
  </section>

  <section data-section="scenarios" aria-labelledby="pco-scen-h">
    <h2 id="pco-scen-h" tabindex="-1">Scenarios</h2>
    <p>Every place-order basis case is a fixture on the checkout-section detail
    page; this page scenarios the composition, not the basis taxonomy.</p>
    <div class="pco-table-wrap" tabindex="0" role="region" aria-label="Scenario catalogue">
    <table><thead><tr><th>Scenario</th><th>What it proves</th></tr></thead><tbody>
    ${SCENARIOS.map(([id, label, caption]) =>
      `<tr><td><a href="#/patterns/checkout?scenario=${id}" data-scenario-link="${id}">${esc(label)}</a></td><td>${esc(caption)}</td></tr>`).join('')}
    </tbody></table></div>
  </section>

  <section data-section="guidance" aria-labelledby="pco-guide-h">
    <h2 id="pco-guide-h" tabindex="-1">Guidance</h2>
    <ul>
      <li>Do keep all four sections in the DOM from first paint. Do not hide fees behind artificial gating.</li>
      <li>Do state the one-time code reason before sending a code. Do not ask for a code in normal guest COD.</li>
      <li>Do lead with due on delivery and state advance refund terms. Do not collect a PIN on the merchant page, ever.</li>
      <li>Do keep the blocked commit attemptable with its reason named. Do not natively disable Place order.</li>
      <li>Do label simulated flows and fictional data where they appear. Do not pre-select a payment method the host data did not choose.</li>
    </ul>
  </section>

  <section data-section="code" aria-labelledby="pco-code-h">
    <h2 id="pco-code-h" tabindex="-1">Code</h2>
    <p>Composition markup plus the wiring that makes it work. Values are fictional demo values.</p>
    <button type="button" class="pco-btn" data-copy>${icon('copy')}Copy snippet</button>
    <pre class="pco-code" tabindex="0" role="region" aria-label="Checkout composition code" data-code></pre>
  </section>

  <section data-section="accessibility" aria-labelledby="pco-a11y-h">
    <h2 id="pco-a11y-h" tabindex="-1">Accessibility</h2>
    <ul>
      <li>One h1 on the page; demo section headings sit below the stage region label and never enter the page outline above it.</li>
      <li>A blocked Place order stays focusable with aria-disabled and summons the error summary; summary links expand their section and move focus to the field.</li>
      <li>Scenario switching never steals focus; focus moves only on the visitor's own triggering action.</li>
      <li>Selected chips carry a check icon and weight, never colour alone; stage width is printed in words and pixels.</li>
      <li>Phone and one-time code values never reach the event log, the URL, or storage.</li>
      <li>At 320px stage width the composition is one column with the contained place-order bar claiming the stage bottom; at 900px and up the summary column is sticky and the bar sits inside it.</li>
    </ul>
  </section>`;
  $('[data-code]').textContent = snippet;
  $('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(snippet); announce('Snippet copied'); }
    catch { announce('Copy failed. Select the code manually.'); }
  });
  page.querySelectorAll('[data-scenario-link]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); selectScenario(a.dataset.scenarioLink);
    $('[data-section="demo"] h2').scrollIntoView({ block: 'start' });
    $('[data-section="demo"] h2').focus({ preventScroll: true });
  }));

  /* ---- load real components exactly as a consumer imports them ---- */
  renderChips(); renderStage();
  demoEl.innerHTML = '<p>Loading live checkout composition...</p>';
  try {
    const ensure = ctx.ensureComponent || (async (slug) => {
      await import(new URL(`../../components/${slug}.js`, import.meta.url).href);
    });
    await Promise.all(COMPONENTS.map((slug) => ensure(slug)));
    if (!alive) return () => {};
    buildDemo();
    if (query.section) {
      page.querySelector(`[data-section="${globalThis.CSS.escape(query.section)}"] h2`)
        ?.scrollIntoView({ block: 'start' });
    }
  } catch {
    if (alive) demoEl.innerHTML = `<p>This live demo could not load its components.
      The composition, scenarios, and code below still describe the pattern.</p>`;
  }
  return () => { alive = false; for (const t of timers) clearTimeout(t); };
}
export default mount;
