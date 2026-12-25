/**
 * BazaarUI showcase — Foundations: Icons (contact sheet).
 * Route: #/foundations/icons (query keys per reconciliation s6: q, ns, size, mode).
 *
 * Everything rendered here is generated from ../data/icons.json at runtime:
 * cards, counts, family sections, filter options, pairs and the flip registry
 * are computed from the entries, never typed. Copy affordances copy the key
 * string only — never SVG markup or path data. Hashes are SHA-256 of
 * viewBox + "\n" + normalised body, computed in the browser at display time.
 * Zero emoji, custom inline SVG only, no external resources.
 * Specs: showcase-foundations-icons.md, icon-manifest-contact-sheet.md,
 * system-token-icon-reconciliation.md s5-s6, apply-rulings R-05.
 */

const GROUP_ORDER = [
  ['core-nav', 'Core — navigation and commerce',
   'Destination and commerce glyphs. Outline is the resting state; filled means current or saved. Judge silhouettes against each other — they co-occur in the header and bottom navigation.'],
  ['core-actions', 'Core — actions',
   'Verb glyphs for controls. The accessible name lives on the control; the icon is decorative. Directional verbs flip in RTL; vertical and rotational verbs keep.'],
  ['status', 'Status and feedback',
   'Shape first, word second, lightness third, hue last. A status icon never appears without its visible word, and never by colour alone.'],
  ['media', 'Media and viewer',
   'Viewer and transport glyphs. Transport never flips in RTL — play points the way media plays, not the way text reads.'],
  ['category', 'Category',
   'One glyph per category, always beside the category name. Tint is decoration; the silhouette and the word carry the meaning.'],
  ['payment', 'Payment',
   'Generic marks only — no brand letters, no logos, no brand colours. The host label names the provider in plain text; the mark never flips.'],
  ['trust', 'Trust',
   'A trust claim renders only with guarantor, scope, limit and remedy in text. These glyphs and spots support a claim; they never make one alone.'],
  ['empty', 'Empty-state scenes',
   'Scenes for the empty kinds. The scene is decorative; heading, cause and actions carry the message. Dashed means the missing thing.'],
  ['product', 'Product art',
   'Illustration, never photography. Art sits beside the product name with disclosure; it is never presented as a photo of the item.'],
  ['promo', 'Promo illustration',
   'Campaign art selected by the structured claim kind, never by ad hoc choice. No claim, no scene — a neutral banner is text-only.'],
];
const SIZES = [14, 16, 18, 20, 22, 24, 28, 32];
const STRIP = [16, 20, 24, 32];

