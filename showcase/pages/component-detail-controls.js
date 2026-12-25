/* BazaarUI showcase component-detail controls (applier seat 48).
 *
 * Owns exactly this module (apply-rulings R-05): bounded controls generated
 * from the component manifest, the event log, the generated copy snippet,
 * preset reset, and the API tables (attributes, properties, events, slots,
 * tokens, icons, strings). The detail page owns the stage, presets row and
 * the live element; this module never creates the component.
 *
 * Contract:
 *   mountControls(root, { manifest, element, ctx }) -> cleanup()
 *   default export is mountControls.
 *   manifest: one manifest/components/<slug>.json object.
 *   element:  the live custom element instance in the stage.
 *   ctx (all optional): {
 *     presetLabel,           // name of the preset reset returns to
 *     onReset,               // () => void | Element | Promise<Element|void>
 *                            //   parent-owned preset restore; a returned
 *                            //   element is rebound (remount case)
 *     onChange,              // ({kind, name, modified}) after a control edit
 *     announce,              // (message) polite live-region sink
 *     importPath,            // snippet import src override
 *     headingLevel,          // 2..4, default 3
 *   }
 *   If the parent replaces the element outside onReset it must remount this
 *   module; listeners are bound to the element given here.
 *
 * Laws honoured: zero emoji, custom inline SVG only, no external resources,
 * no storage, no network. Invalid control input is prevented: it is never
 * applied to the element, the field shows why, and the snippet keeps
 * describing the real preview. Class D (and "sensitive") values are never
 * shown: no control reads them out, the snippet omits them, and the event
 * log renders them as "[redacted: length N]" / "[redacted: N items]" /
 * "[redacted: N fields]" only. Undeclared detail keys are redacted too,
 * because they carry no sensitivity declaration to trust.
 * Chrome copy is English: unreviewed Bangla never renders (shell law), and
 * manifest identifiers are never localised. Runtime unverified by this seat:
 * no local builds, tests or servers; CI and live browser checks judge.
 */

const ICONS = {
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  lock: '<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
  sliders: '<path d="M4 5.5h1.5M10.5 5.5H20M4 12h9.5M18.5 12H20M4 18.5h2.5M11.5 18.5H20"/><circle cx="8" cy="5.5" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18.5" r="2.5"/>',
  list: '<path d="M9.5 6.5H20M9.5 12h10.5M9.5 17.5H20"/><circle cx="5.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/>',
};
const FLIP = new Set(['sliders', 'list']);
const icon = (key, size = 18) =>
  `<svg class="bz-dc-ic${FLIP.has(key) ? ' bz-dc-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS.list}</svg>`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const text = (v) => (v && typeof v === 'object' ? (v.en ?? '') : (v ?? ''));
const arr = (v) => (Array.isArray(v) ? v : []);
const humanize = (name) => String(name || '')
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ')
  .replace(/\b\w/g, (c) => c.toUpperCase());
const isSecret = (sensitivity) => sensitivity === 'class-d' || sensitivity === 'sensitive';
const SCALAR = new Set(['string', 'id', 'url', 'art-key', 'date', 'datetime',
  'boolean', 'enum', 'int', 'integer', 'count', 'money-poisha', 'decimal', 'number']);
const INT_TYPES = new Set(['int', 'integer', 'count', 'money-poisha']);
const ABSENT = '\u0000absent';
let uidSeq = 0;

/* Fold Bengali / Arabic-Indic / fullwidth digits to Latin before validating
   numeric input, so a visitor typing in their own numerals is not rejected.
   Fullwidth range is U+FF10-U+FF19 (apply-rulings R-04). */
const foldDigits = (s) => String(s).replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (c) => {
  const cp = c.codePointAt(0);
  if (cp >= 0x09e6 && cp <= 0x09ef) return String(cp - 0x09e6);
  if (cp >= 0x0660 && cp <= 0x0669) return String(cp - 0x0660);
  if (cp >= 0x06f0 && cp <= 0x06f9) return String(cp - 0x06f0);
  return String(cp - 0xff10);
});

/* Bounded validation: returns { ok, value } or { ok:false, error }.
   value === null means "absent" (remove attribute / clear property). */
function validateValue(def, raw) {
  const type = def.type || 'string';
  const cons = def.constraints || {};
  const required = !!def.required;
  let v = raw == null ? '' : String(raw);
  if (INT_TYPES.has(type) || type === 'decimal' || type === 'number') v = foldDigits(v.trim());
  if (v === '') {
    if (type === 'string' && !required) return { ok: true, value: '' };
    if (required) return { ok: false, error: 'Required. Enter a value; an empty value is not applied.' };
    return { ok: true, value: null };
  }
  if (cons.maxLength != null && v.length > cons.maxLength)
    return { ok: false, error: `Too long: at most ${cons.maxLength} characters. Not applied.` };
  if (cons.pattern) {
    let re = null;
    try { re = new RegExp(cons.pattern); } catch { re = null; }
    if (re && !re.test(v)) return { ok: false, error: 'Does not match the declared pattern. Not applied.' };
  }
  if (type === 'enum') {
    const values = arr(def.enumValues).map(String);
    if (!values.includes(v))
      return { ok: false, error: `Choose one of: ${values.join(', ')}. Not applied.` };
    return { ok: true, value: v };
  }
  if (INT_TYPES.has(type)) {
    if (!/^-?\d+$/.test(v))
      return { ok: false, error: type === 'money-poisha'
        ? 'Integer poisha only, no decimal point. Not applied.'
        : 'Whole number only. Not applied.' };
    const n = Number(v);
    if (!Number.isSafeInteger(n)) return { ok: false, error: 'Number is too large. Not applied.' };
    const min = cons.min != null ? cons.min : (type === 'count' || type === 'money-poisha' ? 0 : null);
    if (min != null && n < min) return { ok: false, error: `Minimum is ${min}. Not applied.` };
    if (cons.max != null && n > cons.max) return { ok: false, error: `Maximum is ${cons.max}. Not applied.` };
    return { ok: true, value: String(n) };
  }
  if (type === 'decimal' || type === 'number') {
    if (!/^-?\d+(\.\d+)?$/.test(v)) return { ok: false, error: 'Number only, for example 4.6. Not applied.' };
    const n = Number(v);
    if (!Number.isFinite(n)) return { ok: false, error: 'Number is too large. Not applied.' };
    if (cons.min != null && n < cons.min) return { ok: false, error: `Minimum is ${cons.min}. Not applied.` };
    if (cons.max != null && n > cons.max) return { ok: false, error: `Maximum is ${cons.max}. Not applied.` };
    return { ok: true, value: v };
  }
  if (type === 'url') {
    const bad = /[\s\u0000-\u001f]/.test(v) || v.startsWith('//') ||
      /^[a-z][a-z0-9+.-]*:/i.test(v) && !/^https:\/\//i.test(v);
    if (bad) return { ok: false, error: 'Relative path or https URL only. Other schemes are not applied, and the playground never fetches the URL.' };
    return { ok: true, value: v };
  }
  if (type === 'date') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (!d || d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3])
      return { ok: false, error: 'Date as YYYY-MM-DD. Not applied.' };
    return { ok: true, value: v };
  }
  if (type === 'datetime') {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v) || Number.isNaN(Date.parse(v)))
      return { ok: false, error: 'Date-time with offset, for example 2026-12-25T20:00:00+06:00. Not applied.' };
    return { ok: true, value: v };
  }
  if (type === 'art-key' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v))
    return { ok: false, error: 'Art key: lowercase letters, digits and hyphens. Not applied.' };
  if (type === 'id' && /\s/.test(v))
    return { ok: false, error: 'Identity value cannot contain spaces. Not applied.' };
  return { ok: true, value: v };
}

