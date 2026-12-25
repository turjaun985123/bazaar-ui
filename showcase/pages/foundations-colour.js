/* BazaarUI showcase — Foundations: Colour (applier seat 49).
   Owns exactly this module; data in ../data/tokens.json (canonical seat 85
   inventory: 41 colour tokens + 8 non-colour families = 49 of 52 slots).
   Laws: both themes always shown; values resolved at runtime with
   getComputedStyle from theme-pinned probe scopes (never typed here, and
   this file contains no typed colour value); contrast, L* and CVD simulation
   computed from those resolved values; copy copies the token name or
   var() reference only, never a value. Zero emoji, custom inline SVG
   only, no external resources. Runtime unverified until CI/browser-check. */

const ICONS = {
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  'error-cross': '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  heart: '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  'heart-fill': '<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  star: '<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  'star-fill': '<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  percent: '<circle cx="7.4" cy="7.4" r="2.8"/><circle cx="16.6" cy="16.6" r="2.8"/><path d="M16.8 4.6L7.2 19.4"/>',
};
const icon = (k, s = 18) =>
  `<svg class="fcol-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* Machado, Oliveira and Fernandes (2009) dichromacy matrices, severity 1.0,
   applied in linear RGB (colour-dark-cvd section 8.1). Numeric data only. */
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const SIMS = ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];
const SIM_NOTE = {
  none: 'True colour. Select a simulation to recompute the specimens below; the token table always shows true colour.',
  protanopia: 'Protanopia: red-cone absent; red darkens and collapses toward green-brown lightness.',
  deuteranopia: 'Deuteranopia: green-cone absent; red and green collapse toward the same lightness.',
  tritanopia: 'Tritanopia: blue-cone absent; blue and green, violet and red, move together.',
  achromatopsia: 'Achromatopsia: no hue at all; only lightness, shape and words remain.',
};

const STR = {
  en: { title: 'Colour', law: 'Semantic tokens only. Colour is never the only signal. Light and dark are always shown together.',
    frame: 'Specimens always show both themes. The theme toggle changes the page frame only.',
    search: 'Search tokens', all: 'All', copy: 'Copy', copied: 'Copied', copyFail: 'Copy failed',
    light: 'Light', dark: 'Dark', token: 'Token', role: 'Role', pairs: 'Declared pairs',
    pass: 'Pass', fail: 'Fail', nonText: 'Non-text only', noPair: 'No declared pair',
    unresolved: 'Token did not resolve', results: 'tokens', clear: 'Clear search',
    noMatch: 'No token matches', sim: 'Colour-vision simulation', copyFmt: 'Copy format' },
};

/* ---- colour maths on resolved rgb triples ---- */
const parseRgb = (s) => {
  const m = String(s).match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return p.length >= 3 && p.slice(0, 3).every(Number.isFinite)
    ? { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } : null;
};
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const enc = (c) => { c = Math.min(1, Math.max(0, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const lstar = (c) => { const y = lum(c); return y > 0.008856 ? 116 * y ** (1 / 3) - 16 : 903.3 * y; };
/* Computed-specimen serialization (apply-rulings R-27): channels are
   expressions read back from token probes or produced by the CVD
   simulation of those values, never typed literals. The color(srgb ...)
   form carries the computed channels; a numeric channel typed here
   would be a raw colour value and is banned by the same rule. */
const cssColour = ({ r, g, b, a }) => a < 1
  ? `color(srgb ${r / 255} ${g / 255} ${b / 255} / ${a})`
  : `color(srgb ${r / 255} ${g / 255} ${b / 255})`;
const channelText = ({ r, g, b, a }) => a < 1 ? `sRGB ${r} ${g} ${b} / ${a}` : `sRGB ${r} ${g} ${b}`;
function simulate(c, sim) {
  if (sim === 'none' || !c) return c;
  if (sim === 'achromatopsia') { const v = enc(lum(c)); return { r: v, g: v, b: v, a: c.a }; }
  const m = CVD[sim]; if (!m) return c;
  const v = [lin(c.r), lin(c.g), lin(c.b)];
  const o = m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
  return { r: enc(o[0]), g: enc(o[1]), b: enc(o[2]), a: c.a };
}

const CSS = `
.fcol{container-type:inline-size;container-name:bz-panel;color:var(--bz-text);font:400 1rem/1.55 var(--bz-font,system-ui,sans-serif)}
.fcol *{box-sizing:border-box}.fcol h1{font-size:2rem;line-height:1.15;margin:0 0 var(--bz-space-4)}
.fcol h2{font-size:1.375rem;margin:var(--bz-space-10) 0 var(--bz-space-5)}.fcol h3{font-size:1.0625rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}
.fcol p{max-width:72ch}.fcol .fcol-muted{color:var(--bz-text-muted)}
.fcol code,.fcol .fcol-mono{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.875rem;overflow-wrap:anywhere}
.fcol-ic{flex:none;vertical-align:-3px}
.fcol-counts{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin:var(--bz-space-6) 0;padding:0;list-style:none}
.fcol-counts li{border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:999px;padding:calc(var(--bz-space-6) * 0.35) calc(var(--bz-space-6) * 0.8);background:var(--bz-surface)}
.fcol-bar{position:sticky;inset-block-start:0;z-index:5;display:flex;flex-wrap:wrap;gap:var(--bz-space-5);align-items:end;
 padding:var(--bz-space-5) 0;background:var(--bz-bg);border-block-end:1px solid var(--bz-border)}
.fcol-bar label{display:grid;gap:var(--bz-space-2);font-weight:600;font-size:.875rem}
.fcol input[type=search],.fcol select{min-height:44px;font-size:1rem;padding:var(--bz-space-4) var(--bz-space-5);border-radius:8px;
 border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text)}
.fcol-chips{display:flex;gap:var(--bz-space-4);overflow-x:auto;padding-block:var(--bz-space-2);max-width:100%}
.fcol button{min-height:44px;min-width:44px;padding:calc(var(--bz-space-6) * 0.45) calc(var(--bz-space-6) * 0.8);border-radius:8px;cursor:pointer;
 border:1px solid var(--bz-border-strong,var(--bz-border));background:var(--bz-surface);color:var(--bz-text);
 font:600 .9375rem/1.3 var(--bz-font,system-ui,sans-serif);display:inline-flex;align-items:center;gap:calc(var(--bz-space-6) * 0.4)}
