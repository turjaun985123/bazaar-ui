# BazaarUI input and field system — design spec

Seat 9, Phase 2 (designer). Status: design spec only; no product code in
this document is shipped until an applier seat copies the canonical pattern
block (section 11) verbatim into each single-file component and CI passes.

Scope: every form control in the 32 components — text, tel, search,
number-as-text, native select, textarea, checkbox, radio, switch, segmented
control — plus the field shell that wraps them, adornments, the error
summary, and the validator contract. OTP boxes, quantity stepper, variant
swatches, and rating stars reuse this shell and state language but keep
their own geometry specs; where they differ, this document says so.

## 0. Laws this spec implements (non-negotiable)

1. Zero emoji anywhere: labels, hints, errors, placeholders, adornments,
   showcase copy. Every glyph is a hand-drawn inline SVG (24x24 viewBox,
   1.8px stroke, round caps/joins, `currentColor`, `aria-hidden="true"`,
   `focusable="false"`) or a text character that is content, not
   decoration. The taka sign and the `+880` prefix are content text, set
   in spans (section 6); they are never icon-font or emoji substitutes.
2. Form text is never below 16px. Input value, placeholder, select value,
   and textarea value are 16px minimum at every viewport (iOS focus zoom
   prevention). Labels, hints, and messages may be smaller (section 2);
   the control's own text may not.
3. Punish late, reward early. No error is shown for a field the user has
   not finished with. Once an error is shown, it clears the moment the
   value becomes valid — on input, not on blur.
4. Unknown is never invalid. A field that has not been checked, is still
   being checked, or whose check could not run renders neutral: no red
   border, no error text, no `aria-invalid`.
5. Blur-check, clear-on-fix, submit-validates-all (section 9).
6. Warnings are non-blocking, visually and semantically distinct from
   errors, and never prevent submission.
7. Error codes are structured and locale-independent (section 9.4). Copy
   is resolved from codes through the strings catalog; codes never change
   when copy or language changes.
8. Form-associated custom elements: `static formAssociated = true`,
   `attachInternals()`, `setFormValue`, `setValidity` anchored to the
   internal control, form reset / disabled / restore callbacks. A field
   component inside a host `<form>` submits, resets, and validates like a
   native control. Where `ElementInternals` is unavailable, the component
   still renders and validates visually and emits its change event; it
   never throws.
9. Native `<select>` is kept. No custom listbox replaces a select for
   form data (division/district/upazila, sort, country, quantity-as-list).
   The combobox pattern exists only for search suggestions.
10. Colour is never the only signal. Every state pairs colour with shape,
    icon, border weight, or text.
11. Logical properties everywhere (`margin-inline-start`,
    `padding-inline-end`, `inset-inline-end`, `text-align: start`). No
    physical left/right in field CSS except the documented bidi-isolated
    adornment internals (section 6.5).
12. Canonical pattern replicated identically. Each component file carries
    its own copy of the field CSS (section 11); there is no runtime
    dependency between components. Drift is a CI failure, not a style
    choice.

## 1. Tokens

Only semantic `--bz-*` tokens cross into components. Each component maps
them once, in one alias block at the top of its shadow stylesheet, to
private `--_*` names with light literals and a dark override; body CSS
uses only the private names, with no fallback values. Existing token names
are kept; the field system adds the names marked (new). Contrast-critical
values are literals, never `color-mix` derivations. Soft tints may derive
via `color-mix` with a hex fallback declared first.

### 1.1 Colour tokens used by fields

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bz-surface` | `#ffffff` | `#171c1a` | control background (rest) |
| `--bz-surface-inset` (new) | `#f4f1ea` | `#10140f` | readonly fill, segmented track, switch track off |
| `--bz-surface-muted` | `#ece7db` | `#232a27` | disabled fill |
| `--bz-text` | `#1c2422` | `#eef2ef` | value text, label |
| `--bz-text-muted` | `#55615c` | `#a7b3ac` | hint, placeholder, adornment, counter |
| `--bz-border` | `#c9c2b2` | `#3a443f` | decorative hairlines only (never a control edge alone) |
| `--bz-border-strong` (new) | `#6d7a72` | `#8b9a90` | control border at rest; must hold 3:1 against both `--bz-surface` and the page background |
| `--bz-primary` | `#0b6e63` | `#2fae9c` | checked fill, switch on, segmented thumb text accent |
| `--bz-on-primary` | `#ffffff` | `#06231f` | glyph on primary fill |
| `--bz-focus-ring` (new) | `#0b6e63` | `#5fd3bf` | inner focus ring; never marigold, never a semantic family colour |
| `--bz-focus-ring-outer` (new) | `#ffffff` | `#10140f` | outer separator ring of the double focus ring |
| `--bz-danger` | `#b3261e` | `#f0837c` | invalid border, error icon |
| `--bz-danger-text` (new) | `#8f1d17` | `#f5a49e` | error message text (4.5:1 on surface) |
| `--bz-danger-soft` (new) | `#fbeae8` | `#3a1d1a` | error summary fill, invalid control tint (optional, see 5.6) |
| `--bz-warning` (new) | `#8a5a00` | `#e0a83e` | warning icon and border accent; burnt amber, distinct from marigold |
| `--bz-warning-text` (new) | `#6e4800` | `#eec27a` | warning message text |
| `--bz-warning-soft` (new) | `#faf0d7` | `#33270e` | warning panel fill |
| `--bz-success` | `#3f7a1e` | `#8fce5e` | valid check icon; paddy green, lighter than primary |
| `--bz-success-text` (new) | `#2f5c15` | `#a8dd82` | success message text |
| `--bz-success-soft` (new) | `#ecf4e2` | `#1e2e14` | success panel fill |

Rules:

- `--bz-border` alone never outlines a control; the resting control edge
  is always `--bz-border-strong` at 1.5px (section 4). `--bz-border` is
  for dividers inside panels and summary boxes.
- Placeholder text uses `--bz-text-muted` and must hold 4.5:1 on
  `--bz-surface`. It is never the label (section 2.2).
- Disabled text is exempt from contrast minimums by WCAG, but this system
  still holds disabled value text at 3:1 minimum so a disabled prefilled
  address stays readable; the disabled signal is carried by fill, cursor,
  and the absence of focus, not by fading text into illegibility.
- Dark values are reached three ways, in precedence order: host theme
  attribute, host-supplied tokens, OS `prefers-color-scheme`. The alias
  block carries the dark media query so a standalone component with no
  host tokens still renders dark correctly.

### 1.2 Size, radius, spacing, type tokens

| Token | Value | Notes |
|---|---|---|
| `--bz-control-height` | `48px` | default control height |
| `--bz-control-height-compact` (new) | `44px` | floor; dense toolbars, filter panel, table-adjacent fields. Never below 44 |
| `--bz-radius` | `10px` | control corner radius |
| `--bz-radius-small` (new) | `6px` | checkbox box, segmented thumb, chips inside fields |
| `--bz-radius-pill` (new) | `999px` | switch track, segmented track (optional variant), clear button |
| `--bz-space-field-gap` (new) | `20px` | vertical gap between stacked fields in a form |
| `--bz-space-label-gap` (new) | `6px` | label baseline block to hint or control |
| `--bz-space-message-gap` (new) | `6px` | control to first message line |
| `--bz-font` | system stack with Bangla faces appended | `"Segoe UI", Roboto, "Noto Sans", "Noto Sans Bengali", "Hind Siliguri", sans-serif` order finalised by typography seat; field CSS only consumes the token |
| `--bz-motion-fast` (new) | `120ms` | border/background transitions |
| `--bz-motion-ease` (new) | `ease-out` | |

`--bz-control-height` is clamped at the 44px floor wherever a host sets
it: `height: max(44px, var(--_control-h))`. A host may raise heights
(52px large variant for checkout primary fields); no host value may lower
a touch target below 44px.

### 1.3 Type scale inside a field

| Element | Size | Weight | Line height | Colour |
|---|---|---|---|---|
| Label | 14px | 600 | 1.35 | `--bz-text` |
| Required marker / optional tag | 14px | 600 / 400 | 1.35 | danger-text / text-muted |
| Hint | 13px | 400 | 1.45 | `--bz-text-muted` |
| Control value | 16px | 400 | 1.4 | `--bz-text` |
| Control value, emphasised (amount, phone) | 16px | 600 | 1.4 | `--bz-text`, tabular numerals |
| Placeholder | 16px | 400 | 1.4 | `--bz-text-muted` |
| Adornment text (`+880`, unit) | 16px | 500 | 1.4 | `--bz-text-muted` |
| Error / warning / success text | 13.5px, rendered 14px where the platform rounds | 500 | 1.45 | semantic text token |
| Character counter | 12.5px, rendered 13px | 400 | 1.4 | `--bz-text-muted`; warning/danger text token near/over limit |
| Choice label (checkbox/radio/switch row) | 15px | 400 (600 when it is the whole field label) | 1.45 | `--bz-text` |
| Choice description | 13px | 400 | 1.45 | `--bz-text-muted` |
| Error summary heading | 16px | 700 | 1.35 | `--bz-danger-text` |
| Error summary link | 14px | 500 | 1.5 | `--bz-danger-text`, underlined |

Bangla line-height: when resolved locale is Bangla, label, hint, message,
and choice text line-height rises to 1.6 (ascenders/descenders and
conjuncts clip at Latin leading). Control value stays 16px/1.4; the
control height absorbs it. Letter-spacing is never applied to Bangla or
Arabic-script text.

