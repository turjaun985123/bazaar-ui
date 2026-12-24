# BazaarUI redesign — bz-otp-input and bz-verification-panel specification

Seat 59, Phase 2 (designer). Status: design spec only. No product code
is shipped by this document; Phase 3 appliers implement it in the
single-file components and prove it in CI.

Scope: the redesign of the existing `bz-otp-input` (digit boxes) and
the proposed new `bz-verification-panel` (the composed journey around
the boxes: purpose copy, destination confirmation, send, resend
ladder, attempt limits, expiry, lockout). `bz-phone-field` is a
sibling spec that had not landed when this seat ran; section 16.6
records the boundary assumed here and what must be reconciled when it
lands.

Inputs honoured: `docs/redesign/research-integration.md` (OTP
journeys, event audit, privacy classes, keyboard/RTL law),
`docs/redesign/design-integration.md` (canonical colour source,
batch rulings), `design/inputs.md` (field shell, message rows, error
codes, section 9.8 OTP boundary), and the foundation specs for
spacing, radius, typography, motion, focus/forced-colors, buttons,
and status icons. Token values are never restated here: canonical
colour values live in `colour-light.md` / `colour-dark-cvd.md`, and
this spec names tokens only. Icons are named by key only; path data
lives in the icon specs and the manifest.

## 0. The honesty and privacy law for these components

1. **OTP is risk-based only.** A one-time code is a cost, a delay,
   and an attack surface. The panel exists for exactly the closed
   purpose set in section 2. It is never rendered for browsing,
   cart, or normal guest cash-on-delivery checkout. The host decides
   that a risk signal fired; the component never decides, never
   invents a reason, and never claims fraud was detected.
2. **No data defaults, ever.** Code length, destination label,
   channel, sent time, expiry time, resend-available time, attempts
   remaining, sends remaining, and purpose are host-supplied facts.
   Absent or invalid, the affected line or control does not render
   and no substitute value is fabricated. There is no default length
   of 6, no default 30-second cooldown started at mount, no default
   attempt count, and no default destination. The one mechanical
   exception class (presentational timers such as auto-remask) is
   named where it occurs and carries no factual claim.
3. **Server timestamps, never client invention.** Every countdown
   derives from a host-supplied server instant (section 7.3). A
   cooldown is never started by a click, a mount, or a guess. "Code
   sent" copy renders only after the host confirms the send with a
   `sent-at` instant; before that the panel says it is sending.
4. **The code is Class D sensitive transient data.** Memory only.
   Never reflected to an attribute, never persisted, never placed in
   a URL, never logged, never rendered into a toast, title, or
   analytics payload. Shadow DOM is not a privacy boundary and the
   docs must say so. The change event carries length only; the code
   itself leaves the component exactly once per completion or
   explicit submit, in a detail marked never-log (section 11.4).
5. **Controlled state.** Verification status, send status, error
   code, attempts, and deadlines are host-owned. The component
   emits intents (send, resend, verify, change destination, cancel)
   and renders what the host feeds back. It never decrements an
   attempt counter, never declares success, and never unlocks
   itself. The single derived transition is expiry rendering from a
   host-supplied server instant with a host-supplied clock offset
   (section 7.4); even there the host remains the authority on
   whether a submitted code is accepted.
6. **Never-share copy is mandatory, not decorative.** Every
   awaiting-code state states that the code must not be shared with
   anyone, including anyone claiming to be support staff, and that
   the marketplace will never ask for it by phone or message. This
   line cannot be removed by a strings override that empties it;
   hosts may reword it, not delete it (section 5.4).
7. **Distinct failures stay distinct.** Wrong code, superseded code
   (an older code after a resend), expired code, locked, rate
   limited, send failed, and channel unavailable are different error
   codes with different copy and different recovery actions
   (section 8). Collapsing them into "invalid code" is a defect.
8. **Zero emoji.** Every glyph is a custom icon by key or content
   text. No emoji in labels, hints, errors, placeholders, or
   showcase copy for these components.

## 1. Vocabulary and entity model

| Term | Meaning |
|---|---|
| Code | The digit string the user received. Length is host-set, 4 to 8 digits. Latin digits on display always (section 13). |
| Destination label | Host-formatted display string for where the code was sent, already masked by the host per section 5.2. The component never receives the raw phone number or email. |
| Channel | `sms`, `voice`, or `email`. Closed set. The component renders the word; it never infers a channel from a number prefix. |
| Purpose | Why verification is happening. Closed set, section 2. Drives copy and two behaviour gates. |
| Send | One host-confirmed dispatch of a code. Each send supersedes every earlier code for the same purpose and destination. |
| Attempt | One host-judged submission of a complete code. Counted by the host only. |
| Cooldown | The server-enforced wait before the next send is allowed. Expressed only as a server instant. |
| Expiry | The server instant after which the current code stops being accepted. |
| Lockout | Host-declared state where no further attempts or sends are accepted for a host-stated period or until a host-stated action. |

## 2. When OTP may appear: the purpose gate

`purpose` is a closed enum. Absent or invalid purpose renders the
unavailable state (section 6.1) with no send control: a panel that
cannot say why it is asking must not ask.

| Purpose value | When the host may use it | Auto-submit allowed |
|---|---|---|
| `phone-login` | Signing in with a phone number where the code is the credential. | Host opt-in |
| `checkout-step-up` | High-value order or a host risk signal during checkout. Never the normal guest COD path. | Host opt-in |
| `guest-order-access` | Sensitive guest actions only (for example changing delivery details on a placed order), never plain order lookup, which stays order-id plus phone with generic failure. | Host opt-in |
| `sensitive-change` | Changing phone number, payout destination, or account recovery data. Cooling period after success is host policy; the panel states it only when the host supplies the copy parameters. | Never |
| `payout-change` | Seller payout account change or first payout setup. | Never |

Rules:

