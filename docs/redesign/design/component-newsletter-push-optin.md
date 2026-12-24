# BazaarUI — Newsletter signup and push opt-in (`bz-newsletter-signup`, `bz-push-optin`)

Seat 72, Phase 2 design. Design spec only; no product code, no builds.
Two proposed single-file, zero-dependency Web Components for Phase 3.
Zero emoji anywhere in rendered output, templates, strings, or demo
data. Every glyph is a custom-built icon referenced by key only; this
spec contains no raw SVG and appliers copy no path data from it.
Token names only; canonical values live in `colour-light.md` and
`colour-dark-cvd.md`. This spec invents no hex and no token name.

Grounding, in precedence order:

1. Phase 1 `docs/redesign/research-integration.md` — privacy with no
   tracking (four-class contract, consent unchecked / separate /
   channel-specific / withdrawable, never bundled), footer trust and
   legal directive (newsletter consent unchecked and separate,
   channel-specific, double opt-in state honest, discount terms
   adjacent), toast and notification depth (push permission ethics),
   dark-pattern ban list (confirmshaming, pre-checked add-ons, coupon
   theatre, fake urgency), API and event grammar.
2. `docs/redesign/design-integration.md` — canonical-source ruling,
   batch 2 coordinator rulings R1–R5, interim rulings (badge fill
   primary, pop scale 1.2, canonical colour token names win).
3. Siblings: `component-market-footer.md` section 8.1 (newsletter
   slot boundary), `component-notification-centre.md` sections 1, 2,
   11 (channel law, push consent, `bz-push-consent` event),
   `inputs.md` (field anatomy, checkbox, switch, validation timing),
   `buttons.md` (variants, pending, group DOM order), `typography.md`,
   `spacing-layout.md`, `radius-shadow-elevation.md`, `motion.md`,
   `focus-forced-colors.md`, `badges-chips.md`.
4. Icons by key only from the delivered manifest: `mail`, `bell`,
   `bell-fill`, `check`, `check-disc`, `close`, `chevron-right`,
   `external`, `info-circle`, `warning-triangle`, `error-cross`,
   `shield-check`, `clock`, `gift`, `tag`, `box`, `chat`. No new key
   is proposed by this slice; a missing key is seat 85 / 97 business,
   never an applier-invented glyph.

## 0. Non-negotiable law for this slice

1. **Consent is unchecked, separate, specific, withdrawable.**
   Every consent checkbox starts unchecked, in every render, after
   every error, after every back-navigation restore. No consent is
   bundled with account creation, checkout, OTP, voucher collection,
   order placement, or another channel. Email consent never implies
   push, SMS, or WhatsApp consent, and the reverse. Withdrawal is
   available in the same surface family that collected consent, at
   equal or fewer steps than giving it, with no retention maze.
2. **No confirmshaming, ever.** Decline copy states the act plainly
   ("Not now", "No thanks", "Unsubscribe"). Banned constructions are
   listed in section 3.4 and validator-enforced. Decline and accept
   controls carry equal visual weight rules (section 6.3); a decline
   is never greyed into invisibility, shrunk, hidden behind a
   disclosure, or made to move.
3. **Soft prompt only after a value moment.** The push opt-in never
   renders on load, on first visit, in the header, in a banner, in
   the footer, during cart or checkout, or over a payment. It renders
   only where section 6.1 permits, after a host-asserted value
   moment, stating what will be sent and how often before any native
   permission request. The native request fires only from the
   shopper's tap on the accept control.
4. **Frequency honesty before consent.** No opt-in renders without a
   host-asserted frequency statement for that exact channel and
   category (section 3.2). "Occasional updates", "from time to time",
   and "we will not spam you" are not frequency statements and are
   rejected. If the host cannot state a cap, the component does not
   ask.
5. **State is host-confirmed, never assumed.** Submitted is not
   subscribed. Saved preference is not delivered. Permission granted
   is not subscription active. Each state word in section 5 and 7
   maps to one host-asserted fact; the component never upgrades a
   state on its own, never reads `Notification.permission`, never
   probes subscription endpoints.
6. **No data defaults, controlled state.** Absent or invalid host
   data renders the labelled unavailable form or nothing, per
   section 10. Never a demo heading promising a discount, never an
   invented sender name, frequency, subscriber count, or deadline.
7. **No tracking surface.** Neither component contains storage,
   network, analytics, cookies, fingerprinting, geolocation,
   `Notification`, or service-worker code. No open-tracking, no
   click-tracking parameters added to hrefs, no impression or dwell
   events, no prefetch. Class A / B / C / D rules of Phase 1 apply
   unchanged (section 11).
8. **44px floor, colour never alone, logical properties everywhere.**
   Every interactive element is at least `--bz-control-h-min` (44px)
   in block size. Checked, error, success, and declined states each
   carry shape, weight, or words in addition to colour. No
   `backdrop-filter`, no shadow animation, patch in place on state
   change so focus, typed email, and checkbox state survive host
   round-trips.

## 1. Scope and component boundary

### 1.1 `bz-newsletter-signup`

One email channel, one purpose, one form. It collects an email
address plus explicit per-purpose consent, or it shows the current
subscription state with withdrawal. It is composed by the host into
the footer `newsletter` slot (market-footer 8.1), a standalone
section, or an account preferences page; the anatomy is identical in
all three, only the container width changes (section 4).

It is not: a checkout email field, an account registration form, a
discount-code dispenser, a survey, or a multi-channel preference
centre. It asks for email only — no name, date of birth, gender,
phone, or preference quiz in v1, because every extra field is data
collected before consent to its use is meaningful.

### 1.2 `bz-push-optin`

The soft-prompt card and its state presentations (section 7). It
explains categories, collects per-category intent, and emits intent
events; the host owns the native permission request, subscription
mechanics, cooldown memory, and caps enforcement. It composes inside
the notification centre, the preferences surface, or inline after a
value moment (section 6.1). It is not a banner, modal, toast, header
control, or footer block, and it never auto-opens anything.

`bz-notification-preferences` (sibling, notification-centre 4.3)
remains the full per-category, per-channel manager. This slice owns
the ask and the immediate state echo; preferences owns the standing
record. Both use the same category vocabulary (section 6.2) and the
same state words, so a shopper never meets two names for one fact.

### 1.3 Channel law restated for this slice

Newsletter email is marketing unless the host asserts a transactional
purpose, and a transactional email (order confirmation, OTP) never
requires or implies newsletter consent. Push is a delivery channel
for subscribed inbox content (notification-centre section 1), never
a separate marketing stream. Offers, on either channel, are their
own category with their own consent, default off, and never borrow
transactional wording, iconography, or urgency.

## 2. Consent model

### 2.1 The four properties, made testable

| Property | Rule in both components |
|---|---|
| Unchecked | Initial `checked` is false by construction. Host data has no field that can pre-check a consent box; a host property attempting it is ignored and is a validator failure in fixtures. Restored drafts restore the email text only, never a tick. |
| Separate | One checkbox per purpose (newsletter) or category (push). No master "agree to all" box in the ask. Accepting one purpose never ticks, enables, or submits another. Submit is possible with any subset, including none — submitting with none ticked is a decline, handled by section 5.3, not an error. |
| Specific | Each checkbox label names channel, content, and sender or category in one whole template (section 3.3). Consent to "updates" without channel and content words does not render. |
| Withdrawable | Every subscribed / granted state presentation carries its withdrawal control in the same card (sections 5.5, 7.3). Withdrawal needs no login wall beyond the host's normal account gate, no reason, no survey, no confirm dialog with shaming copy; one optional plain confirm is permitted only where withdrawal is irreversible for that channel, and its decline word is "Keep subscription" / "Keep notifications", never a guilt line. |