const takaHint = (raw) => {
  const v = foldDigits(String(raw ?? '').trim());
  if (!/^\d+$/.test(v)) return 'Integer poisha.';
  const n = BigInt(v);
  return `Integer poisha. Equals ${n / 100n}.${String(n % 100n).padStart(2, '0')} taka.`;
};

/* Class D display form: shape only, never the value. */
function redacted(v) {
  if (typeof v === 'string') return `[redacted: length ${v.length}]`;
  if (Array.isArray(v)) return `[redacted: ${v.length} items]`;
  if (v && typeof v === 'object') return `[redacted: ${Object.keys(v).length} fields]`;
  if (v == null) return '[redacted: absent]';
  return '[redacted]';
}
const SECRET_KEY = /(code|phone|email|query|password|pin|token|secret|address|coupon|attemptref)/i;

function sanitizeValue(v, secretKeys, depth) {
  if (depth > 4) return '[truncated]';
  if (Array.isArray(v)) return v.slice(0, 20).map((x) => sanitizeValue(x, secretKeys, depth + 1));
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, val] of Object.entries(v))
      out[k] = (secretKeys.has(k) || SECRET_KEY.test(k))
        ? redacted(val) : sanitizeValue(val, secretKeys, depth + 1);
    return out;
  }
  if (typeof v === 'string' && v.length > 300) return v.slice(0, 300) + '...';
  return v === undefined ? null : v;
}

/* Detail in manifest schema order. Declared public keys show their real
   (fictional demo) value; Class D / sensitive keys and any undeclared key
   show length/count only. */
function sanitizeDetail(eventDef, detail, secretKeys) {
  const out = {};
  const declared = new Map(arr(eventDef.detail).map((d) => [d.key, d]));
  const src = detail && typeof detail === 'object' ? detail : {};
  for (const d of arr(eventDef.detail)) {
    if (!(d.key in src)) continue;
    out[d.key] = isSecret(d.sensitivity) ? redacted(src[d.key])
      : sanitizeValue(src[d.key], secretKeys, 0);
  }
  for (const k of Object.keys(src))
    if (!declared.has(k)) out[k] = redacted(src[k]);
  return out;
}

const defaultText = (def) => {
  const d = def.default;
  if (!d || d.kind === 'none' || d.value == null)
    return d && d.kind && d.kind !== 'none' ? `${d.kind} default` : 'None — absent renders empty';
  return `${d.value} (${d.kind || 'default'})`;
};
const typeText = (def) => def.type === 'enum' && arr(def.enumValues).length
  ? `enum: ${arr(def.enumValues).join(', ')}` : (def.type || 'string');
const schemaSummary = (def) => {
  const s = def.schema;
  if (!s) return '';
  if (typeof s === 'string') return s;
  const fields = arr(s.fields).map((f) =>
    `${f.name}: ${f.type || 'string'}${f.required ? ' (required)' : ''}` +
    (isSecret(f.sensitivity) ? ' (Class D)' : '')).join('; ');
  return [s.kind, s.maxItems != null ? `max ${s.maxItems} items` : '', fields]
    .filter(Boolean).join('; ');
};