- The host may supply `reason-code` from a closed set
  (`high-value`, `new-device`, `unusual-activity`,
  `sensitive-action`, `host-policy`) to explain a step-up in one
  honest sentence (section 5.3). Absent reason, no reason sentence
  renders; the purpose sentence still renders. The component never
  picks a reason itself, and `unusual-activity` copy must not accuse
  the user ("we need one extra check", never "suspicious activity
  detected on your account").
- Remembered-device sessions are the host's alternative to re-OTP at
  every login. The panel offers a "trust this device" choice only
  when the host supplies that option as data; it is unchecked by
  default, separate from the verify action, and never bundled with
  consent to anything else.
- Alternate numbers (delivery contact, relationship-labelled) are
  never an OTP destination. If the host passes a destination the
  phone-field spec classifies as alternate, landline, or IP-phone,
  that is a host contract violation; the panel's defence is the
  `otp_destination_invalid` error state, not silent acceptance.

## 3. Responsibilities

### 3.1 `bz-otp-input` owns

- Digit boxes: geometry, roving-tabindex keyboard model, typing,
  deletion, arrow/Home/End navigation, paste extraction, autofill
  distribution, digit folding (Bengali, Arabic-Indic, fullwidth to
  ASCII), masked display mode, and the length-only change event.
- Its own message row rendering for `otp_incomplete` and
  `otp_ambiguous_paste`, reusing the inputs-spec message anatomy.
- Form association: value submitted only as the complete code under
  the host-chosen `name`; reset clears; disabled propagates.

### 3.2 `bz-verification-panel` owns

- Journey composition: purpose heading and copy, destination
  confirmation beat, send/resend/voice-switch controls with honest
  cooldown rendering, attempt and expiry lines, never-share line,
  verify button, change-destination and cancel intents, and the
  composed error/success/locked/expired states.
- Embedding one `bz-otp-input` and wiring its events to panel
  intents. The panel is a composition shell: it holds no code of
  its own beyond forwarding the complete code once on submit.

### 3.3 Neither component owns

- Sending anything. No network request of any kind: no SMS, no
  verification call, no analytics, no error reporting.
- Risk decisions, rate limits, spend caps, allowlists, or fraud
  scoring. Those are host contract items (section 12).
- The phone number itself. Collection, normalisation, and masking
  belong to `bz-phone-field` and the host; the panel receives a
  display label only.
- Session creation, remembered devices, cooling periods, or what
  happens after success. Success is a host-fed terminal render; the
  host navigates.

## 4. Anatomy and exact measurements

All sizes are CSS pixels at the default root size; type roles scale
with `rem` per the typography spec, and boxes never shrink below the
44px touch floor at any container width or text scale.

### 4.1 `bz-otp-input`

```
+--------------------------------------------------+
| Label (14/600)                    [eye toggle]   |  row 1, 20px line
| Hint (13/400, muted)                             |  row 2, optional
| [ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ]                  |  row 3, boxes
| [icon] Message text (14/500)                     |  row 4, when present
+--------------------------------------------------+
```

| Element | Measurement |
|---|---|
| Box block size | 56px (`--bz-control-h-lg` value class; fixed for OTP, not host-raisable per box) |
| Box inline size | `clamp(44px, 12cqi, 56px)` per box (spacing spec ruling) |
| Box gap | 4px below container 360px; 8px at 360px and up |
| Six-box row at minimum | 6 x 44 + 5 x 4 = 284px, fits a 320px viewport inside 16px gutters |
| Six-box row at maximum | 6 x 56 + 5 x 8 = 376px; the row does not stretch beyond this, it aligns to inline-start |
| Box radius | `--bz-radius-sm` (dense-input mapping, radius spec) |
| Box border | 1.5px `--bz-border-strong` at rest; state borders per section 6.3, width changes absorbed by inset shadow so geometry never shifts |
| Digit type | `otp-digit` role: 20px, weight 600, line-height 1.20, tabular numerals with slashed zero, letter-spacing 0, sans stack (mono is banned for OTP digits) |
| Label row | 14px/600 `--bz-text`, 6px gap to hint or boxes (`--bz-space-label-gap`) |
| Hint | 13px/400 `--bz-text-muted`, line-height 1.45 Latin / 1.6 Bangla |
| Message row | 6px below boxes (`--bz-space-message-gap`); 16px icon, 6px icon-to-text gap, 14px/500 semantic text token |
| Eye toggle (masked mode only) | 44 x 44px hit area, 20px icon (`eye` / `eye-off`), seated at the inline-end of the label row, radius `--bz-radius-round` |
| Focus ring | Double ring per focus spec: 2px inner `--bz-focus-ring-inner`, 3px outer `--bz-focus-ring`, 5px total footprint; the box row keeps 8px clearance to any clipping ancestor, and the focused box raises `z-index: 2` so the ring paints over neighbours |

The box row is `dir="ltr"` unconditionally (section 13). Boxes are
native text inputs; there is no contenteditable, no canvas, and no
single-hidden-input trick.

### 4.2 `bz-verification-panel`

```
+--------------------------------------------------+
| [shield-check 24] Heading (20/700)               |
| Purpose sentence (15/400)                        |
| Destination line: icon + label + Change          |
|                                                  |
| bz-otp-input (label, hint, boxes, message)       |
| Expiry / attempts line (13/400, muted)           |
|                                                  |
| [ Verify code            ]  56px primary, full   |
| Resend row: text + resend / voice controls       |
| Never-share line (13/400, muted, lock icon 16)   |
+--------------------------------------------------+
```

| Element | Measurement |
|---|---|
| Panel max inline size | 480px; full container width below that |
| Panel padding | 20px below container 560px; 24px at 560px and up |
| Panel surface | `--bz-surface-raised`, 1px `--bz-border` hairline, radius `--bz-radius-lg`, shadow level 1 token from the radius/shadow spec; when the host places the panel flush in a checkout section it may set the documented `flush` presentational attribute removing border, radius, and shadow, never padding |
| Heading | 20px/700, line-height 1.3 Latin / 1.5 Bangla, `--bz-text`; icon `shield-check` 24px `--bz-primary-text`, 10px gap, decorative beside the heading text |
| Purpose sentence | 15px/400, line-height 1.5 / 1.65 Bangla, `--bz-text`; 8px below heading |
| Destination line | 15px/600 for the label (tabular numerals, bidi-isolated), 14px channel word in `--bz-text-muted`; 12px below purpose sentence; "Change" is a link-button, 44px hit height, seated inline-end on the same row at 400px and up, wrapping below the label under 400px |
| OTP block | 20px below destination line (`--bz-space-field-gap`) |
| Expiry/attempts line | 13px/400 `--bz-text-muted`, 8px below the OTP message row position; reserved min-block-size 20px so its appearance does not shift the verify button |
| Verify button | Primary variant, min-block-size 56px, full panel content width, 16px above it; label names the action and purpose (section 5.5), pending state per buttons spec (label and width preserved, `aria-disabled`, spinner in reserved slot) |
| Resend row | 12px below verify; 14px/400 text plus link-buttons with 44px hit height; wraps to two lines under 400px, never truncates the countdown |
| Never-share line | 16px above it, separated by a 1px `--bz-border` divider with 16px padding-block-start; icon `lock` 16px `--bz-text-muted`, 6px gap, 13px/400 `--bz-text-muted` |
| Section gaps | Exactly the values above; no other margins. Stacked panels or panel-plus-summary keep 20px between blocks |

Desktop is the same column at 480px max, centred or inline-start per
host layout; there is no two-column panel variant. At container
900px and up inside checkout, the panel occupies the form column and
the order summary stays in its own column (spacing spec checkout
ruling); the panel itself does not widen.

### 4.3 Confirm-destination beat (before first send)

Before the first send the panel renders the confirmation state
instead of boxes: heading, purpose sentence, the destination label
at 17px/600 tabular, the sentence naming the channel and that a code
will be sent, a primary 56px "Send code" button, and a secondary
44px-minimum "Use a different number" link-button. No boxes, no
countdown, no expiry line exist in this state, because no code
exists yet. The beat is skipped only when the host has already
confirmed the destination in the immediately preceding step and
feeds `status="awaiting-code"` with a real `sent-at`; the component
never skips it on its own.


## 5. Copy generation

All copy resolves from whole templates with named placeholders through
the strings catalog (strings property, then label attributes, then
built-in English defaults). No fragment concatenation. Bangla
templates are catalog entries reviewed by a Bangla speaker; this spec
fixes the keys and the English defaults and does not machine-guess
Bangla. Numerals in prose counts follow the locale numeral setting;
the code, destination digits, and countdown always render Latin
digits (typography ruling).

### 5.1 Heading and purpose sentence, by purpose

| Purpose | Heading default | Purpose sentence default |
|---|---|---|
| `phone-login` | "Enter your sign-in code" | "We sent a {length}-digit code to {destination}. Enter it to sign in." |
| `checkout-step-up` | "One extra check for this order" | "We sent a {length}-digit code to {destination}. Enter it to continue with this order." |
| `guest-order-access` | "Confirm it is you" | "We sent a {length}-digit code to {destination}. Enter it to make changes to this order." |
| `sensitive-change` | "Confirm this change" | "We sent a {length}-digit code to {destination}. Enter it to confirm this change." |
| `payout-change` | "Confirm your payout change" | "We sent a {length}-digit code to {destination}. Enter it to confirm where your payouts go." |

Tense law: "We sent" renders only when `sent-at` is present. In
sending state the sentence is "Sending a {length}-digit code to
{destination}." In confirm state: "We will send a {length}-digit
code to {destination}." A template that claims a send the host has
not confirmed is a honesty defect, and the tense is selected by
state, never by host copy override.

Channel word: the destination line appends the channel in muted text,
for example "by SMS" / "by voice call" / "by email", from the
`channel` value. If the host supplies `sender-label` (the masking
sender ID the message will arrive from), the hint under the boxes
reads "The message comes from {sender}. It may take a minute to
arrive." Absent sender label, that clause does not render; the
component never invents a sender ID.

### 5.2 Destination masking

The host masks; the component renders the label verbatim,
bidi-isolated, tabular. Host contract: after send, the label shows
at most the last 4 digits (for example a label ending in the final
four digits with the rest replaced by bullet characters, which are
content text, not icons). In the confirm beat, where the user has
just typed the number, the host may show it in full so a typo can be
caught before paying for a send; once sent, full display ends. The
label never appears in any event payload, and the component never
logs it.

### 5.3 Reason sentence (step-up only)

When `reason-code` is present, one sentence renders between purpose
sentence and destination line, 14px/400 `--bz-text-muted`, icon
`info-circle` 16px:

| Reason code | Default |
|---|---|
| `high-value` | "Orders of this value need one extra check." |
| `new-device` | "This device is new to your account, so we need one extra check." |
| `unusual-activity` | "We need one extra check before continuing." |
| `sensitive-action` | "This change affects your account security, so we need one extra check." |
| `host-policy` | No sentence; purpose sentence stands alone. |

No amount, threshold, device fingerprint detail, or risk score ever
renders. The sentence explains that a check exists, never how the
host decided.

### 5.4 Never-share line

Default: "Never share this code with anyone. We will never ask for
it by phone, message, or email." A strings override may reword it
for locale but the catalog validator rejects an empty or
whitespace-only value for this key, and the line renders in every
awaiting-code, verifying, expired, and locked state. It is body
text, not a tooltip, not dismissible, and not behind a disclosure.

### 5.5 Action labels

| Control | Default label | Notes |
|---|---|---|
| Send (confirm beat) | "Send code" | Pending: label preserved, spinner slot, `aria-disabled`. |
| Verify | "Verify code" | For `sensitive-change`: "Confirm change". For `payout-change`: "Confirm payout change". The label names the consequence, not just the mechanism. |
| Resend | "Resend code" | During cooldown the adjacent text carries the wait (section 7.2); the label itself never gains a countdown. |
| Voice switch | "Get a voice call instead" | Renders only when the host supplies `voice-available-at` reached or in future (section 7.2). |
| Change destination | "Change" beside the label; "Use a different number" in confirm beat | Emits intent; host routes back to phone entry. |
| Cancel | Host-supplied label only | The panel renders a cancel control only when the host supplies `cancel-label`; no default cancel exists because not every journey may be abandoned in place. |

### 5.6 Banned copy

- "OTP" as user-facing copy. The word is "code" everywhere a user
  reads; `otp` survives only in tag names, error codes, and event
  names.
- "Invalid code", "wrong OTP", "error occurred" as complete
  messages. Every error names what happened and the next action
  (section 8).
- Urgency fabrication: "hurry", "expires soon" without the real
  expiry line, or a countdown to anything the host did not
  timestamp.
- Security theatre: "bank-grade", "military-grade", "100% secure",
  shield imagery implying a guarantee. The `shield-check` icon
  marks the verification step; copy makes no strength claim.
- Blame copy: "you entered the wrong code too many times" becomes
  the factual attempts line plus the recovery action.

## 6. States

### 6.1 Panel lifecycle states (host-fed `status`)

| Status | Renders | Boxes | Primary action |
|---|---|---|---|
| `unavailable` | Info panel: icon `info-circle`, heading "Verification is not available right now", one sentence, host recovery slot. Also the render for absent/invalid purpose, length, or destination label. | None | None; host slot only |
| `confirm-destination` | Section 4.3 beat | None | Send code |
| `sending` | Purpose sentence in sending tense, destination line, pending send button | None (not yet) | Send, pending-locked |
| `awaiting-code` | Full anatomy, section 4.2 | Editable | Verify |
| `verifying` | Full anatomy; boxes read-only (digits preserved, focus kept), verify pending | Read-only | Verify, pending-locked |
| `success` | Success panel: `check-disc` 24px `--bz-success`, heading "Verified", purpose-specific completion sentence, code cleared from memory and boxes removed | Removed | None; host navigates or slots the next action |
| `expired` | Error message row `otp_expired`, boxes cleared and disabled, resend promoted to the primary position | Cleared, disabled | Resend code (56px primary) |
| `locked` | Error panel `otp_locked` with host-supplied unlock instant or action, boxes cleared and disabled, resend removed | Cleared, disabled | Host recovery slot only |
| `send-failed` | Error row `otp_send_failed`, destination line, retry send as primary; no boxes, no countdown | None | Try sending again |
| `channel-unavailable` | Warning row `otp_channel_unavailable`, alternative channel control when the host supplies one | None or preserved if a code was already sent on another channel | Host-supplied alternative |

Error substates of `awaiting-code` (wrong, superseded, incomplete,
rate-limited) are carried by `error-code`, not by separate statuses,
so the journey chrome (resend row, expiry line, never-share line)
never unmounts under the user mid-recovery.

### 6.2 Send substates inside `awaiting-code`

Derived only from host timestamps and counters, never stored
locally:

- **Cooldown running:** `resend-available-at` in the future. Resend
  control present, `aria-disabled="true"`, focusable, with visible
  wait text (section 7.2).
- **Resend available:** instant reached. Control enabled; one polite
  announcement (section 14).
- **Resend pending:** host-fed `resend-pending` after the user taps
  resend and before the host confirms the new send. Control shows
  the pending pattern; the old code remains enterable until the host
  confirms the new send, because until then the old code may still
  be the valid one. On confirmation the host updates `sent-at`,
  `expires-at`, and `resend-available-at`; the panel then shows the
  superseded-code hint line ("A new code was sent. Earlier codes no
  longer work.") for that send cycle.
- **Sends exhausted:** `sends-remaining` is 0. Resend and voice
  controls are replaced by the factual line "No more codes can be
  sent to this number right now." plus change-destination and host
  support slot. The current code, if unexpired, remains enterable.
- **Voice offered:** `voice-available-at` present. Before the
  instant, the voice control renders disabled-with-reason only if
  the host sets `voice-teaser`; otherwise it appears when reached,
  with the same one-time polite announcement as resend.

### 6.3 Box states (`bz-otp-input`)

| State | Border | Fill | Digit | Other cue |
|---|---|---|---|---|
| Empty, rest | 1.5px `--bz-border-strong` | `--bz-surface` | — | — |
| Hover (fine pointer only) | `--bz-text-muted` | `--bz-surface` | — | Gated by `hover: hover` |
| Focused | `--bz-primary` plus double focus ring | `--bz-surface` | caret `--bz-primary` | Ring is the cue, not colour alone |
| Filled | `--bz-primary` | `--bz-primary-soft` | `--bz-text` | Fill change plus digit presence |
| Complete (all filled) | As filled | As filled | As filled | Verify button enables; no auto-submit unless host opted in (section 7.5) |
| Invalid (wrong/superseded) | 2px `--bz-danger` via inset shadow over 1.5px border | `--bz-danger-tint` | `--bz-text` | `error-cross` message row; `aria-invalid` on the group inputs |
| Expired/locked/disabled | `--bz-border` | `--bz-surface-muted` | Cleared | Disabled signal is fill plus absence of focus; no faded digits remain to read |
| Verifying (read-only) | `--bz-border-strong` | `--bz-surface-inset` | `--bz-text` | `aria-readonly`; focus retained |
| Success | Boxes unmount (panel success state) | — | Cleared | `check-disc` plus "Verified" text |

There is no shake animation on error (motion spec hard ban). Error
entry is a 120ms border/fill transition (`--bz-duration-1`) plus the
message row appearing; reduced motion cuts instantly to the same end
state.

## 7. Behaviour

### 7.1 Entry, paste, and autofill

- Typing a digit fills the focused box and advances to the next;
  typing in a filled box replaces its digit and advances. Non-digit
  characters are ignored without an error message (the keyboard is
  numeric; hardware-keyboard letters are simply not accepted).
- Digit folding: Bengali, Arabic-Indic, and fullwidth digits fold to
  ASCII on input and paste. Display is always Latin digits.
- Backspace on a filled box clears it and stays; on an empty box it
  moves to the previous box and clears it. Delete clears the
  focused box and stays. ArrowRight/ArrowLeft move one box in
  physical LTR order regardless of page direction (section 13);
  Home/End move to first/last box. Tab exits the group; the group
  is one roving tab stop entering at the first empty box, or the
  last box when complete.
- Autofill: the first box carries `autocomplete="one-time-code"`,
  all boxes `inputmode="numeric"`, `type="text"`,
  `autocapitalize="off"`, `spellcheck="off"`. No box carries
  `maxlength="1"`: that truncates platform autofill and SMS
  suggestion insertion in real browsers. Every box accepts up to
  `length` characters at the DOM level, and the input handler
  distributes a multi-digit arrival across boxes from the first box
  (autofill) or from the focused box (fast typing/paste-in-place),
  then moves focus to the first still-empty box, or the last box
  when complete.
- WebOTP: where the host implements the origin-bound SMS format and
  the Credential Management API, the host may feed the retrieved
  code through the panel's `submitCode` intent path; the component
  itself never calls `navigator.credentials`, because a component
  that reads SMS-adjacent APIs on its own breaks the no-network,
  no-surprise contract. Autofill through the input attribute is the
  component-level mechanism.
- Paste extraction, deterministic and never substring surgery:

  | Pasted content | Result |
  |---|---|
  | Exactly one digit run of length equal to code length, anywhere in the text (for example a full SMS sentence) | Fill all boxes from that run; focus last box |
  | One digit run shorter than code length | Fill from the focused box forward, truncating at the last box; focus first empty after the run |
  | One digit run longer than code length | Fill nothing; message `otp_paste_too_long` ("That looks longer than a {length}-digit code. Paste only the code.") |
  | Two or more digit runs, exactly one of code length | Fill from the code-length run |
  | Two or more runs of code length | Fill nothing; message `otp_ambiguous_paste` ("That paste contains more than one possible code. Type the code or paste only the code.") |
  | No digits | Fill nothing, no message; existing digits untouched |

  Separators inside a run (spaces, hyphens) split runs; a code
  pasted as two groups therefore lands in the ambiguous/short rules
  above rather than being silently reassembled. Existing digits are
  replaced only by a successful fill, never cleared by a failed
  paste.
- Masked mode: host-set `masked` renders digits as discs via text
  security styling with the eye toggle (section 4.1). Default is
  visible digits, because entry correctness beats shoulder-surfing
  for a short-lived code; hosts handling `sensitive-change` and
  `payout-change` should set `masked`. Revealing auto-remasks after
  10 seconds (mechanical timer, no factual claim) and on blur of the
  group. The toggle is `aria-pressed` with label "Show code" /
  "Hide code"; the digits themselves are never in any accessible
  name.

### 7.2 Resend ladder and cooldown honesty

Host-recommended ladder (host policy, component renders whatever
instants it is given): first resend available 30 seconds after send,
voice channel offered at 60 to 90 seconds, subsequent cooldowns
30/60/120 seconds, at most 3 SMS sends per journey. The component
hard-codes none of these numbers.

- Wait text: "Resend available in {m}:{ss}" with tabular Latin
  digits, updating once per second, seated beside the resend
  control. Under 60 seconds it reads "Resend available in {s}
  seconds" via plural rules. The countdown text is `aria-hidden`
  for tick purposes; the accessible name of the disabled resend
  control includes the remaining wait, refreshed at most every
  10 seconds and at availability, so screen-reader users are not
  spammed per second (section 14).
- Tapping a cooling-down resend does nothing except keep focus and
  leave the wait text visible; it never restarts, extends, or
  shortens the wait, and it emits no event (no-op suppression).
- The resend control is never natively `disabled` during cooldown:
  `aria-disabled` plus visible reason keeps it discoverable and
  focusable (buttons spec law). In sends-exhausted and locked
  states the control is removed, not disabled, because no wait will
  revive it.
- A resend tap emits `bz-verification-resend-request` with the
  requested channel only. The component does not start a new
  cooldown, does not clear the boxes, and does not claim a send
  until the host feeds new timestamps. If the host answers with
  `otp_rate_limited`, the panel renders that error with the
  host-supplied retry instant; the client-side wait text and the
  server limit can therefore never disagree silently.

### 7.3 Clock honesty

Timestamps are offset datetimes (ISO 8601 with offset). The host
also supplies `server-now` at the moment it feeds the timestamps.
The component computes the offset between server time and the
device clock once per feed and applies it to every countdown, using
a monotonic elapsed timer so device clock changes mid-journey do
not jump the wait. Absent `server-now`, countdowns render from the
device clock and the wait text gains no qualifier, but the host
contract (section 12) requires `server-now`; its absence is a
validator warning in showcase fixtures, not a user-facing state.
Countdowns pause rendering while the document is hidden and
recompute from the instants on return; they never drift by
accumulated ticks.

### 7.4 Expiry

- Host-recommended validity is 10 minutes; the component renders
  the host's `expires-at` and hard-codes no duration.
- The expiry line renders only when `expires-at` is present:
  "Code expires at {time}" (Asia/Dhaka rendering per locale rules)
  while more than 2 minutes remain; inside 2 minutes it becomes
  "Code expires in {m}:{ss}" and takes `--bz-warning-text` with a
  `clock` icon 16px. Colour is redundant: the wording changes too.
- At the expiry instant (offset-corrected), the panel renders the
  expired state: boxes cleared and disabled, `otp_expired` message,
  resend promoted. This is a render derivation from a server fact,
  not a client decision; if the host then feeds a fresh send, the
  panel returns to awaiting-code. A code submitted in the same
  second as expiry is judged by the host, and `otp_expired` from
  the host renders identically.
- Expiry never steals focus. If focus was in a box, it moves to the
  resend primary (the only productive action); the move is announced
  by the polite live region message, not by an alert.

### 7.5 Submit and auto-submit

- Verify is always visible in awaiting-code. It is enabled only
  when the code is complete; incomplete, it is `aria-disabled` with
  the hint line "Enter all {length} digits" present from first
  render, so the reason is visible before any tap. Enter inside the
  boxes submits when complete and shows `otp_incomplete` when not.
- Last-digit auto-submit is off by default. The host may opt in
  with `auto-submit` for `phone-login`, `checkout-step-up`, and
  `guest-order-access` only; the attribute is ignored (validator
  error in fixtures) for `sensitive-change` and `payout-change`,
  where the consequence-named button press is part of the consent.
  Even with auto-submit, the verify button remains visible and the
  verifying state is identical, so the user always sees what
  happened.
- Submit emits the code exactly once (section 11.4). Double-tap,
  Enter-plus-tap, and paste-complete-plus-tap collapse to one
  emission: once verifying, further submits are suppressed until
  the host feeds a new status.

### 7.6 Attempt limits

- `attempts-remaining` and `attempts-max` are host-fed integers.
  The attempts line renders only when both are present and at least
  one attempt has been judged: "{remaining} of {max} attempts
  left", pluralised. Before any attempt, no attempts line renders;
  a fresh panel does not threaten the user with a budget they have
  not touched.
- At 1 remaining, the line takes `--bz-warning-text` with
  `warning-triangle` 16px and reads "1 attempt left. After that,
  you will need to wait before trying again." only when the host
  supplies that consequence; absent the consequence parameter, it
  reads "1 attempt left." The component never invents a lockout
  duration.
- Wrong code: digits are preserved, focus moves to the first box
  with its digit selected, error row shows, attempts line updates
  from host data. Preserving digits lets a one-digit typo be fixed
  without re-reading the SMS; the host's attempt budget, not digit
  clearing, is the security control.
- Superseded code: digits are cleared (the code can never succeed),
  focus to first box, message directs to the newest message.
- Locked: host-fed `status="locked"` with `locked-until` instant or
  a host recovery slot. Copy: "Too many incorrect codes. Try again
  after {time}." or, without an instant, "Too many incorrect codes.
  Use one of the options below to continue." No countdown to unlock
  renders unless `locked-until` is present, and then it follows the
  same clock honesty as section 7.3.


## 8. Error taxonomy

Codes extend the inputs-spec catalog; existing `otp_*` codes keep
their meaning. Events and host feeds carry codes plus parameters,
never rendered copy and never the typed code.

| Code | Kind | Default copy | Recovery rendered |
|---|---|---|---|
| `otp_incomplete` | error | "Enter all {length} digits of the code." | Focus first empty box |
| `otp_wrong` | error | "That code does not match. Check the newest message and try again." | Digits preserved, attempts line |
| `otp_superseded` | error | "That is an older code. Enter the code from the newest message." | Digits cleared |
| `otp_expired` | error | "That code has expired. Request a new code." | Resend primary |
| `otp_locked` | error | Section 7.6 | Host recovery slot |
| `otp_rate_limited` | error | "Too many codes requested. Try again after {time}." (`{time}` from host instant; without it, "Too many codes requested. Wait a while before requesting another.") | Wait text from instant |
| `otp_send_failed` | error | "We could not send the code. Check the number and try again." | Retry send, change destination |
| `otp_channel_unavailable` | warning | "We cannot send by {channel} right now." plus host alternative when supplied | Alternative channel control |
| `otp_destination_invalid` | error | "Codes cannot be sent to this number. Use a mobile number that can receive {channel}." | Change destination primary |
| `otp_ambiguous_paste` | error | Section 7.1 | Boxes untouched |
| `otp_paste_too_long` | error | Section 7.1 | Boxes untouched |
| `unknown_check_failed` | warning | "We could not check the code just now. Your code is still entered; try verifying again." | Verify re-enabled, digits preserved |

Rules: one message row at a time, highest priority wins in the order
locked, expired, superseded, wrong, rate-limited, incomplete,
paste errors. Unknown is never invalid: a verification request that
times out or fails in transport renders `unknown_check_failed` as a
warning with digits preserved, never `otp_wrong`, and never consumes
an attempt in the UI. The component never retries a send or a verify
on its own; OTP send is never auto-retried (research law).

## 9. Tokens and icons

Token names only; values from the canonical colour specs and
foundation specs. No primitive `--bz-p-*` token is consumed.

| Token | Used for |
|---|---|
| `--bz-surface` | Box fill at rest, panel flush fill |
| `--bz-surface-raised` | Panel fill |
| `--bz-surface-inset` | Verifying (read-only) box fill |
| `--bz-surface-muted` | Disabled/expired/locked box fill |
| `--bz-text` | Heading, purpose sentence, digits, destination label |
| `--bz-text-muted` | Hint, channel word, expiry/attempts lines, never-share line |
| `--bz-border` | Panel hairline, divider, disabled box border |
| `--bz-border-strong` | Resting box border (control boundary, never `--bz-border` alone) |
| `--bz-primary` | Filled/focused box border, caret, verify/send primary fill (buttons spec) |
| `--bz-primary-soft` | Filled box fill |
| `--bz-primary-text` | Heading icon, link-button text |
| `--bz-on-primary` | Primary button label (buttons spec) |
| `--bz-danger` | Invalid box border, error icon |
| `--bz-danger-text` | Error message text |
| `--bz-danger-tint` | Invalid box fill |
| `--bz-warning` | Warning icon (channel unavailable, last attempt) |
| `--bz-warning-text` | Warning message text, near-expiry line, last-attempt line |
| `--bz-warning-tint` | Warning panel fill where the inputs spec calls for it |
| `--bz-success` | Success icon |
| `--bz-success-text` | Success heading text where paired with icon |
| `--bz-focus-ring` / `--bz-focus-ring-inner` | Double focus ring, outer 3px / inner 2px (focus spec names) |
| `--bz-radius-sm` / `--bz-radius-lg` / `--bz-radius-round` | Boxes / panel / eye toggle |
| `--bz-control-h-lg` | Verify and send button min-block-size class (56px) |
| `--bz-space-field-gap` / `--bz-space-label-gap` / `--bz-space-message-gap` | 20px / 6px / 6px stacks |
| `--bz-font` | All text; digits tabular with slashed zero, no mono |
| `--bz-duration-1` / `--bz-duration-2` | 120ms state paint / 180ms message-row and panel state entry |
| `--bz-ease-standard` / `--bz-ease-enter` | Motion curves per motion spec |

Icon keys only, all decorative (`aria-hidden`, `focusable="false"`)
because adjacent text carries the meaning: `shield-check` (heading,
24px), `lock` (never-share, 16px), `clock` (near-expiry, 16px),
`refresh` (resend, 18px, never flips), `phone` (voice switch, 18px),
`edit` (change destination, 18px), `eye` / `eye-off` (masked toggle,
20px), `check-disc` (success, 24px), `error-cross` (error rows,
16px), `warning-triangle` (warning rows, 16px), `info-circle`
(reason sentence and unavailable state, 16px / 24px). No other keys
are introduced by this spec; if `phone` is absent from the canonical
manifest at apply time, the voice control renders text-only rather
than substituting a different glyph (section 16.5).

## 10. Motion

- State paint (border, fill): `--bz-duration-1` (120ms),
  `--bz-ease-standard`, colour properties only within the motion
  spec paint ceiling.
- Message row entry and panel state swaps (confirm to sending to
  awaiting): opacity plus 4px translateY at `--bz-duration-2`
  (180ms), `--bz-ease-enter`. Exit is one step faster where a swap
  has an exit. The verify button does not move during swaps:
  reserved min-block-sizes (section 4.2) hold geometry.
- Digit entry: no pop, no scale, no caret animation beyond the
  native caret. Auto-advance focus move is instant.
- Countdown: text swap once per second, no rolling digits, no
  progress ring. A progress ring would imply a proportion of a
  total the component may not know.
- Pending spinner: buttons-spec pattern, rotation only, reserved
  slot so label and width never shift.
- Reduced motion: the canonical dual-trigger reset collapses all of
  the above to instant end states with identical layout and copy.
  No shake exists in any mode.

## 11. API

Phase 1 grammar: closed attribute types, one parser per type, every
attribute has a camelCase property, pre-upgrade property capture,
boolean attributes presence-only, enums closed, invalid values render
unavailable/empty and never a default, named slots only, private
internals, literal event names, bubbles plus composed on every event.

### 11.1 `bz-otp-input` attributes and properties

| Name | Type | Meaning |
|---|---|---|
| `length` | int, 4 to 8, required | Box count. Absent/invalid: unavailable render (label plus info line, no boxes). No default. |
| `label` | string | Visible label; default catalog string "Verification code". Label-in-name preserved. |
| `hint` | string | Optional hint line. |
| `name` | string | Form field name; form value is the complete code only, empty while incomplete. |
| `disabled` | boolean | Boxes disabled, group removed from tab order. |
| `readonly` | boolean | Digits preserved, not editable, still focusable. Panel sets this while verifying. |
| `masked` | boolean | Disc display with eye toggle (section 7.1). |
| `error-code` | enum (section 8 subset) | Host-fed error to render in the message row; absent renders none. |
| `locale` | string | Locale resolution per i18n law: attribute, ancestor `lang`, document `lang`, English. |
| `strings` | property only, object | Catalog overrides by key. |

Deliberately absent: no `value` attribute and no `value` getter.
The code is never reflected and never readable back through the API;
hosts receive it once in the complete/submit event detail. A
write-only `clear()` method empties the boxes and focuses the first
box when the group had focus, otherwise does not move focus. A
`focus()` method lands on the first empty box (or last when
complete), satisfying the multi-control composite focus rule.

### 11.2 `bz-verification-panel` attributes and properties

| Name | Type | Meaning |
|---|---|---|
| `purpose` | enum, required | Section 2. Absent/invalid: unavailable. |
| `status` | enum, required | Section 6.1. Absent/invalid: unavailable. Host-controlled. |
| `length` | int, 4 to 8, required | Passed to the embedded input. |
| `destination-label` | string, required for send states | Host-masked display label (section 5.2). |
| `channel` | enum `sms` / `voice` / `email` | Current channel word. Absent: channel clause omitted. |
| `sender-label` | string | Masking sender ID for the hint clause. |
| `reason-code` | enum | Section 5.3. |
| `sent-at` | offset datetime | Host send confirmation; gates "We sent" tense and boxes. |
| `expires-at` | offset datetime | Expiry line and expired derivation. |
| `resend-available-at` | offset datetime | Cooldown wait text and resend enablement. |
| `voice-available-at` | offset datetime | Voice switch offer timing. |
| `locked-until` | offset datetime | Locked copy instant. |
| `server-now` | offset datetime | Clock offset anchor (section 7.3). |
| `attempts-remaining` / `attempts-max` | int | Attempts line; both required for it to render. |
| `sends-remaining` | int | 0 renders sends-exhausted; absent renders no sends line and resend follows timestamps only. |
| `error-code` | enum | Section 8; renders in awaiting-code without unmounting chrome. |
| `error-params` | property only, object | Named parameters for the error template (instants, channel). Never contains the code. |
| `resend-pending` | boolean | Host-fed pending after a resend tap. |
| `auto-submit` | boolean | Section 7.5 gates. |
| `masked` | boolean | Passed to the embedded input. |
| `cancel-label` | string | Renders the cancel control with this label. |
| `trust-device-label` | string | Renders the unchecked trust-this-device checkbox with this label. |
| `locale`, `strings` | as 11.1 | |

Slots: `recovery` (host actions in unavailable/locked/exhausted
states), `support` (host support link line under the resend row).
No default slot content: host content is data, escaped, and the
component renders nothing in an empty slot.

### 11.3 Controlled contract

The panel never mutates `status`, counters, or timestamps itself.
User action emits an intent; the host performs the work and feeds
new attributes. If the host never answers a send intent, the panel
stays in the host-fed state; it does not time out into success or
failure on its own. The embedded input's digits are the one piece
of component-owned state, because they are the user's in-progress
typing; the host may clear them via the panel's `clearCode()` method
(for example after judging a superseded code) and the panel clears
them itself on success, expired, locked, and disconnect.

### 11.4 Events

All events: literal names, `bubbles: true`, `composed: true`,
identity first, no-op suppression, paired ordering documented here.

| Event | Detail | Never-log |
|---|---|---|
| `bz-otp-change` | `{ filledLength, length, complete }` — length only, never digits, never the code | No (safe to log) |
| `bz-otp-complete` | `{ code }`, emitted once per incomplete-to-complete transition | Yes |
| `bz-verification-send-request` | `{ purpose, channel }` | No |
| `bz-verification-resend-request` | `{ purpose, channel }` where channel is the requested channel | No |
| `bz-verification-submit` | `{ purpose, code }`, once per explicit verify or permitted auto-submit | Yes |
| `bz-verification-change-destination` | `{ purpose }` | No |
| `bz-verification-cancel` | `{ purpose }`, cancelable: host may veto leaving the journey | No |
| `bz-verification-trust-device-change` | `{ purpose, trusted }` | No |

Ordering: on completion, `bz-otp-change` fires before
`bz-otp-complete`; with auto-submit, `bz-verification-submit` fires
after both. The destination label, phone number, and sender label
appear in no payload. Host documentation must carry the never-log
warning beside `bz-otp-complete` and `bz-verification-submit`, and
the showcase event readout redacts their detail to
`{ code: "[redacted]" }`.

## 12. Host contract (fraud and delivery controls)

The component renders honestly; the host keeps the system safe.
These are contract requirements for any host shipping the panel,
recorded here so the UI promises match reality:

- Risk-based triggering only (section 2); normal guest COD checkout
  never sees the panel.
- Destination allowlist (+880 mobile for SMS/voice in Bangladesh
  journeys), per-number, per-IP, per-device, and per-prefix rate
  limits, a spend cap with a kill switch, and conversion-ratio
  monitoring for SMS pumping. When a limit fires, the host feeds
  `otp_rate_limited` with a retry instant; the UI never shows a
  shorter wait than the server will honour.
- Codes: single-use, superseded on resend, host validity
  recommended 10 minutes, attempt budget enforced server-side,
  purpose-bound (a login code never verifies a payout change).
- SMS format: purpose named in the message, never-share sentence in
  the message body, origin-bound WebOTP line where the host uses
  WebOTP, purpose-bound masking sender ID matching `sender-label`.
- Sensitive changes: cooling period after success before the new
  destination or payout account takes full effect, stated to the
  user by the host with real instants.
- Remembered-device sessions instead of re-OTP at every login,
  with device revocation available to the user.
- Timestamps in every feed are server instants with `server-now`
  (section 7.3). A host that feeds client-generated timestamps
  breaks cooldown honesty and fails acceptance check A9.

## 13. Bangla, numerals, and RTL

- All panel text follows resolved locale; Bangla line-heights per
  sections 4.1/4.2, letter-spacing 0 on Bangla and Arabic-script
  text, no uppercase transform on Bangla.
- Digits: code boxes, destination digits, countdown, and attempts
  counts that are part of a code context render Latin digits with
  tabular numerals. Prose counts in sentences follow the locale
  numeral option. Input folds Bengali/Arabic-Indic/fullwidth digits
  to ASCII (section 7.1), so a Bangla keyboard never causes a
  failed verification.
- The box group is `dir="ltr"` with explicit direction, in RTL pages
  too: digit order, arrow keys, and auto-advance are physical LTR.
  Everything outside the group follows page direction with logical
  properties: destination line, change control, resend row, and
  divider all mirror. `refresh` and `phone` icons never flip;
  `edit` follows the manifest flip registry.
- Destination label, sender label, and countdown are bidi-isolated
  inline elements so surrounding RTL text cannot reorder digits.
- Accessible names match visible numeral systems; per-box label
  template is the typography spec's `otp.digit` ("Digit {i} of
  {total}"), and the code as a whole is never announced.

## 14. Accessibility

- Structure: panel heading is a real heading at the host-chosen
  level (`heading-level` presentational attribute, default 2). The
  box group is `role="group"` labelled by the visible label,
  described by hint plus message row when present.
- One tab stop for the group (roving tabindex). Tab order equals
  visual order equals DOM order: destination change control, box
  group, eye toggle when present, verify, resend row controls,
  trust-device checkbox, cancel, support slot. No positive tabindex.
- Per-box accessible name: "Digit {i} of {total}". Filled state is
  conveyed by the input value itself to assistive tech; the group
  description includes "{filledLength} of {length} digits entered",
  updated on change without a live announcement per keystroke.
- `aria-invalid="true"` on boxes only while an error code renders;
  `aria-readonly` while verifying; disabled boxes use native
  `disabled` only in expired/locked/disabled states where focus has
  already been moved to the productive action.
- Live regions: one polite region per panel, rendered once, mutated
  in place. It announces: code sent (on host confirmation), resend
  available, voice option available, new code sent after resend,
  expiry, and success. Error rows are describedby text plus, in this
  single-field journey, one assertive announcement on submit
  failure because focus stays in the group (inputs-spec single-field
  rule). Countdown ticks are never announced.
- Focus management: entering awaiting-code from confirm/sending
  moves focus to the first box only when the transition was caused
  by the user's own send tap; host-initiated arrival (deep link,
  step-up interruption) does not steal focus, and the heading is
  the landing target when the host moves focus deliberately. Error
  focus rules are in sections 7.4/7.6. Focus never lands on body
  after a state swap; the fallback order is verify, resend, heading.
- Target sizes: boxes at least 44px inline and 56px block; every
  link-button 44px hit height; eye toggle 44 x 44. At 200% text
  scale the six-box row wraps as a group under its label rather
  than shrinking digits below the `otp-digit` role.
- Colour is never the only signal: every state pairs colour with
  text, icon shape, fill change, or border weight (section 6.3).
  Contrast pairs come from the canonical colour specs; this spec
  introduces no new pair.

## 15. Dark, forced-colors, reduced-motion

- Dark: token values swap via the canonical dark table; elevation
  is the lightness ladder (`--bz-surface-raised` above page), soft
  tints use the dark tint tokens. No component-local dark hexes.
  Standalone dark precedence follows the colour-dark spec (host
  theme attribute, host tokens, OS preference).
- Forced-colors: a dedicated block in both components using the
  closed system-colour vocabulary. Boxes: `Canvas` fill,
  `CanvasText` digit and border; filled box gains a 2px border so
  filled is not colour-only; invalid box uses a 2px border plus the
  error row text and icon; focus is a 3px `Highlight` outline with
  2px offset; disabled uses `GrayText` border and text; primary
  button follows the buttons forced-colors mapping (`ButtonFace` /
  `ButtonText`, pending keeps its label). `forced-color-adjust:
  none` is banned here; no swatch exception applies. Panel border
  becomes `CanvasText` hairline so the panel boundary survives
  shadow removal.
- Reduced-motion: section 10. End-state parity is exact: same copy,
  same geometry, same focus behaviour.


## 16. Conflicts flagged for reconciliation

### 16.1 Default length 6 versus no data defaults

Legacy `bz-otp-input` defaults `length` to 6. Phase 1 law bans data
defaults, and a wrong-length box row guarantees a failed
verification. Side taken: `length` is required, 4 to 8, and absent
or invalid renders unavailable. Showcase fixtures must pass length
explicitly. Seat 97 may revisit only by classifying length as
mechanical; this spec argues it is data because the server chose it.

### 16.2 Controlled value versus Class D privacy

The API grammar wants controlled state with value echo; privacy law
bans reflecting or persisting the code. Side taken: privacy wins.
There is no `value` attribute, no getter, and no echo in change
events. Control is expressed through status/counters/timestamps and
the write-only `clear()` / `clearCode()` methods. This is the same
exception shape as the change-event length-only ruling.

### 16.3 Auto-submit versus visible verify

Research law: the last digit never auto-submits without a visible
verify action. Side taken: verify is always visible; auto-submit is
host opt-in for low-consequence purposes and banned for
`sensitive-change` / `payout-change`, where the named button press
is part of the consent. A host wanting universal auto-submit needs a
Phase 1 ruling change, not a component flag.

### 16.4 Box geometry: legacy versus foundation specs

Legacy boxes are 48 x 56px (42 x 50px under 420px, below the 44px
floor), radius from `--bz-radius`, digit 22px. Foundation rulings
win: inline `clamp(44px, 12cqi, 56px)`, block 56px, gap 4/8px,
radius `--bz-radius-sm`, digit `otp-digit` role 20px/600. The
sub-44px legacy mobile size is a defect this redesign closes.

### 16.5 Focus token naming and the `phone` icon key

Inputs spec names the outer ring token `--bz-focus-ring-outer`;
focus spec names the pair `--bz-focus-ring` (outer) and
`--bz-focus-ring-inner`. Side taken: focus spec names, as the owning
seat; seat 85 alias reconciliation owns the final rename. The
`phone` key was found in the icon specs at writing time; if the
canonical manifest (seat 85) does not carry it, the voice control
renders text-only. No substitute glyph may be invented by appliers.

### 16.6 `bz-phone-field` sibling not yet landed

This spec assumes the phone-field seat owns number collection,
normalisation, kind classification (mobile/landline/IP-phone/
alternate), and masking, and hands the panel a destination label.
If that seat instead gives the panel a raw number, section 5.2 and
the no-raw-number rule in 3.3 must be reconciled before apply;
the privacy position here (panel never receives the raw number)
should win, because the panel has no use for it.

### 16.7 Attempts display versus attacker information

Showing attempts remaining tells an attacker the budget. Hiding it
leaves a legitimate user one typo from lockout without warning.
Side taken: show exact remaining only after the first judged
attempt, only from host data, and let the host withhold the
attributes entirely where its threat model requires. Honesty to the
user in front of the panel wins by default; the host owns the
override.

### 16.8 Expiry derivation versus pure controlled state

Pure controlled state would wait for the host to flip status to
expired; a host that forgets leaves a dead code enterable. Side
taken: the panel derives the expired render from the host's own
`expires-at` plus `server-now` offset (section 7.4). The host still
judges submissions. This is derivation from a server fact, not
client invention, and it fails safe.

### 16.9 Masked-by-default versus entry correctness

Shared-device masking guidance could argue for disc display by
default. Side taken: visible by default, host-set `masked` for
sensitive purposes, eye toggle with auto-remask. A code the user
cannot proofread fails more often, and each failure burns the
attempt budget the security model depends on.

## 17. Migration from the legacy component

Breaking release, no alias shims inside the component (Phase 1
ruling). Migration table for hosts:

| Legacy | Redesign |
|---|---|
| `length` default 6 | Required, 4 to 8; absent renders unavailable |
| `value` attribute, reflected on typing | Removed; code never reflected |
| `value` property getter/setter | Removed; code delivered once in complete/submit detail |
| `bz-otp-change` detail `{ code, complete }` | `{ filledLength, length, complete }`, length only |
| `bz-otp-complete` detail `{ code }` | Unchanged shape; once per completion transition; never-log |
| `clear()` empties and focuses first box | Kept; focus move only when the group had focus |
| `maxlength="1"` per box | Removed for autofill safety; distribution handler owns length |
| Every box a tab stop | One roving tab stop, entering at first empty box |
| No label, hint, error, or disabled state | Full field shell per inputs spec |
| No panel | New `bz-verification-panel` composes the journey |

## 18. Acceptance checks for appliers

Each check is measurable in CI (validator, browser-check, or fixture
assertion). "Renders correctly" is not a check.

### 18.1 Honesty gates

- A1. Fixture with no `purpose`: unavailable state, zero send/verify
  controls in the shadow tree.
- A2. Fixture with no `length`: no input elements rendered.
- A3. Fixture in `sending` status: purpose sentence contains the
  sending tense and not the sent tense; boxes absent.
- A4. Fixture with `resend-available-at` 42 seconds past
  `server-now`: wait text shows 42 seconds (plus/minus 1) on first
  paint, without any click or mount-started timer.
- A5. No fixture or code path renders a countdown, attempts line,
  expiry line, sender clause, or reason sentence whose source
  attribute is absent. Asserted per attribute by removal fixtures.
- A6. Never-share line present and non-empty in awaiting-code,
  verifying, expired, and locked fixtures; empty strings override
  for its key fails catalog validation.
- A7. `auto-submit` with `sensitive-change` and `payout-change`:
  completing the code emits no submit event; button press required.

### 18.2 Privacy gates

- A8. After typing a full code, the host element's attribute list
  contains no attribute whose value contains any 2-digit substring
  of the code; `localStorage`, `sessionStorage`, and cookies are
  untouched (storage spies at zero calls).
- A9. Event log capture for a full journey: `bz-otp-change` details
  contain only `filledLength`, `length`, `complete`; the code
  string appears in exactly one `bz-otp-complete` and at most one
  `bz-verification-submit` detail; destination label appears in no
  detail.
- A10. Showcase readout for complete/submit events shows the
  redacted form.
- A11. Disconnect, success, expired, and locked transitions each
  leave all box values empty (asserted via shadow inputs before
  unmount where applicable).

### 18.3 Entry behaviour

- A12. Paste table (section 7.1) executed as fixtures: full SMS
  sentence, short run, long run, two runs one valid, two valid
  runs, no digits. Box values and message codes match the table.
- A13. Bengali, Arabic-Indic, and fullwidth digit input folds to
  ASCII in box values and in the complete detail.
- A14. Simulated autofill: setting the first box value to the full
  code in one input event distributes across boxes and emits one
  change and one complete event.
- A15. Keyboard: one Tab enters the group at first empty box; Tab
  again exits; ArrowRight/Left/Home/End move as specified in both
  LTR and RTL pages; Backspace rules per section 7.1.
- A16. Enter with incomplete code shows `otp_incomplete` and emits
  no submit; Enter complete emits exactly one submit even with a
  simultaneous verify click.

### 18.4 Journey states

- A17. Wrong code: digits preserved, focus first box, attempts line
  matches host-fed numbers, component does not decrement them
  across a re-render.
- A18. Superseded: digits cleared, distinct message, focus first
  box. Expired by timestamp: boxes cleared and disabled, resend is
  the 56px primary, focus on resend when it was in a box.
- A19. Cooldown: resend focusable with `aria-disabled`, tap emits
  no event and does not change the wait text; at the instant, one
  polite announcement and the control enables.
- A20. Sends exhausted: resend and voice controls absent, factual
  line present, unexpired code still enterable and submittable.
- A21. Verifying: boxes read-only with digits intact, verify
  pending with label and width unchanged (bounding box equal within
  1px), duplicate submits suppressed.
- A22. Transport failure feed (`unknown_check_failed`): warning
  kind, digits preserved, no attempt line change.

### 18.5 Geometry, themes, motion

- A23. At 320px container: six boxes measure at least 44px inline,
  56px block, 4px gaps, no horizontal overflow. At 480px panel:
  boxes 56 x 56, 8px gaps, row width 376px.
- A24. Verify button min-block-size 56px; every link-button hit
  height at least 44px; eye toggle 44 x 44 when masked.
- A25. Dark fixture: no component-local hex values in the shadow
  stylesheet (validator grep); token names only from section 9.
- A26. Forced-colors fixture: boxes, filled state, invalid state,
  focus outline, and disabled state distinguishable by border width
  or system colour per section 15; `forced-color-adjust: none`
  absent.
- A27. Reduced-motion fixture: computed transition durations 0ms
  for state paint and message entry; end-state layout identical to
  full-motion fixture within 1px.
- A28. RTL fixture: box order and arrow behaviour physical LTR;
  destination line and resend row mirrored; countdown digits not
  reordered.
- A29. Bangla fixture: line-heights per section 4, letter-spacing
  0, Latin digits in boxes/countdown, per-box labels from the
  `otp.digit` template.
- A30. Zero emoji: shared text-scan over both component files and
  rendered fixtures returns zero hits.
