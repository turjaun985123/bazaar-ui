/* BazaarUI showcase — Foundations: Localisation (seat 52).
   Assembled, not newly specified (audit-scope-ratification 6.1): sources
   are system-bangla-strings-glossary, system-numerals-locale and
   showcase-global-toggles, cited in the page. First fact is the reviewed
   Bangla count: zero. No Bangla-support claim is made anywhere here;
   unreviewed Bangla never renders, so this page's copy is English and
   labelled as fallback where it simulates Bangla mode. Numeral vectors,
   class resolution, digit folding and coverage counts are computed live
   in this module; counts are never typed into copy. Zero emoji, custom
   inline SVG only, no external resources. Unverified. */

const ICONS = {
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  tag: '<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
};
const icon = (k, s = 18) =>
  `<svg class="floc-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* ---- numerals engine (system-numerals-locale 5-7, computed live) ---- */
const BENG = '০১২৩৪৫৬৭৮৯';
const toDigits = (text, system) => system === 'beng'
  ? String(text).replace(/[0-9]/g, (d) => BENG[Number(d)]) : String(text);
function groupLakh(intText) {
  const s = String(intText).replace(/^0+(?=\d)/, '');
  if (s.length <= 3) return s;
  const tail = s.slice(-3);
  let head = s.slice(0, -3);
  const parts = [];
  while (head.length > 2) { parts.unshift(head.slice(-2)); head = head.slice(0, -2); }
  if (head) parts.unshift(head);
  return `${parts.join(',')},${tail}`;
}
const western = (intText) => String(intText).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/* Money: integer poisha in, figure out; whole taka no decimals, else two. */
function moneyFigure(poisha, system, columnDecimals = false) {
  const p = BigInt(poisha);
  const taka = groupLakh(String(p / 100n));
  const rem = Number(p % 100n);
  const frac = rem !== 0 || columnDecimals ? `.${String(rem).padStart(2, '0')}` : '';
  return toDigits(taka + frac, system);
}
const takaSpan = (poisha, system) =>
  `<bdi class="floc-amount" dir="ltr"><span aria-hidden="true">\u09F3</span>${esc(moneyFigure(poisha, system))}</bdi>`;
/* Discount percent: floored in exact integer arithmetic, capped at 99. */
function discountPercent(referencePoisha, amountPoisha) {
  const ref = BigInt(referencePoisha); const amt = BigInt(amountPoisha);
  if (ref <= 0n || amt >= ref) return null;
  const pct = Number(((ref - amt) * 100n) / ref);
  return Math.min(99, pct);
}
/* Three surface classes (numerals 5.1). Class C never flips. */
function systemFor(cls, lang, numerals) {
  if (cls === 'C') return 'latn';
  if (numerals === 'latn' || numerals === 'beng') return numerals;
  if (cls === 'M') return 'latn';
  return lang === 'bn' ? 'beng' : 'latn'; /* class P follows language */
}
/* Input folding (numerals 7.2): Bengali, Arabic-Indic, Extended
   Arabic-Indic and fullwidth digits fold to ASCII in digit fields.
   Fullwidth range is U+FF10-U+FF19 (apply-rulings R-04). */
function foldDigits(text) {
  return String(text).replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (ch) => {
    const c = ch.codePointAt(0);
    const base = c >= 0xFF10 ? 0xFF10 : c >= 0x09E6 && c <= 0x09EF ? 0x09E6
      : c >= 0x06F0 ? 0x06F0 : 0x0660;
    return String(c - base);
  });
}

const CSS = `
.floc{container-type:inline-size;container-name:bz-panel;color:var(--bz-text);font:400 1rem/1.55 var(--bz-font,system-ui,sans-serif)}
.floc *{box-sizing:border-box}.floc h1{font-size:2rem;line-height:1.15;margin:0 0 var(--bz-space-4)}
.floc h2{font-size:1.375rem;margin:var(--bz-space-10) 0 var(--bz-space-5)}.floc h3{font-size:1.0625rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}
.floc p{max-width:72ch}.floc .floc-muted{color:var(--bz-text-muted)}
.floc code,.floc .floc-mono{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875rem;overflow-wrap:anywhere}
.floc-ic{flex:none;vertical-align:-3px}
.floc-first{border:2px solid var(--bz-warning-text,var(--bz-border-strong));background:var(--bz-warning-tint,var(--bz-surface-muted));
 border-radius:12px;padding:var(--bz-space-6) var(--bz-space-7);margin:var(--bz-space-6) 0}
