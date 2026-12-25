/* BazaarUI showcase — Foundations: type, spacing, motion, accessibility
   (applier seat 51). Owns exactly this module; styles are a scoped style
   element inside it (apply-rulings R-05).
   Binding: showcase-foundations-type-spacing.md (seat 79) over
   typography.md (5), spacing-layout.md (3), radius-shadow-elevation.md
   (4), motion.md (6), focus-forced-colors.md (7); audits 97-100 and
   seat 85 reconciliation for canonical names (--bz-focus-inner +
   --bz-focus-ring, 2px + 3px = 5px footprint).
   Route note: showcase/routes.json currently maps typography, motion
   and accessibility to foundations-typography.js / -motion.js /
   -accessibility.js and has no spacing slug (spacing lives on tokens,
   seat 79 section 1.1). This module therefore handles every slug
   variant it may be mapped to — type, typography, spacing, tokens,
   motion, accessibility, a11y — and renders the combined suite when
   no slug is given. Remapping routes.json is seat 44 ownership.
   Laws: specimens always show English and Bangla (Bangla is draft,
   labelled unreviewed), both numeral systems, and light + dark pinned
   where comparison is the subject. Copy copies the name only, never a
   value. Zero emoji, custom inline SVG only, system font stacks only,
   no external resources. Canonical literals live in the data tables
   below because the shared foundation manifest (seat 79 section 1.3)
   does not exist yet and this seat owns one file; displayed sizes are
   read back from computed style where a probe exists. Runtime
   unverified until CI / browser-check. */