const esc = (v) => String(v ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const CSS = `
.fi-root{--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted-bg:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));--_overlay:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_sale:var(--bz-sale,light-dark(#7C1D2E,#AD4269));--_sale-soft:var(--bz-sale-soft,light-dark(#F2E7E3,#3B242A));--_saved:var(--bz-saved,light-dark(#5E2B7A,#FFA6D1));
--_success:var(--bz-success,light-dark(#3F822C,#81F135));--_accent:var(--bz-accent,light-dark(#F0A202,#FFC31F));
--_star-stroke:var(--bz-star-stroke,light-dark(#8A5A00,#BC770F));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger:var(--bz-danger,light-dark(#B3261E,#ED412B));--_on-danger:var(--bz-on-danger,light-dark(#FFFFFF,#200400));
--_focus:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_period-spinner:900ms;--_ease-linear:linear;
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",sans-serif);
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
color:var(--_text);font-family:var(--_font);container-type:inline-size;container-name:bz-panel;max-width:1280px;margin:0 auto;padding:var(--bz-space-6);box-sizing:border-box}
.fi-root *{box-sizing:border-box}
.fi-root :focus-visible{outline:3px solid var(--_focus);outline-offset:2px;border-radius:4px}
.fi-crumb{font-size:0.8125rem;color:var(--_text-muted);margin:0 0 var(--bz-space-2)}
.fi-root h1{font-size:1.75rem;line-height:2.25rem;margin:0 0 var(--bz-space-4)}
.fi-law{font-size:1rem;line-height:1.5rem;max-width:72ch;margin:0 0 var(--bz-space-6)}
.fi-counts{display:flex;gap:var(--bz-space-4);flex-wrap:wrap;margin:0 0 var(--bz-space-4);padding:0;list-style:none}
.fi-counts li,.fi-chip{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-height:28px;padding:var(--bz-space-1) calc(var(--bz-space-4) + var(--bz-space-1));
border-radius:999px;background:var(--_muted-bg);font-size:0.8125rem;color:var(--_text)}
.fi-counts button{color:var(--_primary-text);background:none;border:0;font:inherit;font-weight:600;cursor:pointer;min-height:44px;padding:0 var(--bz-space-1)}
.fi-src{font-family:var(--_mono);font-size:0.8125rem;color:var(--_text-muted);margin:0 0 var(--bz-space-7);overflow-wrap:anywhere}
.fi-toolbar{position:sticky;inset-block-start:0;z-index:5;background:var(--_surface);border:1px solid var(--_border);
border-radius:16px;padding:var(--bz-space-5);display:flex;flex-wrap:wrap;gap:var(--bz-space-5);align-items:end;margin-block-end:var(--bz-space-6)}
.fi-field{display:flex;flex-direction:column;gap:var(--bz-space-2);font-size:0.8125rem;color:var(--_text-muted);flex:1 1 160px;min-width:0}
.fi-field input,.fi-field select{width:100%;min-width:0;max-width:100%;min-height:44px;border:1px solid var(--_border-strong);border-radius:12px;
background:var(--_inset);color:var(--_text);padding:var(--bz-space-4) var(--bz-space-5);font:inherit;font-size:max(1rem,0.9375rem)}
.fi-search{flex:1 1 220px}
.fi-seg{display:flex;border:1px solid var(--_border-strong);border-radius:12px;overflow:hidden}
.fi-seg button{min-height:44px;min-width:44px;padding:var(--bz-space-4) var(--bz-space-5);border:0;background:var(--_surface);
color:var(--_text);font:inherit;font-size:0.875rem;cursor:pointer}
.fi-seg button[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);
font-weight:700;box-shadow:inset 0 0 0 2px var(--_primary)}
.fi-btn{min-height:44px;padding:var(--bz-space-4) calc(var(--bz-space-5) + var(--bz-space-1));border:1px solid var(--_border-strong);border-radius:12px;
background:var(--_surface);color:var(--_text);font:inherit;font-size:0.875rem;cursor:pointer;
display:inline-flex;align-items:center;gap:var(--bz-space-4);justify-content:center}
.fi-btn[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);font-weight:700}
.fi-summary{font-size:0.875rem;color:var(--_text-muted);margin:0 0 var(--bz-space-7)}
.fi-group{margin:0 0 calc(var(--bz-space-9) + var(--bz-space-2))}
.fi-group-head{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;margin-block-end:var(--bz-space-2)}
.fi-group h2{font-size:1.375rem;line-height:1.75rem;margin:0}
.fi-group-law{color:var(--_text-muted);font-size:0.875rem;line-height:1.3125rem;max-width:88ch;margin:0 0 calc(var(--bz-space-5) + var(--bz-space-1))}
.fi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(168px,100%),1fr));gap:var(--bz-space-5);
list-style:none;margin:0;padding:0}
.fi-grid-scene{grid-template-columns:repeat(auto-fill,minmax(min(248px,100%),1fr))}
.fi-card{background:var(--_raised);border:1px solid var(--_border);border-radius:16px;padding:var(--bz-space-5);
display:flex;flex-direction:column;gap:var(--bz-space-4);min-width:0}
.fi-card:hover{border-color:var(--_border-strong)}
.fi-spec{position:relative;height:112px;border-radius:12px;display:flex;align-items:center;
justify-content:center;overflow:hidden;background:var(--_surface);color:var(--_text)}
.fi-spec-scene{height:auto;aspect-ratio:1/1;max-height:240px}
.fi-spec-wide{aspect-ratio:3/2;max-height:none}
.fi-spec-slim{aspect-ratio:3/1;max-height:none}
.fi-spec[data-surface="dark"]{color-scheme:dark;
--bz-surface:#1E1C1A;--bz-surface-muted:#272421;--bz-surface-inset:#0F0E0C;--bz-text:#F7ECDE;
--bz-text-muted:#CDBFAC;--bz-border-strong:#958A7A;--bz-primary:#1DA3C2;--bz-primary-soft:#1E3438;
--bz-primary-text:#41CBEB;--bz-sale:#AD4269;--bz-saved:#FFA6D1;--bz-success:#81F135;
--bz-accent:#FFC31F;--bz-star-stroke:#BC770F;--bz-danger:#ED412B;--bz-on-danger:#200400;
background:var(--bz-surface);color:var(--bz-text)}
.fi-spec[data-surface="light"]{color-scheme:light;
--bz-surface:#FFFDF7;--bz-surface-muted:#F0E7D3;--bz-surface-inset:#EAE0C9;--bz-text:#1D2A23;
--bz-text-muted:#4C5A50;--bz-border-strong:#776F5C;--bz-primary:#09555B;--bz-primary-soft:#DCEEE9;
--bz-primary-text:#06444A;--bz-sale:#7C1D2E;--bz-saved:#5E2B7A;--bz-success:#3F822C;
--bz-accent:#F0A202;--bz-star-stroke:#8A5A00;--bz-danger:#B3261E;--bz-on-danger:#FFFFFF;
background:var(--bz-surface);color:var(--bz-text)}
.fi-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%;height:100%}
.fi-split>div{display:flex;align-items:center;justify-content:center;overflow:hidden;height:100%}
.fi-grey .fi-spec svg{filter:grayscale(1)}
.fi-rtl-mini{position:absolute;inset-inline-end:var(--bz-space-3);inset-block-end:var(--bz-space-3);width:40px;height:40px;border-radius:10px;
background:var(--_inset);color:var(--_text);display:flex;flex-direction:column;align-items:center;
justify-content:center;font-size:0.6875rem;line-height:1;gap:calc(var(--bz-space-1) / 2)}
[dir="rtl"] .fi-icon[data-flip]{transform:scaleX(-1)}
.fi-strip{display:flex;align-items:flex-end;gap:calc(var(--bz-space-5) + var(--bz-space-1));min-height:44px;padding:var(--bz-space-3) var(--bz-space-4);border-radius:10px;
background:var(--_inset);color:var(--_text)}
.fi-strip figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:var(--bz-space-1)}
.fi-strip figcaption{font-size:0.6875rem;color:var(--_text-muted)}
.fi-strip figure[data-on="1"] figcaption{font-weight:700;color:var(--_primary-text);
box-shadow:0 2px 0 var(--_primary)}
.fi-key{font-family:var(--_mono);font-size:0.875rem;overflow-wrap:anywhere}
.fi-key mark{background:var(--_primary-soft);color:inherit}
.fi-chips{display:flex;flex-wrap:wrap;gap:var(--bz-space-3)}
.fi-chip{font-size:0.6875rem;min-height:22px;padding:calc(var(--bz-space-1) / 2) var(--bz-space-4)}
.fi-chip-warn{background:var(--_warning-tint);color:var(--_warning-text);font-weight:700}
.fi-matched{font-size:0.75rem;color:var(--_text-muted)}
.fi-actions{display:flex;gap:var(--bz-space-4);margin-top:auto}
.fi-actions .fi-btn{flex:1;padding:var(--bz-space-4) var(--bz-space-3)}
.fi-copy{color:var(--_primary-text);font-weight:600}
.fi-hash{font-family:var(--_mono);font-size:0.6875rem;color:var(--_text-muted);overflow-wrap:anywhere}
.fi-missing{display:flex;flex-direction:column;align-items:center;gap:var(--bz-space-3);color:var(--_text-muted);
font-size:0.8125rem;text-align:center;padding:var(--bz-space-5)}
.fi-variant{display:flex;gap:var(--bz-space-3)}
.fi-variant button{flex:1;min-height:44px;border:1px solid var(--_border-strong);border-radius:10px;
background:var(--_surface);color:var(--_text);font:inherit;font-size:0.8125rem;cursor:pointer;text-transform:capitalize}
.fi-variant button[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);font-weight:700}
.fi-detail{position:fixed;inset-inline-end:0;inset-block-start:0;height:100dvh;width:min(440px,100%);z-index:50;
background:var(--_overlay);color:var(--_text);border-inline-start:1px solid var(--_border-strong);
overflow:auto;padding:var(--bz-space-7);box-shadow:-8px 0 32px rgb(0 0 0/.25)}
.fi-detail h2{font-family:var(--_mono);font-size:1.25rem;margin:0;overflow-wrap:anywhere}
.fi-detail-head{display:flex;justify-content:space-between;align-items:start;gap:var(--bz-space-5)}
.fi-cells{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:calc(var(--bz-space-4) + var(--bz-space-1));margin:calc(var(--bz-space-5) + var(--bz-space-1)) 0}
.fi-cell{border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-5);display:flex;flex-direction:column;
align-items:center;gap:var(--bz-space-4);font-size:0.75rem;color:var(--_text-muted);background:var(--_surface)}
.fi-cell .fi-spec{width:100%}
.fi-meta{width:100%;border-collapse:collapse;font-size:0.875rem;margin:calc(var(--bz-space-5) + var(--bz-space-1)) 0}
.fi-meta th,.fi-meta td{text-align:start;padding:calc(var(--bz-space-3) + var(--bz-space-1) / 2) var(--bz-space-4);border-bottom:1px solid var(--_border);vertical-align:top}
.fi-meta th{color:var(--_text-muted);font-weight:600;width:38%}
.fi-sizes{display:flex;align-items:flex-end;gap:var(--bz-space-5);flex-wrap:wrap;padding:var(--bz-space-5);border-radius:12px;
background:var(--_inset);color:var(--_text)}
.fi-sizes figure{margin:0;text-align:center;font-size:0.6875rem;color:var(--_text-muted)}
.fi-table{width:100%;border-collapse:collapse;font-size:0.875rem}
.fi-table th,.fi-table td{padding:var(--bz-space-4);border-bottom:1px solid var(--_border);text-align:start;vertical-align:middle}
.fi-pair-row{display:flex;flex-wrap:wrap;gap:var(--bz-space-6);align-items:center;padding:var(--bz-space-5);border:1px solid var(--_border);
border-radius:14px;margin-block-end:calc(var(--bz-space-4) + var(--bz-space-1));background:var(--_raised)}
.fi-explain{border:1px solid var(--_border);border-radius:16px;padding:var(--bz-space-6);margin-block-end:var(--bz-space-8);background:var(--_raised)}
.fi-explain summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer;font-size:1.0625rem}
.fi-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:var(--bz-space-7)}
.fi-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.fi-test-input{min-height:44px;width:100%;border:1px solid var(--_border-strong);border-radius:10px;
padding:var(--bz-space-4) calc(var(--bz-space-4) + var(--bz-space-1));font:inherit;background:var(--_inset);color:var(--_text)}
.fi-error{border:1px solid var(--_danger);border-radius:16px;padding:var(--bz-space-7)}
.fi-scene-svg{width:100%;height:100%;display:block}
/* empty-scene B token classes (empty-scenes-b s2, exact bindings) */
.fi-root .bz-e-tint{fill:var(--bz-primary-soft,#DCEEE9)}
.fi-root .bz-e-line{fill:none;stroke:var(--bz-primary-text,#06444A);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.fi-root .bz-e-miss{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6}
.fi-root .bz-e-paper-line{fill:var(--bz-surface,#FFFDF7);stroke:var(--bz-primary-text,#06444A);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.fi-root .bz-e-dot{fill:var(--bz-primary-text,#06444A)}
.fi-root .bz-e-dot-miss{fill:var(--bz-border-strong,#776F5C)}
.fi-root .bz-e-star{fill:var(--bz-accent,#F0A202);stroke:var(--bz-star-stroke,#8A5A00);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.fi-root .bz-e-generic{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:12 9}
.fi-root .bz-e-danger{fill:var(--bz-danger,#B3261E)}
.fi-root .bz-e-cross{fill:none;stroke:var(--bz-on-danger,#FFFFFF);stroke-width:3.6;stroke-linecap:round}
/* promo/trust illustration classes (promo-illustration s7.2, exact) */
.fi-root .pa-stage{fill:var(--bz-primary-soft,#DCEEE9)}
.fi-root .pa-notch{fill:var(--bz-primary-soft,#DCEEE9)}
.fi-root .pa-paper{fill:var(--bz-surface,#FFFDF7)}
.fi-root .pa-muted{fill:var(--bz-surface-muted,#F0E7D3)}
.fi-root .pa-solid{fill:var(--bz-primary,#09555B)}
.fi-root .pa-wallet{fill:var(--bz-primary,#09555B);stroke:var(--bz-text,#1D2A23);stroke-width:5;stroke-linejoin:round}
.fi-root .pa-awning{fill:var(--bz-primary,#09555B);stroke:var(--bz-text,#1D2A23);stroke-width:5;stroke-linejoin:round}
.fi-root .pa-seal{fill:var(--bz-primary-soft,#DCEEE9);stroke:var(--bz-primary,#09555B);stroke-width:3.5}
.fi-root .pa-ink5{stroke:var(--bz-text,#1D2A23);stroke-width:5;stroke-linejoin:round}
.fi-root .pa-ink4{stroke:var(--bz-text,#1D2A23);stroke-width:4;stroke-linejoin:round}
.fi-root .pa-sale7{stroke:var(--bz-sale,#7C1D2E);stroke-width:7;stroke-linejoin:round}
.fi-root .pa-sale5{stroke:var(--bz-sale,#7C1D2E);stroke-width:5;stroke-linejoin:round}
.fi-root .pa-sale-dot{fill:var(--bz-sale,#7C1D2E)}
.fi-root .pa-inner{fill:none;stroke:var(--bz-primary-text,#06444A);stroke-width:3.5;stroke-linecap:round}
.fi-root .pa-floor{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:7;stroke-linecap:round}
.fi-root .pa-floor-slim,.fi-root .pa-floor-trust{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:4;stroke-linecap:round}
.fi-root .pa-wave{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:5;stroke-linecap:round}
.fi-root .pa-detail,.fi-root .pa-detail-rect{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:3.5;stroke-linecap:round}
.fi-root .pa-detail-trust{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:3;stroke-linecap:round}
.fi-root .pa-string,.fi-root .pa-hook{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:3.5;stroke-linecap:round}
.fi-root .pa-hanger{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:5;stroke-linecap:round}
.fi-root .pa-post{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:6;stroke-linecap:round}
.fi-root .pa-post-slim{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:4;stroke-linecap:round}
.fi-root .pa-counter{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:7;stroke-linecap:round}
.fi-root .pa-counter-slim{fill:none;stroke:var(--bz-text,#1D2A23);stroke-width:4;stroke-linecap:round}
.fi-root .pa-pocket{fill:none;stroke:var(--bz-surface,#FFFDF7);stroke-width:3.5;stroke-linecap:round}
.fi-root .pa-band{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:10}
.fi-root .pa-band-slim{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:6}
.fi-root .pa-stitch{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:3;stroke-dasharray:7 6}
.fi-root .pa-perf{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:3.5;stroke-dasharray:2 9;stroke-linecap:round}
.fi-root .pa-perf-slim{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}
.fi-root .pa-return-arc,.fi-root .pa-return-head{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.fi-root .pa-coin-ring{fill:none;stroke:var(--bz-primary,#09555B);stroke-width:3}
/* product-art classes (product-art s5/s9.4; pa-t1..t6 retired --bz-cat tokens
   are bound to semantic tints here, decorative only) */
.fi-root .pa-arch{fill:none;stroke:var(--bz-border-strong,#776F5C);stroke-width:4}
.fi-root .pa-ground{fill:var(--bz-surface-inset,#EAE0C9)}
.fi-root .pa-f-paper{fill:var(--bz-surface,#FFFDF7)}
.fi-root .pa-f-soft{fill:var(--bz-primary-soft,#DCEEE9)}
.fi-root .pa-f-primary{fill:var(--bz-primary,#09555B)}
.fi-root .pa-f-success{fill:var(--bz-success,#3F822C)}
.fi-root .pa-f-saved{fill:var(--bz-saved,#5E2B7A)}
.fi-root .pa-f-muted{fill:var(--bz-surface-muted,#F0E7D3)}
.fi-root .pa-f-inset{fill:var(--bz-surface-inset,#EAE0C9)}
.fi-root .pa-f-none{fill:none}
.fi-root .pa-o6,.fi-root .pa-o4,.fi-root .pa-od{stroke-linecap:round;stroke-linejoin:round}
.fi-root .pa-o6{stroke:var(--bz-text,#1D2A23);stroke-width:6}
.fi-root .pa-o4{stroke:var(--bz-text,#1D2A23);stroke-width:4}
.fi-root .pa-od{stroke:var(--bz-text-muted,#4C5A50);stroke-width:2.5}
.fi-root .pa-dot{fill:var(--bz-text,#1D2A23);stroke:none}
.fi-root .pa-t0{fill:var(--bz-surface-muted,#F0E7D3)}
.fi-root .pa-t1{fill:var(--bz-warning-tint,#F6E7C8)}
.fi-root .pa-t2{fill:var(--bz-success-tint,#E2EFD8)}
.fi-root .pa-t3{fill:var(--_sale-soft)}
.fi-root .pa-t4{fill:var(--bz-saved-soft,#ECE4E8)}
.fi-root .pa-t5{fill:var(--bz-info-tint,#DCEEE9)}
.fi-root .pa-t6{fill:var(--bz-primary-soft,#DCEEE9)}
@container bz-panel (min-width:768px){.fi-root{padding:var(--bz-space-8)}.fi-root h1{font-size:2rem;line-height:2.5rem}}
@container bz-panel (max-width:479.98px){.fi-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.fi-grid-scene{grid-template-columns:minmax(0,1fr)}.fi-toolbar{position:static}}
@media (prefers-reduced-motion:reduce){.fi-spin{animation:none}}
@media (prefers-reduced-motion:no-preference){
.fi-spin{animation:fi-spin var(--_period-spinner) var(--_ease-linear) infinite;transform-origin:center}
.fi-spin.fi-paused{animation-play-state:paused}
@keyframes fi-spin{to{transform:rotate(360deg)}}}
@media (forced-colors:active){
.fi-spec,.fi-strip,.fi-sizes{background:Canvas;color:CanvasText}
.fi-chip,.fi-counts li{border:1px solid CanvasText}}
`;

const isScene = (e) => e.family !== 'core' && e.family !== 'cat' && e.family !== 'pay';
const safeBody = (e) => (e.body && !/<script|on\w+\s*=|href\s*=|<foreignObject|<image|<use/i.test(e.body))
  ? e.body : null;

function specimen(entry, size) {
  const body = safeBody(entry);
  if (!body) {
    return `<span class="fi-missing"><svg class="fi-icon" width="40" height="40" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/>
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>
      <span>No standalone body — see Details</span></span>`;
  }
  if (isScene(entry)) {
    return `<svg class="fi-scene-svg" viewBox="${esc(entry.viewBox)}" preserveAspectRatio="xMidYMid meet"
      aria-hidden="true" focusable="false"${entry.rtl === 'flip' ? ' data-flip' : ''}>${body}</svg>`;
  }
  const spin = entry.key === 'spinner-arc' ? ' fi-spin' : '';
  return `<svg class="fi-icon${spin}" width="${size}" height="${size}" viewBox="${esc(entry.viewBox)}"
    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false"${entry.rtl === 'flip' ? ' data-flip' : ''}>${body}</svg>`;
}

function surfaceSpecimen(entry, size, mode, extraClass = '') {
  if (mode === 'split') {
    return `<div class="fi-spec ${extraClass}"><div class="fi-split">
      <div class="fi-spec" data-surface="light" style="border-radius:0">${specimen(entry, size)}</div>
      <div class="fi-spec" data-surface="dark" style="border-radius:0">${specimen(entry, size)}</div>
      </div>${rtlMini(entry)}</div>`;
  }
  return `<div class="fi-spec ${extraClass}" data-surface="${mode}">${specimen(entry, size)}${rtlMini(entry)}</div>`;
}

function rtlMini(entry) {
  if (entry.rtl !== 'flip' || isScene(entry)) return '';
  return `<span class="fi-rtl-mini" dir="rtl" aria-hidden="true">${specimen(entry, 20)}<span>RTL</span></span>`;
}

/* SHA-256 of viewBox + "\n" + normalised body (seat 23 s4.2), at runtime. */
const hashCache = new Map();
async function hashOf(entry) {
  const id = `${entry.key}/${entry.variant}`;
  if (hashCache.has(id)) return hashCache.get(id);
  if (!safeBody(entry) || !crypto?.subtle) { hashCache.set(id, null); return null; }
  const normalised = entry.body.trim().replace(/\s+/g, ' ')
    .replace(/ \/>/g, '/>').replace(/> </g, '><');
  const bytes = new TextEncoder().encode(`${entry.viewBox}\n${normalised}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  hashCache.set(id, hex);
  return hex;
}

let rootEl = null;
let spinObserver = null;
let entries = [];
let byKeyVariant = new Map();
const state = {
  q: '', ns: 'all', size: 24, mode: 'split',
  rtl: 'all', filled: 'all', grey: false,
  detail: null, test: false, testAnswers: new Map(), testRevealed: false,
  promoVariant: new Map(), lastFocus: null, explain: null,
};

/* Spinner specimens pause offscreen and while the document is hidden. */
function wireSpinPause() {
  spinObserver?.disconnect();
  if (!rootEl || !('IntersectionObserver' in window)) return;
  spinObserver = new IntersectionObserver((records) => {
    for (const record of records) {
      record.target.classList.toggle('fi-paused',
        !record.isIntersecting || document.hidden);
    }
  });
  for (const el of rootEl.querySelectorAll('.fi-spin')) spinObserver.observe(el);
}
function onVisibilityChange() {
  if (!rootEl) return;
  if (document.hidden) {
    for (const el of rootEl.querySelectorAll('.fi-spin')) el.classList.add('fi-paused');
  } else wireSpinPause();
}

function announce(message) {
  const live = rootEl?.querySelector('.fi-live');
  if (live) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = message; }); }
}

async function copyText(text, button, label) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { /* fallback below */ }
  if (!ok) {
    const area = document.createElement('textarea');
    area.value = text; area.readOnly = true;
    area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.append(area); area.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
  }
  announce(ok ? `Copied ${label}` : `Copy failed — the key is ${label}`);
  if (button && ok) {
    const original = button.innerHTML;
    button.textContent = 'Copied';
    setTimeout(() => { button.innerHTML = original; }, 1600);
  }
  return ok;
}

const NS_GROUPS = GROUP_ORDER.map(([id]) => id);
const NS_LEGACY_FAMILY = { cat: 'category', pay: 'payment', prod: 'product' };
function readQuery(ctxQuery) {
  Object.assign(state, { q: '', ns: 'all', size: 24, mode: 'split', rtl: 'all',
    filled: 'all', grey: false, detail: null, test: false, testRevealed: false, section: '' });
  state.testAnswers.clear(); state.promoVariant.clear();
  const hash = location.hash || '';
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  const params = ctxQuery ? new URLSearchParams(ctxQuery) : new URLSearchParams(query);
  const q = params.get('q'); if (q) state.q = q.slice(0, 80);
  const ns = NS_LEGACY_FAMILY[params.get('ns')] || params.get('ns');
  if (NS_GROUPS.includes(ns)) state.ns = ns;
  const size = Number(params.get('size'));
  if (SIZES.includes(size)) state.size = size;
  const mode = params.get('mode');
  if (['light', 'dark', 'split'].includes(mode)) state.mode = mode;
  else if (matchMedia('(max-width: 720px)').matches) state.mode = 'light';
  if (['all', 'flip', 'keep'].includes(params.get('rtl'))) state.rtl = params.get('rtl');
  if (['all', 'outline', 'fill'].includes(params.get('filled'))) state.filled = params.get('filled');
  state.detailKey = params.get('detail') || null;
  state.section = params.get('section') || '';
}

function writeQuery() {
  const current = (location.hash || '').split('?')[1] || '';
  const params = new URLSearchParams(current);
  for (const k of ['q', 'ns', 'size', 'mode', 'detail', 'filled', 'rtl']) params.delete(k);
  if (state.q) params.set('q', state.q);
  if (state.ns !== 'all') params.set('ns', state.ns);
  if (state.size !== 24) params.set('size', String(state.size));
  if (state.mode !== 'split') params.set('mode', state.mode);
  if (state.filled !== 'all') params.set('filled', state.filled);
  if (state.rtl !== 'all') params.set('rtl', state.rtl);
  if (state.detail) params.set('detail', state.detail.split('/')[0]);
  const route = (location.hash || '#/foundations/icons').split('?')[0];
  const next = params.toString() ? `${route}?${params}` : route;
  history.replaceState(null, '', next);
}

const keysOf = (list) => [...new Set(list.map((e) => e.key))];

function matches(entry) {
  if (state.ns !== 'all' && entry.group !== state.ns) return false;
  if (state.rtl !== 'all' && entry.rtl !== state.rtl) return false;
  if (state.filled === 'outline' && entry.filled === 'fill-variant') return false;
  if (state.filled === 'fill' && entry.filled !== 'fill-variant') return false;
  const q = state.q.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if (!q) return true;
  const hay = [entry.key, entry.family, entry.group, entry.variant,
    ...(entry.synonyms || [])].join(' ').toLowerCase();
  return hay.includes(q) || hay.replaceAll('-', ' ').includes(q.replaceAll('-', ' '));
}

function matchedSynonym(entry) {
  const q = state.q.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if (!q || entry.key.includes(q)) return null;
  return (entry.synonyms || []).find((s) => s.toLowerCase().includes(q)) || null;
}

function highlight(key) {
  const q = state.q.trim().toLowerCase().replace(/[\s_]+/g, '-');
  const i = q ? key.indexOf(q) : -1;
  if (i < 0) return esc(key);
  return `${esc(key.slice(0, i))}<mark>${esc(key.slice(i, i + q.length))}</mark>${esc(key.slice(i + q.length))}`;
}

function entryForCard(keyEntries) {
  if (keyEntries.length === 1) return keyEntries[0];
  const wanted = state.promoVariant.get(keyEntries[0].key) || 'hero';
  return keyEntries.find((e) => e.variant === wanted) || keyEntries[0];
}

function cardHtml(keyEntries) {
  const entry = entryForCard(keyEntries);
  const scene = isScene(entry);
  const specClass = scene
    ? `fi-spec-scene${entry.variant === 'hero' ? ' fi-spec-wide' : ''}${entry.variant === 'slim' ? ' fi-spec-slim' : ''}`
    : '';
  const syn = matchedSynonym(entry);
  const variantPicker = keyEntries.length > 1
    ? `<div class="fi-variant" role="group" aria-label="Variant for ${esc(entry.key)}">
        ${keyEntries.map((e) => `<button type="button" data-variant="${esc(e.variant)}"
          data-key="${esc(e.key)}" aria-pressed="${e.variant === entry.variant}">${esc(e.variant)}</button>`).join('')}
       </div>` : '';
  const strip = scene ? '' : `<div class="fi-strip" aria-hidden="true">${STRIP.map((s) =>
    `<figure data-on="${s === state.size ? 1 : 0}">${specimen(entry, s)}<figcaption>${s}</figcaption></figure>`).join('')}</div>`;
  const testBlock = state.test && !scene
    ? `<label class="fi-live" for="fi-test-${esc(entry.key)}">Name this icon</label>
       <input class="fi-test-input" id="fi-test-${esc(entry.key)}" data-test-key="${esc(entry.key)}"
         autocomplete="off" spellcheck="false" placeholder="Name this icon">
       <p class="fi-matched" data-test-result="${esc(entry.key)}">${
         state.testRevealed ? `Key: ${esc(entry.key)}` : (state.testAnswers.get(entry.key) || '')}</p>`
    : '';
  const identity = state.test && !scene && !state.testRevealed ? '' : `
    <div class="fi-key" dir="ltr"><bdi>${highlight(entry.key)}</bdi>${
      entry.variant !== 'default' ? ` <span class="fi-matched">${esc(entry.variant)}</span>` : ''}</div>
    ${syn ? `<div class="fi-matched">matched: ${esc(syn)} (search synonym, not a key)</div>` : ''}
    <div class="fi-chips">
      <span class="fi-chip">${esc(entry.family)}</span>
      <span class="fi-chip">${esc(entry.rtl)}</span>
      ${entry.filled !== 'outline' ? `<span class="fi-chip">${esc(entry.filled)}</span>` : ''}
      ${entry.key === 'generic' ? '<span class="fi-chip fi-chip-warn">fallback</span>' : ''}
      ${entry.bodyStatus === 'missing' ? `<span class="fi-chip fi-chip-warn">${entry.key === 'prod-mobile' ? 'refused alias — use prod-phone' : entry.key.startsWith('prod-view-') ? 'composition — no standalone body' : 'body pending'}</span>` : ''}
      ${entry.bodyStatus === 'exact-composed' ? '<span class="fi-chip">exact-composed</span>' : ''}
    </div>
    <div class="fi-hash" data-hash="${esc(entry.key)}/${esc(entry.variant)}">${
      entry.body ? 'sha256 computing…' : 'sha256 — no body yet'}</div>
    <div class="fi-actions">
      <button type="button" class="fi-btn fi-copy" data-copy="${esc(entry.key)}"
        aria-label="Copy key ${esc(entry.key)}">Copy key</button>
      <button type="button" class="fi-btn" data-detail="${esc(entry.key)}/${esc(entry.variant)}"
        aria-label="Details for ${esc(entry.key)}">Details</button>
    </div>`;
  return `<li class="fi-card" data-card="${esc(entry.key)}">
    ${surfaceSpecimen(entry, state.size, state.test && !scene ? 'light' : state.mode, specClass)}
    ${variantPicker}${strip}${testBlock}${identity}</li>`;
}

function groupSection([groupId, heading, law], visibleEntries, allEntries) {
  const byKey = new Map();
  for (const e of visibleEntries) {
    if (!byKey.has(e.key)) byKey.set(e.key, []);
    byKey.get(e.key).push(e);
  }
  if (!byKey.size) return '';
  let keys = [...byKey.keys()];
  // Pair order: a -fill card follows its outline pair; generic pinned first.
  keys.sort((a, b) => {
    const base = (k) => (k.endsWith('-fill') ? k.slice(0, -5) : k);
    if (a === 'generic') return -1;
    if (b === 'generic') return 1;
    return base(a).localeCompare(base(b)) || a.length - b.length;
  });
  if (state.test) {
    keys = keys.filter((k) => !isScene(byKey.get(k)[0]));
    if (!keys.length) return '';
    keys = [...keys].sort((a, b) =>
      (Math.sin(a.length * 997 + a.charCodeAt(0) * 131) - Math.sin(b.length * 997 + b.charCodeAt(0) * 131)));
  }
  const totalKeys = keysOf(allEntries).length;
  const sceneGrid = ['empty', 'product', 'promo'].includes(groupId);
  return `<section class="fi-group" aria-labelledby="fi-h-${groupId}">
    <div class="fi-group-head"><h2 id="fi-h-${groupId}">${esc(heading)}</h2>
      <span class="fi-chip">${keys.length}${keys.length < totalKeys ? ` of ${totalKeys}` : ''} keys</span>
      <button type="button" class="fi-btn" data-copy-family="${groupId}"
        aria-label="Copy all ${esc(heading)} keys">Copy family keys</button></div>
    <p class="fi-group-law">${esc(law)}</p>
    <ul class="fi-grid${sceneGrid ? ' fi-grid-scene' : ''}">
      ${keys.map((k) => cardHtml(byKey.get(k))).join('')}
    </ul></section>`;
}

function pairsStrip() {
  if (state.filled === 'outline') return '';
  const pairs = entries.filter((e) => e.filled === 'fill-variant' && e.pair);
  if (!pairs.length) return '';
  const rows = pairs.map((fill) => {
    const outline = byKeyVariant.get(`${fill.pair}/default`);
    if (!outline) return '';
    const ladder = (e) => STRIP.map((s) => specimen(e, s)).join('');
    return `<div class="fi-pair-row">
      <span dir="ltr">${ladder(outline)}</span>
      <span dir="ltr">${ladder(fill)}</span>
      <span class="fi-key" dir="ltr"><bdi>${esc(outline.key)}</bdi> / <bdi>${esc(fill.key)}</bdi></span>
      <button type="button" class="fi-btn fi-copy" data-copy="${esc(fill.key)}"
        aria-label="Copy key ${esc(fill.key)}">Copy key</button></div>`;
  }).join('');
  return `<section class="fi-group" aria-labelledby="fi-h-pairs">
    <div class="fi-group-head"><h2 id="fi-h-pairs">Filled pairs</h2>
    <span class="fi-chip">${pairs.length} pairs</span></div>
    <p class="fi-group-law">Fill means selected, active, or saved — never decoration,
    never colour alone. Same silhouette, two constructions.</p>${rows}</section>`;
}

function flipRegistry() {
  const flips = entries.filter((e) => e.rtl === 'flip');
  const rows = flips.map((e) => `<tr>
    <td class="fi-key" dir="ltr"><bdi>${esc(e.key)}</bdi>${e.variant !== 'default' ? ` (${esc(e.variant)})` : ''}</td>
    <td>${esc(e.group)}</td>
    <td dir="ltr">${specimen(e, 24)}</td>
    <td dir="rtl">${specimen(e, 24)}</td>
    <td><button type="button" class="fi-btn fi-copy" data-copy="${esc(e.key)}"
      aria-label="Copy key ${esc(e.key)}">Copy key</button></td></tr>`).join('');
  return `<section class="fi-group" aria-labelledby="fi-h-flip">
    <div class="fi-group-head"><h2 id="fi-h-flip">RTL flip registry</h2>
    <span class="fi-chip">${flips.length} entries flip</span></div>
    <p class="fi-group-law">These entries mirror in RTL via <span class="fi-key">data-flip</span>
    and one shared CSS rule. Mirrored path data does not exist. Every other entry keeps —
    including search, clock, play and all category and payment marks. Promo slim/inline
    flip as a composition so art stays at the inline-end; hero keeps.</p>
    <div style="overflow-x:auto"><table class="fi-table">
      <thead><tr><th scope="col">Key</th><th scope="col">Group</th>
      <th scope="col">LTR</th><th scope="col">RTL</th><th scope="col">Copy</th></tr></thead>
      <tbody>${rows}</tbody></table></div></section>`;
}

function explainer() {
  const cart = byKeyVariant.get('cart/default');
  const guides = `<svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="238" height="238" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <rect x="20" y="20" width="200" height="200" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="6 4"/>
    <rect x="30" y="30" width="180" height="180" fill="var(--_primary-soft)" stroke="var(--_primary)" stroke-width="1.5"/>
    <path d="M120 0v240M0 120h240" stroke="currentColor" stroke-width="0.8"/>
    ${cart?.body ? `<g transform="scale(10)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${cart.body}</g>` : ''}
  </svg>`;
  const open = state.explain ?? matchMedia('(min-width: 720px)').matches;
  return `<details class="fi-explain"${open ? ' open' : ''}>
    <summary data-explain>How every icon is drawn</summary>
    <div class="fi-cols">
      <div>${guides}
        <p>Centre-lines live in 3..21 of the 24 viewBox. Painted pixels never leave
        1.6..22.4. Padding is part of the icon — size the box, never crop the glyph.
        Stroke is exactly 1.8 with round caps and joins at every size; one path at
        all sizes, no size-specific alternate.</p></div>
      <div><h3>The contract</h3>
        <ul>
          <li>Hosts pass keys only, for example <span class="fi-key">icon="cart"</span>.</li>
          <li>An unknown, empty or malformed key renders <span class="fi-key">generic</span>.</li>
          <li>Icons are decorative by default; the name lives on the control or the paired visible word.</li>
          <li>Colour is <span class="fi-key">currentColor</span> for glyphs; scenes use semantic tokens.</li>
        </ul>
        <h3>Never</h3>
        <ul>
          <li>Never path data, SVG markup or an icon URL from a host.</li>
          <li>Never an alias — synonyms here are search terms, not valid values.</li>
          <li>Never an icon font, image icon, external library or emoji.</li>
          <li>Never <span class="fi-key">forced-color-adjust: none</span> on an icon.</li>
        </ul></div>
    </div></details>`;
}

function detailHtml(entry) {
  const scene = isScene(entry);
  const pair = entry.pair ? byKeyVariant.get(`${entry.pair}/default`) : null;
  const sizes = scene
    ? `<p>Scenes scale by container, not by the icon size ladder. Judge at the
       family's intended width beside its copy.</p>`
    : `<div class="fi-sizes">${SIZES.map((s) =>
        `<figure>${specimen(entry, s)}<figcaption>${s}px</figcaption></figure>`).join('')}</div>`;
  const meta = [
    ['Family', entry.family], ['Group', entry.group], ['Variant', entry.variant],
    ['ViewBox', entry.viewBox], ['Construction', entry.filled],
    ['RTL', entry.rtl === 'flip' ? 'flip — mirrors via data-flip in RTL' : 'keep — never mirrors'],
    ['Label pairing', entry.labelPairing],
    ['Pair', entry.pair || 'none'],
    ['Delivering seat', String(entry.seat)],
    ['Body status', entry.bodyStatus],
    ['Source spec', entry.source],
    ['Body bytes (measured)', entry.body ? String(new TextEncoder().encode(entry.body).length) : 'no body yet'],
    ...(entry.synonyms ? [['Search synonyms (not valid values)', entry.synonyms.join(', ')]] : []),
    ...(entry.note ? [['Note', entry.note]] : []),
  ].map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  return `<aside class="fi-detail" role="dialog" aria-modal="false"
      aria-labelledby="fi-detail-key">
    <div class="fi-detail-head">
      <h2 id="fi-detail-key" tabindex="-1" dir="ltr"><bdi>${esc(entry.key)}</bdi></h2>
      <button type="button" class="fi-btn" data-close-detail aria-label="Close details">Close</button>
    </div>
    <div class="fi-chips" style="margin:calc(var(--bz-space-4) + var(--bz-space-1)) 0">
      <span class="fi-chip">${esc(entry.family)}</span><span class="fi-chip">${esc(entry.variant)}</span>
      <span class="fi-chip">${esc(entry.rtl)}</span><span class="fi-chip">${esc(entry.filled)}</span>
      ${entry.bodyStatus === 'missing' ? '<span class="fi-chip fi-chip-warn">no standalone body</span>' : ''}
    </div>
    ${surfaceSpecimen(entry, 96, state.mode, scene ? `fi-spec-scene${entry.variant === 'hero' ? ' fi-spec-wide' : ''}${entry.variant === 'slim' ? ' fi-spec-slim' : ''}` : '')}
    <p class="fi-matched">Shown enlarged — judge at ladder sizes below.</p>
    ${sizes}
    <div class="fi-cells">
      <div class="fi-cell"><div class="fi-spec" data-surface="light">${specimen(entry, 32)}</div>Light</div>
      <div class="fi-cell"><div class="fi-spec" data-surface="dark">${specimen(entry, 32)}</div>Dark</div>
      <div class="fi-cell"><div class="fi-spec" style="background:Canvas;color:CanvasText">${specimen(entry, 32)}</div>
        Forced-colors simulation — system colours, not proof</div>
      <div class="fi-cell"><div dir="ltr">${specimen(entry, 32)}</div>LTR</div>
      <div class="fi-cell"><div dir="rtl">${specimen(entry, 32)}</div>RTL (${esc(entry.rtl)})</div>
    </div>
    ${pair ? `<div class="fi-pair-row"><span dir="ltr">${specimen(
        entry.filled === 'fill-variant' ? pair : entry, 32)}</span>
      <span dir="ltr">${specimen(entry.filled === 'fill-variant' ? entry : pair, 32)}</span>
      <button type="button" class="fi-btn" data-detail="${esc(pair.key)}/default">
        View pair: ${esc(pair.key)}</button></div>` : ''}
    <table class="fi-meta"><tbody>${meta}</tbody></table>
    <p class="fi-hash" data-detail-hash>${entry.body ? 'sha256 computing…' : 'sha256 — no body yet, nothing to hash'}</p>
    <div class="fi-actions">
      <button type="button" class="fi-btn fi-copy" data-copy="${esc(entry.key)}"
        aria-label="Copy key ${esc(entry.key)}">Copy key</button>
      <button type="button" class="fi-btn" data-copy-hash="${esc(entry.key)}/${esc(entry.variant)}">
        Copy hash</button>
    </div>
    <p class="fi-matched">Copy copies the key string only — never artwork.</p>
  </aside>`;
}

function toolbarHtml() {
  const families = GROUP_ORDER;
  const seg = (name, options, current) => `<div class="fi-seg" role="group" aria-label="${name}">
    ${options.map(([v, label]) => `<button type="button" data-seg="${name}" data-value="${v}"
      aria-pressed="${String(current) === String(v)}">${label}</button>`).join('')}</div>`;
  return `<div class="fi-toolbar" role="region" aria-label="Icon filters">
    <label class="fi-field fi-search">Search by key
      <input type="search" data-search value="${esc(state.q)}" autocomplete="off"
        spellcheck="false" placeholder="Try cart, cat-grocery, basket"></label>
    <label class="fi-field">Group
      <select data-ns>
        <option value="all"${state.ns === 'all' ? ' selected' : ''}>All groups</option>
        ${families.map(([id, heading]) => `<option value="${id}"${state.ns === id ? ' selected' : ''}>${
          esc(heading)} (${keysOf(entries.filter((e) => e.group === id)).length} keys)</option>`).join('')}
      </select></label>
    <div class="fi-field">RTL${seg('rtl', [['all', 'All'], ['flip', 'Flip'], ['keep', 'Keep']], state.rtl)}</div>
    <div class="fi-field">Fill${seg('filled', [['all', 'All'], ['outline', 'Outline'], ['fill', 'Filled']], state.filled)}</div>
    <div class="fi-field">Size${seg('size', STRIP.map((s) => [s, String(s)]), state.size)}</div>
    <div class="fi-field">Surface${seg('mode', [['light', 'Light'], ['dark', 'Dark'], ['split', 'Split']], state.mode)}</div>
    <button type="button" class="fi-btn" data-grey aria-pressed="${state.grey}">Greyscale</button>
    <button type="button" class="fi-btn" data-test aria-pressed="${state.test}">Naming test</button>
    ${state.test ? `<button type="button" class="fi-btn" data-reveal>Reveal all</button>` : ''}
    <button type="button" class="fi-btn" data-clear>Clear all</button>
  </div>`;
}

function render() {
  if (!rootEl) return;
  const visible = entries.filter(matches);
  const totalKeys = keysOf(entries).length;
  const visibleKeys = keysOf(visible).length;
  const flipCount = entries.filter((e) => e.rtl === 'flip').length;
  const fillCount = entries.filter((e) => e.filled === 'fill-variant').length;
  const missingCount = entries.filter((e) => e.bodyStatus === 'missing').length;
  const groupCounts = GROUP_ORDER.map(([id, heading]) => {
    const n = keysOf(entries.filter((e) => e.group === id)).length;
    return n ? `<li><button type="button" data-goto="fi-h-${id}">${esc(heading.split(' — ')[0])}</button> ${n}</li>` : '';
  }).join('');
  const sections = GROUP_ORDER.map((g) => groupSection(
    g, visible.filter((e) => e.group === g[0]), entries.filter((e) => e.group === g[0]))).join('');
  const emptySearch = byKeyVariant.get('empty-search/default');
  const zero = visibleKeys === 0
    ? `<div class="fi-error"><h2>No key matches</h2>
       <p>Nothing matches the current search and filters.</p>
       ${emptySearch ? `<div style="max-width:240px">${specimen(emptySearch, 120)}</div>` : ''}
       <button type="button" class="fi-btn" data-clear>Clear search and filters</button></div>` : '';
  const detail = state.detail ? byKeyVariant.get(state.detail) : null;

  rootEl.innerHTML = `<style>${CSS}</style>
  <div class="fi-root${state.grey || state.test ? ' fi-grey' : ''}">
    <p class="fi-crumb">Foundations / Icons</p>
    <h1>Icons</h1>
    <p class="fi-law">Every icon is a custom inline SVG requested by key. Zero emoji,
    zero icon fonts, zero external anything. Copy a key, never the artwork.</p>
    <ul class="fi-counts">
      <li><strong>${totalKeys}</strong> keys</li>
      <li><strong>${entries.length}</strong> entries</li>
      <li><strong>${flipCount}</strong> flip entries</li>
      <li><strong>${fillCount}</strong> fill variants</li>
      <li><strong>${missingCount}</strong> without a standalone body</li>
      ${groupCounts}
    </ul>
    <p class="fi-src">Source of truth: showcase/data/icons.json — this page is generated from it.
    Entries without a standalone body are compositions or the refused prod-mobile alias (replacement prod-phone); none is invented here.</p>
    ${toolbarHtml()}
    <p class="fi-summary" role="status">Showing ${visibleKeys} of ${totalKeys} keys${
      state.test ? ' — naming test: name each glyph, Enter checks, Reveal all ends it' : ''}</p>
    ${explainer()}
    ${zero}${sections}
    ${state.test ? '' : pairsStrip()}
    ${state.test ? '' : flipRegistry()}
    <p class="fi-matched">Adding or changing an icon starts in the registry data:
    edit the entry, and the hash diff is the review signal. The logo mark is not an
    icon key and cannot be requested by hosts.</p>
    <div class="fi-live" aria-live="polite"></div>
    ${detail ? detailHtml(detail) : ''}
  </div>`;

  // Fill in runtime-computed hashes without blocking first paint.
  for (const el of rootEl.querySelectorAll('[data-hash]')) {
    const entry = byKeyVariant.get(el.dataset.hash);
    if (entry?.body) hashOf(entry).then((h) => {
      if (el.isConnected) el.textContent = h ? `sha256 ${h.slice(0, 12)}…` : 'sha256 unavailable';
    });
  }
  wireSpinPause();
  if (detail?.body) {
    const el = rootEl.querySelector('[data-detail-hash]');
    hashOf(detail).then((h) => {
      if (el?.isConnected) el.textContent = h ? `sha256 ${h}` : 'sha256 unavailable';
    });
  }
}

function renderKeepingFocus() {
  const active = document.activeElement;
  const wasSearch = active?.matches?.('[data-search]');
  const start = wasSearch ? active.selectionStart : null;
  render();
  if (wasSearch) {
    const input = rootEl.querySelector('[data-search]');
    input?.focus();
    if (start !== null) input?.setSelectionRange(start, start);
  }
}

let debounce = null;
function onInput(event) {
  if (event.target.matches('[data-search]')) {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.q = event.target.value.slice(0, 80);
      writeQuery(); renderKeepingFocus();
    }, 80);
  }
}
function onChange(event) {
  if (event.target.matches('[data-ns]')) {
    state.ns = event.target.value; writeQuery(); render();
  }
}
function onKeydown(event) {
  if (event.key === 'Escape' && state.detail) {
    state.detail = null; writeQuery(); render(); state.lastFocus?.focus?.();
  }
  if (event.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
    event.preventDefault();
    rootEl.querySelector('[data-search]')?.focus();
  }
  if (event.key === 'Enter' && event.target.matches?.('[data-test-key]')) {
    const key = event.target.dataset.testKey;
    const guess = event.target.value.trim().toLowerCase();
    const entry = byKeyVariant.get(`${key}/default`);
    const result = guess === key
      ? `Correct — ${key}`
      : (entry?.synonyms || []).includes(guess)
        ? `Recognised, wrong key — the key is ${key}`
        : 'Not yet — try again, or Reveal all';
    state.testAnswers.set(key, result);
    announce(result);
    renderKeepingFocus();
    rootEl.querySelector(`[data-test-key="${globalThis.CSS.escape(key)}"]`)?.focus();
  }
}
async function onClick(event) {
  const copy = event.target.closest('[data-copy]');
  if (copy) { await copyText(copy.dataset.copy, copy, copy.dataset.copy); return; }
  const family = event.target.closest('[data-copy-family]');
  if (family) {
    const keys = keysOf(entries.filter((e) => e.group === family.dataset.copyFamily)).sort();
    await copyText(keys.join('\n'), family, `${keys.length} family keys`);
    return;
  }
  const copyHash = event.target.closest('[data-copy-hash]');
  if (copyHash) {
    const entry = byKeyVariant.get(copyHash.dataset.copyHash);
    const hash = entry ? await hashOf(entry) : null;
    if (hash) await copyText(hash, copyHash, 'hash');
    else announce('No hash — this entry has no body yet');
    return;
  }
  const detailBtn = event.target.closest('[data-detail]');
  if (detailBtn) {
    state.lastFocus = detailBtn;
    state.detail = detailBtn.dataset.detail;
    writeQuery(); render();
    rootEl.querySelector('#fi-detail-key')?.focus();
    return;
  }
  if (event.target.closest('[data-close-detail]')) {
    state.detail = null; writeQuery(); render(); state.lastFocus?.focus?.(); return;
  }
  const variant = event.target.closest('[data-variant]');
  if (variant) {
    state.promoVariant.set(variant.dataset.key, variant.dataset.variant);
    render(); return;
  }
  const segBtn = event.target.closest('[data-seg]');
  if (segBtn) {
    const { seg, value } = segBtn.dataset;
    if (seg === 'size') state.size = Number(value);
    else state[seg] = value;
    writeQuery(); render(); return;
  }
  if (event.target.closest('[data-grey]')) { state.grey = !state.grey; render(); return; }
  if (event.target.closest('[data-test]')) {
    state.test = !state.test;
    state.testRevealed = false; state.testAnswers.clear();
    render(); return;
  }
  if (event.target.closest('[data-reveal]')) { state.testRevealed = true; render(); return; }
  if (event.target.closest('[data-clear]')) {
    Object.assign(state, { q: '', ns: 'all', rtl: 'all', filled: 'all', detail: null });
    writeQuery(); render(); return;
  }
  const gotoBtn = event.target.closest('[data-goto]');
  if (gotoBtn) {
    document.getElementById(gotoBtn.dataset.goto)
      ?.scrollIntoView({ block: 'start' });
    return;
  }
  const summary = event.target.closest('[data-explain]');
  if (summary) { state.explain = !summary.parentElement.open; return; }
  if (event.target.closest('[data-reload]')) { location.reload(); }
}

