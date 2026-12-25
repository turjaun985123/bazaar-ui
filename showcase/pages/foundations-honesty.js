/* BazaarUI showcase — Foundations: Honesty (applier seat 52).
   Assembled, not newly specified (audit-scope-ratification 6.1): sources
   are audit-honesty-copy, the demo-data disclosure charter
   (showcase-demo-data), the claim register (system-docs-readme), privacy
   classes (system-privacy) and the proposed-component presentation rules,
   cited in the page. This page lists what the library does not claim;
   banned phrases appear only as labelled banned examples. Counts are
   computed live from the route manifest, never typed. Zero emoji, custom
   inline SVG only, no external resources. Runtime unverified. */

const ICONS = {
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  'error-cross': '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  tag: '<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
  eye: '<path d="M3.5 12c2.5-4.5 5.5-6.5 8.5-6.5s6 2 8.5 6.5c-2.5 4.5-5.5 6.5-8.5 6.5s-6-2-8.5-6.5Z"/><circle cx="12" cy="12" r="2.8"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
};
const icon = (k, s = 18) =>
  `<svg class="fhon-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const CSS = `
.fhon{container-type:inline-size;container-name:bz-panel;color:var(--bz-text);font:400 1rem/1.55 var(--bz-font,system-ui,sans-serif)}
.fhon *{box-sizing:border-box}.fhon h1{font-size:2rem;line-height:1.15;margin:0 0 var(--bz-space-4)}
.fhon h2{font-size:1.375rem;margin:var(--bz-space-10) 0 var(--bz-space-5)}.fhon h3{font-size:1.0625rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}
.fhon p{max-width:72ch}.fhon .fhon-muted{color:var(--bz-text-muted)}
.fhon code,.fhon .fhon-mono{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875rem;overflow-wrap:anywhere}
.fhon-ic{flex:none;vertical-align:-3px}
.fhon-first{border:2px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface-muted);
 border-radius:12px;padding:var(--bz-space-6) var(--bz-space-7);margin:var(--bz-space-6) 0}
.fhon-first .fhon-big{font-size:1.375rem;font-weight:750;line-height:1.3;margin:0 0 var(--bz-space-4)}
.fhon-banner{border:1.5px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;
 padding:var(--bz-space-5) var(--bz-space-6);margin:var(--bz-space-4) 0;display:flex;gap:calc(var(--bz-space-6) * 0.6);align-items:start;background:var(--bz-surface)}
.fhon-nav{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0}
.fhon button{min-height:44px;min-width:44px;padding:calc(var(--bz-space-6) * 0.45) calc(var(--bz-space-6) * 0.8);border-radius:8px;cursor:pointer;
 border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text);
 font:600 .9375rem/1.3 var(--bz-font,system-ui,sans-serif);display:inline-flex;align-items:center;gap:calc(var(--bz-space-6) * 0.4)}
.fhon button[aria-pressed=true]{background:var(--bz-primary-soft,var(--bz-surface-muted));
 border-color:var(--bz-primary-text,var(--bz-primary));font-weight:700}
.fhon :focus-visible{outline:2px solid var(--bz-focus-inner,var(--bz-surface));outline-offset:1px;
 box-shadow:0 0 0 4px var(--bz-focus-ring,var(--bz-primary))}
.fhon-seg{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;margin:var(--bz-space-4) 0}
.fhon-seg .fhon-seg-label{font-weight:700;margin-inline-end:var(--bz-space-2)}
.fhon-tablewrap{overflow-x:auto;border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;margin:var(--bz-space-5) 0}
.fhon table{border-collapse:collapse;width:100%;min-width:560px;background:var(--bz-surface)}
.fhon caption{text-align:start;padding:var(--bz-space-5) var(--bz-space-6);font-weight:700}
.fhon th,.fhon td{padding:calc(var(--bz-space-6) * 0.65) var(--bz-space-6);border-block-start:1px solid var(--bz-border);text-align:start;vertical-align:top}
.fhon thead th{border-block-start:0;background:var(--bz-surface-muted)}
.fhon-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--bz-space-6);margin:var(--bz-space-5) 0}
.fhon-card{border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);background:var(--bz-surface)}
.fhon-card h3{margin-block-start:0}
.fhon-chip{display:inline-flex;align-items:center;gap:calc(var(--bz-space-6) * 0.3);border:1px solid var(--bz-border-strong,var(--bz-border));
 border-radius:999px;padding:calc(var(--bz-space-6) * 0.1) calc(var(--bz-space-6) * 0.6);min-height:20px;font-size:.8125rem;font-weight:600;
 background:var(--bz-surface-muted);color:var(--bz-text);vertical-align:middle}