const ICONS = {
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  play: '<path d="M8.4 5.4L18.6 12L8.4 18.6Z"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  heart: '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
};
const icon = (k, s = 16) =>
  `<svg class="fty-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* Exact specimen strings, seat 79 section 3.7. Bangla: draft,
   pending speaker review. */
const SPEC = {
  en: 'Fresh rice, lentils and spices for the week',
  bn: 'সপ্তাহের জন্য তাজা চাল, ডাল আর মসলা',
  conjEn: 'Order summary, delivery address, payment method',
  conjBn: 'অর্ডারের সারসংক্ষেপ, ডেলিভারির ঠিকানা, পেমেন্ট পদ্ধতি',
  headEn: 'Eid collection for the whole family',
  headBn: 'পুরো পরিবারের জন্য ঈদের সংগ্রহ',
  btnEn: 'Add to cart', btnBn: 'কার্টে যোগ করুন',
  discEn: 'Delivery charge is added at checkout',
  discBn: 'ডেলিভারি চার্জ চেকআউটে যোগ হবে',
};
const BN_DRAFT = 'Bangla draft — unreviewed, pending speaker review';

/* Type scale: typography.md 3.2 (22 roles) + 6.1 tracking.
   [name, rem, lhLatin, lhBangla, weight, tracking, group, use, floor] */
const ROLES = [
  ['display', 2, 1.15, 1.30, 700, '-0.02em', 'Display and headings', 'Campaign hero, empty-state headline on wide containers. One per view.'],
  ['display-sm', 1.75, 1.18, 1.32, 700, '-0.02em', 'Display and headings', 'Hero headline in a narrow container.'],
  ['h1', 1.5, 1.25, 1.40, 700, '-0.015em', 'Display and headings', 'Page or product title, drawer title on wide containers.'],
  ['h2', 1.25, 1.30, 1.45, 700, '-0.01em', 'Display and headings', 'Section heading, drawer title default, summary heading.'],
  ['h3', 1.125, 1.35, 1.50, 600, '-0.005em', 'Display and headings', 'Card-group heading, seller name, small dialog title.'],
  ['title', 1, 1.40, 1.55, 600, '-0.005em', 'Display and headings', 'List-row primary text, cart line name.'],
  ['body', 0.9375, 1.50, 1.65, 400, '0', 'Body and labels', 'Default UI text: descriptions, review body, delivery promise.'],
  ['body-strong', 0.9375, 1.50, 1.65, 600, '0', 'Body and labels', 'Emphasis inside body, summary row labels.'],
  ['body-sm', 0.875, 1.50, 1.65, 400, '0', 'Body and labels', 'Secondary prose, variant text, seller meta, footer links.'],
  ['small', 0.8125, 1.45, 1.60, 400, '0', 'Body and labels', 'Meta lines: rating meta, stock note, timestamp, unit price.'],
  ['caption', 0.75, 1.40, 1.55, 400, '0', 'Body and labels', 'Disclosure lines, legal microcopy. Smallest prose size; Bangla caption prose steps up to small.', 'floor'],
  ['label', 0.875, 1.40, 1.55, 600, '0', 'Body and labels', 'Form labels, field group headings, tab labels.'],
  ['label-sm', 0.75, 1.35, 1.50, 600, '+0.06em Latin overline only', 'Body and labels', 'Overline or eyebrow, table column heads. Tracking and uppercase never apply to Bangla.'],
  ['badge', 0.6875, 1.30, 1.45, 700, '+0.02em', 'Body and labels', 'Count badges, sponsored label, status pill. Bangla text steps up to 0.75rem.', 'floor'],
  ['nav-label', 0.6875, 1.30, 1.45, 600, '+0.02em', 'Body and labels', 'Bottom-nav and header-action labels. Bangla default is one step up, 0.75rem.', 'floor'],
  ['button', 0.9375, 1.25, 1.45, 600, '+0.01em', 'Controls', 'Default button and chip-action text.'],
  ['button-lg', 1, 1.25, 1.45, 600, '+0.01em', 'Controls', 'Primary call to action: add to cart, place order, pay.'],
  ['button-sm', 0.875, 1.30, 1.50, 600, '+0.01em', 'Controls', 'Compact buttons in cards and toolbars. Still a 44px target.'],
  ['input', 1, 1.40, 1.55, 400, '0', 'Controls', 'Every form control entered text and placeholder.', 'floor'],
  ['countdown', 1, 1.20, 1.20, 700, '0 tabular', 'Numerals', 'Flash-sale countdown digits. Digits only, so one line-height.'],
  ['otp-digit', 1.25, 1.20, 1.20, 600, '0 tabular, slashed zero', 'Numerals', 'One-time code (OTP) box digit. Slashed zero here and in codes only, never in money.'],
  ['qty', 0.9375, 1.30, 1.30, 600, '0 tabular', 'Numerals', 'Quantity stepper value.'],
];
/* Price roles: typography.md 7.2, counted separately (seat 79 C8).
   [name, rem, weight, use] line-height 1.20 Latin / 1.35 Bangla label. */
const PRICE_ROLES = [
  ['price-card', 1.125, 700, 'Product card, grid'], ['price-card-lg', 1.25, 700, 'Product card, list or wide rail'],
  ['price-detail', 1.75, 700, 'Product detail buy box'], ['price-bar', 1.125, 700, 'Sticky buy bar'],
  ['price-line', 1, 700, 'Cart line item'], ['price-subtotal', 1.125, 700, 'Cart drawer subtotal'],
  ['price-row', 0.9375, 400, 'Price summary rows; discount row 600'], ['price-total', 1.25, 700, 'Summary and order total'],
  ['price-emi', 0.9375, 600, 'EMI line, detail only'], ['price-unit', 0.8125, 400, 'Unit price, muted, denominator always shown'],
];
/* Spacing: spacing-layout.md 1.1. [token, rem, step name, use, chip] */
const SPACE = [
  ['--bz-space-0', 0, 'none', 'Reset, flush joins'], ['--bz-space-1', 0.125, 'hairline', 'Optical nudge only', 'exception'],
  ['--bz-space-2', 0.25, 'tight', 'Icon-badge offset, dot gap'], ['--bz-space-3', 0.375, 'snug', 'Label to hint, chip inner gap'],
  ['--bz-space-4', 0.5, 'compact', 'Icon to text, related rows'], ['--bz-space-5', 0.75, 'cosy', 'Compact card padding, mobile grid gap'],
  ['--bz-space-6', 1, 'base', 'Card padding, mobile page gutter, field gap'], ['--bz-space-7', 1.25, 'roomy', 'Panel padding, small-tablet gutter'],
  ['--bz-space-8', 1.5, 'loose', 'Section inner gap, tablet gutter, desktop grid gap'], ['--bz-space-9', 2, 'section', 'Between sections on mobile, column gap'],
  ['--bz-space-10', 2.5, 'major', 'Between sections on desktop, wide gutter'], ['--bz-space-11', 3, 'page', 'Desktop page block padding, empty state'],
  ['--bz-space-12', 4, 'hero', 'Hero block padding, major page breaks'],
  ['--bz-space-13', 5, 'display', 'Showcase and marketing bands', 'page bands only'],
  ['--bz-space-14', 6, 'display-xl', 'Showcase and marketing bands', 'page bands only'],
];
const CONTROL = [
  ['--bz-control-h-min', 'max(44px, 2.75rem)', 'Floor: compact controls, icon buttons, chips, stepper, pagination'],
  ['--bz-control-h', 'max(44px, 3rem)', 'Default: buttons, text inputs, selects, search field, tabs'],
  ['--bz-control-h-nav', 'max(44px, 3.25rem)', 'Navigation targets: bottom-nav item, header actions, menu rows'],
  ['--bz-control-h-primary', 'max(44px, 3.5rem)', 'Primary sticky action, hero search'],
  ['--bz-control-h-lg', 'max(44px, 3.5rem)', 'Non-sticky prominent form action'],
];
const RADIUS = [
  ['--bz-radius-xs', '4px', 'Checkbox box, histogram bars, skeleton bars'],
  ['--bz-radius-sm', '8px', 'Small controls, one-time-code cells, thumbnails up to 96px, menu items'],
  ['--bz-radius-md', '12px', 'Default container: cards, inputs, rectangular buttons'],
  ['--bz-radius-lg', '16px', 'Gallery stage, promo banner, filter panel, menus, dialogs'],
  ['--bz-radius-xl', '20px', 'Hero surfaces only, at most one per viewport'],
  ['--bz-radius-sheet', '24px', 'Bottom sheet and drawer leading corners only'],
  ['--bz-radius-pill', '999px', 'Chips, pill buttons, badges, search field, toggle track'],
  ['--bz-radius-round', '50%', 'True circles only: avatar, circular icon button, swatch disc'],
];
/* Border widths are private aliases, never semantic tokens
   (reconciliation: --bz-border-width-* is retired). */
const BORDER = [
  ['hairline (private alias)', '1px', 'Card edge, divider, input rest edge'],
  ['emphasis (private alias)', '1.5px', 'Selected ring, error edge'],
  ['strong (private alias)', '2px', 'Reserved: forced-colors selected outline. Never decoration'],
];
const SHADOW = [
  ['--bz-shadow-0', 'Level 0, page', 'List and grid cards, inputs, chips, skeleton: border only'],
  ['--bz-shadow-1', 'Level 1, placed', 'Single feature card, promo banner, standalone seller card'],
  ['--bz-shadow-sticky-bottom', 'Level 2, sticky', 'Casts downward from a header or top bar'],
  ['--bz-shadow-sticky-top', 'Level 2, sticky', 'Casts upward from a bottom bar'],
  ['--bz-shadow-3', 'Level 3, floating', 'Dropdown, popover, toast, search suggestions'],
  ['--bz-shadow-4', 'Level 4, modal', 'Drawer, bottom sheet, dialog, lightbox frame'],
];
const DURATION = [
  ['--bz-duration-0', 0, 'Instant in both modes: header compaction, route swap'],
  ['--bz-duration-1', 120, 'Micro feedback: press, hover, menu exit'],
  ['--bz-duration-2', 180, 'Small state change: switch, chevron, toast exit, popover enter'],
  ['--bz-duration-3', 240, 'Medium: toast enter, badge pop, gallery settle, drawer exit, scrim'],
  ['--bz-duration-4', 300, 'Large-surface ceiling: drawer and sheet enter, rail scroll'],
];
const PERIOD = [
  ['--bz-period-spinner', 900, 'Spinner rotation. Under reduce the animation is removed and a static arc remains; a period never collapses to a flashing 0ms loop.'],
  ['--bz-period-shimmer', 1400, 'Skeleton sweep. Under reduce the animation is removed and flat blocks remain.'],
];
const EASE = [
  ['--bz-ease-enter', 'cubic-bezier(0.2, 0, 0, 1)', 'Decelerate: quick start, soft landing. Anything entering or settling.'],
  ['--bz-ease-exit', 'cubic-bezier(0.4, 0, 1, 1)', 'Accelerate: gentle start, rapid departure. Anything leaving.'],
  ['--bz-ease-standard', 'cubic-bezier(0.4, 0, 0.2, 1)', 'Symmetric ease-in-out. In-place state change: switch knob, chevron, progress.'],
  ['--bz-ease-linear', 'linear', 'Constant rate. Spinner, skeleton sweep, direct manipulation.'],
];
/* Motion patterns: motion.md 13. [slug, name, enter, exit, ease, properties, reduced, variant] */
const PATTERNS = [
  ['drawer', 'Drawer and sheet', '--bz-duration-4', '--bz-duration-3', '--bz-ease-enter', 'translate, scrim opacity', 'Instant, same geometry and focus', 'slide'],
  ['toast', 'Toast', '--bz-duration-3', '--bz-duration-2', '--bz-ease-enter', 'translateY, opacity', 'Instant, same lifetime and undo', 'rise'],
  ['badge', 'Badge pop', '--bz-duration-3', 'returns in keyframes', '--bz-ease-standard', 'scale to 1.2 peak', 'No pop; the count patches', 'pop'],
  ['menu', 'Menu and popover', '--bz-duration-2', '--bz-duration-1', '--bz-ease-enter', 'translateY, scale 0.98, opacity', 'Instant', 'rise'],
  ['switch', 'Switch, radio, checkbox', '--bz-duration-2', '--bz-duration-1', '--bz-ease-standard', 'translateX, scale, opacity', 'Instant swap', 'knob'],
  ['progress', 'Progress fill', '--bz-duration-3', '—', '--bz-ease-standard', 'scaleX from inline-start', 'Instant exact value', 'fill'],
  ['press', 'Press feedback', '--bz-duration-1', '--bz-duration-1', '--bz-ease-standard', 'scale 0.97, paint', 'Paint instant, no scale', 'press'],
  ['hover', 'Hover lift', '--bz-duration-1', '--bz-duration-1', '--bz-ease-standard', 'translateY -2px, instant shadow swap', 'Absent entirely, never an instant jump', 'lift'],
  ['skeleton', 'Skeleton sweep', '--bz-period-shimmer', 'instant cut', '--bz-ease-linear', 'overlay translateX', 'Flat static blocks', 'sweep'],
  ['spinner', 'Spinner', '--bz-period-spinner', 'instant cut', '--bz-ease-linear', 'rotate', 'Static arc plus status text', 'spin'],
  ['digit', 'Countdown digit swap', '--bz-duration-2', 'same keyframes', '--bz-ease-standard', 'translateY, opacity', 'Text patches in place', 'rise'],
  ['route', 'Route swap', '--bz-duration-0', '--bz-duration-0', '—', 'none', 'Identical', 'none'],
];
const FC_MAP = [
  ['Page and component background', 'Canvas background, CanvasText text'],
  ['Raised surface shown by shadow', 'Canvas with 1px solid ButtonBorder; the border carries the boundary'],
  ['Overlay: drawer, sheet, dialog, toast', 'Canvas with 2px solid CanvasText; scrim transparent'],
  ['Decorative tint', 'Removed: Canvas, no border added'],
  ['State tint: selected, alert', 'Canvas with 1px solid CanvasText plus icon and heading word'],
  ['Primary button', 'ButtonFace, ButtonText, 1px solid ButtonBorder'],
  ['Link', 'LinkText, underline forced on'],
  ['Input field', 'Field, FieldText, 1px solid ButtonBorder; placeholder GrayText'],
  ['Selected, checked, current', 'Highlight with HighlightText plus check, bold or aria-current'],
  ['Focus, external', '3px solid Highlight outline at 2px offset'],
  ['Focus, inset', '3px solid Highlight outline at -3px offset; HighlightText inside a Highlight fill'],
  ['Error', '2px solid CanvasText border, error icon shape, error text. Mark is for text highlighting only'],
  ['Skeleton', 'Canvas, 1px dashed GrayText, no animation'],
  ['Progress and countdown bar', 'Track Canvas with 1px CanvasText border, fill Highlight, value also as text'],
  ['Disabled', 'GrayText content and border; disabled-with-reason keeps the reason in CanvasText and focus in Highlight'],
];
const FC_VOCAB = ['Canvas', 'CanvasText', 'ButtonFace', 'ButtonText', 'ButtonBorder', 'Field', 'FieldText', 'LinkText', 'Highlight', 'HighlightText', 'GrayText', 'Mark', 'MarkText'];

const CSS = `
.fty{--_sans:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono","Cascadia Mono",Consolas,"Roboto Mono","Noto Sans Mono"),"Noto Sans Bengali","Hind Siliguri",monospace;
--_focus:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));--_focus-in:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_dur0:0ms;--_dur1:120ms;--_dur2:180ms;--_dur3:240ms;--_dur4:300ms;
--_ease-enter:cubic-bezier(0.2,0,0,1);--_ease-exit:cubic-bezier(0.4,0,1,1);
--_ease-standard:cubic-bezier(0.4,0,0.2,1);--_ease-linear:linear;
font-family:var(--_sans);color:var(--bz-text);line-height:1.5;max-inline-size:72rem;container-type:inline-size;container-name:bz-panel}
.fty{--_dir:1}[dir="rtl"] .fty{--_dir:-1}
.fty *{box-sizing:border-box}
.fty [hidden]{display:none!important}
.fty :lang(bn){letter-spacing:0;text-transform:none}
.fty h1{font-size:2rem;line-height:1.15;margin:0 0 var(--bz-space-4)}
.fty h2{font-size:1.25rem;line-height:1.3;margin:var(--bz-space-10) 0 var(--bz-space-5)}
.fty h3{font-size:1.125rem;line-height:1.35;margin:var(--bz-space-8) 0 var(--bz-space-4)}
.fty p{max-inline-size:65ch}
.fty code,.fty .fty-mono{font-family:var(--_mono);font-size:.875em;overflow-wrap:anywhere}
.fty .fty-law{font-weight:600;font-size:1.0625rem}
.fty .fty-muted{color:var(--bz-text-muted)}
.fty .fty-counts{display:flex;flex-wrap:wrap;gap:var(--bz-space-4) var(--bz-space-8);list-style:none;margin:var(--bz-space-6) 0;padding:0}
.fty .fty-counts strong{font-variant-numeric:tabular-nums}
.fty .fty-subnav{display:flex;gap:var(--bz-space-4);overflow-x:auto;padding-block:var(--bz-space-4);scroll-padding-inline:var(--bz-space-3);list-style:none;margin:0}
.fty .fty-subnav a{display:inline-flex;align-items:center;min-block-size:44px;padding-inline:var(--bz-space-6);border:1px solid var(--bz-border);
border-radius:8px;color:var(--bz-text);text-decoration:none;font-weight:600;white-space:nowrap;background:var(--bz-surface)}
.fty .fty-subnav a[aria-current=page]{background:var(--bz-primary-soft);color:var(--bz-primary-text);font-weight:700;
box-shadow:inset 3px 0 0 var(--bz-primary)}
.fty .fty-chip{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:28px;padding-inline:calc(var(--bz-space-4) + var(--bz-space-1));
border:1px solid var(--bz-border-strong);border-radius:999px;font-size:.75rem;font-weight:600;background:var(--bz-surface)}
.fty .fty-panel{background:var(--bz-surface);border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);margin-block:var(--bz-space-6)}
.fty .fty-grid{display:grid;gap:var(--bz-space-6);grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))}
.fty table{border-collapse:collapse;inline-size:100%;margin-block:var(--bz-space-6);background:var(--bz-surface)}
.fty caption{text-align:start;font-weight:600;padding-block:var(--bz-space-4)}
.fty th,.fty td{border-block-end:1px solid var(--bz-border);padding:calc(var(--bz-space-4) + var(--bz-space-1)) var(--bz-space-5);text-align:start;vertical-align:top}
.fty thead th{font-size:.75rem;letter-spacing:.06em;text-transform:uppercase}
.fty thead th:lang(bn){letter-spacing:0;text-transform:none}
.fty .fty-group th{background:var(--bz-surface-muted);font-size:.9375rem}
.fty .fty-spec-en,.fty .fty-spec-bn{display:block}
.fty .fty-spec-bn{color:var(--bz-text-muted)}
.fty .fty-num{font-variant-numeric:tabular-nums;white-space:nowrap}
.fty .fty-amount{unicode-bidi:isolate;white-space:nowrap;font-variant-numeric:tabular-nums}
.fty .fty-taka{font-size:.82em;margin-inline-end:calc(var(--bz-space-6) * 0.06)}
.fty button{font:inherit}
.fty .fty-copy{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-inline-size:44px;min-block-size:44px;
padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);border-radius:8px;background:var(--bz-surface);
color:var(--bz-text);font-weight:600;cursor:pointer}
.fty .fty-copy:hover{background:var(--bz-surface-muted)}
.fty .fty-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--bz-space-4);min-block-size:48px;
padding-inline:var(--bz-space-7);border:1px solid var(--bz-border-strong);border-radius:12px;background:var(--bz-surface);
color:var(--bz-text);font-weight:600;cursor:pointer;text-decoration:none}
.fty .fty-btn-primary{background:var(--bz-primary);color:var(--bz-on-primary);border-color:transparent}
.fty .fty-btn-sale{background:var(--bz-sale);color:var(--bz-on-sale);border-color:transparent}
.fty .fty-sale-fill{background:var(--bz-sale);color:var(--bz-on-sale)}
.fty :focus-visible,.fty [data-bz-focus-ring]:focus{outline:3px solid var(--_focus);outline-offset:2px;
box-shadow:0 0 0 2px var(--_focus-in);position:relative;z-index:2}
.fty input[type=text],.fty input[type=search],.fty select{min-block-size:48px;padding-inline:var(--bz-space-5);
border:1px solid var(--bz-border-strong);border-radius:12px;background:var(--bz-surface);color:var(--bz-text);
font:inherit;font-size:1rem}
.fty input[type=text]:focus,.fty input[type=search]:focus,.fty select:focus{outline:3px solid var(--_focus);
outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-in)}
.fty .fty-inset:focus-visible{outline-offset:-5px;box-shadow:inset 0 0 0 2px var(--_focus-in)}
.fty .fty-bar{block-size:1rem;background:var(--bz-primary-soft);border-inline-end:2px solid var(--bz-primary);
min-inline-size:0}
.fty .fty-bar-track{overflow-x:auto;min-inline-size:8rem}
.fty .fty-tile{inline-size:6rem;block-size:6rem;background:var(--bz-primary-soft);
border:1px solid var(--bz-border-strong);display:grid;place-items:center;text-align:center;padding:var(--bz-space-4)}
.fty .fty-shadow-tile{block-size:6rem;background:var(--bz-surface);border:1px solid var(--bz-border);
border-radius:12px;display:grid;place-items:center;text-align:center;padding:var(--bz-space-4);margin:var(--bz-space-5)}
.fty .fty-pin{border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);background:var(--bz-bg);color:var(--bz-text)}
.fty .fty-pin h3{margin-block-start:0}
.fty .fty-stage{position:relative;overflow:hidden;block-size:7rem;border:1px dashed var(--bz-border-strong);
border-radius:12px;background:var(--bz-bg);display:grid;place-items:center;margin-block:var(--bz-space-5)}
.fty .fty-stage-el{background:var(--bz-surface);border:1px solid var(--bz-border-strong);border-radius:12px;
padding:var(--bz-space-5) var(--bz-space-6);font-weight:600;transition:transform var(--_d) var(--_e,var(--_ease-enter)),opacity var(--_d) var(--_e,var(--_ease-enter))}
.fty .fty-v-slide{transform:translateX(calc(var(--_dir) * -120%));opacity:0}
.fty .fty-v-rise{transform:translateY(1rem);opacity:0}
.fty .fty-v-pop{transform:scale(.95);opacity:0}
.fty .fty-v-knob{transform:translateX(calc(var(--_dir) * -1.5rem))}
.fty .fty-v-fill{transform:scaleX(0);transform-origin:left center;inline-size:70%}
[dir=rtl] .fty .fty-v-fill{transform-origin:right center}
.fty .fty-v-press{transform:scale(1)}
.fty .fty-v-lift{transform:translateY(0)}
.fty .fty-v-sweep{transform:translateX(calc(var(--_dir) * -120%));opacity:.4;inline-size:70%}
.fty .fty-v-spin{border-radius:50%;inline-size:3rem;block-size:3rem;padding:0;border-block-start:4px solid var(--bz-primary)}
.fty .fty-stage.on .fty-stage-el{transform:none;opacity:1}
.fty .fty-stage.on .fty-v-press{transform:scale(.97)}
.fty .fty-stage.on .fty-v-lift{transform:translateY(-2px);box-shadow:0 4px 8px rgb(23 32 28/.08),0 12px 32px rgb(23 32 28/.14)}
.fty .fty-stage.on .fty-v-spin{transform:rotate(360deg)}
.fty .fty-frames{display:flex;gap:var(--bz-space-4);margin-block:var(--bz-space-4)}
.fty .fty-frame{flex:1;border:1px solid var(--bz-border);border-radius:8px;padding:var(--bz-space-4);text-align:center;
font-size:.75rem;color:var(--bz-text-muted);overflow:hidden}
.fty .fty-frame i{display:block;block-size:1.5rem;background:var(--bz-primary-soft);border:1px solid var(--bz-primary);
border-radius:4px;margin-block-end:var(--bz-space-3)}
.fty .fty-frame .f-start{transform:translateX(calc(var(--_dir) * -40%));opacity:.25}
.fty .fty-frame .f-mid{transform:translateX(calc(var(--_dir) * -15%));opacity:.65}
.fty .fty-durbar{block-size:.75rem;background:var(--bz-primary);border-radius:999px}
.fty .fty-media{border-radius:12px;padding:var(--bz-space-6);color:var(--bz-text);
background:repeating-linear-gradient(45deg,var(--bz-primary-soft) 0 1rem,var(--bz-surface-muted) 1rem 2rem)}
.fty .fty-clipped{overflow:hidden;border:1px solid var(--bz-border-strong);border-radius:12px}
.fty .fty-clipped .fty-row{display:flex;inline-size:100%;min-block-size:52px;align-items:center;
padding-inline:var(--bz-space-6);background:var(--bz-surface);color:var(--bz-text);border:0;border-block-end:1px solid var(--bz-border);
cursor:pointer;text-align:start}
.fty .fty-radio{display:flex;gap:var(--bz-space-5);align-items:center;border:1px solid var(--bz-border-strong);
border-radius:12px;padding:var(--bz-space-5) var(--bz-space-6);min-block-size:52px;cursor:pointer;background:var(--bz-surface)}
.fty .fty-radio:has(input:checked){box-shadow:inset 0 0 0 2px var(--bz-primary)}
.fty .fty-radio:has(input:focus-visible){outline:3px solid var(--_focus);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-in)}
.fty .fty-switch{position:relative;inline-size:52px;block-size:32px;flex:none}
.fty .fty-switch input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.fty .fty-switch i{position:absolute;inset:0;border-radius:999px;border:1px solid var(--bz-border-strong);
background:var(--bz-surface-muted);pointer-events:none}
.fty .fty-switch i::after{content:"";position:absolute;inset-block-start:calc(var(--bz-space-3) / 2);inset-inline-start:calc(var(--bz-space-3) / 2);
inline-size:24px;block-size:24px;border-radius:50%;background:var(--bz-surface);border:1px solid var(--bz-border-strong)}
.fty .fty-switch input:checked + i{background:var(--bz-primary)}
.fty .fty-switch input:checked + i::after{transform:translateX(calc(var(--_dir) * 20px))}
.fty .fty-switch input:focus-visible + i{outline:3px solid var(--_focus);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-in)}
.fty .fty-live{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}
.fty .fty-toolbar{display:flex;flex-wrap:wrap;gap:var(--bz-space-6);align-items:end;margin-block:var(--bz-space-6)}
.fty .fty-toolbar label{display:grid;gap:var(--bz-space-3);font-weight:600}
.fty .fty-do,.fty .fty-dont{border:1px solid var(--bz-border);border-radius:12px;padding:var(--bz-space-6);background:var(--bz-surface)}
.fty .fty-do h3{color:var(--bz-success-text)} .fty .fty-dont h3{color:var(--bz-danger-text)}
.fty pre{overflow-x:auto;background:var(--bz-surface-inset);border:1px solid var(--bz-border);
border-radius:12px;padding:var(--bz-space-6);font-family:var(--_mono);font-size:.8125rem}
.fty .fty-probe{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;opacity:0;pointer-events:none}
@container bz-panel (max-width:767.98px){.fty table,.fty tbody,.fty tr,.fty td{display:block}.fty thead{display:none}
.fty td{border-block-end:0}.fty tr{border-block-end:1px solid var(--bz-border);padding-block:var(--bz-space-4)}}
@media (prefers-contrast:more){.fty :focus-visible,.fty [data-bz-focus-ring]:focus,
.fty input[type=text]:focus,.fty input[type=search]:focus,.fty select:focus{outline-width:4px}
.fty .fty-inset:focus-visible{outline:4px solid var(--_focus);outline-offset:-6px;box-shadow:inset 0 0 0 2px var(--_focus-in)}}
.fty[data-motion=reduce]{--_dur1:0ms;--_dur2:0ms;--_dur3:0ms;--_dur4:0ms}
.fty[data-motion=reduce] .fty-stage-el{transition:none!important}
.fty[data-motion=reduce] .fty-stage.on .fty-v-lift{transform:none;box-shadow:none}
.fty[data-motion=reduce] .fty-stage.on .fty-v-press{transform:none}
@media (prefers-reduced-motion:reduce){.fty{--_dur1:0ms;--_dur2:0ms;--_dur3:0ms;--_dur4:0ms}
.fty .fty-stage-el{transition:none!important}
.fty .fty-stage.on .fty-v-lift,.fty .fty-stage.on .fty-v-press{transform:none;box-shadow:none}}
@media (forced-colors:active){
.fty{background:Canvas;color:CanvasText}
.fty .fty-panel,.fty .fty-pin,.fty .fty-do,.fty .fty-dont,.fty .fty-stage,.fty .fty-frame,
.fty .fty-radio,.fty table,.fty pre{background:Canvas;color:CanvasText;border:1px solid ButtonBorder}
.fty .fty-shadow-tile,.fty .fty-tile{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.fty .fty-btn,.fty .fty-copy,.fty .fty-subnav a{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.fty .fty-subnav a[aria-current=page]{background:Highlight;color:HighlightText;box-shadow:none}
.fty a{color:LinkText;text-decoration:underline}
.fty input[type=text],.fty input[type=search],.fty select{background:Field;color:FieldText;border:1px solid ButtonBorder}
.fty .fty-chip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.fty .fty-bar,.fty .fty-durbar,.fty .fty-frame i{background:Highlight;border-color:CanvasText}
.fty .fty-media{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.fty .fty-radio:has(input:checked){background:Highlight;color:HighlightText;box-shadow:none}
.fty :focus-visible,.fty [data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.fty .fty-inset:focus-visible{outline:3px solid Highlight;outline-offset:-3px;box-shadow:none}
.fty input[type=text]:focus,.fty input[type=search]:focus,.fty select:focus{border:2px solid CanvasText;
outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.fty .fty-switch i{background:Canvas;border:1px solid ButtonBorder}
.fty .fty-switch input:checked + i{background:Highlight}
.fty .fty-switch input:focus-visible + i{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
}
`;

const copyBtn = (name) =>
  `<button type="button" class="fty-copy" data-copy="${esc(name)}" aria-label="Copy name ${esc(name)}">${icon('copy')}<span>Copy</span></button>`;
const nameCell = (name) => `<code dir="ltr">${esc(name)}</code> ${copyBtn(name)}`;
const bnChip = () => `<span class="fty-chip">${icon('warning-triangle')}<span lang="bn">বাংলা খসড়া</span> ${BN_DRAFT}</span>`;
const taka = (figures) =>
  `<span class="fty-amount" dir="ltr"><span class="fty-taka" aria-hidden="true">৳</span>${esc(figures)}</span>`;
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBnDigits = (s) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
/* Lakh grouping from a poisha integer: 3 then 2 (typography.md 4). */
function groupLakh(poisha, decimals) {
  const takaPart = Math.floor(poisha / 100), poishaPart = poisha % 100;
  let s = String(takaPart), out = '';
  if (s.length > 3) { out = ',' + s.slice(-3); s = s.slice(0, -3); }
  while (s.length > 2) { out = ',' + s.slice(-2) + out; s = s.slice(0, -2); }
  out = s + out;
  return decimals ? `${out}.${String(poishaPart).padStart(2, '0')}` : out;
}

function typeSection() {
  const groups = [...new Set(ROLES.map((r) => r[6]))];
  const rows = groups.map((g) => `
    <tr class="fty-group"><th colspan="6" scope="colgroup">${esc(g)} (${ROLES.filter((r) => r[6] === g).length})</th></tr>
    ${ROLES.filter((r) => r[6] === g).map(([name, rem, lhEn, lhBn, weight, tracking, , use, floor]) => `
    <tr data-group="typography" data-search="${esc(name + ' ' + use)}">
      <td>${nameCell(name)}${floor ? ` <span class="fty-chip">${icon('shield-check')} floor</span>` : ''}</td>
      <td>
        <span class="fty-spec-en" lang="en" data-type-spec style="font-size:${rem}rem;line-height:${lhEn};font-weight:${weight}">${esc(SPEC.en)}</span>
        <span class="fty-spec-bn" lang="bn" style="font-size:${rem}rem;line-height:${lhBn};font-weight:${weight}">${esc(SPEC.bn)}</span>
      </td>
      <td class="fty-num" dir="ltr">${rem}rem<br><span data-read-px>resolving</span></td>
      <td class="fty-num" dir="ltr">${lhEn} / ${lhBn}</td>
      <td class="fty-num" dir="ltr">${weight}<br>${esc(tracking)}</td>
      <td>${esc(use)}</td>
    </tr>`).join('')}`).join('');
  const priceRows = PRICE_ROLES.map(([name, rem, weight, use]) => `
    <tr data-group="price" data-search="${esc(name + ' ' + use)}"><td>${nameCell(name)}</td>
      <td><span lang="en" style="font-size:${rem}rem;line-height:1.2;font-weight:${weight}">${taka('1,23,456')}</span>
      <span class="fty-spec-bn" lang="bn" style="font-size:${rem}rem;line-height:1.35;font-weight:${weight}">${taka(toBnDigits('1,23,456'))}</span></td>
      <td class="fty-num" dir="ltr">${rem}rem / ${weight}</td><td>${esc(use)}</td></tr>`).join('');
  const amounts = [85000, 125000, 12345600, 1234567800, 99950];
  const amountRows = amounts.map((p) => `<tr>
      <td class="fty-num" dir="ltr">${taka(groupLakh(p, true))}</td>
      <td class="fty-num" dir="ltr">${taka(toBnDigits(groupLakh(p, true)))}</td></tr>`).join('');
  return `
  <section data-section="typography" aria-labelledby="fty-type-h">
    <h2 id="fty-type-h">Typography</h2>
    <p class="fty-law">System stacks only. Bangla faces are appended outside the host variable, so no
    override can drop Bangla coverage. No webfont is loaded to make this page look better than a buyer's phone.</p>
    <p>${bnChip()}</p>
    <h3>Font stacks</h3>
    <div class="fty-grid">
      <div class="fty-panel">
        <p><strong>Sans</strong> ${copyBtn('--bz-font')}</p>
        <p lang="en" style="font-size:1.25rem;line-height:1.3;font-weight:700">${esc(SPEC.headEn)}</p>
        <p lang="bn" style="font-size:1.25rem;line-height:1.45;font-weight:700">${esc(SPEC.headBn)}</p>
        <p lang="bn">BazaarUI থেকে অর্ডার করুন, মাত্র ${taka('1,250')}</p>
        <pre dir="ltr">font-family:
  var(--bz-font, system-ui, -apple-system,
    "Segoe UI", Roboto),
  "Noto Sans Bengali", "Hind Siliguri",
  "Noto Sans", Arial, sans-serif;</pre>
        <p class="fty-muted">If Bangla renders in a mismatched face on this device, that is the device's
        font coverage, shown honestly. The library ships no font and downloads none to mask it.
        Fallthrough: Noto Sans Bengali, then Hind Siliguri, then Noto Sans, then the generic.</p>
      </div>
      <div class="fty-panel">
        <p><strong>Mono, codes and IDs only</strong> ${copyBtn('--bz-font-mono')}</p>
        <p class="fty-mono" dir="ltr">Order BZ-2026-10482<br>Coupon EID25<br>SKU RICE-5KG-01</p>
        <p class="fty-muted">Mono is banned for prices, totals, one-time-code digits, phone numbers and quantities:
        amounts a buyer reads aloud use tabular sans. Host tokens are
        <code dir="ltr">--bz-font</code>, <code dir="ltr">--bz-font-mono</code> and
        <code dir="ltr">--bz-type-scale</code> (clamped 0.875 to 1.25, floors never break downward).
        Role sizes are spec constants, not host-themable.</p>
        <p>${copyBtn('--bz-type-scale')}</p>
      </div>
    </div>
    <div class="fty-toolbar">
      <label>${icon('search')} Search roles
        <input type="search" data-q maxlength="80" placeholder="display, floor, price" autocomplete="off"></label>
      <p role="status" data-resultcount></p>
    </div>
    <table>
      <caption>Type scale: ${ROLES.length} roles. English and Bangla specimens in every row;
      line-height columns are Latin / Bangla. ${BN_DRAFT}.</caption>
      <thead><tr><th scope="col">Role</th><th scope="col">Specimen, English then Bangla</th>
      <th scope="col">Size</th><th scope="col">Line-height</th><th scope="col">Weight, tracking</th>
      <th scope="col">Used for</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <table>
      <caption>Price roles: ${PRICE_ROLES.length}, counted separately from the ${ROLES.length} roles above.
      Price is always full text colour, weight at most 700, never sale colour. Demo amounts.</caption>
      <thead><tr><th scope="col">Role</th><th scope="col">Specimen, Latin then Bengali digits</th>
      <th scope="col">Size / weight</th><th scope="col">Surface</th></tr></thead>
      <tbody>${priceRows}</tbody>
    </table>
    <h3>Weight, tracking and case</h3>
    <div class="fty-grid">
      <div class="fty-panel">
        ${[400, 500, 600, 700].map((w) => `<p style="font-size:1.125rem;line-height:1.35;font-weight:${w}">
          <span lang="en">${w} ${esc(SPEC.conjEn)}</span><br>
          <span lang="bn" style="line-height:1.5">${esc(SPEC.conjBn)}</span></p>`).join('')}
        <p class="fty-muted">No weight above 700 exists. Bangla faces may resolve 500 and 600 to 700;
        hierarchy must not depend on that difference. Synthesized oblique is never used for Bangla;
        Bangla emphasis is weight.</p>
      </div>
      <div class="fty-panel">
        <p lang="en" style="font-size:.75rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase">Eid collection</p>
        <p lang="bn" style="font-size:.75rem;font-weight:600">ঈদের সংগ্রহ</p>
        <p class="fty-muted">Latin overlines may track and uppercase; Bangla tracking resets to zero and
        no transform applies, including a Latin brand fragment inside a Bangla label. The catalog string
        stays sentence-case; the transform is visual only.</p>
        <div class="fty-grid">
          <div class="fty-dont"><h3>Do not</h3>
            <p lang="bn" style="line-height:1.25;border:1px solid var(--bz-border);padding:var(--bz-space-4)">${esc(SPEC.bn)} ${esc(SPEC.discBn)}</p>
            <p class="fty-muted">Bangla set at the Latin line-height: marks above the matra and conjuncts
            collide or clip.</p></div>
          <div class="fty-do"><h3>Do</h3>
            <p lang="bn" style="line-height:1.65;border:1px solid var(--bz-border);padding:var(--bz-space-4)">${esc(SPEC.bn)} ${esc(SPEC.discBn)}</p>
            <p class="fty-muted">Bangla line-height column, and fixed chrome reserves that box in both
            languages so flipping language never changes chrome height.</p></div>
        </div>
      </div>
    </div>
    <h3>Numerals and taka</h3>
    <p>Demo amounts, fictional. Price, one-time code, phone and order ID default to Latin digits; prose counts and
    dates follow the numerals preference. Lakh grouping is 3 then 2, computed here from poisha integers.
    The taka glyph sits in its own aria-hidden span at 0.82em, no space character, amount bidi-isolated
    and never broken internally; the accessible name spells the currency word.</p>
    <table>
      <caption>Same demo amounts in both numeral systems, tabular, end-aligned in use</caption>
      <thead><tr><th scope="col">Latin digits</th><th scope="col">Bengali digits</th></tr></thead>
      <tbody>${amountRows}</tbody>
    </table>
    <p><button type="button" class="fty-btn fty-btn-primary" lang="en">${esc(SPEC.btnEn)}</button>
    <button type="button" class="fty-btn" lang="bn">${esc(SPEC.btnBn)}</button></p>
    <p class="fty-muted" lang="en">${esc(SPEC.discEn)}</p>
    <p class="fty-muted" lang="bn">${esc(SPEC.discBn)}</p>
  </section>`;
}

const PIN = {
  light: 'color-scheme:light;--bz-bg:#F6F0E2;--bz-surface:#FFFDF7;--bz-surface-muted:#F0E7D3;--bz-surface-inset:#EAE0C9;--bz-text:#1D2A23;--bz-text-muted:#4C5A50;--bz-border:#D9CFB8;--bz-border-strong:#776F5C;--bz-primary:#09555B;--bz-on-primary:#FFFFFF;--bz-primary-soft:#DCEEE9;--bz-primary-text:#06444A;--bz-sale:#7C1D2E;--bz-on-sale:#FFFFFF;--bz-focus-ring:#063F4A;--bz-focus-inner:#FFFFFF;--bz-success-text:#2F611F;--bz-danger-text:#9C1F18;',
  dark: 'color-scheme:dark;--bz-bg:#171513;--bz-surface:#1E1C1A;--bz-surface-muted:#272421;--bz-surface-inset:#0F0E0C;--bz-text:#F7ECDE;--bz-text-muted:#CDBFAC;--bz-border:#4B463F;--bz-border-strong:#958A7A;--bz-primary:#1DA3C2;--bz-on-primary:#04262B;--bz-primary-soft:#1E3438;--bz-primary-text:#41CBEB;--bz-sale:#AD4269;--bz-on-sale:#FFF2F4;--bz-focus-ring:#A2D8FF;--bz-focus-inner:#0D1114;--bz-success-text:#8BFD40;--bz-danger-text:#FF8E80;',
};
const SHADOW_CSS = {
  '--bz-shadow-0': 'none',
  '--bz-shadow-1': 'light-dark(0 1px 2px rgb(23 32 28/.06),0 1px 3px rgb(23 32 28/.08),0 1px 2px rgb(0 0 0/.4),inset 0 1px 0 rgb(255 255 255/.04))',
  '--bz-shadow-sticky-bottom': 'light-dark(0 2px 8px rgb(23 32 28/.08),0 2px 12px rgb(0 0 0/.5))',
  '--bz-shadow-sticky-top': 'light-dark(0 -2px 8px rgb(23 32 28/.08),0 -2px 12px rgb(0 0 0/.5))',
  '--bz-shadow-3': 'light-dark(0 4px 8px rgb(23 32 28/.08),0 12px 32px rgb(23 32 28/.14),0 8px 24px rgb(0 0 0/.55),inset 0 1px 0 rgb(255 255 255/.06))',
  '--bz-shadow-4': 'light-dark(0 8px 16px rgb(23 32 28/.1),0 24px 64px rgb(23 32 28/.2),0 16px 48px rgb(0 0 0/.65),inset 0 1px 0 rgb(255 255 255/.07))',
};

function spacingSection() {
  const spaceRows = SPACE.map(([name, rem, step, use, chip]) => `
    <tr data-group="spacing" data-search="${esc(name + ' ' + step + ' ' + use)}"><td>${nameCell(name)}${chip ? ` <span class="fty-chip">${esc(chip)}</span>` : ''}</td>
      <td>${esc(step)}</td>
      <td><div class="fty-bar-track"><div class="fty-bar" aria-hidden="true" data-space-bar
        style="inline-size:var(${name},${rem}rem)"></div></div></td>
      <td class="fty-num" dir="ltr">${rem}rem<br><span data-read-bar>resolving</span></td>
      <td>${esc(use)}</td></tr>`).join('');
  const controlRows = CONTROL.map(([name, def, use]) => `
    <tr data-group="control-height" data-search="${esc(name + ' ' + use)}"><td>${nameCell(name)}</td>
      <td><button type="button" class="fty-btn" style="min-block-size:${def}">${esc(name.replace('--bz-control-h', 'control') || 'control')}</button></td>
      <td class="fty-num" dir="ltr">${esc(def)}</td><td>${esc(use)}</td></tr>`).join('');
  const radiusTiles = RADIUS.map(([name, value, use]) => `
    <div class="fty-panel" data-group="radius" data-search="${esc(name + ' ' + use)}">
      <div class="fty-tile" aria-hidden="true" style="border-radius:var(${name},${value});${name === '--bz-radius-sheet' ? 'border-end-start-radius:0;border-end-end-radius:0;' : ''}${name === '--bz-radius-pill' ? 'inline-size:9rem;block-size:3rem;' : ''}">${esc(value)}</div>
      <p>${nameCell(name)}</p><p class="fty-muted">${esc(use)}</p></div>`).join('');
  const borderRows = BORDER.map(([name, value, use]) => `
    <tr data-group="border"><td><code dir="ltr">${esc(name)}</code></td>
      <td><div aria-hidden="true" style="border-block-start:${value} solid var(--bz-border-strong);inline-size:8rem"></div></td>
      <td class="fty-num" dir="ltr">${esc(value)}</td><td>${esc(use)}</td></tr>`).join('');
  const shadowPanels = ['light', 'dark'].map((theme) => `
    <div class="fty-pin" data-group="shadow" style="${PIN[theme]}"><h3>${theme === 'light' ? 'Light' : 'Dark'} pinned</h3>
      ${SHADOW.map(([name, level, use]) => `
        <div class="fty-shadow-tile" style="box-shadow:var(${name},${SHADOW_CSS[name]})">
          <span><strong>${esc(level)}</strong><br><code dir="ltr">${esc(name)}</code></span></div>
        <p>${copyBtn(name)} <span class="fty-muted">${esc(use)}</span></p>`).join('')}
    </div>`).join('');
  return `
  <section data-section="spacing" aria-labelledby="fty-space-h">
    <h2 id="fty-space-h">Spacing, radius and shadow</h2>
    <p class="fty-law">All spacing comes from the 4px-base scale or a named exception. Container queries
    own component layout; viewport queries own page chrome only.</p>
    <p>${bnChip()} <span lang="bn">ব্যবধান, কোণ আর ছায়া</span></p>
    <div class="fty-toolbar">
      <label>${icon('search')} Search spacing tokens
        <input type="search" data-q maxlength="80" placeholder="space-6, radius, control" autocomplete="off"></label>
      <p role="status" data-resultcount></p>
    </div>
    <table>
      <caption>Spacing scale: ${SPACE.length} steps. Each bar is painted by the token itself at true size;
      the pixel reading is measured back at runtime. A scaled-down spacing bar would be a lie about size.</caption>
      <thead><tr><th scope="col">Token</th><th scope="col">Step</th><th scope="col">True-size bar</th>
      <th scope="col">Value</th><th scope="col">Primary use</th></tr></thead>
      <tbody>${spaceRows}</tbody>
    </table>
    <p class="fty-muted">Proximity: label to hint is step 3, icon to text step 4, card padding step 5 or 6,
    fields step 6, sections step 9 or 10. Adjacent targets keep at least step 4 of non-interactive space
    or join into one segmented control. Logical properties only; rails carry scroll-padding so a focused
    item never sits flush against the edge. Named exceptions are the whole list: 1px hairlines, the 2px
    optical step, control heights, safe-area insets, layout sizing and media aspect ratios.</p>
    <table>
      <caption>Control heights: ${CONTROL.length} tokens, clamped at the 44px floor in the token itself.
      Height is a minimum, never fixed, so Bangla labels and 200 percent text grow the control.</caption>
      <thead><tr><th scope="col">Token</th><th scope="col">Live specimen</th><th scope="col">Definition</th>
      <th scope="col">Use</th></tr></thead>
      <tbody>${controlRows}</tbody>
    </table>
    <h3>Radius</h3>
    <p class="fty-muted">Radius never encodes state and is never animated. A surface touching a viewport
    edge loses radius on that edge. Legacy <code dir="ltr">--bz-radius</code> equals the medium step;
    components read their mapped step, not the legacy name. ${copyBtn('--bz-radius')}</p>
    <div class="fty-grid">${radiusTiles}</div>
    <table>
      <caption>Border widths: ${BORDER.length} private aliases, not tokens — nothing to copy. Solid only, except the coupon tear line paired with icon and text.</caption>
      <thead><tr><th scope="col">Private alias</th><th scope="col">True-width rule</th><th scope="col">Value</th>
      <th scope="col">Role</th></tr></thead>
      <tbody>${borderRows}</tbody>
    </table>
    <h3>Shadow and elevation</h3>
    <p class="fty-muted">One separation mechanism is primary per surface: repeating list cards take a
    border only, nested panels a tier step only, a single feature card elevation 1 plus border, overlays
    elevation 3 or 4 plus border. All three at full strength is noise. In dark, tier is primary and
    shadow is support; sticky names describe cast direction, not position. Both themes are pinned below,
    whatever the shell theme is. Legacy <code dir="ltr">--bz-shadow</code> equals level 2. ${copyBtn('--bz-shadow')}</p>
    <div class="fty-grid">${shadowPanels}</div>
  </section>`;
}

function motionSection(reduced) {
  const durRows = DURATION.map(([name, ms, use]) => `
    <tr><td>${nameCell(name)}</td>
      <td><div class="fty-durbar" aria-hidden="true" style="inline-size:${Math.round(ms / 3)}%"></div></td>
      <td class="fty-num" dir="ltr"><span data-dur-probe="${name}">resolving</span></td>
      <td class="fty-num" dir="ltr"><span data-dur-reduced="${name}">resolving</span></td>
      <td>${esc(use)}</td></tr>`).join('');
  const periodRows = PERIOD.map(([name, ms, use]) => `
    <tr><td>${nameCell(name)}</td><td class="fty-num" dir="ltr">${ms}ms period</td><td>${esc(use)}</td></tr>`).join('');
  const easeRows = EASE.map(([name, value, use]) => {
    const pts = value.startsWith('cubic')
      ? value.match(/[\d.]+/g).map(Number) : null;
    const path = pts
      ? `M7.5 82.5 C ${7.5 + pts[0] * 105} ${82.5 - pts[1] * 75}, ${7.5 + pts[2] * 105} ${82.5 - pts[3] * 75}, 112.5 7.5`
      : 'M7.5 82.5 L112.5 7.5';
    return `<tr><td>${nameCell(name)}</td>
      <td><svg width="64" height="48" viewBox="0 0 120 90" role="img" aria-label="Easing curve for ${esc(name)}, progress against time, never leaving the plot box">
        <path d="M7.5 7.5v75h105" fill="none" stroke="currentColor" stroke-width="1.875"/>
        <path d="${path}" fill="none" stroke="currentColor" stroke-width="4.6875"/></svg></td>
      <td class="fty-num" dir="ltr">${esc(value)}</td><td>${esc(use)}</td></tr>`;
  }).join('');
  const cards = PATTERNS.map(([slug, name, enter, exit, ease, props, reducedText, variant]) => {
    const durVar = enter.includes('duration-4') ? 'var(--_dur4)'
      : enter.includes('duration-3') ? 'var(--_dur3)'
      : enter.includes('duration-2') ? 'var(--_dur2)'
      : enter.includes('duration-1') ? 'var(--_dur1)'
      : enter.includes('period-spinner') ? '900ms'
      : enter.includes('period-shimmer') ? '1400ms' : '0ms';
    const easeVar = ease.includes('exit') ? 'var(--_ease-exit)'
      : ease.includes('standard') ? 'var(--_ease-standard)'
      : ease.includes('linear') ? 'var(--_ease-linear)' : 'var(--_ease-enter)';
    return `<article class="fty-panel" data-pattern-card="${slug}">
      <h3>${esc(name)}</h3>
      <p class="fty-muted">Enter <code dir="ltr">${esc(enter)}</code>, exit <code dir="ltr">${esc(exit)}</code>,
      easing <code dir="ltr">${esc(ease)}</code>. Properties: ${esc(props)}. Reduced: ${esc(reducedText)}.</p>
      <div class="fty-stage" data-stage aria-label="${esc(name)} specimen stage">
        <div class="fty-stage-el fty-v-${variant}" aria-hidden="true" style="--_d:${durVar};--_e:${easeVar}">${esc(name)}</div>
      </div>
      <div class="fty-frames" aria-hidden="true">
        <div class="fty-frame"><i class="f-start"></i>Start</div>
        <div class="fty-frame"><i class="f-mid"></i>Middle</div>
        <div class="fty-frame"><i></i>End</div>
      </div>
      <p><button type="button" class="fty-btn" data-replay="${slug}">${icon('play')} Replay ${esc(name)}</button>
      <span class="fty-chip" data-reduced-chip ${reduced ? '' : 'hidden'}>${icon('info-circle')} Reduced: instant end state</span></p>
    </article>`;
  }).join('');
  return `
  <section data-section="motion" aria-labelledby="fty-motion-h">
    <h2 id="fty-motion-h">Motion</h2>
    <p class="fty-law">Transform and opacity only. Reduced means replace, not speed up. Nothing on this
    page autoplays, loops, or countermands your system setting.</p>
    <p>${bnChip()} <span lang="bn">গতি</span>
    <span class="fty-chip" data-reduced-chip ${reduced ? '' : 'hidden'}>${icon('info-circle')} Reduced motion is active: durations collapse to 0ms and replays land on the end state instantly</span></p>
    <table>
      <caption>Durations: ${DURATION.length} steps. Exit is always one step faster than enter.
      Readings are measured from computed transition-duration, in the page scope and inside a
      reduced-motion probe scope.</caption>
      <thead><tr><th scope="col">Token</th><th scope="col">Relative length</th><th scope="col">Page scope</th>
      <th scope="col">Reduced scope</th><th scope="col">Use</th></tr></thead>
      <tbody>${durRows}</tbody>
    </table>
    <table>
      <caption>Allowlisted loop periods: ${PERIOD.length}. The allowlist is exhaustive; no other infinite
      animation may exist.</caption>
      <thead><tr><th scope="col">Token</th><th scope="col">Period</th><th scope="col">Reduced behaviour</th></tr></thead>
      <tbody>${periodRows}</tbody>
    </table>
    <table>
      <caption>Easings: ${EASE.length} tokens. No overshoot, no bounce; keyword easings and literal curves
      are banned outside token definitions. The curve never leaves the plot box.</caption>
      <thead><tr><th scope="col">Token</th><th scope="col">Curve, progress against time</th>
      <th scope="col">Value</th><th scope="col">Character and use</th></tr></thead>
      <tbody>${easeRows}</tbody>
    </table>
    <p class="fty-muted">Property allowlist: transform and opacity, plus paint feedback on small surfaces
    at most 150ms, programmatic rail scroll, and instant layout change at the end of a fade. One zero
    delay only; stagger is banned. Concurrency budget: one large surface, at most three small, loops
    only from the allowlist and paused offscreen. Banned, listed and never demonstrated: flying
    add-to-cart, confetti, shake, parallax, autoplay, marquee, bounce, large-surface scale, flashing,
    FLIP reordering, animated scroll-to-top, timeline pulse. There is no Full control and no
    specimen-level override; precedence is explicit Reduce, then operating-system reduce, then full motion.</p>
    <h3>Pattern replay specimens</h3>
    <p class="fty-muted">Each replay plays once on a contained stage and never moves or traps focus.
    Activating replay again cuts to the end state and restarts. The three-frame strip carries the
    comparison without animation, in print and under reduced motion.</p>
    <div class="fty-grid">${cards}</div>
  </section>`;
}

function focusSpecimens(theme) {
  const id = (s) => `fty-${theme}-${s}`;
  return `
  <div data-surface-group="surface">
    <h4>On surface</h4>
    <p><button type="button" class="fty-btn">Button specimen</button>
    <a href="#/foundations/accessibility">Link specimen</a>
    <button type="button" class="fty-copy" aria-pressed="false">Chip specimen</button></p>
    <p><label for="${id('input')}">Text input, rings however focus arrived</label><br>
    <input id="${id('input')}" type="text" value="Specimen value"></p>
    <p><label for="${id('select')}">Select specimen</label><br>
    <select id="${id('select')}"><option>Standard delivery</option><option>Express delivery</option></select></p>
    <div role="radiogroup" aria-label="Delivery option specimens, ${theme}">
      <label class="fty-radio"><input type="radio" name="${id('radio')}" checked>
        <span>Standard delivery <span lang="bn">সাধারণ ডেলিভারি</span></span></label>
      <label class="fty-radio"><input type="radio" name="${id('radio')}">
        <span>Express delivery <span lang="bn">দ্রুত ডেলিভারি</span></span></label>
    </div>
    <p><span class="fty-switch"><input type="checkbox" role="switch" id="${id('switch')}" checked><i aria-hidden="true"></i></span>
    <label for="${id('switch')}">Switch specimen, ring on the visible track</label></p>
    <p><label class="fty-radio" style="display:inline-flex"><input type="checkbox" checked>
      <span>Checkbox specimen, selected plus focused composes</span></label></p>
  </div>
  <div data-surface-group="fill">
    <h4>On fill: same construction, no on-fill variant</h4>
    <div class="fty-panel" style="background:var(--bz-primary);color:var(--bz-on-primary)">
      <button type="button" class="fty-btn fty-btn-primary">Primary on primary panel</button></div>
    <div class="fty-panel fty-sale-fill">
      <button type="button" class="fty-btn fty-btn-sale">Chip on sale fill</button></div>
  </div>
  <div data-surface-group="media">
    <h4>On media: illustration, not photography</h4>
    <div class="fty-media">
      <svg width="72" height="48" viewBox="0 0 120 80" aria-hidden="true" focusable="false">
        <circle cx="86.7" cy="23.3" r="13.3" fill="none" stroke="currentColor" stroke-width="3.3"/>
        <path d="M6.7 70l30-30 20 20 16.7-13.3 40 23.3Z" fill="none" stroke="currentColor" stroke-width="3.3"/></svg>
      <p><button type="button" class="fty-copy" aria-label="Save specimen item">${icon('heart', 20)} Save</button>
      <button type="button" class="fty-copy fty-inset" aria-label="Flush-edge thumbnail specimen">Flush thumb, inset ring</button></p>
    </div>
  </div>
  <div data-surface-group="clipped">
    <h4>Clipped contexts: inset construction</h4>
    <div class="fty-clipped">
      <button type="button" class="fty-row fty-inset">Flush list row ${icon('chevron-right')}</button>
      <button type="button" class="fty-row fty-inset" aria-current="page">Bottom-nav slot specimen, active pill inside the ring</button>
      <button type="button" class="fty-row fty-inset">Sticky bar action specimen</button>
    </div>
    <p class="fty-muted">External needs 6px clearance inside every clipping ancestor; otherwise inset.
    Clearance is created by container padding or the ring moves inside, never by shrinking the ring.</p>
  </div>`;
}

function a11ySection(surface) {
  const fcRows = FC_MAP.map(([meaning, expr]) =>
    `<tr><td>${esc(meaning)}</td><td>${esc(expr)}</td></tr>`).join('');
  return `
  <section data-section="accessibility" aria-labelledby="fty-a11y-h">
    <h2 id="fty-a11y-h">Accessibility: focus and forced colors</h2>
    <p class="fty-law">One focus geometry library-wide: a 2px inner band plus a 3px outer band, 5px
    footprint, on every background. Press Tab and judge it yourself.</p>
    <p>${bnChip()} <span lang="bn">অ্যাক্সেসযোগ্যতা</span></p>
    <h3>Double-ring geometry</h3>
    <div class="fty-grid">
      <div class="fty-panel">
        <svg width="240" height="80" viewBox="0 0 240 80" role="img"
          aria-label="External focus ring cross-section: element border box, then 2px inner band, then 3px outer band, 5px total footprint">
          <rect x="28" y="17" width="138" height="47" rx="11" fill="none" stroke="currentColor" stroke-width="5" opacity=".35"/>
          <rect x="32" y="20" width="129" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="2"/>
          <rect x="39" y="25" width="116" height="31" rx="7" fill="none" stroke="currentColor" stroke-width="1"/>
          <text x="97" y="41" text-anchor="middle" fill="currentColor" font-size="11">element</text>
          <text x="181" y="28" fill="currentColor" font-size="11">outer 3px</text>
          <text x="181" y="41" fill="currentColor" font-size="11">inner 2px</text>
          <text x="181" y="55" fill="currentColor" font-size="11">total 5px</text>
        </svg>
        <p>External, the default: <code dir="ltr">outline: 3px solid var(--bz-focus-ring);
        outline-offset: 2px; box-shadow: 0 0 0 2px var(--bz-focus-inner)</code>. No transparent gap;
        an elevation shadow is prepended to, never replaced. The ring appears instantly and is never
        transitioned.</p>
        <p>${nameCell('--bz-focus-ring')}<br>${nameCell('--bz-focus-inner')}</p>
      </div>
      <div class="fty-panel">
        <p><strong>Inset, for clipped containers:</strong>
        <code dir="ltr">outline: 3px solid var(--bz-focus-ring); outline-offset: -5px;
        box-shadow: inset 0 0 0 2px var(--bz-focus-inner)</code>. Same band order, 5px intrusion;
        no glyph or label within 7px of the edge.</p>
        <p class="fty-muted">The two bands are near-opposite in luminance, so at least one band clears
        the non-text floor on any background, including product photography. Band values are colour and
        live on the colour page. Under prefers-contrast: more the outer band widens to 4px, footprint
        6px; this page applies that rule and does not simulate the preference. Buttons and links ring on
        keyboard focus; inputs and selects ring however focus arrived; scripted focus always shows the ring.</p>
        <p><button type="button" class="fty-btn" data-prog-focus>Move focus to the target heading</button></p>
        <h4 tabindex="-1" data-prog-target>Programmatic focus target</h4>
      </div>
    </div>
    <div class="fty-toolbar">
      <label>Focus specimen background
        <select data-surface>
          ${['all', 'surface', 'fill', 'media', 'clipped'].map((s) =>
            `<option value="${s}" ${surface === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
        </select></label>
      <p class="fty-muted">Every specimen below is a real focusable element in reading order.
      Pointer activation of button and link specimens correctly shows no ring; input specimens always do.</p>
    </div>
    <div class="fty-grid">
      <div class="fty-pin" style="${PIN.light}"><h3>Light pinned</h3>${focusSpecimens('light')}</div>
      <div class="fty-pin" style="${PIN.dark}"><h3>Dark pinned</h3>${focusSpecimens('dark')}</div>
    </div>
    <h3>Forced colors</h3>
    <p>Forced colors cannot be simulated honestly in page code, so this page offers no simulation toggle.
    Proof is CI forced-colors emulation and your own system setting: enabling forced colors turns this
    page itself into the specimen. There is no opt-out and no swatch exception here, because colour is
    not the content. The closed system-colour vocabulary is:
    ${FC_VOCAB.map((v) => `<code dir="ltr">${v}</code>`).join(', ')}.
    Raised surfaces gain borders, overlays gain strong borders, decorative tints are removed, and state
    tints become bordered surfaces with icon and word.</p>
    <table>
      <caption>Forced-colors mapping summary, focus-forced-colors.md section 7</caption>
      <thead><tr><th scope="col">Meaning in normal mode</th><th scope="col">Forced-colors expression</th></tr></thead>
      <tbody>${fcRows}</tbody>
    </table>
    <h3>Scroll padding and focus not obscured</h3>
    <pre dir="ltr">html {
  scroll-padding-top: var(--bz-scroll-pad-top);
  scroll-padding-bottom: calc(var(--bz-scroll-pad-bottom)
    + env(safe-area-inset-bottom));
}</pre>
    <p class="fty-muted">The 8px is the 5px ring footprint plus 3px breathing room, not negotiable
    downward. Internal scroll containers carry at least 6px scroll-padding on the scrolling axis.
    Outline removal is banned outside the paired borderless inner-input case.</p>
  </section>`;
}

const VIEWS = {
  type: { key: 'type', title: 'Typography', law: 'Type scale, stacks and numerals.' },
  typography: { key: 'type', title: 'Typography', law: 'Type scale, stacks and numerals.' },
  spacing: { key: 'spacing', title: 'Spacing, radius and shadow', law: 'The 4px-base scale and elevation.' },
  tokens: { key: 'spacing', title: 'Spacing, radius and shadow', law: 'The 4px-base scale and elevation.' },
  motion: { key: 'motion', title: 'Motion', law: 'Durations, easings and reduced behaviour.' },
  accessibility: { key: 'accessibility', title: 'Accessibility', law: 'Focus ring and forced colors.' },
  a11y: { key: 'accessibility', title: 'Accessibility', law: 'Focus ring and forced colors.' },
};
const SUBNAV = [
  ['tokens', 'Tokens'], ['colour', 'Colour'], ['typography', 'Typography'], ['icons', 'Icons'],
  ['motion', 'Motion'], ['accessibility', 'Accessibility'], ['localisation', 'Localisation'], ['honesty', 'Honesty'],
];

export async function mount(root, ctx = {}) {
  const query = new URLSearchParams(
    Object.entries(ctx.query || {}).map(([k, v]) => [k, String(v)]));
  if (![...query.keys()].length && location.hash.includes('?')) {
    for (const [k, v] of new URLSearchParams(location.hash.split('?')[1] || '')) query.set(k, v);
  }
  const pathSlug = (ctx.route?.path || location.hash.split('?')[0] || '')
    .split('/').filter(Boolean).pop();
  const slug = String(ctx.route?.slug || ctx.params?.fslug || ctx.params?.slug || pathSlug || '')
    .toLowerCase();
  const view = VIEWS[slug] || null;
  const osReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduced = osReduced || query.get('motion') === 'reduce'
    || ctx.prefs?.getState?.()?.motion?.chosen === 'reduce';
  const surface = ['all', 'surface', 'fill', 'media', 'clipped'].includes(query.get('surface'))
    ? query.get('surface') : 'all';
  const title = view ? view.title : 'Typography, spacing, motion and accessibility';
  const currentNav = view?.key === 'type' ? 'typography'
    : view?.key === 'spacing' ? 'tokens' : view?.key || '';
  const sections = {
    type: () => typeSection(),
    spacing: () => spacingSection(),
    motion: () => motionSection(reduced),
    accessibility: () => a11ySection(surface),
  };
  const body = view ? sections[view.key]()
    : ['type', 'spacing', 'motion', 'accessibility'].map((k) => sections[k]()).join('');

  root.innerHTML = `<style>${CSS}</style>
  <section class="fty" lang="en" ${reduced ? 'data-motion="reduce"' : ''} aria-labelledby="fty-h">
    <nav aria-label="Breadcrumb"><a href="#/foundations">Foundations</a> ${icon('chevron-right')} <span aria-current="page">${esc(title)}</span></nav>
    <h1 id="fty-h" tabindex="-1">${esc(title)}</h1>
    <p class="fty-law">${esc(view ? view.law : 'One suite across the typography, tokens, motion and accessibility routes; there is no spacing slug.')}</p>
    <ul class="fty-counts">
      <li><strong>${ROLES.length}</strong> type roles</li>
      <li><strong>${PRICE_ROLES.length}</strong> price roles</li>
      <li><strong>${SPACE.length}</strong> spacing steps</li>
      <li><strong>${RADIUS.length}</strong> radius steps</li>
      <li><strong>${DURATION.length}</strong> durations</li>
      <li><strong>${PATTERNS.length}</strong> motion patterns</li>
    </ul>
    <p class="fty-muted">Counts are computed from the data tables in
    <code dir="ltr">showcase/pages/foundations-type.js</code>. Copy copies the name only, never a value.
    ${BN_DRAFT}.</p>
    <ul class="fty-subnav" aria-label="Foundations">
      ${SUBNAV.map(([s, label]) => `<li><a href="#/foundations/${s}"${s === currentNav ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}
    </ul>
    <div class="fty-toolbar" role="group" aria-label="Page options">
      <label>Group <select data-group-select>
        ${['all', 'typography', 'price', 'spacing', 'control-height', 'radius', 'border', 'shadow']
          .map((g) => `<option value="${g}">${g}</option>`).join('')}
      </select></label>
      <label>Copy format <select data-copyfmt>
        <option value="name">Name</option><option value="var">var()</option>
      </select></label>
      <label>Stage <select data-stage>
        ${['full', 'compact', 'phone', 'tablet', 'desktop']
          .map((g) => `<option value="${g}">${g}</option>`).join('')}
      </select></label>
      <p role="status" data-keystatus></p>
    </div>
    ${body}
    <h2>Host contract and honesty note</h2>
    <p>A host may set the three type tokens and override the focus pair only as a pair that passes the
    contrast matrix; role sizes, spacing steps, durations and ring geometry are not host-themable.
    This page cannot prove device font coverage, forced-colors rendering, or Bangla review state:
    specimens show this device honestly, forced-colors proof is CI emulation plus your system setting,
    and every Bangla string here is a draft pending speaker review.</p>
    <p class="fty-live" role="status" aria-live="polite" data-live></p>
    <span class="fty-probe" aria-hidden="true" data-probe-scope></span>
    <span class="fty-probe" aria-hidden="true" data-probe-reduced style="--_dur1:0ms;--_dur2:0ms;--_dur3:0ms;--_dur4:0ms"></span>
  </section>`;

  const el = (s) => root.querySelector(s);
  const live = (msg) => { const n = el('[data-live]'); if (n) n.textContent = msg; };
  let copyTimer = null, lastCopyBtn = null;

  /* Read resolved values back from probes the tokens actually style. */
  const readback = () => {
    root.querySelectorAll('[data-type-spec]').forEach((spec) => {
      const cell = spec.closest('tr')?.querySelector('[data-read-px]');
      if (cell) cell.textContent = `${Math.round(parseFloat(getComputedStyle(spec).fontSize))}px measured`;
    });
    root.querySelectorAll('[data-space-bar]').forEach((bar) => {
      const cell = bar.closest('tr')?.querySelector('[data-read-bar]');
      if (cell) cell.textContent = `${Math.round(bar.getBoundingClientRect().width)}px measured`;
    });
    const probe = el('[data-probe-scope]'), probeReduced = el('[data-probe-reduced]');
    const durVar = { '--bz-duration-0': '--_dur0', '--bz-duration-1': '--_dur1', '--bz-duration-2': '--_dur2', '--bz-duration-3': '--_dur3', '--bz-duration-4': '--_dur4' };
    const measure = (host, name) => {
      if (!host) return 'unresolved';
      host.style.transition = `opacity var(${durVar[name]}) linear`;
      const value = getComputedStyle(host).transitionDuration;
      host.style.transition = '';
      return value ? `${Math.round(parseFloat(value) * (value.endsWith('ms') ? 1 : 1000))}ms measured` : 'unresolved';
    };
    root.querySelectorAll('[data-dur-probe]').forEach((n) => { n.textContent = measure(probe, n.dataset.durProbe); });
    root.querySelectorAll('[data-dur-reduced]').forEach((n) => { n.textContent = measure(probeReduced, n.dataset.durReduced); });
  };
  requestAnimationFrame(readback);

  const applySurface = (value) => {
    root.querySelectorAll('[data-surface-group]').forEach((g) => {
      g.hidden = value !== 'all' && g.dataset.surfaceGroup !== value;
    });
  };
  applySurface(surface);

  const syncQuery = (key, value, fallback) => {
    const [path, qs] = location.hash.split('?');
    const p = new URLSearchParams(qs || '');
    if (!value || value === fallback) p.delete(key); else p.set(key, value);
    const s = p.toString();
    history.replaceState(history.state, '', `${path}${s ? `?${s}` : ''}`);
  };

  const onClick = async (ev) => {
    const replay = ev.target.closest('[data-replay]');
    if (replay) {
      const stage = replay.closest('[data-pattern-card]')?.querySelector('[data-stage]');
      if (stage) {
        stage.classList.remove('on');
        void stage.offsetWidth;
        stage.classList.add('on');
        live(reduced ? 'Reduced: instant end state' : `Replaying ${replay.textContent.trim()}`);
      }
      return;
    }
    if (ev.target.closest('[data-prog-focus]')) {
      const target = el('[data-prog-target]');
      if (target) {
        target.setAttribute('data-bz-focus-ring', '');
        target.focus({ preventScroll: true });
        target.addEventListener('blur', () => target.removeAttribute('data-bz-focus-ring'), { once: true });
      }
      return;
    }
    const btn = ev.target.closest('[data-copy]');
    if (!btn) return;
    const rawName = btn.dataset.copy;
    const text = copyFormat === 'var' && rawName.startsWith('--') ? `var(${rawName})` : rawName;
    const original = btn.innerHTML;
    if (lastCopyBtn && lastCopyBtn !== btn && lastCopyBtn.dataset.orig) {
      lastCopyBtn.innerHTML = lastCopyBtn.dataset.orig; delete lastCopyBtn.dataset.orig;
    }
    clearTimeout(copyTimer);
    root.querySelector('[data-copyfallback]')?.remove();
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      btn.dataset.orig = original; lastCopyBtn = btn;
      btn.innerHTML = `${icon('check')}<span>Copied</span>`;
      live(`Copied ${text}`);
      copyTimer = setTimeout(() => { btn.innerHTML = original; delete btn.dataset.orig; }, 2000);
    } catch {
      btn.dataset.orig = original; lastCopyBtn = btn;
      btn.innerHTML = `${icon('warning-triangle')}<span>Copy failed</span>`;
      live(`Copy failed: ${text}. Copy this text.`);
      btn.insertAdjacentHTML('afterend',
        `<span data-copyfallback> <label>Copy this text
          <input type="text" readonly dir="ltr" value="${esc(text)}"></label>
          <button type="button" class="fty-copy" data-copyclose aria-label="Dismiss copy field">${icon('close')}</button></span>`);
      const field = btn.nextElementSibling.querySelector('input');
      field.focus(); field.select();
    }
  };
  const onCopyClose = (ev) => {
    if (!ev.target.closest('[data-copyclose]')) return;
    const wrap = ev.target.closest('[data-copyfallback]');
    const btn = wrap?.previousElementSibling;
    wrap?.remove();
    if (btn?.dataset.orig) { btn.innerHTML = btn.dataset.orig; delete btn.dataset.orig; btn.focus(); }
  };
  const onKeydown = (ev) => {
    if (ev.key === 'Escape' && ev.target.closest('[data-copyfallback]')) onCopyClose(
      { target: ev.target.closest('[data-copyfallback]').querySelector('[data-copyclose]') });
  };
  const onInput = (ev) => {
    if (!ev.target.matches('[data-q]')) return;
    const q = ev.target.value.trim().toLowerCase().slice(0, 80);
    let shown = 0;
    root.querySelectorAll('[data-search]').forEach((row) => {
      const match = !q || row.dataset.search.toLowerCase().includes(q);
      row.hidden = !match;
      if (match) shown += 1;
    });
    const count = el('[data-resultcount]');
    if (count) {
      count.innerHTML = q && shown === 0 && q.startsWith('--bz-')
        ? `No specimen here matches <code dir="ltr">${esc(q)}</code>. Colour tokens live on the `
          + `<a href="#/foundations/colour?q=${encodeURIComponent(q)}">colour page</a>.`
        : q ? `${shown} matching specimens` : '';
    }
    live(q ? `${shown} matching specimens` : 'Search cleared');
    syncQuery('q', q, '');
  };
  let copyFormat = query.get('copy') === 'var' ? 'var' : 'name';
  const copySelect = el('[data-copyfmt]');
  if (copySelect) copySelect.value = copyFormat;
  const COLOUR_GROUPS = ['surfaces', 'text-borders', 'primary', 'sale-saved', 'semantic', 'star-focus'];
  const applyGroup = (group) => {
    const status = el('[data-keystatus]');
    if (COLOUR_GROUPS.includes(group)) {
      if (status) status.innerHTML = `Colour group <code dir="ltr">${esc(group)}</code> lives on the `
        + `<a href="#/foundations/colour?group=${encodeURIComponent(group)}">colour page</a>.`;
      return;
    }
    let shown = 0;
    root.querySelectorAll('[data-group]').forEach((node) => {
      const match = !group || group === 'all' || node.dataset.group === group;
      node.hidden = !match;
      if (match) shown += 1;
    });
    if (status) status.textContent = group && group !== 'all'
      ? `${shown} specimens in group ${group}` : '';
  };
  const groupSelect = el('[data-group-select]');
  const initialGroup = query.get('group') || 'all';
  if (groupSelect && [...groupSelect.options].some((o) => o.value === initialGroup)) {
    groupSelect.value = initialGroup;
  }
  if (initialGroup !== 'all') applyGroup(initialGroup);
  const STAGE_WIDTHS = { compact: '320px', phone: '390px', tablet: '768px', desktop: '1024px', full: '' };
  const applyStage = (stage) => {
    const section = el('.fty');
    if (!section || !(stage in STAGE_WIDTHS)) return;
    section.dataset.stage = stage;
    section.style.maxInlineSize = STAGE_WIDTHS[stage] || '72rem';
  };
  const stageSelect = el('[data-stage]');
  const initialStage = query.get('stage') || 'full';
  if (stageSelect && initialStage in STAGE_WIDTHS) stageSelect.value = initialStage;
  applyStage(initialStage in STAGE_WIDTHS ? initialStage : 'full');
  const sectionParam = query.get('section');
  if (sectionParam) {
    const slug = sectionParam.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const target = root.querySelector(`[data-section="${CSS.escape(slug)}"]`)
      || [...root.querySelectorAll('h2, h3')].find((h) =>
        h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug);
    target?.scrollIntoView({ block: 'start' });
  }
  const onChange = (ev) => {
    if (ev.target.matches('[data-copyfmt]')) {
      copyFormat = ev.target.value;
      syncQuery('copy', copyFormat, 'name');
      live(`Copy format: ${copyFormat === 'var' ? 'var()' : 'Name'}`);
      return;
    }
    if (ev.target.matches('[data-group-select]')) {
      applyGroup(ev.target.value);
      syncQuery('group', ev.target.value, 'all');
      return;
    }
    if (ev.target.matches('[data-stage]')) {
      applyStage(ev.target.value);
      syncQuery('stage', ev.target.value, 'full');
      live(`Stage: ${ev.target.value}`);
      return;
    }
    if (!ev.target.matches('[data-surface]')) return;
    applySurface(ev.target.value);
    syncQuery('surface', ev.target.value, 'all');
    live(`Focus specimens: ${ev.target.value}`);
  };
  const initialQ = (query.get('q') || '').slice(0, 80);
  if (initialQ && el('[data-q]')) {
    el('[data-q]').value = initialQ;
    onInput({ target: el('[data-q]') });
  }
  const pattern = query.get('pattern');
  if (pattern) {
    const card = root.querySelector(`[data-pattern-card="${CSS.escape(pattern)}"]`);
    if (card) card.querySelector('[data-stage]')?.classList.add('on');
  }

  root.addEventListener('click', onClick);
  root.addEventListener('click', onCopyClose);
  root.addEventListener('keydown', onKeydown);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  return () => {
    clearTimeout(copyTimer);
    root.removeEventListener('click', onClick);
    root.removeEventListener('click', onCopyClose);
    root.removeEventListener('keydown', onKeydown);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.innerHTML = '';
  };
}
export default mount;
