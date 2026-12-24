# BazaarUI — Phone field (`bz-phone-field`)

Seat 57, Phase 2 (designer). Status: design spec only. No product code is
shipped by this document; a Phase 3 applier builds the single-file component
from it and CI judges the result.

Scope: the proposed purpose-aware phone field for delivery, OTP, account,
payout, contact, and alternate-number entry. It owns Bangladeshi number
normalisation, kind classification, paste handling, masking rules, and the
international boundary. It does not own OTP code entry, OTP sending or
resend ladders (`bz-otp-input` / verification panel), address entry
(`bz-address-form`, which duplicates the compact normalise core defined
here), provider selection for mobile banking (payment picker), or any
server-side reachability, registration, or account-name check (host).

Binding inputs: `docs/redesign/research-integration.md` (BD phone depth,
OTP journeys, form validation, API grammar, event audit, Bangla i18n, RTL),
`docs/redesign/design-integration.md` (canonical colour ruling, R3 error
glyph), and `docs/redesign/design/inputs.md` (field shell, states, phone
summary in its section 9.5, which this spec expands and owns).

## 0. Laws this spec implements (non-negotiable)

1. Zero emoji anywhere: label, hint, placeholder, adornment, messages,
   country select, showcase copy. Glyphs are hand-drawn inline SVG
   referenced by icon key only (section 13). Country flags are banned in
   every form, including as text glyphs.
2. The current `address-form` validator is inverted on the `+880` form and
   is a correctness bug, fixed first. Its pattern
   `/^(\+880|880)?01[3-9]\d{8}$/` rejects the correct `+8801712345678`
   (it demands a trunk `0` after the country code) and accepts the wrong
   `+88001712345678`. Section 5.4 carries the regression vectors; the
   applier lands them as tests before any other phone work.
3. Operator is never inferred from prefix. No operator name, logo, chip,
   colour, fee, routing claim, or validity distinction is derived from
   digits 3-4 of the national number, in this component or in copy it
   renders. Number portability makes prefix-to-operator mapping false for
   ported numbers; the component treats `013`-`019` identically.
4. Never log detail. The typed number never appears in console output,
   analytics-shaped events, error messages, `title`, `data-*`, the host
   element's attributes after upgrade, local/session storage, or URLs.
   Section 10 is the full contract; host obligations are stated there
   because the component cannot enforce host logging.
5. No data defaults. `purpose` has no default; an absent or invalid
   purpose renders the unavailable state (section 8.9), never a guessed
   delivery field. No default country, no default number, no placeholder
   that looks like a real subscriber number.
6. Unknown is never invalid, and possible is never valid. An unchecked,
   checking, or failed-to-check number renders neutral. An international
   number that passes shape checks is labelled possible, not valid
   (section 7).
7. Punish late, reward early (inputs.md section 9.1): no error during
   first entry, blur-check, clear-on-fix on input, submit validates all.
   Typed input is preserved through every error; validation never clears
   or silently rewrites a value the user is editing.
8. Paste is bounded extraction with a choice state, never substring
   surgery (section 6). The component never silently picks one number out
   of a sentence, and never inserts letters into the value.
9. Form text is at least 16px at every viewport. Touch targets are at
   least 44px. Colour is never the only signal: every state pairs colour
   with icon shape, border weight, or text.
10. The value row is an LTR island inside Bangla and RTL pages
    (section 12.4). Digits render Latin with tabular numerals regardless
    of the prose numeral setting; Bengali, Arabic-Indic, and fullwidth
    digit input is folded to ASCII (section 5.1).
11. Canonical replication: the normalise core (section 5) is copied
    identically into `bz-phone-field` and `bz-address-form`; the shared
    test vectors (section 15.1) are the drift guard. There is no runtime
    dependency between the two files.
12. Only semantic `--bz-*` token names cross into the component
    (section 12.1). Token values come from the canonical colour tables
    (`colour-light.md`, `colour-dark-cvd.md`); this spec names tokens
    only and invents no hex.

## 1. Component boundary

`bz-phone-field` is one field: label, optional hint, one control shell
(with fixed `+880` adornment or, in international mode, a native country
select), one message row, and at most one transient panel (paste choice or
confirmation beat). It is form-associated (section 11.5).

It is not:

- a verification flow. It collects and commits a number; sending a code,
  resend timing, attempt limits, and never-share copy belong to the
  verification panel. The `otp` purpose exists so the field's copy,
  autocomplete, masking, and confirmation beat are correct when composed
  into that panel.
- a provider picker. For `payout`, the mobile-banking provider is chosen
  in a separate control; this field never asks for or displays a provider
  and is never labelled "phone" (section 3).
- a reachability oracle. Whether a number is registered, reachable, or
  name-matched is a host async result rendered through `check-state`
  (section 8.7); the component performs no network call and claims
  nothing about the network.

Composition recipes (host-owned, documented here so appliers do not build
them into the component):

- Alternate number: a second `bz-phone-field` with `purpose="alternate"`
  behind a host disclosure ("Add another number for delivery"), plus a
  host relationship select (self / family member / office / other). The
  alternate is never used for OTP or payout; the host enforces this by
  never wiring its commit event to those flows, and the field's hint says
  so.
- Number change (account): two fields or one field plus a masked
  read-only row for the current number, with host copy for cooling
  periods and old-number notice. The component supplies the masked
  read-only rendering (section 8.6); the journey is the host's.
- Confirmation beat: host sets `confirming` (section 8.8) before first
  OTP send; the component renders the beat, the host sends.

## 2. Anatomy and exact geometry

DOM order is reading order is visual order. Nothing is reordered visually
away from DOM order, except the documented LTR value island (12.4).

```
+--------------------------------------------------------+
| Label *                                  (optional)    |  row 1
| Hint text, one or two lines.                           |  row 2 (optional)
| +----------------------------------------------------+ |
| | +880 | 01712 345678                      [status]  | |  row 3: control
| +----------------------------------------------------+ |
| [icon] Message text.                                   |  row 4 (message)
| [ paste-choice panel / confirmation panel ]            |  row 5 (transient)
+--------------------------------------------------------+
```

### 2.1 Field stack spacing

Identical to inputs.md section 2.1; restated so the applier needs one
table:

| Gap | Value |
|---|---|
| Label row to hint row | 2px |
| Label (or hint) row to control | 6px (`--bz-space-label-gap`) |
| Control to message row | 6px (`--bz-space-message-gap`) |
| Message row to transient panel | 8px |
| Message icon to message text | 6px; icon box 16x16, `margin-block-start: 2px` |
| Stacked fields (host form grid) | 20px (`--bz-space-field-gap`) |

No empty message row is reserved. The transient panel, when it appears,
pushes content below it; it never overlays the form.

### 2.2 Label, required marker, hint

- Real `<label for>` inside the shadow root, always visible, above the
  control. Placeholder-only and floating labels are banned.
- Label: 14px / 600 / line-height 1.35 (1.6 when resolved locale is
  Bangla), `--bz-text`. Sentence case. The label names the thing per
  purpose (section 3); host `label` attribute overrides the string, never
  the structure.
- Required: asterisk glyph after the label, 4px inline gap, 14px/600,
  `--bz-danger-text`, `aria-hidden="true"`; requirement conveyed natively
  (`required` on the input, `aria-required` mirrored). Optional:
  "(optional)" in `--bz-text-muted`, 400 weight. Both markers always
  render, per inputs.md section 2.3; which one renders is decided by the
  `required` boolean, whose absence means optional and is stated, not
  inferred.
- Hint: 13px / 400 / 1.45 (1.6 Bangla), `--bz-text-muted`, maximum two
  lines at 360px container width. Wired by `aria-describedby` always;
  the id list is stable whether or not a hint string is present (an empty
  hint element is not rendered; the describedby list then holds only the
  message id while a message exists).
- The hint states format and purpose, from the purpose table (section 3)
  unless the host overrides with `hint`. A host hint that contradicts the
  purpose's allowed kinds (for example promising landline delivery) is a
  host defect; the component does not police copy beyond its own strings.

### 2.3 Control shell

| Property | Value |
|---|---|
| Height | 48px default (`--bz-control-height`); 44px compact (`size="compact"`); 52px large (`size="large"`, checkout primary field). Host token clamped: `max(44px, ...)` floor always |
| Radius | `--bz-radius` all corners |
| Border, rest | 1.5px solid `--bz-border-strong` |
| Background, rest | `--bz-surface` |
| Inline padding | 14px each side, before adornment/status reservations |
| `box-sizing` | `border-box` on every shadow element |
| Transition | `border-color`, `background-color`, `box-shadow` at `--bz-motion-fast`; never `transition: all` |