const CSS = `
.bz-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-dc{color-scheme:light dark;
--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .bz-dc,:root[data-theme="dark"] .bz-dc{color-scheme:dark}
:root[data-bz-theme="light"] .bz-dc,:root[data-theme="light"] .bz-dc{color-scheme:light}
.bz-dc *{box-sizing:border-box}.bz-dc [hidden]{display:none!important}
.bz-dc h3,.bz-dc h4,.bz-dc h5{margin:0;line-height:1.3}
.bz-dc section{margin-block-start:var(--bz-space-9)}.bz-dc section:first-child{margin-block-start:0}
.bz-dc .bz-dc-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4) var(--bz-space-6)}
.bz-dc .bz-dc-head h3{font-size:1.25rem;font-weight:700}
.bz-dc .bz-dc-caption{color:var(--_text-muted);font-size:0.875rem;margin:var(--bz-space-4) 0 0;max-inline-size:72ch}
.bz-dc .bz-dc-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-dc :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-dc .bz-dc-ic{flex:none}
[dir="rtl"] .bz-dc .bz-dc-flip{transform:scaleX(-1)}
.bz-dc .bz-dc-btn{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;padding-inline:calc(var(--bz-space-5) + var(--bz-space-1));
border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_surface);
color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer}
.bz-dc .bz-dc-btn:hover{background:var(--_muted)}
.bz-dc .bz-dc-panel{margin-block-start:var(--bz-space-6);padding:var(--bz-space-6);background:var(--_surface);
border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px)}
.bz-dc .bz-dc-tools{display:flex;flex-wrap:wrap;gap:var(--bz-space-5);align-items:end;margin-block-start:var(--bz-space-6)}
.bz-dc .bz-dc-filter{flex:1 1 240px;min-inline-size:0}
.bz-dc .bz-dc-filter label{display:block;font-weight:650;font-size:0.875rem;margin-block-end:var(--bz-space-3)}
.bz-dc input[type="search"],.bz-dc input[type="text"],.bz-dc select{inline-size:100%;min-block-size:44px;
padding-inline:var(--bz-space-5);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);
background:var(--_surface);color:var(--_text);font:inherit;font-size:1rem}
.bz-dc input[aria-invalid="true"]{border:2px solid var(--_danger-text)}
.bz-dc .bz-dc-count{color:var(--_text-muted);font-size:0.875rem;font-variant-numeric:tabular-nums}
.bz-dc .bz-dc-modified{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4) var(--bz-space-5);margin-block-start:var(--bz-space-5);
padding:var(--bz-space-4) var(--bz-space-5);background:var(--_primary-soft);border-radius:var(--bz-radius-md,12px);font-size:0.875rem}
.bz-dc fieldset{border:0;margin:var(--bz-space-8) 0 0;padding:0;min-inline-size:0}
.bz-dc legend{font-size:0.9375rem;font-weight:700;padding:0;margin-block-end:var(--bz-space-5)}
.bz-dc .bz-dc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:var(--bz-space-6)}
.bz-dc .bz-dc-row{min-inline-size:0;padding:var(--bz-space-5);border:1px solid var(--_border);
border-radius:var(--bz-radius-md,12px);background:var(--_surface)}
.bz-dc .bz-dc-row-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--bz-space-2) var(--bz-space-4);margin-block-end:var(--bz-space-3)}
.bz-dc .bz-dc-row-head label{font-weight:650;font-size:0.875rem}
.bz-dc code{font-family:var(--_mono);font-size:0.78125rem;unicode-bidi:isolate;overflow-wrap:anywhere}
.bz-dc .bz-dc-chip{display:inline-flex;align-items:center;gap:var(--bz-space-2);padding:var(--bz-space-1) var(--bz-space-4);border-radius:999px;
background:var(--_muted);color:var(--_text);font-size:0.75rem;font-weight:650}
.bz-dc .bz-dc-chip-danger{background:var(--_danger-tint);color:var(--_danger-text)}
.bz-dc .bz-dc-hint{color:var(--_text-muted);font-size:0.8125rem;margin:var(--bz-space-3) 0 0}
.bz-dc .bz-dc-error{color:var(--_danger-text);font-size:0.8125rem;font-weight:650;margin:var(--bz-space-3) 0 0}
.bz-dc .bz-dc-state{color:var(--_text-muted);font-size:0.75rem;margin:var(--bz-space-3) 0 0}
.bz-dc .bz-dc-inputwrap{display:flex;gap:var(--bz-space-4);align-items:stretch}
.bz-dc .bz-dc-inputwrap input{flex:1;min-inline-size:0}
.bz-dc .bz-dc-clear{flex:none;inline-size:44px;min-block-size:44px;display:grid;place-items:center;
border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);
background:var(--_surface);color:var(--_primary-text);cursor:pointer}
.bz-dc .bz-dc-clear:hover{background:var(--_muted)}
.bz-dc .bz-dc-check{display:flex;align-items:center;gap:var(--bz-space-5);min-block-size:44px;cursor:pointer;font-weight:650;font-size:0.875rem}
.bz-dc .bz-dc-check input{appearance:none;flex:none;inline-size:24px;block-size:24px;margin:0;
border:2px solid var(--_border-strong);border-radius:6px;background:var(--_surface);display:grid;place-items:center;cursor:pointer}
.bz-dc .bz-dc-check input:checked{background:var(--_primary);border-color:var(--_primary)}
.bz-dc .bz-dc-check input:checked::after{content:"";inline-size:12px;block-size:12px;background:var(--_on-primary);
clip-path:polygon(14% 44%,0 65%,50% 100%,100% 16%,80% 0%,43% 62%)}
.bz-dc .bz-dc-readonly{display:flex;gap:calc(var(--bz-space-4) + var(--bz-space-1));align-items:flex-start;min-block-size:44px;padding-block:var(--bz-space-4);color:var(--_text-muted);font-size:0.875rem}
.bz-dc .bz-dc-readonly .bz-dc-ic{color:var(--_primary-text);margin-block-start:var(--bz-space-1)}
.bz-dc .bz-dc-log{margin-block-start:var(--bz-space-6);max-block-size:320px;overflow:auto;background:var(--_inset);
border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px)}
.bz-dc .bz-dc-log-empty{padding:var(--bz-space-6);color:var(--_text-muted);font-size:0.875rem;margin:0}
.bz-dc .bz-dc-entry{padding:var(--bz-space-5) var(--bz-space-6);border-block-end:1px solid var(--_border)}
.bz-dc .bz-dc-entry:last-child{border-block-end:0}
.bz-dc .bz-dc-entry-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-3) calc(var(--bz-space-4) + var(--bz-space-1))}
.bz-dc .bz-dc-seq,.bz-dc .bz-dc-elapsed{font-family:var(--_mono);font-size:0.75rem;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.bz-dc .bz-dc-event-name{font-family:var(--_mono);font-size:0.875rem;font-weight:700;overflow-wrap:anywhere}
.bz-dc .bz-dc-entry pre{margin:var(--bz-space-4) 0 0;padding:var(--bz-space-5);overflow-x:auto;background:var(--_surface);
border-radius:var(--bz-radius-sm,8px);font-family:var(--_mono);font-size:0.78125rem;line-height:1.55;tab-size:2}
.bz-dc .bz-dc-log-foot{padding:calc(var(--bz-space-4) + var(--bz-space-1)) var(--bz-space-6);color:var(--_text-muted);font-size:0.8125rem;border-block-start:1px solid var(--_border)}
.bz-dc .bz-dc-code{margin-block-start:var(--bz-space-6);border:1px solid var(--_border);
border-radius:var(--bz-radius-md,12px);background:var(--_inset);overflow:hidden}
.bz-dc .bz-dc-code-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--bz-space-4);
min-block-size:52px;padding:var(--bz-space-2) var(--bz-space-4) var(--bz-space-2) var(--bz-space-6);background:var(--_muted);border-block-end:1px solid var(--_border)}
.bz-dc .bz-dc-code pre{margin:0;padding:var(--bz-space-6);overflow:auto;max-block-size:480px;
font-family:var(--_mono);font-size:0.8125rem;line-height:1.55;tab-size:2;color:var(--_text)}
.bz-dc .bz-dc-api-sub{margin-block-start:calc(var(--bz-space-8) + var(--bz-space-2))}
.bz-dc .bz-dc-api-sub h3,.bz-dc .bz-dc-api-sub h4,.bz-dc .bz-dc-api-sub h5{font-size:1.0625rem;font-weight:700}
/* position:relative makes the wrap the containing block for the
   absolutely-positioned .bz-sr spans in table cells; without it they
   escape the overflow-x clipping and stretch document scrollWidth
   past the viewport (BZC-GEO-001) even though nothing is visible. */
.bz-dc .bz-dc-tablewrap{position:relative;margin-block-start:var(--bz-space-5);overflow-x:auto;border:1px solid var(--_border);
border-radius:var(--bz-radius-md,12px);background:var(--_surface)}
.bz-dc table{border-collapse:collapse;inline-size:100%;font-size:0.875rem}
.bz-dc caption{text-align:start;padding:var(--bz-space-5);font-weight:650}
.bz-dc th,.bz-dc td{padding:var(--bz-space-4) var(--bz-space-5);text-align:start;vertical-align:top;border-block-end:1px solid var(--_border)}
.bz-dc thead th{background:var(--_muted);font-size:0.8125rem}
.bz-dc tbody th{font-family:var(--_mono);font-size:0.8125rem;white-space:nowrap}
.bz-dc td{min-inline-size:120px}.bz-dc td.bz-dc-desc{min-inline-size:240px}
.bz-dc .bz-dc-detail-keys{margin:0;padding:0;list-style:none}
.bz-dc .bz-dc-detail-keys li{margin-block-end:var(--bz-space-2)}
.bz-dc .bz-dc-swatch{display:inline-block;inline-size:16px;block-size:16px;border:1px solid var(--_border-strong);
border-radius:4px;vertical-align:-3px;margin-inline-end:var(--bz-space-4)}
.bz-dc .bz-dc-empty{color:var(--_text-muted);margin:var(--bz-space-5) 0 0}
.bz-dc .bz-dc-back{margin:var(--bz-space-7) 0 0}
@container bz-shell (min-width:900px){.bz-dc .bz-dc-back{display:none}}
@media (prefers-reduced-motion:reduce){.bz-dc *{transition:none!important;animation:none!important}}
@media (forced-colors:active){
.bz-dc .bz-dc-panel,.bz-dc .bz-dc-row,.bz-dc .bz-dc-log,.bz-dc .bz-dc-code,.bz-dc .bz-dc-tablewrap{border-color:ButtonText}
.bz-dc :focus-visible{outline-color:Highlight;box-shadow:none}
.bz-dc .bz-dc-check input{border-color:ButtonText}
.bz-dc .bz-dc-check input:checked{background:Highlight}
.bz-dc .bz-dc-check input:checked::after{background:HighlightText}
.bz-dc .bz-dc-swatch{border-color:ButtonText}}
`;

