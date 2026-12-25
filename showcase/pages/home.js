/* BazaarUI showcase home (applier seat 45).
   Page module only: scoped styles, claim-free hero, copy-a-file
   quickstart, registry-generated family counts, labelled fictional
   live demos. No external resources, no emoji, custom inline SVG. */

const ICONS = {
  categories: '<path d="M5.6 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 8.6v-3A1.6 1.6 0 0 1 5.6 4Z"/><path d="M15.4 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3A1.6 1.6 0 0 1 15.4 4Z"/><path d="M5.6 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 18.4v-3a1.6 1.6 0 0 1 1.6-1.6Z"/><path d="M15.4 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3a1.6 1.6 0 0 1 1.6-1.6Z"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  sliders: '<path d="M4 5.5h1.5M10.5 5.5H20M4 12h9.5M18.5 12H20M4 18.5h2.5M11.5 18.5H20"/><circle cx="8" cy="5.5" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18.5" r="2.5"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  menu: '<path d="M4.5 7h15"/><path d="M4.5 12h15"/><path d="M4.5 17h15"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  tag: '<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
  cart: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  bell: '<path d="M18.2 13.6V11a6.2 6.2 0 0 0-12.4 0v2.6L4.6 16.4h14.8Z"/><path d="M10.2 20a2.6 2.6 0 0 0 3.6 0"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
  eye: '<path d="M3.5 12c2.5-4.5 5.5-6.5 8.5-6.5s6 2 8.5 6.5c-2.5 4.5-5.5 6.5-8.5 6.5s-6-2-8.5-6.5Z"/><circle cx="12" cy="12" r="2.8"/>',
  list: '<path d="M9.5 6.5H20M9.5 12h10.5M9.5 17.5H20"/><circle cx="5.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/>',
  'grid-view': '<rect x="4" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.8"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  user: '<circle cx="12" cy="7.8" r="3.2"/><path d="M4.8 20.2c.8-3.6 3.6-5.4 7.2-5.4s6.4 1.8 7.2 5.4"/>',
  filter: '<path d="M4 5h16l-5.8 7v5.8l-4.4 2.2v-8L4 5Z"/>',
  box: '<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
};
const FLIP = new Set(['arrow-right', 'cart', 'sliders', 'tag', 'list']);
const icon = (key, size = 24) =>
  `<svg class="bz-home-ic${FLIP.has(key) ? ' bz-home-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS.categories}</svg>`;

/* promo-seller-shop exact body, promo-illustration.md section 4.4. */
const HERO_SCENE = `<svg viewBox="0 0 480 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/><path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/><path class="pa-floor" d="M84 292h312"/><path class="pa-post" d="M164 140v152M316 140v152"/><path class="pa-awning" d="M140 132l22-44h156l22 44a25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0Z"/><path class="pa-string" d="M240 148v18"/><circle class="pa-paper pa-ink5" cx="240" cy="178" r="12"/><circle class="pa-solid" cx="240" cy="178" r="4"/><rect class="pa-muted pa-ink5" x="176" y="188" width="52" height="36" rx="6"/><path class="pa-detail" d="M176 206h52"/><rect class="pa-paper pa-ink5" x="254" y="188" width="52" height="36" rx="6"/><path class="pa-detail" d="M254 206h52"/><rect class="pa-paper pa-ink5" x="148" y="224" width="184" height="68" rx="8"/><path class="pa-counter" d="M136 224h208"/><path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/></svg>`;