Numerals: phone, OTP, amount, postal code, and order-id values render in
Latin digits with `font-variant-numeric: tabular-nums`, regardless of the
prose numeral setting. Input in Bengali, Arabic-Indic, or fullwidth
digits is folded to ASCII on input for those fields (section 9.5); the
emitted value is always ASCII.

## 2. Field anatomy

One field is one vertical stack, in this DOM order, which is also reading
order and visual order. Nothing is visually reordered away from DOM order.

```
+--------------------------------------------------+
| Label *                        (optional tag)    |  row 1
| Hint text, one or two lines.                     |  row 2 (optional)
| +----------------------------------------------+ |
| | [adorn]  value text              [action]    | |  row 3: control
| +----------------------------------------------+ |
| [icon] Error text.                    128 / 200  |  row 4: message + counter
+--------------------------------------------------+
```

### 2.1 Spacing (exact)

- Field block: `display: block`; stacked fields separated by
  `--bz-space-field-gap` (20px) of margin on the field wrapper, owned by
  the form container (`display: grid; gap: 20px` preferred so conditional
  fields collapsing do not leave double margins).
- Label row to hint row: 2px. Label row (or hint row, when no hint) to
  control: `--bz-space-label-gap` (6px).
- Control to message row: `--bz-space-message-gap` (6px).
- Message icon to message text: 6px inline gap; icon box 16x16, aligned
  to the first text line (`align-items: flex-start`, icon
  `margin-block-start: 2px` at 14px/1.45).
- Counter sits on the message row, inline-end aligned. When there is no
  message, the counter row still exists only if a counter is configured;
  otherwise no empty row is reserved. When a message appears, the counter
  does not move vertically — message and counter share the row, message
  wraps in the remaining width, counter never wraps.
- Error appearance shifts content below by the message height. This is
  accepted (layout stability loses to punish-late: reserving error space
  for every field makes clean forms look broken). Exception: OTP and
  coupon fields inside fixed-height panels reserve one message line
  (`min-height: calc(14px * 1.45 + 6px)` on the message row) because
  their panels must not jump during verification.
- Horizontal: field is full width of its column. Two-column form rows
  (first/last name, division/district) use a 12px column gap, collapse to
  one column under a 480px container width, and each field keeps its own
  full anatomy. A label never sits beside its control in checkout/address
  forms; side labels are permitted only in dense settings surfaces, where
  the label column is 200px, top-aligned to the control, and collapses
  below 640px container width.

### 2.2 Label

- Always visible, always above the control, always a real `<label>`
  associated by `for`/`id` inside the same shadow root. Placeholder-only
  labelling is banned. Floating labels are banned (they shrink below
  readable size, break autofill legibility, and fail with Bangla
  ascenders).
- Sentence case. Label names the thing, not the instruction: "Mobile
  number", not "Enter your mobile number". Instructions go in the hint.
- The label is part of the accessible name via native association. Where a
  host supplies an external label for a form-associated host element, the
  internal and external names come from one string source (same catalog
  key), so they cannot diverge.
- Clicking/tapping the label focuses the control (native behaviour; do not
  preventDefault). Label tap target merges with the control's 44px floor
  visually but is not counted toward it.
- Group labels (radio group, checkbox group, segmented, address-type
  chips) are `<fieldset>` + `<legend>` styled identically to a label, or
  `role="group"` with `aria-labelledby` pointing at a heading-styled
  element inside the same root when fieldset styling is impractical.
  Legend text follows the same type row as label.

### 2.3 Required and optional markers

- Required: an asterisk glyph in `--bz-danger-text`, 14px/600, placed
  after the label text with a 4px inline gap, `aria-hidden="true"`. The
  requirement itself is conveyed natively (`required` attribute /
  `aria-required="true"` on the control) and, on first use in a form, by
  one line of form-level copy above the first field: "Fields marked *
  are required." The asterisk is never the only signal and is never read
  aloud as part of the name.
- Optional: the word "(optional)" in `--bz-text-muted`, 400 weight, after
  the label. Optional fields are marked; required fields in a mostly-
  required form keep the asterisk as well — both markers always render so
  the user never has to infer from absence. A form with exactly one
  optional field among required ones still marks both ways.
- Optional never blocks and never nags: no error, warning, or summary
  entry is ever generated for an empty optional field, and leaving one
  empty produces no success check either (section 5.7).
- Choice groups: required marker on the legend; `aria-required` on the
  group where the pattern supports it, plus native `required` on one
  radio of the group so form submission semantics hold.

### 2.4 Hint

- One hint per field maximum, placed between label and control (above the
  control, so it is read before entry and never mistaken for an error).
  Hint below the control is banned; that row belongs to messages.
- Hint carries format and purpose: "11 digits, starting with 01. We call
  this number for delivery." Maximum two lines at 360px width; longer
  guidance becomes a disclosure or a separate text block, not a hint.
- Hint is wired with `aria-describedby` always (present or not, the id
  list is stable). Error text joins the describedby list only while an
  error exists (section 8.3).

### 2.5 Counter

- Shown only where a real limit exists (review text, address detail,
  gift message, seller note). Format: `128 / 200`, Latin digits, tabular.
- Counter counts grapheme clusters, not UTF-16 code units (Bangla
  conjuncts and combining marks count as the user perceives them). The
  limit is enforced on the same count.
- States: muted until 90% of limit, then `--bz-warning-text` with weight
  600; at limit, `--bz-danger-text` weight 600 and further typing is
  prevented only if the limit is hard (truncation on paste with a warning
  message, never silent mid-word loss without notice). Soft limits allow
  overage, counter shows `214 / 200`, submit produces a field error with
  code `too_long`.
- Counter is `aria-hidden="true"` for routine counts; a polite live
  announcement fires at 90% and at limit only ("20 characters left",
  "Character limit reached"), from the component's single polite region.

## 3. Control shell (shared geometry)

Every boxed control (text-like, select, textarea) shares:

- Height: `--bz-control-height` (48px default, 44px compact floor).
  Textarea minimum height 96px (three 16px lines plus padding), grows to
  content up to 240px, then scrolls internally.
- Radius: `--bz-radius` (10px) all corners. Search field in a header may
  use pill radius as a documented variant; form search fields use 10px.
- Border: 1.5px solid `--bz-border-strong` at rest.
- Background: `--bz-surface`.
- Inline padding: 14px. With a leading adornment, value padding-inline-
  start is adornment width + 8px gap (section 6); with a trailing action
  button, padding-inline-end reserves the 44px action target.
- Block padding: 0 for single-line (height + line-height centres text);
  textarea 12px block padding.
- `box-sizing: border-box` on every element in the shadow tree.
- Transition: `border-color`, `background-color`, `box-shadow` at
  `--bz-motion-fast`; transform/opacity only for moving parts (switch
  thumb, clear button fade). `transition: all` is banned. Under
  `prefers-reduced-motion`, durations collapse to 0ms and end states are
  identical.

## 4. States (all controls)

State is the cross of interaction (pristine / dirty / touched /
submit-attempted) and validity (unchecked / validating / valid / invalid /
unknown / warning). Rendering rules:

### 4.1 Rest / pristine / unchecked / unknown

Border `--bz-border-strong` 1.5px, background `--bz-surface`, no icon, no
message. Unknown and unchecked are indistinguishable from rest — by
design (law 4).

### 4.2 Hover (fine pointers only)

Border darkens one step: `border-color` mixes toward `--bz-text` (literal
hover token value in alias block, not runtime mix, for contrast-critical
pairs). No background change, no shadow. Hover never applies on touch;
guard with `@media (hover: hover) and (pointer: fine)`.

### 4.3 Focus

Double ring, identical on every control type:

- Border becomes `--bz-focus-ring` at 1.5px.
- `box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus-ring)`
  — a 2px surface-coloured separator, then a 2px ring. The geometry
  itself is the signal; it reads on surface, muted, primary fill, sale
  fill, and photographic backgrounds in both themes.
- Focus style applies on `:focus-visible` for choice controls and
  buttons; for text-entry controls it applies on any `:focus` (the user
  is typing there; the ring is orientation, not decoration).
- Focus is never shadow-only in forced-colors mode (section 7.3), and
  never removed without replacement. `outline: none` appears only paired
  with the double ring above.
- When an invalid field gains focus, border and ring take the danger
  family (`--bz-danger` border, ring `--bz-danger` with the same outer
  separator) so focus does not erase the invalid signal. The error text
  remains. On correction the ring returns to focus colour immediately
  (clear-on-fix includes the ring).

### 4.4 Disabled

- Background `--bz-surface-muted`, border `--bz-border` (decorative
  weight is correct here; the control is inert), value text
  `--bz-text-muted`, cursor `not-allowed` on desktop, adornments muted.
- Native `disabled` attribute, never `aria-disabled` alone, for form
  controls — disabled values do not submit, and that semantics must be
  real. Exception: a disabled option inside a choice group that must stay
  focusable to explain itself (section 5.5) uses `aria-disabled` with a
  reason line.
- A disabled field that the user might expect to use carries a hint or
  reason text ("Select a district first"). Silent dead fields are banned.
- Disabled fields are skipped by validation and never appear in the error
  summary.

### 4.5 Readonly

- Background `--bz-surface-inset`, border `--bz-border-strong` dashed?
  No: border stays solid `--bz-border-strong` at 1px (thinner reads as
  "not an entry surface" without looking broken), value text full
  `--bz-text`, cursor `default`, text selectable and copyable.