.floc-first .floc-big{font-size:1.5rem;font-weight:750;line-height:1.25;margin:0}
.floc-banner{border:1.5px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;
 padding:var(--bz-space-5) var(--bz-space-6);margin:var(--bz-space-4) 0;display:flex;gap:calc(var(--bz-space-6) * 0.6);align-items:start;background:var(--bz-surface)}
.floc-nav{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0}
.floc button{min-height:44px;min-width:44px;padding:calc(var(--bz-space-6) * 0.45) calc(var(--bz-space-6) * 0.8);border-radius:8px;cursor:pointer;
 border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text);
 font:600 .9375rem/1.3 var(--bz-font,system-ui,sans-serif);display:inline-flex;align-items:center;gap:calc(var(--bz-space-6) * 0.4)}
.floc button[aria-pressed=true]{background:var(--bz-primary-soft,var(--bz-surface-muted));
 border-color:var(--bz-primary-text,var(--bz-primary));font-weight:700}
.floc :focus-visible{outline:2px solid var(--bz-focus-inner,var(--bz-surface));outline-offset:1px;
 box-shadow:0 0 0 4px var(--bz-focus-ring,var(--bz-primary))}
.floc-seg{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;margin:var(--bz-space-4) 0}
.floc-seg .floc-seg-label{font-weight:700;margin-inline-end:var(--bz-space-2)}
.floc-tablewrap{overflow-x:auto;border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;margin:var(--bz-space-5) 0}
.floc table{border-collapse:collapse;width:100%;min-width:560px;background:var(--bz-surface)}
.floc caption{text-align:start;padding:var(--bz-space-5) var(--bz-space-6);font-weight:700}
.floc th,.floc td{padding:calc(var(--bz-space-6) * 0.65) var(--bz-space-6);border-block-start:1px solid var(--bz-border);text-align:start;vertical-align:top}
.floc thead th{border-block-start:0;background:var(--bz-surface-muted)}
.floc .floc-num{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}
.floc-amount{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.floc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--bz-space-6);margin:var(--bz-space-5) 0}
.floc-card{border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);background:var(--bz-surface)}
.floc-card h3{margin-block-start:0}
.floc-chip{display:inline-flex;align-items:center;gap:calc(var(--bz-space-6) * 0.3);border:1px solid var(--bz-border-strong,var(--bz-border));
 border-radius:999px;padding:calc(var(--bz-space-6) * 0.1) calc(var(--bz-space-6) * 0.6);min-height:20px;font-size:.8125rem;font-weight:600;
 background:var(--bz-surface-muted);color:var(--bz-text-muted);vertical-align:middle}
.floc-stage{border:1px dashed var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6);margin:var(--bz-space-5) 0;background:var(--bz-surface)}
.floc-stage-head{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;justify-content:space-between;margin-block-end:var(--bz-space-5)}
.floc-demo-label{font-weight:700}
.floc input[type=text]{min-height:44px;font-size:1rem;padding:var(--bz-space-4) var(--bz-space-5);border-radius:8px;width:min(100%,22rem);
 border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text)}
.floc label{font-weight:600}
.floc-otp{display:inline-flex;gap:calc(var(--bz-space-6) * 0.35);direction:ltr}
.floc-otp span{border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:8px;min-width:2.2rem;
 min-height:2.75rem;display:grid;place-items:center;font-variant-numeric:tabular-nums;background:var(--bz-surface)}
.floc-strip{border:1.5px solid var(--bz-primary-text,var(--bz-border-strong));background:var(--bz-primary-soft,var(--bz-surface-muted));
 border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);display:flex;gap:calc(var(--bz-space-6) * 0.6);align-items:center;flex-wrap:wrap;margin-block-end:var(--bz-space-5)}
.floc-row{display:flex;flex-wrap:wrap;gap:var(--bz-space-5);align-items:center;justify-content:space-between;
 border-block-start:1px solid var(--bz-border);padding:calc(var(--bz-space-6) * 0.6) 0}