export async function mount(root, ctx) {
  rootEl = root?.nodeType ? root : ctx?.root;
  document.addEventListener('visibilitychange', onVisibilityChange);
  readQuery(ctx?.query);
  rootEl.innerHTML = `<style>${CSS}</style><div class="fi-root">
    <p class="fi-crumb">Foundations / Icons</p><h1>Icons</h1>
    <p role="status">Loading icon registry.</p></div>`;
  try {
    const response = await fetch(new URL('../data/icons.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.entries) || !data.entries.length) {
      throw new Error('registry has no entries');
    }
    const seen = new Set();
    for (const e of data.entries) {
      const id = `${e.key}/${e.variant}`;
      if (seen.has(id)) throw new Error(`duplicate entry ${id}`);
      seen.add(id);
    }
    entries = data.entries;
    byKeyVariant = new Map(entries.map((e) => [`${e.key}/${e.variant}`, e]));
  } catch (error) {
    rootEl.innerHTML = `<style>${CSS}</style><div class="fi-root">
      <p class="fi-crumb">Foundations / Icons</p><h1>Icons</h1>
      <div class="fi-error"><h2>The icon registry failed to load</h2>
      <p class="fi-src">showcase/data/icons.json — ${esc(error.message)}</p>
      <button type="button" class="fi-btn" data-reload>Reload</button></div></div>`;
    rootEl.addEventListener('click', onClick);
    return unmount;
  }
  rootEl.removeEventListener('click', onClick);
  rootEl.addEventListener('click', onClick);
  rootEl.addEventListener('input', onInput);
  rootEl.addEventListener('change', onChange);
  rootEl.addEventListener('keydown', onKeydown);
  if (state.detailKey) {
    const found = entries.find((e) => e.key === state.detailKey && e.variant === 'default')
      || entries.find((e) => e.key === state.detailKey);
    if (found) state.detail = `${found.key}/${found.variant}`;
  }
  render();
  if (state.section) {
    document.getElementById(`fi-h-${state.section}`)?.scrollIntoView({ block: 'start' });
  }
  return unmount;
}

export function unmount() {
  document.removeEventListener('visibilitychange', onVisibilityChange);
  spinObserver?.disconnect();
  spinObserver = null;
  if (!rootEl) return;
  rootEl.removeEventListener('click', onClick);
  rootEl.removeEventListener('input', onInput);
  rootEl.removeEventListener('change', onChange);
  rootEl.removeEventListener('keydown', onKeydown);
  rootEl.innerHTML = '';
  rootEl = null;
  state.detail = null;
}

export const title = 'Icons — BazaarUI Foundations';
export default mount;