/* ---------------- API tables (generated from the manifest) ---------------- */

function tableHTML(tag, title, columns, rows, emptyText, captionNote, subH = 'h4') {
  const head = columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('');
  const body = rows.length ? `
    <div class="bz-dc-tablewrap" role="region" tabindex="0" aria-label="${esc(tag + ' ' + title.toLowerCase())} table, scrollable">
      <table><caption>${esc(tag + ' ' + title.toLowerCase())}${captionNote ? ' — ' + esc(captionNote) : ''}</caption>
      <thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>
    </div>` : `<p class="bz-dc-empty">${esc(emptyText)}</p>`;
  return `<div class="bz-dc-api-sub"><${subH}>${esc(title)} <span class="bz-dc-count" dir="ltr">(${rows.length})</span></${subH}>${body}</div>`;
}

function apiHTML(manifest, subH) {
  const tag = manifest.tag || 'component';
  const attrs = arr(manifest.attributes).map((a) => `<tr>
    <th scope="row">${esc(a.name)}</th><td><code>${esc(typeText(a))}</code></td>
    <td>${a.required ? 'Required' : 'Optional'}</td><td>${esc(defaultText(a))}</td>
    <td>${isSecret(a.sensitivity) ? 'Class D — never shown' : 'Public'}</td>
    <td class="bz-dc-desc">${esc(text(a.description))}${a.invalidBehaviour ? ` Invalid value: ${esc(a.invalidBehaviour)}.` : ''}</td></tr>`);
  const props = arr(manifest.properties).map((p) => `<tr>
    <th scope="row">${esc(p.name)}</th><td><code>${esc(typeText(p))}</code></td>
    <td>${esc(p.access || 'read-write')}</td>
    <td>${p.attribute ? `<code>${esc(p.attribute)}</code>` : 'Property only'}</td>
    <td>${esc(defaultText(p))}</td>
    <td class="bz-dc-desc">${esc(text(p.description))}${schemaSummary(p) ? ` Schema: ${esc(schemaSummary(p))}.` : ''}${isSecret(p.sensitivity) ? ' Class D — value never shown in this showcase.' : ''}</td></tr>`);
  for (const m of arr(manifest.methods)) props.push(`<tr>
    <th scope="row">${esc(m.name)}</th><td>Method</td><td><span aria-hidden="true">—</span><span class="bz-sr">Not available</span></td>
    <td><code>${esc(m.signature || m.name + '()')}</code></td>
    <td>${esc(m.returns || 'void')}</td>
    <td class="bz-dc-desc">${esc(text(m.description))}</td></tr>`);
  const events = arr(manifest.events).map((e) => `<tr>
    <th scope="row">${esc(e.name)}</th>
    <td>${e.cancelable ? 'Yes' : 'No'}${e.vetoMeaning ? ` — ${esc(text(e.vetoMeaning) || e.vetoMeaning)}` : ''}</td>
    <td>${e.neverLog ? 'Never log' : 'Loggable'}</td>
    <td class="bz-dc-desc">${arr(e.detail).length
      ? `<ul class="bz-dc-detail-keys">${arr(e.detail).map((d) =>
          `<li><code>${esc(d.key)}</code> ${esc(typeText(d))}${d.required ? ', required' : ', optional'}` +
          `${isSecret(d.sensitivity) ? ' — <strong>Class D, redacted in the log</strong>' : ''}</li>`).join('')}</ul>`
      : 'No detail keys.'}</td>
    <td class="bz-dc-desc">${esc(text(e.description))}</td></tr>`);
  const slots = arr(manifest.slots).map((s) => `<tr>
    <th scope="row">${esc(s.name || '(default)')}</th>
    <td>${s.required ? 'Required' : 'Optional'}</td>
    <td>${esc(text(s.fallbackDescription) || s.fallback || 'Nothing')}</td>
    <td>${esc(s.contentKind || 'content')}</td>
    <td class="bz-dc-desc">${esc(text(s.description))}${text(s.keyboardNote) ? ` Keyboard: ${esc(text(s.keyboardNote))}` : ''}</td></tr>`);
  const colourish = /(bg|surface|text|border|primary|sale|saved|success|warning|danger|accent|star|cat-|on-|focus|scrim|tint|soft|hover|overlay|raised|inset|muted)/;
  const tokens = arr(manifest.tokens).map((t) => {
    const name = String(t.name || '');
    const swatch = /^--bz-[a-z0-9-]+$/.test(name) && colourish.test(name)
      ? `<span class="bz-dc-swatch" style="background:var(${name})" aria-hidden="true"></span>` : '';
    return `<tr><th scope="row">${swatch}${esc(name)}</th>
      <td class="bz-dc-desc">${esc(text(t.role) || t.role || 'semantic')}</td></tr>`;
  });
  const icons = arr(manifest.icons).map((i) => `<tr>
    <th scope="row">${esc(i.key)}</th><td class="bz-dc-desc">${esc(text(i.usage))}</td></tr>`);
  const strings = arr(manifest.strings).map((s) => `<tr>
    <th scope="row">${esc(s.key)}</th>
    <td>${arr(s.placeholders).length ? arr(s.placeholders).map((p) => `<code>{${esc(p)}}</code>`).join(' ') : 'None'}</td>
    <td class="bz-dc-desc">${esc(text(s.description))}</td></tr>`);
  return [
    tableHTML(tag, 'Attributes', ['Attribute', 'Type', 'Required', 'Default', 'Sensitivity', 'Description'],
      attrs, 'This component declares no attributes in its manifest.', null, subH),
    tableHTML(tag, 'Properties', ['Property', 'Type', 'Access', 'Attribute', 'Default / returns', 'Description'],
      props, 'This component declares no properties or methods in its manifest.', null, subH),
    tableHTML(tag, 'Events', ['Event', 'Cancelable', 'Logging', 'Detail', 'Description'],
      events, 'This component emits no events.',
      'all events bubble and are composed unless the manifest says otherwise', subH),
    tableHTML(tag, 'Slots', ['Slot', 'Required', 'Fallback', 'Content kind', 'Description'],
      slots, 'This component has no slots; all content comes from attributes and properties.', null, subH),
    tableHTML(tag, 'Tokens', ['Token', 'Role in this component'],
      tokens, 'This component consumes no design tokens in its manifest.',
      'values live in the colour foundations; override the token, not the component', subH),
    tableHTML(tag, 'Icons', ['Icon key', 'Usage'],
      icons, 'This component uses no icons in its manifest.',
      'keys only; glyphs are custom-drawn inside the component file', subH),
    tableHTML(tag, 'Strings', ['String key', 'Placeholders', 'Description'],
      strings, 'This component declares no localisable strings in its manifest.', null, subH),
  ].join('');
}

/* ---------------- bounded controls ---------------- */

/* Which manifest entries get an editor, and which are read-only rows.
   Structured data, Class D / sensitive values, read-only and write-only
   properties never get an editor. */