### 2.2 What consent is not

- Typing an email address is not consent. The consent act is the
  tick plus submit, or the explicit subscribe button whose label
  itself states the act where the single-purpose form of section 4.3
  applies — and even there, the frequency and withdrawal lines sit
  above the button, not below it.
- Placing an order, creating an account, verifying an OTP, or
  collecting a voucher never ticks, submits, or implies either
  component's consent. Hosts must not wire these events to consent
  intents; the acceptance fixture scans host wiring examples in the
  showcase for it (NL-18).
- A pre-existing account email is not newsletter consent. When the
  host knows the signed-in email, it may prefill the field as data
  (section 10.2) with the box still unchecked and the label stating
  that ticking is the consent act. Prefill is presentation, not
  permission.
- Double opt-in confirmation is the consent completion for email
  where the host asserts it (section 5.4); the form submit alone is
  "confirmation sent", never "subscribed".

### 2.3 Decline memory and cooldown

Declining is remembered by the host, is never a negative signal, and
is never circumvented through another surface (notification-centre
decision 8). Contracts:

- Push decline: host cooldown minimum 90 days or until the next
  distinct value moment, whichever is later. The component renders
  the prompt only when the host asserts `prompt-eligible`; it keeps
  no timer and no storage of its own.
- Newsletter dismissal (where the host offers a dismiss control on a
  standalone placement, section 4.4): host remembers dismissal for
  minimum 90 days on that placement. The footer slot placement has
  no dismiss control and needs none; it is passive chrome the
  shopper scrolls past, which is exactly why it must never escalate
  into a popup, slide-in, or exit-intent overlay. Exit-intent
  triggers are banned for both components.
- A decline on one surface suppresses the ask on every surface for
  the cooldown. Re-asking in the footer after a centre decline, or
  by email after a push decline, is circumvention and fails review.
