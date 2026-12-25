/* BazaarUI showcase pattern: product detail (applier seat 54).
   Owns exactly this module (apply-rulings R-05); scoped styles inside it.
   Binding: docs/redesign/design/showcase-patterns.md section 8.2 plus the
   template in sections 4-7 and 9-10, audits (honesty/consistency/
   accessibility/scope), showcase/routes.json row /patterns/product-detail
   (query keys scenario, section, stage=compact|phone|tablet|desktop|full).
   Route: #/patterns/product-detail (routes.json pattern-page row,
   page pattern-product, module showcase/pages/pattern-product.js).
   This module aligns with the row's slug, title, breadcrumb and query
   keys, and exports the shell mount contract.
   The gallery area mounts the shipped bz-image-gallery with honest demo
   media: host art keys as illustration-kind items, disclosed as
   illustration and never presented as a photograph.
   Demo entities come from showcase/data/demo.json via ../demo.js; counts
   and money are computed from that data in integer poisha, never typed.
   Zero emoji, custom inline SVG only, no external resources.
   Runtime unverified by this seat: no local builds, tests or servers. */

import { loadDemoData, ratingSummary, referencePercent, DISCLOSURE, DEMO_NOW_ISO } from '../demo.js';

const ICONS = {
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'error-cross': '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
};
const FLIP = new Set(['chevron-left', 'chevron-right']);
const icon = (k, s = 18) =>
  `<svg class="pp-ic${FLIP.has(k) ? ' pp-flip' : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* Integer-poisha money, lakh grouping, taka sign with no space. */
function groupLakh(s) {
  s = String(s);
  if (s.length <= 3) return s;
  const tail = s.slice(-3); let head = s.slice(0, -3); const parts = [];
  while (head.length > 2) { parts.unshift(head.slice(-2)); head = head.slice(0, -2); }
  if (head) parts.unshift(head);
  return `${parts.join(',')},${tail}`;
}
const money = (poisha) => {
  const sign = poisha < 0 ? '-' : '';
  const abs = Math.abs(poisha);
  const taka = Math.floor(abs / 100); const rest = abs % 100;
  return `${sign}৳${groupLakh(taka)}${rest ? '.' + String(rest).padStart(2, '0') : ''}`;
};

const COMPONENTS = [
  ['breadcrumb-trail', 'bz-breadcrumb-trail', 'Marketplace path above the product; current product is text, never a link.'],
  ['image-gallery', 'bz-image-gallery', 'Stage, thumbnails and disclosure for host-supplied media; demo items are illustration-kind art, never a photo.'],
  ['rating-stars', 'bz-rating-stars', 'Detail-size display strip; average and count derived from the verified-delivered distribution.'],
  ['price-tag', 'bz-price-tag', 'Detail price grammar; percent only from a lowest-30-day reference.'],
  ['variant-picker', 'bz-variant-picker', 'One picker per axis; the host owns the combination matrix and echoes every selection.'],
  ['stock-status', 'bz-stock-status', 'Exact count for the selected combination, judged against the demo clock.'],
  ['quantity-stepper', 'bz-quantity-stepper', 'Detail size; maximum is the selected combination stock, reason stated.'],
  ['sticky-buy-bar', 'bz-sticky-buy-bar', 'Contained bar below 768px stage width; unit price only, no reference or percent.'],
  ['seller-card', 'bz-seller-card', 'Seller identity as supplied; incomplete record data is omitted, not completed.'],
  ['review-card', 'bz-review-card', 'Verified-delivered reviews for the shown product only.'],
  ['qa-item', 'bz-qa-item', 'Questions for the shown product only, superseded answers kept accessible.'],
];
const SCENARIOS = [
  { id: 'standard', label: 'Standard product', product: 'demo-p16', select: { size: 'UK 9', colour: 'grey' },
    caption: 'Gallery, variant, price, stock and buy box agree; one primary action per stage width.',
    proves: 'Cross-component agreement: selecting a variant re-prices nothing it should not, and stock, quantity maximum, sticky bar and total all follow the same combination.' },
  { id: 'variant-required', label: 'Variant not chosen', product: 'demo-p16', select: {},
    caption: 'No default selection is invented; buy actions name the missing choice. Try buying, then choose a size and colour.',
    proves: 'Blocked commit with the reason named; out-of-stock combinations stay distinct from combinations that are not made.' },
  { id: 'out-of-stock', label: 'Out of stock', product: 'demo-p16', select: { size: 'UK 8', colour: 'black' },
    caption: 'The selected combination has exact stock of zero; the notify path replaces buying and price never contradicts stock.',
    proves: 'Notify instead of buy, quantity disabled with reason, and no total is computed for an unbuyable combination.' },
  { id: 'sale-reference', label: 'Sale with reference price', product: 'demo-p16', select: { size: 'UK 9', colour: 'grey' },
    caption: 'Percent comes only from the lowest-30-day reference; the amount leads and the percent follows.',
    proves: 'Exact poisha arithmetic: reference minus price, floored percent, unit times quantity, plus the stated delivery fee.' },
  { id: 'media-disclosure', label: 'Media disclosure', product: 'demo-p16', select: { size: 'UK 9', colour: 'grey' },
    caption: 'The gallery mounts real illustration-kind media with its disclosure chips, never a photo.',
    proves: 'Disclosure stays on the stage, the art key and any fallback are named beside the gallery, and no sale chip enters the gallery frame.' },
  { id: 'reviews-and-qa', label: 'Reviews and questions', product: 'demo-p01', select: null,
    caption: 'A second demo product with reviews and questions; it has no variants, so no picker is mounted rather than invented.',
    proves: 'Verified-delivered denominator, disclosure before persuasion, exact-share histogram, superseded answer kept for the record.' },
  { id: 'price-unavailable', label: 'Price unavailable', product: 'demo-p24', select: null,
    caption: 'Price and stock are absent in the demo data; the price area is empty of numbers and buy actions say why.',
    proves: 'No zero is shown for a missing price, unknown stock is stated as unknown, and nothing becomes buyable by default.' },
];
const STAGES = [
  ['compact', '320', 320], ['phone', '390', 390], ['tablet', '768', 768],
  ['desktop', '1024', 1024], ['full', 'Full', null],
];
const SECTIONS = ['demo', 'composition', 'scenarios', 'guidance', 'code', 'accessibility'];
const WIRING = [
  ['bz-variant-change', 'Host echoes the value synchronously, resolves the combination, and patches price, stock, quantity maximum, sticky bar and total.'],
  ['bz-variant-invalid', 'Host shows the missing axes beside the buy actions; nothing is selected on the visitor behalf.'],
  ['bz-quantity-change', 'Host recomputes subtotal and total in integer poisha from the unit price.'],
  ['bz-quantity-limit / bz-quantity-invalid', 'Host logs the bound and reason; the stepper keeps the last valid quantity.'],
  ['bz-cart-add', 'Simulated host confirms the add for the bar unit quantity; no cart persists in this demo.'],
  ['bz-checkout-continue', 'Simulated host stops here; no checkout navigation happens from a pattern demo.'],
  ['bz-restock-subscribe', 'Simulated host records the notify intent in the log only; nothing is collected.'],
  ['bz-buy-invalid', 'Host names the blocker (missing variant, out of stock, or unavailable price) beside the actions.'],
  ['bz-review-helpful-vote / bz-review-report', 'Logged only; votes and reports are not stored in the demo.'],
  ['bz-qa-vote / bz-qa-report / bz-qa-superseded-toggle', 'Logged only; the superseded answer stays accessible.'],
  ['bz-seller-visit / bz-seller-chat / bz-seller-follow / bz-seller-disclose', 'Logged only; no seller page, chat or follow state exists in the demo.'],
  ['bz-media-change', 'Host logs the selected media item; the gallery owns selection state and echoes nothing back.'],
  ['bz-media-filter-change', 'Host logs the source filter; seller and buyer counts stay as the gallery computed them.'],
  ['bz-media-open', 'No media viewer is wired in this pattern, so the gallery bounded inline fallback answers; the host logs the intent.'],
  ['bz-media-report', 'Logged only; no report is stored in the demo.'],
  ['bz-media-error', 'Host logs the failed item; the gallery keeps its disclosed fallback instead of a broken frame.'],
  ['bz-breadcrumb-select', 'Navigation is the contract; no handler beyond the log.'],
];
const DECLARED_EVENTS = new Set(WIRING.flatMap(([n]) => n.split(' / ')));

const CSS = `
.pp{container-type:inline-size;container-name:bz-shell;color:var(--bz-text);font:400 1rem/1.55 var(--bz-font,system-ui,sans-serif);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));--_danger:var(--bz-danger,light-dark(#B3261E,#ED412B));
--_success:var(--bz-success,light-dark(#3F822C,#81F135));--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));color-scheme:light dark}
.pp *{box-sizing:border-box}.pp h1{font-size:2rem;line-height:1.15;margin:var(--bz-space-2) 0 var(--bz-space-4)}
.pp h2{font-size:1.375rem;margin:0 0 var(--bz-space-5)}.pp h3{font-size:1.0625rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}
.pp p{max-width:72ch}.pp .pp-muted{color:var(--_text-muted)}.pp .pp-small{font-size:.875rem}
.pp code{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875em;overflow-wrap:anywhere}
.pp-ic{flex:none;vertical-align:-3px}.pp [dir=rtl] .pp-flip,.pp-flip:dir(rtl){transform:scaleX(-1)}
.pp a{color:var(--_primary-text)}.pp button{font:inherit;color:inherit}
.pp :focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring);border-radius:6px}
.pp-crumb{display:flex;flex-wrap:wrap;gap:calc(var(--bz-space-1) * 2.8);align-items:center;min-height:44px;font-size:.9375rem}
.pp-crumb a{display:inline-flex;align-items:center;min-height:44px}
.pp-facts{color:var(--_text-muted);font-variant-numeric:tabular-nums}
.pp-nav{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0}
.pp-nav a{display:inline-flex;align-items:center;min-height:44px;padding:calc(var(--bz-space-1) * 3.6) calc(var(--bz-space-1) * 6.4);border:1px solid var(--_border-strong);
border-radius:999px;background:var(--_surface);text-decoration:none}
.pp section.pp-sec{margin-top:var(--bz-space-10)}.pp-disclosure{display:flex;gap:calc(var(--bz-space-1) * 4.8);align-items:flex-start;
border:1.5px solid var(--_border-strong);border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);background:var(--_surface);max-width:none}
.pp-chips{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0 var(--bz-space-4)}
.pp-chip{min-height:44px;padding:calc(var(--bz-space-1) * 3.6) var(--bz-space-6);border-radius:999px;border:1px solid var(--_border-strong);
background:var(--_surface);cursor:pointer;display:inline-flex;align-items:center;gap:calc(var(--bz-space-1) * 3.2)}
.pp-chip[aria-pressed=true]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary);
color:var(--_primary-text);font-weight:650}
.pp-toolbar{display:flex;flex-wrap:wrap;gap:var(--bz-space-6);align-items:end;justify-content:space-between;margin:var(--bz-space-5) 0}
.pp-toolgroup{display:flex;flex-wrap:wrap;gap:calc(var(--bz-space-1) * 3.2);align-items:center}
.pp-toolgroup>span{font-size:.8125rem;font-weight:650;color:var(--_text-muted);inline-size:100%}
.pp-tool{min-height:44px;min-width:44px;padding:calc(var(--bz-space-1) * 3.2) calc(var(--bz-space-1) * 5.6);border-radius:8px;border:1px solid var(--_border-strong);
background:var(--_surface);cursor:pointer;display:inline-flex;align-items:center;gap:calc(var(--bz-space-1) * 2.8);font-variant-numeric:tabular-nums}
.pp-tool[aria-pressed=true]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary);
color:var(--_primary-text);font-weight:650}
.pp-stagewrap{overflow-x:auto;border:1px solid var(--_border);border-radius:16px;background:var(--_surface);padding:var(--bz-space-6)}
.pp-stage{margin-inline:auto;border:1px dashed var(--_border-strong);border-radius:12px;container-type:inline-size;
container-name:bz-shell;background:var(--bz-bg,var(--_surface))}
.pp-scroll{overflow-y:auto;max-block-size:clamp(560px,80dvh,900px);scroll-padding-block-end:var(--bz-space-14)}
.pp-caption{font-size:.875rem;color:var(--_text-muted);margin:var(--bz-space-4) 0 0}
.pp-log{border:1px solid var(--_border);border-radius:12px;background:var(--_surface);padding:var(--bz-space-5) var(--bz-space-6);margin-top:var(--bz-space-6)}
.pp-log ol{margin:var(--bz-space-4) 0;padding-inline-start:var(--bz-space-7)}.pp-log li{margin:calc(var(--bz-space-1) * 2.8) 0;overflow-wrap:anywhere}
.pp-tablewrap{overflow-x:auto}.pp table{border-collapse:collapse;inline-size:100%;font-size:.9375rem}
.pp th,.pp td{border:1px solid var(--_border);padding:calc(var(--bz-space-1) * 4.4) calc(var(--bz-space-1) * 5.6);text-align:start;vertical-align:top}
.pp th{background:var(--_muted)}
.pp-tree,.pp-code{background:var(--_inset);border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);
overflow-x:auto;font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875rem;line-height:1.55;white-space:pre}
.pp-code{max-block-size:480px;overflow:auto}
.pp-pairs{display:grid;gap:var(--bz-space-6)}@container bz-shell (min-width:768px){.pp-pairs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.pp-pair{border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);background:var(--_surface)}
.pp-pair.do{border-inline-start:3px solid var(--_success)}.pp-pair.dont{border-inline-start:3px solid var(--_danger)}
.pp-prevnext{display:grid;gap:var(--bz-space-6);margin-top:var(--bz-space-10)}@container bz-shell (min-width:560px){.pp-prevnext{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.pp-prevnext a{display:block;border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);background:var(--_surface);text-decoration:none;min-height:44px}
.pp-prevnext .pp-eyebrow{display:block;font-size:.8125rem;color:var(--_text-muted)}
.pp-error{border:1.5px solid var(--_danger);border-radius:12px;padding:var(--bz-space-6);background:var(--_surface)}
/* Demo composition */
.pp-demo{padding:var(--bz-space-6);display:grid;gap:var(--bz-space-6)}
.pp-demo h3{margin:0}.pp-demo .pp-prodname{font-size:1.375rem;line-height:1.25;margin:0}
.pp-main{display:grid;gap:var(--bz-space-7);align-items:start}
@container bz-shell (min-width:900px){.pp-main{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}}
.pp-gallery{border:1px solid var(--_border);border-radius:12px;background:var(--_muted);padding:var(--bz-space-6);margin:0}
.pp-badges{display:flex;flex-wrap:wrap;gap:calc(var(--bz-space-1) * 3.2);margin-bottom:var(--bz-space-4)}
.pp-badge{display:inline-flex;align-items:center;gap:calc(var(--bz-space-1) * 2.4);border:1px solid var(--_border-strong);border-radius:999px;
padding:calc(var(--bz-space-1) * 1.2) calc(var(--bz-space-1) * 4.8);font-size:.8125rem;font-weight:650;background:var(--_surface)}
.pp-gallery figcaption{font-size:.875rem;margin-top:var(--bz-space-5)}
.pp-buybox{border:1px solid var(--_border);border-radius:12px;background:var(--_surface);padding:var(--bz-space-6);display:grid;gap:calc(var(--bz-space-1) * 6.8)}
.pp-arith{border-top:1px solid var(--_border);padding-top:var(--bz-space-5);display:grid;gap:calc(var(--bz-space-1) * 2.4);font-variant-numeric:tabular-nums}
.pp-arith .pp-row{display:flex;justify-content:space-between;gap:var(--bz-space-6)}
.pp-arith .pp-total{font-weight:750;border-top:1px solid var(--_border);padding-top:var(--bz-space-4)}
.pp-actions{display:flex;flex-wrap:wrap;gap:calc(var(--bz-space-1) * 4.8)}
.pp-buy{min-height:52px;padding:calc(var(--bz-space-1) * 4.8) calc(var(--bz-space-1) * 9.6);border-radius:10px;border:1px solid var(--_primary);cursor:pointer;font-weight:700}
.pp-buy.primary{background:var(--_primary);color:var(--_on-primary)}
.pp-buy.secondary{background:var(--_surface);color:var(--_primary-text)}
.pp-buy[aria-disabled=true]{opacity:.55;cursor:not-allowed}
.pp-blocker{display:flex;gap:var(--bz-space-4);align-items:flex-start;font-size:.9375rem}
.pp-sticky{position:sticky;inset-block-end:0;z-index:2}
@container bz-shell (min-width:768px){.pp-sticky{display:none}}
@container bz-shell (max-width:767.98px){.pp-wideonly{display:none!important}}
.pp-cols{display:grid;gap:var(--bz-space-7);align-items:start}
@container bz-shell (min-width:900px){.pp-cols{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}}
.pp-card{border:1px solid var(--_border);border-radius:12px;background:var(--_surface);padding:var(--bz-space-6);display:grid;gap:var(--bz-space-5)}
.pp-specs{display:grid;grid-template-columns:auto minmax(0,1fr);gap:calc(var(--bz-space-1) * 2.8) var(--bz-space-6);margin:0}
.pp-specs dt{font-weight:650}.pp-specs dd{margin:0}
.pp-hist{display:grid;gap:calc(var(--bz-space-1) * 2.8);font-variant-numeric:tabular-nums}
.pp-hist .pp-hrow{display:grid;grid-template-columns:3.5rem minmax(0,1fr) 7rem;gap:calc(var(--bz-space-1) * 4.8);align-items:center}
.pp-bar{block-size:.8rem;background:var(--_inset);border-radius:999px;overflow:hidden}
.pp-bar>i{display:block;block-size:100%;background:var(--_primary)}
.pp-list{display:grid;gap:calc(var(--bz-space-1) * 6.8)}
@media (prefers-reduced-motion:reduce){.pp *{transition:none!important;animation:none!important}}
@media (forced-colors:active){.pp-chip,.pp-tool,.pp-buy,.pp-badge{border:1px solid ButtonText}
.pp-bar>i{background:Highlight}}
`;

function comboFor(product, select) {
  if (!product?.variants || !select) return null;
  const axes = product.variants.axes;
  if (axes.some((a) => !select[a.key])) return null;
  return product.variants.combinations.find((c) =>
    axes.every((a) => c.label.split(',').map((s) => s.trim()).includes(select[a.key]))) || null;
}
function axisOptions(product, axis, select) {
  return axis.options.map((label) => {
    const combos = product.variants.combinations.filter((c) => {
      const parts = c.label.split(',').map((s) => s.trim());
      if (!parts.includes(label)) return false;
      return product.variants.axes.every((a) =>
        a.key === axis.key || !select[a.key] || parts.includes(select[a.key]));
    });
    const sub = combos.find((c) => c.sublabel)?.sublabel;
    let state = 'available'; let reason;
    if (combos.length && combos.every((c) => c.stock.mode === 'not-made')) {
      state = 'not-made'; reason = 'Not made in this combination';
    } else if (combos.length && combos.every((c) => c.stock.mode === 'out-of-stock')) {
      state = 'out-of-stock'; reason = 'Out of stock in this combination';
    }
    return { id: label, label, ...(sub ? { sublabel: sub } : {}), state, ...(reason ? { reason } : {}) };
  });
}
function histogram(product) {
  const counts = product.rating?.counts;
  if (!counts) return '';
  const total = [5, 4, 3, 2, 1].reduce((n, s) => n + (counts[String(s)] || 0), 0);
  if (!total) return '<p>No verified-delivery ratings yet.</p>';
  const rows = [5, 4, 3, 2, 1].map((s) => {
    const n = counts[String(s)] || 0;
    const pct = ratingSummary(product)?.percents?.[String(s)] ?? 0;
    return `<div class="pp-hrow"><span>${s} star</span><span class="pp-bar" aria-hidden="true"><i style="inline-size:${pct}%"></i></span><span>${n} of ${total} (${pct}%)</span></div>`;
  }).join('');
  return `<div class="pp-hist" role="img" aria-label="Rating distribution from ${total} verified deliveries">${rows}</div>
    <p class="pp-small pp-muted">Exact counts from verified deliveries${product.rating.pooling ? '; ' + esc(product.rating.pooling) : ''}.
    Excluded-rating counts are not in the demo data, so no excluded line is shown and none is invented as zero.</p>`;
}

export default async function mount(root, ctx = {}) {
  let alive = true;
  const query = ctx.query || {};
  const requestedScenario = query.scenario || null;
  let scenario = SCENARIOS.find((s) => s.id === requestedScenario) || SCENARIOS[0];
  let stage = STAGES.some(([id]) => id === query.stage) ? query.stage : 'full';
  let heightMode = 'viewport';
  const announce = (m) => ctx.announce?.(m);
  const ensure = ctx.ensureComponent || (async (slug) => {
    const reg = await import('../registry.js'); return reg.ensureComponent(slug);
  });

  root.innerHTML = `<style>${CSS}</style><div class="pp" lang="en">
    <nav class="pp-crumb" aria-label="Breadcrumb"><a href="#/patterns">Patterns</a>
      <span aria-hidden="true">/</span><span aria-current="page">Product detail</span></nav>
    <h1 tabindex="-1">Product detail</h1>
    <p>How a marketplace product page composes gallery, variant, price, stock, buy box,
      seller, reviews and questions so every claim agrees with the selected combination,
      and the host wiring that keeps them in agreement.</p>
    <p class="pp-facts" data-facts>${COMPONENTS.length} components, ${SCENARIOS.length} scenarios,
      route <code>#/patterns/product-detail</code></p>
    <nav class="pp-nav" aria-label="On this page">${SECTIONS.map((s) =>
      `<a href="#/patterns/product-detail?section=${s}" data-section-link="${s}">${s[0].toUpperCase() + s.slice(1)}</a>`).join('')}</nav>
    <div data-body><p role="status">Loading the live composition and fictional demo data.</p></div>
  </div>`;
  const body = root.querySelector('[data-body]');

  let data; let icons;
  try {
    [data, icons] = await Promise.all([
      loadDemoData(),
      fetch(new URL('../data/icons.json', import.meta.url), { headers: { accept: 'application/json' } })
        .then((r) => { if (!r.ok) throw new Error('icons ' + r.status); return r.json(); })
        .catch(() => null),
    ]);
    await Promise.all(COMPONENTS.map(([slug]) => ensure(slug)));
  } catch (err) {
    if (!alive) return () => { alive = false; };
    body.innerHTML = `<div class="pp-error" role="alert">${icon('error-cross')}
      <strong>The live demo could not load.</strong>
      <p>${esc(err?.message || err)} The composition, scenarios, guidance and code below still describe the pattern.</p></div>
      ${staticSections(scenario)}`;
    wireStatic(root, () => scenario, announce);
    return () => { alive = false; };
  }
  if (!alive) return () => { alive = false; };

  const byId = new Map(data.products.map((p) => [p.id, p]));
  const sellerById = new Map(data.sellers.map((s) => [s.id, s]));
  const categoryByKey = new Map(data.categories.map((c) => [c.key, c]));
  const artByKey = new Map((icons?.entries || []).map((e) => [e.key, e]));
  const zone = data.deliveryZones.find((z) => z.key === 'inside-dhaka');
  const delivery = data.deliveryOptions.find((d) => d.id === 'demo-del-standard');

  body.innerHTML = `
  <section class="pp-sec" data-section="demo" id="section-demo" aria-labelledby="pp-demo-h">
    <h2 id="pp-demo-h" tabindex="-1">Demo</h2>
    <p class="pp-disclosure">${icon('info-circle', 20)}<span><strong>Live composition.</strong>
      ${esc(data.disclosure?.full || DISCLOSURE.full)} ${esc(DISCLOSURE.demoClock)}</span></p>
    ${requestedScenario && !SCENARIOS.some((s) => s.id === requestedScenario)
      ? `<p class="pp-caption">Requested scenario <code>${esc(requestedScenario)}</code> was not found; the default scenario is shown.</p>` : ''}
    <div class="pp-chips" role="group" aria-label="Scenario" data-scenarios></div>
    <p data-scenario-caption></p>
    <div class="pp-toolbar">
      <div class="pp-toolgroup" role="group" aria-label="Stage width"><span>Stage width</span>
        ${STAGES.map(([id, label]) => `<button type="button" class="pp-tool" data-stage="${id}"
          aria-pressed="${id === stage}" aria-label="Stage width ${label === 'Full' ? 'full' : label + ' pixels'}">${label}${label === 'Full' ? '' : 'px'}</button>`).join('')}
      </div>
      <div class="pp-toolgroup" role="group" aria-label="Stage height"><span>Stage height</span>
        <button type="button" class="pp-tool" data-height="viewport" aria-pressed="true">Viewport</button>
        <button type="button" class="pp-tool" data-height="full" aria-pressed="false">Full page</button>
        <button type="button" class="pp-tool" data-reset>${icon('refresh', 16)} Reset demo</button>
      </div>
    </div>
    <div class="pp-stagewrap"><div class="pp-stage" data-stagebox>
      <div class="pp-scroll" data-scroll tabindex="0" role="region"
        aria-label="Live demo: Product detail. Fictional demo data. Demo viewport, scrolls">
        <div data-demo></div>
      </div></div></div>
    <p class="pp-caption" data-stage-caption></p>
    <div class="pp-log"><h3>Events and host wiring</h3>
      <p class="pp-small pp-muted">Real events from the live demo, newest first, with the demo host response.
        Latest 50 entries are kept.</p>
      <button type="button" class="pp-tool" data-clear-log>${icon('trash', 16)} Clear log</button>
      <ol data-log aria-live="off"></ol>
      <p class="pp-small" data-log-empty>No events yet. Interact with the demo.</p></div>
  </section>
  <div data-static></div>`;

  const demoBox = body.querySelector('[data-demo]');
  const logEl = body.querySelector('[data-log]');
  const logEmpty = body.querySelector('[data-log-empty]');
  let logCount = 0; let dropped = 0;
  const log = (name, detail, response) => {
    const li = document.createElement('li');
    const safe = {};
    for (const [k, v] of Object.entries(detail || {})) {
      if (['string', 'number', 'boolean'].includes(typeof v) || v === null) safe[k] = v;
    }
    li.innerHTML = `<code>${esc(name)}</code> ${esc(JSON.stringify(safe))} — ${esc(response)}` +
      (DECLARED_EVENTS.has(name) ? '' : ' <strong>Undeclared event - wiring mismatch</strong>');
    logEl.prepend(li); logCount += 1;
    while (logEl.children.length > 50) { logEl.lastChild.remove(); dropped += 1; }
    logEmpty.textContent = dropped ? `${dropped} earlier entries dropped (50 kept).` : '';
  };
  const clearLog = () => { logEl.innerHTML = ''; logCount = 0; dropped = 0; logEmpty.textContent = 'No events yet. Interact with the demo.'; };
  body.querySelector('[data-clear-log]').addEventListener('click', clearLog);

  /* ---- demo state ---- */
  let state = null;
  function freshState() {
    const product = byId.get(scenario.product);
    return { product, select: scenario.select ? { ...scenario.select } : null, quantity: 1, modified: false };
  }
  const combo = () => comboFor(state.product, state.select);
  const unitPoisha = () => combo()?.pricePoisha ?? state.product.pricePoisha ?? null;
  const stockOf = () => combo()?.stock ?? state.product.stock;
  const blocker = () => {
    if (unitPoisha() === null) return 'Price is unavailable for this demo product, so it cannot be bought yet.';
    if (state.product.variants && !combo()) return 'Choose ' +
      state.product.variants.axes.filter((a) => !state.select[a.key]).map((a) => a.key).join(' and ') + ' before buying.';
    if (stockOf().mode === 'out-of-stock') return 'The selected combination is out of stock; use the notify path instead.';
    if (stockOf().mode === 'unknown') return 'Stock is unknown for this demo product, so buying is not offered.';
    return null;
  };

  function galleryMedia(product) {
    return ['front', 'detail', 'packaging'].map((view) => ({
      id: `${product.id}-${view}`, kind: 'illustration', art: product.artKey,
      view, source: 'illustration',
      alt: `Illustration of ${product.name}, ${view} view (demo art, not a photo)`,
    }));
  }

  function renderDemo() {
    const p = state.product;
    const seller = sellerById.get(p.sellerId);
    const category = categoryByKey.get(p.categoryKey);
    const summary = ratingSummary(p);
    const artFallback = !artByKey.get(p.artKey)?.body;
    const reviews = data.reviews.filter((r) => r.productId === p.id);
    const questions = data.questions.filter((q) => q.productId === p.id);
    const crumbs = [
      { id: 'home', label: 'Home', href: '#/' },
      ...(category ? [{ id: category.key, label: category.name, href: '#/patterns/results-page' }] : []),
      { id: p.id, label: p.name, current: true },
    ];
    demoBox.innerHTML = `<div class="pp-demo">
      <bz-breadcrumb-trail label="Breadcrumb" items='${esc(JSON.stringify(crumbs))}'></bz-breadcrumb-trail>
      <div class="pp-main">
        <figure class="pp-gallery" aria-label="Product gallery">
          <div class="pp-badges"><span class="pp-badge">${icon('info-circle', 14)} Illustration</span>
            <span class="pp-badge"><code>${esc(p.artKey)}</code>${artFallback ? ' shown as prod-generic' : ''}</span></div>
          <bz-image-gallery entity-id="${esc(p.id)}" product-name="${esc(p.name)}"
            media='${esc(JSON.stringify(galleryMedia(p)))}'></bz-image-gallery>
          <figcaption><strong>Illustration, not a photograph.</strong>
            The shipped <code>bz-image-gallery</code> is mounted with illustration-kind
            demo media using the host art key <code>${esc(p.artKey)}</code>${artFallback
              ? `; that exact art body is not delivered, so the disclosed <code>prod-generic</code> art stands in and is named as a fallback`
              : ''}. No media viewer is wired in this pattern, so opening an item uses
            the gallery bounded inline fallback.</figcaption>
        </figure>
        <div class="pp-buybox">
          <h3 class="pp-prodname">${esc(p.name)}</h3>
          ${summary?.total ? `<bz-rating-stars kind="display" size="detail" entity-id="${esc(p.id)}"
            value="${summary.average}" count="${summary.total}"
            ${p.rating.pooling ? 'scope="all-variants"' : ''}></bz-rating-stars>
            <p class="pp-small pp-muted">Average from ${summary.total} verified deliveries${p.rating.pooling ? '; ' + esc(p.rating.pooling) : ''}.</p>`
            : '<p class="pp-small pp-muted">No verified-delivery rating distribution in the demo data for this product.</p>'}
          <div data-price></div>
          <div data-variants></div>
          <div data-stock></div>
          <p class="pp-small">Delivery example: ${esc(delivery.label)} to ${esc(zone.name)},
            ${money(zone.standardFeePoisha)}, estimated ${esc(delivery.etaFrom)} to ${esc(delivery.etaTo)}
            (demo dates, Asia/Dhaka; order cutoff ${esc(delivery.cutoffAt)}). Cash on delivery: ${esc(delivery.cod)}.</p>
          <div class="pp-wideonly" data-quantity></div>
          <div class="pp-arith pp-wideonly" data-arith aria-live="polite"></div>
          <p class="pp-blocker" data-blocker></p>
          <div class="pp-actions pp-wideonly">
            <button type="button" class="pp-buy primary" data-buy="checkout">Buy now (simulated)</button>
            <button type="button" class="pp-buy secondary" data-buy="cart">Add to cart (simulated)</button>
          </div>
          <p class="pp-small pp-muted">Below 768px stage width the sticky bar carries the primary action for one unit;
            quantity and totals stay in this buy box at wider widths, so two primaries never show together.</p>
        </div>
      </div>
      <div class="pp-cols">
        <div class="pp-list">
          <section class="pp-card" aria-label="Description and specifications">
            <h3>Specifications (demo)</h3>
            <dl class="pp-specs">${p.specs.map((s) =>
              `<dt>${esc(s.name)}</dt><dd>${s.value === null ? esc(s.state === 'not-applicable' ? 'Not applicable' : 'Not listed') : esc(s.value)}</dd>`).join('')}</dl>
          </section>
          <section class="pp-card" aria-label="Reviews">
            <h3>Reviews</h3>${histogram(p)}
            ${reviews.length ? reviews.map((r) => `<bz-review-card entity-id="${esc(r.id)}" viewer-role="public" server-now="${DEMO_NOW_ISO}"></bz-review-card>`).join('')
              : '<p>No review cards in the demo data for this product; none are borrowed from another product.</p>'}
          </section>
          <section class="pp-card" aria-label="Questions and answers">
            <h3>Questions and answers</h3>
            ${questions.length ? questions.map((q) => `<bz-qa-item entity-id="${esc(q.id)}" question="${esc(q.body)}"
              asker-name="${esc(q.asker)}" asked-at="${esc(q.askedAt)}" viewer-role="buyer"
              marketplace-name="Demo Bazaar (fictional)" server-now="${DEMO_NOW_ISO}" heading-level="4"></bz-qa-item>`).join('')
              : '<p>No questions in the demo data for this product; none are borrowed from another product.</p>'}
          </section>
        </div>
        <div class="pp-list">
          <section aria-label="Seller"><bz-seller-card entity-id="${esc(seller.id)}" heading-level="3"></bz-seller-card>
            <p class="pp-small pp-muted">Seller record rates are omitted: the demo metrics carry no excluded counts or
              window starts, and the card refuses incomplete attestations. Omitted is stated, never completed with zeros.</p></section>
        </div>
      </div>
      <div class="pp-sticky" data-sticky></div>
      <p class="pp-caption">${esc(DISCLOSURE.short)}. Simulated buy, cart and notify actions stop in the event log.</p>
    </div>`;

    /* Property payloads, mapped from demo entities without inventing fields. */
    const sellerEl = demoBox.querySelector('bz-seller-card');
    if (sellerEl) sellerEl.seller = {
      name: seller.name,
      location: { district: seller.district, division: seller.division },
      lifecycle: 'established',
    };
    demoBox.querySelectorAll('bz-review-card').forEach((el) => {
      const r = reviews.find((x) => x.id === el.getAttribute('entity-id'));
      el.review = {
        id: r.id, rating: r.rating, title: r.title, body: r.body,
        author: { displayName: r.author }, reviewedAt: r.createdAt,
        ...(r.editedAt ? { editedAt: r.editedAt } : {}),
        verification: r.verificationTier, moderation: 'published',
        ...(r.variantId ? { variant: { id: r.variantId, label: r.variantId } } : {}),
        helpfulCount: r.helpfulCount, notHelpfulCount: r.notHelpfulCount,
        countBasis: 'includes-own', vote: 'none',
        ...(r.sellerResponse ? { response: { body: r.sellerResponse.body, createdAt: r.sellerResponse.createdAt, authorName: seller.name } } : {}),
      };
    });
    demoBox.querySelectorAll('bz-qa-item').forEach((el) => {
      const q = questions.find((x) => x.id === el.getAttribute('entity-id'));
      el.answers = q.answer ? [{
        id: q.id + '-a1', body: q.answer.body, answererName: q.answer.author,
        role: q.answer.role, answeredAt: q.answer.answeredAt,
        ...(q.answer.verificationScope ? { verificationScope: q.answer.verificationScope } : {}),
        helpfulCount: q.helpfulCount, notHelpfulCount: q.notHelpfulCount,
        countBasis: 'includes-own', vote: 'none',
        ...(q.state === 'superseded' ? { moderation: 'superseded', supersededAt: q.answer.reconfirmedAt } : {}),
      }] : [];
    });
    renderVariants();
    updateBuyState();
  }

  function renderVariants() {
    const box = demoBox.querySelector('[data-variants]');
    const p = state.product;
    if (!p.variants) {
      box.innerHTML = '<p class="pp-small pp-muted">This demo product has no variants, so no variant picker is mounted.</p>';
      return;
    }
    box.innerHTML = p.variants.axes.map((axis) => {
      const kind = axis.key === 'size' ? 'size' : axis.key === 'colour' ? 'colour' : 'text';
      return `<bz-variant-picker axis-id="${esc(axis.key)}" label="${esc(axis.key[0].toUpperCase() + axis.key.slice(1))}"
        kind="${kind}" required ${state.select[axis.key] ? `value="${esc(state.select[axis.key])}"` : ''}
        options='${esc(JSON.stringify(axisOptions(p, axis, state.select)))}'></bz-variant-picker>`;
    }).join('');
  }

  function updateBuyState(keepQuantity = false) {
    const p = state.product; const c = combo(); const unit = unitPoisha();
    const stock = stockOf(); const blocked = blocker();
    const priceBox = demoBox.querySelector('[data-price]');
    priceBox.innerHTML = unit === null
      ? '<bz-price-tag context="detail" state="unavailable"></bz-price-tag>'
      : `<bz-price-tag context="detail" amount-poisha="${unit}"
          ${p.referencePoisha && p.referenceKind ? `reference-poisha="${p.referencePoisha}" reference-kind="${esc(p.referenceKind)}"` : ''}
          delivery-state="exact" delivery-poisha="${zone.standardFeePoisha}" tax-state="${esc(p.taxState || 'included')}"></bz-price-tag>`;
    demoBox.querySelector('[data-stock]').innerHTML =
      `<bz-stock-status context="detail" mode="${esc(stock.mode)}"
        ${stock.count !== null && stock.count !== undefined ? `count="${stock.count}"` : ''}
        low-stock-threshold="${p.stock.threshold}"
        ${p.stock.updatedAt ? `checked-at="${esc(p.stock.updatedAt)}"` : ''}
        server-now="${DEMO_NOW_ISO}" entity-id="${esc(p.id)}"
        ${c ? `variant-id="${esc(c.id)}"` : ''} seller-id="${esc(p.sellerId)}"
        scope-label="Sold by ${esc(sellerById.get(p.sellerId).name)}"></bz-stock-status>`;
    const max = stock.mode === 'in-stock' && stock.count ? stock.count : 1;
    if (state.quantity > max) state.quantity = max;
    if (!keepQuantity) demoBox.querySelector('[data-quantity]').innerHTML =
      `<bz-quantity-stepper entity-id="${esc(p.id)}" label="${esc(p.name)}" value="${state.quantity}"
        min="1" max="${max}" max-reason="stock" size="detail" ${blocked ? 'disabled' : ''}></bz-quantity-stepper>`;
    const arith = demoBox.querySelector('[data-arith]');
    if (unit !== null && !blocked) {
      const subtotal = unit * state.quantity;
      const total = subtotal + zone.standardFeePoisha;
      const pct = referencePercent(p);
      arith.innerHTML = `
        ${p.referencePoisha ? `<div class="pp-row"><span>Reference (${esc(p.referenceKind)}): ${p.referencePoisha} poisha - price ${unit} poisha</span><span>${money(p.referencePoisha - unit)}${pct !== null ? ` (${pct}% floored)` : ''}</span></div>` : ''}
        <div class="pp-row"><span>Unit ${money(unit)} (${unit} poisha) x ${state.quantity}</span><span>${money(subtotal)}</span></div>
        <div class="pp-row"><span>Delivery, ${esc(zone.name)} standard (${zone.standardFeePoisha} poisha)</span><span>${money(zone.standardFeePoisha)}</span></div>
        <div class="pp-row pp-total"><span>Total (${subtotal} + ${zone.standardFeePoisha} = ${total} poisha)</span><span>${money(total)}</span></div>`;
    } else {
      arith.innerHTML = '<div class="pp-row"><span>No total is computed until the blocker below is resolved.</span><span></span></div>';
    }
    const blockerEl = demoBox.querySelector('[data-blocker]');
    blockerEl.innerHTML = blocked ? `${icon('info-circle', 18)}<span>${esc(blocked)}</span>` : '';
    demoBox.querySelectorAll('[data-buy]').forEach((b) => b.setAttribute('aria-disabled', String(!!blocked)));
    demoBox.querySelector('[data-sticky]').innerHTML =
      `<bz-sticky-buy-bar mode="contained" product-id="${esc(p.id)}" product-name="${esc(p.name)}"
        ${c ? `variant-id="${esc(c.id)}" variant-label="${esc(c.label)}"` : ''}
        seller-id="${esc(p.sellerId)}"
        price-basis="${unit === null ? 'unavailable' : 'exact'}"
        ${unit !== null ? `price-poisha="${unit}"` : ''}
        stock-state="${stock.mode === 'out-of-stock' ? 'out-of-stock' : 'in-stock'}"
        ${unit === null || stock.mode === 'unknown' ? 'suppressed' : ''}
        ${blocked && stock.mode !== 'out-of-stock' ? `disabled disabled-reason="${esc(blocked)}"` : ''}
        show-add-to-cart></bz-sticky-buy-bar>`;
  }

  /* ---- host wiring ---- */
  const onDemoEvent = (e) => {
    const d = e.detail || {};
    switch (e.type) {
      case 'bz-variant-change': {
        state.select[d.axisId] = d.value; state.modified = true;
        const picker = demoBox.querySelector(`bz-variant-picker[axis-id="${globalThis.CSS.escape(d.axisId)}"]`);
        picker?.setAttribute('value', d.value);
        /* Patch the other axis in place so focus stays on the picker used. */
        for (const axis of state.product.variants.axes) {
          if (axis.key === d.axisId) continue;
          demoBox.querySelector(`bz-variant-picker[axis-id="${globalThis.CSS.escape(axis.key)}"]`)
            ?.setAttribute('options', JSON.stringify(axisOptions(state.product, axis, state.select)));
        }
        updateBuyState();
        log(e.type, d, `host echoed ${d.axisId}=${d.value}; combination, stock, quantity maximum and total re-resolved`);
        announce(blocker() || `Selected ${combo()?.label}. Total updated.`);
        break;
      }
      case 'bz-quantity-change':
        state.quantity = d.value; state.modified = true; updateBuyState(true);
        log(e.type, d, `host recomputed total in integer poisha for quantity ${d.value}`);
        break;
      case 'bz-cart-add':
        log(e.type, d, 'simulated host confirmed the add; no cart persists in this demo');
        announce('Simulated: added to cart. Nothing was stored.');
        break;
      case 'bz-checkout-continue':
        e.preventDefault();
        log(e.type, d, 'simulated host stopped here; no checkout navigation from a pattern demo');
        announce('Simulated checkout stop. No navigation happened.');
        break;
      case 'bz-restock-subscribe':
        log(e.type, d, 'simulated host logged notify intent only; nothing was collected');
        announce('Simulated notify intent logged. Nothing was collected.');
        break;
      case 'bz-buy-invalid':
        log(e.type, d, `host named the blocker: ${blocker() || d.reason || 'not buyable'}`);
        announce(blocker() || 'This product cannot be bought in its current state.');
        break;
      default: {
        const row = WIRING.find(([n]) => n.split(' / ').includes(e.type));
        log(e.type, d, row ? row[1] : 'no host response declared');
      }
    }
  };
  const EVENT_NAMES = [...DECLARED_EVENTS];
  EVENT_NAMES.forEach((n) => demoBox.addEventListener(n, onDemoEvent));
  demoBox.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-buy]');
    if (!btn) return;
    const blocked = blocker();
    if (blocked) { log('bz-buy-invalid', { productId: state.product.id, reason: blocked }, 'host named the blocker beside the actions'); announce(blocked); return; }
    const unit = unitPoisha(); const total = unit * state.quantity + zone.standardFeePoisha;
    log(btn.dataset.buy === 'cart' ? 'bz-cart-add' : 'bz-checkout-continue',
      { productId: state.product.id, variantId: combo()?.id || null, quantity: state.quantity, pricePoisha: unit, totalPoisha: total },
      btn.dataset.buy === 'cart' ? 'simulated host confirmed the add; no cart persists in this demo'
        : 'simulated host stopped here; no checkout navigation from a pattern demo');
    announce(btn.dataset.buy === 'cart' ? 'Simulated: added to cart. Nothing was stored.' : 'Simulated checkout stop. No navigation happened.');
  });

  /* ---- scenario / stage instruments ---- */
  const chipsBox = body.querySelector('[data-scenarios]');
  const captionEl = body.querySelector('[data-scenario-caption]');
  const stageBox = body.querySelector('[data-stagebox]');
  const scrollBox = body.querySelector('[data-scroll]');
  const stageCaption = body.querySelector('[data-stage-caption]');
  const syncUrl = () => {
    const url = new URL(location.href);
    const hash = url.hash.slice(1); const qi = hash.indexOf('?');
    const path = qi >= 0 ? hash.slice(0, qi) : hash;
    const q = new URLSearchParams(qi >= 0 ? hash.slice(qi + 1) : '');
    if (scenario.id === SCENARIOS[0].id) q.delete('scenario'); else q.set('scenario', scenario.id);
    if (stage === 'full') q.delete('stage'); else q.set('stage', stage);
    history.replaceState(history.state, '', '#' + path + (q.toString() ? '?' + q.toString() : ''));
  };
  const applyStage = () => {
    const row = STAGES.find(([id]) => id === stage);
    stageBox.style.inlineSize = row[2] ? row[2] + 'px' : '100%';
    body.querySelectorAll('[data-stage]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stage === stage)));
    stageCaption.textContent = `Stage ${row[2] ? row[2] + 'px' : 'full column width'}; ` +
      (heightMode === 'viewport' ? 'demo viewport scrolls inside the frame. ' : 'full page height, not a viewport. ') +
      `${DISCLOSURE.short}. Contained sticky bar below 768px stage width.`;
  };
  const applyScenario = (announceIt = true) => {
    state = freshState(); clearLog(); renderDemo();
    chipsBox.innerHTML = SCENARIOS.map((s) =>
      `<button type="button" class="pp-chip" data-scenario="${s.id}" aria-label="Scenario: ${esc(s.label)}" aria-pressed="${s.id === scenario.id}">${s.id === scenario.id ? icon('check', 16) : ''}${esc(s.label)}</button>`).join('');
    captionEl.textContent = scenario.caption;
    body.querySelector('[data-static]').innerHTML = staticSections(scenario);
    wireStatic(root, () => scenario, announce);
    syncUrl(); applyStage();
    if (announceIt) announce(`Scenario: ${scenario.label}. Event log cleared.`);
  };
  chipsBox.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-scenario]');
    if (!btn) return;
    scenario = SCENARIOS.find((s) => s.id === btn.dataset.scenario) || SCENARIOS[0];
    applyScenario();
    chipsBox.querySelector(`[data-scenario="${scenario.id}"]`)?.focus({ preventScroll: true });
  });
  body.querySelectorAll('[data-stage]').forEach((b) => b.addEventListener('click', () => {
    stage = b.dataset.stage; syncUrl(); applyStage();
    announce(`Stage width ${b.textContent.trim()}.`);
  }));
  body.querySelectorAll('[data-height]').forEach((b) => b.addEventListener('click', () => {
    heightMode = b.dataset.height;
    body.querySelectorAll('[data-height]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    scrollBox.classList.toggle('pp-scroll', heightMode === 'viewport');
    scrollBox.setAttribute('aria-label', heightMode === 'viewport'
      ? 'Live demo: Product detail. Fictional demo data. Demo viewport, scrolls'
      : 'Live demo: Product detail. Fictional demo data. Full page height, not a viewport');
    applyStage();
  }));
  body.querySelector('[data-reset]').addEventListener('click', () => {
    applyScenario(false); announce(`Demo reset to ${scenario.label} scenario.`);
  });
  root.querySelectorAll('[data-section-link]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.dataset.sectionLink;
    const url = new URL(location.href);
    const hash = url.hash.slice(1); const qi = hash.indexOf('?');
    const q = new URLSearchParams(qi >= 0 ? hash.slice(qi + 1) : '');
    q.set('section', id);
    history.replaceState(history.state, '', '#' + (qi >= 0 ? hash.slice(0, qi) : hash) + '?' + q.toString());
    const target = root.querySelector(`[data-section="${id}"] h2`);
    target?.scrollIntoView(); target?.focus({ preventScroll: true });
  }));

  applyScenario(false);
  if (query.section && SECTIONS.includes(query.section)) {
    root.querySelector(`[data-section="${query.section}"]`)?.scrollIntoView();
  }
  return () => {
    alive = false;
    EVENT_NAMES.forEach((n) => demoBox.removeEventListener(n, onDemoEvent));
  };
}

function snippet(scenario) {
  const imports = COMPONENTS.map(([, tag]) =>
    `<script type="module" src="components/${tag.replace('bz-', '')}.js"></script>`).join('\n');
  return `${imports}

<!-- Scenario: ${scenario.id}. Demo values are fictional; host data supplies the rest. -->
<bz-breadcrumb-trail label="Breadcrumb" items="hostCrumbs"></bz-breadcrumb-trail>
<bz-image-gallery entity-id="hostProductId" product-name="hostProductName"
  media='[{"id":"hostMediaFront","kind":"illustration","art":"hostArtKey","view":"front","source":"illustration","alt":"Illustration of the product, front view"}]'></bz-image-gallery>
<h1>hostProductName</h1>
<bz-rating-stars kind="display" size="detail" value="hostAverage" count="hostVerifiedCount"></bz-rating-stars>
<bz-price-tag context="detail" amount-poisha="hostUnitPoisha"
  reference-poisha="hostReferencePoisha" reference-kind="lowest-30d"></bz-price-tag>
<bz-variant-picker axis-id="size" label="Size" kind="size" required options="hostSizeOptions"></bz-variant-picker>
<bz-variant-picker axis-id="colour" label="Colour" kind="colour" required options="hostColourOptions"></bz-variant-picker>
<bz-stock-status context="detail" mode="hostStockMode" count="hostExactCount"
  checked-at="hostCheckedAt" server-now="hostServerNow"></bz-stock-status>
<bz-quantity-stepper size="detail" min="1" max="hostExactCount" max-reason="stock"></bz-quantity-stepper>
<!-- host buy actions at 768px and wider; total = unitPoisha * quantity + deliveryPoisha -->
<bz-seller-card entity-id="hostSellerId"></bz-seller-card>
<bz-review-card entity-id="hostReviewId"></bz-review-card>
<bz-qa-item entity-id="hostQuestionId" question="hostQuestion"></bz-qa-item>
<bz-sticky-buy-bar mode="contained" price-basis="exact" price-poisha="hostUnitPoisha"
  stock-state="hostStockState" show-add-to-cart></bz-sticky-buy-bar>

<script type="module">
// Host wiring sketch - handlers are yours to implement; the contract is the wiring table above.
demoRoot.addEventListener('bz-media-change', hostLogMediaSelection);
demoRoot.addEventListener('bz-media-open', hostOpenMediaViewer);
demoRoot.addEventListener('bz-variant-change', hostResolveCombination); // echo value, patch price/stock/total
demoRoot.addEventListener('bz-quantity-change', hostRecomputeTotal);     // integer poisha only
demoRoot.addEventListener('bz-cart-add', hostAddToCart);
demoRoot.addEventListener('bz-checkout-continue', hostCheckout);
demoRoot.addEventListener('bz-restock-subscribe', hostNotify);
demoRoot.addEventListener('bz-buy-invalid', hostNameBlocker);
</script>`;
}

function staticSections(scenario) {
  const tree = [
    'product detail (host page)',
    '  bz-breadcrumb-trail',
    '  bz-image-gallery (host illustration media, disclosed, never a photo)',
    '  title block (host)',
    '  bz-rating-stars (detail display)',
    '  bz-price-tag (detail)',
    '  bz-variant-picker x one per axis (host owns the matrix)',
    '  bz-stock-status (detail, selected combination)',
    '  delivery promise strip (host, structured facts)',
    '  buy box (host): bz-quantity-stepper, exact total, buy actions',
    '  bz-seller-card',
    '  specifications (host)',
    '  review histogram (host, exact counts) + bz-review-card list',
    '  bz-qa-item list',
    '  bz-sticky-buy-bar (contained, below 768px stage width)',
  ].join('\n');
  return `
  <section class="pp-sec" data-section="composition" id="section-composition" aria-labelledby="pp-comp-h">
    <h2 id="pp-comp-h" tabindex="-1">Composition</h2>
    <div class="pp-tree" role="img" aria-label="Composition tree in DOM order">${esc(tree)}</div>
    <h3>Components</h3>
    <div class="pp-tablewrap"><table><thead><tr><th>Component</th><th>Role in this pattern</th></tr></thead>
    <tbody>${COMPONENTS.map(([slug, tag, role]) =>
      `<tr><td><a href="#/components/${slug}"><code>${tag}</code></a></td><td>${esc(role)}</td></tr>`).join('')}
    </tbody></table></div>
    <h3>Host-owned pieces</h3>
    <p>Variant resolution and its price and stock consequences, the combination matrix behind the pickers,
      delivery promise facts, description and specification content, the exact total, and every simulated
      buy, cart and notify response. The sticky bar contract carries one unit; quantity and totals live in
      the buy box, and only one primary action shows at any stage width.</p>
    <h3>Wiring</h3>
    <div class="pp-tablewrap"><table><thead><tr><th>Event</th><th>Host response</th></tr></thead>
    <tbody>${WIRING.map(([n, r]) => `<tr><td><code>${esc(n)}</code></td><td>${esc(r)}</td></tr>`).join('')}</tbody></table></div>
  </section>
  <section class="pp-sec" data-section="scenarios" id="section-scenarios" aria-labelledby="pp-scen-h">
    <h2 id="pp-scen-h" tabindex="-1">Scenarios</h2>
    <div class="pp-tablewrap"><table><thead><tr><th>Scenario</th><th>What it proves</th></tr></thead>
    <tbody>${SCENARIOS.map((s) =>
      `<tr><td><a href="#/patterns/product-detail?scenario=${s.id}&section=demo" data-scenario-link="${s.id}">${esc(s.label)}</a></td><td>${esc(s.proves)}</td></tr>`).join('')}</tbody></table></div>
    <p>States beyond these belong to component detail pages: every price basis on
      <a href="#/components/price-tag">price-tag</a>, every stock mode on
      <a href="#/components/stock-status">stock-status</a>, and the full rating summary on
      <a href="#/components/rating-stars">rating-stars</a>.</p>
  </section>
  <section class="pp-sec" data-section="guidance" id="section-guidance" aria-labelledby="pp-guide-h">
    <h2 id="pp-guide-h" tabindex="-1">Guidance</h2>
    <div class="pp-pairs">
      <div class="pp-pair do"><h3>${icon('check-disc')} Do</h3>
        <p>Keep disclosure chips above every host overlay in the gallery area, and name the art key and any fallback.</p></div>
      <div class="pp-pair dont"><h3>${icon('error-cross')} Don't</h3>
        <p>Put sale or campaign chips inside the gallery frame, or present illustration art as a product photo.
        <span class="pp-muted">Misuse example, described rather than mounted.</span></p></div>
      <div class="pp-pair do"><h3>${icon('check-disc')} Do</h3>
        <p>Move buy actions into the sticky bar below 768px and keep the buy-box primary at wider widths.</p></div>
      <div class="pp-pair dont"><h3>${icon('error-cross')} Don't</h3>
        <p>Show both bar and buy-box primaries at one width, or invent a default variant so the bar looks buyable.</p></div>
    </div>
    <h3>Honesty notes</h3>
    <p>${icon('shield-check')} Percent is refused unless the reference kind is lowest-30-day; the amount always leads.</p>
    <p>${icon('shield-check')} Stock scarcity is an exact count at or below a disclosed threshold, or silence; counts are never pooled across combinations.</p>
    <p>${icon('shield-check')} Missing price, excluded-rating counts and seller record fields render as absent, never as zero.</p>
    <p>${icon('shield-check')} Reviews and questions are never borrowed from another product to fill the page.</p>
  </section>
  <section class="pp-sec" data-section="code" id="section-code" aria-labelledby="pp-code-h">
    <h2 id="pp-code-h" tabindex="-1">Code</h2>
    <p>One file per component. No build step, no dependencies. Adjust paths to where you place the files.
      Demo values are fictional. The skeleton describes the <strong>${esc(scenario.label)}</strong> scenario;
      it is not a runnable store.</p>
    <div class="pp-toolbar"><span class="pp-small"><code>pattern-product / ${esc(scenario.id)}</code></span>
      <button type="button" class="pp-tool" data-copy>${icon('copy', 16)} Copy</button></div>
    <pre class="pp-code" data-code tabindex="0">${esc(snippet(scenario))}</pre>
  </section>
  <section class="pp-sec" data-section="accessibility" id="section-accessibility" aria-labelledby="pp-a11y-h">
    <h2 id="pp-a11y-h" tabindex="-1">Accessibility</h2>
    <ul>
      <li>One page heading; demo-internal headings sit below the stage region label and never enter the page outline above it.</li>
      <li>Scenario and stage controls are toggle buttons with pressed state plus a check mark, never colour alone; each is its own tab stop.</li>
      <li>Blocked buy actions stay focusable with the reason in words beside them; activation announces the blocker.</li>
      <li>The stage is a labelled region, its scroll viewport is focusable and labelled, and the sticky bar is contained inside the stage.</li>
      <li>Selected variants carry ring, weight and check; out-of-stock and not-made carry words, never colour alone.</li>
      <li>Money and counts use tabular numerals; the exact poisha arithmetic is readable as text, not only as a formatted total.</li>
    </ul>
  </section>
  <nav class="pp-prevnext" aria-label="Pattern journey">
    <a href="#/patterns/results-page">${icon('chevron-left')}<span class="pp-eyebrow">Previous pattern</span>Results page</a>
    <a href="#/patterns/cart"><span class="pp-eyebrow">Next pattern</span>Cart ${icon('chevron-right')}</a>
  </nav>`;
}

function wireStatic(root, getScenario, announce) {
  const btn = root.querySelector('[data-copy]');
  const code = root.querySelector('[data-code]');
  btn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(snippet(getScenario()));
      btn.innerHTML = `${icon('check', 16)} Copied`;
      announce('Code copied.');
      setTimeout(() => { btn.innerHTML = `${icon('copy', 16)} Copy`; }, 2000);
    } catch {
      const range = document.createRange();
      if (code) { range.selectNodeContents(code); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); }
      btn.textContent = 'Copy failed - code selected';
      announce('Copy failed. The code block is selected.');
    }
  });
}