- Native `readonly` where the element supports it. Readonly values
  submit; disabled values do not. Saved-address display uses readonly
  fields or plain text rows, never disabled inputs pretending to be
  display.
- Readonly fields validate as valid-or-unknown only; a readonly field
  never shows an error (the user cannot fix it). If a stored value is now
  invalid (stale address), that is a section-level warning with an Edit
  action, not a field error.

### 4.6 Invalid

- Border `--bz-danger` at 2px (weight change is the non-colour cue;
  padding compensates by 0.5px so text does not shift: use
  `box-shadow: inset 0 0 0 0.5px var(--_danger)` over the 1.5px border
  instead of changing border width, avoiding layout shift entirely).
- Error icon + error text in the message row (section 8.2). No tint fill
  by default; `--bz-danger-soft` fill inside the control is reserved for
  the error-summary-target flash (section 8.1) so a form with several
  errors does not turn into red blocks.
- `aria-invalid="true"` present only while invalid; removed (not set to
  `"false"`) when valid or unknown.
- Invalid styling appears only after blur-check or submit (section 9),
  never during first entry.

### 4.7 Valid (reward early)

- Success check icon (SVG, `--bz-success`) at the trailing edge inside
  the control, 18px, appears when a touched field becomes valid —
  including mid-typing correction of a shown error. Border returns to
  rest weight/colour; it does not turn green (a wall of green borders
  reads as decoration and fails colour-vision separation against primary
  teal). The check is the reward.
- No success message text for routine validity. Success text exists only
  where the result is informative beyond "fine": coupon applied, account
  name matched, address serviceable. Those render icon + text in the
  message row with `--bz-success-text`.