Internal layout is one flex row, `dir="ltr"` (12.4), in this order:

1. Adornment zone (BD mode): the text `+880`, 16px / 500 / 1.4,
   `--bz-text-muted`, tabular numerals, `user-select: none`,
   `aria-hidden="true"` (the hint carries the expectation in words).
   Reserved width 40px (four tabular glyphs at 16px measure under 40px;
   the reservation, not the glyph run, is the contract, so the input
   start edge never moves between fonts). Then 10px gap, a 1px divider
   20px tall in `--bz-border`, then 10px gap. Total adornment
   reservation: 40 + 10 + 1 + 10 = 61px from the padding edge.
2. Country select zone (international mode only, section 7): replaces
   the adornment zone. Geometry in section 7.3.
3. Input: flexes to fill. `type="tel"`, `inputmode="tel"`, 16px / 600 /
   1.4, `--bz-text`, `font-variant-numeric: tabular-nums`,
   `letter-spacing: 0`. Emphasised weight is the inputs.md phone row;
   weight never exceeds 600.
4. Status zone: 28px reserved at inline-end (18px icon + 10px gap to the
   input text), always reserved in every state so the value never shifts
   when a check, spinner, or warning appears. Holds at most one of:
   valid check (`check-disc`, 18px, `--bz-success`), validating spinner
   (18px arc, `--bz-text-muted`), warning (`warning-triangle`, 18px,
   `--bz-warning`). All `aria-hidden="true"`, `focusable="false"`. There
   is no clear button (conflict C6, section 16): accidental loss of an
   11-digit number costs more than select-all, and the status zone is
   never an interactive target.

Placeholder: the pattern `01XXX XXXXXX` (BD mode) in 16px/400
`--bz-text-muted`, shown only while empty. It is a shape, not an example
subscriber number: a plausible example (`01712 345678`) is somebody's real
number and is banned as placeholder copy everywhere in this component,
including showcase demos, which use the pattern or a host-supplied
fictional number disclosed as fictional. In international mode the
placeholder is the host-supplied national shape for the chosen country,
or empty when the host supplies none; the component invents no foreign
format example.

Minimum usable width: at a 320px container the shell is 320px; inner
width after padding (28px), adornment (61px), and status zone (28px)
leaves 203px for the value. The grouped national form is 12 glyphs
(11 digits + 1 space) at 16px tabular, measuring under 130px in system
stacks, so the full number is visible without horizontal scroll at
320px. The field itself has no minimum width and never forces page
overflow; below 320px the value scrolls inside the input (native
behaviour), the adornment and status zone do not shrink.

### 2.4 Message row

One message at a time, highest-priority failed rule (section 9.2).
Geometry per inputs.md section 8.2: 16px icon (`error-cross` for error,
`warning-triangle` for warning, `check-disc` for success text,
`info` for neutral notice), 14px/500 text in the matching semantic text
token (`--bz-danger-text`, `--bz-warning-text`, `--bz-success-text`,
`--bz-primary-text` for info on `--bz-primary-soft` contexts; plain info
text is `--bz-text` with the icon in `--bz-text-muted`). Error and
warning never co-render; error wins and the warning returns after the
error clears if it still applies. Message text never echoes the typed
number (section 10); where a number must be referenced it is masked
(section 4.3).

### 2.5 Transient panel

Paste-choice (section 6.3) and confirmation (section 8.8) panels share
one container: `--bz-surface-inset` background, 1.5px `--bz-border`
border, `--bz-radius`, 12px padding, full field width. Panel heading
14px/600 `--bz-text`; body 14px/400/1.45 (1.6 Bangla) `--bz-text`;
actions are buttons per buttons.md: primary 44px minimum height,
secondary/ghost 44px, 8px gap, wrapping to a vertical stack (primary
first) below 360px container width. The panel is in normal flow, takes
no focus on appearance except where section 6.3/8.8 state otherwise, and
is removed from the DOM when resolved (not hidden), so no stale number
lingers in the tree.

## 3. Purpose matrix

`purpose` is a required closed enum: `delivery | otp | account | payout |
contact | alternate`. It decides allowed kinds, default label and hint,
autocomplete, masking, and which async check copy is meaningful. The host
may override label/hint strings; it may not override allowed kinds except
by choosing a different purpose or enabling `international` where the
matrix permits.

| | delivery | otp | account | payout | contact | alternate |
|---|---|---|---|---|---|---|
| Allowed kinds | BD mobile | BD mobile | BD mobile (+ international if enabled) | BD mobile | BD mobile, BD landline (+ international if enabled) | BD mobile |
| Landline | refused, alternate offered in copy | refused | refused | refused | accepted | refused |
| 096 IP-phone | refused | refused | refused | refused | refused with explanation | refused |
| International | refused, specific copy | refused | only with `international` | refused | only with `international` | refused |
| Default label (en) | Mobile number for delivery | Mobile number | Mobile number | Mobile banking account number | Phone number | Alternate mobile number |
| Default hint (en) | 11 digits starting with 01. The rider will call this number. | 11 digits starting with 01. We will send a code to this number. | 11 digits starting with 01. | The number registered with your mobile banking account. | Mobile or landline, with area code for landline. | 11 digits starting with 01. Used only if the rider cannot reach the first number. Never used for codes or payment. |
| `autocomplete` | `tel-national` | `tel-national` | `username` when the number is the credential, else `tel-national`; host picks via `autocomplete` attribute from the closed pair, default `tel-national` | `off` | `tel-national` | `off` |
| Confirmation beat | optional, host-driven | required before first send (host sets `confirming`) | required before number change | account-name check state instead | none | none |
| Async check meaning | none (format only) | none before send | registration, generic copy only (9.4) | account-name match | none | none |
| Masking on later surfaces | masked (4.3) | masked, last 3 shown | masked | masked, stricter (4.3) | masked | masked |

Rules behind the table:

- `payout` is never labelled phone, in label, hint, error copy, summary
  wording, or accessible name. Its errors say "account number". The
  provider is never named by this field and never inferred from prefix;
  if the host's provider choice and the number's historical prefix
  disagree, the field says nothing — portability and multi-provider
  registration make prefix evidence worthless.
- `otp` and `account` are distinct purposes because their copy,
  confirmation, and enumeration rules differ, even though both accept
  BD mobile. A login flow that sends a code composes `purpose="otp"` for
  the send step; the credential framing is `purpose="account"`.
- `alternate` can never be promoted by the component into a primary,
  OTP, or payout number. If the host reuses the value elsewhere, that is
  a host breach of the hint's promise; the component's part is that its
  commit event carries `purpose: "alternate"` so misuse is visible in
  host code review.
- `contact` is the only purpose that accepts a landline, and only
  because a contact number's job is reachability, not SMS or rider
  callback to a handset. Seller contact, support callback, and office
  numbers are the intended uses.

## 4. Number kinds, canonical forms, masking

### 4.1 Kinds (closed vocabulary)

Classification is a pure function of the folded digit string (5.1) and is
used for acceptance and message choice only. Kinds:

| Kind | Shape (after folding, separators stripped) | Notes |
|---|---|---|
| `bd-mobile` | `01[3-9]` + 8 digits (11 total), or any accepted prefixed/trunkless form of it (5.2) | The only kind accepted by delivery/otp/payout/alternate |
| `bd-landline` | `0` + area code + subscriber number, 9-11 digits total, not starting `01`; area codes begin `02` (Dhaka) or `03x`-`09x` excluding `096` | Classification is for messaging and contact acceptance; the component embeds no area-code table and does not claim the area code exists |
| `bd-ip-phone` | `096` + 8 digits (11 total) | IP-telephony ranges; look like mobiles, cannot reliably receive SMS or rider calls. The trap this kind exists to name |
| `bd-short-code` | 3-6 digits, or `16xxx` service numbers, `0800` toll-free forms | Emergency, helpline, and service numbers; refused for every purpose with specific copy |
| `international` | `+` + country code + national number, 7-15 digits total (E.164 bounds) | Possible-not-valid only (section 7) |
| `unknown` | Anything else | Message chosen by nearest rule (9.2), never a bare "invalid" |

Third-digit rule: a BD mobile's third digit is `3`-`9`. `010`, `011`,
`012` are not mobile prefixes; `012...` classifies `unknown` with
`phone_bad_third_digit`, not landline, because the user almost certainly
meant a mobile and mistyped.

### 4.2 Canonical, national, and display forms

For `bd-mobile` exactly three forms exist, and each surface uses one:

| Form | Example shape | Used for |
|---|---|---|
| Canonical (E.164) | `+8801XXXXXXXXX` | Form value, commit event value, host storage/API. The only form that leaves the component as data |
| National | `01XXXXXXXXX` (11 digits) | Server forms that demand national format are the host's conversion from canonical; the component never emits national as data |
| Display | `01XXX XXXXXX` grouped 5-6 | What the user sees in the input, confirmation beat, and read-only rows |

Grouping is 5-6 on the national form, tail-stable: the last 6 digits are
one group that never reflows while typing. While the user types a
trunkless form (`1XXXXXXXXX`), grouping is 4-6 (`1XXX XXXXXX`) so typed
digits never shift; on blur, a valid trunkless value is redisplayed in
national 5-6 form (trunk absorbed, section 5.3). Error copy references
the national/display form the user sees, never raw E.164.

For `bd-landline` (contact only): canonical is `+880` + digits without
trunk `0`; display is the national form grouped after the area code as
typed (the component inserts no grouping it cannot justify without an
area table; it preserves the user's separator positions on blur).
For `international`: canonical is the E.164 string as entered after
folding; display groups nothing (foreign grouping rules are not guessed).

### 4.3 Masking

Masking applies wherever a stored number is shown back outside the
editing field and the confirmation beat: order pages, account pages,
summaries, notifications rendered by components, read-only rows.

| Surface | Rendering |
|---|---|
| Confirmation beat (user verifying own entry before send/change) | Full display form, grouped |
| Editing field (own entry, focused or not) | Full display form |
| Read-only row, order/account summary | `01X** ***X678` shape: first 3 digits, masked middle, last 3 digits, grouping preserved with `*` |
| Payout account reference | `01X** *****78` shape: first 3, last 2 |
| Error/warning copy referencing the number | Same as read-only row |
| Host logs, analytics, URLs | Never present at all (section 10), masked or otherwise |

The mask glyph is the asterisk text character, not a bullet or block:
it reads unambiguously in screen readers as part of a masked pattern
only when the accessible name spells it out (section 13), and it cannot
be mistaken for a digit in any supported script. Masked renderings are
`dir="ltr"` islands with tabular numerals, same as the value row.

## 5. Normalisation

Normalisation is a pure pipeline, identical in `bz-phone-field` and the
compact copy inside `bz-address-form`. It runs on input (folding and
grouping only), on paste (section 6), on blur (full classification), and
on host-set value (5.5). It never runs a network check.

### 5.1 Digit folding

Folded to ASCII before any other step, on every input event, so the
displayed value is always Latin digits:

| Script | Range |
|---|---|
| Bengali | U+09E6-U+09EF |
| Arabic-Indic | U+0660-U+0669 |
| Extended Arabic-Indic | U+06F0-U+06F9 |
| Fullwidth | U+FF10-U+FF19 |

The list is closed. Other scripts' digits are not folded; they classify
as invalid characters with copy naming digits as the expectation. Folding
is silent (no announcement, no message): a user typing on a Bengali
keyboard sees Latin digits appear, which matches the ratified numeral
default for phone (typography seat) and the hint's shape. The emitted
value is always ASCII.

Separators stripped during classification: space, hyphen-minus,
parentheses, full stop, slash. They are presentation, never data. Any
other character (letters, `*`, `#`, a second `+`, a `+` not in first
position) makes the value `unknown` with `phone_invalid_characters`,
except inside paste extraction (section 6), which has its own rules.

### 5.2 Accepted BD mobile input forms

All of these normalise to the same canonical `+8801XXXXXXXXX`:

| Input form | Digits | Handling |
|---|---|---|
| `01[3-9]XXXXXXXX` | 11 | National; display as typed, grouped 5-6 |
| `1[3-9]XXXXXXXX` | 10 | Trunkless; trunk absorbed on blur (5.3) |
| `+8801[3-9]XXXXXXXX` | 13 + `+` | Country code absorbed; the fixed adornment already shows `+880`, so the input redisplays national form |
| `8801[3-9]XXXXXXXX` | 13 | As above, `+` supplied by normalisation |
| `008801[3-9]XXXXXXXX` | 15 | International call prefix absorbed, as above |

Absorption happens on blur and on paste, not mid-typing: while the user
is still typing `+8801...` into the adorned field, the typed characters
stay visible (caret safety, 5.3); the field does not fight the user by
deleting the prefix under their caret. On blur the value redisplays in
national grouped form. If the user submits without blurring, submit
validation normalises first, so the committed value is canonical either
way.

Rejected near-misses get specific codes, never generic invalid:

| Input shape | Code | Copy direction (en template) |
|---|---|---|
| `+88001...` / `88001...` (trunk kept after country code) | `phone_trunk_after_country` | "Remove the 0 after +880. The number should read +880 1XXX XXXXXX." This is the old validator's accepted form; naming the fix is the regression's user-facing half |
| 10 digits starting `01` or 12 digits starting `01` | `phone_wrong_length` with `{expected}` | "Mobile number must be 11 digits starting with 01." |
| `01[0-2]...` | `phone_bad_third_digit` | "Mobile numbers start 013 to 019. Check the third digit." |
| `02...` / area-code shapes | `phone_landline_not_allowed` (or accepted, contact) | Section 9.3 |
| `096...` | `phone_ip_not_allowed` | Section 9.3 |
| `+` + non-880 country, BD-only purpose | `phone_international_not_allowed` | Section 7.4 |
| Letters or stray symbols | `phone_invalid_characters` | "Use digits only, starting with 01." |

### 5.3 Caret-safe live formatting

Live formatting does exactly two things while typing: digit folding
(5.1) and grouping-space insertion. It never deletes a typed character,
never absorbs a prefix, never moves the caret across a digit boundary
the user is editing.

- Grouping space is inserted after the 5th digit of a national form
  (after the 4th of a trunkless form) once a 6th (5th) digit exists. It
  is not a typed character: Backspace with the caret immediately after
  the space deletes the digit before the space; Delete with the caret
  immediately before the space deletes the digit after it.
- Caret mapping is by digit index, not character index: after any
  reformat, the caret is restored to the position following the same
  count of digits it followed before. Selection ranges map the same way
  at both ends.
- Folding a Bengali digit to ASCII is a same-length replacement; caret
  and selection are untouched.
- No `maxlength` truncates entry. The raw value cap is 32 characters
  (longest legitimate paste: `+880` form with separators, or E.164 with
  separators); characters beyond 32 are refused on input with the value
  preserved, because silent truncation of a pasted number creates a
  wrong-but-plausible number. Autofill (`tel-national`, `username`) is
  never blocked by the cap: an autofilled value longer than 32
  characters is accepted whole and classified, since the browser, not
  the user, supplied it.

### 5.4 Regression vectors (the inversion bug)

These vectors are normative. The first two are the bug; the rest pin the
accepted forms so the fix cannot overcorrect.

| Input | Result |
|---|---|
| `+8801712345678` | Valid `bd-mobile`, canonical `+8801712345678` (old validator: rejected) |
| `+88001712345678` | Invalid, `phone_trunk_after_country` (old validator: accepted) |
| `8801712345678` | Valid, canonical `+8801712345678` |
| `01712345678` | Valid, canonical `+8801712345678` |
| `1712345678` | Valid, trunk absorbed, canonical `+8801712345678` |
| `008801712345678` | Valid, canonical `+8801712345678` |
| Bengali-digit rendering of `01712345678` | Valid, canonical `+8801712345678`, display Latin |
| `01212345678` | Invalid, `phone_bad_third_digit` |
| `09612345678` | Kind `bd-ip-phone`, refused except no purpose accepts it |
| `0212345678` | Kind `bd-landline`, accepted only for `contact` |

(The digit sequence above is a shape illustration in a spec table, not a
placeholder or demo value; it must not be copied into showcase data.)

### 5.5 Host-set value

The host sets `value` as a property (section 11). Accepted forms are the
same as user input (5.2) plus canonical. A valid value displays grouped
national form, pristine, with no check icon and no message: a prefilled
form does not claim verification it did not perform (inputs.md 4.7). An
invalid host-set value displays exactly as supplied (folded digits,
grouping applied only if it is digit-shaped), classified on first blur
or submit, never silently corrected and never replaced with empty: a
stale stored number must be visible to be fixable. While the user is
focused and dirty, host value sets are queued and applied on blur only
if the user did not change the value since focus (controlled contract,
11.3); the component never overwrites active typing.

## 6. Paste handling

Paste is where real numbers arrive: from SMS, chat, contacts, order
messages, often wrapped in text. The rules are bounded and identical for
keyboard paste, context-menu paste, and drag-drop text.

### 6.1 Single-candidate paste

If the pasted text, after digit folding, consists of one candidate
(digits, one leading `+`, separators) and nothing else, it is inserted
as the value, replacing the selection, then grouped. Prefix absorption
(5.2) applies immediately on paste, unlike typing, because there is no
caret-in-the-middle to protect: pasting `+8801712345678` into the
adorned field shows `01712 345678`, caret at end. A pasted value that
classifies invalid is still inserted whole and validated on blur, with
the specific code; paste never truncates to fit.

### 6.2 Embedded and multiple candidates

If the pasted text contains letters or other prose, the component scans
for candidate substrings matching the accepted BD forms (5.2) or, in
international mode, E.164 shapes, bounded by non-digit characters or
string edges. Scanning is extraction for display in a choice panel,
never silent insertion:

- Exactly one candidate: paste-choice panel (6.3) offers it.
- Two or more candidates: panel lists up to 3, in order of appearance;
  if more than 3 exist, the panel states the count found and lists the
  first 3, with manual typing as the path for the rest. Duplicates of
  the same canonical number collapse to one entry.
- Zero candidates: nothing is inserted, the prior value is preserved
  exactly, and a polite announcement plus inline notice (info kind, not
  error) states no number was found in the pasted text. The field is
  not marked invalid for a paste that changed nothing.
- A concatenated pair (22 digits, two mobiles with no separator) is two
  candidates only if it splits exactly into two accepted forms; the
  panel offers both and the user picks. It is never split silently and
  never accepted as one number.

Candidate scanning never runs on typed input, only on paste/drop events,
and the scanned text is discarded after the panel resolves: it is not
stored in the DOM, attributes, or events.

### 6.3 Paste-choice panel

Panel per section 2.5. Heading: "Use this number from the pasted text?"
(one candidate) or "Which number should we use?" (multiple). Each
candidate is a button, 44px minimum height, full panel width, showing
the grouped display form (full, because the user supplied it and must
distinguish candidates; masking would defeat the choice) with kind text
where relevant ("Landline" / "IP phone" suffix in `--bz-text-muted`
when the kind is not `bd-mobile`, so a refused kind is visibly refused
before choosing: choosing it inserts it and blur validation explains, or
the button is disabled with the reason where the purpose refuses the
kind outright — disabled-with-reason is the default). A final ghost
button "Cancel" dismisses without changing the value.

Focus: the panel does not steal focus on appearance; the input keeps
focus and a polite announcement states a choice is available below the
field. Tab order reaches candidate buttons after the input. Choosing a
candidate inserts it grouped, returns focus to the input with caret at
end, removes the panel, and announces the inserted grouped form.
Cancelling returns focus to the input, value untouched. Escape while
focus is inside the panel cancels. The panel has `role="group"` with
`aria-labelledby` to its heading; it is not a dialog and traps nothing.

## 7. International boundary

### 7.1 Where international is allowed

Only `account` and `contact`, and only when the host sets the
`international` boolean. Delivery, OTP, payout, and alternate are
BD-mobile-only by construction: a rider, an SMS route, and a mobile
banking account in this marketplace are Bangladeshi, and pretending
otherwise strands orders. Enabling `international` on a BD-only purpose
is ignored (the purpose matrix wins) and is a host defect the validator
flags in showcase code.

### 7.2 Possible, not valid

Without a numbering-plan library (zero dependencies, byte budget), the
component checks possibility only: leading `+`, country code 1-3 digits
not starting with `0`, total digits 7-15, national part at least 4
digits. A passing international number is kind `international`, validity
`valid` for form purposes, but no copy anywhere calls it valid,
verified, or correct; hint and confirmation copy say "Check the country
code and number carefully" and the host/server performs real validation.
Where the host supplies per-country length ranges in the country list
(7.3), a length outside the range for the chosen country is
`phone_wrong_length` with the range in copy; absent ranges, no length
claim is made.

A `+880` number entered in international mode is classified by the BD
rules (5.2) and must be a BD mobile for `account`, mobile or landline
for `contact`: choosing Bangladesh in the select does not loosen BD
rules.

### 7.3 Country select

Native `<select>` (inputs.md law 9), replacing the `+880` adornment:

- Options are host-supplied via the `countries` property: an array of
  `{ code, name, dialCode, minLength?, maxLength? }`, `code` an ISO
  3166 alpha-2 string used as identity, never displayed as a flag.
  Option label is text: name plus dial code, for example
  "Bangladesh (+880)". No flag glyphs, no emoji, no images.
- No data defaults: absent or empty `countries` with `international`
  set renders the field in BD mode with an info notice that
  international entry is unavailable, never an invented country list
  baked into the component (a baked list is stale data and byte weight;
  the host owns its market list). A host that wants a standard list
  ships it as data; docs may carry a reference list.
- No guessed default country: not from IP, locale, timezone, or
  `navigator.language`. The select starts on a placeholder option
  "Select country" unless the host sets `country` explicitly or the
  user picks. Submitting with digits entered and no country chosen is
  `phone_country_required` on the field, focus to the select.
- Geometry: at container width 360px and above, select and input share
  the shell row: select width 168px desktop, 132px at 360-599px, 1px
  divider, input flexes; the shell border wraps both, focus ring wraps
  the shell when either control is focused (section 8.3), and the
  select's own outline is suppressed inside the shell. Below 360px the
  select stacks above the input as its own 48px shell row with the same
  label/hint/message anatomy; stacking is by container query on the
  field, not viewport.
- The select is 16px text (iOS zoom rule applies to selects), chevron
  icon key `chevron-down` 20px at inline-end, 44px minimum target
  height in both layouts.
- Changing country reclassifies the current digits under the new
  country's rules on blur, never clears typed digits, and announces the
  change politely with the new dial code.

### 7.4 Refusal copy for BD-only purposes

An international-shaped entry in a BD-only purpose is
`phone_international_not_allowed`, with purpose-specific copy, for
example delivery: "Delivery needs a Bangladeshi mobile number starting
with 01. International numbers cannot receive rider calls." The value is
preserved; the component never strips the country code to force a fit.

## 8. States

State is the cross of interaction (pristine / dirty / touched /
submit-attempted) and validity (unchecked / validating / valid /
invalid / unknown / warning), per inputs.md section 9.2, plus the
component states below. Rendering derives only from this cross and the
host-driven attributes (`disabled`, `readonly`, `check-state`,
`confirming`, `loading`).

### 8.1 Rest, hover, focus

Rest: shell per 2.3, no status icon (pristine) or check icon (touched
and valid, 8.4). Hover (fine pointers only,
`@media (hover: hover) and (pointer: fine)`): border darkens one step
toward `--bz-text` via the alias-block hover literal; adornment and
status unchanged. Focus (any `:focus` on the input, text-entry rule):
border `--bz-focus-ring` 1.5px plus double ring
`box-shadow: 0 0 0 2px var(--_focus-inner), 0 0 0 4px var(--_focus-ring)`
(alias names per 12.1; token names `--bz-focus-inner` /
`--bz-focus-ring`). In international mode the ring wraps the whole
shell, including when the country select is focused. An invalid field
that gains focus keeps the danger family: border `--bz-danger`, ring
`--bz-danger` with the same inner separator; correction returns the
ring to focus colour immediately.

### 8.2 Invalid and warning

Invalid (after blur-check or submit only): border `--bz-danger` 1.5px
plus inset `box-shadow: inset 0 0 0 0.5px` in `--bz-danger` (weight cue
without layout shift), error icon + text in the message row,
`aria-invalid="true"` present only while invalid. No tint fill inside
the control. Warning: border unchanged, `warning-triangle` in status
zone and message row, `--bz-warning-text` copy, `aria-invalid` never
set, submission proceeds, warning excluded from the error summary.
Warnings defined here: `warn_alternate_same` (host-injected, 9.5),
`warn_unverified_number` (host check unavailable but flow may proceed),
`warn_landline_contact` (contact landline accepted, SMS will not reach
it, where the host flow sends SMS).

### 8.3 Valid (reward early)

Touched and valid: `check-disc` 18px `--bz-success` in the status zone,
border returns to rest (never green), no success text for routine
validity. The check appears mid-typing when a shown error clears.
Pristine prefilled valid values show no check. Success text exists only
for host check outcomes that inform beyond "fine" (8.7).

### 8.4 Validating and unknown

Host async check in flight (`check-state="checking"`): spinner arc 18px
in the status zone, `aria-busy="true"` on the input, previous message
preserved until the result lands. Timeout or host failure lands in
unknown: neutral rendering, no error, warning only if the user must act.
Unknown and unchecked render identically to rest.

### 8.5 Disabled

Native `disabled` on input (and select): background
`--bz-surface-muted`, border `--bz-border`, value and adornment
`--bz-text-muted` (value held at 3:1 minimum), cursor `not-allowed` on
desktop, no focus, skipped by validation, excluded from error summary,
value does not submit. A disabled field the user might expect to use
carries a host reason in the hint ("Number locked while an order is in
transit"). Silent dead fields are banned.

### 8.6 Readonly and masked display

`readonly`: background `--bz-surface-inset`, border `--bz-border-strong`
1px solid, value full `--bz-text`, selectable and copyable, submits,
never shows an error. With `masked` also set, the value renders masked
per 4.3 and is not selectable as digits (selection copies the masked
string; the real digits are not in the DOM text). Masked without
readonly is ignored: an editable field always shows what is being
edited. A stored value that is now invalid renders readonly without
field error; staleness is a section warning with an Edit action, host
composition.

### 8.7 Host check states

`check-state` closed enum: `unchecked | checking | matched | mismatch |
unavailable`. It renders host async results; it never changes format
validity.

| State | Rendering | Blocks submit |
|---|---|---|
| `unchecked` | Rest; no claim | No |
| `checking` | Spinner (8.4), `aria-busy` | Host decides; component does not block |
| `matched` | `check-disc` + success text from `check-label` (host string, e.g. account-holder name for payout, shown exactly as host supplied) | No |
| `mismatch` | Warning icon + `check-label` text; for payout this is the account-name mismatch the user must resolve | Host decides via external error (9.5); component alone does not block, because mismatch severity is a host policy |
| `unavailable` | Neutral or `warn_unverified_number` where the host sets it | No |

Stale results are the host's sequence-token responsibility; the
component renders the latest attribute value and ignores none. Changing
the number after a `matched` result resets rendering to `unchecked`
immediately on input: a check result never survives an edit to the
number it checked. This reset is component-owned and non-negotiable.

### 8.8 Confirmation beat

`confirming` boolean, host-set, meaningful for `otp` and `account`
change flows. Renders the transient panel (2.5) with: heading "Check
this number", the full grouped display form at 20px/600 tabular
`--bz-text` on its own line (LTR island), purpose copy ("A code will be
sent by SMS to this number."), primary button "Send code" (label
overridable via `confirm-label`), ghost button "Edit number". The input
becomes readonly while confirming. Focus moves to the panel heading
(`tabindex="-1"`) on appearance, because the host has advanced the flow;
"Edit number" removes the panel, restores editability, and returns
focus to the input with the value selected. "Send code" emits
`bz-phone-confirm` (11.4) and the host removes `confirming` and advances;
the component sends nothing. If the value is invalid when `confirming`
is set, the panel does not render and validation shows the field error
instead: confirmation of an invalid number is a host bug made visible,
not a state.

### 8.9 Loading and unavailable

`loading` boolean (host prefill in flight): shell renders with spinner
in the status zone, input disabled, `aria-busy="true"`, placeholder
empty. No skeleton digits, no fake number, no shimmer inside the shell.
`loading` past a host timeout is the host's error state to render;
the component never times out on its own.

Unavailable: absent/invalid `purpose`, or `international` with an
unusable country list and no BD fallback possible, renders label (host
`label` or the generic "Mobile number"), a disabled shell with empty
value, and an info message "This field is unavailable." It emits no
events, submits no value, and is excluded from validation. It never
guesses a purpose to become usable.

### 8.10 Autofill

Autofill background override is permitted only to restore
`--bz-surface` and must not remove invalid/focus borders. An autofilled
value is classified on blur like typed input; autofill of a full
`+880...` form into the adorned field absorbs on blur (5.2) and is
never rejected for containing the country code. `autocomplete` tokens
per purpose (section 3) are the contract; wrong autocomplete is a
defect equal to a wrong label.

## 9. Validation behaviour and error catalog

### 9.1 Timing

Inputs.md section 9.1, applied exactly: typing pristine, no validation;
blur validates (fields the user entered content into; tabbing through an
empty required field paints nothing until submit, unless dirtied and
emptied); after an error shows, revalidate on every input and clear the
moment valid; warnings revalidate on input; submit validates all
including untouched; reset returns to pristine/unchecked with initial
value. Async host checks are issued by the host on commit, debounced by
the host; the component's part is `check-state` rendering and the
edit-reset rule (8.7).

### 9.2 Rule priority (first failure wins the message row)

1. `required` (empty required field, at submit or dirtied-and-emptied
   blur).
2. `phone_invalid_characters`.
3. `phone_country_required` (international mode, digits present, no
   country chosen).
4. `phone_trunk_after_country`.
5. Kind refusals: `phone_landline_not_allowed`,
   `phone_ip_not_allowed`, `phone_short_code`,
   `phone_international_not_allowed`.
6. `phone_bad_third_digit`.
7. `phone_wrong_length` (with `{expected}`; too short and too long share
   the code, copy differs by direction via params).
8. Host external errors (9.5).

One message at a time. Fixing the shown rule may reveal the next; that
is preferable to a stack of complaints.

### 9.3 Copy templates (en defaults; catalog keys)

Copy is resolved from codes through the strings catalog; codes are
stable API, copy is not. Templates are whole strings with named
placeholders, never concatenated fragments. `{label}` is the field's
label so summary wording stands alone and matches field wording exactly
(inputs.md 8.1 identical-wording law).

| Code | Template (en) |
|---|---|
| `required` | "{label} is required." |
| `phone_invalid_characters` | "{label} must use digits only, starting with 01." (payout: "starting with 01" retained; the noun is the label) |
| `phone_country_required` | "Select the country for this number." |
| `phone_trunk_after_country` | "Remove the 0 after +880. {label} should read +880 1XXX XXXXXX." |
| `phone_landline_not_allowed` (delivery) | "This looks like a landline. Delivery needs a mobile number starting with 01 so the rider can call you." |
| `phone_landline_not_allowed` (otp/account/payout/alternate) | "This looks like a landline. Enter a mobile number starting with 01." (payout noun: "account number") |
| `phone_ip_not_allowed` | "Numbers starting 096 are internet phone numbers and cannot receive {smsOrCalls}. Enter a mobile number starting with 01." where `{smsOrCalls}` is "text messages" for otp/account, "rider calls" for delivery/alternate, "mobile banking" for payout |
| `phone_short_code` | "This is a service or helpline number. Enter a mobile number starting with 01." |
| `phone_international_not_allowed` | Per purpose, section 7.4 pattern |
| `phone_bad_third_digit` | "Mobile numbers start 013 to 019. Check the third digit of {label}." |
| `phone_wrong_length` (short) | "{label} must be 11 digits starting with 01. It is currently {count} digits." |
| `phone_wrong_length` (long) | "{label} must be 11 digits starting with 01. Remove the extra digits." |
| `warn_alternate_same` | "This is the same as the first number. Add a different number, or leave this empty." |
| `warn_unverified_number` | "We could not check this number. You can continue; we will confirm by SMS." |
| `warn_landline_contact` | "Landline numbers cannot receive text messages." |

`{count}` is the folded digit count, Latin digits, tabular. No template
contains the typed number, an operator name, or a claim about the
network. Bangla templates live in the strings catalog under the same
keys, reviewed, not machine-guessed; the showcase catalog completeness
check (15.5) fails if a key lacks a Bangla string.

### 9.4 Enumeration honesty (account purpose)

For `purpose="account"`, host check results must not reveal whether a
number is registered to anyone who has not proven control of it. The
component's part: it provides no `registered`/`not-registered` check
state, no copy template for either, and `check-label` for account is
documented as generic-only ("We could not continue with this number.")
in unauthenticated flows. Authenticated number-change flows may be
specific; that judgement is the host's, recorded here so the generic
default is a decision, not an oversight.

### 9.5 Host-injected messages

`external-error-code` and `external-warning-code` accept codes from the
closed catalog (section 9.3 plus host codes `phone_not_registered`,
`phone_already_registered`, `phone_rate_limited`, `phone_name_mismatch`,
each with catalog copy and the enumeration rule of 9.4). An external
error renders exactly like a field error (border, icon, summary entry)
and clears on the next input event that changes the value, because the
host result no longer describes the edited number. Unknown codes render
nothing and are a host defect; the component never renders a raw code
string to the user. Cross-field rules (alternate equals primary) arrive
through this channel; the component holds no reference to sibling
fields.

## 10. Privacy and never-log-detail contract

The number is personal data and, for payout, a financial identifier.
Rules, in force for component and host alike:

Component guarantees:

- No `console.*` call in the file, at any level, including error paths.
  Validator-enforced (15.5).
- The `bz-phone-input` event detail contains no digits (11.4). The
  commit event carries the canonical value because the host needs it to
  function; it is the designated sensitive payload and its documentation
  carries the never-log warning.
- The component never writes the value to a host-element attribute,
  `dataset`, `title`, `aria-label`, or storage. `value` as an attribute
  is accepted only as initial prefill markup; after upgrade the
  component removes no host attribute but never updates it, and docs
  warn hosts that server-rendered prefill puts the number in page HTML
  and any HTML-logging pipeline.
- Error, warning, and announcement copy never echoes the full number;
  masked form (4.3) is the most any message shows.
- Paste-scanned text is discarded after resolution (6.2); rejected
  candidates do not persist in the DOM.
- No network call, no beacon, no third-party anything. Zero
  dependencies, single file.
- `spellcheck="false"`, `autocapitalize="off"`, `autocorrect="off"` on
  the input, so the number is not sent to spelling services or
  dictionary learning where the platform honours these.

Host obligations (stated in the component README entry and showcase API
panel, because the component cannot enforce them):

- Never log event detail, form submissions containing the field, or
  request bodies with the number, at any verbosity, including error
  trackers and session replay; mask in replay tools or exclude the
  field.
- Never put the number in a URL, query string, or path (guest order
  lookup included), in analytics properties, or in push/SMS copy beyond
  the masked form, except the OTP message itself to that number.
- Store canonical E.164; display masked by default (4.3); full display
  only in the owner's authenticated editing/confirmation context.
- Rate-limit OTP sends per number/IP/device/prefix and cap spend, per
  the OTP journey directive; the field's job ends at commit.

## 11. API (Phase 1 grammar)

Closed attribute types, one copied parser per type, invalid renders
unavailable/empty and never a default choice. Every attribute has a
camelCase property. Pre-upgrade property capture applies. Named slots
only; internals private.

### 11.1 Attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `purpose` | `purpose` | enum: delivery, otp, account, payout, contact, alternate | none (required; absent/invalid renders unavailable) | Section 3 matrix |
| `name` | `name` | string | none | Form field name; absent means no form submission entry |
| `value` | `value` | string | empty | Initial prefill (attribute) / controlled value (property). Any accepted form (5.5). Never reflected back to the attribute |
| `required` | `required` | boolean, presence-only | absent = optional, stated in label | Section 2.2 |
| `disabled` | `disabled` | boolean, presence-only | absent | Section 8.5; form-disabled callback mirrors it |
| `readonly` | `readonly` | boolean, presence-only | absent | Section 8.6 |
| `masked` | `masked` | boolean, presence-only | absent | Masked display, readonly only (8.6) |
| `international` | `international` | boolean, presence-only | absent | Enables country select for account/contact (7.1) |
| `country` | `country` | string, ISO alpha-2 | none (no guessed default) | Selected country identity; must exist in `countries` or renders unselected |
| `size` | `size` | enum: compact, default, large | `default` (presentational, permitted) | 44 / 48 / 52px shell |
| `label` | `label` | string | purpose default (3) | Label override; empty string is invalid and falls back to purpose default, never to no label |
| `hint` | `hint` | string | purpose default (3) | Hint override; empty string suppresses the hint row deliberately |
| `placeholder` | `placeholder` | string | `01XXX XXXXXX` | Shape pattern only; host values that look like subscriber numbers are a host defect |
| `autocomplete` | `autocomplete` | enum: tel-national, username, off | per purpose (3) | Closed set; other values ignored to purpose default |
| `check-state` | `checkState` | enum: unchecked, checking, matched, mismatch, unavailable | `unchecked` | Section 8.7 |
| `check-label` | `checkLabel` | string | none | Host result text for matched/mismatch; rendered as text, never HTML |
| `external-error-code` | `externalErrorCode` | enum, section 9.5 catalog | none | Host-injected error |
| `external-warning-code` | `externalWarningCode` | enum, section 9.3 warnings | none | Host-injected warning |
| `confirming` | `confirming` | boolean, presence-only | absent | Confirmation beat (8.8) |
| `confirm-label` | `confirmLabel` | string | "Send code" | Primary button label in the beat |
| `loading` | `loading` | boolean, presence-only | absent | Section 8.9 |
| `locale` | `locale` | string, BCP 47 | resolution chain: attribute, ancestor `lang`, document `lang`, English | String catalog + line-height rules; numerals for the value stay Latin regardless |
| `entity-id` | `entityId` | string | none | Host identity echoed first in every event payload; never the number |

Properties without attributes: `countries` (array, 7.3; JSON attribute
form is not offered, because a country list in markup invites stale
copies), `strings` (catalog object overriding copy by key; whole
templates with named placeholders), `validity` (read-only snapshot
`{ valid, code, kind }`, no digits), `canonicalValue` (read-only,
canonical string or `null`; sensitive, documented never-log).

No attribute accepts raw SVG, HTML, or an icon name for adornments: the
adornment is fixed text and status icons are fixed keys (section 13).
There is no `icon` attribute.

### 11.2 Slots

One named slot: `help`, for host disclosure content (for example a
"Why do we need this?" expander) rendered below the message row. Slotted
content is host-owned, must not contain a second phone input, and is
excluded from the field's describedby. No other slots; label, hint,
adornment, and message are not slottable, so anatomy cannot drift.

### 11.3 Controlled contract

The host owns the committed value. The component owns the editing
buffer. Commit points: blur with a changed value, and form submit.
On commit the component emits `bz-phone-change` with the canonical value
(or `null` when empty/invalid) and updates form value and validity. The
host may accept (set `value` to the canonical form; display unchanged),
transform, or reject by setting `value` back; rejection while the field
is unfocused redisplays the host value immediately, rejection during
focus is queued per 5.5. No-op suppression: committing an unchanged
canonical value emits nothing. Typing emits `bz-phone-input` (no digits)
for hosts that enable/disable a continue button by completeness;
completeness is `digitCount` and `validity` shape, never the digits.

### 11.4 Events

Grammar `bz-entity-verb`, literal names, `bubbles: true`,
`composed: true`. Identity first and unlocalised in every payload.
Cancelable only where the host may veto; none of these are cancelable,
because none is a vetoable intent (the host vetoes by controlled value,
11.3).

| Event | When | Detail |
|---|---|---|
| `bz-phone-input` | Every input event that changes the buffer | `{ entityId, purpose, digitCount, complete }` — no digits, no value, safe to log |
| `bz-phone-change` | Commit (blur/submit) with changed canonical value | `{ entityId, purpose, value, kind, valid, code }` — `value` canonical or `null`; sensitive, never log. No `previousValue`: the previous number is equally sensitive and the host already holds it (conflict C4) |
| `bz-phone-confirm` | Confirmation beat primary activated | `{ entityId, purpose }` — the host already holds the value from commit; the event carries no digits |
| `bz-phone-edit` | Confirmation beat "Edit number" activated | `{ entityId, purpose }` |
| `bz-phone-paste-choice` | Paste panel resolved | `{ entityId, purpose, outcome }` where outcome is `used`, `cancelled`, or `none-found`; candidate digits are not in the payload |

Paired-emission ordering: on blur commit, `bz-phone-change` fires before
the native `change` semantics the host observes through form value;
`bz-phone-input` never fires for host-set values, paste-choice
insertion fires one `bz-phone-input` after insertion, and reset fires
none. There is no event for validation alone; validity rides the change
payload and the `validity` property.

### 11.5 Form association and methods

`static formAssociated = true`, `attachInternals()`. Form value is the
canonical E.164 string when valid, empty string otherwise (an invalid
number is never submitted as if it were data; hosts running `novalidate`
read `canonicalValue`/`validity` and decide). `setValidity` anchors to
the internal input with the catalog message; flags: `valueMissing` for
`required`, `customError` for all phone codes, `typeMismatch` never
(the native tel type performs no validation theatre).
`formResetCallback` restores initial value and pristine state;
`formDisabledCallback` mirrors disabled; `formStateRestoreCallback`
restores the canonical value through the 5.5 path. Where
`ElementInternals` is unavailable, the component renders, validates
visually, and emits events; it never throws.

Methods: `focus()` (delegates to input; to the select when
`phone_country_required` is the current error), `validate()` returns
`{ valid, code, kind, value }` and renders the error as submit would
(`value` sensitive, never log), `reset()` to initial/pristine,
`select()` selects the buffer. Delegates-focus is on (single primary
control; in international mode focus lands on the input unless the
country error directs it to the select).

## 12. Themes, motion, language, layout

### 12.1 Tokens consumed (names only)

One alias block maps semantic tokens to private `--_*` names with light
literals and a dark override; body CSS uses aliases with no fallbacks.
Values are taken from the canonical colour tables at apply time.

Colour: `--bz-surface`, `--bz-surface-inset`, `--bz-surface-muted`,
`--bz-text`, `--bz-text-muted`, `--bz-border`, `--bz-border-strong`,
`--bz-primary`, `--bz-on-primary`, `--bz-primary-soft`,
`--bz-primary-text`, `--bz-focus-ring`, `--bz-focus-inner`,
`--bz-danger`, `--bz-danger-text`, `--bz-danger-tint`, `--bz-warning`,
`--bz-warning-text`, `--bz-warning-tint`, `--bz-success`,
`--bz-success-text`, `--bz-success-tint`.

Non-colour: `--bz-radius`, `--bz-control-height`,
`--bz-control-height-compact`, `--bz-space-label-gap`,
`--bz-space-message-gap`, `--bz-space-field-gap`, `--bz-font`,
`--bz-motion-fast`, `--bz-motion-ease`. Where a non-colour token name is
still under seat-85 reconciliation, the alias block is the single place
that changes; geometry in this spec is stated in px so reconciliation
cannot silently resize the field.

### 12.2 Dark

Dark values arrive by precedence: host theme attribute, host tokens, OS
`prefers-color-scheme`; the alias block carries the dark media query so
a standalone component renders dark correctly. `color-scheme` is set on
`:host` with the same precedence, driving the native select popup and
autofill. State separation in dark follows the colour-dark spec:
border-strong lightens to hold 3:1, semantic text tokens lighten to
4.5:1, primary stays bluer and darker than success, warning is never
marigold. The adornment, divider, and status icons take the same tokens
as light; no dark-only element appears or disappears.

### 12.3 Forced colors

A forced-colors block is mandatory; `forced-color-adjust: none` is
banned on every element of this component.

| Element | Forced-colors rendering |
|---|---|
| Shell | Background `Field`, border 1.5px solid `FieldText` |
| Input text / placeholder | `FieldText` / `GrayText` |
| Adornment `+880`, divider | `FieldText` text; divider `GrayText` |
| Focus | `outline: 2px solid Highlight; outline-offset: 2px` on the shell, in addition to the ring where it renders; shadow is platform-stripped, outline is the guarantee |
| Invalid | Border 2px solid `FieldText` plus error icon and text (weight + text carry it; `MarkText`/`LinkText` not used for errors) |
| Warning / valid | Icon shape + message text; status icon `currentColor` mapped by platform |
| Disabled | Text, adornment, border `GrayText` |
| Readonly | Border `GrayText`, text `FieldText` |
| Country select | `Field`/`FieldText`, chevron `currentColor` |
| Transient panel | Background `Canvas`, border 1.5px `FieldText`; buttons per buttons.md forced-colors rules |
| Masked value | `FieldText`; asterisks are text and survive |

### 12.4 Bangla and RTL (LTR island)

- Label, hint, message, panel, and button text follow page direction
  and resolved locale. Bangla line-height 1.6 for label/hint/message/
  panel body; letter-spacing never applied to Bangla or Arabic-script
  text; label and hint wrap without truncation at 320px (two-line hint
  budget is measured in Bangla as well as English).
- The control row (adornment, select, input, status zone) is
  `dir="ltr"` with `unicode-bidi: isolate`, in RTL pages exactly as in
  LTR: `+880` stays at the visual left, digits read left to right,
  grouping space position is unchanged, caret movement is LTR. This
  matches the OTP group law; a phone number's reading order is not
  negotiable by page direction.
- The message icon sits at inline-start and therefore flips side in
  RTL; the status icon inside the LTR island does not move. Directional
  icons: none of this component's keys flip (`phone`, `check-disc`,
  `error-cross`, `warning-triangle`, `info`, `chevron-down` are
  non-directional in the registry).
- Logical properties everywhere outside the island; inside the island,
  physical properties are permitted and documented as the bidi exception
  (inputs.md law 11).
- Mixed-direction content in templates (a host `check-label` name inside
  a sentence) is wrapped in `<bdi>` by the template renderer.
- Digits in the value, count param, dial codes, and masked forms are
  Latin tabular in every locale and numeral setting. Prose counts
  elsewhere on the page may be Bengali; this field's digits are data,
  not prose.

### 12.5 Motion

Border/background/shadow transitions at `--bz-motion-fast` with
`--bz-motion-ease`. Spinner rotates by transform; under
`prefers-reduced-motion: reduce`, durations collapse to 0ms, the spinner
is a static arc, panel appearance is instant, and end states are
identical. No shake on error, no flying elements, no success pop: the
check icon appears, it does not animate in. Focus ring is never
animated.

### 12.6 Mobile and desktop layout

The field is full width of its column at every size; container queries
on the field own the only internal breakpoint (360px, country select
stacking, 7.3; panel action stacking, 2.5). There is no desktop-specific
anatomy: same shell, same 16px value, same targets. Desktop differences
are hover (8.1) and cursor only. In two-column form rows the field
keeps its full anatomy in its column and the row collapses below 480px
container width (host form rule, inputs.md 2.1). One-hand checkout:
the field, its message, and the paste/confirm actions are all reachable
without horizontal scroll at 320px, and the confirmation primary button
is never covered by a sticky bar because the panel is in flow and the
host's scroll-padding accounts for sticky chrome.

## 13. Icons (keys only)

Closed key set for this component; bodies come from the icon manifest,
24x24 viewBox, 1.8 stroke, round caps/joins, `currentColor`,
`aria-hidden="true"`, `focusable="false"`. Unknown keys are impossible
by construction: the host cannot supply an icon.

| Key | Where | Size |
|---|---|---|
| `check-disc` | Valid status; success message | 18px status, 16px message |
| `error-cross` | Error message (R3 octagon, outline only) | 16px |
| `warning-triangle` | Warning status and message | 18px status, 16px message |
| `info` | Neutral notice message | 16px |
| `chevron-down` | Country select | 20px |
| `phone` | Optional leading glyph in confirmation panel heading only, never inside the shell | 20px |

The validating spinner is the loading spec's custom arc, referenced as
the proposed `spinner` key; until the manifest ratifies it, the applier
inlines the arc path from the loading spec and the manifest drift check
records the debt. No filled variants are used. No icon carries meaning
alone; each is paired with text or with a state the text describes.

## 14. Accessibility

- Name: visible label is the accessible name via native association;
  label-in-name holds (voice control: saying the label focuses the
  field). The adornment injects no name text. Required state is native,
  not read from the asterisk.
- Description: hint always in `aria-describedby`; message id joins only
  while a message exists. The hint's format sentence is how a screen
  reader user learns the `+880` expectation, since the adornment is
  hidden from AT.
- Invalid: `aria-invalid="true"` only while invalid, removed otherwise.
  Error summary integration per inputs.md 8.1: identical wording, focus
  to summary on submit, summary link focuses the input across the
  shadow boundary via `focus()`, live repair as errors clear, title
  prefix owned by the summary.
- Live regions: one polite region per component, rendered once, mutated
  in place, clear-then-set for repeats. Announcements, closed list:
  error cleared after submit-attempt ("{label} fixed"), paste choice
  available, candidate inserted (grouped form), no number found in
  pasted text, country changed (name + dial code), check result landed
  (`check-label` text), confirmation beat appeared (heading focus is
  the announcement; no duplicate live message). No per-keystroke
  announcements; digit folding is silent; grouping is silent.
- Value reading: the grouped display form is what AT reads; the space
  in `01XXX XXXXXX` gives a natural chunk boundary. Masked read-only
  values carry an accessible name spelling the mask: template
  "{label}, ending in {last3}" (payout: "{label}, ending in {last2}"),
  so asterisks are not read as a digit string.
- Keyboard: Tab reaches input (and select first in international mode,
  DOM order), then panel buttons when present. Escape cancels the paste
  panel from inside it; Escape in the input does nothing (no clear
  behaviour to trigger). Enter follows native form submission; the
  component never traps Enter. `enterkeyhint` is host-set by form
  position (`next` mid-form, `done`/`send` last); the component sets
  none itself.
- Targets: shell 44px minimum height in every size; panel buttons 44px;
  country select 44px; label tap focuses the input. Status icons are
  not targets.
- Contrast: all text pairs from the canonical matrix (label/hint/value/
  message on surface and inset), border-strong 3:1 non-text, focus
  double ring visible on surface, muted, inset, and photographic
  backgrounds by its near-opposite luminance pair.
- Zoom/reflow: at 200% zoom and 320px width the field reflows without
  horizontal scroll, hint and message wrap, panel actions stack; the
  value may scroll inside the input only below 320px effective width.

## 15. Acceptance checks (measurable)

All checks run in CI; none is a visual opinion. "Vector" checks share
one data file consumed by both `bz-phone-field` and `bz-address-form`
tests, so the duplicated core cannot drift silently.

### 15.1 Normalisation vectors

- Every row of sections 5.2, 5.4, and 4.1 as input/output assertions:
  canonical value, kind, validity, error code. Minimum 40 vectors,
  including Bengali, Arabic-Indic, Extended Arabic-Indic, and fullwidth
  renderings of the same number, separator variants, trunk-after-country,
  third-digit, landline, 096, short-code, and international shapes.
- Property check: for every accepted vector, normalising the canonical
  output again yields the identical canonical value (idempotence), and
  display grouping of the canonical value round-trips to the same
  canonical value.
- Operator honesty check: all third digits 3-9 with identical tails
  produce identical validity, kind, copy, and rendered DOM except the
  digit itself. No operator string from the banned list (15.5) appears
  in the component or its showcase entry.

### 15.2 Interaction behaviour

- Caret tests: typing 11 digits yields grouped display with caret after
  the last digit; inserting a digit mid-number keeps caret by digit
  index; Backspace after the grouping space deletes the preceding digit;
  folding a Bengali digit mid-string moves neither caret nor selection.
- Timing tests: no error node exists during first entry of an invalid
  value; blur creates it; one correcting keystroke removes it and shows
  the check; submit with untouched empty required field shows
  `required` and summary entry with identical wording.
- Paste tests: single candidate inserts absorbed and grouped; prose
  with one candidate opens the panel and inserts nothing until chosen;
  prose with two candidates lists both, duplicates collapsed; prose
  with none preserves the prior value byte-for-byte and announces;
  22-digit concatenation offers the split as a choice, never inserts.
- Check-state test: `matched` rendering disappears on the first input
  event that changes the number.
- Confirmation test: `confirming` with invalid value renders no panel;
  with valid value, focus lands on the panel heading, Edit returns
  focus to the input with value selected, Send emits `bz-phone-confirm`
  with no digits in detail.

### 15.3 Events, form, privacy

- Payload assertions: `bz-phone-input` detail contains no digit
  characters in any value; `bz-phone-change` value is canonical or
  `null`; no event detail contains the raw typed string.
- Form test: inside a host form, valid field submits canonical E.164
  under `name`; invalid field blocks submission with validity message
  equal to the field error; reset restores initial value and pristine
  state; disabled field submits nothing.
- DOM audit after typing a number: host element attributes, `dataset`,
  and `title` contain no substring of the number; storage APIs are not
  called (instrumented); no network request originates from the
  component.

### 15.4 Layout, theme, language

- Screenshot matrix: container widths 320, 360, 768, 1440; light and
  dark; English and Bangla labels/hints; LTR and RTL page direction;
  states rest, focus, invalid, warning, valid, disabled, readonly
  masked, paste panel, confirmation panel, international inline and
  stacked. Assertions: no horizontal overflow, value fully visible at
  320, adornment at visual left in RTL, message icon flipped in RTL,
  hint within two lines at 360 in both languages.
- Forced-colors emulation: shell border, focus outline, invalid weight
  cue, and panel boundary present per 12.3; computed
  `forced-color-adjust` is not `none` on any shadow element.
- Reduced-motion emulation: transition durations compute to 0ms,
  spinner has no animation, end states pixel-equal to motion-on end
  states.
- Contrast: token pairs consumed (12.1) pass the canonical matrix in
  light and dark; the component introduces no new colour pair.

### 15.5 Static validator rules

- Zero emoji in file and showcase entry (grapheme scan); no flag glyphs.
- No raw hex, `rgb()`, or `hsl()` outside the alias block; no
  `--bz-p-*` primitive reference; no fallback values in body CSS.
- No `console.` anywhere; no `localStorage`/`sessionStorage`; no
  `fetch`/`XMLHttpRequest`.
- Banned strings in component and showcase copy: operator brand names
  (the validator holds the list; this spec does not print it into a
  design file that showcase copy might quote), "valid number" applied
  to international, placeholder patterns matching `01[3-9]\d{8}`.
- Icon keys referenced are exactly the closed set in section 13;
  unknown-key fallback is unreachable code and its presence fails.
- Bangla catalog completeness: every code in 9.3 and every purpose
  label/hint has a Bangla string; missing key fails CI.
- Byte budget: component file within the 4.5KB gzip tier (form
  component with normalise core); the address-form compact core within
  its existing tier. Overrun is reported with the vector suite still
  green, never by cutting vectors.

## 16. Conflicts and the side taken

- C1. Token names: inputs.md uses `--bz-danger-soft`,
  `--bz-warning-soft`, `--bz-success-soft`, and `--bz-focus-ring-outer`;
  the canonical colour tables name `--bz-danger-tint`,
  `--bz-warning-tint`, `--bz-success-tint`, `--bz-focus-inner`.
  Side taken: canonical colour names win (design-integration ruling);
  section 12.1 uses tint/inner names. Seat 85 owns the final alias
  reconciliation; the alias block absorbs any rename.
- C2. Grouping: inputs.md 9.5 allows 4-6 trunkless or 5-6 with trunk.
  Side taken: both, by phase — 4-6 while typing trunkless, 5-6 national
  display after absorption (4.2, 5.3). Tail group of 6 is invariant.
- C3. `purpose` required with no default vs convenience default of
  delivery. Side taken: no default (Phase 1 no-data-defaults grammar);
  absent purpose renders unavailable (8.9). A guessed purpose would
  silently apply wrong allowed-kinds and wrong promises.
- C4. Event grammar says change events carry `value` and
  `previousValue`; never-log-detail says sensitive payloads are
  minimised. Side taken: no `previousValue` on `bz-phone-change`
  (11.4). The host already holds the previous value; echoing it doubles
  the sensitive surface for no function.
- C5. Account autocomplete: inputs.md table allows `username` or
  `tel-national`. Side taken: closed host choice, default
  `tel-national` (section 3); the component cannot know whether the
  number is the credential, and guessing `username` pollutes password
  managers on non-credential forms.
- C6. Clear button: search/coupon fields have one (inputs.md 6.3).
  Side taken: no clear button here; status zone is non-interactive
  (2.3). Accidental loss cost and target crowding at 320px outweigh
  the convenience for an 11-digit value.
- C7. International validation depth: full numbering-plan validation
  vs possible-only. Side taken: possible-only (7.2), with host-supplied
  length ranges as the only tightening. Zero dependencies and the byte
  budget forbid a plan library, and claiming validity we cannot check
  would break honesty law 6.
- C8. Full number in confirmation beat vs masking everywhere. Side
  taken: full grouped display in the beat and the editing field,
  masked on every later surface (4.3). The beat exists so the user can
  catch a wrong digit before a code is sent; masking it would defeat
  its purpose, and the user just typed the number.
- C9. Paste extraction: silent insertion of a found candidate (fast)
  vs choice panel (safe). Side taken: choice panel always for embedded
  candidates (6.2), even a single one. A sentence can contain someone
  else's number; only the user knows whose it is.
- C10. Placeholder example: a realistic example number aids format
  learning but is a real subscriber's number. Side taken: pattern
  placeholder `01XXX XXXXXX` (2.3); format teaching lives in the hint.
- C11. Landline classification without an area-code table: embedding
  the table (bytes, staleness) vs shape-only classification. Side
  taken: shape-only (4.1), acceptance only for `contact`, no claim
  that an area code exists. If a future seat embeds the table, kind
  semantics do not change.
- C12. Form value for invalid numbers: submit raw typed digits (native
  tel behaviour) vs empty. Side taken: empty with validity error
  (11.5). Submitting a known-invalid number as data invites hosts to
  store it; `novalidate` hosts read `validity` explicitly.

## 17. Migration notes for appliers

1. Fix the `address-form` inversion first, with the 5.4 vectors as
   failing-then-passing tests, before building `bz-phone-field`. The
   bug is live in the current validator; the new component is not a
   reason to delay the fix.
2. Extract the normalise core as text, then copy it into both files;
   the shared vector file is the contract. Do not create a shared
   runtime module: single-file, zero-dependency law stands.
3. Register `bz-phone-field` in the showcase under Forms and
   Verification, with curated state presets (each purpose, landline
   refusal, 096 refusal, paste choice, confirmation, masked readonly,
   international stacked/inline, unavailable) and the honest demo-data
   charter: pattern placeholders, no realistic subscriber numbers,
   simulated check states labelled as simulated.
4. Address-form's phone row becomes a composition of this field's
   anatomy in the redesign; until that applier lands, its compact core
   plus specific messages (9.3) are the minimum acceptable state.
5. The registry/manifest gains one component and the `spinner` icon-key
   debt (section 13) is recorded for seat 85/97 reconciliation.