- Decline state is never rendered back as a nag ("You turned this
  off — turn it back on?") outside the preferences surface, where
  the standing state simply reads off with its control.

## 3. Honesty and privacy copy law

### 3.1 Structured claims only

Every persuasive line is composed from host-asserted structured
fields. Free-text headline fields do not exist in the schema.

Newsletter claim fields: `senderName`, `purpose` (closed:
`offers`, `new-arrivals`, `price-drops`, `seller-stories`,
`service-news`), `frequency` (section 3.2), optional `incentive`
(section 3.5). Push claim fields per category: category kind,
`frequency`, `quietHours` where applicable.

A claim renders only when sender or category, purpose, and frequency
are all present. Missing any part omits that purpose row or the whole
card (section 10.4) — there is no degraded headline-only form, no
"Join our newsletter" with nothing under it.

### 3.2 Frequency statement grammar

Frequency is structured, closed, and numeric:

```text
frequency = {
  maxPerPeriod: integer 1..31,
  period: "day" | "week" | "month",
  typicalLabel?: host text, e.g. "usually 1 a week"
}
```

Rendered by whole template: "At most {max} emails a {period}." plus
the typical label when supplied. Push transactional categories use
the per-event form instead: "Order updates only, usually 3 to 5
messages per order" — structured as `{ minPerEvent, maxPerEvent,
eventNoun }`, rendered by template, never free text alone.

Rules: the cap is a ceiling the host enforces, stated before consent,
and repeated in the subscribed state. A cap the host later raises is
a new consent ask, not a silent edit; the component renders the
host-asserted cap and the preferences surface shows the change.
Quiet hours for non-transactional push are stated where consent is
collected: default contract no subscribed or offer push between
10 pm and 8 am Asia/Dhaka, host-asserted, rendered by template with
host-supplied times and timezone name, never defaulted by the
component. Marketing push cap at most one per day, and only with
offers consent (notification-centre 11.3).

### 3.3 Consent label templates

Whole templates, never fragment concatenation. English defaults;
Bangla in section 13.3; host overrides through `strings`.

- Newsletter, per purpose: "Email me {purposeLabel} from
  {senderName}. At most {max} a {period}. I can unsubscribe in
  every email."
- Push, per category: "{categoryLabel} by push. {frequencyLine}"
  with the category's content named in the label, for example
  "Order and delivery updates by push."
- Withdrawal line, always visible before consent, small role:
  "You can turn this off any time in {preferencesLabel}." where the
  host supplies the preferences href; without a href the line names
  the surface in words and renders no dead link.

### 3.4 Banned vocabulary and constructions

Validator-enforced in strings, host claim fields, and demo data;
runtime-rejected where the field is host text (that purpose or card
does not render):

- Confirmshaming: "No, I hate saving money", "I do not want offers",
  any decline label that attributes a negative trait, motive, or
  loss to declining. Decline labels are closed: "Not now",
  "No thanks", "Skip", "Unsubscribe", "Turn off".
- Unqualified claims: "never miss out", "exclusive deals just for
  you" without a stated scope, "join thousands" or any subscriber
  count without host as-of data (this schema has no count field, so
  counts never render), "we will not spam you", "100% safe",
  "risk-free", "guaranteed" anything.
- Fake urgency: countdowns, "offer ends soon" without a real
  host-asserted deadline rendered as an absolute date and time,
  seats-left or stock language attached to a signup.
- Pre-checked or bundled phrasing: "by subscribing you also agree
  to" followed by anything beyond the stated purpose; terms links
  may govern the service, they may not smuggle a second channel.

### 3.5 Incentive honesty (discount for signup)

An incentive is permitted only as structured data adjacent to the
consent it rewards, never as the headline alone:

```text
incentive = {
  kind: "percent" | "amount" | "free-delivery",
  valuePoisha?: integer, percent?: integer 1..90,
  minSpendPoisha?: integer, scopeLabel: host text,
  expiresAt: offset datetime, termsHref, termsLabel
}
```

All fields required for the kind; any missing part omits the
incentive line entirely and the form renders without it. Rendered
adjacent (same card, above the consent checkbox): amount through
the price-tag anatomy, integer poisha, taka span isolated, minimum
spend and scope in words, expiry as absolute date, terms link 44px.
The incentive is delivered only after double opt-in confirmation
where asserted, and the copy says so before consent: "sent after
you confirm your email". A code shown instantly on submit while the
copy implied confirmation-first, or withheld after confirmation
while the copy promised it, are both honesty defects. Coupon theatre
is banned: no scratch card, spin wheel, or reveal animation; the
code, when host-delivered, is plain text with a copy control.

### 3.6 Privacy lines

- Purpose line at capture, always: what the address or permission
  will be used for, in the consent label itself (3.3), not only in a
  linked policy. The privacy policy link sits beside it, 44px,
  host href allowlisted; absent href renders no link and no invented
  policy claim.
- No invented privacy claims: "we never share your data" renders
  only as host-asserted structured fact with policy href; the
  component authors no such sentence. Shadow DOM is not a privacy
  boundary and the docs for these components say so.
- Shared-device honesty: the subscribed state masks the email
  (section 5.5). Push payloads stay generic per
  notification-centre 11.4; this spec adds: no newsletter subject or
  sender trickery is a component concern, but demo data must not
  model deceptive subjects ("Re: your order" for marketing).
- Data minimisation: the form collects email only (1.1). Push
  categories collect no location, contacts, or device data; a host
  needing more asks elsewhere with its own consent.

## 4. Newsletter anatomy and measurements

All spacing from the `--bz-space-*` scale; px are 16px-root
equivalents. Container queries on the named `bz-shell` container at
allowlisted thresholds only (360 / 400 / 480 / 560 / 768 / 900 /
1024 / 1200); no viewport queries inside the component. Standalone
with no host container, the narrow layout renders.

### 4.1 Card shell

| Part | Measurement |
|---|---|
| Surface | Transparent in footer slot (footer owns the band); `--bz-surface` with 1px `--bz-border`, radius `--bz-radius-lg` (16) in standalone / preferences placement |
| Padding | `--bz-space-6` (16) inline and block standalone; 0 in footer slot, where the engage track (260–300px at 1200+, market-footer 2.3) is the measure |
| Max inline size | `--bz-shell-form` standalone; 100 percent of slot in footer; never wider than `--bz-shell-reading` (720) |
| Stack gap | `--bz-space-5` (12) between heading block, field block, consent block, action row, privacy line |
| Icon | `mail` 20px beside heading, `--bz-primary-text`, `aria-hidden`; heading text carries meaning |

### 4.2 Heading block

- Heading: `label` role promoted to 17px/24 weight 650 in standalone
  placement; 14px/20 weight 600 in footer slot, matching footer
  column hierarchy so the slot never out-shouts legal content.
  Heading level host-configured (`heading-level` 2–4, mechanical
  default 2). Heading text is host data composed from purpose and
  sender, for example "Offers by email from {senderName}"; absent
  sender or purpose, no card (3.1). No default heading exists.
- Sub-line: body-sm 14px/20, `--bz-text-muted`, max 52ch, the
  frequency template line plus typical label. This line is the
  honesty core of the card and is never truncated, never tooltip-only.

### 4.3 Field and consent block

- Email field per `inputs.md`: label visible always ("Email
  address", catalog), never placeholder-as-label; input block size
  52px (`--bz-control-h-lg` family), text 16px `input` role so
  mobile browsers do not zoom; inline padding `--bz-space-5` (12);
  `mail` adornment icon 18px at inline-start, gap `--bz-space-4`
  (8), decorative; clear control appears only when the field has
  text, 44 by 44 hit area, `close` icon 16px, name "Clear email
  address".
- `type="email"`, `autocomplete="email"`, `inputmode="email"`,
  `autocapitalize="none"`, `spellcheck="false"`, `dir="ltr"` on the
  input itself in every locale (section 13.2). Required and optional
  markers follow inputs.md; in this form the field is required for
  the act and the label says so in words, not asterisk alone.
- Consent checkboxes: native input, custom-drawn box 20 by 20,
  radius `--bz-radius-small` (6), row min block size 44, box-to-label
  gap `--bz-space-4`, label 15px/22 weight 400, `--bz-text`. Checked
  fill `--bz-primary`, `check` glyph 14px in `--bz-on-primary`.
  One row per purpose, maximum 4 purposes rendered; a fifth purpose
  is a host defect the validator fails and the component omits
  beyond the fourth in host order. Single-purpose form still shows
  its one checkbox; the button-label-only variant was rejected
  (section 16, C2).
- Helper line under the field, small 13px/18 `--bz-text-muted`:
  what happens next, host-asserted per double opt-in state
  ("We will email a confirmation link first." or, only where the
  host asserts single opt-in, "You are subscribed as soon as you
  submit."). Absent assertion, no helper line and submit is disabled
  with reason (section 10.4): the shopper must know which world
  they are in before consenting.

### 4.4 Action row

- Submit: primary button, min block size 48, inline padding
  `--bz-space-7` (20), label verb-plus-object from catalog
  ("Subscribe by email"), pending state per buttons.md (label and
  width preserved, `aria-disabled`, spinner arc 16px). Full inline
  width below container 400; auto width at 400 and up, inline-start
  aligned. In the footer slot at 260–300px the button is full width;
  the slot must not clip a 48px button plus 16px field at 320px
  container (market-footer 8.1 restated as acceptance NL-03).
- Decline / dismiss: standalone placement only, ghost button, min
  block 44, label closed set (3.4), placed after submit in DOM
  order, same row at 400 and up with gap `--bz-space-4`, stacked
  below submit under 400. Footer slot has no decline control
  (2.3); preferences placement has no decline control because the
  standing state is the control.
- Privacy line below actions: small 13px, `--bz-text-muted`,
  withdrawal template (3.3) plus privacy policy link where supplied,
  link row 44px, `--bz-primary-text`, persistent underline.

### 4.5 Responsive summary

| Container | Layout |
|---|---|
| Below 400 | Single column; submit full width; decline stacked; heading 17px standalone |
| 400–559 | Submit auto width; decline inline after submit |
| 560–767 | Field and submit may share a row only when no consent checkbox is present — which never happens in this spec (4.3), so single column stands; stated to close the common inline-form pattern explicitly |
| 768 and up | Standalone card padding `--bz-space-8` (24); measure capped at `--bz-shell-form`; footer slot follows footer grid |

The inline email-plus-button row with consent text shrunk beneath is
banned at every width: it makes the button the visual consent and
the checkbox an afterthought, which inverts section 2.

## 5. Newsletter states

Controlled throughout: the component emits intents and renders
host-patched `state`; it never flips its own state. Every state is
reachable and testable.

### 5.1 State table

| State | Host fact | Presentation |
|---|---|---|
| `idle` | Not subscribed, eligible to ask | Form as section 4, box unchecked, email empty or host-prefilled as data |
| `editing` | Shopper typing (internal presentation only) | Field focus ring; no validation error before first submit attempt or blur after edit, per inputs.md timing |
| `invalid-email` | Client format check or host rejection of format | Error summary pattern of inputs.md: `error-cross` 16px, `--bz-danger-text` message tied by `aria-describedby`, field border `--bz-danger-text` plus message words, never colour alone; typed value and checkbox state preserved |
| `no-consent` | Submit with no purpose ticked | Not an error. Inline notice, `info-circle` 16px, `--bz-text` on `--bz-primary-soft`: "Nothing was subscribed. Tick a box if you want these emails." Focus moves to the first checkbox. No event beyond the intent already emitted; no retry nag |
| `pending` | Submit intent emitted, host round-trip in flight | Submit pending per buttons.md; field and checkboxes `aria-disabled`, values preserved; duplicate submits impossible by construction |
| `confirmation-sent` | Host asserts confirmation email sent (double opt-in) | Form replaced by status panel (5.4); email masked; resend control with host-asserted cooldown |
| `subscribed` | Host confirms subscription active per purpose | Status panel per purpose with withdrawal (5.5); no form |
| `already-subscribed` | Host asserts address already subscribed | Same panel as `subscribed` with the already wording; never an error, never reveals more than the shopper typed (5.6) |
| `unsubscribed` | Host confirms withdrawal | Plain confirmation panel, what stopped, what did not (transactional email unaffected, stated only where host asserts it), resubscribe is a fresh idle form behind an explicit button, never auto-reopened with a tick |
| `pending-unsubscribe` | Withdrawal intent in flight | Withdrawal control pending; state words stay at confirmed subscribed until host patches |
| `error` | Host failure (network, server) | Error panel in place, form values preserved, retry is resubmit; message states what failed and that nothing was subscribed or unsubscribed, whichever is true; host message never invents a cause |
| `unavailable` | Missing or invalid claim data, or host asserts service paused | Nothing renders in footer slot; standalone renders labelled unavailable panel with reason words and no form (10.4) |
| `loading` | Host loading subscription state (preferences placement) | Skeleton mirroring card geometry, `--bz-surface-inset` blocks, `aria-busy`, visually-hidden status; no form during loading, because asking before knowing current state could double-consent |

### 5.2 Validation honesty

Client format check is a typo guard, not a deliverability claim:
message wording is "This email address looks incomplete" for format,
never "invalid email" as a verdict on the person. Host rejection
reasons are closed: `format`, `disposable-domain` (only where host
policy states it in the message with the policy named), `rate-limited`
(with host-asserted retry time), `service-error`. A rejection never
reveals whether an address is subscribed to someone who did not type
it (5.6). Plus-addressing and subdomains are accepted; the component
normalises nothing beyond trimming surrounding whitespace, and never
lowercases the displayed value.

### 5.3 Submit with no consent

Covered in the state table because it is the load-bearing case:
the form must be submittable in the untouched state so that doing
nothing is a complete, respected answer. Disabling submit until a
box is ticked was rejected (C3): it turns the checkbox into a gate
to unlock a button rather than a consent act, and it hides the
decline path.

### 5.4 Double opt-in presentation

Where the host asserts `double-opt-in`, `confirmation-sent` panel:
`mail` icon 24px in a 40px disc (`--bz-primary-soft` fill,
`--bz-primary-text` icon), heading "Confirm your email", body
template: "We sent a confirmation link to {maskedEmail}. You are
not subscribed until you open it. The link expires {expiryLabel}."
Expiry is host-asserted absolute label; absent expiry, the sentence
is omitted, never guessed. Resend button (secondary, 48) with
host-asserted cooldown stated in words ("You can resend in 5
minutes"); during cooldown the button is `aria-disabled` with the
reason in its accessible name. Incentive line, where present,
repeats its delivery condition here (3.5). The panel never says
"Welcome" or "You are in" before confirmation.

Single opt-in, where host asserts it, goes straight to `subscribed`
and the helper line said so before consent (4.3). The component
does not choose the model; it renders the asserted one honestly and
refuses to ask when neither is asserted.

### 5.5 Subscribed and withdrawal presentation

Per subscribed purpose, one row: `check-disc` 18px
`--bz-success-text`, purpose label, frequency cap repeated, masked
email (first character, three asterisks, domain; for example
"a***@example.com"), subscribed-since date only where host supplies
it, and an "Unsubscribe" ghost button min block 44. Masking is
presentation on shared devices, not security, and the copy does not
claim otherwise. Reveal of the full address is an explicit tap
("Show address") that re-masks on blur or after 30 seconds; the full
address is host data rendered only in this state, never reflected
to an attribute.

Withdrawal emits the intent; on host confirmation the row becomes
the `unsubscribed` panel. Withdrawal from email marketing never
touches order, delivery, or security email, and the panel states
that boundary where the host asserts those channels exist.

### 5.6 Enumeration safety

`already-subscribed` wording is identical whether the address was
subscribed years ago or just now, and the confirmation-sent panel
is the response to every well-formed submit in double opt-in mode,
including for already-subscribed addresses, so the form cannot be
used to probe who is subscribed. Hosts are contractually bound to
this behaviour; the showcase fixture demonstrates identical panels
for both cases (NL-14).

## 6. Push opt-in model

### 6.1 Where and when it may render

All conditions must hold; the host asserts each, the component
renders only on the conjunction:

1. Placement is notification centre, preferences surface, or inline
   immediately after a value moment in the flow that created it.
   Value moments are closed: `order-placed`, `first-seller-message`,
   `price-drop-subscription-created`, `back-in-stock-subscription-created`,
   `voucher-received`. The host asserts which one; the card copy
   names it ("Get delivery updates for this order").
2. `push-state` is `default` (not asked) for the ask form;
   `granted`, `denied`, and `unsupported` render their state forms
   (section 7), never the ask.
3. Host asserts `prompt-eligible` (cooldown satisfied, not in cart
   or checkout, no modal open, not first visit).
4. Every category offered carries a frequency statement (3.2).

Banned placements, structurally: page load, first visit, header,
banner, footer, toast, modal, slide-in, exit intent, scroll-depth
trigger, time-on-page trigger, cart, checkout, payment, OTP screen.
The component has no timer, scroll, or intersection code with which
to implement them; validator bans the APIs (section 14).

### 6.2 Categories

Closed vocabulary, shared with notification-centre 3.1 push
categories and preferences:

| Category | Covers | Default in ask | Frequency form |
|---|---|---|---|
| `orders` | Order, delivery, payment, refund, return transitions | Unchecked | Per-event (3.2) |
| `messages` | Seller and support messages | Unchecked | Per-event, host-stated |
| `price-stock` | Subscribed price drops, back-in-stock, voucher expiry | Unchecked | Cap per period plus quiet hours |
| `security` | Sign-in and credential events | Unchecked; may be presented as part of account security only where host asserts it is not marketing | Per-event |
| `offers` | Marketing campaigns and personalised offers | Unchecked, separate, last, visually separated by `--bz-space-6` gap and its own sub-heading "Offers" | Cap at most 1 per day plus quiet hours |

No category is pre-checked, including `orders` after an order: the
value moment earns the ask, not the answer. A category the host
cannot deliver (no inbox item behind it, per channel law) is not
offered. `system` notices are inbox-only and never a push category.

### 6.3 Ask anatomy and measurements

Card: `--bz-surface` (panel placement: `--bz-surface-overlay` to sit
on the centre surface), 1px `--bz-border`, radius `--bz-radius-lg`
(16), padding `--bz-space-6` (16), stack gap `--bz-space-5` (12).
Max inline size 100 percent of centre panel (380px, header ruling)
or `--bz-shell-form` inline / preferences. No shadow in panel
placement (the panel already carries `--bz-shadow-3`); standalone
inline placement shadow level 1 per radius-shadow-elevation.

- Heading row: `bell` icon 20px `--bz-primary-text` in 40px disc
  `--bz-primary-soft`, gap `--bz-space-5`; heading 17px/24 weight
  650 composed from value moment, for example "Delivery updates for
  this order"; sub-line body-sm `--bz-text-muted`: what push is and
  is not — "Push messages appear on this device. They mirror your
  notification inbox; turning push off never deletes inbox items."
  The mirror sentence is mandatory; push sold as the only record is
  a false scarcity claim.
- Category rows: checkbox rows identical geometry to newsletter
  consent rows (20px box, 44px row, 15px label), each label carrying
  its frequency line as a second line, small 13px
  `--bz-text-muted`, indented to the label column. Icons per
  category, 18px, decorative: `box` orders, `chat` messages, `tag`
  price-stock, `shield-check` security, `gift` offers. Icon never
  replaces the category word.
- Quiet-hours line where any non-transactional category is offered:
  `clock` 16px, small 13px, template with host times and timezone.
- Action row: "Turn on notifications" primary, min block 48;
  "Not now" secondary, min block 48, same inline padding, adjacent
  with gap `--bz-space-4`. Equal height and padding is the equal
  weight rule; primary fill versus secondary outline is the only
  difference, and decline is never a bare text link while accept is
  a filled button. Below container 400 both buttons full width,
  accept first in DOM, decline second, stacked gap `--bz-space-4`.
  DOM order equals visual order in RTL and LTR alike.
- No close `close` icon in the ask card: "Not now" is the dismissal,
  with a name a screen reader can act on. An icon-only escape beside
  a labelled decline splits the decline into two unequal paths.

### 6.4 The native permission handoff

Tapping "Turn on notifications" with at least one category ticked
emits `bz-push-consent` (section 10.3) with decision
`granted-intent`; the host then fires the native request from that
same user gesture. Tapping it with none ticked is the no-consent
case, mirroring 5.3: inline notice "Nothing was turned on. Tick a
category if you want these messages.", focus to first checkbox, no
native request, no decline recorded — the shopper has not declined,
they have not chosen, and recording a decline would start a cooldown
they never asked for. "Not now" emits decision `declined` and the
host starts the cooldown (2.3).

The component never calls the native API, never renders a fake
browser prompt illustration that mimics the real one, and never
instructs the shopper to tap "Allow" in words that presume the
outcome. Where the host asserts the browser will show its own
prompt, one honest line may precede the buttons: "Your browser
will ask you to confirm." — catalog template, host-asserted flag,
absent by default.

## 7. Push states

| State | Host fact | Presentation |
|---|---|---|
| `ask` | Section 6.1 conjunction | Ask card (6.3) |
| `pending` | Intent emitted, native prompt or subscription in flight | Buttons pending / `aria-disabled`, category rows preserved, status line "Waiting for your browser" only where host asserts the native prompt is open |
| `granted` | Permission granted and subscription active per category | State card: `bell-fill` 20px, per-category rows with state word "On" and frequency cap, "Turn off" per category or manage link to preferences; never a merged "Notifications on" across categories |
| `partial` | Some categories on, some off | Same card, each row states its own fact; offers off reads "Off" plainly, never as a warning |
| `denied` | Browser permission denied | `bell` icon, heading "Push is blocked in your browser", generic instructions to change it in browser settings, no re-prompt control, no guilt copy, inbox still works stated in words. Instructions name no browser brand and no menu path the component cannot verify |
| `unsupported` | Host asserts push unsupported on this device or browser | Plain panel stating push is unavailable here and inbox and email channels are unaffected where asserted; no install-the-app upsell unless host supplies app links under market-footer 8.2 rules |
| `declined-cooldown` | Decline remembered | Renders nothing in centre and inline placements; in preferences, the standing off state with its control, no reference to the decline |
| `error` | Subscription round-trip failed after permission granted | Error panel distinguishing the two facts: "Your browser allowed notifications, but turning them on here failed. Nothing is on yet." Retry button re-emits intent; permission state is never misreported as subscription state |
| `unavailable` | Missing frequency, category, or eligibility data | Renders nothing outside preferences; labelled unavailable inside preferences |
| `loading` | Host loading push state | Skeleton card geometry, `aria-busy`, no ask during loading |

### 7.1 Granted is per category, per device

Copy states the scope: "on this device" in the granted card,
because push permission is a device fact and claiming account-wide
coverage would lie on the shopper's second phone. Turning off here
states whether it affects other devices, host-asserted; absent
assertion, the line is omitted rather than guessed.

### 7.2 Frequency and quiet hours in state

The granted card repeats each category cap and quiet hours exactly
as consented. If host policy later tightens a cap, the card shows
the tighter cap; loosening requires a fresh ask for that category
(3.2) and the card shows the consented cap until then.

### 7.3 Withdrawal

"Turn off" per category, ghost or secondary button min block 44,
emits intent, host confirms, row patches to off. Turning off all
categories is offered as one control only in preferences, labelled
"Turn off all push notifications", never pre-armed, and it never
touches inbox contents or email consent. Withdrawal never triggers
a win-back offer, discount, or survey inside the card.

## 8. Colour tokens (names only)

Private alias block per Phase 1 token architecture; body CSS uses
aliases with no fallbacks beyond canonical token fallbacks copied
from the colour tables. No primitive `--bz-p-*`, no invented name.

| Element | Token |
|---|---|
| Card surface standalone / panel | `--bz-surface` / `--bz-surface-overlay` |
| Footer slot | Transparent; footer band shows through |
| Card border, hairlines | `--bz-border`; field border `--bz-border-strong` |
| Heading, labels, body | `--bz-text` |
| Sub-line, frequency, privacy, helper | `--bz-text-muted` |
| Icon disc fill / icon | `--bz-primary-soft` / `--bz-primary-text` |
| Field background / text | `--bz-surface` / `--bz-text`; placeholder `--bz-text-muted` |
| Checkbox unchecked box / checked fill / glyph | `--bz-surface` with `--bz-border-strong` border / `--bz-primary` / `--bz-on-primary` |
| Primary button | Per buttons.md: `--bz-primary`, label `--bz-on-primary` |
| Secondary / ghost decline | Per buttons.md; label `--bz-text`, border `--bz-border-strong` where outlined |
| Error message, icon, field border | `--bz-danger-text`; error panel `--bz-danger-tint` |
| No-consent notice | `--bz-primary-soft` background, `--bz-text` words, `info-circle` `--bz-primary-text` |
| Success disc / icon / state word | `--bz-success-tint` / `--bz-success-text` / `--bz-text` with weight 600 |
| Warning (rate-limited, cooldown) | `--bz-warning-tint` background, `--bz-warning-text` icon and heading word, `--bz-text` body |
| Skeleton | `--bz-surface-inset` |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring` double ring |
| Disabled-with-reason | `--bz-disabled-fill`, `--bz-disabled-text`, reason in `--bz-text-muted` |