- The check is `aria-hidden`; validity is conveyed by the absence of
  error plus, where a message existed, its removal. A polite announcement
  fires only when an error clears after submit-attempt ("Mobile number
  fixed") — not for every keystroke correction.
- Pristine prefilled valid values show no check until touched; a form
  that opens covered in checks claims verification it did not perform.

### 4.8 Warning

- Border stays rest colour/weight. Warning icon (triangle outline with
  exclamation bar, SVG) + warning text in message row,
  `--bz-warning-text`. Optional left accent: none on the control; the
  icon shape distinguishes warning from error (circle-exclamation for
  error, triangle-exclamation for warning, circle-check for success —
  shape first, colour second).
- `aria-invalid` is never set for a warning. Warning joins describedby.
  Submission proceeds; warnings do not appear in the error summary. If a
  submit succeeds with warnings, they remain visible on the confirmation
  or next step where relevant (for example, "No house number — rider may
  call you").

### 4.9 Validating (async check in flight)

- Spinner (SVG arc, rotating via transform; static arc under reduced
  motion) replaces the trailing check position, 18px, `--bz-text-muted`.
  Border and message unchanged; a previous error stays until the new
  result lands (no flicker to neutral). `aria-busy="true"` on the control
  while checking.
- Stale responses are ignored by sequence token: only the latest issued
  check may change state. A check that times out or errors lands in
  unknown (neutral), with a warning only if the user must act
  ("Could not check this number. You can continue; we will confirm by
  SMS.").

## 5. Control types

### 5.1 Text-like inputs (text, tel, search, number-as-text, email, password)

- One shell (section 3). `type` is chosen for semantics and keyboard,
  never for validation theatre:
  - `type="text"` default; `inputmode` shapes the keyboard (section 10).
  - `type="tel"` for phone fields only.
  - `type="search"` for search fields; native clear affordance is
    suppressed (`::-webkit-search-cancel-button { display: none }`) and
    replaced by the custom clear button (section 6.3) so behaviour and
    naming are consistent. Escape clears when the field has a value and
    does not blur.
  - Number entry (price filter, quantity-as-text, postal code, amount)
    uses `type="text"` with `inputmode="decimal"` or `"numeric"` —
    never `type="number"`: no spinner arrows, no scroll-wheel mutation,
    no exponent syntax, no locale decimal surprises. Parsing and range
    checks are validator rules (section 9.6), with per-rule messages.
  - `type="email"` only where an email is genuinely collected (never in
    checkout/address per Phase 1 privacy rules).
  - Password fields (account surfaces only) get a show/hide toggle button
    (eye / eye-off SVG, 44px target, `aria-pressed`, label "Show
    password" / "Hide password"), `autocomplete` per section 10, and no
    paste blocking, ever.
- Autocorrect/autocapitalize: off for codes, phone, email, coupon,
  username; `autocapitalize="words"` for person names; sentences for
  address detail and review text. `spellcheck="false"` on codes/ids.
- Enter key: in a single-field form (coupon, search, lookup) Enter
  submits/applies. In multi-field forms Enter follows native form
  submission; components never trap Enter to blur.

### 5.2 Textarea

- Shell per section 3; `resize: vertical` on desktop, `resize: none`
  where auto-grow is implemented (auto-grow wins; both together fight).
  Auto-grow via `field-sizing: content` where supported, JS height sync
  as fallback, capped 96–240px.
- Counter per section 2.5 when limited. Hint above, message below, same
  anatomy. Address detail, review, gift message, seller note, return
  reason detail.

### 5.3 Native select

- Real `<select>`, shell per section 3, `appearance: none` (plus
  `-webkit-appearance: none`), value text 16px, inline-end padding 40px
  reserving the chevron zone.
- Chevron: inline SVG background or absolutely positioned SVG element,
  20x20, stroke 1.8, `currentColor` in `--bz-text-muted`, positioned
  `inset-inline-end: 12px`, vertically centred, `pointer-events: none`.
  The chevron is a down-pointing open angle (path `M6 9l6 6 6-6` in a
  24 viewBox). It does not rotate on open (native popup state is not
  reliably observable; a chevron that lies is worse than a still one).
  In RTL the chevron stays a down chevron (no flip; it is not
  directional).
- `color-scheme: light` on the control in light theme, `color-scheme:
  dark` in dark theme, set on `:host` and inherited, so the native popup
  list, scrollbars, and option rendering match the theme. This is
  mandatory: a dark form with a white native dropdown is a defect.
  Forced-colors mode leaves `color-scheme` to the system.
- Placeholder option: first option, `value=""`, text is an instruction
  ("Select district"), styled muted via `:invalid` / a placeholder class
  while unselected, `disabled` only when the field is required and
  re-selecting empty must be impossible after choice; for optional
  selects the empty option stays selectable ("No preference"). The
  placeholder option is never a valid submitted value for a required
  field; validator code `required`.
- Option text: name only, plus disambiguation where names repeat
  (upazila with district path). No prices, counts, or availability are
  smuggled into option text unless the select is the price-bearing
  control (delivery slot), where the full label is the accessible name.
- Disabled options remain visible with the reason in the option text
  ("Sylhet — delivery paused") where the platform renders it; a wholly
  disabled select follows section 4.4 with a reason hint.
- Cascade (division to district to upazila): changing an upstream select
  resets downstream selects to placeholder, disables them until their
  parent is chosen, and announces the reset politely ("District cleared,
  choose again"). Focus never moves on cascade.
- Long lists (64 districts) rely on native type-ahead; search-first
  entry is a separate combobox component, not a select replacement.

### 5.4 Checkbox

- Native `<input type="checkbox">` is the control; drawing is custom,
  semantics are native. The input is visually hidden but focusable and
  operable (opacity 0, absolute, same size/position as the drawn box —
  never `display: none`, which kills focus and form semantics).
- Drawn box: 22x22px, radius `--bz-radius-small` (6px), border 1.5px
  `--bz-border-strong`, background `--bz-surface`. Row hit area minimum
  44px tall, full row width tappable via the wrapping `<label>`.
- Checked: fill `--bz-primary`, border `--bz-primary`, check glyph SVG
  (path `M5 12.5l4.5 4.5L19 7.5`, stroke 2.4, round caps) in
  `--bz-on-primary`, drawn at 16px inside the box. The check scales from
  0.6 to 1 with opacity over `--bz-motion-fast`; reduced motion: instant.
- Indeterminate (select-all parents only): fill `--bz-primary`, dash
  glyph (horizontal bar SVG), native `indeterminate` property set in JS,
  `aria-checked="mixed"` comes from the native element. Indeterminate is
  never a submitted value state.
- Focus: double ring around the drawn box (section 4.3 geometry, radius
  following the box). Hover: border toward text colour; checked hover
  deepens fill one step.
- Disabled: box fill `--bz-surface-muted`, border `--bz-border`, check in
  `--bz-text-muted` if checked; label text muted; native `disabled`.
- Invalid (required consent unchecked at submit): box border danger with
  inset shadow per 4.6, error text under the row, `aria-invalid` on the
  input. Consent checkboxes are never pre-checked, never bundled, and
  their label text is the full consent sentence with links kept operable
  outside the label's toggle behaviour where the platform allows;
  tapping a link inside a consent label must not toggle the box.
- Layout: box aligned to first line of label text
  (`align-items: flex-start`, box `margin-block-start: 1px` at 15px/1.45),
  10px gap box-to-text. Description text aligns with label text, not
  under the box.

### 5.5 Radio

- Native `<input type="radio">`, same visually-hidden technique.
- Drawn circle: 22x22px, border 1.5px `--bz-border-strong`, background
  `--bz-surface`. Checked: border `--bz-primary` at 2px (inset shadow
  technique), inner dot 10px filled `--bz-primary`, centred. Dot scales
  in per checkbox timing.
- Group: `<fieldset>`/`<legend>` (section 2.2), options stacked with 4px
  gap between 44px-minimum rows, or card variant below. Arrow keys move
  within the group natively; one tab stop per group natively. Do not
  reimplement roving tabindex over native radios.
- Card variant (payment method, delivery option, address type where the
  choice carries price/description): the whole card is the label; card
  border 1.5px `--bz-border-strong`, radius `--bz-radius`, padding 14px;
  selected card border `--bz-primary` 2px equivalent plus
  `--bz-primary-soft`-equivalent tint fill (literal token) plus the
  filled radio dot — three cues. Selected state is never tint alone.
- Disabled option: visible, muted, reason line under its label
  ("Cash on delivery unavailable for this item"). Where the reason must
  be discoverable by keyboard, the option stays focusable with
  `aria-disabled="true"` and selection is refused with the reason
  announced; otherwise native `disabled`. The choice is per component and
  documented in its spec; payment picker uses focusable-disabled.
- Invalid group (nothing selected at submit): error text under the
  group, legend gains no red colour (text stays `--bz-text`; the error
  row carries the signal), `aria-invalid` on the group container /
  first radio per platform behaviour, summary link targets the first
  radio.

### 5.6 Switch

- A switch is for an immediate-effect setting (notifications, dark mode,
  save address default), never for a form value submitted later — that
  is a checkbox. If flipping it needs a Save button, it is not a switch.
- Implementation: native `<input type="checkbox" role="switch">` with
  the visually-hidden technique; `aria-checked` follows checked natively
  in supporting browsers and is mirrored in JS where needed.
- Geometry: track 48x28px, radius pill; thumb 22px circle,
  `--bz-surface` fill, 1px border `--bz-border-strong`, shadow small.
  Off: track `--bz-surface-inset` with 1.5px `--bz-border-strong`
  border, thumb at inline-start with 2px inset. On: track
  `--bz-primary`, border `--bz-primary`, thumb translated 20px toward
  inline-end (logical direction: translation sign flips in RTL via the
  direction token), thumb glyph optional check SVG in primary at 12px —
  included, because position alone is a weak cue at small sizes.
- Row: label + optional description at inline-start, switch at
  inline-end, row minimum 48px, whole row tappable. State word ("On" /
  "Off") is not printed beside every switch; where the setting's effect
  is ambiguous, the description states the on-effect ("On: rider can
  call this number").
- Focus: double ring around the track. Disabled: track muted, thumb
  muted, native disabled. Switches never show invalid state; a setting
  that cannot be enabled explains itself with a warning row and reverts.

### 5.7 Segmented control

- For 2–4 mutually exclusive, short-label options where all options
  should be visible (World / Bangladesh mode, language, sort direction,
  address type Home/Office where space allows). More than 4 options or
  long labels: radio group or select.
- Implementation: native radios in a group (form data) or buttons with
  `aria-pressed` (immediate view switch, not submitted). The two are
  never mixed in one control. Keyboard: arrows move and select for the
  radio form (native); Tab reaches the group once.
- Geometry: track background `--bz-surface-inset`, radius pill or
  `--bz-radius` (one choice library-wide: `--bz-radius` 10px, thumb
  radius 8px), padding 4px, height 48px (44 compact). Segments equal
  width (`flex: 1`), label 14px/600, minimum segment width 72px; below
  that the control wraps to radio cards instead of shrinking text.
- Selected thumb: `--bz-surface` fill, 1px `--bz-border-strong` border,
  small shadow, text `--bz-text`; unselected text `--bz-text-muted`.
  Selected is fill + border + weight (600 vs 500) — never colour alone.
  Thumb slides via transform over 160ms; reduced motion: instant swap.
- Focus ring on the focused segment (double ring, inset by track
  padding so it is not clipped). Disabled segment: muted text, reason
  via title-free description text under the control where needed;
  whole-control disabled follows 4.4.
- Segmented controls never carry error state individually; a required
  segmented choice with no default validates as a radio group (5.5).
  Most segmented controls have a default and cannot be invalid.

## 6. Adornments

Adornments live inside the control shell. They are text or SVG, never
emoji, never images. Non-interactive adornments are `aria-hidden="true"`
when the label/hint already conveys them, and the value's accessible
description carries the unit where it matters.

### 6.1 Currency (taka) prefix

- `<span class="bz-adorn bz-adorn--prefix" aria-hidden="true">৳</span>`
  containing the taka sign as text, 16px/500, `--bz-text-muted`, in its
  own span so
  font fallback for the glyph never disturbs the digits. Accessible name
  spells the currency: label or describedby says "Amount in taka".
- Used on amount entry (price filter min/max, wallet top-up, seller price
  entry). Never inside a readonly price display — that is price-tag's
  job. The sign is not typed by the user and not part of the value;
  pasting an amount containing the sign strips it during normalisation
  (section 9.6).

### 6.2 Phone prefix `+880`

- Fixed prefix adornment for BD mobile fields: text `+880`, 16px/500,
  muted, followed by a 1px divider (`--bz-border`, 20px tall) and 10px
  gap before the value. The user types the national part (`01XXXXXXXXX`
  or `1XXXXXXXXX`); trunk absorption and normalisation are validator
  rules (9.5). The prefix is not editable, not selectable
  (`user-select: none`), and not part of the typed value; the emitted
  canonical value is E.164 `+8801XXXXXXXXX`.
- Hint states the expectation: "11 digits starting with 01." Error
  messages reference the national form the user sees, never raw E.164.
- International variant (account recovery only): country select replaces
  the fixed prefix; country names as text, no flag glyphs (flags are
  emoji-adjacent and politically loaded for shared dialling codes);
  dialling code shown in the select label. Delivery phone is always BD
  mobile with the fixed prefix.

### 6.3 Search and clear icons

- Search icon: magnifier SVG (circle + handle, 1.8 stroke), 20px,
  `--bz-text-muted`, leading adornment, `aria-hidden`. The input's label
  (visible or visually hidden in header search) carries the name; the
  icon never does.
- Clear button: appears when the field has a value (search, coupon,
  filter text). 44x44px target at inline-end inside the shell, X SVG
  16px stroke 2, `--bz-text-muted`, hover text colour, focus double ring
  inset. Accessible name "Clear search" / "Clear coupon code" (names the
  field). Activating clears, keeps focus in the input, and announces
  politely where results change ("Search cleared"). It is a real
  `<button type="button">`, in tab order after the input.
- Trailing status slot (check / spinner / warning icon, 18px) and clear
  button never coexist: while a value is being checked, spinner replaces
  clear; on valid, check shows and clear returns on hover/focus-within
  for search fields, or check yields to clear for coupon fields where
  re-entry is common. Per-component choice, documented, consistent
  within a component.

### 6.4 Unit suffix

- Suffix text (`kg`, `cm`, `pcs`, `%` as text) at inline-end, 16px/500
  muted, divider optional (present when the unit could be mistaken for
  typed content, e.g. `%`; absent for short alphabetic units). Value is
  numeric-only; typing the unit letters is stripped on normalise with no
  error. Accessible description includes the unit word ("Weight in
  kilograms").

### 6.5 Bidi rules for adornments and values

- Phone, amount, OTP, postal code, order id values: `dir="ltr"` on the
  control, `unicode-bidi: isolate` on adornment spans, so `+880` and the
  taka sign never reorder against surrounding Bangla/RTL text. The field
  label and hint follow page direction; the value row for these fields
  stays LTR by design (matching OTP group law).
- Name/address free text: `dir="auto"` so Bangla and Latin names both
  align naturally; `text-align: start`.
- Adornment position uses logical properties; in RTL a prefix adornment
  moves to the visual right for free-text fields, but for LTR-locked
  value fields (phone, amount) the whole control is `dir="ltr"`, so
  prefix stays left — correct for the number's reading order.
- Mixed-direction user content inside messages (a name inside an error
  sentence) is wrapped in `<bdi>` or `unicode-bidi: isolate` spans in
  templates; message templates are whole strings with named placeholders,
  never concatenated fragments.

## 7. Themes: light, dark, forced-colors

### 7.1 Light and dark

All state colours come from the alias block (section 1.1); no component
hardcodes a state colour in body CSS. Dark-mode specifics: control
background is the raised tier against the page (elevation by lightness),
border-strong lightens to hold 3:1, danger/warning/success text tokens
lighten to hold 4.5:1, soft tints darken, focus ring lightens, outer
separator ring darkens to the page tier. Semantic separation in dark
holds the Phase 1 law: pairwise lightness separation at least 10 where
states co-occur; dark primary stays bluer and darker than dark success;
dark warning is its own token, never marigold.

### 7.2 `color-scheme`

`:host { color-scheme: light; }` with dark override in the same media
query / theme attribute block as the alias values. This drives native
select popups, scrollbars, calendar/time pickers if ever used, and
autofill rendering. Autofill background override hacks
(`-webkit-box-shadow` inset repaint) are permitted only to restore
`--bz-surface` and must not remove the invalid/focus border signals.

### 7.3 Forced-colors (Windows High Contrast)

Every component carries a forced-colors block. `forced-color-adjust:
none` is banned on field elements (swatch discs and product art are the
only library-wide exceptions, and they are not fields).

- Control: background `Field`, text `FieldText`, border 1.5px solid
  `FieldText`. Placeholder: `GrayText`.
- Focus: `outline: 2px solid Highlight; outline-offset: 2px` in addition
  to (not instead of, where both render) the double ring; shadow is
  stripped by the platform, so outline is the guarantee.
- Invalid: border `MarkText` is not reliable across themes; use border
  2px solid `FieldText` plus the error icon/text (already present) —
  weight + text carry it. Where the platform exposes it, `LinkText` is
  not used for errors (it implies a link).
- Checkbox/radio drawn shapes: border `FieldText`, checked fill
  `Highlight`, check/dot `HighlightText`. Switch on: track `Highlight`,
  thumb `HighlightText` with `Highlight` border. Segmented selected:
  background `Highlight`, text `HighlightText`, plus border.
- Disabled: text and border `GrayText`. Readonly: border `GrayText`,
  text `FieldText`.
- Icons inherit `currentColor`, which the platform maps to system
  colours; no icon sets its own fill colour in forced-colors.
- Error summary: border 2px solid `FieldText`, background `Canvas`,
  links `LinkText` underlined.

## 8. Error summary and message system

### 8.1 Error summary (bz-error-summary)

GOV.UK pattern, adapted:

- Appears at the top of the form (above the first field, below the form
  heading) when a submit attempt leaves one or more field errors. Never
  appears for warnings alone. Never a toast.
- Box: `--bz-danger-soft` fill, 1.5px `--bz-danger` border, radius
  `--bz-radius`, padding 16px. Heading 16px/700 `--bz-danger-text`:
  "There is a problem" (catalog string; Bangla equivalent reviewed, not
  machine-guessed). Where count helps: "There are 3 problems" via plural
  rules.
- List: one link per error, wording identical to the field error text
  (same catalog resolution, same placeholders), 14px/500,
  `--bz-danger-text`, underlined, 44px row height on touch. Link target
  moves focus to the field control (not just scroll): click handler
  focuses the internal control across the shadow boundary via the
  component's focus method; href fragment alone cannot cross roots and
  is not relied on.
- Focus moves to the summary container (`tabindex="-1"`) on appearance,
  and the document title gains the prefix "Error: " until all errors
  clear. One announcement: focus landing plus heading is the
  announcement; field errors are describedby text, never per-field
  assertive alerts.
- Live repair: as fields are fixed, their entries leave the list
  immediately. When the last error clears, the summary removes itself,
  the title prefix drops, and focus is not moved (the user is mid-form).
  A polite announcement confirms: "All problems fixed. You can
  continue."
- Single-field forms (coupon, lookup) skip the summary; the field error
  plus focus retention is sufficient. Two or more fields: summary
  required on submit errors.
- Section errors (payment declined, address not serviceable) use the
  alert pattern at section level, not the summary list; the summary
  lists field errors only, with one line linking to a section error when
  both exist.

### 8.2 Message rows (field level)

- Error: circle-exclamation SVG 16px `--bz-danger` + text
  `--bz-danger-text` 14px/500. Warning: triangle-exclamation
  `--bz-warning` + `--bz-warning-text`. Success: circle-check
  `--bz-success` + `--bz-success-text`. Icon shape differs per kind;
  colour is redundant encoding.
- Copy formula: what is wrong + how to fix it, specific to the rule that
  failed. "Enter an 11-digit mobile number starting with 01", never
  "Invalid input". Messages name the field where ambiguity is possible
  in the summary context; at field level the label above already names
  it, but identical wording law (8.1) means field text is written to
  stand alone in the list: "Mobile number must be 11 digits starting
  with 01."
- One message per field at a time: the highest-priority failed rule
  (section 9.3 ordering). Fixing it may reveal the next; that is
  preferable to a stack of simultaneous complaints.
- Warning and error never co-render; error wins, warning returns after
  the error clears if still applicable.
- All typed input is preserved through every error state. Validation
  never clears, truncates (except documented hard-limit paste), or
  reformats a value out from under the user while they are editing it.

### 8.3 Screen-reader wiring

- IDs are intra-root only; `aria-describedby` lists hint id always, plus
  message id only while a message exists. `aria-invalid` present only
  while invalid. `aria-required` mirrors native required.
- Host element carries no tabindex/role/aria-label by default;
  form-associated hosts expose state through internals
  (`internals.ariaInvalid` etc. where supported) mirroring the internal
  control, from the same state source.
- Delegates-focus only for single-primary-control components (search
  bar, coupon box, sort select); multi-field composites (address form)
  manage internal focus landing explicitly.
- Live regions: one polite region per component maximum, rendered once,
  mutated in place, never inside a re-rendered subtree; clear-then-set
  for repeats. Assertive is reserved for blocking submit failure where
  focus does not move (single-field forms) — otherwise focus-to-summary
  is the announcement.
- Accessible names preserve label-in-name (voice control): visible label
  text is the start of the accessible name; adornments do not inject
  extra name text ahead of it.

## 9. Validation behaviour and validator rules

### 9.1 Timing (punish late, reward early)

- Typing in a pristine field: no validation, no messages, no border
  change. Format-as-you-type is limited to caret-safe grouping (phone
  4-6 grouping, amount lakh grouping on blur only) and digit folding;
  it never deletes characters the user typed.
- Blur (touched): validate. If invalid, show error. If valid, show check
  (5.7 reward) where the field type carries one.
- After an error is shown: revalidate on every input event. The moment
  the value passes, error clears, check appears, summary entry leaves.
  If the value becomes differently invalid, the message updates to the
  new rule without flicker or re-announcement per keystroke.
- After a warning is shown: revalidate on input; warning clears the
  moment its condition resolves.
- Submit: validate all fields (including untouched). On any error:
  summary appears and takes focus (8.1), all field errors render, title
  prefix applies. On warnings only: submit proceeds.
- Async checks (account-name match, coupon validity, serviceability):
  issued on blur or explicit apply, debounced 600ms if issued on input
  after first touch; sequence-token stale rejection; timeout lands in
  unknown (4.9).
- Reset: returns every field to pristine/unchecked, clears messages,
  checks, summary, and title prefix; values return to initial (native
  form reset semantics via formResetCallback).

### 9.2 State model

Interaction: `pristine -> dirty -> touched`, plus form-level
`submitAttempted`. Validity: `unchecked | validating | valid | invalid |
unknown | warning`. Rendering derives only from this cross (section 4).
Unknown renders as rest. Validating preserves the previous rendered
validity until resolution. Warning is a validity outcome, not an error
subtype.

### 9.3 Rule priority (first failure wins the message row)

1. `required` (empty required field at blur-after-touch or submit;
   empty at first blur of an untouched-then-tabbed-through field shows
   only after submit attempt — tabbing through a form must not paint it
   red; blur-check applies to fields the user entered content into or
   interacted with, and required-empty is a submit-time check unless the
   field was dirtied and emptied).
2. Format rules in field-specific order (length before prefix before
   checksum, etc.).
3. Range / limit rules.
4. Cross-field rules (confirm matches, end after start) — attached to
   the later field, revalidated when either side changes after first
   error.
5. Async/server rules.
Warnings evaluate only when no error rule fails.

### 9.4 Structured error codes

Every failure is `{ code, params }`, locale-independent, emitted in
events and resolvable to copy via the strings catalog with named
placeholders. Core codes (field components extend, never redefine):

`required`, `too_short {min}`, `too_long {max}`, `pattern_mismatch`,
`invalid_phone`, `phone_wrong_length {expected}`, `phone_bad_prefix`,
`phone_landline`, `phone_ip_number`, `invalid_email`, `not_a_number`,
`below_min {min}`, `above_max {max}`, `not_selected`,
`selection_required`, `mismatch` (confirm fields), `coupon_not_found`,
`coupon_expired`, `coupon_min_spend {min}`, `otp_incomplete`,
`otp_wrong`, `otp_expired`, `otp_superseded`, `otp_locked`,
`address_incomplete {missing}`, `postal_format`, `unknown_check_failed`
(warning-grade). Warning codes: `warn_no_house_number`,
`warn_landmark_only`, `warn_alternate_same`, `warn_near_limit`,
`warn_unverified_number`.

Codes are stable API: renaming a code is a breaking change. Copy changes
freely; codes do not. Events carry codes, never rendered copy, and never
the typed sensitive value (phone/address/OTP values travel only in their
designated submit events per Phase 1 never-log rules).

### 9.5 Phone rules (summary; bz-phone-field owns the full spec)

- Fold Bengali (০-৯), Arabic-Indic, and fullwidth digits to ASCII on
  input. Strip spaces, hyphens, parentheses during normalisation; paste
  extraction is bounded (a pasted sentence containing a number offers a
  choice state, never silent substring surgery).
- Accept national `01[3-9]XXXXXXXX` (11 digits), trunkless
  `1[3-9]XXXXXXXX` (10 digits, trunk absorbed), and `+880` / `880`
  prefixed forms — the current address-form inversion on the `+880` form
  is a correctness bug fixed first, with regression vectors. Canonical
  emitted value: `+8801[3-9]XXXXXXXX`.
- Distinct messages per rule: wrong length, bad prefix (not 01 / third
  digit outside 3-9), landline detected (kind-specific refusal plus
  alternate-number offer), 096 IP-phone trap (refused for delivery/OTP
  purposes with explanation). Operator is never inferred or displayed
  from prefix.
- Display grouping 4-6 on the trunkless form, tail-stable while typing
  (`1712 345678`; with the trunk 0 shown it reads `01712 345678`, 5-6 —
  either way the last 6 digits are one stable group and grouping never
  shifts digits already typed). Caret-safe: formatting never moves the
  caret across a digit boundary the user is editing.
- Purpose-aware: delivery (BD mobile only), account (mobile, OTP-bound),
  payout (never labelled "phone"; account-number framing, autocomplete
  off), contact (landline acceptable where stated). Alternate number is
  progressive disclosure with relationship vocabulary, never used for
  OTP or payout, and `warn_alternate_same` fires if it equals the
  primary.

### 9.6 Amount and number rules

- Parse after stripping taka sign, commas, and spaces; accept Bengali
  digits folded. Lakh grouping on display (`1,00,000`), never en-BD or
  western grouping for BDT amounts; grouping applied on blur, raw digits
  while editing.
- Decimal places: price entry allows 2; filter bounds are whole taka.
  `not_a_number` for unparseable, `below_min` / `above_max` with the
  bound in the message, cross-field `min_above_max` attached to the max
  field in price filters. Negative amounts rejected by rule, not by
  keyboard prevention (paste and hardware keyboards bypass keyboards).

### 9.7 Address rules (summary; address-form owns the full spec)

- Cascade division/district/upazila with downstream reset announced
  (5.3); dataset embeds 8 divisions + 64 districts bilingual with stable
  IDs; upazila/thana/union/area host-supplied. Names are never identity;
  unresolvable prefill renders re-select state, not a guessed value.
- Postal code optional, format-only (4 digits), soft cross-check warning
  on mismatch, never blocking. Missing house/road is
  `warn_no_house_number` where a landmark suffices; completeness is by
  locality branch (city-area / rural union / pourashava). Delivery
  serviceability is a separate host-resolved state, never conflated with
  address validity.

### 9.8 OTP fields (boundary)

OTP boxes reuse message row, codes (`otp_*`), and timing law; box
geometry, one-tab-stop behaviour, WebOTP, resend ladder, and
never-log rules belong to the verification spec. OTP group stays LTR.
An incomplete code at submit is `otp_incomplete` on the group, not six
field errors.

## 10. Autocomplete and inputmode table

`autocomplete` is correct per field purpose and off where sensitive.
Wrong autocomplete is a defect equal to a wrong label. `inputmode` shapes
the keyboard; it never validates.

| Field purpose | type | inputmode | autocomplete | Other attributes |
|---|---|---|---|---|
| Full name | text | text | `name` | autocapitalize words |
| First / last name | text | text | `given-name` / `family-name` | autocapitalize words |
| Delivery mobile | tel | tel | `tel-national` | digit folding, `+880` adornment |
| Account mobile (login) | tel | tel | `username` where it is the credential, else `tel-national` | OTP follows |
| Alternate mobile | tel | tel | `off` | never OTP/payout |
| Payout account number | text | numeric | `off` | never labelled phone |
| Email (account only) | email | email | `email` | autocapitalize off, spellcheck off |
| Password (current) | password | text | `current-password` | show/hide toggle |
| Password (new) | password | text | `new-password` | show/hide toggle |
| OTP code | text | numeric | `one-time-code` | pattern digits, never logged |
| Address line / house-road | text | text | `street-address` (or `address-line1/2` split) | autocapitalize sentences |
| Area / locality | text | text | `address-level3` where meaningful | host list may override to off with combobox |
| District / division select | select | — | `address-level2` / `address-level1` | native select |
| Postal code | text | numeric | `postal-code` | 4 digits, optional |
| Search query | search | search | `off` | enterkeyhint search |
| Coupon code | text | text | `off` | autocapitalize characters, spellcheck off |
| Order id (lookup) | text | text | `off` | autocapitalize characters |
| Amount / price bound | text | decimal | `off` | taka adornment, lakh grouping |
| Quantity (typed) | text | numeric | `off` | stepper preferred |
| Weight / dimension | text | decimal | `off` | unit suffix |
| Review / note / gift message | textarea | text | `off` | counter where limited |
| Card fields (host payment only) | text | numeric | `cc-number` / `cc-exp` / `cc-csc` | library ships no card fields; host PSP owns them |

`enterkeyhint` is set where it clarifies: `search` on search, `go` on
lookup, `next` on multi-field form fields except the last (`done` /
`send` as appropriate). It is a hint only; Enter behaviour follows 5.1.

## 11. Canonical replicated pattern block

Copy verbatim into each component file. Private alias names, class names,
and geometry are identical across files; a component deletes blocks for
control types it does not use, but never edits values inside a block it
keeps. Validator diffs these blocks across files (normalised whitespace)
and fails on drift.

### 11.1 HTML skeleton (text-like field)

```html
<div class="bz-field" data-validity="unchecked">
  <label class="bz-label" for="f-mobile">
    Mobile number
    <span class="bz-required" aria-hidden="true">*</span>
  </label>
  <p class="bz-hint" id="f-mobile-hint">11 digits starting with 01. We call this number for delivery.</p>
  <div class="bz-control">
    <span class="bz-adorn bz-adorn--prefix" aria-hidden="true">+880</span>
    <span class="bz-adorn-divider" aria-hidden="true"></span>
    <input class="bz-input" id="f-mobile" name="mobile" type="tel"
      inputmode="tel" autocomplete="tel-national" dir="ltr"
      aria-describedby="f-mobile-hint" aria-required="true" required>
    <span class="bz-status" aria-hidden="true"><!-- check / spinner SVG --></span>
  </div>
  <div class="bz-message-row">
    <p class="bz-message" id="f-mobile-msg" hidden>
      <span class="bz-message-icon" aria-hidden="true"><!-- SVG --></span>
      <span class="bz-message-text"></span>
    </p>
    <span class="bz-counter" aria-hidden="true" hidden></span>
  </div>
</div>
```

When a message shows: remove `hidden`, set `data-validity="invalid"` (or
`warning`), add `f-mobile-msg` to `aria-describedby`, set
`aria-invalid="true"` for errors only. When it clears: reverse all four.
Message text is set via `textContent` from the catalog; never innerHTML
with user data.

### 11.2 CSS (alias block + field blocks)

```css
/* alias block: semantic tokens -> private names, light literals,
   dark override in the media query below. Body CSS uses --_* only. */
:host {
  color-scheme: light;
  --_surface: var(--bz-surface, #ffffff);
  --_inset: var(--bz-surface-inset, #f4f1ea);
  --_muted-bg: var(--bz-surface-muted, #ece7db);
  --_text: var(--bz-text, #1c2422);
  --_text-muted: var(--bz-text-muted, #55615c);
  --_border: var(--bz-border, #c9c2b2);
  --_border-strong: var(--bz-border-strong, #6d7a72);
  --_primary: var(--bz-primary, #0b6e63);
  --_on-primary: var(--bz-on-primary, #ffffff);
  --_focus: var(--bz-focus-ring, #0b6e63);
  --_focus-outer: var(--bz-focus-ring-outer, #ffffff);
  --_danger: var(--bz-danger, #b3261e);
  --_danger-text: var(--bz-danger-text, #8f1d17);
  --_danger-soft: var(--bz-danger-soft, #fbeae8);
  --_warning: var(--bz-warning, #8a5a00);
  --_warning-text: var(--bz-warning-text, #6e4800);
  --_success: var(--bz-success, #3f7a1e);
  --_success-text: var(--bz-success-text, #2f5c15);
  --_control-h: var(--bz-control-height, 48px);
  --_radius: var(--bz-radius, 10px);
  --_radius-s: var(--bz-radius-small, 6px);
  --_font: var(--bz-font, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Bengali", sans-serif);
}
@media (prefers-color-scheme: dark) {
  :host {
    color-scheme: dark;
    --_surface: var(--bz-surface, #171c1a);
    --_inset: var(--bz-surface-inset, #10140f);
    --_muted-bg: var(--bz-surface-muted, #232a27);
    --_text: var(--bz-text, #eef2ef);
    --_text-muted: var(--bz-text-muted, #a7b3ac);
    --_border: var(--bz-border, #3a443f);
    --_border-strong: var(--bz-border-strong, #8b9a90);
    --_primary: var(--bz-primary, #2fae9c);
    --_on-primary: var(--bz-on-primary, #06231f);
    --_focus: var(--bz-focus-ring, #5fd3bf);
    --_focus-outer: var(--bz-focus-ring-outer, #10140f);
    --_danger: var(--bz-danger, #f0837c);
    --_danger-text: var(--bz-danger-text, #f5a49e);
    --_danger-soft: var(--bz-danger-soft, #3a1d1a);
    --_warning: var(--bz-warning, #e0a83e);
    --_warning-text: var(--bz-warning-text, #eec27a);
    --_success: var(--bz-success, #8fce5e);
    --_success-text: var(--bz-success-text, #a8dd82);
  }
}
:host([theme="dark"]) { color-scheme: dark; /* same dark literals */ }
:host([theme="light"]) { color-scheme: light; /* same light literals */ }

*, *::before, *::after { box-sizing: border-box; }

.bz-field { display: block; font-family: var(--_font); color: var(--_text); }
.bz-label {
  display: block; font-size: 14px; font-weight: 600; line-height: 1.35;
  margin-block-end: 6px;
}
.bz-label:has(+ .bz-hint) { margin-block-end: 2px; }
.bz-required { color: var(--_danger-text); margin-inline-start: 4px; }
.bz-optional { color: var(--_text-muted); font-weight: 400; margin-inline-start: 4px; }
.bz-hint {
  margin: 0 0 6px; font-size: 13px; line-height: 1.45; color: var(--_text-muted);
}

.bz-control {
  position: relative; display: flex; align-items: center;
  min-height: max(44px, var(--_control-h));
  background: var(--_surface);
  border: 1.5px solid var(--_border-strong);
  border-radius: var(--_radius);
  transition: border-color 120ms ease-out, box-shadow 120ms ease-out,
    background-color 120ms ease-out;
}
@media (hover: hover) and (pointer: fine) {
  .bz-control:hover { border-color: var(--_text-muted); }
}
.bz-control:focus-within {
  border-color: var(--_focus);
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus);
}
.bz-field[data-validity="invalid"] .bz-control {
  border-color: var(--_danger);
  box-shadow: inset 0 0 0 0.5px var(--_danger);
}
.bz-field[data-validity="invalid"] .bz-control:focus-within {
  box-shadow: inset 0 0 0 0.5px var(--_danger),
    0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_danger);
}
.bz-control:has(> .bz-input:disabled),
.bz-control:has(> .bz-select:disabled) {
  background: var(--_muted-bg); border-color: var(--_border); box-shadow: none;
}
.bz-control:has(> .bz-input[readonly]) {
  background: var(--_inset); border-width: 1px;
}

.bz-input, .bz-select, .bz-textarea {
  flex: 1 1 auto; min-width: 0; margin: 0;
  font: inherit; font-size: 16px; line-height: 1.4; color: var(--_text);
  background: transparent; border: 0; outline: none;
  padding-inline: 14px; height: max(44px, var(--_control-h));
}
.bz-input::placeholder, .bz-textarea::placeholder { color: var(--_text-muted); opacity: 1; }
.bz-input:disabled, .bz-select:disabled { color: var(--_text-muted); cursor: not-allowed; }
.bz-textarea {
  height: auto; min-height: 96px; max-height: 240px;
  padding-block: 12px; resize: vertical;
}
.bz-input[type="search"]::-webkit-search-cancel-button { display: none; }

.bz-select {
  appearance: none; -webkit-appearance: none;
  padding-inline-end: 40px; cursor: pointer;
}
.bz-select:disabled { cursor: not-allowed; }
.bz-chevron {
  position: absolute; inset-inline-end: 12px; top: 50%;
  translate: 0 -50%; width: 20px; height: 20px;
  color: var(--_text-muted); pointer-events: none;
}

.bz-adorn {
  flex: 0 0 auto; font-size: 16px; font-weight: 500; line-height: 1.4;
  color: var(--_text-muted); user-select: none; unicode-bidi: isolate;
}
.bz-adorn--prefix { padding-inline-start: 14px; }
.bz-adorn--suffix { padding-inline-end: 14px; }
.bz-adorn-divider {
  flex: 0 0 auto; width: 1px; height: 20px; margin-inline: 10px;
  background: var(--_border);
}
.bz-control:has(> .bz-adorn--prefix) .bz-input { padding-inline-start: 0; }
.bz-control:has(> .bz-adorn--suffix) .bz-input { padding-inline-end: 0; }
.bz-status {
  flex: 0 0 auto; width: 18px; height: 18px; margin-inline-end: 12px;
  display: grid; place-items: center;
}
.bz-clear {
  flex: 0 0 auto; width: 44px; height: 44px; margin-inline-end: 2px;
  display: grid; place-items: center; padding: 0;
  background: none; border: 0; border-radius: 999px;
  color: var(--_text-muted); cursor: pointer;
}
.bz-clear:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus);
}

.bz-message-row {
  display: flex; align-items: flex-start; gap: 12px;
  margin-block-start: 6px;
}
.bz-message {
  display: flex; align-items: flex-start; gap: 6px; margin: 0;
  font-size: 14px; font-weight: 500; line-height: 1.45;
}
.bz-message-icon { flex: 0 0 auto; width: 16px; height: 16px; margin-block-start: 2px; }
.bz-field[data-validity="invalid"] .bz-message { color: var(--_danger-text); }
.bz-field[data-validity="invalid"] .bz-message-icon { color: var(--_danger); }
.bz-field[data-validity="warning"] .bz-message { color: var(--_warning-text); }
.bz-field[data-validity="warning"] .bz-message-icon { color: var(--_warning); }
.bz-field[data-validity="valid"] .bz-message { color: var(--_success-text); }
.bz-field[data-validity="valid"] .bz-message-icon { color: var(--_success); }
.bz-counter {
  margin-inline-start: auto; font-size: 13px; line-height: 1.45;
  color: var(--_text-muted); font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.bz-counter[data-level="warning"] { color: var(--_warning-text); font-weight: 600; }
.bz-counter[data-level="danger"] { color: var(--_danger-text); font-weight: 600; }

/* choice controls: native input visually hidden over the drawn shape */
.bz-choice {
  position: relative; display: flex; align-items: flex-start; gap: 10px;
  min-height: 44px; padding-block: 10px; cursor: pointer;
  font-size: 15px; line-height: 1.45;
}
.bz-choice input {
  position: absolute; inset-block-start: 10px; inset-inline-start: 0;
  width: 22px; height: 22px; margin: 0; opacity: 0; cursor: pointer;
}
.bz-box, .bz-dot {
  flex: 0 0 auto; width: 22px; height: 22px; margin-block-start: 1px;
  background: var(--_surface); border: 1.5px solid var(--_border-strong);
  display: grid; place-items: center; color: var(--_on-primary);
  transition: background-color 120ms ease-out, border-color 120ms ease-out,
    box-shadow 120ms ease-out;
}
.bz-box { border-radius: var(--_radius-s); }
.bz-dot { border-radius: 999px; color: var(--_primary); }
.bz-box svg, .bz-dot svg { width: 16px; height: 16px; opacity: 0; scale: 0.6;
  transition: opacity 120ms ease-out, scale 120ms ease-out; }
.bz-choice input:checked + .bz-box {
  background: var(--_primary); border-color: var(--_primary);
}
.bz-choice input:checked + .bz-box svg { opacity: 1; scale: 1; }
.bz-choice input:checked + .bz-dot {
  border-color: var(--_primary); box-shadow: inset 0 0 0 0.5px var(--_primary);
}
.bz-choice input:checked + .bz-dot svg { opacity: 1; scale: 1; }
.bz-choice input:focus-visible + .bz-box,
.bz-choice input:focus-visible + .bz-dot {
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus);
}
.bz-choice input:disabled { cursor: not-allowed; }
.bz-choice:has(input:disabled) { cursor: not-allowed; color: var(--_text-muted); }
.bz-choice:has(input:disabled) .bz-box,
.bz-choice:has(input:disabled) .bz-dot {
  background: var(--_muted-bg); border-color: var(--_border);
}
.bz-choice-desc {
  display: block; font-size: 13px; line-height: 1.45; color: var(--_text-muted);
}

/* switch */
.bz-switch-row {
  display: flex; align-items: center; gap: 16px; min-height: 48px;
  padding-block: 8px; cursor: pointer; font-size: 15px; line-height: 1.45;
}
.bz-switch { position: relative; flex: 0 0 auto; margin-inline-start: auto; }
.bz-switch input {
  position: absolute; inset: 0; width: 48px; height: 28px;
  margin: 0; opacity: 0; cursor: pointer;
}
.bz-track {
  display: block; width: 48px; height: 28px; border-radius: 999px;
  background: var(--_inset); border: 1.5px solid var(--_border-strong);
  transition: background-color 120ms ease-out, border-color 120ms ease-out;
}
.bz-thumb {
  position: absolute; inset-block-start: 3px; inset-inline-start: 3px;
  width: 22px; height: 22px; border-radius: 999px;
  background: var(--_surface); border: 1px solid var(--_border-strong);
  display: grid; place-items: center; color: var(--_primary);
  transition: translate 120ms ease-out;
}
.bz-thumb svg { width: 12px; height: 12px; opacity: 0; }
.bz-switch input:checked ~ .bz-track {
  background: var(--_primary); border-color: var(--_primary);
}
.bz-switch input:checked ~ .bz-thumb { translate: 20px 0; }
[dir="rtl"] .bz-switch input:checked ~ .bz-thumb { translate: -20px 0; }
.bz-switch input:checked ~ .bz-thumb svg { opacity: 1; }
.bz-switch input:focus-visible ~ .bz-track {
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus);
}
.bz-switch-row:has(input:disabled) { cursor: not-allowed; color: var(--_text-muted); }
.bz-switch input:disabled { cursor: not-allowed; }
.bz-switch input:disabled ~ .bz-track {
  background: var(--_muted-bg); border-color: var(--_border);
}

/* segmented */
.bz-segmented {
  display: flex; gap: 0; padding: 4px; min-height: 48px;
  background: var(--_inset); border-radius: var(--_radius);
}
.bz-segment {
  position: relative; flex: 1 1 0; min-width: 72px;
  display: grid; place-items: center; padding-inline: 12px;
  border-radius: 8px; font-size: 14px; font-weight: 500;
  color: var(--_text-muted); cursor: pointer; text-align: center;
}
.bz-segment input {
  position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer;
}
.bz-segment:has(input:checked) {
  background: var(--_surface); color: var(--_text); font-weight: 600;
  box-shadow: inset 0 0 0 1px var(--_border-strong);
}
.bz-segment:has(input:focus-visible) {
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus);
}
.bz-segment:has(input:disabled) { cursor: not-allowed; opacity: 0.55; }

/* error summary */
.bz-summary {
  background: var(--_danger-soft); border: 1.5px solid var(--_danger);
  border-radius: var(--_radius); padding: 16px; margin-block-end: 20px;
}
.bz-summary:focus-visible { outline: none;
  box-shadow: 0 0 0 2px var(--_focus-outer), 0 0 0 4px var(--_focus); }
.bz-summary h2 {
  margin: 0 0 8px; font-size: 16px; font-weight: 700; line-height: 1.35;
  color: var(--_danger-text);
}
.bz-summary ul { margin: 0; padding-inline-start: 20px; }
.bz-summary a {
  display: inline-block; padding-block: 6px;
  font-size: 14px; font-weight: 500; line-height: 1.5;
  color: var(--_danger-text); text-decoration: underline;
  text-underline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .bz-control, .bz-box, .bz-dot, .bz-box svg, .bz-dot svg,
  .bz-track, .bz-thumb { transition: none; }
}

@media (forced-colors: active) {
  .bz-control { background: Field; border-color: FieldText; box-shadow: none; }
  .bz-control:focus-within { outline: 2px solid Highlight; outline-offset: 2px; }
  .bz-field[data-validity="invalid"] .bz-control {
    border-color: FieldText; border-width: 2px; box-shadow: none;
  }
  .bz-input, .bz-select, .bz-textarea { color: FieldText; }
  .bz-input::placeholder, .bz-textarea::placeholder { color: GrayText; }
  .bz-input:disabled, .bz-select:disabled { color: GrayText; }
  .bz-control:has(> .bz-input:disabled) { border-color: GrayText; background: Field; }
  .bz-box, .bz-dot { background: Field; border-color: FieldText; color: HighlightText; }
  .bz-choice input:checked + .bz-box { background: Highlight; border-color: Highlight; }
  .bz-choice input:checked + .bz-dot { border-color: Highlight; color: Highlight; box-shadow: none; }
  .bz-choice input:focus-visible + .bz-box,
  .bz-choice input:focus-visible + .bz-dot,
  .bz-switch input:focus-visible ~ .bz-track,
  .bz-segment:has(input:focus-visible),
  .bz-clear:focus-visible, .bz-summary:focus-visible {
    outline: 2px solid Highlight; outline-offset: 2px; box-shadow: none;
  }
  .bz-track { background: Field; border-color: FieldText; }
  .bz-thumb { background: Field; border-color: FieldText; color: Highlight; }
  .bz-switch input:checked ~ .bz-track { background: Highlight; border-color: Highlight; }
  .bz-switch input:checked ~ .bz-thumb { background: HighlightText; border-color: Highlight; }
  .bz-segmented { background: Field; border: 1px solid FieldText; }
  .bz-segment { color: FieldText; }
  .bz-segment:has(input:checked) {
    background: Highlight; color: HighlightText; box-shadow: none;
  }
  .bz-summary { background: Canvas; border-color: FieldText; }
  .bz-summary h2 { color: CanvasText; }
  .bz-summary a { color: LinkText; }
  .bz-message, .bz-hint, .bz-counter, .bz-adorn, .bz-chevron { color: CanvasText; }
  .bz-message-icon { color: CanvasText; }
}
```

### 11.3 SVG glyphs (exact paths, 24 viewBox, stroke currentColor)

All: `fill="none" stroke="currentColor" stroke-width="1.8"
stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
focusable="false"`, except where noted.

- Chevron down (select): `M6 9l6 6 6-6`
- Check (checkbox, 16px render, stroke-width 2.4): `M5 12.5l4.5 4.5L19 7.5`
- Radio dot (filled): circle cx 12 cy 12 r 5, `fill="currentColor"
  stroke="none"` — the one filled glyph in the field set, because a
  stroked dot reads as a ring at 10px.
- Dash (indeterminate): `M6 12h12`, stroke-width 2.4.
- Search: circle cx 11 cy 11 r 7 + path `M16.5 16.5L21 21`.
- Clear X (stroke-width 2): `M6 6l12 12M18 6L6 18`.
- Error: circle cx 12 cy 12 r 9 + path `M12 7.5V13` + dot circle
  cx 12 cy 16.8 r 0.4 filled currentColor.
- Warning: path `M12 4L21 20H3z` (joins rounded) + `M12 10v4.5` + dot
  cx 12 cy 17.3.
- Success: circle cx 12 cy 12 r 9 + `M8.5 12.5l2.5 2.5 4.5-5.5`.
- Valid check (trailing status, no circle): `M5 12.5l4.5 4.5L19 7.5`,
  stroke-width 2.2, colour `--_success`.
- Spinner: path arc `M12 3a9 9 0 1 0 9 9` rotating 360deg linear 800ms;
  reduced motion: static arc, `aria-busy` carries the state.
- Eye / eye-off (password): eye outline `M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z`
  + circle r 3; eye-off adds slash `M4 4l16 16`.

### 11.4 JS contract per field component (behaviour, not code)

- Attributes: `label`, `hint`, `name`, `value`, `required`, `optional`,
  `disabled`, `readonly`, `error-code` (host-forced error), `strings`
  property for catalog overrides. Attribute names follow the frozen API
  grammar; no component invents synonyms.
- Events: `bz-field-change { name, value, validity, code }` on commit
  (blur or selection), `bz-field-input { name, validity }` throttled on
  typing only where a host needs live state (search). Sensitive values
  (phone, address, OTP) appear only in their designated submit events.
- Form association: `setFormValue` on every commit; `setValidity` with
  the same code-derived message and the internal control as anchor;
  `formResetCallback` restores pristine; `formDisabledCallback` mirrors
  fieldset disabled; `formStateRestoreCallback` restores value without
  marking touched.
- Public methods: `focus()` (delegates to internal control),
  `validate({ reveal })` returning `{ valid, code, params }`,
  `setError(code, params)` / `clearError()` for host/server errors,
  rendered through the same message row and summary registration.
- Summary registration: field components inside a form register
  `{ id, label, focus, getError }` with the nearest `bz-error-summary`
  via composed event; the summary owns list rendering, focus, and title
  prefix. A field never renders its own summary.

## 12. Validator rules (CI, static + behavioural)

Static (source scan, every component file):

1. No emoji codepoints anywhere in source, strings, or showcase fixtures
   for field components; taka sign and `+880` are the only non-ASCII
   adornment texts, and Bangla copy lives in catalogs.
2. Canonical pattern blocks (11.2) byte-identical after whitespace
   normalisation across files that include them; raw hex only inside the
   alias block; no `--bz-p-*` primitive references; no unused aliases;
   no `transition: all`; no physical `left/right/margin-left` etc.
   outside the documented RTL switch-thumb rule; forced-colors block
   present; `color-scheme` declared.
3. No `type="number"`; no placeholder without a label element; every
   input/select/textarea has an associated label or legend in-root;
   `aria-owns` and `role="text"` absent; IDREFs resolve intra-root.
4. Form text sizes: no `font-size` below 16px applied to input, select,
   or textarea selectors; control heights resolve to at least 44px.
5. Autocomplete values come only from the section 10 table per field
   purpose; `autocomplete="off"` present where the table says off.
6. Icon usage by key from the manifest only; raw SVG strings never
   accepted as attribute values; every decorative SVG carries
   `aria-hidden="true"` and `focusable="false"`.
7. No storage, network, cookie, or geolocation APIs in field components;
   no logging of typed values; event payloads match the manifest
   (codes, not copy; sensitive values only in designated submit events).

Behavioural (Playwright, per component state matrix):

8. Punish-late: typing an invalid value into a pristine field shows no
   error, no red border, no `aria-invalid` before blur. Blur shows it.
   Correcting clears it on input without blur. Tabbing through untouched
   required fields paints nothing; submit reveals all.
9. Unknown never invalid: async check pending and async check failed
   both render neutral border, no `aria-invalid`.
10. Warning submits: a form with only warnings submits; warning absent
    from summary; `aria-invalid` absent throughout.
11. Summary: focus lands on summary, link wording equals field wording,
    link activation focuses the internal control, live repair removes
    entries, last repair removes summary and title prefix, focus not
    stolen on repair.
12. Phone vectors: national, trunkless, `880`, `+880`, Bengali digits,
    landline, 096, bad prefix, wrong length — each yields its exact code
    and canonical value; the historical `+880` inversion stays fixed.
13. Keyboard: one tab stop per radio/segmented group, arrows move and
    select, Space toggles checkbox/switch, Escape clears search without
    blur, focus visible in light, dark, and forced-colors screenshots.
14. Contrast matrix: every declared token pair (text, muted, semantic
    text on surface and soft fills, border-strong on surface and page,
    focus ring on surface/muted/primary/sale) passes AA in light and
    dark, normal and colour-vision simulated; confusable semantic pairs
    meet the lightness separation law or carry two non-colour cues.
15. Layout: no overflow at 320px width with Bangla labels and 200% text
    zoom; message row wraps without counter collision; two-column rows
    collapse per 2.1; adornments never overlap value text at minimum
    width.
16. Form association: host form submission carries field values, reset
    restores pristine, fieldset disabled disables fields, browser
    validation UI is suppressed in favour of the summary
    (`novalidate` on host form plus `setValidity` anchoring verified).

## 13. Open items for sibling seats (not decided here)

- Final font stack order and Bangla face choice (typography seat); this
  spec consumes `--bz-font` only.
- Primary-soft literal values for selected radio cards in both themes
  (colour seat); geometry and cue count are fixed here.
- OTP box geometry and verification panel composition (verification
  seat); codes and message behaviour are fixed here.
- Combobox suggestion list geometry (search seat); it reuses this shell,
  clear button, and describedby discipline.
- Whether checkout primary fields adopt the 52px large height variant
  (checkout seat); 48 default and 44 floor are fixed here.