function controlPlan(manifest) {
  const plan = [];
  for (const def of arr(manifest.attributes)) {
    let mode = 'edit', reason = '';
    if (isSecret(def.sensitivity)) { mode = 'readonly'; reason = 'Sensitive value. Set by the host or preset; never shown here.'; }
    else if (!SCALAR.has(def.type)) { mode = 'readonly'; reason = 'Structured data. Set by preset; there is no raw JSON editor.'; }
    plan.push({ kind: 'attribute', def, mode, reason, group: def.controlGroup || 'content' });
  }
  for (const def of arr(manifest.properties)) {
    if (def.attribute) continue; // covered by its attribute control
    let mode = 'edit', reason = '';
    if (isSecret(def.sensitivity)) { mode = 'readonly'; reason = 'Class D value. Set by the host or preset; never shown here.'; }
    else if (!SCALAR.has(def.type)) { mode = 'readonly'; reason = 'Structured data. Set by preset; there is no raw JSON editor.'; }
    else if (def.access === 'read-only') { mode = 'readonly'; reason = 'Read-only property, reported by the component.'; }
    else if (def.access === 'write-only') { mode = 'readonly'; reason = 'Write-only property, set by the host or preset.'; }
    plan.push({ kind: 'property', def, mode, reason, group: 'properties' });
  }
  return plan;
}