.fcol button[aria-pressed=true]{background:var(--bz-primary-soft,var(--bz-surface-muted));border-color:var(--bz-primary-text,var(--bz-primary));font-weight:700}
.fcol :focus-visible{outline:2px solid var(--bz-focus-inner,var(--bz-surface));outline-offset:1px;
 box-shadow:0 0 0 4px var(--bz-focus-ring,var(--bz-primary))}
.fcol-tablewrap{overflow-x:auto;border:1px solid var(--bz-border-strong,var(--bz-border));border-radius:12px}
.fcol table{border-collapse:collapse;width:100%;min-width:760px;background:var(--bz-surface)}
.fcol caption{text-align:start;padding:var(--bz-space-5) var(--bz-space-6);font-weight:700}
.fcol th,.fcol td{padding:var(--bz-space-5) var(--bz-space-6);border-block-start:1px solid var(--bz-border);text-align:start;vertical-align:top}
.fcol thead th{border-block-start:0;background:var(--bz-surface-muted)}
.fcol .fcol-group th{background:var(--bz-surface-muted);font-size:.8125rem;letter-spacing:.04em;text-transform:uppercase}
.fcol[lang=bn] .fcol-group th{text-transform:none;letter-spacing:0}
.fcol-swatch{width:72px;height:48px;border-radius:8px;display:grid;place-items:center;overflow:hidden;
 border:1px solid var(--bz-border-strong);font-weight:700}
.fcol .fcol-focus-ring-specimen{width:40px;height:24px;border-radius:6px;background:var(--bz-surface);box-shadow:0 0 0 2px var(--bz-focus-inner),0 0 0 5px var(--bz-focus-ring)}
.fcol .fcol-star-specimen{background:var(--bz-surface);color:var(--bz-accent);width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:calc(var(--bz-space-6) * 0.4)}
.fcol-val{display:block;margin-block-start:calc(var(--bz-space-6) * 0.35);font-size:.75rem}
.fcol-chip{display:inline-flex;gap:calc(var(--bz-space-6) * 0.3);align-items:center;border:1px solid var(--bz-border-strong,var(--bz-border));
 border-radius:999px;padding:calc(var(--bz-space-6) * 0.15) calc(var(--bz-space-6) * 0.55);margin:calc(var(--bz-space-6) * 0.1);font-size:.8125rem;background:var(--bz-surface-muted);color:var(--bz-text)}