.floc-row:first-of-type{border-block-start:0}
.floc-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.floc-src{font-size:.875rem;color:var(--bz-text-muted)}
.floc ul{max-width:72ch}
@container bz-panel (max-width:559.98px){.floc table{min-width:480px}.floc-first .floc-big{font-size:1.25rem}}
@media (prefers-reduced-motion:reduce){.floc *{transition:none!important;animation:none!important}}
@media (forced-colors:active){
 .floc{background:Canvas;color:CanvasText}
 .floc button,.floc input[type=text]{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
 .floc button[aria-pressed=true]{background:Highlight;color:HighlightText}
 .floc :focus-visible{outline:2px solid Highlight;box-shadow:none}
 .floc table,.floc thead th,.floc-card,.floc-stage,.floc-first,.floc-banner,.floc-strip,.floc-chip{background:Canvas;color:CanvasText;border-color:CanvasText}
 .floc a{color:LinkText}}`;

/* Demo catalog for the fallback specimen: every entry is draft and
   unreviewed, exactly the state the audit records library-wide. The
   coverage line below is computed from this array, never typed. */
const DEMO_STRINGS = [
  { key: 'demo.heading', en: 'Your basket', bnReview: 'unreviewed' },
  { key: 'demo.checkout', en: 'Go to checkout', bnReview: 'unreviewed' },
  { key: 'demo.delivery', en: 'Delivery charge is shown before you pay.', bnReview: 'unreviewed' },
  { key: 'demo.empty', en: 'Nothing here yet.', bnReview: 'unreviewed' },
];
const LAKH_VECTORS = [999, 1000, 99999, 100000, 124999, 1234567, 10000000];
const MONEY_VECTORS = [75, 101, 125000, 125050, 12499950, 123456789, 1000000000];

export async function mount(root, ctx = {}) {
  const host = root?.nodeType ? root : ctx.root;
  if (!host) return undefined;
  const state = { simLang: 'bn', lang: 'bn', numerals: 'default', rtl: false };
  const ac = new AbortController();
  const announce = (msg) => { if (typeof ctx.announce === 'function') ctx.announce(msg); };

  const seg = (label, name, options, current) => `
    <div class="floc-seg" role="group" aria-label="${esc(label)}">
      <span class="floc-seg-label" id="floc-${name}-label">${esc(label)}</span>
      ${options.map(([v, text]) => `<button type="button" data-seg="${name}" data-value="${v}"
        aria-pressed="${current === v}">${esc(text)}</button>`).join('')}
    </div>`;

  function fallbackDemo() {
    const bn = state.simLang === 'bn';
    const reviewed = DEMO_STRINGS.filter((s) => s.bnReview === 'reviewed').length;
    const untranslated = DEMO_STRINGS.length - reviewed;
    const block = bn
      ? `<div lang="en"><span class="floc-chip">${icon('tag', 14)} English — not yet translated</span>
         <h3>${esc(DEMO_STRINGS[0].en)}</h3><p>${esc(DEMO_STRINGS[2].en)}</p>
         <p><button type="button">${esc(DEMO_STRINGS[1].en)}</button></p></div>`
      : `<div lang="en"><h3>${esc(DEMO_STRINGS[0].en)}</h3><p>${esc(DEMO_STRINGS[2].en)}</p>
         <p><button type="button">${esc(DEMO_STRINGS[1].en)}</button></p></div>`;
    return `
      <div class="floc-stage-head"><span class="floc-demo-label">Fallback labelling demo</span>
        <span class="floc-chip">Fictional demo data</span></div>
      <p class="floc-muted">Simulated page language:
        <code>lang="${bn ? 'bn' : 'en'}"</code>. The specimen block carries its own
        <code>lang</code> attribute, so assistive technology pronounces it as the
        language it is actually in.</p>
      <div lang="${bn ? 'bn' : 'en'}">${block}</div>
      <p role="status">${bn
        ? `${untranslated} of ${DEMO_STRINGS.length} demo strings are not yet reviewed in Bangla and are shown in English, marked. Reviewed: ${reviewed}.`
        : 'English mode: the built-in catalog renders, no marker needed.'}</p>
      <p class="floc-src">One marker per contiguous block, real text, never an icon or
        colour alone (showcase-global-toggles 4.4). The marker wording itself is a
        catalog string; while its Bangla form is unreviewed it renders in English,
        like everything else on this page.</p>`;
  }

  function classRows() {
    const { lang, numerals } = state;
    const price = takaSpan(12499950, systemFor('M', lang, numerals));
    const proseCount = toDigits(groupLakh('123456'), systemFor('P', lang, numerals));
    const dateFig = toDigits('8', systemFor('P', lang, numerals));
    const yearFig = toDigits('2026', systemFor('P', lang, numerals));
    const otp = '123456';
    const rows = [
      ['M — money and measured figures',
        'Amounts, percents, quantities, ratings, badge counts, page numbers, countdown segments, measurements. Default Latin; an explicit numerals choice flips the class.',
        `${price} <span class="floc-muted">(${systemFor('M', lang, numerals)})</span>`],
      ['P — prose numbers',
        'Counts with a count noun, dates and times inside sentences and headings. Default follows the language; an explicit choice flips the class.',
        `<bdi dir="ltr">${esc(proseCount)}</bdi> reviews · Thu ${esc(dateFig)} Jan ${esc(yearFig)} <span class="floc-muted">(${systemFor('P', lang, numerals)})</span>`],
      ['C — code and identity',
        'One-time codes, phone numbers, order and tracking IDs, coupon codes, postal codes, SKUs, versions. Always Latin, under every toggle state, because the buyer matches these character for character against an SMS, a dialler or a support call.',
        `<bdi class="floc-mono" dir="ltr">${otp}</bdi> · <bdi class="floc-mono" dir="ltr">DEMO-2026-0042</bdi> <span class="floc-muted">(latn, always)</span>`],
    ];
    return rows.map(([name, desc, specimen]) => `<tr><th scope="row">${esc(name)}</th>
      <td>${esc(desc)}</td><td class="floc-num">${specimen}</td></tr>`).join('');
  }

  function matrixRows() {
    const combos = [['en', 'default'], ['bn', 'default'], ['bn', 'latn'],
      ['bn', 'beng'], ['en', 'beng']];
    return combos.map(([lang, numerals]) => `<tr>
      <td><code>${lang}</code></td><td><code>${numerals === 'default' ? 'absent (Default)' : numerals}</code></td>
      ${['M', 'P', 'C'].map((cls) => `<td><code>${systemFor(cls, lang, numerals)}</code></td>`).join('')}
      </tr>`).join('');
  }

  function lakhRows() {
    return LAKH_VECTORS.map((n) => {
      const lakh = groupLakh(String(n));
      const west = western(String(n));
      return `<tr><td class="floc-num"><bdi dir="ltr">${esc(String(n))}</bdi></td>
        <td class="floc-num"><bdi dir="ltr">${esc(lakh)}</bdi></td>
        <td class="floc-num"><bdi dir="ltr">${esc(toDigits(lakh, 'beng'))}</bdi></td>
        <td>${west === lakh ? '<span class="floc-muted">same</span>'
          : `<bdi dir="ltr">${esc(west)}</bdi> — never rendered`}</td></tr>`;
    }).join('');
  }

  function moneyRows() {
    return MONEY_VECTORS.map((p) => `<tr>
      <td class="floc-num"><bdi class="floc-mono" dir="ltr">${esc(groupLakh(String(p)))}</bdi></td>
      <td class="floc-num">${takaSpan(p, 'latn')}</td>
      <td class="floc-num">${takaSpan(p, 'beng')}</td>
      <td class="floc-num"><bdi dir="ltr">${esc(moneyFigure(p, 'latn', true))}</bdi></td></tr>`).join('');
  }

  function rtlDemo() {
    const dir = state.rtl ? 'rtl' : 'ltr';
    return `
      ${state.rtl ? `<div class="floc-strip">${icon('info-circle', 20)}
        <span>RTL test mode — layout mirrored for testing, not a translation.</span></div>` : ''}
      <div dir="${dir}">
        <div class="floc-row"><span>Specimen row: label at inline-start</span>
          ${takaSpan(125050, 'latn')}</div>
        <div class="floc-row"><span>One-time code stays an LTR island</span>
          <span class="floc-otp" dir="ltr" aria-label="Demo code 1 2 3 4 5 6">
            ${'123456'.split('').map((d) => `<span aria-hidden="true">${d}</span>`).join('')}</span></div>
        <div class="floc-row"><span>Next ${icon('arrow-right', 16)}</span>
          <span class="floc-muted">directional icons flip; amounts, codes and the taka glyph never mirror</span></div>
      </div>`;
  }

  host.innerHTML = `<style>${CSS}</style>
  <div class="floc" lang="en">
    <p class="floc-muted">Foundations</p>
    <h1 tabindex="-1">Localisation</h1>

    <div class="floc-first" data-section="status" id="section-status">
      <p class="floc-big">${icon('warning-triangle', 22)} Reviewed Bangla strings: 0.</p>
      <p>That is the first fact on this page, not a footnote. Every Bangla string in
        the library is a draft, speaker-review-required. Unreviewed Bangla never
        renders: Bangla mode shows labelled English fallback, and unreviewed strings
        count as untranslated in every coverage figure. <strong>No Bangla-support
        claim is made</strong> for any component whose table is unreviewed, in the
        showcase, the README or release notes. Machine translation at runtime is
        banned; a draft is not a review.</p>
      <p role="status" data-live-coverage>Counting reviewed entries in the route
        manifest and the preference catalog…</p>
      <p class="floc-src">Sources: audit-scope-ratification 6.1 and 6.3;
        system-bangla-strings-glossary 0, 3.6, 3.7, 7. Speaker review is an external
        gate recorded with a reviewer identifier; no applier marks a table reviewed.</p>
    </div>

    <nav class="floc-nav" aria-label="On this page">
      ${[['status', 'Draft status'], ['fallback', 'Fallback labelling'],
         ['numerals', 'Numerals'], ['input', 'Digit input'], ['rtl', 'RTL test mode'],
         ['rules', 'Resolution rules'], ['sources', 'Sources']]
        .map(([id, label]) => `<button type="button" data-goto="section-${id}">${esc(label)}</button>`).join('')}
    </nav>

    <section data-section="fallback" id="section-fallback" aria-labelledby="floc-fallback-h">
      <h2 id="floc-fallback-h">Fallback labelling</h2>
      <p>When the resolved language is Bangla and a component table is absent or
        unreviewed, the component renders English with <code>lang="en"</code> on its
        root. The library never renders draft Bangla as a fallback and never renders
        English while claiming <code>lang="bn"</code>. The render gate is
        all-or-nothing per component per locale: a half-reviewed table would mix
        certified and draft Bangla on one surface with no visible seam. Shell chrome
        is stricter still — missing or unreviewed shell Bangla fails the showcase
        build outright.</p>
      ${seg('Simulate page language', 'simLang', [['bn', 'Bangla mode'], ['en', 'English mode']], state.simLang)}
      <div class="floc-stage" data-region="fallback">${fallbackDemo()}</div>
      <p>Coverage counting: the denominator is catalog keys on the route, the
        numerator is keys rendering reviewed Bangla. Identifiers, proper names,
        code, fixture nouns and host data are excluded from both sides. Counts are
        computed from the manifest and the route manifest, never typed.</p>
    </section>

    <section data-section="numerals" id="section-numerals" aria-labelledby="floc-numerals-h">
      <h2 id="floc-numerals-h">Numerals: three classes, lakh grouping</h2>
      <p>Language and digits are separate axes. The <code>numerals</code> attribute
        (<code>latn</code> or <code>beng</code>) is presentational only; its absence
        is Default and selects the per-class defaults below. Changing numerals
        changes digit glyphs and nothing else — no words, no grouping, no
        separators, no date format. A Bangla page with Latin price digits and an
        English page with Bengali prose digits are both normal states.</p>
      ${seg('Language', 'lang', [['en', 'English'], ['bn', 'Bangla (simulated)']], state.lang)}
      ${seg('Numerals', 'numerals', [['default', 'Default'], ['latn', 'Latin digits 0123'],
        ['beng', 'Bengali digits ০১২৩']], state.numerals)}
      <p role="status" data-region="numerals-status"></p>
      <div class="floc-tablewrap"><table>
        <caption>Surface classes and live specimens (system-numerals-locale 5.1)</caption>
        <thead><tr><th scope="col">Class</th><th scope="col">Surfaces and rule</th>
        <th scope="col">Specimen</th></tr></thead>
        <tbody data-region="classes">${classRows()}</tbody></table></div>
      <p>Under an explicit Bengali choice the honest status line is: “All amounts
        and counts use Bengali digits. Codes, phone numbers, and IDs stay in Latin
        digits.” Class C has no override.</p>

      <h3>Resolution matrix</h3>
      <div class="floc-tablewrap"><table>
        <caption>Language and numerals resolution, computed from the class rules (numerals 10.3)</caption>
        <thead><tr><th scope="col">Language</th><th scope="col">Numerals</th>
        <th scope="col">Price (M)</th><th scope="col">Prose count (P)</th>
        <th scope="col">Code / phone / ID (C)</th></tr></thead>
        <tbody>${matrixRows()}</tbody></table></div>

      <h3>Lakh grouping is the only grouping</h3>
      <p>The last three digits form the first group, then groups of two. Grouping
        continues by twos without limit: no compact form, no magnitude at which it
        stops. Separators stay ASCII comma and full stop in both digit systems.
        Grouping never applies inside class C sequences, never to years, never to
        countdown segments and never to the poisha fraction. Formatting is computed
        in-component; <code>Intl.NumberFormat</code> is banned for rendered output
        because its grouping depends on runtime locale data the library does not
        control.</p>
      <div class="floc-tablewrap"><table>
        <caption>Lakh vectors, computed live (numerals 6.1)</caption>
        <thead><tr><th scope="col">Value</th><th scope="col">Latin digits</th>
        <th scope="col">Bengali digits</th><th scope="col">Western grouping</th></tr></thead>
        <tbody>${lakhRows()}</tbody></table></div>

      <h3>Money: integer poisha in, taka span out</h3>
      <p>Money input is an integer count of poisha (100 poisha = 1 taka). Whole taka
        shows no decimals; non-zero poisha shows exactly two. The formatter never
        rounds. The taka glyph sits in its own span with no space before the
        figures, the whole amount is one bidi-isolated, internally LTR unit, and
        the glyph never mirrors. Zero is state-dependent: a price of zero is a no-charge
        state with its reason or unavailable, never a bare amount on a price
        surface.</p>
      <div class="floc-stage-head"><span class="floc-demo-label">Money vectors</span>
        <span class="floc-chip">Fictional demo data</span></div>
      <div class="floc-tablewrap"><table>
        <caption>Poisha in, figure out, computed live (numerals 10.1)</caption>
        <thead><tr><th scope="col">Poisha</th><th scope="col">Latin</th>
        <th scope="col">Bengali</th><th scope="col">Column decimals</th></tr></thead>
        <tbody>${moneyRows()}</tbody></table></div>
      <p data-region="percent"></p>
    </section>

    <section data-section="input" id="section-input" aria-labelledby="floc-input-h">
      <h2 id="floc-input-h">Digit input folds; ordinary text does not</h2>
      <p>Digit folding is an input-field behaviour, never a display or attribute
        behaviour. In digit fields — one-time code, phone, postal code, quantity,
        amount entry, ID lookup — Bengali, Arabic-Indic, Extended Arabic-Indic and
        fullwidth digits fold to ASCII and the canonical value is emitted. Ordinary
        text keeps the buyer's characters exactly as typed. Attributes are ASCII
        machine data: Bengali digits in an amount attribute render as absent, never
        folded.</p>
      <div class="floc-stage">
        <div class="floc-stage-head"><span class="floc-demo-label">Folding demo</span>
          <span class="floc-chip">Fictional demo data</span></div>
        <label for="floc-fold">Type or paste digits in any supported system</label><br>
        <input type="text" id="floc-fold" data-fold inputmode="numeric" autocomplete="off"
          placeholder="১২৩৪৫৬">
        <p role="status" data-region="fold-out">Folded value appears here.</p>
      </div>
    </section>

    <section data-section="rtl" id="section-rtl" aria-labelledby="floc-rtl-h">
      <h2 id="floc-rtl-h">RTL is a test mode, not a locale</h2>
      <p><code>dir="rtl"</code> mirrors layout through logical properties so RTL
        readiness can be checked. It changes no string, no <code>lang</code>
        attribute and no numeral system: strings stay in the resolved English or
        Bangla catalog. There is no Arabic or Urdu catalog, and no copy anywhere
        claims Arabic, Urdu or any RTL language support. The toggle is labelled
        “Direction (RTL test)”, a mode strip sits below the header while it is
        active so screenshots carry the evidence, and the document title gains an
        “(RTL test)” suffix.</p>
      <p>Inside the mirror, every amount, percent, range, phone number, code and ID
        is bidi-isolated and internally LTR; code blocks and identifiers stay LTR
        islands; the one-time-code group stays LTR by design because the sequence
        is matched against an SMS. DOM order, tab order and reading order do not
        change.</p>
      ${seg('Specimen direction', 'rtl', [['ltr', 'Left to right'], ['rtl', 'Right to left (test)']], 'ltr')}
      <div class="floc-stage" data-region="rtl">${rtlDemo()}</div>
    </section>

    <section data-section="rules" id="section-rules" aria-labelledby="floc-rules-h">
      <h2 id="floc-rules-h">Resolution rules and non-claims</h2>
      <div class="floc-grid">
        <div class="floc-card"><h3>${icon('info-circle')} Language resolution</h3>
          <p>Per component instance, first match wins: the <code>locale</code>
            attribute, then the nearest ancestor <code>lang</code>, then the document
            <code>lang</code>, then English. Only <code>en</code> and <code>bn</code>
            resolve; regional variants resolve to the same catalog, and anything
            else falls through. Nothing reads browser language, IP geolocation or
            device timezone: the host declares, the library resolves what was
            declared.</p></div>
        <div class="floc-card"><h3>${icon('tag')} What never localises</h3>
          <p>Tag names, attribute, property, event and slot names, token names,
            slugs, code, order IDs, voucher codes, phone numbers and one-time-code
            digits stay Latin. Host content — product names, seller names, review
            text, addresses — is data: never translated, escaped, bidi-isolated,
            and excluded from coverage counts. Bangla entries are real Bengali
            script, never Banglish; transliteration in catalog values is a
            defect.</p></div>
        <div class="floc-card"><h3>${icon('check')} Whole templates only</h3>
          <p>Every user-facing string is one whole template with named placeholders.
            No fragment concatenation, no plural surgery, no prefix or suffix
            assembly in either language. Host overrides win in a fixed order —
            instance label attributes, then the host <code>strings</code> catalog,
            then built-in defaults subject to the review gate, then labelled
            English. Host-supplied strings render as given; the host asserts its
            own review.</p></div>
        <div class="floc-card"><h3>${icon('warning-triangle')} Explicit non-claims</h3>
          <ul>
            <li>No third language, and no string-table slot reserved for one.</li>
            <li>No regional variant distinction, and western grouping is never used.</li>
            <li>One currency: Bangladeshi taka. No currency attribute, no conversion.</li>
            <li>No Bangla or Hijri calendar date; Gregorian dates render in the
              Asia/Dhaka timezone.</li>
            <li>No RTL locale and no Arabic-Indic digit display; those digits fold
              on input only.</li>
            <li>No number words: digits with spelled unit words.</li>
          </ul></div>
      </div>
      <p>Dates and times are prose: the whole date phrase follows page direction as
        a template with digit runs isolated, weekday and month words come from the
        language catalog, and instants render in Asia/Dhaka — an instant that is
        Wednesday in UTC and Thursday in Dhaka renders Thursday.</p>
    </section>

    <section data-section="sources" id="section-sources" aria-labelledby="floc-sources-h">
      <h2 id="floc-sources-h">Sources</h2>
      <p>This page is assembled from existing specifications; it authors no new
        claim (audit-scope-ratification 6.1). If assembly could not fill a section
        without inventing content, the page would ship shorter, never padded.</p>
      <ul>
        <li><code>docs/redesign/design/audit-scope-ratification.md</code> 6.1, 6.3 —
          build assembled; Bangla shipping gate.</li>
        <li><code>docs/redesign/design/system-bangla-strings-glossary.md</code> 0, 2,
          3.3–3.7, 7 — speaker-review law, fallback labelling, coverage counting.</li>
        <li><code>docs/redesign/design/system-numerals-locale.md</code> 1, 3–7, 10 —
          non-claims, three classes, lakh grouping, money, folding, vectors.</li>
        <li><code>docs/redesign/design/showcase-global-toggles.md</code> 4–6 —
          coverage surface, numerals axis, RTL test-mode labelling.</li>
        <li><code>docs/redesign/apply-rulings.md</code> R-04, R-05 — digit-fold
          ranges; showcase module ownership.</li>
      </ul>
      <p><button type="button" data-nav="/foundations/honesty">Read the honesty page ${icon('arrow-right', 16)}</button></p>
    </section>
    <p class="floc-live" aria-live="polite" data-live></p>
  </div>`;

  const q = (sel) => host.querySelector(sel);
  function renderNumeralsStatus() {
    const { lang, numerals } = state;
    const el = q('[data-region="numerals-status"]');
    if (el) el.textContent = numerals === 'beng'
      ? 'All amounts and counts use Bengali digits. Codes, phone numbers, and IDs stay in Latin digits.'
      : numerals === 'latn'
        ? 'All numbers use Latin digits. Codes, phone numbers, and IDs stay in Latin digits.'
        : `Default: prices and codes use Latin digits. Counts follow the language (${lang === 'bn' ? 'Bengali' : 'Latin'} digits here).`;
    const pct = discountPercent(160000, 125000);
    const pctEl = q('[data-region="percent"]');
    if (pctEl) pctEl.innerHTML = `Discount percent is floored, never overstated, and derived
      only from a labelled lowest-price-in-prior-30-days reference. Demo, computed live:
      reference ${takaSpan(160000, 'latn')}, amount ${takaSpan(125000, 'latn')} renders
      <bdi dir="ltr">${pct}% off</bdi> — the floor of the exact ratio, capped at 99, and a
      floored zero is never printed. A bare percent without its basis nearby does not render.
      <span class="floc-chip">Fictional demo data</span>`;
  }
  renderNumeralsStatus();

  /* Live coverage corroboration: count bnReview entries in the route
     manifest and ask the preference controller for its catalog count.
     Scoped honestly — these are the entries this build can count here,
     not a library-wide denominator. */
  (async () => {
    const el = q('[data-live-coverage]');
    const parts = [];
    try {
      const res = await fetch(new URL('../routes.json', import.meta.url),
        { signal: ac.signal, headers: { accept: 'application/json' } });
      if (res.ok) {
        const data = await res.json();
        let total = 0; let reviewed = 0;
        const walk = (v) => {
          if (Array.isArray(v)) v.forEach(walk);
          else if (v && typeof v === 'object') {
            if ('bnReview' in v) { total += 1; if (v.bnReview === 'reviewed') reviewed += 1; }
            Object.values(v).forEach(walk);
          }
        };
        walk(data);
        parts.push(`Route manifest entries counted on this page: ${reviewed} reviewed of ${total} Bangla title and heading entries.`);
      }
    } catch { /* count unavailable; the audited zero above stands */ }
    try {
      const cov = ctx.prefs?.coverage?.();
      if (cov) parts.push(`Preference catalog: ${cov.reviewed} reviewed of ${cov.total} strings; ${cov.untranslated} count as untranslated.`);
    } catch { /* controller without coverage */ }
    if (el && !ac.signal.aborted) {
      el.textContent = parts.length ? parts.join(' ')
        : 'Live counts are unavailable in this build; the audited reviewed count above is zero and no coverage percentage is quoted without a generated denominator.';
    }
  })();

  function onClick(event) {
    const goto = event.target.closest('[data-goto]');
    if (goto) {
      host.querySelector(`#${goto.dataset.goto}`)
        ?.scrollIntoView({ block: 'start' });
      return;
    }
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      if (typeof ctx.navigate === 'function') ctx.navigate(nav.dataset.nav);
      else location.hash = `#${nav.dataset.nav}`;
      return;
    }
    const btn = event.target.closest('[data-seg]');
    if (!btn) return;
    const { seg: name, value } = btn.dataset;
    for (const b of host.querySelectorAll(`[data-seg="${name}"]`)) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
    if (name === 'simLang') {
      state.simLang = value;
      q('[data-region="fallback"]').innerHTML = fallbackDemo();
      announce(value === 'bn'
        ? 'Bangla mode simulated. Unreviewed strings show labelled English fallback.'
        : 'English mode simulated.');
    } else if (name === 'lang' || name === 'numerals') {
      state[name] = value;
      q('[data-region="classes"]').innerHTML = classRows();
      renderNumeralsStatus();
    } else if (name === 'rtl') {
      state.rtl = value === 'rtl';
      q('[data-region="rtl"]').innerHTML = rtlDemo();
      announce(state.rtl
        ? 'RTL test mode specimen. Layout mirrored for testing, not a translation.'
        : 'Left to right specimen.');
    }
  }
  function onInput(event) {
    if (!event.target.matches('[data-fold]')) return;
    const raw = event.target.value;
    const out = q('[data-region="fold-out"]');
    if (!out) return;
    if (!raw) { out.textContent = 'Folded value appears here.'; return; }
    const folded = foldDigits(raw);
    const digitsOnly = folded.replace(/[^0-9]/g, '');
    out.innerHTML = `Folded: <bdi class="floc-mono" dir="ltr">${esc(folded)}</bdi>`
      + (digitsOnly ? `; canonical digit value: <bdi class="floc-mono" dir="ltr">${esc(digitsOnly)}</bdi>` : '')
      + '; ordinary text outside digit fields is never folded.';
  }
  const sectionParam = new URLSearchParams(location.hash.split('?')[1] || '').get('section');
  if (sectionParam) {
    host.querySelector(`#section-${globalThis.CSS.escape(sectionParam)}`)
      ?.scrollIntoView({ block: 'start' });
  }
  host.addEventListener('click', onClick);
  host.addEventListener('input', onInput);
  return () => {
    ac.abort();
    host.removeEventListener('click', onClick);
    host.removeEventListener('input', onInput);
  };
}
export default mount;