Banned here: `--bz-sale` and sale-context button variant (nothing in
a consent ask is a discount action; the incentive line is text),
`--bz-accent` (marigold is stars only), `--bz-saved`, category tints
`--bz-cat-*`, `--bz-scrim`. Offers category uses no special hue;
separation is spacing, sub-heading, and words, so marketing never
borrows urgency colour. Contrast obligations are the declared pairs
of the canonical tables on both `--bz-surface` and the footer muted
band; a host theme breaking a declared pair is a theme failure in
the CI contrast matrix, not a local override.

## 9. Typography

Roles from typography.md; no intermediate sizes.

| Element | Role |
|---|---|
| Standalone heading | 17px / 24, weight 650 |
| Footer-slot heading | 14px / 20, weight 600 |
| Sub-line, body | `body-sm` 14px / 20, weight 400 |
| Field label, checkbox label | 15px / 22, weight 400; field label weight 600 |
| Field text | `input` 16px minimum, weight 400 |
| Frequency second line, helper, privacy, quiet hours | `small` 13px / 18, weight 400 |
| Error and notice text | `body-sm` 14px / 20, weight 400, heading word weight 600 |
| Button labels | `button` 15px / 600 |
| Masked email, dates in state rows | `small` 13px, tabular numerals; email bidi-isolated |
| Incentive amount | Price-tag anatomy; taka span isolated; never mono |