const CSS = `
.bz-home{color-scheme:light dark;
--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .bz-home,:root[data-theme="dark"] .bz-home{color-scheme:dark}
:root[data-bz-theme="light"] .bz-home,:root[data-theme="light"] .bz-home{color-scheme:light}
.bz-home *{box-sizing:border-box}.bz-home [hidden]{display:none!important}
.bz-home .bz-home-wrap{inline-size:100%}
.bz-home section{padding-block:var(--bz-space-11)}.bz-home h1,.bz-home h2,.bz-home h3{margin:0;line-height:1.25}
.bz-home h1{font-size:1.75rem;font-weight:700}.bz-home h2{font-size:1.5rem;font-weight:700}.bz-home h3{font-size:1.0625rem;font-weight:650}
.bz-home p{margin:0}.bz-home .bz-home-intro{max-inline-size:65ch;margin-block-start:var(--bz-space-5)}
.bz-home .bz-home-eyebrow{font-size:0.75rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--_primary-text);margin-block-end:var(--bz-space-5)}
:lang(bn) .bz-home .bz-home-eyebrow{letter-spacing:0;text-transform:none}
.bz-home a{color:var(--_primary-text)}.bz-home .bz-home-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-home :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-home .bz-home-hero{background:var(--_muted);border-block-end:1px solid var(--_border);padding-block:var(--bz-space-11)}
.bz-home .bz-home-hero-grid{display:grid;gap:var(--bz-space-9);align-items:center}
.bz-home .bz-home-sub{max-inline-size:65ch;margin-block-start:var(--bz-space-6);font-size:1rem}
.bz-home .bz-home-ctas{display:flex;flex-direction:column;gap:var(--bz-space-5);margin-block-start:var(--bz-space-8)}
.bz-home .bz-home-cta{display:inline-flex;align-items:center;justify-content:center;gap:var(--bz-space-4);min-block-size:52px;padding-inline:var(--bz-space-8);border-radius:var(--bz-radius-md,12px);font-weight:650;text-decoration:none}
.bz-home .bz-home-cta-primary{background:var(--_primary);color:var(--_on-primary)}
.bz-home .bz-home-cta-primary:hover{background:var(--_primary-hover)}
.bz-home .bz-home-cta-secondary{background:var(--_surface);color:var(--_primary-text);border:1px solid var(--_border-strong)}
.bz-home .bz-home-art{inline-size:min(100%,480px);margin-inline:auto;border:1px solid var(--_border);border-radius:var(--bz-radius-xl,20px);background:var(--_surface);overflow:hidden}
.bz-home .bz-home-art svg{display:block;inline-size:100%;block-size:auto}
.bz-home .pa-stage{fill:var(--_primary-soft)}.bz-home .pa-paper{fill:var(--_surface)}.bz-home .pa-muted{fill:var(--_muted)}
.bz-home .pa-solid{fill:var(--_primary)}.bz-home .pa-awning{fill:var(--_primary);stroke:var(--_text);stroke-width:5;stroke-linejoin:round}
.bz-home .pa-ink5{stroke:var(--_text);stroke-width:5;stroke-linejoin:round}
.bz-home .pa-inner{fill:none;stroke:var(--_primary-text);stroke-width:3.5;stroke-linecap:round}
.bz-home .pa-floor{fill:none;stroke:var(--_text);stroke-width:7;stroke-linecap:round}
.bz-home .pa-wave{fill:none;stroke:var(--_primary);stroke-width:5;stroke-linecap:round}
.bz-home .pa-detail{fill:none;stroke:var(--_text);stroke-width:3.5;stroke-linecap:round}
.bz-home .pa-string{fill:none;stroke:var(--_text);stroke-width:3.5;stroke-linecap:round}
.bz-home .pa-post{fill:none;stroke:var(--_text);stroke-width:6;stroke-linecap:round}
.bz-home .pa-counter{fill:none;stroke:var(--_text);stroke-width:7;stroke-linecap:round}
.bz-home .bz-home-facts{display:grid;gap:var(--bz-space-8);margin-block-start:var(--bz-space-9)}
.bz-home .bz-home-fact{display:grid;grid-template-columns:44px minmax(0,1fr);gap:var(--bz-space-5)}
.bz-home .bz-home-well{inline-size:44px;block-size:44px;display:grid;place-items:center;border-radius:var(--bz-radius-md,12px);background:var(--_primary-soft);color:var(--_primary-text)}
.bz-home .bz-home-fact p,.bz-home .bz-home-card p{color:var(--_text-muted);font-size:0.875rem;margin-block-start:var(--bz-space-2)}
.bz-home .bz-home-steps{display:grid;gap:var(--bz-space-8);margin:var(--bz-space-9) 0 var(--bz-space-8);padding:0;list-style:none;counter-reset:bz-step}
.bz-home .bz-home-step{display:grid;grid-template-columns:28px minmax(0,1fr);gap:var(--bz-space-5)}
.bz-home .bz-home-step-num{inline-size:28px;block-size:28px;display:grid;place-items:center;border-radius:50%;background:var(--_primary-soft);color:var(--_primary-text);font-weight:700;font-size:0.875rem}
.bz-home .bz-home-step p{color:var(--_text-muted);font-size:0.875rem;margin-block-start:var(--bz-space-2);max-inline-size:65ch}
.bz-home .bz-home-code-caption{color:var(--_text);font-size:0.875rem;margin-block-end:var(--bz-space-4)}
.bz-home .bz-home-code{border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px);background:var(--_inset);overflow:hidden}
.bz-home .bz-home-code-head{display:flex;align-items:center;justify-content:space-between;gap:var(--bz-space-5);min-block-size:48px;padding-inline:var(--bz-space-6) var(--bz-space-4);border-block-end:1px solid var(--_border)}
.bz-home .bz-home-code-head code{font-family:var(--_mono);font-size:0.875rem;font-weight:650;unicode-bidi:isolate}
.bz-home .bz-home-copy{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;padding-inline:var(--bz-space-5);border:0;border-radius:var(--bz-radius-md,12px);background:transparent;color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer}
.bz-home .bz-home-copy:hover{background:var(--_muted)}
.bz-home .bz-home-code pre{margin:0;padding:var(--bz-space-6);overflow-x:auto;font-family:var(--_mono);font-size:0.8125rem;line-height:1.6;color:var(--_text)}
.bz-home .bz-home-note{display:flex;gap:var(--bz-space-4);align-items:flex-start;margin-block-start:var(--bz-space-6);max-inline-size:65ch}
.bz-home .bz-home-note .bz-home-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--_primary-text)}
.bz-home .bz-home-grid{display:grid;gap:var(--bz-space-5);margin-block-start:var(--bz-space-8)}
.bz-home .bz-home-card{position:relative;display:flex;flex-direction:column;gap:var(--bz-space-4);padding:var(--bz-space-6);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px)}
.bz-home .bz-home-card h3 a{color:var(--_text);text-decoration:none}
.bz-home .bz-home-card h3 a::after{content:"";position:absolute;inset:0;border-radius:inherit}
.bz-home .bz-home-card:has(a:hover){border-color:var(--_border-strong)}
.bz-home .bz-home-card:has(a:active){background:var(--_muted)}
.bz-home .bz-home-card-meta{font-size:0.75rem;color:var(--_text-muted);margin-block-start:auto}
.bz-home .bz-home-card-meta code{font-family:var(--_mono);unicode-bidi:isolate}
.bz-home .bz-home-card-arrow{align-self:flex-end;color:var(--_primary-text);transition:transform var(--bz-duration-1) var(--bz-ease-enter)}
@media(hover:hover) and (pointer:fine){.bz-home .bz-home-card:has(a:hover) .bz-home-card-arrow{transform:translateX(calc(2px * var(--_dir,1)))}}
.bz-home .bz-home-more{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;margin-block-start:var(--bz-space-6);font-weight:650}
.bz-home .bz-home-disclosure{display:flex;gap:var(--bz-space-4);align-items:flex-start;margin-block-start:var(--bz-space-5);font-size:0.875rem;color:var(--_text);max-inline-size:75ch}
.bz-home .bz-home-disclosure .bz-home-ic{flex:none;margin-block-start:var(--bz-space-1) / 2;color:var(--_primary-text)}
.bz-home .bz-home-demo-panel{margin-block-start:var(--bz-space-8);padding:var(--bz-space-6);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--bz-radius-xl,20px)}
.bz-home .bz-home-demo-bar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-5);margin-block-end:var(--bz-space-8)}
.bz-home .bz-home-demo-bar .bz-home-short{font-size:0.75rem;font-weight:650;color:var(--_text)}
.bz-home .bz-home-cart-count{margin-inline-start:auto;font-weight:650;font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.bz-home .bz-home-reset{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;padding-inline:var(--bz-space-5);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_surface);color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer}
.bz-home .bz-home-demo-grid{display:grid;gap:var(--bz-space-8)}
.bz-home .bz-home-demo-cell{min-inline-size:0;display:flex;flex-direction:column;gap:var(--bz-space-5)}
.bz-home .bz-home-demo-cell h3{font-size:0.875rem}.bz-home .bz-home-demo-cell h3 code{font-family:var(--_mono);unicode-bidi:isolate}
.bz-home .bz-home-hint{font-size:0.75rem;color:var(--_text-muted);margin-block-start:auto}
.bz-home .bz-home-skeleton{min-block-size:180px;border-radius:var(--bz-radius-lg,16px);background:var(--_inset)}
.bz-home .bz-home-demo-error{padding:var(--bz-space-6);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-lg,16px)}
.bz-home .bz-home-demo-btn{min-block-size:48px;padding-inline:var(--bz-space-7);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_surface);color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer}
.bz-home .bz-home-principles{background:var(--_primary-soft);border-block:1px solid var(--_border)}
.bz-home .bz-home-principles .bz-home-card{cursor:default}
.bz-home{--_dir:1}[dir="rtl"] .bz-home{--_dir:-1}
[dir="rtl"] .bz-home .bz-home-flip{transform:scaleX(-1)}
@container bz-shell (width < 320px){.bz-home .bz-home-art{display:none}}
@container bz-shell (min-width:480px){.bz-home .bz-home-ctas{flex-direction:row;flex-wrap:wrap}
.bz-home .bz-home-cta{min-inline-size:160px}}
@container bz-shell (min-width:560px){.bz-home .bz-home-art{max-inline-size:560px}
.bz-home .bz-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.bz-home .bz-home-demo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container bz-shell (min-width:768px){.bz-home section{padding-block:var(--bz-space-12)}.bz-home h1{font-size:2rem}
.bz-home .bz-home-hero{padding-block:var(--bz-space-12)}
.bz-home .bz-home-facts{grid-template-columns:repeat(3,minmax(0,1fr))}
.bz-home .bz-home-steps{grid-template-columns:repeat(3,minmax(0,1fr))}
.bz-home .bz-home-grid{gap:var(--bz-space-8)}.bz-home .bz-home-card{padding:var(--bz-space-7)}
.bz-home .bz-home-code pre{padding:var(--bz-space-7)}.bz-home .bz-home-demo-panel{padding:var(--bz-space-8)}}
@container bz-shell (min-width:900px){.bz-home .bz-home-hero-grid{grid-template-columns:7fr 5fr;column-gap:var(--bz-space-10)}
.bz-home .bz-home-art{inline-size:100%;max-inline-size:none}
.bz-home .bz-home-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container bz-shell (min-width:1024px){.bz-home .bz-home-hero{padding-block:var(--bz-space-13)}
.bz-home .bz-home-grid-principles{grid-template-columns:repeat(4,minmax(0,1fr))}
.bz-home .bz-home-demo-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.bz-home *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
.bz-home .bz-home-card-arrow{transform:none!important}}
:root[data-bz-motion="reduce"] .bz-home *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
:root[data-bz-motion="reduce"] .bz-home .bz-home-card-arrow{transform:none!important}
@media(forced-colors:active){
.bz-home,.bz-home .bz-home-hero,.bz-home .bz-home-principles,.bz-home .bz-home-card,.bz-home .bz-home-demo-panel,.bz-home .bz-home-code{background:Canvas;color:CanvasText}
.bz-home .bz-home-card,.bz-home .bz-home-demo-panel,.bz-home .bz-home-code,.bz-home .bz-home-art{border-color:CanvasText}
.bz-home a{color:LinkText;text-decoration:underline}
.bz-home .bz-home-cta,.bz-home .bz-home-copy,.bz-home .bz-home-reset,.bz-home .bz-home-demo-btn{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.bz-home .bz-home-well{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.bz-home .bz-home-code pre,.bz-home .bz-home-fact p,.bz-home .bz-home-card p,.bz-home .bz-home-hint,.bz-home .bz-home-card-meta{color:CanvasText}
.bz-home .pa-stage,.bz-home .pa-paper,.bz-home .pa-muted{fill:Canvas}
.bz-home .pa-solid,.bz-home .pa-awning{fill:CanvasText}
.bz-home .pa-inner,.bz-home .pa-floor,.bz-home .pa-wave,.bz-home .pa-detail,.bz-home .pa-string,.bz-home .pa-post,.bz-home .pa-counter{stroke:CanvasText}
.bz-home .pa-ink5,.bz-home .pa-awning{stroke:CanvasText}
.bz-home :focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const slugify = (v) => String(v || '').toLowerCase().replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const FAMILIES = {
  navigation: ['Navigation and layout', 'menu', 'Header, category menu and rail, breadcrumbs, bottom navigation, and footer.'],
  'navigation-and-layout': ['Navigation and layout', 'menu', 'Header, category rail, breadcrumbs, bottom navigation, and footer.'],
  discovery: ['Discovery', 'search', 'Search, filters, sorting, toolbar, pagination, countdown, and campaign banners.'],
  product: ['Product', 'tag', 'Cards, prices, stock, ratings, variants, quantity, seller, reviews, and questions.'],
  cart: ['Cart', 'cart', 'Line items, drawer, coupons, and price summary.'],
  checkout: ['Checkout', 'shield-check', 'Checkout sections, delivery options, and payment.'],
  'cart-and-checkout': ['Cart and checkout', 'cart', 'Cart, coupons, totals, delivery, address, payment, and one-time codes.'],
  forms: ['Forms and verification', 'list', 'Address, phone, one-time-code, and error-summary surfaces.'],
  orders: ['Orders, delivery and returns', 'box', 'Order lookup and order timeline.'],
  'forms-and-verification': ['Forms and verification', 'list', 'Address, phone, and one-time-code surfaces.'],
  feedback: ['Feedback and state', 'bell', 'Toasts, loading skeletons, and empty states.'],
  'feedback-and-state': ['Feedback and state', 'bell', 'Toasts, loading skeletons, empty states, and order timeline.'],
  trust: ['Trust', 'shield-check', 'Structured assurance claims with their terms beside them.'],
};
const FOUNDATIONS = [
  ['sliders', 'Design tokens', 'Semantic CSS custom properties every component reads. One theme block restyles the library.', '#/foundations/tokens'],
  ['eye', 'Colour', 'Light and dark palettes with computed contrast for every declared text pair.', '#/foundations/colour'],
  ['list', 'Typography', 'System font stacks with Bangla faces, tabular numerals, and a fixed type scale.', '#/foundations/typography'],
  ['grid-view', 'Spacing and layout', 'A 4px spacing scale, container thresholds, and shell widths.', '#/foundations/tokens'],
  ['categories', 'Icons', 'A custom-drawn icon set, one geometry, delivered as inline SVG.', '#/foundations/icons'],
  ['refresh', 'Motion', 'Short, tokenised transitions that collapse under reduced motion.', '#/foundations/motion'],
  ['user', 'Accessibility', 'Focus rings, forced-colors behaviour, keyboard patterns, and touch targets.', '#/foundations/accessibility'],
  ['shield-check', 'Honesty and localisation', 'Claim gating, fictional demo data, Bangla strings, and RTL rules.', '#/foundations/honesty'],
];
const card = ([key, title, body, href]) => `
  <article class="bz-home-card"><span class="bz-home-well">${icon(key)}</span>
  <h3><a href="${href}">${esc(title)}</a></h3><p>${esc(body)}</p>
  <span class="bz-home-card-arrow">${icon('arrow-right', 16)}</span></article>`;

const DEMO = { unitPoisha: 124900, referencePoisha: 199900, deliveryPoisha: 6000 };
const fallbackSnippet = [
  '<script type="module" src="components/product-card.js"></script>',
  '<bz-product-card',
  '  product-id="demo-p01"',
  '  name="Wireless earbuds (demo)"',
  '  seller-name="Demo seller"',
  '  art="prod-electronics"',
  '  price-poisha="124900"',
  '  stock-state="in-stock"',
  '  wishlist></bz-product-card>',
  '<script type="module">',
  "  document.addEventListener('bz-cart-add', (event) => {",
  '    console.log(event.detail);',
  '  });',
  '</script>',
].join('\n');

function snippetFromManifest(manifest) {
  if (!manifest || typeof manifest !== 'object') return fallbackSnippet;
  const tag = typeof manifest.tag === 'string' ? manifest.tag : 'bz-product-card';
  const file = typeof manifest.file === 'string' ? manifest.file : 'product-card.js';
  const known = new Set((manifest.attributes || []).map((a) => a && a.name).filter(Boolean));
  const wanted = [
    ['product-id', 'demo-p01'], ['name', 'Wireless earbuds (demo)'],
    ['seller-name', 'Demo seller'], ['art', 'prod-electronics'],
    ['price-poisha', String(DEMO.unitPoisha)], ['stock-state', 'in-stock'],
    ['wishlist', ''],
  ].filter(([name]) => !known.size || known.has(name));
  const events = (manifest.events || []).map((e) => e && e.name).filter(Boolean);
  const eventName = events.includes('bz-cart-add') ? 'bz-cart-add' : events[0];
  const lines = [`<script type="module" src="components/${file}"></script>`, `<${tag}`];
  wanted.forEach(([name, value], i) => {
    const last = i === wanted.length - 1;
    lines.push(`  ${name}${value ? `="${value}"` : ''}${last ? `></${tag}>` : ''}`);
  });
  if (eventName) lines.push('<script type="module">',
    `  document.addEventListener('${eventName}', (event) => {`,
    '    console.log(event.detail);', '  });', '</script>');
  return lines.join('\n');
}

function normaliseComponents(input) {
  const list = Array.isArray(input) ? input
    : input?.COMPONENTS || input?.components || input?.registry || input?.default;
  if (!Array.isArray(list)) return [];
  return list.filter((c) => c && (c.tag || c.slug) && c.status !== 'proposed');
}

export async function render(root, ctx = {}) {
  if (!root) return () => {};
  const page = document.createElement('div');
  page.className = 'bz-home';
  page.innerHTML = `<style>${CSS}</style>
  <section class="bz-home-hero" aria-labelledby="bz-home-title"><div class="bz-home-wrap bz-home-hero-grid">
    <div><p class="bz-home-eyebrow">Ecommerce marketplace components</p>
    <h1 id="bz-home-title" tabindex="-1">Single-file Web Components for ecommerce marketplaces</h1>
    <p class="bz-home-sub">Copy one file, drop one tag, ship. Every component is one self-contained JavaScript file with no dependencies and no build step. It works in a plain HTML page and inside any framework that renders HTML.</p>
    <div class="bz-home-ctas">
      <a class="bz-home-cta bz-home-cta-primary" href="#/components">${icon('categories', 20)}Browse components</a>
      <a class="bz-home-cta bz-home-cta-secondary" href="#/" data-quickstart>Read the quickstart</a>
    </div></div>
    <div class="bz-home-art">${HERO_SCENE}</div>
  </div></section>

  <section aria-labelledby="bz-home-what"><div class="bz-home-wrap">
    <h2 id="bz-home-what">What BazaarUI is</h2>
    <p class="bz-home-intro">BazaarUI is a component library for building ecommerce marketplace interfaces: product cards, cart drawers, checkout forms, order tracking, and the surfaces around them. Each component is a standard Web Component in a single file, themed through CSS custom properties, with prices in taka by default.</p>
    <p class="bz-home-intro">It is not a framework, a storefront theme, or a hosted service; there is no account and no package to install.</p>
    <div class="bz-home-facts">
      <div class="bz-home-fact"><span class="bz-home-well">${icon('copy')}</span><div><h3>One file per component</h3><p>The file defines the element, its styles, and its icons. Copy the file and the component is yours to read, audit, and adapt.</p></div></div>
      <div class="bz-home-fact"><span class="bz-home-well">${icon('sliders')}</span><div><h3>Themed by tokens</h3><p>Components read the same CSS custom properties, so one theme block restyles the library.</p></div></div>
      <div class="bz-home-fact"><span class="bz-home-well">${icon('check-disc')}</span><div><h3>Honest by construction</h3><p>Prices, discounts, stock, and deadlines render only from structured data the host supplies. The library invents no numbers.</p></div></div>
    </div>
  </div></section>

  <section aria-labelledby="bz-home-quickstart" data-quickstart-section><div class="bz-home-wrap">
    <h2 id="bz-home-quickstart" tabindex="-1">Quickstart</h2>
    <p class="bz-home-intro">There is nothing to install. Pick a component, copy its file into your project, and use its tag.</p>
    <ol class="bz-home-steps">
      <li class="bz-home-step"><span class="bz-home-step-num" aria-hidden="true">1</span><div><h3>Copy the file</h3><p>Take the component file from the repository, for example the product card file, and put it in your project. It has no dependencies to bring with it.</p></div></li>
      <li class="bz-home-step"><span class="bz-home-step-num" aria-hidden="true">2</span><div><h3>Load it</h3><p>Add one module script tag pointing at the file. The component registers itself; loading the same file twice is harmless.</p></div></li>
      <li class="bz-home-step"><span class="bz-home-step-num" aria-hidden="true">3</span><div><h3>Use the tag</h3><p>Write the custom element in your HTML, pass data as attributes, and listen for its events. The platform is the API.</p></div></li>
    </ol>
    <p class="bz-home-code-caption">The values in this example are fictional demo values.</p>
    <div class="bz-home-code">
      <div class="bz-home-code-head"><code data-code-file>product-card.js</code>
      <button type="button" class="bz-home-copy" data-copy aria-label="Copy">${icon('copy', 20)}<span data-copy-label>Copy</span></button></div>
      <pre tabindex="0" dir="ltr" role="region" aria-label="Quickstart code example" data-code-region><code data-code></code></pre>
    </div>
    <p class="bz-home-note">${icon('info-circle', 20)}<span>That is the whole integration. Load as many or as few components as the page needs. <a href="#/components">See every component</a></span></p>
  </div></section>

  <section aria-labelledby="bz-home-components"><div class="bz-home-wrap">
    <h2 id="bz-home-components">Components</h2>
    <p class="bz-home-intro" data-family-intro>Component families load from the registry.</p>
    <div class="bz-home-grid" data-family-grid></div>
    <a class="bz-home-more" href="#/components">Browse all components ${icon('arrow-right', 16)}</a>
  </div></section>

  <section aria-labelledby="bz-home-demo"><div class="bz-home-wrap">
    <h2 id="bz-home-demo">Try it live</h2>
    <p class="bz-home-disclosure">${icon('info-circle', 20)}<span>Demo data is fictional. Products, prices, and sellers below are invented for demonstration; the components and their arithmetic are real.</span></p>
    <div class="bz-home-demo-panel">
      <div class="bz-home-demo-bar"><span class="bz-home-short">Fictional demo data</span>
        <span class="bz-home-cart-count" data-cart-count>Demo cart: 0</span>
        <button type="button" class="bz-home-reset" data-reset>${icon('refresh', 20)}Reset demos</button></div>
      <div class="bz-home-demo-grid" data-demo-grid>
        <div class="bz-home-demo-cell" data-demo-cell="product"><h3><code>bz-product-card</code> Product card</h3><div data-demo-slot><div class="bz-home-skeleton" aria-hidden="true"></div></div><p class="bz-home-hint">Try the wishlist toggle and add to cart.</p></div>
        <div class="bz-home-demo-cell" data-demo-cell="price"><h3><code>bz-price-tag</code> Price and stock</h3><div data-demo-slot><div class="bz-home-skeleton" aria-hidden="true"></div></div><p class="bz-home-hint">Percent is computed from the labelled reference price.</p></div>
        <div class="bz-home-demo-cell" data-demo-cell="quantity"><h3><code>bz-quantity-stepper</code> Quantity and totals</h3><div data-demo-slot><div class="bz-home-skeleton" aria-hidden="true"></div></div><p class="bz-home-hint">Change the quantity; the total recomputes exactly. Delivery is a labelled demo charge.</p></div>
        <div class="bz-home-demo-cell" data-demo-cell="toast"><h3><code>bz-toast-stack</code> Toast feedback</h3><div data-demo-slot><div class="bz-home-skeleton" aria-hidden="true"></div></div><p class="bz-home-hint">Add to cart in the first demo, or use this button.</p></div>
      </div>
      <p class="bz-home-vh" role="status" data-demo-status>Loading demos</p>
    </div>
  </div></section>

  <section aria-labelledby="bz-home-foundations"><div class="bz-home-wrap">
    <h2 id="bz-home-foundations">Foundations</h2>
    <p class="bz-home-intro">The shared system under every component: colour, type, spacing, icons, motion, and the honesty rules.</p>
    <div class="bz-home-grid">${FOUNDATIONS.map(card).join('')}</div>
  </div></section>

  <section aria-labelledby="bz-home-patterns" data-patterns-section hidden><div class="bz-home-wrap">
    <h2 id="bz-home-patterns">Patterns</h2>
    <p class="bz-home-intro">Composed recipes that wire components together the way a marketplace page does.</p>
    <div class="bz-home-grid" data-pattern-grid></div>
  </div></section>

  <section class="bz-home-principles" aria-labelledby="bz-home-principles"><div class="bz-home-wrap">
    <h2 id="bz-home-principles">Principles</h2>
    <p class="bz-home-intro">Four rules every component is built and checked against.</p>
    <div class="bz-home-grid bz-home-grid-principles">
      <article class="bz-home-card"><span class="bz-home-well">${icon('copy')}</span><h3>Single file</h3><p>One component, one JavaScript file: element, styles, and icons together. If you only need the product card, you ship only the product card.</p></article>
      <article class="bz-home-card"><span class="bz-home-well">${icon('box')}</span><h3>Zero dependencies</h3><p>Components import nothing. No framework, no bundler, no build step, and nothing to break when a transitive dependency changes.</p></article>
      <article class="bz-home-card"><span class="bz-home-well">${icon('categories')}</span><h3>Custom icons</h3><p>Every icon is drawn for this library on one geometry and shipped as inline SVG.</p></article>
      <article class="bz-home-card"><span class="bz-home-well">${icon('shield-check')}</span><h3>No invented numbers</h3><p>Discounts need a labelled reference price, stock needs an exact count, deadlines need a real end time. Missing data renders as missing, never as a plausible default.</p></article>
    </div>
  </div></section>
  <p class="bz-home-vh" role="status" aria-live="polite" data-live></p>`;

  root.replaceChildren(page);
  const live = page.querySelector('[data-live]');
  const announce = (text) => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = text; }); };
  let alive = true;
  let copyTimer = 0;
  let observer = null;

  const quickstart = page.querySelector('[data-quickstart-section]');
  page.querySelector('[data-quickstart]').addEventListener('click', (event) => {
    event.preventDefault();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      || document.documentElement.dataset.bzMotion === 'reduce';
    quickstart.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    page.querySelector('#bz-home-quickstart').focus({ preventScroll: true });
  });

  const codeEl = page.querySelector('[data-code]');
  codeEl.textContent = fallbackSnippet;
  const copyBtn = page.querySelector('[data-copy]');
  copyBtn.addEventListener('click', async () => {
    const label = copyBtn.querySelector('[data-copy-label]');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(codeEl.textContent);
      label.textContent = 'Copied';
      copyBtn.firstElementChild.outerHTML = icon('check', 20);
      announce('Code copied');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        label.textContent = 'Copy';
        copyBtn.firstElementChild.outerHTML = icon('copy', 20);
      }, 2000);
    } catch {
      const region = page.querySelector('[data-code-region]');
      const range = document.createRange();
      range.selectNodeContents(codeEl);
      const selection = getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      region.focus();
      announce('Copy failed. The code is selected; copy it manually.');
    }
  });

  const loadFamilies = async () => {
    let components = normaliseComponents(ctx.components || ctx.manifest || ctx.registry);
    if (!components.length) {
      try { components = normaliseComponents(await import('../registry.js')); } catch { components = []; }
    }
    if (!alive) return;
    const intro = page.querySelector('[data-family-intro]');
    const grid = page.querySelector('[data-family-grid]');
    if (!components.length) {
      intro.textContent = 'Browse the components index for the current catalogue.';
      return;
    }
    const groups = new Map();
    for (const component of components) {
      const raw = component.group || component.category || component.family || 'components';
      const key = slugify(raw);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(component);
    }
    const families = [...groups.entries()].filter(([, items]) => items.length);
    intro.textContent = `${components.length} components in ${families.length} ${families.length === 1 ? 'family' : 'families'}.`;
    grid.innerHTML = families.map(([key, items]) => {
      const [label, keyIcon, scope] = FAMILIES[key]
        || [key.replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()), 'categories', 'Components in this family.'];
      const examples = items.slice(0, 3).map((c) => c.tag || `bz-${c.slug}`).join(', ');
      return `<article class="bz-home-card"><span class="bz-home-well">${icon(keyIcon)}</span>
        <h3><a href="#/components?group=${encodeURIComponent(key)}" aria-label="${esc(label)}, ${items.length} components">${esc(label)}</a></h3>
        <p>${esc(scope)}</p>
        <p class="bz-home-card-meta">${items.length} components — <code>${esc(examples)}</code></p>
        <span class="bz-home-card-arrow">${icon('arrow-right', 16)}</span></article>`;
    }).join('');
  };

  const PATTERN_CARDS = {
    'results-page': ['filter', 'Search and results page', 'Header and search entry, category rail, filters, toolbar, applied chips, honest result counts, and zero-results recovery.'],
    'product-detail': ['tag', 'Product detail page', 'Gallery, price, variants, quantity, seller, reviews, and questions composed for one product.'],
    cart: ['cart', 'Cart page', 'Line items, coupons, and an exact price summary wired together.'],
    checkout: ['shield-check', 'Checkout page', 'Delivery, address, payment, and one-time-code sections in one flow.'],
    'order-tracking': ['box', 'Order tracking page', 'Order lookup and timeline with honest status states.'],
  };
  const loadPatterns = async () => {
    try {
      const url = new URL('../routes.json', import.meta.url);
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) return;
      const data = await response.json();
      if (!alive) return;
      const routes = (Array.isArray(data.routes) ? data.routes : [])
        .filter((r) => r && r.routeId === 'pattern-page' && r.hash && r.slug);
      if (!routes.length) return;
      page.querySelector('[data-pattern-grid]').innerHTML = routes.map((r) => {
        const known = PATTERN_CARDS[r.slug];
        const title = known ? known[1] : String(r.title?.en || r.slug).replace(/ - BazaarUI$/, '');
        return card([known ? known[0] : 'categories', title,
          known ? known[2] : 'A composed marketplace recipe.', r.hash]);
      }).join('');
      page.querySelector('[data-patterns-section]').hidden = false;
    } catch { /* No live pattern routes proven; the section stays omitted. */ }
  };

  const loadSnippet = async () => {
    try {
      const url = new URL('../../manifest/components/product-card.json', import.meta.url);
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) return;
      const manifest = await response.json();
      if (!alive) return;
      codeEl.textContent = snippetFromManifest(manifest);
      if (manifest.file) page.querySelector('[data-code-file]').textContent = manifest.file;
    } catch { /* Static fallback snippet remains; counts are never faked. */ }
  };

  /* Live demos: real shipped elements, fictional labelled data. */
  let cartCount = 0;
  let toastStack = null;
  let updateQuantitySummary = null;
  const cartEl = page.querySelector('[data-cart-count]');
  const setCart = (n) => { cartCount = n; cartEl.textContent = `Demo cart: ${n}`; };
  const pushToast = () => toastStack?.push?.({ kind: 'success', category: 'echo', title: 'Added to cart (demo)' });

  const summaryAttrs = (quantity) => {
    const subtotal = DEMO.unitPoisha * quantity;
    const total = subtotal + DEMO.deliveryPoisha;
    return {
      total: String(total),
      parcels: JSON.stringify([{
        id: 'demo-parcel', sellerName: 'Demo seller', itemCount: quantity,
        itemsSubtotalPoisha: subtotal,
        delivery: { state: 'exact', amountPoisha: DEMO.deliveryPoisha, zoneLabel: 'Demo zone', methodLabel: 'Demo delivery' },
        dueOnDeliveryPoisha: total,
      }]),
    };
  };

  const mountDemos = async () => {
    const cells = Object.fromEntries([...page.querySelectorAll('[data-demo-cell]')]
      .map((cell) => [cell.dataset.demoCell, cell.querySelector('[data-demo-slot]')]));
    const load = (file) => import(new URL(`../../components/${file}`, import.meta.url).href);
    const fail = (slot, retry) => {
      slot.innerHTML = `<div class="bz-home-demo-error"><p>This demo could not load.</p>
        <button type="button" class="bz-home-demo-btn">Retry demo</button></div>`;
      slot.querySelector('button').addEventListener('click', retry);
    };

    const mountProduct = async () => {
      try {
        await load('product-card.js');
        if (!alive) return;
        cells.product.innerHTML = `<bz-product-card product-id="demo-p01" heading-level="4"
          name="Wireless earbuds (demo)" seller-name="Demo seller" art="prod-electronics"
          price-poisha="${DEMO.unitPoisha}" stock-state="in-stock" wishlist></bz-product-card>`;
        const el = cells.product.querySelector('bz-product-card');
        el.addEventListener('bz-cart-add', () => { setCart(cartCount + 1); pushToast(); announce(`Demo cart: ${cartCount}`); });
        el.addEventListener('bz-wishlist-toggle', (event) => {
          if (!event.defaultPrevented) el.toggleAttribute('wishlisted', Boolean(event.detail?.value));
        });
      } catch { if (alive) fail(cells.product, mountProduct); }
    };
    const mountPrice = async () => {
      try {
        await Promise.all([load('price-tag.js'), load('stock-status.js')]);
        if (!alive) return;
        cells.price.innerHTML = `<bz-price-tag context="detail" amount-poisha="${DEMO.unitPoisha}"
          reference-poisha="${DEMO.referencePoisha}" reference-kind="lowest-30d"></bz-price-tag>
          <bz-stock-status context="detail" mode="in-stock" scope-label="Demo seller"
          checked-at="2026-12-24T12:00:00+06:00" server-now="2026-12-24T12:00:00+06:00"></bz-stock-status>`;
      } catch { if (alive) fail(cells.price, mountPrice); }
    };
    const mountQuantity = async () => {
      try {
        await Promise.all([load('quantity-stepper.js'), load('price-summary.js')]);
        if (!alive) return;
        const attrs = summaryAttrs(2);
        cells.quantity.innerHTML = `<bz-quantity-stepper entity-id="demo-p01" label="Wireless earbuds (demo)"
          value="2" min="1" max="5" min-reason="minimum-order" max-reason="per-order" size="detail"></bz-quantity-stepper>
          <bz-price-summary variant="cart" heading-level="4" total-poisha="${attrs.total}"
          payment-kind="cod" pay-now-poisha="0" due-on-delivery-poisha="${attrs.total}"
          tax-state="none" parcels='${attrs.parcels}' discounts="[]" fees="[]"></bz-price-summary>`;
        const stepper = cells.quantity.querySelector('bz-quantity-stepper');
        const summary = cells.quantity.querySelector('bz-price-summary');
        updateQuantitySummary = (quantity) => {
          if (!Number.isInteger(quantity)) return;
          const next = summaryAttrs(quantity);
          summary.setAttribute('parcels', next.parcels);
          summary.setAttribute('total-poisha', next.total);
          summary.setAttribute('due-on-delivery-poisha', next.total);
        };
        stepper.addEventListener('bz-quantity-change', (event) => {
          updateQuantitySummary(Number(event.detail?.value));
        });
      } catch { if (alive) fail(cells.quantity, mountQuantity); }
    };
    const mountToast = async () => {
      try {
        await load('toast-stack.js');
        if (!alive) return;
        cells.toast.innerHTML = `<button type="button" class="bz-home-demo-btn" data-toast-btn>Show demo toast</button>
          <bz-toast-stack placement="inline" surface="browse"></bz-toast-stack>`;
        toastStack = cells.toast.querySelector('bz-toast-stack');
        cells.toast.querySelector('[data-toast-btn]').addEventListener('click', pushToast);
      } catch { if (alive) fail(cells.toast, mountToast); }
    };
    await Promise.allSettled([mountProduct(), mountPrice(), mountQuantity(), mountToast()]);
    if (alive) page.querySelector('[data-demo-status]').textContent = '';
  };

  page.querySelector('[data-reset]').addEventListener('click', () => {
    setCart(0);
    const cardEl = page.querySelector('bz-product-card');
    cardEl?.removeAttribute('wishlisted');
    const stepper = page.querySelector('bz-quantity-stepper');
    if (stepper) stepper.setAttribute('value', '2');
    updateQuantitySummary?.(2);
    toastStack?.clear?.();
    announce('Demos reset');
  });

  const demoPanel = page.querySelector('.bz-home-demo-panel');
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { observer.disconnect(); mountDemos(); }
    }, { rootMargin: '320px' });
    observer.observe(demoPanel);
  } else mountDemos();

  await Promise.allSettled([loadFamilies(), loadSnippet(), loadPatterns()]);
  return () => { alive = false; clearTimeout(copyTimer); observer?.disconnect(); };
}

export default render;