.fhon-stage{border:1px dashed var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);margin:var(--bz-space-5) 0;background:var(--bz-surface)}
.fhon-stage-head{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;justify-content:space-between;margin-block-end:var(--bz-space-5)}
.fhon-demo-label{font-weight:700}
.fhon-specimen{border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);background:var(--bz-surface)}
.fhon-sponsored-label{display:inline-flex;border:1px solid var(--bz-border-strong,var(--bz-border));
 background:var(--bz-surface-muted);color:var(--bz-text);border-radius:999px;padding:calc(var(--bz-space-6) * 0.15) calc(var(--bz-space-6) * 0.65);
 font-size:.8125rem;font-weight:700;margin-block-end:var(--bz-space-4)}
.fhon-suppressed{border:1.5px dashed var(--bz-border-strong,var(--bz-border));border-radius:12px;
 padding:var(--bz-space-6);color:var(--bz-text-muted)}
.fhon-checks{display:grid;gap:calc(var(--bz-space-6) * 0.4);margin:var(--bz-space-5) 0}
.fhon-checks label{display:flex;gap:calc(var(--bz-space-6) * 0.6);align-items:center;min-height:44px;font-weight:600;cursor:pointer}
.fhon-checks input{inline-size:1.25rem;block-size:1.25rem;flex:none}
.fhon-src{font-size:.875rem;color:var(--bz-text-muted)}
.fhon ul{max-width:72ch}
.fhon-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@container bz-panel (max-width:559.98px){.fhon table{min-width:480px}}
@media (prefers-reduced-motion:reduce){.fhon *{transition:none!important;animation:none!important}}
@media (forced-colors:active){
 .fhon{background:Canvas;color:CanvasText}
 .fhon button{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
 .fhon button[aria-pressed=true]{background:Highlight;color:HighlightText}
 .fhon :focus-visible{outline:2px solid Highlight;box-shadow:none}
 .fhon table,.fhon thead th,.fhon-card,.fhon-stage,.fhon-first,.fhon-banner,.fhon-chip,
 .fhon-specimen,.fhon-sponsored-label{background:Canvas;color:CanvasText;border-color:CanvasText}
 .fhon a{color:LinkText}}`;

/* Banned-vocabulary union, representative exact entries per source list
   (audit-honesty-copy 1.1). These strings are banned examples: they are
   listed so they can be recognised, and they never render as claims. */
const BANNED = [
  ['Trust and footer claims', 'secure payments; easy returns; 100% safe; 100% genuine; trusted by millions; fast delivery; fair prices; guaranteed delivery; best prices; risk-free; hassle-free; trusted seller; genuine guaranteed; secure checkout; 100% authentic; authenticity guaranteed; COD everywhere'],
  ['Urgency and scarcity', 'hurry; selling fast; almost gone; limited stock without an exact count in the same sentence; only a few left; high demand; people are viewing; last chance; do not miss out; limited time only without an absolute end'],
  ['Coupon, voucher, free delivery', 'almost there; unlock; you are losing; free money; guaranteed saving; only X away from FREE; unqualified free delivery; scratch card and spin wheel signup mechanics'],
  ['Consent and decline', 'confirmshaming constructions; decline labels outside the closed set (Not now / No thanks / Skip / Unsubscribe / Turn off); never miss out; we will not spam you; pre-checked consent; bundling a second purpose into one agreement'],
  ['Error and empty states', 'Something went wrong as a complete message; Invalid input naming no field or rule; bare Payment failed with no money state; invented clocks such as a refund or retry time without a structured clock'],
  ['Documentation and showcase', 'best, fastest, lightest or lightweight without a measured comparator; production-ready; battle-tested; enterprise-grade; world-class; popular, widely used, trusted by, industry standard; coming soon, planned for, will support, roadmap; conformance or certified as a claim about BazaarUI'],
  ['Privacy claims', 'anonymous for ID or guest data; fully private; bank-grade; military-grade; a named-law compliance claim for the library; secure as an unqualified component property; an invented privacy policy link'],
];
const REVIEW_FLAGGED = 'guaranteed, free, best, trusted, secure, safe, fast, exclusive, limited, genuine, authentic, verified, protection, premium, official';

const NOT_CLAIMED = [
  'Bangla support: reviewed Bangla strings are zero until speaker review is recorded; draft Bangla never renders as final.',
  'An RTL locale: right-to-left is a labelled test mode; there is no Arabic or Urdu catalog.',
  'Accessibility conformance: practices and known limits are stated, never a conformance level.',
  'Social proof: no download, star, fork or contributor counts, no testimonials, no user logos, no usage claims.',
  'Browser support as a promise: support is stated as CI evidence about exercised engines and viewports.',
  'A second currency, a third language, a Bangla or Hijri calendar, or locale detection from the visitor.',
  'Legal or privacy compliance for a deployment: patterns support a careful implementation; they do not certify one.',
  'That a host claim is true: the library gates the shape of a claim and renders its basis; the host owns its facts.',
];

export async function mount(root, ctx = {}) {
  const host = root?.nodeType ? root : ctx.root;
  if (!host) return undefined;
  const ac = new AbortController();
  const state = { sponsorName: true, claim: { guarantor: true, scope: true, limit: true, remedy: true, expiry: true } };
  const announce = (msg) => { if (typeof ctx.announce === 'function') ctx.announce(msg); };

  function sponsoredDemo() {
    if (!state.sponsorName) {
      return `<div class="fhon-suppressed">${icon('error-cross')} Nothing renders here. A sponsored
        placement without a sponsor name is suppressed whole — the label is never
        reduced to an icon and the claim never appears unlabelled.</div>`;
    }
    return `<div class="fhon-specimen">
      <span class="fhon-sponsored-label">${icon('tag', 14)} Sponsored · Demo Sponsor (fictional)</span>
      <h3>Demo placement heading</h3>
      <p>The label and sponsor name come before the heading in reading order, and in
        the accessible name before the product name. Sponsored placements are slim,
        never a hero scene, always dismissible, and last in arbitration.</p></div>`;
  }

  function claimDemo() {
    const missing = Object.entries(state.claim).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) {
      return `<div class="fhon-suppressed">${icon('error-cross')} Nothing renders. Missing:
        ${esc(missing.join(', '))}. A trust claim without its full basis is
        unrepresentable, not merely discouraged.</div>`;
    }
    return `<div class="fhon-specimen">${icon('shield-check')}
      <strong>Demo Bazaar (fictional)</strong> covers orders placed in this demo,
      up to 5,000 taka per demo order. Remedy: refund of the amount paid for
      the affected demo order. Valid until 31 December 2027.
      <span class="fhon-chip">Fictional demo data</span>
      <p class="fhon-muted">Guarantor, scope, limit, remedy and expiry render in the
        same block, in full text colour, never truncated and never behind a tooltip.</p></div>`;
  }

  host.innerHTML = `<style>${CSS}</style>
  <div class="fhon" lang="en">
    <p class="fhon-muted">Foundations</p>
    <h1 tabindex="-1">Honesty</h1>

    <div class="fhon-first" data-section="not-claimed" id="section-not-claimed">
      <p class="fhon-big">${icon('eye', 22)} What this library does not claim.</p>
      <ul>${NOT_CLAIMED.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      <p class="fhon-src">Sources: audit-scope-ratification 6.1; system-docs-readme 0, 2;
        system-numerals-locale 1; system-privacy 12. Absence of a claim is stated
        because absence alone is not legible.</p>
    </div>

    <nav class="fhon-nav" aria-label="On this page">
      ${[['not-claimed', 'Not claimed'], ['claim-gating', 'Claim gating'],
         ['banned', 'Banned vocabulary'], ['structural', 'Structural gates'],
         ['sponsored', 'Sponsored'], ['demo-data', 'Demo data'],
         ['defaults', 'No fabricated defaults'], ['privacy', 'Privacy classes'],
         ['proposed', 'Proposed components'], ['sources', 'Sources']]
        .map(([id, label]) => `<button type="button" data-goto="section-${id}">${esc(label)}</button>`).join('')}
    </nav>

    <section data-section="claim-gating" id="section-claim-gating" aria-labelledby="fhon-gating-h">
      <h2 id="fhon-gating-h">Claim gating: generated, CI-proven, or cut</h2>
      <p>Every factual claim in the documentation and showcase is one of three
        things: generated from a named machine-readable source, gated on a named CI
        check that runs on the same commit, or removed. There is no fourth
        category. Softening a claim does not rescue it; intent belongs in the
        program record, labelled as such. A claim not in the register does not
        ship, and if a check is removed the sentence it gated is removed in the
        same change.</p>
      <div class="fhon-grid">
        <div class="fhon-card"><h3>Generated</h3><p>Component counts, token and icon
          counts, coverage counts, byte sizes and version numbers are emitted from
          manifests, never typed by hand. If generation is unavailable, the count
          is omitted, never typed as a placeholder.</p></div>
        <div class="fhon-card"><h3>CI-proven</h3><p>Properties such as zero imports
          per component file or a discount percent deriving only from a labelled
          lowest-price-in-prior-30-days reference are asserted by named checks.
          Browser support is stated as that evidence, not as a promise about
          untested engines.</p></div>
        <div class="fhon-card"><h3>Cut</h3><p>Social proof, external badge images,
          screenshots that go stale, pricing, support promises and roadmap verbs
          are cut. Planned work appears only as manifest status
          <code>proposed</code>, with no file, no snippet and no date.</p></div>
      </div>
      <p>A percent appears only where its underlying counts appear beside it; a bare
        percent is a claim with its denominator hidden. The same rule runs through
        components: a discount percent needs its reference figure and label, a
        coupon percent its cap and realised amount, a seller metric its denominator
        and window.</p>
      <p role="status" data-live-counts>Counting routes and components from the route
        manifest…</p>
      <p class="fhon-src">Source: system-docs-readme 0, 2.1–2.3 (claim register
        DOC-C01 onward). Honest limit from the audit: the register itself has no
        validator rule yet, so register discipline is a review obligation, not a
        mechanical proof (audit-honesty-copy 2.11).</p>
    </section>

    <section data-section="banned" id="section-banned" aria-labelledby="fhon-banned-h">
      <h2 id="fhon-banned-h">Banned vocabulary</h2>
      <p>The phrases below are banned examples, listed so they can be recognised.
        They never render as claims. Matching is normalised — case-folded,
        whitespace-collapsed, punctuation-stripped, hyphen and space folded,
        percent sign and word folded together, Bengali digits folded for numeric
        absolutes — so respelling a banned phrase does not evade the scan. Bangla
        equivalents are drafted and unreviewed; every Bangla verdict is provisional
        until speaker review, and the unreviewed count blocks any Bangla-support
        claim.</p>
      <div class="fhon-tablewrap"><table>
        <caption>Banned-vocabulary union by source list (audit-honesty-copy 1.1)</caption>
        <thead><tr><th scope="col">Source list</th><th scope="col">Banned examples — never rendered as claims</th></tr></thead>
        <tbody>${BANNED.map(([list, examples]) => `<tr><th scope="row">${esc(list)}</th>
          <td>${esc(examples)}</td></tr>`).join('')}</tbody></table></div>
      <p>Standalone claim words are review-flagged and need an allowlist entry with
        context and reason: ${esc(REVIEW_FLAGGED)}. Constructions are banned as
        shapes, not only as phrases: a numeric absolute beside a quality word, a
        superlative beside seller, shop, price or delivery, a scarcity count
        without structured stock fields, countdown copy in a component with no
        real-deadline field, and free as a price claim without a structured reason
        in the same record.</p>
      <div class="fhon-banner">${icon('warning-triangle')}<p><strong>Enforcement limit, stated
        plainly.</strong> The audit found the validator union narrower than the
        union of lists component specs claim are validator-enforced, and runtime
        host free text is scanned on some surfaces but not all. Until those gaps
        close, copy-rule verdicts are fixture obligations, not tone suggestions —
        and this page does not claim enforcement the audit did not find
        (audit-honesty-copy 0, 1.2, 4).</p></div>
    </section>

    <section data-section="structural" id="section-structural" aria-labelledby="fhon-structural-h">
      <h2 id="fhon-structural-h">Structural gates, not tone guidance</h2>
      <p>Where a schema can decide, the misleading rendering is unrepresentable or
        renders a qualified form. A host cannot produce it through the component
        API even with hostile data, except by lying inside a field the component
        must trust — and that limit is named, not hidden.</p>
      <div class="fhon-grid">
        <div class="fhon-card"><h3>Money</h3><p>Integer poisha end to end. Discount
          percent is floored in exact integer arithmetic and derives only from a
          labelled lowest-30d reference. Pending rows are named, an incomplete
          total is never labelled Total, and free renders only with its reason.</p></div>
        <div class="fhon-card"><h3>Stock, ratings, deadlines</h3><p>Stock is exact
          with freshness, or explicitly unknown. Ratings carry denominators and
          derive from their distribution. A countdown needs a real offset-bearing
          end, shows the absolute end beside the remaining time, and never
          restarts.</p></div>
        <div class="fhon-card"><h3>Consent</h3><p>Unchecked by construction: no API
          field can pre-check a consent box, bundle purposes or imply one channel
          from another. Decline labels come from a closed set, withdrawal sits in
          the same card, and no survey or shaming confirm stands in the way.</p></div>
        <div class="fhon-card"><h3>Trust claims</h3><p>Guarantor, scope, limit,
          remedy and expiry in the same block, or nothing renders. Disclosure
          adjacency is geometry: same block, full text colour, never a tooltip,
          never a truncated limit.</p></div>
      </div>
      <div class="fhon-stage">
        <div class="fhon-stage-head"><span class="fhon-demo-label">Trust-claim gate demo</span>
          <span class="fhon-chip">Fictional demo data</span></div>
        <p>Remove any part of the basis and watch the claim become unrepresentable.</p>
        <div class="fhon-checks">
          ${Object.keys(state.claim).map((key) => `<label>
            <input type="checkbox" data-claim="${key}" checked> ${esc(key[0].toUpperCase() + key.slice(1))} supplied</label>`).join('')}
        </div>
        <div data-region="claim">${claimDemo()}</div>
      </div>
    </section>

    <section data-section="sponsored" id="section-sponsored" aria-labelledby="fhon-sponsored-h">
      <h2 id="fhon-sponsored-h">Sponsored is labelled before the claim, or absent</h2>
      <p>A sponsored placement requires a sponsor name and a label before the
        heading in reading order, as the catalog word plus the sponsor name. The
        label is never slotted away and never reduced to an icon. Sponsored appears
        on browse surfaces only, is suppressed in cart and checkout, sits last in
        arbitration, and never gets a hero scene. In results it appears only inside
        relevance order or a labelled curated rail; choosing an explicit sort
        removes it, a toolbar line discloses how many sponsored results are
        included, and sponsored or unrelated products never fill a zero-results
        state disguised as matches. Personalised claims carry their reason the
        same way, before the claim.</p>
      <div class="fhon-seg" role="group" aria-label="Sponsor name">
        <span class="fhon-seg-label">Sponsor name</span>
        <button type="button" data-sponsor="yes" aria-pressed="true">Supplied</button>
        <button type="button" data-sponsor="no" aria-pressed="false">Missing</button>
      </div>
      <div class="fhon-stage">
        <div class="fhon-stage-head"><span class="fhon-demo-label">Sponsored labelling demo</span>
          <span class="fhon-chip">Fictional demo data</span></div>
        <div data-region="sponsored">${sponsoredDemo()}</div>
      </div>
      <p class="fhon-src">Sources: component-promo-banner 7.1; pattern-results-page 8;
        audit-honesty-copy 2.1, 3.</p>
    </section>

    <section data-section="demo-data" id="section-demo-data" aria-labelledby="fhon-demo-h">
      <h2 id="fhon-demo-h">Demo data is fictional, and visibly so</h2>
      <p>Every showcase surface draws from one fictional world, Demo Bazaar, at one
        stated demo instant. No surface invents its own product, price, seller,
        rating, deadline or order. Plausibility is the point of the catalogue, and
        plausibility is exactly why disclosure sits adjacent to the data, never
        only in a footer.</p>
      <div class="fhon-tablewrap"><table>
        <caption>The three disclosure forms (showcase-demo-data 8.1)</caption>
        <thead><tr><th scope="col">Form</th><th scope="col">Text and placement</th></tr></thead>
        <tbody>
          <tr><th scope="row">Full</th><td>“Demo data is fictional. Products, prices,
            and sellers are invented for demonstration; the components and their
            arithmetic are real.” Home demo strip, pattern pages, composed
            storefront demos.</td></tr>
          <tr><th scope="row">Short</th><td>“Fictional demo data” or “Live component.
            Demo data is fictional.” Detail playground and states captions, index
            previews, demo toolbars — and foundations specimens that show a price,
            rating or seller value, like the demos on this page.</td></tr>
          <tr><th scope="row">Inline marker</th><td><code>(Demo)</code> in seller names,
            <code>DEMO-</code> order identifiers, Demo voucher codes, an Illustration
            chip on art — inside the data itself, so cropped screenshots still
            disclose.</td></tr>
        </tbody></table></div>
      <p>Disclosure renders in full text colour at body-small or larger, never muted,
        never dismissible, never behind hover or a tooltip. A disclosure separated
        from its data by a scroll, a tab or another section does not count.
        Simulated flows are labelled with their fixed timing before they run, and
        no demo deadline expires under the visitor. Arithmetic is exact and
        checkable: a demo number a visitor cannot verify from the visible numbers
        is a defect. Nothing in the dataset is dialable, mailable or payable, and
        no real brand, marketplace, courier, bank or mobile-banking name appears.</p>
      <div class="fhon-banner">${icon('warning-triangle')}<p><strong>Known limit.</strong>
        Copied code snippets carry dataset values under a caption, but the copied
        code itself carries no injected comment, so pasted demo values can travel
        without their disclosure. A crop that removes disclosure is a defect, not a
        crop choice — and the limit is stated here rather than smoothed over
        (audit-honesty-copy 2.12).</p></div>
    </section>

    <section data-section="defaults" id="section-defaults" aria-labelledby="fhon-defaults-h">
      <h2 id="fhon-defaults-h">No fabricated defaults</h2>
      <p>Prices, counts, deadlines, ratings, stock, seller metrics and consent
        sender, purpose and frequency are host-supplied or absent. Absence never
        defaults to the generous reading: an absent count is unknown, not zero; a
        pending charge is pending, never Free and never zero; an incomplete total
        is never labelled Total. Values are derived, not asserted — rating average
        from its distribution, percent from its reference, low stock from an exact
        count, completeness from ledger rows. Explicit none-states are required,
        not zero-filled.</p>
      <p>This single law prevents more dishonest copy than the banned list
        (audit-honesty-copy 7).</p>
    </section>

    <section data-section="privacy" id="section-privacy" aria-labelledby="fhon-privacy-h">
      <h2 id="fhon-privacy-h">Privacy classes and honest limits</h2>
      <p>Components collect nothing and phone home never: zero network requests of
        their own, zero cookies, zero storage, zero fingerprinting signals, no
        analytics, beacon, error report or version check. The host owns data; the
        component renders host-fed data and emits intent events back to the same
        page.</p>
      <div class="fhon-tablewrap"><table>
        <caption>Four data classes (system-privacy 2.1)</caption>
        <thead><tr><th scope="col">Class</th><th scope="col">Rule</th></tr></thead>
        <tbody>
          <tr><th scope="row">A — never-collect</th><td>Analytics, beacons,
            fingerprinting signals, cookies, cross-site identifiers, precise
            location, locale or timezone sniffing. Never read, derived, stored or
            sent, at any setting.</td></tr>
          <tr><th scope="row">B — non-personal preference</th><td>Display choices such
            as theme, language, numerals, direction and motion. The showcase stores
            exactly five preference keys, written only when a toggle changes:
            <code>bazaar-ui-theme</code>, <code>bazaar-ui-lang</code>,
            <code>bazaar-ui-numerals</code>, <code>bazaar-ui-dir</code>,
            <code>bazaar-ui-motion</code>. No identifier, no timestamp, no visit
            count.</td></tr>
          <tr><th scope="row">C — host-owned commerce data</th><td>Products, prices,
            stock, cart and order state, review text. Rendered and emitted as
            intents; never fetched, stored, enriched or forwarded by the
            library.</td></tr>
          <tr><th scope="row">D — sensitive transient</th><td>One-time codes, phone
            numbers, email and address detail, search queries, typed coupon codes,
            payment references. Memory-only, never an attribute, never reflected,
            persisted, logged or put in a URL, toast, title or fixture; emitted
            once at declared intent through a never-log event.</td></tr>
        </tbody></table></div>
      <p>Honest limits are printed, not implied: shadow DOM is not a privacy
        boundary, the host page sees everything, masking is presentation rather
        than security, and pseudonymous or guest data is not anonymous. What a
        deployment stores, logs or sends after an intent event leaves the
        component is the host's to govern (system-privacy 12).</p>
    </section>

    <section data-section="proposed" id="section-proposed" aria-labelledby="fhon-proposed-h">
      <h2 id="fhon-proposed-h">Proposed components are not dressed as shipped</h2>
      <p>Status is derived from the manifest plus the files on disk, never typed
        into markup. Proposed components never show a live preview, because there
        is nothing truthful to mount; they carry no import snippet, no route and no
        date, and they are never included in a shipped count. Nothing is hidden
        because it is unfinished, and nothing unfinished is dressed as shipped.
        The compare pattern is withheld whole while its components are deferred:
        it appears in no card, sidebar entry or search result labelled available,
        rather than publishing on substituted lookalikes.</p>
      <p role="status" data-live-proposed>Counting proposed components from the route
        manifest…</p>
      <p class="fhon-src">Sources: showcase-components-index D1–D6;
        audit-scope-ratification 6.2; system-docs-readme 0.</p>
    </section>

    <section data-section="sources" id="section-sources" aria-labelledby="fhon-sources-h">
      <h2 id="fhon-sources-h">Sources</h2>
      <p>This page is assembled from existing specifications; it authors no new
        claim (audit-scope-ratification 6.1). If assembly could not fill a section
        without inventing content, the page would ship shorter, never padded.</p>
      <ul>
        <li><code>docs/redesign/design/audit-scope-ratification.md</code> 6.1, 6.2 —
          build assembled; compare pattern withheld.</li>
        <li><code>docs/redesign/design/audit-honesty-copy.md</code> 0–3, 6, 7 —
          banned-vocabulary union, pattern audit, dark patterns, what is already
          strong.</li>
        <li><code>docs/redesign/design/showcase-demo-data.md</code> 0, 8, 10 —
          fictional world, disclosure forms and placement, banned demo content.</li>
        <li><code>docs/redesign/design/system-docs-readme.md</code> 0, 2, 8 — claim
          gate, claim register, documentation banned vocabulary.</li>
        <li><code>docs/redesign/design/system-privacy.md</code> 1, 2, 12 — data
          classes, exact wording, honest limits.</li>
        <li><code>docs/redesign/design/component-promo-banner.md</code> 7.1 and
          <code>pattern-results-page.md</code> 8 — sponsored labelling.</li>
        <li><code>docs/redesign/apply-rulings.md</code> R-05 — showcase module
          ownership.</li>
      </ul>
      <p><button type="button" data-nav="/foundations/localisation">Read the localisation page ${icon('arrow-right', 16)}</button></p>
    </section>
    <p class="fhon-live" aria-live="polite" data-live></p>
  </div>`;

  const q = (sel) => host.querySelector(sel);

  /* Generated counts from the route manifest (claim gate: generated or
     absent). If the manifest cannot load, the counts are omitted and the
     omission is stated; no typed fallback numbers exist in this module. */
  (async () => {
    const countsEl = q('[data-live-counts]');
    const proposedEl = q('[data-live-proposed]');
    try {
      const res = await fetch(new URL('../routes.json', import.meta.url),
        { signal: ac.signal, headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const routes = Array.isArray(data.routes) ? data.routes : [];
      const detail = routes.filter((r) => r.routeId === 'component-detail').length;
      const foundations = routes.filter((r) => r.routeId === 'foundations-page').length;
      const proposed = Array.isArray(data.proposedComponents) ? data.proposedComponents.length : null;
      const withheld = Array.isArray(data.withheldPatterns) ? data.withheldPatterns.length : null;
      if (ac.signal.aborted) return;
      if (countsEl) countsEl.textContent =
        `Counted from the route manifest on this page: ${routes.length} concrete routes, `
        + `${detail} shipped component detail routes, ${foundations} foundations pages. `
        + 'These numbers are computed at render time; they are not typed into this page.';
      if (proposedEl) proposedEl.textContent = proposed === null
        ? 'Proposed counts are unavailable in this build and are omitted rather than typed.'
        : `Counted from the route manifest: ${proposed} proposed components with no route, `
          + `and ${withheld ?? 0} withheld pattern. Proposed work is listed as proposed, never counted as shipped.`;
    } catch {
      if (ac.signal.aborted) return;
      const msg = 'Counts are unavailable in this build and are omitted rather than typed as placeholders.';
      if (countsEl) countsEl.textContent = msg;
      if (proposedEl) proposedEl.textContent = msg;
    }
  })();

  function onClick(event) {
    const goto = event.target.closest('[data-goto]');
    if (goto) {
      host.querySelector(`#${goto.dataset.goto}`)?.scrollIntoView({ block: 'start' });
      return;
    }
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      if (typeof ctx.navigate === 'function') ctx.navigate(nav.dataset.nav);
      else location.hash = `#${nav.dataset.nav}`;
      return;
    }
    const sponsor = event.target.closest('[data-sponsor]');
    if (sponsor) {
      state.sponsorName = sponsor.dataset.sponsor === 'yes';
      for (const b of host.querySelectorAll('[data-sponsor]')) {
        b.setAttribute('aria-pressed', String(b === sponsor));
      }
      q('[data-region="sponsored"]').innerHTML = sponsoredDemo();
      announce(state.sponsorName
        ? 'Sponsored specimen with sponsor name supplied.'
        : 'Sponsor name missing. The placement renders nothing.');
    }
  }
  function onChange(event) {
    const box = event.target.closest('[data-claim]');
    if (!box) return;
    state.claim[box.dataset.claim] = box.checked;
    q('[data-region="claim"]').innerHTML = claimDemo();
    const missing = Object.entries(state.claim).filter(([, v]) => !v).map(([k]) => k);
    announce(missing.length
      ? `Trust claim suppressed. Missing: ${missing.join(', ')}.`
      : 'Trust claim basis complete. Claim renders with its basis.');
  }
  const sectionParam = new URLSearchParams(location.hash.split('?')[1] || '').get('section');
  if (sectionParam) {
    host.querySelector(`#section-${globalThis.CSS.escape(sectionParam)}`)
      ?.scrollIntoView({ block: 'start' });
  }
  host.addEventListener('click', onClick);
  host.addEventListener('change', onChange);
  return () => {
    ac.abort();
    host.removeEventListener('click', onClick);
    host.removeEventListener('change', onChange);
  };
}
export default mount;