function controlRowHTML(item, uid) {
  const { kind, def, mode, reason } = item;
  const id = `${uid}-${kind}-${def.name}`;
  const label = humanize(def.name);
  const search = `${def.name} ${label} ${def.type || ''} ${item.group}`.toLowerCase();
  const chips = [
    `<code>${esc(def.name)}</code>`,
    `<span class="bz-dc-chip">${esc(def.type || 'string')}</span>`,
    kind === 'property' ? '<span class="bz-dc-chip">Property</span>' : '',
    def.required ? '<span class="bz-dc-chip">Required</span>' : '<span class="bz-dc-chip">Optional</span>',
    isSecret(def.sensitivity) ? '<span class="bz-dc-chip bz-dc-chip-danger">Class D</span>' : '',
  ].join(' ');
  const hint = def.type === 'money-poisha' && mode === 'edit'
    ? `<span data-money-hint>Integer poisha.</span> ${esc(text(def.description))}`
    : esc(text(def.description));
  let control = '';
  if (mode === 'readonly') {
    control = `<div class="bz-dc-readonly">${icon('lock', 18)}<span>${esc(reason)}</span></div>`;
  } else if (def.type === 'boolean') {
    control = `<label class="bz-dc-check"><input type="checkbox" id="${esc(id)}"
      data-control data-kind="${kind}" data-name="${esc(def.name)}"
      aria-describedby="${esc(id)}-hint ${esc(id)}-error"> ${esc(label)} present</label>`;
  } else if (def.type === 'enum') {
    const absent = def.required
      ? `<option value="${ABSENT}" disabled>Absent — choose a value</option>`
      : `<option value="${ABSENT}">Absent (default)</option>`;
    control = `<select id="${esc(id)}" data-control data-kind="${kind}" data-name="${esc(def.name)}"
      aria-describedby="${esc(id)}-hint ${esc(id)}-error">${absent}${
      arr(def.enumValues).map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
  } else {
    const numeric = INT_TYPES.has(def.type);
    const decimal = def.type === 'decimal' || def.type === 'number';
    const clear = def.required ? '' :
      `<button type="button" class="bz-dc-clear" data-clear data-kind="${kind}" data-name="${esc(def.name)}"
        aria-label="Remove ${kind} ${esc(def.name)} (make it absent)">${icon('close', 18)}</button>`;
    control = `<div class="bz-dc-inputwrap"><input type="text" id="${esc(id)}"
      data-control data-kind="${kind}" data-name="${esc(def.name)}"
      ${numeric ? 'inputmode="numeric"' : decimal ? 'inputmode="decimal"' : ''}
      ${def.constraints && def.constraints.maxLength ? `maxlength="${def.constraints.maxLength}"` : ''}
      autocomplete="off" spellcheck="false" placeholder="Absent"
      aria-describedby="${esc(id)}-hint ${esc(id)}-error">${clear}</div>
      <p class="bz-dc-state" data-state aria-hidden="true"></p>`;
  }
  const labelHTML = def.type === 'boolean' && mode === 'edit'
    ? `<span id="${esc(id)}-label">${esc(label)}</span>`
    : `<label for="${esc(id)}">${esc(label)}</label>`;
  return `<div class="bz-dc-row" data-row data-search="${esc(search)}">
    <div class="bz-dc-row-head">${labelHTML} ${chips}</div>
    ${control}
    <p class="bz-dc-hint" id="${esc(id)}-hint">${hint}</p>
    <p class="bz-dc-error" id="${esc(id)}-error" data-error hidden></p>
  </div>`;
}

function controlsHTML(plan, uid) {
  const groups = [];
  for (const item of plan) {
    let g = groups.find((x) => x.name === item.group);
    if (!g) { g = { name: item.group, items: [] }; groups.push(g); }
    g.items.push(item);
  }
  if (!groups.length) return '<p class="bz-dc-empty">The manifest declares no attributes or properties to control.</p>';
  return groups.map((g) => `<fieldset data-group>
    <legend>${esc(g.name === 'properties' ? 'Properties (property only)' : humanize(g.name))}</legend>
    <div class="bz-dc-grid">${g.items.map((i) => controlRowHTML(i, uid)).join('')}</div>
  </fieldset>`).join('');
}

/* ---------------- mount ---------------- */

export function mountControls(root, options = {}) {
  const { manifest, element, ctx = {} } = options || {};
  if (!root || !manifest || !element) {
    if (root) root.innerHTML = '<p role="alert">Controls unavailable: the component manifest or live element was not supplied.</p>';
    return () => { if (root) root.innerHTML = ''; };
  }
  const uid = `bz-dc-${++uidSeq}`;
  const tag = manifest.tag || element.tagName.toLowerCase();
  const hl = Math.min(4, Math.max(2, ctx.headingLevel || 3));
  const H = `h${hl}`;
  const presetDef = arr(manifest.presets).find((p) => p.isDefault) ||
    arr(manifest.presets).find((p) => manifest.example && p.id === manifest.example.presetId);
  const presetLabel = ctx.presetLabel || text(presetDef && presetDef.label) || 'initial preset';
  const plan = controlPlan(manifest);
  const planByKey = new Map(plan.map((i) => [`${i.kind}:${i.def.name}`, i]));
  const attrDefs = new Map(arr(manifest.attributes).map((a) => [a.name, a]));
  const secretKeys = new Set();
  for (const e of arr(manifest.events))
    for (const d of arr(e.detail)) if (isSecret(d.sensitivity)) secretKeys.add(d.key);
  for (const p of arr(manifest.properties)) if (isSecret(p.sensitivity)) secretKeys.add(p.name);

  let el = element;
  let destroyed = false;
  let modified = false;
  let seq = 0;
  let dropped = 0;
  let startedAt = performance.now();
  let snapshotAttrs = new Map();
  let snapshotProps = new Map();
  const trackedProps = new Map(); // property name -> value set via controls
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

  root.classList.add('bz-dc');
  root.innerHTML = `<style>${CSS}</style>
  <section aria-labelledby="${uid}-controls-h">
    <div class="bz-dc-head">${icon('sliders', 22)}<${H} id="${uid}-controls-h">Controls</${H}>
      <span class="bz-dc-count" dir="ltr" data-control-count></span></div>
    <p class="bz-dc-caption">Generated from the API manifest. Only declared attributes and
      scalar properties appear here; structured data and Class D values are set by preset
      and never shown. Invalid input is not applied.</p>
    <div class="bz-dc-tools">
      <div class="bz-dc-filter"><label for="${uid}-filter">Filter controls</label>
        <input type="search" id="${uid}-filter" data-filter autocomplete="off"
          placeholder="Name, type or group"></div>
      <button type="button" class="bz-dc-btn" data-reset
        aria-label="Reset playground to ${esc(presetLabel)} preset">${icon('refresh')}Reset preset</button>
    </div>
    <div class="bz-dc-modified" data-modified hidden>
      <span>Modified from ${esc(presetLabel)} preset.</span>
      <button type="button" class="bz-dc-btn" data-reset>Reset</button>
    </div>
    <div data-controls>${controlsHTML(plan, uid)}</div>
    <p class="bz-dc-empty" data-no-match hidden>No controls match that filter.</p>
    <p class="bz-dc-back"><button type="button" class="bz-dc-btn" data-back-preview>Back to preview</button></p>
  </section>
  <section aria-labelledby="${uid}-events-h">
    <div class="bz-dc-head">${icon('list', 22)}<${H} id="${uid}-events-h">Events</${H}>
      <span class="bz-dc-count" dir="ltr" data-event-count></span>
      <span style="flex:1"></span>
      <button type="button" class="bz-dc-btn" data-clear-log>${icon('trash')}Clear log</button></div>
    <p class="bz-dc-caption">Real events from the live component, newest first. Only the
      ${arr(manifest.events).length} manifest-declared events are listened to; an undeclared
      event is logged as a manifest mismatch with its detail redacted. Class D detail
      values are redacted to length or count only; never log a never-log event.</p>
    <div class="bz-dc-log" data-log dir="ltr">
      <p class="bz-dc-log-empty" data-log-empty>No events yet. Interact with the preview.</p>
    </div>
    <p class="bz-dc-vh" role="status" aria-live="polite" data-log-summary></p>
  </section>
  <section aria-labelledby="${uid}-code-h">
    <div class="bz-dc-head"><${H} id="${uid}-code-h">Code</${H}></div>
    <p class="bz-dc-caption">One file. No build step, no dependencies. Adjust the path to
      where you place the file. The snippet is generated from the live preview state;
      sensitive values are omitted.</p>
    <div class="bz-dc-code">
      <div class="bz-dc-code-head"><code dir="ltr">${esc(manifest.file || tag + '.js')}</code>
        <button type="button" class="bz-dc-btn" data-copy
          aria-label="Copy code for ${esc(tag)}">${icon('copy')}<span data-copy-label>Copy</span></button></div>
      <pre dir="ltr" tabindex="0" aria-label="Generated code for ${esc(tag)}"><code data-snippet></code></pre>
    </div>
  </section>
  <section aria-labelledby="${uid}-api-h">
    <div class="bz-dc-head"><${H} id="${uid}-api-h">API reference</${H}></div>
    <p class="bz-dc-caption">Generated from the same manifest the validator checks the
      component against. Counts are computed from the manifest at render.</p>
    ${apiHTML(manifest, `h${hl + 1}`)}
  </section>
  <p class="bz-dc-vh" role="status" aria-live="polite" data-live></p>`;

  const q = (sel) => root.querySelector(sel);
  const live = q('[data-live]');
  /* Own the count nodes by reference. Re-querying root at event time
     raced a remount that had emptied/replaced the controls root, so
     q('[data-event-count]') returned null and setting textContent
     threw during controls runs. A cached node is always writable;
     after cleanup it is detached and the destroyed guard below
     keeps a dead instance from writing at all. */
  const controlCountEl = q('[data-control-count]');
  const eventCountEl = q('[data-event-count]');
  const announce = (msg) => {
    if (typeof ctx.announce === 'function') { try { ctx.announce(msg); } catch { /* host sink */ } }
    live.textContent = '';
    requestAnimationFrame(() => { if (!destroyed) live.textContent = msg; });
  };
  const notifyChange = (kind, name) => {
    if (typeof ctx.onChange === 'function') {
      try { ctx.onChange({ kind, name, modified }); } catch { /* host sink */ }
    }
  };

  /* ----- snapshot / preset ----- */
  function captureSnapshot() {
    snapshotAttrs = new Map();
    for (const a of el.attributes) snapshotAttrs.set(a.name, a.value);
    snapshotProps = new Map();
    for (const item of plan) {
      if (item.kind !== 'property' || item.mode !== 'edit') continue;
      try {
        const v = el[item.def.name];
        if (v === undefined || SCALAR.has(item.def.type) &&
            (v === null || ['string', 'number', 'boolean'].includes(typeof v)))
          snapshotProps.set(item.def.name, v);
      } catch { /* unreadable property stays preset-owned */ }
    }
    trackedProps.clear();
  }

  /* ----- snippet ----- */
  function snippetText() {
    const importPath = ctx.importPath || `components/${manifest.file || tag + '.js'}`;
    const lines = [`<script type="module" src="${importPath}"><` + '/script>', ''];
    const present = new Map();
    for (const a of el.attributes) present.set(a.name, a.value);
    const ordered = [];
    for (const def of arr(manifest.attributes))
      if (present.has(def.name)) ordered.push([def.name, present.get(def.name), def]);
    for (const [name, value] of present)
      if (!attrDefs.has(name)) ordered.push([name, value, null]);
    const attrLines = [];
    const omitted = [];
    for (const [name, value, def] of ordered) {
      if (def && isSecret(def.sensitivity)) { omitted.push(name); continue; }
      if (def && def.type === 'boolean') { attrLines.push(name); continue; }
      let v = value;
      if (def && def.type === 'json') {
        try { v = JSON.stringify(JSON.parse(value), null, 2); } catch { v = value; }
      }
      attrLines.push(`${name}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`);
    }
    for (const name of omitted)
      lines.push(`<!-- ${name} omitted: sensitive value, set it from your host code -->`);
    const children = [...el.childNodes].map((n) => n.nodeType === 1
      ? '  ' + n.outerHTML.replace(/\n/g, '\n  ')
      : n.textContent.trim() ? '  ' + n.textContent.trim() : '').filter(Boolean);
    if (!attrLines.length && !children.length) {
      lines.push(`<${tag}></${tag}>`);
    } else {
      lines.push(`<${tag}${attrLines.length ? '\n  ' + attrLines.join('\n  ') : ''}>`);
      lines.push(...children);
      lines.push(`</${tag}>`);
    }
    if (trackedProps.size) {
      lines.push('', '<script type="module">', '  // Properties (set from script)',
        `  const el = document.querySelector('${tag}');`);
      for (const [name, value] of trackedProps)
        lines.push(`  el.${name} = ${JSON.stringify(value)};`);
      lines.push('<' + '/script>');
    }
    return lines.join('\n');
  }
  const snippetEl = q('[data-snippet]');
  const updateSnippet = () => { snippetEl.textContent = snippetText(); };

  /* ----- control sync ----- */
  const inputFor = (item) => root.querySelector(
    `[data-control][data-kind="${item.kind}"][data-name="${globalThis.CSS.escape(item.def.name)}"]`);
  function rowParts(item) {
    const input = inputFor(item);
    const row = input && input.closest('[data-row]');
    return { input, row, error: row && row.querySelector('[data-error]'),
      state: row && row.querySelector('[data-state]'),
      clear: row && row.querySelector('[data-clear]'),
      money: row && row.querySelector('[data-money-hint]') };
  }
  function setError(item, message) {
    const { input, error } = rowParts(item);
    if (error) { error.hidden = !message; error.textContent = message || ''; }
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }
  function syncControl(item, force) {
    if (item.mode !== 'edit') return;
    const { input, state, clear, money } = rowParts(item);
    if (!input) return;
    if (!force && document.activeElement === input && input.type === 'text') return;
    const def = item.def;
    let present, value;
    if (item.kind === 'attribute') {
      present = el.hasAttribute(def.name);
      value = present ? el.getAttribute(def.name) : null;
    } else {
      try { value = el[def.name]; } catch { value = undefined; }
      present = value !== undefined && value !== null;
    }
    if (def.type === 'boolean') input.checked = item.kind === 'attribute' ? present : !!value;
    else if (def.type === 'enum') input.value = present ? String(value) : ABSENT;
    else input.value = present ? String(value) : '';
    if (state) state.textContent = present ? '' : 'Absent — the attribute is not set.';
    if (clear) clear.hidden = !present;
    if (money) money.textContent = takaHint(present ? value : '');
    setError(item, '');
  }
  const syncAll = (force) => { for (const item of plan) syncControl(item, force); updateSnippet(); };
  function markModified(kind, name) {
    modified = true;
    q('[data-modified]').hidden = false;
    notifyChange(kind, name);
  }

  /* ----- applying edits (invalid input never reaches the element) ----- */
  function applyValue(item, value) {
    const def = item.def;
    if (item.kind === 'attribute') {
      if (value === null) el.removeAttribute(def.name);
      else if (def.type === 'boolean') el.toggleAttribute(def.name, !!value);
      else el.setAttribute(def.name, value);
    } else {
      let v = value;
      if (value !== null && def.type !== 'boolean' &&
          (INT_TYPES.has(def.type) || def.type === 'decimal' || def.type === 'number'))
        v = Number(value);
      try { el[def.name] = v === null ? undefined : v; } catch { /* component refused */ }
      if (v === null || (snapshotProps.has(def.name) && snapshotProps.get(def.name) === v))
        trackedProps.delete(def.name);
      else trackedProps.set(def.name, v);
    }
    markModified(item.kind, def.name);
    syncControl(item, true);
    updateSnippet();
  }
  const debounce = new Map();
  function handleText(item, input, immediate) {
    const result = validateValue(item.def, input.value);
    const { money } = rowParts(item);
    if (money) money.textContent = takaHint(input.value);
    if (!result.ok) { setError(item, result.error); return; }
    setError(item, '');
    const run = () => { if (!destroyed) applyValue(item, result.value); };
    const key = `${item.kind}:${item.def.name}`;
    if (debounce.has(key)) clearTimeout(debounce.get(key));
    if (immediate) run();
    else debounce.set(key, later(run, 150));
  }

  function onInput(event) {
    const t = event.target;
    if (t.matches('[data-filter]')) {
      const needle = t.value.trim().toLowerCase();
      let visible = 0;
      for (const row of root.querySelectorAll('[data-row]')) {
        const show = !needle || row.dataset.search.includes(needle);
        row.hidden = !show;
        if (show) visible++;
      }
      for (const g of root.querySelectorAll('[data-group]'))
        g.hidden = ![...g.querySelectorAll('[data-row]')].some((r) => !r.hidden);
      q('[data-no-match]').hidden = visible !== 0;
      controlCountEl.textContent = needle
        ? `${visible} of ${plan.length} controls` : `${plan.length} controls`;
      return;
    }
    if (!t.matches('[data-control]') || t.type !== 'text') return;
    const item = planByKey.get(`${t.dataset.kind}:${t.dataset.name}`);
    if (item) handleText(item, t, false);
  }
  function onChange(event) {
    const t = event.target;
    if (!t.matches('[data-control]')) return;
    const item = planByKey.get(`${t.dataset.kind}:${t.dataset.name}`);
    if (!item) return;
    if (t.type === 'checkbox') applyValue(item, t.checked);
    else if (t.tagName === 'SELECT')
      applyValue(item, t.value === ABSENT ? null : t.value);
    else if (t.type === 'text') handleText(item, t, true);
  }
  function onClick(event) {
    const clearBtn = event.target.closest('[data-clear]');
    if (clearBtn) {
      const item = planByKey.get(`${clearBtn.dataset.kind}:${clearBtn.dataset.name}`);
      if (item) { applyValue(item, null); announce(`${item.def.name} removed; the attribute is absent.`); }
      return;
    }
    if (event.target.closest('[data-back-preview]')) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
        || document.documentElement.dataset.bzMotion === 'reduce';
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      announce('Preview shown.');
      return;
    }
    if (event.target.closest('[data-reset]')) { resetPreset(); return; }
    if (event.target.closest('[data-clear-log]')) { clearLog(); announce('Event log cleared.'); return; }
    if (event.target.closest('[data-copy]')) copySnippet();
  }
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  root.addEventListener('click', onClick);

  /* ----- event log ----- */
  const logEl = q('[data-log]');
  const summaryEl = q('[data-log-summary]');
  let summaryTimer = null;
  function renderLogCount() {
    if (destroyed) return;
    const n = logEl.querySelectorAll('.bz-dc-entry').length;
    eventCountEl.textContent = n ? `${n} logged` : '';
  }
  function clearLog() {
    if (destroyed) return;
    seq = 0; dropped = 0; startedAt = performance.now();
    logEl.innerHTML = '<p class="bz-dc-log-empty" data-log-empty>No events yet. Interact with the preview.</p>';
    renderLogCount();
  }
  function logEvent(eventDef, event) {
    if (destroyed) return;
    seq++;
    const undeclared = !eventDef;
    if (undeclared) eventDef = { name: event.type, detail: [] };
    const empty = logEl.querySelector('[data-log-empty]');
    if (empty) empty.remove();
    const detail = sanitizeDetail(eventDef, event.detail, secretKeys);
    const hasSecret = arr(eventDef.detail).some((d) => isSecret(d.sensitivity));
    const row = document.createElement('div');
    row.className = 'bz-dc-entry';
    row.innerHTML = `<div class="bz-dc-entry-head">
      <span class="bz-dc-seq">#${seq}</span>
      <span class="bz-dc-event-name">${esc(eventDef.name)}</span>
      <span class="bz-dc-elapsed">+${((performance.now() - startedAt) / 1000).toFixed(1)}s</span>
      ${eventDef.cancelable ? '<span class="bz-dc-chip">Cancelable</span>' : ''}
      ${eventDef.neverLog ? '<span class="bz-dc-chip bz-dc-chip-danger">Never log</span>' : ''}
      ${hasSecret ? '<span class="bz-dc-chip bz-dc-chip-danger">Class D redacted</span>' : ''}
      ${undeclared ? '<span class="bz-dc-chip bz-dc-chip-danger">Undeclared event — manifest mismatch</span>' : ''}
      </div><pre dir="ltr">${esc(JSON.stringify(detail, null, 2))}</pre>`;
    const atTop = logEl.scrollTop <= 4;
    logEl.prepend(row);
    const entries = logEl.querySelectorAll('.bz-dc-entry');
    if (entries.length > 50) {
      entries[entries.length - 1].remove();
      dropped++;
      let foot = logEl.querySelector('[data-log-foot]');
      if (!foot) {
        foot = document.createElement('p');
        foot.className = 'bz-dc-log-foot';
        foot.dataset.logFoot = '';
        logEl.append(foot);
      }
      foot.textContent = 'Showing latest 50 events. Older events dropped.';
    }
    if (atTop) logEl.scrollTop = 0;
    renderLogCount();
    if (!summaryTimer) summaryTimer = later(() => {
      summaryTimer = null;
      if (!destroyed && root.contains(document.activeElement))
        summaryEl.textContent = `${seq} events logged, latest ${eventDef.name}`;
    }, 1000);
  }

  /* Correct-host behaviour: apply declared controlled bindings whose detail
     key is public and whose value fits the target type. Class D detail is
     never applied or echoed. */
  function applyBindings(eventDef, event) {
    for (const b of arr(manifest.controlledBindings)) {
      if (b.event !== eventDef.name || !event.detail || !(b.detailKey in event.detail)) continue;
      const keyDef = arr(eventDef.detail).find((d) => d.key === b.detailKey);
      if (keyDef && isSecret(keyDef.sensitivity)) continue;
      const value = event.detail[b.detailKey];
      const attrDef = attrDefs.get(b.target);
      if (attrDef && !isSecret(attrDef.sensitivity)) {
        if (attrDef.type === 'boolean' && typeof value === 'boolean')
          el.toggleAttribute(b.target, value);
        else if (attrDef.type === 'enum' && arr(attrDef.enumValues).map(String).includes(String(value)))
          el.setAttribute(b.target, String(value));
        else if (SCALAR.has(attrDef.type) && attrDef.type !== 'boolean' &&
                 ['string', 'number'].includes(typeof value)) {
          const check = validateValue(attrDef, String(value));
          if (check.ok && check.value !== null) el.setAttribute(b.target, check.value);
        }
      } else if (!attrDef && ['string', 'number', 'boolean'].includes(typeof value)) {
        try { el[b.target] = value; } catch { /* not a settable property */ }
      }
    }
  }

  let boundHandlers = [];
  let originalDispatch = null;
  /* The playground is the host, and a SPA host intercepts demo
     navigation at its router (component specs: native navigation is
     not prevented by the component; the host router intercepts).
     Demo hrefs like /electronics or /shops/demo-s01 are not showcase
     routes: following one would leave the documentation for a dead
     path. Intercept same-origin path links inside the preview only;
     hash routes, external URLs and modified clicks pass through. */
  const interceptDemoNavigation = (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const anchor = event.composedPath().find((n) =>
      n instanceof Element && n.tagName === 'A' && n.hasAttribute('href'));
    if (!anchor || anchor.target === '_blank') return;
    const href = anchor.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('//') ||
        /^[a-z][a-z0-9+.-]*:/i.test(href)) return;
    event.preventDefault();
    announce(`Demo link ${href} intercepted: the playground host does not navigate away from the documentation.`);
  };
  const declaredEvents = new Set(arr(manifest.events).map((e) => e.name));
  function bindElement() {
    unbindElement();
    /* Surface drift: a bz-* event the manifest does not declare is
       logged as a mismatch, never swallowed. Detail is fully redacted
       because no sensitivity declaration exists to trust. */
    if (!originalDispatch) {
      originalDispatch = el.dispatchEvent.bind(el);
      el.dispatchEvent = (event) => {
        const result = originalDispatch(event);
        if (!destroyed && event && typeof event.type === 'string'
            && event.type.startsWith('bz-') && !declaredEvents.has(event.type)
            && event.type !== 'bz-detail-control-change')
          logEvent(null, event);
        return result;
      };
    }
    for (const eventDef of arr(manifest.events)) {
      const handler = (event) => {
        if (destroyed) return;
        applyBindings(eventDef, event);
        logEvent(eventDef, event);
        syncAll(false);
      };
      el.addEventListener(eventDef.name, handler);
      boundHandlers.push([eventDef.name, handler]);
    }
    el.addEventListener('click', interceptDemoNavigation);
    observer.observe(el, { attributes: true });
  }
  function unbindElement() {
    el.removeEventListener('click', interceptDemoNavigation);
    for (const [name, handler] of boundHandlers) el.removeEventListener(name, handler);
    boundHandlers = [];
    if (originalDispatch) { delete el.dispatchEvent; originalDispatch = null; }
    observer.disconnect();
  }
  const observer = new MutationObserver(() => { if (!destroyed) syncAll(false); });

  /* ----- reset preset ----- */
  async function resetPreset() {
    const focusWasInBanner = q('[data-modified]').contains(document.activeElement);
    if (typeof ctx.onReset === 'function') {
      try {
        const result = await ctx.onReset();
        if (destroyed) return;
        if (result && result.nodeType === 1 && result !== el) {
          unbindElement();
          el = result;
          bindElement();
        }
        captureSnapshot();
      } catch {
        announce('Reset failed. The preview was left unchanged.');
        return;
      }
    } else {
      for (const name of [...el.attributes].map((a) => a.name))
        if (!snapshotAttrs.has(name)) el.removeAttribute(name);
      for (const [name, value] of snapshotAttrs)
        if (el.getAttribute(name) !== value) el.setAttribute(name, value);
      for (const [name, value] of snapshotProps) {
        try { el[name] = value; } catch { /* preset-owned */ }
      }
      trackedProps.clear();
    }
    modified = false;
    q('[data-modified]').hidden = true;
    if (focusWasInBanner) q('[data-reset]')?.focus({ preventScroll: true });
    clearLog();
    syncAll(true);
    announce(`Playground reset to ${presetLabel} preset.`);
    notifyChange('reset', null);
  }

  /* ----- copy snippet ----- */
  async function copySnippet() {
    const btn = q('[data-copy]');
    const label = q('[data-copy-label]');
    const restore = () => later(() => { if (!destroyed) label.textContent = 'Copy'; }, 2000);
    try {
      await navigator.clipboard.writeText(snippetText());
      label.textContent = 'Copied';
      announce('Code copied.');
    } catch {
      label.textContent = 'Copy failed — select the code manually';
      const range = document.createRange();
      range.selectNodeContents(snippetEl);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      announce('Copy failed. The code is selected; copy it manually.');
    }
    btn.focus({ preventScroll: true });
    restore();
  }

  controlCountEl.textContent = `${plan.length} controls`;
  captureSnapshot();
  bindElement();
  syncAll(true);
  renderLogCount();

  return function cleanup() {
    if (destroyed) return;
    destroyed = true;
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.removeEventListener('click', onClick);
    unbindElement();
    for (const t of timers) clearTimeout(t);
    timers.clear();
    debounce.clear();
    root.innerHTML = '';
    root.classList.remove('bz-dc');
  };
}

export default mountControls;