Weights 400–700 only, no italic. Bangla faces structurally appended
outside the host `--bz-font` override. Consent labels never truncate;
rows grow. Frequency lines never truncate; they are the contract.

## 10. API (Phase 1 grammar)

Closed attribute types, one copied parser per type; invalid renders
unavailable, never zero, never a default choice. No data defaults
ever; only presentational and mechanical defaults, each named.
Every attribute has a camelCase property; pre-upgrade property
capture; controlled state; named slots only; literal event names,
never dynamically constructed.

### 10.1 `bz-newsletter-signup` attributes and properties

| Attribute | Type | Meaning |
|---|---|---|
| `placement` | enum `footer` / `standalone` / `preferences` | Mechanical; absent renders `standalone` |
| `state` | enum per 5.1 | Host-asserted; absent renders `unavailable`, never `idle` — asking before knowing state could double-consent |
| `opt-in-model` | enum `double` / `single` | Host-asserted; absent disables submit with reason (4.3) |
| `heading-level` | int 2 to 4 | Mechanical; absent renders 2 |
| `dismissible` | boolean presence | Standalone only; renders decline control; ignored in footer and preferences |
| `lang` / `dir` | standard | Inherited; drives strings and logical layout |

Properties: `purposes` (array of purpose objects, 3.1 / 3.5),
`senderName`, `privacyHref`, `preferencesHref`, `maskedEmail`,
`subscribedPurposes` (array of purpose kinds with `sinceLabel`),
`strings` (catalog overrides, section 13). The typed email is
internal transient state, never a property the host sets after
typing begins, never reflected to an attribute (Class D, section 11).
Host prefill arrives as `prefillEmail` property before first
interaction and is treated as data, not consent (2.2).

