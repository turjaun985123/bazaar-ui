/* BazaarUI showcase pattern: cart page and drawer (applier seat 55).
   Binding: docs/redesign/design/showcase-patterns.md s8.4, audits
   (honesty/consistency/accessibility/scope), apply-rulings R-05.
   Owns exactly this module; scoped styles inside it. Route:
   #/patterns/cart (routes.json pattern-page row, page pattern-cart,
   module showcase/pages/pattern-cart.js).
   Host owns parcel grouping, integer-poisha totals verified to the
   poisha, per-parcel free-delivery scope, COD split, checkout
   handoff. Demo data is fictional (showcase/data/demo.json via
   ../demo.js); arithmetic is real. Simulated checkout is labelled
   simulated and places no order. Zero emoji, custom inline SVG only,
   no external resources. Runtime unverified (no local build/test). */
import { loadDemoData, DISCLOSURE, DEMO_NOW_ISO } from '../demo.js';

const ICONS = {
  cart: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  truck: '<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  box: '<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
  'pay-cod': '<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
};
const FLIP = new Set(['cart', 'truck']);
const icon = (k, n = 20) =>
  `<svg class="pc-ic${FLIP.has(k) ? ' pc-flip' : ''}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Money: integer poisha only. South-Asian grouping, exact decimals. */
const group = (s) => {
  s = String(s); if (s.length <= 3) return s;
  const tail = s.slice(-3); let head = s.slice(0, -3), out = '';
  while (head.length > 2) { out = ',' + head.slice(-2) + out; head = head.slice(0, -2); }
  return head + out + ',' + tail;
};
const money = (p) => {
  const sign = p < 0 ? '−' : ''; const a = Math.abs(p);
  const rest = a % 100;
  return `${sign}৳${group(Math.floor(a / 100))}${rest ? '.' + String(rest).padStart(2, '0') : ''}`;
};
const spoken = (p) => `${group(Math.floor(Math.abs(p) / 100))} taka` +
  (Math.abs(p) % 100 ? ` ${Math.abs(p) % 100} poisha` : '');
const amt = (p) => `<bdi class="pc-amt"><span aria-hidden="true">${esc(money(p))}</span>` +
  `<span class="pc-vh">${esc(spoken(p))}</span></bdi>`;

const SCENARIOS = [
  ['multi-parcel', 'Multi-parcel cart', 'Per-parcel grouping, fees and progress scopes, never pooled across sellers.'],
  ['single-parcel', 'Single parcel, progress', 'Free-delivery progress from the host threshold; exact remaining amount.'],
  ['price-stock-change', 'Price and stock changed', 'Checkout blocked until the price rise is acknowledged; reason named.'],
  ['coupon-applied', 'Coupon applied and invalid', 'Realised saving stated; an invalid code refuses without removing the applied voucher.'],
  ['drawer-review', 'Cart drawer review', 'Drawer opens over the page, labelled; same lines and summary; focus trap and return.'],
  ['empty', 'Empty cart', 'Empty state with recovery; no filler rail dressed as the cart.'],
  ['save-for-later-undo', 'Save for later, undo', 'Simulated host confirms after 1 second; undo window fixed at 10 seconds and stated.'],
];
const ZONE_LABEL = { 'inside-dhaka': 'Inside Dhaka', 'dhaka-suburb': 'Dhaka suburb', 'outside-dhaka': 'Outside Dhaka', 'district-sadar': 'District sadar' };

const CSS = `
.pc{color-scheme:light dark;container-type:inline-size;container-name:bz-shell;--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_warn-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));--_warn-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .pc,:root[data-theme="dark"] .pc{color-scheme:dark}
:root[data-bz-theme="light"] .pc,:root[data-theme="light"] .pc{color-scheme:light}
.pc *{box-sizing:border-box}.pc [hidden]{display:none!important}
.pc-wrap{inline-size:min(100%,var(--bz-shell-max,75rem));margin-inline:auto;
padding-inline:max(var(--bz-space-6),env(safe-area-inset-left)) max(var(--bz-space-6),env(safe-area-inset-right));padding-block:var(--bz-space-9) var(--bz-space-12)}
.pc h1{font-size:1.75rem;line-height:1.25;margin:0}.pc h2{font-size:1.375rem;margin:0 0 var(--bz-space-5)}
.pc h3{font-size:1.0625rem;margin:0}.pc p{margin:0}.pc a{color:var(--_primary-text)}
.pc :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.pc-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.pc-eyebrow{font-size:0.75rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--_primary-text);margin-block-end:var(--bz-space-4)}
.pc-intro{max-inline-size:68ch;margin-block-start:var(--bz-space-5)}
.pc-disclosure{display:flex;gap:calc(var(--bz-space-4) + var(--bz-space-1));align-items:flex-start;background:var(--_primary-soft);
border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);margin-block:var(--bz-space-7)}
.pc-disclosure .pc-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--_primary-text)}
.pc-scenarios{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block:var(--bz-space-6) var(--bz-space-8);padding:0;list-style:none}
.pc-scenarios button{min-block-size:44px;padding:var(--bz-space-4) var(--bz-space-6);border-radius:999px;cursor:pointer;
border:1px solid var(--_border-strong);background:var(--_surface);color:var(--_text);font:inherit;font-weight:600}
.pc-scenarios button[aria-pressed="true"]{background:var(--_primary);color:var(--_on-primary);border-color:var(--_primary)}
.pc-proves{color:var(--_text-muted);margin-block-end:var(--bz-space-6);max-inline-size:68ch}
.pc-stage{background:var(--_surface);border:1px solid var(--_border);border-radius:16px;padding:var(--bz-space-6)}
.pc-grid{display:grid;gap:var(--bz-space-8)}
@container bz-shell (min-width:900px){.pc-grid{grid-template-columns:minmax(0,1fr) 380px;align-items:start}
.pc-side{position:sticky;inset-block-start:var(--bz-space-6)}}
[dir="rtl"] .pc-flip{transform:scaleX(-1)}
.pc-parcel{border:1px solid var(--_border);border-radius:16px;padding:var(--bz-space-6);margin-block-end:var(--bz-space-6);background:var(--_surface)}
.pc-parcel-head{display:flex;flex-wrap:wrap;gap:var(--bz-space-4) var(--bz-space-6);align-items:baseline;justify-content:space-between;margin-block-end:var(--bz-space-4)}
.pc-parcel-head .pc-zone{color:var(--_text-muted);font-size:0.875rem}
.pc-progress{margin-block:var(--bz-space-5)}.pc-progress p{font-size:0.875rem}
.pc-bar{block-size:8px;border-radius:999px;background:var(--_muted);overflow:hidden;margin-block-start:var(--bz-space-3)}
.pc-bar>span{display:block;block-size:100%;background:var(--_primary);border-radius:999px}
.pc-ledger{inline-size:100%;border-collapse:collapse;font-size:0.9375rem;margin-block-start:var(--bz-space-5)}
.pc-ledger caption{text-align:start;font-weight:650;padding-block-end:var(--bz-space-3)}
.pc-ledger th,.pc-ledger td{padding:var(--bz-space-3) 0;border-block-start:1px solid var(--_border);text-align:start;vertical-align:top}
.pc-ledger td:last-child,.pc-ledger th:last-child{text-align:end;white-space:nowrap}
.pc-ledger .pc-total td{font-weight:700;border-block-start:2px solid var(--_border-strong)}
.pc-amt{font-variant-numeric:tabular-nums;white-space:nowrap}
.pc-side>*+*{margin-block-start:var(--bz-space-6)}
.pc-cod{border:1px solid var(--_border);border-radius:16px;padding:var(--bz-space-6);background:var(--_surface)}
.pc-cod legend{font-weight:650;padding-inline:var(--bz-space-3)}
.pc-cod label{display:flex;gap:calc(var(--bz-space-4) + var(--bz-space-1));align-items:flex-start;min-block-size:44px;padding-block:var(--bz-space-3);cursor:pointer}
.pc-cod input{inline-size:20px;block-size:20px;margin-block-start:var(--bz-space-1);accent-color:var(--_primary)}
.pc-assurance{list-style:none;margin:0;padding:0;display:grid;gap:var(--bz-space-4)}
.pc-assurance li{display:flex;gap:calc(var(--bz-space-4) + var(--bz-space-1));align-items:flex-start}
.pc-assurance .pc-ic{flex:none;color:var(--_success-text);margin-block-start:var(--bz-space-1)}
.pc-actions{display:flex;flex-wrap:wrap;gap:var(--bz-space-5);margin-block-start:var(--bz-space-6)}
.pc-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--bz-space-4);min-block-size:52px;
padding-inline:var(--bz-space-8);border-radius:12px;font:inherit;font-weight:650;cursor:pointer;text-decoration:none}
.pc-btn-primary{background:var(--_primary);color:var(--_on-primary);border:1px solid var(--_primary)}
.pc-btn-secondary{background:var(--_surface);color:var(--_primary-text);border:1px solid var(--_border-strong)}
.pc-btn[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
.pc-blocked{display:flex;gap:calc(var(--bz-space-4) + var(--bz-space-1));background:var(--_warn-tint);color:var(--_warn-text);
border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);margin-block-start:var(--bz-space-6)}
.pc-blocked .pc-ic{flex:none;margin-block-start:var(--bz-space-1)}
.pc-sticky{position:sticky;inset-block-end:0;background:var(--_surface);border-block-start:1px solid var(--_border);
padding:var(--bz-space-5) 0 calc(var(--bz-space-5) + env(safe-area-inset-bottom));display:flex;gap:var(--bz-space-5);align-items:center;justify-content:space-between;flex-wrap:wrap}
@container bz-shell (min-width:900px){.pc-sticky{display:none}}
@container bz-shell (max-width:899.98px){.pc-actions{display:none}}
.pc-saved{border:1px dashed var(--_border-strong);border-radius:16px;padding:var(--bz-space-6);margin-block-start:var(--bz-space-6)}
.pc-section{padding-block-start:var(--bz-space-11)}.pc-section p,.pc-section li{max-inline-size:68ch}
.pc-section ul{padding-inline-start:calc(var(--bz-space-7) + var(--bz-space-1));display:grid;gap:var(--bz-space-3)}
.pc-code{background:var(--_muted);border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);overflow:auto}
.pc-code code{font-family:var(--_mono);font-size:0.84375rem;white-space:pre}
.pc-links{display:flex;flex-wrap:wrap;gap:var(--bz-space-4) var(--bz-space-7);padding:0;list-style:none}
@media(prefers-reduced-motion:reduce){.pc *{transition:none!important;animation:none!important}}
@media(forced-colors:active){.pc-bar{border:1px solid CanvasText}.pc-bar>span{background:Highlight}}
`;

export async function mount(root, ctx = {}) {
  const host = root?.nodeType ? root : ctx.root;
  if (!host) return () => {};
  const ensure = typeof ctx.ensureComponent === 'function'
    ? ctx.ensureComponent
    : (slug) => import('../registry.js').then((m) => m.ensureComponent(slug));
  const announce = (m) => { if (typeof ctx.announce === 'function') ctx.announce(m); };
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); };

  host.innerHTML = `<div class="pc"><style>${CSS}</style><div class="pc-wrap">
    <p class="pc-eyebrow">Patterns</p><h1 tabindex="-1">Cart page and drawer</h1>
    <p class="pc-intro" role="status">Loading the fictional demo cart.</p></div></div>`;

  let data;
  try {
    [data] = await Promise.all([loadDemoData(),
      ...['cart-line-item', 'cart-drawer', 'coupon-box', 'price-summary',
        'quantity-stepper', 'empty-state', 'toast-stack'].map((s) => ensure(s).catch(() => null))]);
  } catch {
    if (alive) host.querySelector('.pc-intro').textContent =
      'The demo data could not load. No cart figures are shown rather than invented ones.';
    return () => { alive = false; };
  }
  if (!alive) return () => {};

  const product = (id) => data.products.find((p) => p.id === id);
  const seller = (id) => data.sellers.find((s) => s.id === id);
  const voucher = data.vouchers.find((v) => v.id === data.cart.voucherId);
  const threshold = data.cart.freeDelivery.thresholdPoisha;

  /* Scenario state, rebuilt from demo.json on every scenario switch. */
  let scenario = SCENARIOS.some(([id]) => id === ctx.query?.scenario)
    ? ctx.query.scenario : 'multi-parcel';
  let lines = [], saved = [], couponOn = true, codMode = 'advance';
  let acknowledged = true, codeState = 'idle', codeReason = null, checkoutNote = '';

  function buildScenario() {
    saved = []; codeState = 'idle'; codeReason = null; checkoutNote = '';
    acknowledged = scenario !== 'price-stock-change';
    couponOn = scenario !== 'single-parcel' && scenario !== 'empty';
    const canonical = data.cart.lines.map((l, i) => {
      const p = product(l.productId), parcel = data.cart.parcels.find((x) => x.lineIndexes.includes(i));
      return { key: l.productId, product: p, seller: seller(l.sellerId),
        parcelId: parcel.id, zone: parcel.zone, deliveryPoisha: parcel.deliveryPoisha,
        qty: l.quantity, unit: l.unitPoisha,
        max: p.quantityLimit?.max ?? p.stock?.count ?? 99,
        maxReason: p.quantityLimit ? 'stock' : null,
        variant: (p.specs || []).map((s) => `${s.name}: ${s.value}`).join(', ') || 'Standard',
        previousUnit: null };
    });
    if (scenario === 'empty') lines = [];
    else if (scenario === 'single-parcel') lines = canonical.slice(0, 1);
    else lines = canonical;
    if (scenario === 'price-stock-change' && lines[0]) {
      lines[0] = { ...lines[0], previousUnit: lines[0].unit - 10000 };
    }
    if (scenario === 'save-for-later-undo') {
      const edge = data.cart.edgeVariants.find((e) => e.id === 'saved-for-later');
      const p = product(edge.productId);
      saved = [{ key: p.id, product: p, seller: seller(p.sellerId), qty: edge.quantity, unit: edge.unitPoisha }];
    }
  }

  /* Exact host arithmetic, integer poisha. Voucher allocated across
     parcels by largest remainder so allocations sum to the realised
     saving to the poisha. Free delivery is scoped to parcel A only
     (demo freeDelivery scope: per-parcel, basis after discounts);
     other parcels never pool toward it. */
  function compute() {
    const parcels = [];
    for (const l of lines) {
      let parcel = parcels.find((p) => p.id === l.parcelId);
      if (!parcel) {
        parcel = { id: l.parcelId, seller: l.seller, zone: l.zone,
          deliveryPoisha: l.deliveryPoisha, lines: [], merchandise: 0, itemCount: 0 };
        parcels.push(parcel);
      }
      parcel.lines.push(l);
      parcel.merchandise += l.unit * l.qty;
      parcel.itemCount += l.qty;
    }
    const merchandise = parcels.reduce((a, p) => a + p.merchandise, 0);
    const discount = couponOn && merchandise >= voucher.minimumSpendPoisha
      ? Math.min(voucher.amountPoisha, merchandise) : 0;
    let allocated = 0;
    const shares = parcels.map((p) => {
      const exact = merchandise ? discount * p.merchandise / merchandise : 0;
      return { p, floor: Math.floor(exact), frac: exact - Math.floor(exact) };
    });
    for (const s of shares) { s.p.discount = s.floor; allocated += s.floor; }
    shares.sort((a, b) => b.frac - a.frac);
    for (let i = 0; allocated < discount && shares.length; i = (i + 1) % shares.length) {
      shares[i].p.discount += 1; allocated += 1;
    }
    for (const p of parcels) {
      p.afterDiscount = p.merchandise - p.discount;
      p.freeDelivery = p.id === data.cart.freeDelivery.parcelId && p.afterDiscount >= threshold;
      p.delivery = p.freeDelivery ? 0 : p.deliveryPoisha;
      p.payable = p.afterDiscount + p.delivery;
    }
    const delivery = parcels.reduce((a, p) => a + p.delivery, 0);
    const payable = merchandise - discount + delivery;
    const paidNow = codMode === 'advance' ? delivery : 0;
    return { parcels, merchandise, discount, delivery, payable,
      paidNow, due: payable - paidNow,
      itemCount: parcels.reduce((a, p) => a + p.itemCount, 0),
      blocked: !acknowledged && lines.some((l) => l.previousUnit !== null && l.previousUnit < l.unit) };
  }

  host.innerHTML = `<div class="pc"><style>${CSS}</style><div class="pc-wrap">
    <p class="pc-eyebrow">Patterns</p>
    <h1 tabindex="-1">Cart page and drawer</h1>
    <p class="pc-intro">One cart, two surfaces: the page groups lines into
      per-seller parcels, and the drawer is the same cart as a review overlay.
      Delivery, free-delivery progress and subtotals are scoped per parcel and
      never pooled across sellers. The host owns grouping and every figure;
      components render host-supplied integer poisha only.</p>
    <p class="pc-disclosure">${icon('info-circle')}<span><strong>Fictional demo data.</strong>
      ${esc(DISCLOSURE.full)} Checkout here is <strong>simulated</strong> and
      places no order; nothing is charged or sent anywhere.</span></p>

    <section data-section="scenarios" aria-labelledby="pc-scen-h">
      <h2 id="pc-scen-h">Scenarios</h2>
      <ul class="pc-scenarios">${SCENARIOS.map(([id, label]) =>
        `<li><button type="button" data-scenario="${id}" aria-pressed="${id === scenario}">${esc(label)}</button></li>`).join('')}</ul>
      <p class="pc-proves" data-proves></p>
    </section>

    <section data-section="demo" aria-labelledby="pc-demo-h">
      <h2 id="pc-demo-h">Live demo <span class="pc-vh">(fictional data, simulated checkout)</span></h2>
      <div class="pc-stage" data-stage></div>
    </section>

    <section class="pc-section" data-section="composition" aria-labelledby="pc-comp-h">
      <h2 id="pc-comp-h">Composition</h2>
      <p>Diagram order: host title and count, parcel groups (host heading,
        <code>bz-cart-line-item</code> rows, per-parcel delivery state and
        free-delivery progress per scope), <code>bz-coupon-box</code> as a
        collapsed disclosure, <code>bz-price-summary</code>, an assurance list
        of at most three host claims with no badge, a contained sticky
        checkout bar below 900px stage width (summary column sticky at 900px
        and up), <code>bz-cart-drawer</code> as the overlay form of the same
        cart, <code>bz-empty-state</code>, and <code>bz-toast-stack</code> for
        the fixed 10-second undo window. Quantity is edited through the line
        item's replicated cart stepper; <code>bz-quantity-stepper</code> is
        shown standalone in the guidance section.</p>
      <ul class="pc-links">
        ${['cart-line-item', 'cart-drawer', 'coupon-box', 'price-summary',
           'quantity-stepper', 'empty-state', 'toast-stack'].map((s) =>
          `<li><a href="#/components/${s}">${esc(s)}</a></li>`).join('')}
      </ul>
    </section>

    <section class="pc-section" data-section="guidance" aria-labelledby="pc-guide-h">
      <h2 id="pc-guide-h">Guidance</h2>
      <ul>
        <li>Scope free-delivery progress per parcel; never pool sellers into one threshold.</li>
        <li>Keep the drawer a review surface: no delivery-method or payment selection inside it.</li>
        <li>Verify totals to the poisha in the host; a mismatched summary suppresses its figures.</li>
        <li>State the cash-on-delivery split before checkout: what is paid now, what is due on delivery, and why.</li>
        <li>An invalid coupon code refuses without removing an already-applied voucher.</li>
      </ul>
      <h3>Standalone quantity stepper</h3>
      <p>The same controlled control the cart line replicates, bound to the
        first demo line's host facts.</p>
      <p data-stepper-demo></p>
    </section>

    <section class="pc-section" data-section="code" aria-labelledby="pc-code-h">
      <h2 id="pc-code-h">Code sketch</h2>
      <div class="pc-code"><code>${esc([
        '<bz-cart-line-item grouped title="Wireless earbuds with charging case"',
        '  seller-name="Nodi Electronics (Demo)" parcel-id="demo-parcel-a"',
        '  unit-poisha="124900" line-total-poisha="124900"',
        '  quantity="1" quantity-min="1" quantity-max="42"></bz-cart-line-item>',
        '<bz-price-summary variant="cart" total-poisha="276900"',
        '  payment-kind="partial-advance" pay-now-poisha="26000"',
        '  due-on-delivery-poisha="250900"></bz-price-summary>',
        '<!-- parcels/discounts are set as JS properties by the host;',
        '     the drawer receives the same parcels and totals. -->',
      ].join('\n'))}</code></div>
    </section>

    <section class="pc-section" data-section="accessibility" aria-labelledby="pc-a11y-h">
      <h2 id="pc-a11y-h">Accessibility</h2>
      <ul>
        <li>The drawer is a labelled modal dialog: focus moves in on open, Tab is trapped inside, Escape and backdrop request close, and focus returns to the invoking cart button.</li>
        <li>Scenario switches are pressed-state buttons; the live region announces quantity, removal, undo and simulated-checkout outcomes.</li>
        <li>Money is announced as taka and poisha, not as a bare grouped numeral.</li>
        <li>Every control is at least 44px; layout is single-column below 900px and never scrolls sideways.</li>
      </ul>
    </section>
  </div><bz-toast-stack data-toasts></bz-toast-stack></div>`;

  const stage = host.querySelector('[data-stage]');
  const proves = host.querySelector('[data-proves]');
  const toasts = host.querySelector('[data-toasts]');
  let drawerEl = null, lastRemoved = null;

  const lineHTML = (l, slot) => `<bz-cart-line-item ${slot ? `slot="${esc(slot)}"` : ''}
    entity-id="${esc(l.key)}" product-id="${esc(l.product.id)}" seller-id="${esc(l.seller.id)}"
    parcel-id="${esc(l.parcelId)}" grouped heading-level="4"
    title="${esc(l.product.name)}" variant-label="${esc(l.variant)}"
    seller-name="${esc(l.seller.name)}" art-key="${esc(l.product.artKey || '')}"
    unit-poisha="${l.unit}" ${l.previousUnit !== null ? `previous-unit-poisha="${l.previousUnit}"` : ''}
    ${acknowledged ? 'acknowledged' : ''}
    line-total-poisha="${l.unit * l.qty}"
    quantity="${l.qty}" quantity-min="1" quantity-max="${l.max}"
    ${l.maxReason ? `quantity-max-reason="${l.maxReason}"` : ''}
    stock-mode="in-stock" stock-count="${l.product.stock?.count ?? l.max}"
    stock-checked-at="${esc(l.product.stock?.updatedAt || DEMO_NOW_ISO)}"
    server-now="${esc(DEMO_NOW_ISO)}" actions="remove save"></bz-cart-line-item>`;

  function render() {
    const m = compute();
    proves.textContent = SCENARIOS.find(([id]) => id === scenario)?.[2] || '';
    host.querySelectorAll('[data-scenario]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.scenario === scenario)));

    if (!lines.length) {
      stage.innerHTML = `<h3>Your cart</h3>
        <bz-empty-state kind="cart" reason="cleared" heading-level="3"
          primary-label="Browse the demo catalogue" primary-href="#/patterns/results-page"
          secondary-label="Restore the demo cart" secondary-action="restore"></bz-empty-state>
        ${savedHTML()}`;
      wireStage(m); return;
    }

    const parcelHTML = m.parcels.map((p, i) => {
      const scoped = p.id === data.cart.freeDelivery.parcelId;
      const remaining = threshold - p.afterDiscount;
      return `<section class="pc-parcel" aria-labelledby="pc-parcel-${esc(p.id)}">
        <div class="pc-parcel-head"><h3 id="pc-parcel-${esc(p.id)}">Parcel ${i + 1} of ${m.parcels.length} <span aria-hidden="true">·</span> <bdi>${esc(p.seller.name)}</bdi></h3>
        <span class="pc-zone">${esc(ZONE_LABEL[p.zone] || p.zone)} <span aria-hidden="true">·</span> delivery charged per parcel</span></div>
        ${p.lines.map((l) => lineHTML(l)).join('')}
        ${scoped ? `<div class="pc-progress"><p>${p.freeDelivery
          ? `${icon('check-disc', 16)} Free delivery for this parcel: at or above ${amt(threshold)} after discounts.`
          : `Add ${amt(remaining)} more to this parcel for free delivery (threshold ${amt(threshold)} after discounts, this parcel only).`}</p>
          <div class="pc-bar" role="progressbar" aria-label="Free-delivery progress for parcel ${i + 1}"
            aria-valuemin="0" aria-valuemax="${threshold}" aria-valuenow="${Math.min(p.afterDiscount, threshold)}">
            <span style="inline-size:${Math.min(100, p.afterDiscount * 100 / threshold)}%"></span></div></div>` : ''}
        <table class="pc-ledger"><caption>Parcel ${i + 1} subtotal</caption>
          <tr><th scope="row">Items (${p.itemCount})</th><td>${amt(p.merchandise)}</td></tr>
          ${p.discount ? `<tr><th scope="row">Voucher share (${esc(voucher.code)})</th><td>−${amt(p.discount)}</td></tr>` : ''}
          <tr><th scope="row">Delivery (${esc(ZONE_LABEL[p.zone] || p.zone)})</th>
            <td>${p.freeDelivery ? 'Free' : amt(p.delivery)}</td></tr>
          <tr class="pc-total"><th scope="row">Parcel payable</th><td>${amt(p.payable)}</td></tr>
        </table></section>`;
    }).join('');

    stage.innerHTML = `
      <div class="pc-grid"><div>
        <div class="pc-parcel-head"><h3>Your cart: ${m.itemCount} item${m.itemCount === 1 ? '' : 's'} in ${m.parcels.length} parcel${m.parcels.length === 1 ? '' : 's'}</h3>
        <button type="button" class="pc-btn pc-btn-secondary" data-open-drawer data-bz-cart-trigger>
          ${icon('cart')} Review in drawer</button></div>
        ${parcelHTML}
        ${savedHTML()}
      </div>
      <div class="pc-side">
        <bz-coupon-box cart-context-id="demo-cart-canonical" heading-level="3"
          ${m.discount ? `has-applied applied-count="1" applied-saving-poisha="${m.discount}"
            applied-voucher-id="${esc(voucher.id)}" applied-state="applied"` : ''}
          usable-count="${m.discount ? 0 : 1}" ineligible-count="1"
          code-state="${codeState}" ${codeReason ? `code-reason="${codeReason}"` : ''}
          code-format-label="DEMO200"></bz-coupon-box>
        <bz-price-summary variant="cart" heading-level="3" tax-state="included"
          total-poisha="${m.payable}" savings-poisha="${m.discount}"
          payment-kind="${codMode === 'advance' ? 'partial-advance' : 'cod'}"
          pay-now-poisha="${m.paidNow}" due-on-delivery-poisha="${m.due}"
          advance-reason="Delivery charges paid in advance; merchandise due on delivery."
          advance-refund-terms="Simulated demo: the advance would be refunded if the parcel is not dispatched."></bz-price-summary>
        <fieldset class="pc-cod"><legend>${icon('pay-cod', 18)} Cash on delivery split (simulated)</legend>
          <label><input type="radio" name="pc-cod" value="advance" ${codMode === 'advance' ? 'checked' : ''}>
            <span>Pay delivery now, merchandise on delivery — pay now ${amt(m.delivery)}, due on delivery ${amt(m.payable - m.delivery)}.</span></label>
          <label><input type="radio" name="pc-cod" value="full" ${codMode === 'full' ? 'checked' : ''}>
            <span>Full cash on delivery — pay now ${amt(0)}, due on delivery ${amt(m.payable)}.</span></label>
        </fieldset>
        <ul class="pc-assurance">
          <li>${icon('truck')}<span>Delivery is charged per parcel and stated before checkout.</span></li>
          <li>${icon('pay-cod')}<span>Cash on delivery split is shown above; no hidden charge at the door.</span></li>
          <li>${icon('shield-check')}<span>Simulated checkout: no order is placed and nothing is charged.</span></li>
        </ul>
        ${m.blocked ? `<p class="pc-blocked" role="alert">${icon('warning-triangle')}<span>
          Checkout is blocked: a price increased since the item was added.
          Acknowledge the new price on the line to continue.</span></p>` : ''}
        <div class="pc-actions">
          <button type="button" class="pc-btn pc-btn-primary" data-checkout
            ${m.blocked ? 'aria-disabled="true"' : ''}>Simulated checkout: ${amt(m.payable)}</button>
        </div>
        ${checkoutNote ? `<p class="pc-disclosure" role="status">${icon('check-disc')}<span>${esc(checkoutNote)}</span></p>` : ''}
      </div></div>
      <div class="pc-sticky"><span><strong>${amt(m.payable)}</strong>, ${m.itemCount} items</span>
        <button type="button" class="pc-btn pc-btn-primary" data-checkout
          ${m.blocked ? 'aria-disabled="true"' : ''}>Simulated checkout</button></div>
      <bz-cart-drawer heading-level="2" item-count="${m.itemCount}"
        subtotal-poisha="${m.merchandise - m.discount}" savings-poisha="${m.discount}"
        delivery-poisha="${m.delivery}" total-poisha="${m.payable}"
        checkout-state="${m.blocked ? 'blocked' : 'ready'}"
        ${m.blocked ? 'blocked-reason="price-changed"' : ''}
        checkout-label="Simulated checkout">
        ${m.parcels.map((p) => p.lines.map((l) => lineHTML(l, `items-${p.id}`)).join('')).join('')}
      </bz-cart-drawer>`;

    const summary = stage.querySelector('bz-price-summary');
    if (summary) {
      summary.parcels = m.parcels.map((p) => ({ id: p.id, sellerName: p.seller.name,
        itemCount: p.itemCount, itemsSubtotalPoisha: p.merchandise,
        delivery: p.freeDelivery
          ? { state: 'free', freeReason: `Parcel at or above ${money(threshold)} after discounts.`,
              zoneLabel: ZONE_LABEL[p.zone] }
          : { state: 'exact', amountPoisha: p.delivery, zoneLabel: ZONE_LABEL[p.zone] } }));
      summary.discounts = m.discount ? [{ id: voucher.id, kind: 'voucher', code: voucher.code,
        state: 'applied', realisedPoisha: m.discount, minSpendPoisha: voucher.minimumSpendPoisha }] : [];
    }
    drawerEl = stage.querySelector('bz-cart-drawer');
    if (drawerEl) {
      drawerEl.parcels = m.parcels.map((p) => ({ id: p.id, sellerId: p.seller.id,
        sellerName: p.seller.name, itemCount: p.itemCount,
        subtotalPoisha: p.afterDiscount, savingsPoisha: p.discount,
        deliveryState: p.freeDelivery ? 'free' : 'exact',
        deliveryPoisha: p.delivery,
        ...(p.freeDelivery ? { deliveryReason: `Parcel at or above ${money(threshold)} after discounts.` } : {}) }));
    }
    wireStage(m);
  }

  function savedHTML() {
    if (!saved.length) return '';
    return `<section class="pc-saved" aria-labelledby="pc-saved-h"><h3 id="pc-saved-h">Saved for later</h3>
      ${saved.map((s) => `<p><bdi>${esc(s.product.name)}</bdi> <span aria-hidden="true">·</span> ${s.qty} x ${amt(s.unit)}
        <button type="button" class="pc-btn pc-btn-secondary" data-move-back="${esc(s.key)}">Move back to cart</button></p>`).join('')}
      </section>`;
  }

  function toastUndo(title, onUndo) {
    lastRemoved = onUndo;
    toasts.push?.({ kind: 'success', category: 'undo', title,
      message: 'Undo is available for 10 seconds.',
      action: { label: 'Undo', actionKind: 'undo' }, key: 'pc-undo' });
    announce(`${title}. Undo is available for 10 seconds.`);
  }

  function wireStage(m) {
    stage.querySelector('[data-open-drawer]')?.addEventListener('click', (e) => {
      if (drawerEl) { drawerEl.returnFocus = e.currentTarget; drawerEl.show?.(); }
      if (scenario === 'drawer-review') announce('Cart drawer opened. Focus is trapped inside; Escape closes it.');
    });
    stage.querySelectorAll('[data-checkout]').forEach((b) =>
      b.addEventListener('click', () => {
        if (m.blocked) { announce('Checkout is blocked until the price increase is acknowledged.'); return; }
        checkoutNote = `Simulated checkout complete. No order was placed. ` +
          `Pay now ${money(m.paidNow)}; due on delivery ${money(m.due)}; total ${money(m.payable)}.`;
        announce(checkoutNote); render();
      }));
    stage.querySelectorAll('input[name="pc-cod"]').forEach((r) =>
      r.addEventListener('change', () => { codMode = r.value; checkoutNote = ''; render(); }));
    stage.querySelectorAll('[data-move-back]').forEach((b) =>
      b.addEventListener('click', () => {
        const s = saved.find((x) => x.key === b.dataset.moveBack);
        if (!s) return;
        saved = saved.filter((x) => x !== s);
        const zone = data.deliveryZones.find((z) => z.key === 'outside-dhaka')
          || data.deliveryZones.find((z) => z.key === 'district-sadar');
        lines.push({ key: s.key, product: s.product, seller: s.seller,
          parcelId: `demo-parcel-saved-${s.key}`, zone: zone.key,
          deliveryPoisha: zone.standardFeePoisha,
          qty: s.qty, unit: s.unit, max: s.product.stock?.count ?? 99, maxReason: null,
          variant: (s.product.specs || []).map((x) => `${x.name}: ${x.value}`).join(', ') || 'Standard',
          previousUnit: null });
        announce(`${s.product.name} moved back to the cart.`); render();
      }));
  }

  /* Component events bubble to the stage; the host answers every intent. */
  const onQty = (e) => {
    const id = e.detail?.entityId || e.detail?.productId;
    const line = lines.find((l) => l.key === id);
    const value = e.detail?.value;
    if (!line || !Number.isSafeInteger(value) || value < 1 || value > line.max) return;
    line.qty = value; checkoutNote = '';
    announce(`${line.product.name} quantity ${value}.`); render();
  };
  const removeLine = (line, verb) => {
    const index = lines.indexOf(line);
    lines = lines.filter((l) => l !== line); checkoutNote = '';
    render();
    toastUndo(`${line.product.name} ${verb}.`, () => {
      lines.splice(Math.min(index, lines.length), 0, line);
      announce(`${line.product.name} restored to the cart.`); render();
    });
  };
  stage.addEventListener('bz-quantity-change', onQty);
  stage.addEventListener('bz-cart-remove', (e) => {
    const line = lines.find((l) => l.key === (e.detail?.entityId || e.detail?.productId));
    if (line) removeLine(line, 'removed');
  });
  stage.addEventListener('bz-cart-save', (e) => {
    const line = lines.find((l) => l.key === (e.detail?.entityId || e.detail?.productId));
    if (!line) return;
    /* Simulated host confirms after 1 second (pattern s8.4). */
    announce(`Saving ${line.product.name} for later. Simulated host confirms after 1 second.`);
    later(() => {
      if (!lines.includes(line)) return;
      lines = lines.filter((l) => l !== line);
      saved.push({ key: line.key, product: line.product, seller: line.seller, qty: line.qty, unit: line.unit });
      checkoutNote = ''; render();
      toastUndo(`${line.product.name} saved for later.`, () => {
        saved = saved.filter((s) => s.key !== line.key);
        lines.push(line); announce(`${line.product.name} restored to the cart.`); render();
      });
    }, 1000);
  });
  stage.addEventListener('bz-cart-acknowledge', () => {
    acknowledged = true; announce('New price acknowledged. Checkout is unblocked.'); render();
  });
  stage.addEventListener('bz-coupon-code-submit', (e) => {
    const code = String(e.detail?.code || '').trim().toUpperCase();
    if (code === voucher.code && compute().discount) {
      codeState = 'error'; codeReason = 'already-applied';
    } else if (code === voucher.code
        && compute().merchandise < voucher.minimumSpendPoisha) {
      codeState = 'error'; codeReason = 'minimum-spend';
      announce(`${voucher.code} needs merchandise of at least ${money(voucher.minimumSpendPoisha)}; `
        + `this cart is ${money(compute().merchandise)}, so no saving was applied.`);
    } else if (code === voucher.code) {
      couponOn = true; codeState = 'applied'; codeReason = null;
      announce(`${voucher.code} applied. Saving ${money(voucher.amountPoisha)} on this order.`);
    } else {
      /* Invalid code refuses; the applied voucher stays applied. */
      codeState = 'error'; codeReason = 'not-recognised';
      announce('That code was not recognised. No saving was applied; your total is unchanged.');
    }
    render();
  });
  stage.addEventListener('bz-cart-checkout', () => {
    const m = compute();
    if (m.blocked) return;
    checkoutNote = `Simulated checkout complete. No order was placed. ` +
      `Pay now ${money(m.paidNow)}; due on delivery ${money(m.due)}; total ${money(m.payable)}.`;
    drawerEl?.close?.(); announce(checkoutNote); render();
  });
  stage.addEventListener('bz-cart-continue', () => drawerEl?.close?.());
  stage.addEventListener('bz-empty-action', (e) => {
    if (e.detail?.actionId === 'restore' || e.detail?.tier === 'secondary') {
      scenario = 'multi-parcel'; buildScenario(); render();
      announce('Demo cart restored.');
    }
  });
  toasts.addEventListener('bz-toast-action', () => { lastRemoved?.(); lastRemoved = null; });

  host.querySelectorAll('[data-scenario]').forEach((b) =>
    b.addEventListener('click', () => {
      scenario = b.dataset.scenario; buildScenario(); render();
      const q = new URLSearchParams(location.hash.split('?')[1] || '');
      q.set('scenario', scenario);
      history.replaceState(history.state, '', `#/patterns/cart?${q.toString()}`);
      announce(`${b.textContent} scenario. Fictional demo data; checkout is simulated.`
        + (scenario === 'drawer-review'
          ? ' Use the Review in drawer button to open the drawer over the page.' : ''));
    }));

  const stepperHost = host.querySelector('[data-stepper-demo]');
  if (stepperHost) {
    const first = product(data.cart.lines[0].productId);
    stepperHost.innerHTML = `<bz-quantity-stepper entity-id="${esc(first.id)}"
      label="${esc(first.name)}" value="1" min="1" max="${first.stock?.count ?? 99}"
      size="cart"></bz-quantity-stepper>`;
    stepperHost.addEventListener('bz-quantity-change', (e) => {
      const el = stepperHost.querySelector('bz-quantity-stepper');
      if (el && Number.isSafeInteger(e.detail?.value)) el.setAttribute('value', String(e.detail.value));
    });
  }

  buildScenario();
  render();

  return () => {
    alive = false;
    for (const t of timers) clearTimeout(t);
    timers.clear();
    drawerEl?.close?.();
    toasts.clear?.();
  };
}
export default mount;