.fcol-chip.fcol-bad{background:var(--bz-danger-tint,var(--bz-surface-muted));color:var(--bz-danger-text,var(--bz-danger))}
.fcol-pairwrap{max-height:32rem;overflow:auto}
.fcol-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--bz-space-6)}
.fcol-panel{border:1px solid var(--bz-border-strong);border-radius:12px;padding:var(--bz-space-6);min-height:240px}
.fcol-tier{border:1px solid var(--bz-border-strong);border-radius:12px;padding:calc(var(--bz-space-6) * 0.6);margin:calc(var(--bz-space-6) * 0.45)}
.fcol-strip{display:flex}.fcol-strip div{flex:1;min-height:48px;padding:calc(var(--bz-space-6) * 0.3);font-size:.75rem;border:1px solid var(--bz-border-strong)}
.fcol-ladder{list-style:none;padding:0;margin:0;display:grid;gap:calc(var(--bz-space-6) * 0.4)}
.fcol-ladder li{display:flex;gap:var(--bz-space-5);align-items:center;flex-wrap:wrap}
.fcol-fill{width:96px;height:32px;border-radius:8px;border:1px solid var(--bz-border-strong);display:grid;place-items:center}
.fcol-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:var(--bz-space-5)}
.fcol-tile{border:1px solid var(--bz-border-strong);border-radius:12px;padding:var(--bz-space-5);min-height:96px}
.fcol-banner{border:1.5px solid;border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);margin:var(--bz-space-4) 0;display:flex;gap:calc(var(--bz-space-6) * 0.6);align-items:start}
.fcol-do{border:1.5px solid var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6)}
.fcol-dont{border:1.5px dashed var(--bz-border-strong,var(--bz-border));border-radius:12px;padding:var(--bz-space-6)}
.fcol-mini{border-radius:8px;padding:calc(var(--bz-space-6) * 0.6);border:1px solid var(--bz-border-strong);margin-block:calc(var(--bz-space-6) * 0.4)}
.fcol-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.fcol-probe{position:absolute;width:1px;height:1px;overflow:hidden;visibility:hidden}
.fcol-scroll{overflow-x:auto}
@container bz-panel (max-width:767.98px){
 .fcol-grid2{grid-template-columns:minmax(0,1fr)}
 .fcol table,.fcol thead,.fcol tbody,.fcol tr,.fcol td,.fcol th{display:block;min-width:0;width:100%}
 .fcol thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .fcol td{border-block-start:0;padding:calc(var(--bz-space-6) * 0.4) var(--bz-space-6)}
 .fcol tr{border-block-start:1px solid var(--bz-border);padding-block:var(--bz-space-4)}
 .fcol-swatch{width:100%;height:56px}
}
@media (prefers-reduced-motion:reduce){.fcol *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
.fcol[data-motion=reduce] *{transition:none!important;animation:none!important}
@media (forced-colors:active){
 .fcol{background:Canvas;color:CanvasText}
 .fcol button,.fcol input[type=search],.fcol select{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
 .fcol button[aria-pressed=true]{background:Highlight;color:HighlightText}
 .fcol :focus-visible{outline:2px solid Highlight;box-shadow:none}
 .fcol table,.fcol thead th,.fcol .fcol-group th,.fcol-chip{background:Canvas;color:CanvasText}
 .fcol-swatch,.fcol-fill,.fcol-tile,.fcol-strip div,.fcol-tier{forced-color-adjust:none;border:1px solid CanvasText}
 .fcol-banner,.fcol-do,.fcol-dont,.fcol-panel,.fcol-mini{background:Canvas;color:CanvasText;border-color:CanvasText}
 .fcol a{color:LinkText}
}`;

export async function mount(root, ctx = {}) {
  const requestedLang = (ctx.lang || root.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en')
    .toLowerCase().startsWith('bn') ? 'bn' : 'en';
  /* Reviewed Bangla is zero: unreviewed Bangla never renders as UI.
     Bangla mode shows labelled English fallback (localisation law). */
  const lang = 'en';
  const t = STR[lang];
  let data = ctx.data;
  if (!data) {
    const url = new URL('../data/tokens.json', import.meta.url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`tokens.json failed to load (${res.status})`);
    data = await res.json();
  }
  const tokens = data.tokens, byName = new Map(tokens.map((x) => [x.name, x]));
  const colourCount = tokens.length;
  const familyCount = data.nonColourFamilies.length;
  const spent = colourCount + familyCount;
  const pairRows = data.pairs.flatMap((p) => p.themes.map((theme) => ({ ...p, theme })));
  const catKeys = data.categoryRecipes.reduce((n, r) => n + r.keys.length, 0);

  const q0 = new URLSearchParams((location.hash.split('?')[1] || ''));
  const state = {
    q: (q0.get('q') || '').slice(0, 80), section: q0.get('section') || '', group: data.groups.some((g) => g.key === q0.get('group')) ? q0.get('group') : 'all',
    sim: SIMS.includes(q0.get('sim')) ? q0.get('sim') : 'none',
    copy: q0.get('copy') === 'name' ? 'name' : 'var', pairToken: '',
  };
  const syncUrl = () => {
    if (!location.hash.includes('foundations/colour')) return;
    const p = new URLSearchParams(location.hash.split('?')[1] || '');
    for (const k of ['q', 'group', 'sim', 'copy']) p.delete(k);
    if (state.q) p.set('q', state.q);
    if (state.group !== 'all') p.set('group', state.group);
    if (state.sim !== 'none') p.set('sim', state.sim);
    if (state.copy !== 'var') p.set('copy', state.copy);
    const s = p.toString();
    history.replaceState(null, '', `#/foundations/colour${s ? `?${s}` : ''}`);
  };

  /* Theme-pinned scopes: every canonical token set inline per theme, so
     specimens are identical whatever the shell theme is. */
  const pin = (theme) => tokens.map((x) => `${x.name}:${x[theme]}`).join(';')
    + `;color-scheme:${theme}`;
  const probe = (name, theme) =>
    `<span class="fcol-probe" data-probe="${esc(name)}" data-theme="${theme}" style="${pin(theme)};background:var(${name});color:var(${name});border-color:var(${name})"></span>`;

  const swatchInner = (tok, theme) => {
    const v = `var(${tok.name})`;
    if (tok.kind === 'text') return `<span style="background:var(--bz-surface);color:${v};width:100%;height:100%;display:grid;place-items:center">Aa</span>`;
    if (tok.kind === 'on') return `<span style="background:var(${tok.onBackdrop});color:${v};width:100%;height:100%;display:grid;place-items:center">Aa</span>`;
    if (tok.kind === 'border') return `<span style="background:var(--bz-surface);width:100%;height:100%;display:grid;place-items:center"><span style="display:block;width:70%;border-block-start:3px solid ${v}"></span></span>`;
    if (tok.kind === 'ring') return `<span style="background:var(--bz-surface);width:100%;height:100%;display:grid;place-items:center"><span class="fcol-focus-ring-specimen"></span></span>`;
    if (tok.kind === 'star') return `<span class="fcol-star-specimen">${icon('star-fill', 24)}<span style="color:var(--bz-border-strong)">${icon('star', 24)}</span></span>`;
    if (tok.kind === 'scrim') return `<span style="width:100%;height:100%;display:grid;place-items:center;background:repeating-conic-gradient(var(--bz-surface) 0% 25%,var(--bz-surface-muted) 0% 50%) 0 0/16px 16px"><span style="width:100%;height:100%;display:grid;place-items:center;background:${v}"><span style="width:32px;height:20px;border-radius:4px;background:var(--bz-surface-overlay);border:1px solid var(--bz-border-strong)"></span></span></span>`;
    const fam = data.familyFills.find((f) => f.token === tok.name);
    const glyph = fam ? `<span style="color:var(${fam.on});--fcol-on:var(${fam.on})">${icon(fam.icon, 20)}</span>`
      : (tok.kind === 'tint' ? '<span style="color:var(--bz-text)">Aa</span>' : '');
    return `<span style="background:${v};width:100%;height:100%;display:grid;place-items:center">${glyph}</span>`;
  };
  const cell = (tok, theme) => `<td data-cell="${esc(tok.name)}" data-theme="${theme}" style="${pin(theme)}">
      <span class="fcol-swatch" aria-hidden="true" style="border-color:var(--bz-border-strong)">${swatchInner(tok, theme)}</span>
      <span class="fcol-val fcol-mono" dir="ltr" data-val>resolving…</span>${probe(tok.name, theme)}</td>`;

  const pairsFor = (name) => pairRows.filter((p) => p.fg === name || p.bg === name);
  const groupLabel = (g) => g.label;

  root.innerHTML = `<style>${CSS}</style>
  <section class="fcol" lang="${lang}" aria-labelledby="fcol-h">
    <h1 id="fcol-h">${esc(t.title)}</h1>
    <p><strong>${esc(t.law)}</strong></p><p class="fcol-muted">${esc(t.frame)}</p>${requestedLang === 'bn' ? '<p><span class="fcol-chip">English — not yet translated</span></p>' : ''}
    <ul class="fcol-counts" data-counts></ul>
    <p class="fcol-muted">Inventory, counted from the data file at render: ${colourCount} colour tokens
      plus ${familyCount} non-colour scale families (${data.nonColourFamilies.map(esc).join(', ')})
      = <strong>${spent} of ${data.meta.cap} slots</strong>, ${data.meta.cap - spent} in reserve.
      Category tints are private recipes for ${catKeys} category keys in ${data.categoryRecipes.length}
      hue families and spend no slot; the retired category tokens are not tokens any more.
      A future colour token must retire an existing one in the same change.
      Data: <code dir="ltr">showcase/data/tokens.json</code> — ${esc(data.meta.source)}.
      ${data.meta.bnReviewed ? '' : 'Bangla strings are drafts pending speaker review.'}</p>
    <div class="fcol-bar">
      <label>${icon('search')} ${esc(t.search)}
        <input type="search" data-q value="${esc(state.q)}" placeholder="sale, border, cat, color" autocomplete="off"></label>
      <div class="fcol-chips" role="group" aria-label="Group filter" data-groups></div>
      <label>${esc(t.copyFmt)}<select data-copyfmt>
        <option value="var" ${state.copy === 'var' ? 'selected' : ''}>var()</option>
        <option value="name" ${state.copy === 'name' ? 'selected' : ''}>Name</option></select></label>
      <label>${esc(t.sim)}<select data-sim>${SIMS.map((s) =>
        `<option value="${s}" ${state.sim === s ? 'selected' : ''}>${s === 'none' ? 'None' : s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></label>
      <p role="status" data-resultcount></p>
    </div>
    <p class="fcol-muted" data-simnote></p>
    <div data-main></div>
    <p class="fcol-live" role="status" aria-live="polite" data-live></p>
  </section>`;

  const el = (s) => root.querySelector(s);
  const live = (msg) => { el('[data-live]').textContent = msg; };

  /* Resolve every token in both pinned scopes via getComputedStyle. */
  const resolved = { light: new Map(), dark: new Map() };
  const resolveAll = () => {
    for (const theme of ['light', 'dark']) {
      const host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText = pin(theme);
      host.innerHTML = tokens.map((x) =>
        `<span data-p="${esc(x.name)}" style="background:var(${x.name})"></span>`).join('')
        + data.categoryRecipes.map((r) =>
          `<span data-cat="${esc(r.family)}" style="background:${r[theme]}"></span>`).join('');
      root.append(host);
      for (const n of host.querySelectorAll('[data-p]'))
        resolved[theme].set(n.dataset.p, parseRgb(getComputedStyle(n).backgroundColor));
      for (const n of host.querySelectorAll('[data-cat]'))
        resolved[theme].set(`cat:${n.dataset.cat}`, parseRgb(getComputedStyle(n).backgroundColor));
      host.remove();
    }
  };
  resolveAll();
  const R = (theme, name) => resolved[theme].get(name) || null;
  const verdict = (p) => {
    const fg = R(p.theme, p.fg), bg = R(p.theme, p.bg);
    if (!fg || !bg) return { r: null, word: t.unresolved, cls: 'fcol-bad', ic: 'error-cross' };
    const r = ratio(fg, bg), floor = p.class === 'text' ? 4.5 : 3;
    if (p.note === 'known-limit') return { r, word: t.nonText, cls: '', ic: 'warning-triangle' };
    return r >= floor ? { r, word: t.pass, cls: '', ic: 'check' }
      : { r, word: t.fail, cls: 'fcol-bad', ic: 'error-cross' };
  };
  const minRatio = (theme, cls) => {
    const rs = pairRows.filter((p) => p.theme === theme && p.class === cls && p.note !== 'known-limit')
      .map((p) => verdict(p).r).filter((r) => r != null);
    return rs.length ? Math.min(...rs).toFixed(2) : 'n/a';
  };
  el('[data-counts]').innerHTML = [
    `${colourCount} colour tokens`, `${spent} of ${data.meta.cap} slots`, `${pairRows.length} declared pair rows`,
    `min text ratio light ${minRatio('light', 'text')}`, `min text ratio dark ${minRatio('dark', 'text')}`,
    `min non-text ratio light ${minRatio('light', 'non-text')}`, `min non-text ratio dark ${minRatio('dark', 'non-text')}`,
  ].map((s) => `<li>${esc(s)}</li>`).join('');

  /* ---- sections (rebuilt on filter/sim change; specimens keep values) ---- */
  const matches = (tok) => {
    if (state.group !== 'all' && tok.group !== state.group) return false;
    const q = state.q.trim().toLowerCase();
    if (!q) return true;
    const hay = `${tok.name} ${tok.role} ${tok.roleBn} ${tok.group} colour color রঙ`.toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  };
  const pairChips = (name) => {
    const ps = pairsFor(name);
    if (!ps.length) return `<span class="fcol-muted">${esc(t.noPair)} — backdrop only; no text sits on it.</span>`;
    const chip = (p) => { const v = verdict(p); const other = p.fg === name ? p.bg : p.fg;
      return `<span class="fcol-chip ${v.cls}">${icon(v.ic, 14)}<span dir="ltr">${esc(other.replace('--bz-', ''))}</span>
        ${p.theme} ${v.r == null ? '' : v.r.toFixed(2)} ${esc(v.word)}</span>`; };
    return ps.slice(0, 4).map(chip).join('')
      + (ps.length > 4 ? `<button type="button" data-morepairs="${esc(name)}">+${ps.length - 4} more</button>` : '');
  };
  const tokenTable = () => {
    let shown = 0, body = '';
    for (const g of data.groups) {
      const rows = tokens.filter((x) => x.group === g.key && matches(x));
      if (!rows.length) continue;
      shown += rows.length;
      body += `<tr class="fcol-group"><th scope="colgroup" colspan="5">${esc(groupLabel(g))} (${rows.length})</th></tr>`;
      for (const tok of rows) body += `<tr data-row="${esc(tok.name)}">
        <th scope="row"><code dir="ltr">${esc(tok.name)}</code>${tok.derivedLight ? ' <span class="fcol-chip">light derived</span>' : ''}
          <br><button type="button" data-copy="${esc(tok.name)}" aria-label="Copy ${esc(tok.name)}">${icon('copy', 16)} ${esc(t.copy)}</button></th>
        <td>${esc(tok.role)}${tok.limit ? `<br><span class="fcol-muted">${esc(tok.limit)}</span>` : ''}</td>
        ${cell(tok, 'light')}${cell(tok, 'dark')}<td>${pairChips(tok.name)}</td></tr>`;
      if (g.key === 'semantic')
        body += `<tr><td colspan="5"><div class="fcol-grid2">${['light', 'dark'].map((theme) => `
          <div class="fcol-mini" style="${pin(theme)};background:var(--bz-info-tint);color:var(--bz-text);border-color:var(--bz-info-text)">
            <strong style="color:var(--bz-info-text)">${icon('info-circle')} Info (${theme})</strong>
            <p>Info has tokens but no fill and no light hue: light info equals the primary-soft recipe;
            dark info is pale periwinkle. Icon shape first, kind word second, tint third.</p>
            <button type="button" data-copy="--bz-info-tint" aria-label="Copy --bz-info-tint">${icon('copy', 16)} ${esc(t.copy)} <code dir="ltr">--bz-info-tint</code></button>
            <button type="button" data-copy="--bz-info-text" aria-label="Copy --bz-info-text">${icon('copy', 16)} ${esc(t.copy)} <code dir="ltr">--bz-info-text</code></button>
          </div>`).join('')}</div></td></tr>`;
    }
    return { shown, html: `<h2>Semantic colour tokens</h2>
      ${shown ? `<div class="fcol-tablewrap"><table>
        <caption>Semantic colour tokens, light and dark</caption>
        <thead><tr><th scope="col">${esc(t.token)}</th><th scope="col">${esc(t.role)}</th>
        <th scope="col">${esc(t.light)}</th><th scope="col">${esc(t.dark)}</th><th scope="col">${esc(t.pairs)}</th></tr></thead>
        <tbody>${body}</tbody></table></div>`
        : `<p><strong>${esc(t.noMatch)}</strong>: <span dir="auto">${esc(state.q)}</span>
           <button type="button" data-clear>${esc(t.clear)}</button></p>`}` };
  };

  const tiers = () => {
    const order = [['--bz-bg', 'Page'], ['--bz-surface', 'Card'], ['--bz-surface-muted', 'Quiet band'],
      ['--bz-surface-inset', 'Well'], ['--bz-surface-raised', 'Raised card'], ['--bz-surface-overlay', 'Modal']];
    const panel = (theme) => `<div class="fcol-panel" style="${pin(theme)};background:var(--bz-bg);color:var(--bz-text)">
      <h3>${theme === 'light' ? esc(t.light) : esc(t.dark)}</h3>
      ${order.slice(0, 4).reduceRight((inner, [name, use]) =>
        `<div class="fcol-tier" style="background:var(${name});color:var(--bz-text)"><code dir="ltr">${name}</code> ${use}
         L* ${R(theme, name) ? lstar(R(theme, name)).toFixed(1) : 'n/a'}${inner}</div>`, '')}
      ${order.slice(4).map(([name, use]) =>
        `<div class="fcol-tier" style="background:var(${name});color:var(--bz-text)"><code dir="ltr">${name}</code> ${use}
         L* ${R(theme, name) ? lstar(R(theme, name)).toFixed(1) : 'n/a'}</div>`).join('')}
      <div class="fcol-strip" aria-hidden="true">${order.map(([name]) =>
        `<div style="background:var(${name});color:var(--bz-text)">${esc(name.replace('--bz-', ''))}<br>L* ${R(theme, name) ? lstar(R(theme, name)).toFixed(1) : 'n/a'}</div>`).join('')}</div></div>`;
    const lm = R('light', '--bz-surface-muted'), ls = R('light', '--bz-surface');
    const dm = R('dark', '--bz-surface-muted'), ds = R('dark', '--bz-surface');
    return `<h2>Surface tiers</h2><div class="fcol-grid2">${panel('light')}${panel('dark')}</div>
      <p>Light elevation lightens toward overlay, with shadow and border carrying the last steps.
      Dark elevation is a lightness ladder; shadow is never the only separator and the overlay edge is
      always <code dir="ltr">--bz-border-strong</code>. Surface-muted reverses direction:
      light L* ${lm ? lstar(lm).toFixed(1) : 'n/a'} against surface ${ls ? lstar(ls).toFixed(1) : 'n/a'};
      dark L* ${dm ? lstar(dm).toFixed(1) : 'n/a'} against surface ${ds ? lstar(ds).toFixed(1) : 'n/a'}.
      Values computed from the resolved tokens above.</p>`;
  };

  const ladder = (theme) => {
    const rows = data.familyFills.map((f) => ({ ...f, c: R(theme, f.token) }))
      .filter((f) => f.c).sort((a, b) => lstar(b.c) - lstar(a.c));
    return `<div><h3>${theme === 'light' ? esc(t.light) : esc(t.dark)}</h3><ol class="fcol-ladder">
      ${rows.map((f, i) => { const next = rows[i + 1];
        const d = next ? Math.abs(lstar(f.c) - lstar(next.c)) : null;
        const floor = theme === 'light' ? 12 : 10;
        return `<li><span>${i + 1}.</span><span class="fcol-fill" style="${pin(theme)};background:var(${f.token});color:var(${f.on});--fcol-on:var(${f.on})">${icon(f.icon, 18)}</span>
          <span>${esc(f.family)} <code dir="ltr">${esc(f.token)}</code> L* ${lstar(f.c).toFixed(1)}
          ${d == null ? '' : `; delta-L to next ${d.toFixed(1)}${d < floor ? ` ${icon('info-circle', 14)} below the ${floor} alternative-state floor — see exemptions` : ''}`}</span></li>`; }).join('')}
      </ol></div>`;
  };
  const rank = () => {
    const claim = (theme, a, b, label) => {
      const ca = R(theme, a), cb = R(theme, b);
      const ok = ca && cb && lstar(ca) < lstar(cb);
      return `<li>${icon(ok ? 'check' : 'error-cross', 16)} ${theme}: ${esc(label)} — <strong>${ok ? t.pass : t.fail}</strong>
        (L* ${ca ? lstar(ca).toFixed(1) : 'n/a'} vs ${cb ? lstar(cb).toFixed(1) : 'n/a'}, computed)</li>`;
    };
    return `<h2>Family rank</h2><p class="fcol-muted">Order computed from resolved L* at render, lightest first, never hard-coded.
      The pale top of the dark ladder is the price of delta-L separation and is an owner design verdict, not a CI fact.</p>
      <div class="fcol-grid2">${ladder('light')}${ladder('dark')}</div>
      <ul>${['light', 'dark'].flatMap((theme) => [
        claim(theme, '--bz-primary', '--bz-success', 'primary darker than success'),
        claim(theme, '--bz-sale', '--bz-danger', 'sale darker than danger'),
        claim(theme, '--bz-warning', '--bz-accent', 'warning deeper than marigold'),
      ]).join('')}</ul>`;
  };

  const pairsSection = () => {
    const rows = pairRows.filter((p) => !state.pairToken || p.fg === state.pairToken || p.bg === state.pairToken)
      .map((p) => ({ p, v: verdict(p) }))
      .sort((a, b) => a.p.theme.localeCompare(b.p.theme) || a.p.class.localeCompare(b.p.class)
        || (a.v.r ?? 99) - (b.v.r ?? 99));
    const sw = (theme, name) => `<span class="fcol-fill" style="width:24px;height:24px;${pin(theme)};background:var(${name})" aria-hidden="true"></span>`;
    return `<h2 data-pairs-h>Declared contrast pairs</h2>
      <p>Text floor 4.5, non-text floor 3.0. Ratios computed at runtime from resolved values.
      A pair not listed here is not a declared pair and must not be used.
      ${state.pairToken ? `Pairs involving <code dir="ltr">${esc(state.pairToken)}</code>
        <button type="button" data-clearpairs>Clear</button>` : ''}</p>
      <div class="fcol-tablewrap fcol-pairwrap"><table><caption>Declared contrast pairs, tightest first per theme and class</caption>
      <thead><tr><th scope="col">Foreground</th><th scope="col">Background</th><th scope="col">Theme</th>
      <th scope="col">Class and floor</th><th scope="col">Computed ratio</th><th scope="col">Verdict</th></tr></thead>
      <tbody>${rows.map(({ p, v }) => `<tr><td>${sw(p.theme, p.fg)} <code dir="ltr">${esc(p.fg)}</code></td>
        <td>${sw(p.theme, p.bg)} <code dir="ltr">${esc(p.bg)}</code></td><td>${p.theme}</td>
        <td>${p.class} ${p.class === 'text' ? '4.5' : '3.0'}</td>
        <td dir="ltr">${v.r == null ? 'n/a' : v.r.toFixed(2)}</td>
        <td><span class="fcol-chip ${v.cls}">${icon(v.ic, 14)} ${esc(v.word)}</span></td></tr>`).join('')}
      </tbody></table></div>
      <h3>Banned combinations</h3><ul>${data.banned.map((b) =>
        `<li>${icon('error-cross', 16)} <strong>Do not use:</strong> ${esc(b)}</li>`).join('')}</ul>`;
  };

  const categories = () => {
    const grid = (theme) => {
      const ls = data.categoryRecipes.map((r) => R(theme, `cat:${r.family}`)).filter(Boolean).map(lstar);
      return `<div><h3>${theme === 'light' ? esc(t.light) : esc(t.dark)}</h3>
        <p class="fcol-muted">Band L* ${Math.min(...ls).toFixed(1)} to ${Math.max(...ls).toFixed(1)},
        span ${(Math.max(...ls) - Math.min(...ls)).toFixed(1)} (computed). Icon in
        <code dir="ltr">${theme === 'light' ? '--bz-primary-text' : '--bz-text'}</code>, label in
        <code dir="ltr">--bz-text</code>. No category may look more important than another;
        tints never encode state, price, stock or selection.</p>
        <div class="fcol-tiles">${data.categoryRecipes.map((r, i) => {
          const c = R(theme, `cat:${r.family}`), tx = R(theme, '--bz-text');
          return `<div class="fcol-tile" style="${pin(theme)};background:${r[theme]};color:var(--bz-text);
            ${i === 0 ? 'box-shadow:0 0 0 2px var(--bz-border-strong)' : ''}">
            <strong>${esc(r.family)}</strong>${i === 0 ? ` ${icon('check', 16)} <span>Selected</span>` : ''}
            <br><span class="fcol-mono" dir="ltr">${r.keys.map(esc).join(', ')}</span>
            <br>L* ${c ? lstar(c).toFixed(1) : 'n/a'} · text ratio ${c && tx ? ratio(tx, c).toFixed(2) : 'n/a'} (computed)
            <br><span class="fcol-muted">Recipe, not a token — nothing to copy.</span></div>`; }).join('')}
        </div><p class="fcol-muted">Selected is ring, check and weight. Never a stronger tint.</p></div>`;
    };
    return `<h2>Category tints</h2><p>Recipes, not tokens: ${catKeys} category keys share
      ${data.categoryRecipes.length} hue families. An unknown category key gets no tint
      (surface-muted) and the categories icon; no hue is invented to fill a gap.</p>
      <div class="fcol-grid2">${grid('light')}${grid('dark')}</div>`;
  };

  const banner = (theme, kind, sim) => {
    const conf = { success: ['check-disc', 'Success', '--bz-success-tint', '--bz-success-text'],
      warning: ['warning-triangle', 'Warning', '--bz-warning-tint', '--bz-warning-text'],
      danger: ['error-cross', 'Danger', '--bz-danger-tint', '--bz-danger-text'],
      info: ['info-circle', 'Info', '--bz-info-tint', '--bz-info-text'] }[kind];
    const bg = simulate(R(theme, conf[2]), sim), edge = simulate(R(theme, conf[3]), sim);
    const tx = simulate(R(theme, '--bz-text'), sim);
    return `<div class="fcol-banner" style="background:${bg ? cssColour(bg) : 'transparent'};
      border-color:${edge ? cssColour(edge) : 'currentColor'};color:${tx ? cssColour(tx) : 'inherit'}">
      <span style="color:${edge ? cssColour(edge) : 'inherit'}">${icon(conf[0], 20)}</span>
      <span><strong>${conf[1]}</strong> — icon shape and word carry the state when hue collapses.</span></div>`;
  };
  const simulation = () => {
    const sim = state.sim;
    const famGrid = (theme) => `<div><h3>${theme === 'light' ? esc(t.light) : esc(t.dark)}</h3>
      <div class="fcol-tiles">${data.familyFills.map((f) => {
        const c = R(theme, f.token), on = R(theme, f.on);
        const sc = simulate(c, sim), so = simulate(on, sim);
        return `<div class="fcol-tile" style="background:var(--bz-surface);color:var(--bz-text)">
          <strong>${esc(f.family)}</strong><br><code dir="ltr">${esc(f.token)}</code>
          <div class="fcol-mini" style="background:${c ? cssColour(c) : 'transparent'};color:${on ? cssColour(on) : 'inherit'};--fcol-on:${on ? cssColour(on) : 'inherit'}">${icon(f.icon, 18)} Original L* ${c ? lstar(c).toFixed(1) : 'n/a'}</div>
          <div class="fcol-mini" style="background:${sc ? cssColour(sc) : 'transparent'};color:${so ? cssColour(so) : 'inherit'};--fcol-on:${so ? cssColour(so) : 'inherit'}">${icon(f.icon, 18)} ${esc(sim)} L* ${sc ? lstar(sc).toFixed(1) : 'n/a'}</div></div>`; }).join('')}
      </div></div>`;
    const minima = data.criticalPairs.map(([fg, bg]) => ['light', 'dark'].map((theme) => {
      const a = simulate(R(theme, fg), sim), b = simulate(R(theme, bg), sim);
      const known = fg === '--bz-on-danger' && theme === 'dark';
      const r = a && b ? ratio(a, b) : null;
      const word = known ? t.nonText : (r != null && r >= 4.5 ? t.pass : t.fail);
      return `<tr><td><code dir="ltr">${esc(fg)}</code> on <code dir="ltr">${esc(bg)}</code></td><td>${theme}</td>
        <td dir="ltr">${r == null ? 'n/a' : r.toFixed(2)}</td>
        <td><span class="fcol-chip ${word === t.fail ? 'fcol-bad' : ''}">${icon(word === t.pass ? 'check' : word === t.fail ? 'error-cross' : 'warning-triangle', 14)} ${esc(word)}</span></td></tr>`;
    }).join('')).join('');
    return `<h2>Colour-vision simulation</h2>
      <p>Method: Machado dichromacy matrices at severity 1.0 in linear RGB, computed per token from
      resolved values; achromatopsia as equal-luminance grey. Severity 1.0 is the worst case for its
      cone family; anomalous trichromacy is reviewed on CI contact sheets, not simulated here.
      Simulation is a design check, not a substitute for testing with colour-blind users:
      icon, word, lightness, hue last is what carries state.
      ${sim !== 'none' ? '<strong>Simulation applies to this section only; the token table shows true colour.</strong>' : ''}</p>
      ${sim === 'none' ? `<div class="fcol-grid2">${famGrid('light')}${famGrid('dark')}</div>`
        : `<div class="fcol-grid2">${famGrid('light')}${famGrid('dark')}</div>
           <h3>Semantic banners, simulated</h3><div class="fcol-grid2">
           ${['light', 'dark'].map((theme) => `<div><h3>${theme}</h3>
             ${['success', 'warning', 'danger', 'info'].map((k) => banner(theme, k, sim)).join('')}</div>`).join('')}</div>
           <h3>Commerce states, simulated</h3>
           <p>${['--bz-success-text', '--bz-warning-text', '--bz-danger-text'].map((n, i) => {
             const c = simulate(R('light', n), sim);
             return `<span class="fcol-chip" style="color:${c ? cssColour(c) : 'inherit'}">${icon(['check-disc', 'warning-triangle', 'error-cross'][i], 16)} ${['In stock', 'Low stock', 'Out of stock'][i]}</span>`; }).join(' ')}
             <span class="fcol-chip">${icon('percent', 16)} Sale percent as text</span>
             <span class="fcol-chip">${icon('heart-fill', 16)} Saved, filled heart plus label</span>
             <span class="fcol-chip">${icon('star-fill', 16)} 4.6 rating numeral beside stars</span></p>
           <h3>Simulated contrast minima (critical pairs, computed)</h3>
           <div class="fcol-tablewrap fcol-pairwrap"><table><caption>Critical pairs under ${esc(sim)}</caption>
           <thead><tr><th scope="col">Pair</th><th scope="col">Theme</th><th scope="col">Simulated ratio</th><th scope="col">Verdict</th></tr></thead>
           <tbody>${minima}</tbody></table></div>`}
      <h3>Named exemptions</h3>
      <div class="fcol-tablewrap"><table><caption>Exemptions with their non-colour cues; delta-L computed live</caption>
      <thead><tr><th scope="col">ID</th><th scope="col">Pair</th><th scope="col">Theme</th><th scope="col">Delta-L</th><th scope="col">Non-colour cues</th></tr></thead>
      <tbody>${data.exemptions.map((x) => { const a = R(x.theme, x.a), b = R(x.theme, x.b);
        return `<tr><td>${esc(x.id)}</td><td><code dir="ltr">${esc(x.a)}</code> / <code dir="ltr">${esc(x.b)}</code></td>
        <td>${x.theme}</td><td dir="ltr">${a && b ? Math.abs(lstar(a) - lstar(b)).toFixed(1) : 'n/a'}</td>
        <td>${x.cues.map(esc).join('; ')}</td></tr>`; }).join('')}</tbody></table></div>`;
  };

  const doDont = () => {
    const items = [
      ['Price in text colour, was-price muted with label and strikethrough.', 'Price in sale or success colour.'],
      ['One sale chip per card with percent text.', 'Sale colour on countdown, stock or error.'],
      ['Marigold stars with stroke and numeral.', 'Marigold badge, button or price.'],
      ['Semantic banner with icon, kind word, tint and -text edge.', 'Tint alone, or fill as body text.'],
      ['COD and info on primary-soft or info-tint with icon and word.', 'A blue info hue, or primary fill for calm states.'],
      ['Control boundary in border-strong, divider in border.', 'Hairline border around an input.'],
      ['Saved as filled heart plus label.', 'Danger-red heart, or colour-only toggle.'],
      ['Selected chip with ring, check and weight.', 'Tint change alone, or category tint as selection.'],
    ];
    return `<h2>Do and do not</h2>${items.map(([doText, dontText]) => `<div class="fcol-grid2">
      <div class="fcol-do"><h3>${icon('check-disc')} Do</h3><p>${esc(doText)}</p>
        ${['light', 'dark'].map((theme) => `<div class="fcol-mini" style="${pin(theme)};background:var(--bz-surface);color:var(--bz-text)">${theme}: <strong>Price in text</strong> <span style="color:var(--bz-text-muted)"><s>was-price</s></span> <span class="fcol-chip" style="background:var(--bz-sale);color:var(--bz-on-sale)">${icon('percent', 14)} percent</span></div>`).join('')}</div>
      <div class="fcol-dont"><h3>${icon('error-cross')} Do not</h3><p>${esc(dontText)}</p>
        ${['light', 'dark'].map((theme) => `<div class="fcol-mini" style="${pin(theme)};background:var(--bz-surface);color:var(--bz-sale)">${theme}: price in sale colour, no label cue</div>`).join('')}</div>
    </div>`).join('')}`;
  };

  const notes = () => `<h2>Host override and forced colours</h2>
    <p>Hosts may override semantic tokens; soft tints derived by color-mix follow the override and
    contrast guarantees lapse until the host revalidates against the declared pair list above.
    The fallback-literal path does not follow overrides. This page pins the canonical values from
    the data file, so a host override is not reflected in these specimens — that is stated, not hidden.</p>
    <p>Swatches keep their colour in forced-colors mode because colour is the content here;
    components do not. Chrome follows system colours, verdicts remain words with icons, and the
    do / do-not distinction is solid versus dashed framing as well as wording.</p>
    <p>Copying copies the token name or its <code dir="ltr">var()</code> reference only — never a
    resolved value. Resolved values shown under swatches are read back with
    <code dir="ltr">getComputedStyle</code> from the pinned scopes and are display text, not a
    second source of truth and not copyable artefacts.</p>`;

  const fillValues = () => {
    for (const td of root.querySelectorAll('[data-cell]')) {
      const c = R(td.dataset.theme, td.dataset.cell);
      const out = td.querySelector('[data-val]');
      if (!c) { out.innerHTML = `${icon('error-cross', 14)} ${esc(t.unresolved)}`; continue; }
      out.textContent = `${channelText(c)} · L* ${lstar(c).toFixed(1)}`;
    }
  };

  const renderGroups = () => {
    el('[data-groups]').innerHTML = [{ key: 'all', label: t.all, labelBn: t.all }, ...data.groups]
      .map((g) => `<button type="button" data-group="${g.key}" aria-pressed="${state.group === g.key}">
        ${state.group === g.key ? icon('check', 14) : ''}<span>${esc(groupLabel(g))}</span></button>`).join('');
  };
  const render = () => {
    renderGroups();
    el('[data-simnote]').textContent = SIM_NOTE[state.sim];
    const table = tokenTable();
    el('[data-main]').innerHTML = table.html + tiers() + rank() + pairsSection()
      + categories() + simulation() + doDont() + notes();
    fillValues();
    el('[data-resultcount]').textContent = `${table.shown} ${t.results}`;
    syncUrl();
  };
  render();
  if (state.section) {
    const slug = state.section.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const heading = [...root.querySelectorAll('h2')].find((h) =>
      h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
      || h.textContent.toLowerCase().startsWith(slug.replaceAll('-', ' ')));
    heading?.scrollIntoView({ block: 'start' });
  }

  /* ---- interactions (patch state, never steal focus) ---- */
  let copyTimer = null, lastCopyBtn = null;
  const onClick = async (ev) => {
    const groupBtn = ev.target.closest('[data-group]');
    if (groupBtn) { state.group = groupBtn.dataset.group; render(); live(`${el('[data-resultcount]').textContent}`); return; }
    if (ev.target.closest('[data-clear]')) { state.q = ''; el('[data-q]').value = ''; render(); el('[data-q]').focus(); return; }
    if (ev.target.closest('[data-clearpairs]')) { state.pairToken = ''; render(); return; }
    const more = ev.target.closest('[data-morepairs]');
    if (more) { state.pairToken = more.dataset.morepairs; render();
      el('[data-pairs-h]')?.scrollIntoView({ block: 'start' }); return; }
    const btn = ev.target.closest('[data-copy]');
    if (!btn) return;
    const name = btn.dataset.copy;
    const text = state.copy === 'var' ? `var(${name})` : name;
    const original = btn.innerHTML;
    if (lastCopyBtn && lastCopyBtn !== btn && lastCopyBtn.dataset.orig) {
      lastCopyBtn.innerHTML = lastCopyBtn.dataset.orig; delete lastCopyBtn.dataset.orig;
    }
    clearTimeout(copyTimer);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      btn.dataset.orig = original; lastCopyBtn = btn;
      btn.innerHTML = `${icon('check', 16)} ${esc(t.copied)}`;
      live(`${t.copied} ${text}`);
      copyTimer = setTimeout(() => { btn.innerHTML = original; delete btn.dataset.orig; }, 2000);
    } catch {
      btn.dataset.orig = original; lastCopyBtn = btn;
      btn.innerHTML = `${icon('warning-triangle', 16)} ${esc(t.copyFail)}`;
      live(`${t.copyFail}: ${text}`);
      btn.insertAdjacentHTML('afterend',
        `<input type="text" readonly dir="ltr" data-copyfallback value="${esc(text)}" aria-label="${esc(text)}">`);
      const field = btn.nextElementSibling;
      field.focus(); field.select();
      field.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { field.remove(); btn.innerHTML = original; btn.focus(); }
      });
    }
  };
  const onInput = (ev) => {
    if (ev.target.matches('[data-q]')) { state.q = ev.target.value; render();
      const q = el('[data-q]'); if (document.activeElement !== q) q.focus(); }
  };
  const onChange = (ev) => {
    if (ev.target.matches('[data-copyfmt]')) { state.copy = ev.target.value; syncUrl(); live(`Copy format: ${state.copy === 'var' ? 'var()' : 'Name'}`); }
    if (ev.target.matches('[data-sim]')) { state.sim = ev.target.value; render(); live(SIM_NOTE[state.sim]); }
  };
  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  return () => {
    clearTimeout(copyTimer);
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.innerHTML = '';
  };
}
export default mount;