Slots: `incentive-terms` is not a slot; terms are data (3.5). One
named slot, `extra-note`, for host legal line under the privacy
line; slot content cannot replace consent labels, frequency lines,
or state words.

### 10.2 `bz-push-optin` attributes and properties

| Attribute | Type | Meaning |
|---|---|---|
| `placement` | enum `centre` / `preferences` / `inline` | Mechanical; absent renders `inline` |
| `state` | enum per section 7 | Host-asserted; absent renders nothing outside preferences |
| `push-state` | enum `granted` / `denied` / `default` / `unsupported` / `unknown` | Host-asserted, shared with notification-centre 11.1; absent renders no ask |
| `value-moment` | closed enum, 6.1 | Required for `ask` in inline placement |
| `prompt-eligible` | boolean presence | Host-asserted cooldown and context gate; absent means not eligible |
| `heading-level` | int 2 to 4 | Mechanical; absent renders 2 |

Properties: `categories` (array: kind, frequency, quietHours,
state per category), `preferencesHref`, `strings`. No property
carries a subscription endpoint, key, or device identifier; those
never enter the component.

### 10.3 Events

All events bubble and are composed; identity first and unlocalised;
no-op suppression (turning off an off category emits nothing;
resubmitting while pending emits nothing).

| Event | Cancelable | Payload | Sensitivity |
|---|---|---|---|
| `bz-newsletter-subscribe` | Yes | `purposes` (array of kinds ticked), `email` | Class D, never-log |
| `bz-newsletter-unsubscribe` | Yes | `purpose` | Class C |
| `bz-newsletter-dismiss` | Yes | `placement` | Class C |
| `bz-newsletter-resend` | Yes | none beyond identity | Class C |
| `bz-push-consent` | Yes | `categories` (array), `decision` (`granted-intent` / `declined`) | Class C |
| `bz-push-withdraw` | Yes | `category` | Class C |

`bz-push-consent` is the notification-centre 14.4 event, reused
byte-for-byte in name and payload shape; this slice does not fork
it. Payloads never contain frequency text, incentive values, hrefs,
or shopper prose. The one Class D payload, the email address, is
emitted once at submit intent, marked never-log in the event
registry, and host handlers must not log, persist to analytics, or
place it in a URL. Consent tokens, confirmation links, and
unsubscribe tokens never appear in query or fragment generated by
these components; confirmation and unsubscribe landing pages are
host surfaces bound by the same URL bans.

### 10.4 Invalid and absent data

- Newsletter: missing sender, purpose, frequency, or opt-in model
  renders `unavailable` (nothing in footer slot; labelled panel
  standalone) and no form. Unknown purpose kind omits that purpose;
  all purposes unknown renders unavailable. Incentive missing any
  required field omits the incentive only. Invalid privacy or
  preferences href (allowlist: same-origin path or https, no
  scheme-relative, no `javascript:`, no data URL) omits that link,
  never the consent label around it.
- Push: missing frequency for a category omits that category;
  no categories left renders nothing. `ask` without
  `prompt-eligible` or, inline, without `value-moment` renders
  nothing — silence is the correct failure mode for an ask.
- Invalid state enum renders unavailable, never idle or ask.
  Invalid frequency numbers (zero, negative, fractional, cap above
  the grammar bound) omit the purpose or category; never clamped,
  never rounded into a promise the host did not make.

## 11. Privacy classes applied

- Class A never: analytics, beacons, fingerprinting, cookies,
  cross-site identifiers, precise location, contacts, clipboard
  reads, keystroke timing, any network request of its own including
  error reporting. Static validator bans the APIs (section 14).
- Class B opt-in persistence: neither component persists anything.
  Decline cooldown and dismissal memory are host-owned; if the host
  stores them on device, they are non-personal preference keys under
  the `bz:v1` inventory with expiry, disclosed in the host privacy
  doc, cleared by clear-all and offered for clearing at logout.
- Class C host-owned personal data: subscription state, masked
  email, category states — rendered and intent-emitted only, never
  stored or fetched by the library.
- Class D sensitive transient: the typed email address. Memory-only,
  never reflected to attributes, never persisted, never in title,
  URL, toast, or readout; emitted once in the subscribe intent,
  never-log. Showcase readout redacts it; demo data uses clearly
  fictional addresses on reserved example domains.
- No storage as identity, no library helper minting device ids, no
  email-hash avatar services, no tracking pixels. The components
  add no tracking parameters to any href and render host hrefs
  byte-for-byte after allowlist validation; external targets carry
  `rel="noopener noreferrer"`.

## 12. Accessibility

- Landmarks and headings: neither component adds a landmark by
  default. Standalone newsletter may opt into `role="region"` with
  the heading as its label via host attribute, following the Phase 1
  landmark opt-in rule. Heading level from `heading-level`; state
  panels keep the same heading element patched in place so heading
  navigation survives state change.
- Form semantics: real `form` element in newsletter with submit
  button; fieldset and legend for the purpose checkbox group
  ("Choose what to receive") and the push category group ("Choose
  what to receive by push"); each checkbox a native input with a
  real label element; frequency second line inside the label or
  tied by `aria-describedby` intra-root only. IDREFs never cross
  the shadow boundary.
- Accessible names: submit "Subscribe by email"; decline names are
  their visible closed-set words; unsubscribe names its purpose
  ("Unsubscribe from offers by email"); turn-off names its category
  ("Turn off order updates by push"); resend names its cooldown
  state. Icon-only controls: only the field clear control, named in
  4.3. No other icon-only control exists in this slice.
- Errors: error summary receives focus on submit failure per
  inputs.md, lists each problem as a link to its field intra-root,
  and the field message is tied by `aria-describedby` with
  `aria-invalid` set only while the error stands. No-consent notice
  is not an error: it does not set `aria-invalid`, does not use
  assertive announcement, and moves focus to the first checkbox
  with the notice as its description for that encounter.
- Live regions: exactly one polite status region per component,
  outside any busy container, announcing state confirmations
  ("Confirmation email sent", "Unsubscribed from offers",
  "Order updates by push are on") once per host-confirmed change.
  No assertive region; nothing here is an emergency. Pending states
  announce nothing until confirmed or failed.
- Focus: double ring per focus-forced-colors, 5px footprint, inset
  variant where the footer slot or centre panel clips. State change
  never drops focus to body: form-to-panel transitions move focus
  to the panel heading (`tabindex="-1"`); panel-to-form (resubscribe)
  moves focus to the email field; withdrawal row removal moves
  focus to the card heading. Resize across container thresholds
  preserves focus and typed value.
- Keyboard: plain Tab order equals DOM order; Space toggles
  checkboxes; Enter in the email field submits the form; Escape
  does nothing in either component (neither is an overlay; the
  centre panel owns Escape). No roving tabindex, no arrow-key
  promises.
- Targets: every control at least 44px block size; checkbox hit
  area is the full 44px row, not the 20px box. At 200 percent text
  scale rows grow, buttons wrap labels without truncation, and no
  horizontal scroll appears at 320px container width.
- Motion and announcement parity: state words, not animation,
  carry every transition (section 13.4 of this spec, reduced
  motion).

## 13. Bangla, RTL, dark, forced colors, reduced motion

### 13.1 Locale resolution

`locale` attribute (`en` / `bn`), then ancestor `lang`, then
document `lang`, then English — same chain as market-footer.
Built-in strings come from the catalog with Bangla defaults; host
content (sender name, scope labels) is never machine-translated.

### 13.2 RTL and bidi

Logical properties everywhere; disc and checkbox at inline-start,
actions follow DOM order mirrored by layout, never reordered by
CSS `order`. Icons: `mail`, `bell`, `bell-fill`, `check`,
`check-disc`, `close`, `info-circle`, `warning-triangle`,
`error-cross`, `shield-check`, `clock`, `gift`, `tag`, `box`,
`chat` keep; `chevron-right` and `external` flip per the registry.
Email input is `dir="ltr"` always; masked email, dates, amounts,
and frequency numerals are bidi-isolated spans. A Bangla consent
label containing a Latin sender name or email domain must not
reorder; fixture NL-21 checks it.

### 13.3 Bangla copy and typography

Whole-template Bangla defaults (host may override; placeholders
stay whole): heading template "{senderName} থেকে ইমেইলে অফার";
field label "ইমেইল ঠিকানা"; submit "ইমেইলে সাবস্ক্রাইব করুন";
decline "এখন নয়" / "ধন্যবাদ, লাগবে না" is banned as it edges
toward apology framing — the closed Bangla decline is "এখন নয়"
only; unsubscribe "আনসাবস্ক্রাইব করুন"; frequency template
"প্রতি {period}-এ সর্বোচ্চ {max}টি ইমেইল।"; confirmation heading
"আপনার ইমেইল নিশ্চিত করুন"; push heading template per value moment;
turn on "নোটিফিকেশন চালু করুন"; turn off "বন্ধ করুন".
Bangla line-heights from typography.md apply (body-sm 1.65, small
1.60); letter-spacing and uppercase reset; minimum sizes hold and
rows grow. Numerals: frequency caps and dates follow the host
numerals setting, Bengali digits in Bangla prose by default;
incentive amounts follow price grammar, Latin digits with lakh
grouping; masked email digits stay Latin.

### 13.4 Dark, forced colors, reduced motion

- Dark: token flip only, scheme precedence per colour-dark-cvd
  section 10 (`theme` attribute, inherited `data-bz-theme`, host
  tokens, `prefers-color-scheme`). Standalone copies carry light
  literals plus dark media override in the alias block. Disc fills
  use dark soft-tint recipes; no opacity dimming; `color-scheme`
  set from resolved theme so the email field and checkboxes match.
- Forced colors: closed system-colour vocabulary only. Card
  `Canvas`, text `CanvasText`, borders `CanvasText` where the
  boundary carries meaning, links `LinkText` with underline forced,
  checkbox box `ButtonText` border with `Highlight` checked fill
  and `HighlightText` glyph plus the label words, primary button
  `ButtonFace` / `ButtonText`, error and success carried by icon
  shape and heading word, skeleton `Canvas` with dashed `GrayText`
  blocks, focus `3px solid Highlight` offset 2px.
  `forced-color-adjust: none` banned with no exceptions.
- Reduced motion: durations are tokens collapsing to 0 under the
  canonical dual-trigger reset. Permitted motion in full mode is
  only: card state crossfade opacity over `--bz-duration-1` (120ms)
  with geometry fixed from first frame, checkbox glyph opacity over
  `--bz-duration-1`, button pending spinner rotation. No slide-in
  ask, no shake on invalid email, no pulse on the bell disc, no
  reveal animation for incentives, in any mode. End states
  identical with and without motion; the undo and cooldown timings
  are host facts, unchanged by motion setting.

## 14. Validator rules

Static gates the Phase 3 applier adds, named for this slice:

- NL-V1: zero emoji codepoints in both files and showcase demo data.
- NL-V2: no `localStorage`, `sessionStorage`, `document.cookie`,
  `fetch`, `XMLHttpRequest`, `sendBeacon`, `Notification`,
  `serviceWorker`, `geolocation`, `IntersectionObserver`, or timer
  APIs used for prompt triggers in either file.
- NL-V3: no raw hex outside canonical token fallbacks; no
  `backdrop-filter`; no `forced-color-adjust`; logical properties
  only in component CSS.
- NL-V4: icon keys referenced are a subset of the manifest;
  embedded bodies hash-match the manifest.
- NL-V5: no `checked` attribute or property default true on any
  consent checkbox in code, templates, or fixtures; no host field
  exists that could set it.
- NL-V6: banned vocabulary and decline labels outside the closed
  set fail fixtures (3.4); frequency fields present and in grammar
  for every purpose and category fixture.
- NL-V7: event names literal from 10.3; payload keys exactly as
  tabled; email key present only in `bz-newsletter-subscribe` and
  marked never-log in the registry manifest.
- NL-V8: strings catalog complete for English and Bangla; no
  concatenated template fragments; consent templates contain
  channel, content, frequency, and withdrawal placeholders.
- NL-V9: no default sender, purpose, frequency, incentive, count,
  or deadline data in component code; showcase data fictional,
  labelled, reserved example domains only.

## 15. Performance and size

Each file at most 4KB gzip; the pair at most 7.5KB gzip combined,
verified by script. Embedded icon bodies only for keys named in
section 4 and 6.3. No images, no webfont, no network. Patch in
place: state transitions touch only the changed panel or row;
typed email and checkbox state are never re-created by a host
property patch that does not change them. Render once on upgrade;
attribute changes patch, never full innerHTML re-render.

## 16. Conflicts and the side taken

- **C1. Footer slot versus standalone card surface.** Market-footer
  gives the slot no background, height, or border; a standalone
  signup wants a card. Side taken: placement attribute switches
  surface only; anatomy, consent block, and action order identical,
  so consent quality never depends on where the host puts the form.
- **C2. Single-purpose checkbox versus button-as-consent.** Common
  newsletter patterns drop the checkbox when there is one purpose
  and let the button label carry consent. Side taken: checkbox
  always renders. Phase 1 consent law says unchecked and separate;
  a button press is too easily read as "show me the discount" and
  the tick is the unambiguous act. Audit seat 97 may revisit only
  with evidence the tick harms comprehension, not conversion.
- **C3. Submit disabled until ticked versus submittable untouched.**
  Inputs.md permits disabled-with-reason for incomplete forms.
  Side taken: submittable untouched with the no-consent notice
  (5.3). Consent gating a button inverts the act; the notice path
  also gives screen-reader users a discoverable explanation.
- **C4. Push ask inside centre versus inline after value moment.**
  Notification-centre 11.2 permits the soft prompt inside centre or
  preferences; Phase 1 says only after a value moment. Side taken:
  both, with the value-moment assertion required inline and
  eligibility required everywhere; centre placement without a prior
  value moment in the session renders the ask only where the host
  asserts the shopper opened preferences intent, never merely
  because the panel opened. Opening the panel is not a value moment.
- **C5. Equal-weight decline versus primary hierarchy.** Buttons.md
  hierarchy demotes secondary actions; consent law demands decline
  not be diminished. Side taken: equal height, padding, and row
  presence; fill versus outline is the sole difference (6.3).
  Newsletter standalone decline follows the same rule at 44px
  minimum against the 48px submit — flagged as the one asymmetry,
  justified because the footer placement has no decline at all and
  the standalone card is host-placed content, not an interruption.
  Audit seat 97 to ratify or equalise to 48.
- **C6. Incentive headline versus adjacent terms.** Promo patterns
  lead with the discount; Phase 1 requires terms adjacent. Side
  taken: heading names purpose and sender; incentive line sits
  above the checkbox with full terms (3.5), never as heading, never
  with sale colour or sale button variant.
- **C7. Already-subscribed helpfulness versus enumeration safety.**
  A helpful form would say "you already subscribed on {date}".
  Side taken: enumeration-safe identical panels (5.6); helpfulness
  resumes only inside the authenticated preferences surface.
- **C8. Switch versus checkbox for push categories.** Inputs.md:
  switch is for immediate-effect settings; checkbox for a choice
  submitted by a button. Side taken: checkbox in the ask (nothing
  takes effect until Turn on plus native permission), switch or
  turn-off button in granted state and preferences where effect is
  immediate. One control grammar per moment, never mixed in a card.
- **C9. Frequency cap as host policy versus component promise.**
  Notification-centre 11.3 renders host policy and invents no cap;
  this slice refuses to ask without a cap (0.4). Side taken:
  refusal. An ask without a stated ceiling is not informed consent,
  and the component enforcing render-gating is the only lever it has.
- **C10. Dismiss control on standalone newsletter.** Campaign-slot
  patterns allow dismissal with expiry; footer law forbids turning
  passive chrome into an interruption. Side taken: dismiss exists
  only where the host placed a standalone card with
  `dismissible`, with 90-day host memory; footer and preferences
  never dismiss. Exit-intent remains banned everywhere.

## 17. Rejected for v1, with reasons

| Feature | Ruling | Reason |
|---|---|---|
| Popup, slide-in, exit-intent signup | Rejected permanently | Interruption harvesting consent is the dark pattern this slice exists to refuse |
| Spin wheel, scratch card, gamified reveal | Rejected permanently | Coupon theatre, banned Phase 1 |
| Name, phone, birthday, preference quiz fields | Rejected v1 | Data before meaningful consent; email plus purpose is the whole ask |
| Master agree-to-all checkbox | Rejected | Bundling by another name |
| Social sign-in to subscribe | Rejected v1 | Imports a third-party identity and tracking surface for an email |
| Subscriber counts, testimonial lines | Rejected | No as-of schema; social proof without data is invention |
| Push ask in header, banner, footer, toast | Rejected permanently | Phase 1 permission ethics, structural |
| Fake browser-prompt illustration | Rejected permanently | Mimicking system UI to pre-sell Allow is deception |
| Win-back offer on unsubscribe or turn-off | Rejected permanently | Withdrawal must be as clean as consent |
| Reason-required unsubscribe survey | Rejected | Withdrawal conditioned on explanation is a retention maze; optional host survey after confirmation, outside the card, is host business |
| SMS or WhatsApp consent in these components | Rejected v1 | Separate channels need their own slice, frequency grammar, and cost honesty; bundling them here would break separateness |

## 18. Acceptance checks

Measurable; each maps to a fixture the applier ships. Counts are
exact, not sampled.

- NL-01: zero emoji codepoints in both component files and demo
  data; icon keys subset of manifest, hashes match.
- NL-02: at container widths 320, 360, 400, 560, 768, 1024, 1440,
  both components show no horizontal scroll, no clipped consent or
  frequency line, every interactive target at least 44px block size
  measured from rendered boxes.
- NL-03: footer-slot fixture at 320px container renders 16px field
  text and 48px submit unclipped inside a 260px engage track.
- NL-04: initial render, error re-render, and back-navigation
  restore all show every consent checkbox unchecked; fixture
  attempts host pre-check and confirms it is ignored.
- NL-05: submit untouched produces the no-consent notice, focus on
  first checkbox, zero subscribe events with purposes, zero native
  permission requests in the push equivalent.
- NL-06: each purpose and category fixture missing sender, purpose,
  or frequency renders unavailable or omits that row; no headline-
  only form exists in any fixture.
- NL-07: frequency line renders cap, period, and typical label from
  structured data; invalid caps (0, negative, 1.5, 99) omit the row
  unclamped.
- NL-08: incentive fixture missing each required field in turn omits
  the incentive line and keeps the form; complete incentive shows
  amount, minimum spend, scope, absolute expiry, terms link, and
  confirmation condition above the checkbox.
- NL-09: banned-vocabulary fixtures (3.4 list, each entry) are
  rejected in strings and host fields; decline labels outside the
  closed set fail the validator.
- NL-10: push ask renders only under the full 6.1 conjunction;
  removing each condition in turn renders nothing; banned-placement
  fixtures (load, header, banner, footer, checkout) have no code
  path to render.
- NL-11: decline emits `bz-push-consent` declined once, renders
  nothing on re-render with cooldown asserted, and the same fixture
  in newsletter standalone suppresses re-ask; no second surface
  re-asks inside cooldown in the composed fixture.
- NL-12: accept with categories ticked emits granted-intent with
  exactly those categories; offers unticked stays off in granted
  state; no merged notifications-on string exists in any state.
- NL-13: double opt-in flow shows confirmation-sent with masked
  email and expiry, never subscribed wording; single opt-in helper
  line differs before consent; absent model disables submit with
  reason.
- NL-14: already-subscribed and new-subscribe fixtures produce
  byte-identical confirmation panels in double opt-in mode.
- NL-15: subscribed state shows masked email, cap repeated,
  unsubscribe control; withdrawal round-trip reaches unsubscribed
  panel stating transactional boundary where asserted; resubscribe
  starts unchecked.
- NL-16: denied and unsupported push states show no re-prompt
  control; error state distinguishes permission from subscription
  in words.
- NL-17: event payload scan — keys exactly as 10.3; email present
  only in subscribe intent; typed email absent from attributes,
  title, URL, storage, and readout in the runtime fixture; cookie
  jar empty; zero network requests from either component.
- NL-18: showcase host-wiring scan finds no order, account, OTP, or
  voucher handler emitting consent intents.
- NL-19: keyboard-only walkthrough completes subscribe, decline,
  unsubscribe, turn-on, and turn-off; focus visible at every stop,
  never lands on body across state changes and resizes; error
  summary focus and field linkage verified with a screen reader
  pass on the composed fixture.
- NL-20: dark, forced-colors, and reduced-motion fixtures: state
  words and icon shapes carry every state without hue; checked
  box distinguishable in forced colors; end states identical under
  reduced motion; no shake, pulse, or slide-in in either mode.
- NL-21: Bangla and RTL fixtures: consent templates whole, line
  heights applied, rows grow without clipping, email field LTR,
  masked email and amounts bidi-isolated, chevron and external
  icons flipped, keep-list icons unflipped, numerals per setting.
- NL-22: 200 percent text scale at 320px: no horizontal scroll, no
  truncated consent, frequency, or button label; targets still at
  least 44px.
- NL-23: size gates — each file at most 4KB gzip, pair at most
  7.5KB gzip; validator rules NL-V1 to NL-V9 pass in CI.
- NL-24: patch-in-place fixture — host state patch during typing
  preserves typed email, checkbox state, focus, and scroll position.

## 19. Open items for audit seat 97 and seat 85

1. C5 asymmetry: standalone newsletter decline at 44px against 48px
   submit — ratify or equalise.
2. C2 checkbox-always ruling — ratify against conversion-pattern
   pressure, or record the evidence standard for revisiting.
3. Confirm `bz-push-withdraw` as a new event beside the reused
   `bz-push-consent`, or fold withdrawal into preferences ownership.
4. Confirm category vocabulary alignment with the preferences spec
   when it lands; this slice must not drift from
   notification-centre 3.1.
5. Bangla decline closed set currently one phrase; confirm no second
   polite form is needed that stays outside apology framing.
