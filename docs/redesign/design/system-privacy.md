# BazaarUI redesign — system spec: privacy, no tracking

Seat 95 of 100 (designer phase). One file:
`docs/redesign/design/system-privacy.md`. Design specification only;
no product code is changed by this seat.

Binding inputs, in precedence order:

1. User order 2026-12-24: 100 planner/researcher seats, then 100
   designer seats, then 100 applier seats; zero emoji anywhere;
   everything custom-built including icons; no external anything.
2. Phase 1 `docs/redesign/research-integration.md`, privacy directive
   ("Privacy with no tracking: four-class contract"), plus its
   consent, guest-persistence, location, masking, and CI clauses.
3. Phase 2 `docs/redesign/design-integration.md` (batches 1-7) and
   the sibling specs this slice reconciles, principally:
   `system-event-manifest.md` section 4.6, `system-api-manifest.md`
   sections 6.4, 7.1.1, 9.3, `system-validator.md` BZV-EXT-001..010,
   BZV-ONE-005, BZV-EVT-004 and section 6.4,
   `showcase-global-toggles.md` section 2.4,
   `showcase-docs-search.md` sections D5, 12,
   `component-newsletter-push-optin.md` sections 2, 11,
   `component-wishlist.md` section 10,
   `component-search-bar.md` sections 6.1, 6.3,
   `component-order-lookup-status.md` section 1,
   `component-phone-field.md` sections 4.3, 10, 11.4,
   `component-address-form-book.md`, `component-otp-verification.md`,
   `component-coupon-voucher-card.md`, `component-promo-banner.md`
   section 9.7, `component-product-card.md` section 13.4,
   `showcase-component-detail.md` section 5.7,
   `showcase-demo-data.md`.

This spec is the privacy contract every component, the showcase, the
validator, and browser-check implement against. Where a sibling spec
is stricter for its own surface, the stricter rule stands. Where a
sibling spec is looser, this spec wins and the conflict is recorded
in section 15 for audit seat 97 to ratify.

## 1. Summary of rulings

1. **Components collect nothing and phone home never.** A BazaarUI
   component makes zero network requests of its own, sets zero
   cookies, writes zero storage, reads zero fingerprinting signals,
   and emits no analytics, beacon, error report, or version check.
   The host owns data; the component renders host-fed data and emits
   intent events back to the same page. That is the whole data flow.
2. **Four classes, Phase 1 meanings.** Class A never-collect,
   Class B non-personal opt-in preference, Class C host-owned
   personal/commerce data, Class D sensitive transient. Section 2
   defines them and maps the looser words (public demo data, host
   data, personal data) onto them. The event manifest's rival A-D
   meanings are renamed (conflict C1).
3. **Class D is structural, not a comment.** Sensitivity is declared
   per attribute, property, structured field, and event detail key
   in the manifests. A Class D value is never an attribute, never
   reflected, never persisted, never logged, never in a URL, toast,
   title, readout, or fixture. It leaves a component only through
   its declared never-log intent event (or declared form value),
   once at intent, with two named search exceptions (section 5.4).
4. **Storage inventory is closed and tiny.** Components: zero keys.
   Showcase: exactly the five `bazaar-ui-*` preference keys of the
   global-toggles spec, written only on explicit toggle activation.
   Docs search recents: none, ever. Wishlist guest data, campaign
   dismissal, decline cooldown, recent searches: host-owned, under
   the host recipe of section 7.3, never component storage.
5. **Consent is unchecked, separate, specific, withdrawable** by
   construction: no API field exists that can pre-check a consent
   box, bundle purposes, or imply one channel from another
   (section 9). The library ships no consent banner and sets no
   cookies, so there is nothing for a banner to consent to on the
   library's behalf.
6. **URLs carry no personal data.** The ban list of section 8.1 is
   closed. Product search query in a URL is a documented host
   choice with a warning; order lookup, phone, OTP, email, address,
   coupon code, payment reference, consent token, coordinates, and
   cart/wishlist contents in a URL are banned without exception.
   Docs search `q` is the one showcase exception, labelled on the
   page (section 8.3).
7. **Host-fed media and links are the only network surface.**
   Images render with `referrerpolicy="no-referrer"`, lazy loading
   below the fold, async decoding; external anchors carry
   `rel="noopener noreferrer"`; the library injects no tracking
   parameters, no preconnect, no prefetch, no tracking pixel
   (section 8.4).
8. **Honest limits are printed, not implied.** Section 12 gives the
   exact README and showcase privacy wording, including what the
   library cannot guarantee: shadow DOM is not a privacy boundary,
   pseudonymous is not anonymous, guest is not anonymous, masking
   is presentation not security.
9. **Proof is mechanical.** Section 13 assigns validator rules
   BZV-PRI-001..014 and browser-check assertions (same-origin
   network, empty cookie jar, storage snapshot, Class D canary
   grep). A privacy claim without a named check does not ship.

## 2. Data classes

### 2.1 The four classes (Phase 1, adopted verbatim in meaning)

| Class | Name | Definition | Examples |
| --- | --- | --- | --- |
| A | Never-collect | Signals and actions the library never reads, derives, stores, or sends, in any component or the showcase, at any setting | Analytics events, beacons, fingerprinting signals (canvas/WebGL/audio/font enumeration, hardware concurrency, device memory, battery, installed-font or plugin lists), cookies, cross-site identifiers, precise location, contacts, clipboard reads, keystroke timing or cadence, any network request of the component's own including error reporting and version checks, `navigator.language` or locale sniffing, timezone sniffing for language/numeral choice |
| B | Non-personal preference | Non-personal UI preference or campaign-dismissal facts. Persisted only on explicit user action or explicit host opt-in, only under the closed inventory of section 7, never as identity | Showcase theme/language/numerals/direction/motion choices; host-held campaign dismissal, newsletter decline cooldown, promo frequency memory |
| C | Host-owned personal and commerce data | Data about a person, their orders, or their commerce that the host supplies. The library renders it and emits intents about it; it never fetches, stores, enriches, or forwards it | Product, price, stock, seller metrics; cart and wishlist contents; order and parcel state; review/Q&A author display name and text; notification inbox entries; subscription state; masked destination labels; saved-address summaries the host chooses to show |
| D | Sensitive transient | Values whose disclosure harms the person directly or acts as a credential. Memory-only in the component, emitted once at declared intent, marked never-log | OTP code; phone and alternate phone; email address being collected; recipient name and address detail lines; search query; typed coupon/voucher code; payment identifiers and references (mobile-banking account number, transaction reference); order-id-plus-phone and tracking-id-plus-phone pairs; return description and evidence references; free-text compose input (question/answer) where inline compose is enabled; precise coordinates if a host ever supplies them; consent and share tokens |

Two values are outside the class system because they must never
enter it: **PINs and passwords**. No BazaarUI component renders a
PIN or password field for a merchant page (payment-picker structural
ban). A component that receives one through any API has a defect,
not a Class D handling path. National ID, date of birth, and gender
are likewise never collected in checkout or address surfaces; there
is no field, attribute, or event for them.

### 2.2 Mapping the loose words

The brief's working words map onto the classes as follows; specs and
copy use the class names, not the loose words, wherever a handling
rule is stated.

- **Public demo data** is not a fifth class. Showcase demo data is
  fictional Class C-shaped data (and fictional Class D-shaped values
  inside preset scenarios only), labelled fictional on every
  surface, under the demo-data spec. It obeys Class C/D handling
  exactly as real data would, so the demo cannot teach a host an
  unsafe pattern. No demo value may be a real-looking complete
  phone number, order ID, tracking ID, email on a real domain, or
  payment reference (section 10.3).
- **Host data** splits by content, not by origin: a host-supplied
  theme choice is Class B, a host-supplied order is Class C, a
  host-supplied phone number is Class D even though the host
  already knows it. Origin never downgrades a class.
- **Personal data** is Class C plus Class D. Every Class D value is
  personal; not every personal value is Class D. The Class D list
  in section 2.1 is the escalation list: if a personal value is on
  it, Class D handling applies in full.
- **Pseudonymous identifiers** (product ID, seller ID, entityId,
  seq, campaign ID) are Class C identity fields. Pseudonymous is
  not anonymous: an ID joined with host records identifies a person,
  and copy must never call ID-carrying data anonymous.

### 2.3 Classification procedure

For any new field, attribute, property, event key, storage key, or
URL parameter, in order:

1. Is it a signal about the device, browser, or behaviour that the
   user did not type or choose for this purpose? Class A: do not
   collect it. There is no consent flow that reclassifies Class A
   inside the library; a host that needs such a signal collects it
   outside BazaarUI under its own policy and never feeds the raw
   signal into a component.
2. Is it on the Class D list, or does it act as a credential, or
   would its disclosure in a log, URL, or screenshot directly harm
   the person? Class D.
3. Is it about an identifiable person, their orders, money, or
   history? Class C.
4. Is it a non-personal preference the user explicitly set, or a
   dismissal/cooldown fact with an expiry? Class B, and it still
   needs an inventory entry in section 7 before it may persist.
5. Anything unclassifiable defaults to the stricter neighbour
   (C over B, D over C) until audit ratifies otherwise. Free text
   the user types defaults to Class D, because users paste phone
   numbers and addresses into free text.

Derived values inherit the highest class of their inputs. A hash of
a Class D value is Class D (hashed phone/email is a lookup key, not
anonymisation). A masked rendering the host produced before feeding
it (masked destination label, masked phone row) is Class C display
data, and its manifest description must state that the host masked
it; the component never receives the raw value to mask itself,
except inside the field that collected it.

### 2.4 Per-surface classification (worked inventory)

| Surface | Class B | Class C | Class D |
| --- | --- | --- | --- |
| Header, nav, footer, breadcrumb | none in component | badge counts, shop identity, link labels | none; search slot content is the search-bar's |
| Search bar | none in component | host-asserted recent/trending/suggestion labels as rendered | typed query, previous query, selected label where it is the query |
| Filter, sort, pagination, results | none | facet values, counts, page state | none, unless a facet value is itself personal (then D by procedure) |
| Product card, price, rating, gallery, variant, stock, seller | none | catalogue data, prices, metrics, media URLs | none |
| Review, Q&A | none | author display name, text, votes as host-fed | typed question/answer in inline compose |
| Wishlist, cart | none in component; guest persistence is host Class B/C per section 7.4 | entries, price-at-save, counts | none; sharing token is D |
| Coupon/voucher | none | host-issued voucher identity, terms, state | typed code |
| Address form/book, phone field | none | locality hierarchy, saved-address summary labels | name, phone, alternate phone, detail lines, landmark text |
| Delivery options/slots, price summary | none | fees, slots, totals | none |
| Payment picker | none | method identity, fees, masked account label host-fed | payment reference/account identifier where collected; PIN never enters |
| OTP verification | none | purpose, channel, masked destination label, attempt state | the code |
| Order timeline/lookup/status | none | parcel state, timestamps, masked references | order-id-plus-phone pair at lookup; tracking ID paired with phone |
| Return/refund | none | reason kind, clocks, amounts, masked payout label | description free text, evidence references, payout account identifier |
| Newsletter/push, notification centre | decline cooldown is host Class B | subscription/category state, inbox entries | typed email; push endpoint never enters the component |
| Promo banner/campaign slot, countdown | dismissal/frequency memory is host Class B | campaign identity, claim, deadline | none |
| Toast, empty state, error summary, skeleton | none | host-fed message facts | none; Class D must never be placed in toast copy (section 6.3) |
| Showcase shell and toggles | five preference keys (section 7.2) | fictional demo data | fictional preset values only, redacted in readout |
| Docs search | none; no recents | index content (manifests) | the visitor's docs query, handled per section 8.3 |

## 3. Handling matrix

| Handling | Class A | Class B | Class C | Class D |
| --- | --- | --- | --- | --- |
| Collect | Never | Only on explicit user action or host opt-in | Host supplies; component never fetches | Only in the field that needs it, for the stated purpose |
| Attribute | n/a | Preference state may be an attribute (theme, motion) | Public catalogue/state attributes allowed per API manifest | **Never.** No attribute, no reflection, no `data-*`, no `title`, no `aria-label` carrying the value |
| Property | n/a | Allowed | Structured data property-side | Property-only sink, write-only unless the component spec ratifies host read-back; `attribute: null` in manifest |
| DOM text | n/a | Allowed | Rendered as supplied, minimised (section 6) | Only inside its own input (or confirmation beat); masked everywhere else; never in toast, title, live-region summary beyond masked form |
| Storage | Never | Closed inventory only (section 7), expiry stated | Never by the library; host storage is host obligation | **Never**, including hashed, including sessionStorage, including form-restore drafts |
| URL query/fragment | Never | Showcase toggle parameters only (section 8.2) | Public catalogue state only (section 8.1) | **Never**, sole documented exceptions: host-chosen product search query and docs `q` (sections 8.1, 8.3) |
| Events | No analytics-shaped event exists | Intent events only | Identity-first, minimised payload (section 5) | Declared never-log events only, once at intent, Class D keys last |
| Logging/analytics | Library logs nothing | Host may log the preference fact | Host decides under its policy; library emits no analytics event to log | **Never log**, never forward to analytics, session replay, or error reporting |
| Showcase | No signal read | Five keys disclosed on privacy page | Fictional, labelled | Fictional presets only; readout redacts to `"[redacted]"` |
| Retention in component | n/a | Session memory unless inventory says persisted | While mounted / host-fed; cleared on disconnect where spec states | Cleared on success, expiry, lock, disconnect, or explicit `clear()` per component spec |
| Copy to clipboard | Clipboard reads never | n/a | Only on explicit copy action, host-confirmed echo | Only host-issued codes/references on explicit copy action; typed secrets (OTP, phone) have no copy affordance |

## 4. Components collect nothing, phone home never

### 4.1 Network: zero of its own

- No component or showcase module calls `fetch`, `XMLHttpRequest`,
  `WebSocket`, `EventSource`, `navigator.sendBeacon`, dynamic
  `import()` of a computed or external URL, `new Worker`,
  service-worker registration, or `new Image` with an assigned
  source. Validator BZV-EXT-003 bans the APIs; browser-check proves
  same-origin-only at runtime (section 13.2). The showcase shell
  loads same-repo component modules by relative path from the
  registry only.
- No error reporting, crash reporting, version check, update check,
  licence check, or telemetry of any kind, including on failure
  paths. A component that fails renders its honest error/empty
  state and emits its declared intent event; it does not phone the
  failure anywhere. `console` output in shipped components is
  banned (it is a log channel hosts ship to aggregators).
- No analytics or beacon event exists in the event manifest.
  Impression/visibility facts (promo slot) are intent events to the
  host page only, emitted once per the promo spec, carrying
  campaign identity only; whether the host forwards them to an
  analytics system is a host obligation to disclose (section 11),
  and library copy never calls them analytics.
- Host callback boundaries are not network calls by the component,
  but they are disclosures to the host and are governed: the search
  `suggestionProvider(query, {signal})` receives the Class D query
  because the host asked for suggestions; the component debounces
  (180ms per search spec), aborts superseded calls, honours
  `min-query-length`, and holds no endpoint. The host's provider
  must not log the query or send it to a third party without
  disclosure (section 11). Voice/camera capture is a host flow:
  components emit `bz-search-voice-request` /
  `bz-search-camera-request` intents and never open a microphone,
  camera, or speech service themselves.
- Permission APIs are never touched by components: no geolocation
  request, no `Notification.permission` read or request, no push
  subscription, no clipboard read, no contacts, no persistent-
  storage request. Location, push, and notification flows are host
  intents with privacy copy at capture (header location action,
  newsletter/push spec); manual locality selection keeps equal
  status with any current-location path, precision is minimised to
  locality, and coordinates never enter an event beyond a locality
  ID, never Class B storage, never a URL.

### 4.2 Fingerprinting and ambient signals

- Banned reads in components and showcase: canvas/WebGL/audio
  fingerprinting surfaces, font enumeration, `navigator` hardware
  and memory properties, battery, connection-type sniffing for
  identity, `navigator.language`/`languages` for language choice,
  timezone for locale choice, screen dimensions beyond layout,
  and any derived device identifier. The library ships no helper
  that mints a device ID, and storage is never used as identity.
- Permitted ambient signals are presentation-only and read through
  media queries the platform already exposes for rendering:
  `prefers-color-scheme`, `prefers-reduced-motion`,
  `forced-colors`, container/viewport size for layout, and
  `data-saver`-style host assertions where a spec names them.
  These choose pixels, not identity; they are not stored beyond
  the visitor's explicit toggle choice, not sent anywhere, and not
  combined into a profile. First showcase visit is English LTR
  regardless of browser settings (global-toggles conflict C2,
  adopted here): no locale signal is collected even locally.
- Keystroke timing, dwell, scroll depth, hover paths, and
  interaction cadence are Class A. Debounce timers exist to avoid
  excess provider calls, never to measure the typist; no event
  carries timing-of-typing fields.

### 4.3 Cookies and consent banners

The library sets no cookies, reads no cookies, and ships no consent
banner, because it stores nothing that needs consenting to and
tracks nothing that needs opting out of. A host that sets its own
cookies or runs its own analytics owns that banner and that policy;
library components must not be wired as the banner's consent
mechanism, and host copy must not claim BazaarUI required the
cookies. `document.cookie` is validator-banned in components and
showcase (BZV-ONE-005, BZV-PRI-002).

## 5. Event payload rules

### 5.1 Minimisation (all classes)

- Identity first, then value/previousValue where the event grammar
  admits them, then discriminators, money, seq, and Class D keys
  last, so a truncated log line leaks the least and redaction has
  one shape (event-manifest section 4.1, adopted).
- Nothing the host already knows: no display names, localised
  strings, or catalogue facts echoed back in detail. Detail is
  data, never functions, never DOM nodes, never file contents
  (evidence is a host reference, not bytes).
- Pseudonymous IDs in payloads are Class C. Hosts must not forward
  wishlist/cart contents, order identities, or search behaviour to
  third-party trackers as a side effect of rendering or listening
  (wishlist section 10.3, generalised in section 11).

### 5.2 Sensitivity declaration

Every event detail key declares sensitivity in the API/event
manifest. The manifest vocabulary is `public` / `class-d` per key
(API-manifest sections 6.4, 7.1.1, 9.3), with event-level
`neverLog` true exactly when any key is `class-d`; the validator
checks the equality both ways. The event manifest's A/B/C/D
sensitivity letters are renamed to words so they cannot collide
with the four privacy classes (conflict C1): `public`,
`pseudonymous`, `behavioural`, `never-log`. Behavioural events
(filter change, sort change, impression) are the ones a host could
turn into analytics; naming them makes that choice visible in
review, and the README event table marks them.

### 5.3 Class D events: closed list, once at intent

A Class D key may appear only in a declared never-log event. The
complete list, reconciled against the component specs (conflict
C4), is:

| Event | Class D keys | Fires |
| --- | --- | --- |
| `bz-address-submit` | address model `value` (name, phone, alternate phone, detail lines) | Once at submit intent; the only phone/address carrier in the library |
| `bz-phone-change` | canonical `value` | Once at commit (blur/submit) with changed value; no `previousValue` |
| `bz-otp-complete`, `bz-verification-submit` | `code` | Once at completion/submit intent; change events carry length only |
| `bz-coupon-code-submit` | typed `code` | Once at submit intent |
| `bz-newsletter-subscribe` | `email` | Once at subscribe intent; the only email carrier |
| `bz-order-lookup-submit` | order ID + `phone` pair | Once at submit intent; generic failure, enumeration-proof |
| `bz-return-submit` | `description`, evidence references, payout identifier where collected | Once at submit intent |
| `bz-qa-ask`, `bz-qa-answer` | `question` / `answer` free text | Once at submit intent, only where host enables inline compose |
| Search events | `query` / `value` / `previousValue` | Named exception, section 5.4 |

`bz-phone-confirm` carries no digits (phone-field section 11.4);
the event manifest's claim that it carries the confirmed number is
superseded (conflict C4). Any new Class D key or event is a
manifest diff listed in the CI summary and ratified by name in
audit; it never slips in as a payload addition. Email appears in
exactly one event (`bz-newsletter-subscribe`); the validator
enforces that (BZV-EVT-004, generalised as BZV-PRI-005).

Form-associated components: the declared form value is a Class D
carrier where the value is Class D (OTP, phone, address). Its
manifest entry states so, hosts treat form data as never-log, and
form reset/restore callbacks must not resurrect a Class D value
into an attribute or storage. Browser autofill is the user's
agent acting for the user: fields carry correct `autocomplete`
tokens per the inputs spec, `off` where a spec states sensitivity
(OTP code fields use `one-time-code` only where the OTP spec
admits it), and components never read autofilled values beyond
their own field.

### 5.4 Search exception (the only per-keystroke Class D)

Search is the one surface where the Class D value must move before
submit: `bz-search-change` carries `{value, previousValue}` per
edit, `bz-search-clear` carries `previousValue`,
`bz-search-suggestion-select` and `bz-search-retry` carry `query`,
and the suggestion provider receives the debounced query. Rules
that keep the exception narrow:

- Every search event above is `neverLog` in the manifest and
  redacted in the showcase readout, despite firing per keystroke.
  "Do-not-log" is printed beside each in the README event table.
- The host must not log, analytics-forward, or third-party-send
  per-keystroke queries. The only sanctioned uses are rendering
  suggestions and routing the submitted query.
- Recent searches are a host assertion rendered back, never
  component storage: no defaults, heading only for host-asserted
  history, `bz-search-recent-clear` intent the host must honour by
  deleting history and updating `groups`, no in-memory shadow copy
  surviving clear (search-bar section 6.3). Trending is likewise
  host-asserted with provenance; fabricated trending is banned.
- The query is never reflected to an attribute. The search-bar
  spec's `value` attribute for initial query is superseded:
  initial query is property-only (conflict C5). A host that routes
  search through its URL does so under section 8.1's warning.

### 5.5 Never-log means never-log

For every never-log event, host guidance in README and detail pages
states, in both languages: do not write detail to console, log
files, analytics, session replay, error reporting, or support
tickets; do not put it in a URL; mask it in any admin/support view;
exclude the fields from replay tools or mask the inputs there.
The redaction pattern ships as documentation (a small host-side
example that replaces Class D keys with `"[redacted]"` before any
logging call), generated from the manifest key list so it cannot
drift. One spelling library-wide: `"[redacted]"`, key name visible
(event-manifest section 6.3 wins over the showcase spec's bare
`redacted`; conflict C6).

## 6. Rendering personal data

### 6.1 Minimisation and display names

- Render only what the surface needs: review/Q&A/seller surfaces
  show the display name the host supplies, minimised by the host
  (first name plus initial is the documented default shape); full
  legal names, phone numbers, and addresses never render on public
  surfaces. Location on reviews/seller cards is coarse locality at
  most, host-supplied.
- Guest is not anonymous and copy must not say so: a guest order,
  guest wishlist, or guest lookup is still personal data with a
  device or phone number attached. Identity change (sign-in,
  sign-out, account switch) clears or re-scopes device state;
  logout offers clearing device-saved guest data (section 7.4).
- Alt text is minimised: product alt describes the product, avatar
  alt is empty where the name beside it is the identity, and alt
  never carries a phone, address, order ID, or file name with
  personal data. Buyer photos are never a card hero, background,
  or avatar (review-card rule, adopted).

### 6.2 Masking and shared devices

Masking is presentation, not security, and copy says so where it
matters. Defaults: stored phone shown back outside its entry field
is masked (first 3, masked middle, last 3, grouping preserved, per
phone-field section 4.3); email masked in subscription/confirmation
states; mobile-banking account and payment reference masked with
last-3-or-fewer shown; order ID masked in notifications/toasts;
address shown as locality plus masked detail outside the address
book; OTP destination is a host-masked label, and the OTP
component never receives the raw phone or email at all. Reveal is
an explicit tap, auto-remasks (OTP masked mode per its spec), and
copy happens only on explicit copy action. The full number appears
in exactly one place by design: the phone confirmation beat, where
masking would defeat the check (phone-field conflict C8, adopted),
and in the field the user is actively editing.

Shared-device honesty sentence, mandatory wherever a host persists
guest state on device, in the wishlist banner shape: "Saved on
this device only; anyone using this browser can see this list."
Clear-all is enumerable across every `bz:v1` host key plus host
guest data, and erase (wishlist section 10.3) is distinct from
clear-all: erase removes tombstones and undo history, is labelled
irreversible, and never claims to delete account data.

### 6.3 Toasts, titles, screenshots

No Class D value, and no unmasked Class C identifier, in a toast,
document title, notification preview, or page heading. Toasts are
transient echo/undo only and never the sole carrier of a payment,
order, or money failure (feedback batch ruling). Screenshot
surfaces minimise and stay honest: no fake protection claims (no
"screenshot blocked" theatre), no watermarking theatre; the
defence is showing less. Showcase screenshots in CI artifacts use
fictional demo data only.

## 7. Storage inventory (closed)

### 7.1 Components: zero

No component reads or writes `localStorage`, `sessionStorage`,
IndexedDB, Cache Storage, or cookies, at any attribute setting.
This includes campaign dismissal: the promo spec's
`persist-dismissal` component-storage design is superseded
(conflict C3). Dismissal, decline cooldown, frequency memory,
recent searches, wishlist/cart guest state, and address drafts are
host-owned; components emit the intent and render the host's
asserted state. Rationale: one rule ("components store nothing")
is auditable by a single validator ban (BZV-ONE-005) with zero
allowlist exceptions, and a copied single file can never surprise
a host by writing to their origin's storage.

`sessionStorage` is not a loophole: components do not use it, and
the host recipe (7.3) permits it only for non-sensitive draft UI
state, never Class D, never identity. Address drafts are
session-only at most and never contain phone/detail lines in
storage; a restored draft restores locality choices and field
shape, and the user re-enters Class D lines. Consent ticks are
never restored from any draft (newsletter section 2.1).

### 7.2 Showcase: exactly five keys

The showcase's complete storage footprint is the five global-toggle
preference keys, written only when the visitor activates a toggle
option, never on load, never from a URL parameter, never from an
OS signal:

| Key | Values | Written when |
| --- | --- | --- |
| `bazaar-ui-theme` | `system`, `light`, `dark` | Theme option activated |
| `bazaar-ui-lang` | `en`, `bn` | Language option activated |
| `bazaar-ui-numerals` | `latn`, `beng`; removed for Default | Numerals option activated |
| `bazaar-ui-dir` | `ltr`, `rtl` | Direction option activated |
| `bazaar-ui-motion` | `system`, `reduce` | Motion option activated |

No cookies, no `sessionStorage`, no IndexedDB, no cache storage, no
service worker, no identifier, no timestamp, no visit count, no
expiry. Storage failure (private mode, disabled storage, quota)
degrades silently to session-only preferences; a throwing storage
never blocks a flip or shows an error. Cross-tab `storage` events
re-resolve in place; a tab never writes in response to a `storage`
event. Clearing is the visitor's browser control plus choosing
each group's default (numerals Default removes its key); the
privacy page states the five keys by name (section 12.2). Legacy
`bazaar-ui-theme` values `dark`/`light` from the pre-redesign shell
read as that explicit choice; no other legacy keys exist or are
read. These keys keep their `bazaar-ui-*` names rather than
migrating to `bz:v1` (conflict C2): they are showcase preferences,
not host data, and renaming would orphan existing visitors'
choices for no privacy gain.

Docs search writes nothing: no recent-searches key, no cookie, no
in-memory history presented as a feature. Within one page session
the last overlay query is retained in memory, restored selected on
reopen, destroyed by the clear button, and dies on reload
(docs-search section 12.2). That is the ceiling, permanently;
adding recents requires reopening docs-search section 12 with a
privacy design, not an overlay enhancement.

### 7.3 Host recipe: `bz:v1` keys

Where a host persists guest state on device, the documented recipe
is the only sanctioned shape, and the host privacy doc discloses
it:

- Keys are namespaced `bz:v1:<purpose>` with a versioned expiry
  envelope `{v, exp, data}`; reads validate shape and expiry and
  treat corruption as honest empty state, never as a crash or a
  fabricated list.
- Contents are IDs and price-at-save only for wishlist/cart;
  campaign dismissal holds campaign ID, version, dismissal
  instant, campaign end, pruned at campaign end; decline cooldown
  holds purpose and expiry instant. No PII ever, including hashed.
  No storage as identity; no device-ID minting.
- Caps are stated (wishlist entries, recent searches at most 10
  rendered), expiry is absolute and rendered where the component
  shows scope words, and device-versus-visit copy matches reality.
- Fail silent when storage is unavailable; the component renders
  the host-asserted scope (`account` / `device` / `visit` /
  `unknown`) and invents no durability beyond it. `unknown` is the
  honest default.
- Clear-all enumerates every `bz:v1` key plus host guest data;
  logout offers clearing device-saved guest data; identity change
  clears or re-scopes.

### 7.4 Wishlist guest scope (worked example)

The wishlist component stores nothing. The host asserts one closed
persistence scope and the component renders its words: account
("Saved to your account"), device (device-only words plus
shared-device warning plus sign-in benefit), visit (visit-only
words plus warning), unknown (could-not-confirm words plus
warning, no durability promise). First guest save earns one
message stating scope in the banner's words; subsequent saves are
silent; saving never asks for phone/OTP as its price and never
sets notification consent. Merge on sign-in is union keyed by
product plus variant, honouring tombstones, with exact-count
notice; sharing is private-by-default snapshot with absolute
expiry and owner revoke, exposing neither persistence scope nor
notify subscriptions nor save dates beyond the snapshot template
(wishlist sections 10.5-10.6). Price-drop/restock alerts are
separate opt-ins (section 9).

## 8. URLs, links, and media

### 8.1 URL ban list (closed)

Never in query string or fragment, in library-generated links,
showcase routes, share links, or documented host patterns: phone,
name, address, OTP, coupon/voucher code, email, payment reference
or account identifier, order-ID-plus-phone, tracking-ID-plus-phone,
precise coordinates, cart/wishlist contents, consent tokens,
push endpoints, and any Class D value. Share links are opaque,
expiring, revocable, private by default; the token is a credential
and travels only as the share mechanism itself, never alongside
personal data. The library injects no tracking parameters
(`utm_*` or kin) into any href, ever; host hrefs render
byte-for-byte after allowlist validation.

Permitted URL state is public catalogue state: category, filter
facets, sort, page, product/seller identity, and showcase toggle
parameters (8.2). Product search query in the URL is a host choice
with a documented warning, because URLs leak into history, logs,
referrer headers, and screenshots: the results-pattern docs state
the warning where the pattern shows `?q=`, and a host that puts
the query in the URL must still never log it as analytics. Order
lookup is never a URL: the lookup component reads no URL itself,
and the pair never appears in one (order-lookup section 1).

### 8.2 Showcase URL parameters

Showcase hash-route parameters are limited to the shell registry:
toggle axes (`theme`, `lang`, `numerals`, `dir`, `motion`),
component/pattern/foundation identity, preset identity, and docs
search `q` (8.3). Precedence is URL, then persisted, then OS, then
default; a URL parameter never persists by itself and sharing a
link never rewrites the recipient's stored preferences
(global-toggles section 2). Presets are shareable by identity only;
a preset URL never encodes Class D values, form values, or demo
state beyond the named preset.

### 8.3 Docs search `q`: the labelled exception

Docs queries are navigational, but the class rule still applies:
typing in the overlay writes nothing to the URL; submitting
navigates to `#/search?q=<query>`; typing on the search page
rewrites `q` by throttled history replacement so Back never steps
through keystrokes. The search page footer carries the warning
that the query is in the page address and in browser history, and
the privacy page repeats it. No recents are persisted (7.2), no
popularity or personalisation ranking exists, and the index is
generated client-side from manifests: the query never leaves the
device because there is no server to send it to.

### 8.4 Links and images

- Cross-origin anchors carry `rel="noopener noreferrer"`.
  Components do not set `target="_blank"` except where the kind
  demands it (host-declared external destination); the host's
  `Referrer-Policy` obligation is documented (section 11) and the
  library never weakens it.
- Every rendered image carries `referrerpolicy="no-referrer"`,
  `loading="lazy"` below the fold, and `decoding="async"`, whether
  the URL is relative or absolute `https` (product-card section
  13.4, generalised to gallery, review, seller, avatar, and promo
  media). Lazy loading is privacy as well as performance: an
  image below the fold that is never scrolled to is never
  requested. Video preload is `none`. No `preconnect`, `prefetch`,
  or `prerender` to third-party hosts, ever.
- Host media obligations (documented, section 11): re-host or
  proxy seller/buyer media rather than hotlinking; reject tracking
  pixels (1x1 or beacon-shaped images) in seller content; strip
  EXIF and re-encode uploads; never use email-hash avatar services
  (the hash is a cross-site identifier); avatar fallback is an
  initial disc or generic icon, custom-drawn.
- URL allowlists: `href` accepts relative and absolute `https`;
  `image` accepts relative and absolute `https`; script schemes,
  data URIs in the photo path, and protocol-relative URLs to
  unlisted hosts are invalid and fall through the media chain or
  render as intent buttons. The component never fetches,
  prefetches, or validates a URL beyond the allowlist and the load
  error fall-through. In the showcase and demo data, hardcoded
  external URLs are validator-banned outright (BZV-EXT-007): demo
  imagery is inline custom SVG art, navigation hrefs use reserved
  example domains only.

## 9. Consent

### 9.1 The construction rules

Consent in BazaarUI surfaces (newsletter, push categories,
price-drop/restock alerts, personalisation, save-address, share
snapshot, location) obeys, by construction rather than by copy:

1. **Unchecked.** Every consent checkbox/switch starts unchecked,
   in every render, after every error, after every back-navigation
   or draft restore. Host data has no field that can pre-check it;
   a host property attempting it is ignored in the component and
   is a validator failure in fixtures. Restored drafts restore
   text only, never a tick.
2. **Separate.** One consent per purpose and per channel. Email
   never implies push, SMS, or WhatsApp, and the reverse. Offers
   is separate, last, visually separated, with its own sub-heading.
   Consent is never bundled with account creation, checkout, OTP
   verification, voucher collection, order placement, saving an
   address, saving to wishlist, signing in, or merging a guest
   list. Checkout terms acceptance is a contract act, not marketing
   consent, and the two never share a checkbox.
3. **Specific.** The label names channel, content, and sender or
   category in one whole template, with frequency cap and quiet
   hours stated before consent where they apply. No opt-in renders
   without a host-asserted frequency cap; a card that cannot state
   the cap refuses to ask. Consent to "updates" without channel
   and content words does not render.
4. **Withdrawable.** Every subscribed/granted presentation carries
   its withdrawal control in the same surface family that collected
   consent, at no greater effort than consent took: no login wall
   beyond the host's normal account gate, no reason, no survey, no
   confirmshaming, decline words plain ("Keep subscription" /
   "Keep notifications" where a confirm is permitted at all).
   Withdrawal from marketing never touches transactional messages,
   and copy states that only where the host asserts it.
5. **Not implied by data.** Typing an email is not consent; a
   pre-existing account email prefilled into the field is
   presentation, not consent; double opt-in confirmation completes
   email consent and the incentive, where one exists, is delivered
   only after confirmation and says so before consent. Decline is
   remembered by the host with a 90-day cooldown (newsletter spec)
   so refusal is not re-asked into submission; decline state is
   Class B host data under section 7.3.
6. **Personalisation is opt-out-able in fact.** Where a host
   personalises ranking or recommendations, opting out actually
   stops the ranking input, not just its label. No personalisation
   is derived from Class D data (search queries, address, order
   lookup) without explicit consent for that use. Sponsored
   placement is labelled and never disguised as personalisation.

### 9.2 Consent records and form purpose

The consent record (purpose, channel, wording version, timestamp,
source surface) is host data, stored by the host, never by the
component, and never in a URL. Form fields carry stated purpose at
capture: privacy copy sits at the field (address, phone, lookup,
newsletter), optional fields never block or nag, required and
optional are both rendered, and saving an address is a separate
explicit choice from using it for this order. No email, date of
birth, gender, national ID, or survey field appears in checkout or
address surfaces.

## 10. Showcase privacy

### 10.1 Event log and readout redaction

The component detail page event log subscribes to exactly the
manifest-declared events, newest first, cap 50, keys in manifest
schema order, identity first. Redaction: any detail key whose
manifest sensitivity is `class-d` renders as `"[redacted]"` with
the key name visible, nested keys included; search query keys
redact identically. Undeclared emitted events render as a
danger-tint "Undeclared event — manifest mismatch" row, never
swallowed, and their detail is not rendered at all (an undeclared
payload has no sensitivity declaration to trust). Copying the log,
where offered, copies the redacted form. Class D values are
excluded from every other readout: playground state panel, preset
rows, snippet generation, URL, title, toast, and storage.
Playground controls never offer a Class D input bound to an
attribute; preset scenarios supply fictional values property-side
and the control panel shows a read-only row naming the preset
(API-manifest section 7.1.1).

### 10.2 No analytics on the showcase

The showcase (GitHub Pages) runs no analytics, no beacon, no
fingerprinting, no cookies, no external request of any kind:
fonts are system stacks, icons and art are inline custom SVG,
demo imagery is generated art, and every request is same-origin
(browser-check proves it, section 13.2). The five preference keys
and the docs `q` parameter are the complete footprint, disclosed
on the privacy page (12.2). Hosts copying the showcase shell
inherit the same bans; adding analytics to a fork is a fork's
decision and must not be described as BazaarUI behaviour.

### 10.3 Demo data

Demo data is one fictional world, labelled fictional on every
surface, at a fixed disclosed demo now. No real-looking complete
phone number, order ID, tracking ID, payment reference, or email
on a real domain appears in demo data, presets, fixtures, README
examples, or screenshots; fictional addresses use reserved example
domains, fictional numbers use shapes that cannot dial a real
subscriber, and the validator's fixture PII scan (BZV-PRI-010)
enforces the shapes. Lookup demos prove the generic-failure
behaviour without a credential pair that looks real (demo-data
spec). Typed values in a live demo are the visitor's own: they
stay in memory, redact in the readout, and die with the page.

## 11. Host obligations checklist

The library's guarantees end at the component boundary. A host
shipping BazaarUI owns the following, and the README privacy doc
prints this checklist with a data-inventory template (field,
class, purpose, source, storage, retention, sharing, deletion
path) for the host to fill in. Bangladesh context is addressed at
pattern level only and explicitly not as legal advice; retention
periods, subprocessor lists, and lawful bases are the host's to
state truthfully, never invented by library copy.

Data handling:

- [ ] Inventory every field fed to a component by class (section
  2.3); keep Class D out of attributes, URLs, logs, analytics,
  session replay, error reporting, and support tooling; apply the
  shipped redaction pattern before any logging call.
- [ ] Treat never-log event detail and Class D form values as
  credentials in transit and at rest: TLS everywhere, access
  control, retention limits, deletion path, breach process.
- [ ] Mask Class C/D identifiers in admin, support, notification,
  and email surfaces per section 6.2; never email or message a
  full phone, address, or payment reference back to the user
  except the OTP itself to its destination.
- [ ] Enumeration resistance on lookup, phone check, and account
  recovery: generic failure, identical observable behaviour, rate
  limiting and abuse controls server-side (the component provides
  the honest surface; the host provides the resistance).
- [ ] Guest data: state scope truthfully, honour clear-all and
  erase, offer clearing at logout, clear or re-scope on identity
  change, never call guest data anonymous.

Network and third parties:

- [ ] Set a `Referrer-Policy` at least as strict as
  `strict-origin-when-cross-origin` (stricter where search or
  order URLs exist); keep Class D out of URLs so referrers have
  nothing to leak.
- [ ] Re-host or proxy seller/buyer media; reject tracking pixels;
  strip EXIF and re-encode uploads; no email-hash avatar services;
  disclose every third party that receives component-emitted data
  (suggestion provider, analytics if the host adds it, push
  service) in the host privacy policy.
- [ ] Do not forward wishlist/cart contents, search queries, or
  order identities to trackers as a rendering side effect; if the
  host runs analytics, behavioural events are opted into
  deliberately and disclosed, and Class D never goes.
- [ ] Suggestion provider: debounce and abort honoured, queries not
  logged, no third-party suggestion service without disclosure.

Consent and communication:

- [ ] Consent unchecked, separate, specific, withdrawable in the
  collecting surface family; frequency caps and quiet hours
  enforced as stated; double opt-in where asserted; decline
  cooldown honoured; withdrawal actually stops the channel.
- [ ] Transactional versus marketing separation kept; OTP and
  order messages never carry marketing that consent did not cover.
- [ ] Personalisation opt-out actually stops ranking; no
  personalisation from Class D without explicit consent.

Presentation honesty:

- [ ] Shared-device sentence wherever guest state persists on
  device; scope words match the real storage; expiry rendered
  only where real.
- [ ] No invented privacy claims or policy links in component
  copy: privacy links point to the host's real policy, claims
  ("we never sell your data") render only as host-asserted trust
  claims under the trust-badge schema, glyph-gated and capped.
- [ ] Accessibility of privacy copy: masking, consent, and scope
  words are real text in both languages, never icon-only, never
  colour-only.

## 12. Honest limits and exact wording

### 12.1 What the library cannot guarantee

- **Shadow DOM is not a privacy boundary.** Anyone with the page
  can inspect component internals and values in memory. Encapsulation
  is for styling and API hygiene, not secrecy.
- **The host page sees everything.** Events, form values, and
  property sets are visible to every script on the page, including
  third-party scripts the host adds. BazaarUI cannot protect data
  from the host's own page.
- **Masking is presentation, not security.** A masked value's raw
  form exists wherever the host stored it; masking only reduces
  shoulder-surfing and screenshot exposure.
- **Pseudonymous is not anonymous; guest is not anonymous.** IDs,
  device-saved lists, and phone-keyed orders identify people when
  joined with host records.
- **No protection against the device or browser.** Malware,
  extensions, shared browsers, browser history (including docs
  `q` and host search URLs), screenshots, and autofill stores are
  outside the library's control.
- **Host behaviour is host behaviour.** Storage, logging,
  analytics, retention, and sharing after an intent event leaves
  the component are the host's; the library's contract makes the
  safe path the easy path and names the unsafe ones, but cannot
  enforce them in a host codebase.
- **No legal compliance claim.** The patterns support privacy-
  respecting implementation; they do not by themselves make a
  deployment compliant with any law.

### 12.2 Exact wording: README privacy section

The README carries this section verbatim (generated never-log
event list appended from the manifest; wording changes are spec
diffs, not copy edits):

> ## Privacy
>
> BazaarUI components collect nothing and phone home never. A
> component makes no network requests of its own, sets no cookies,
> writes no storage, reads no fingerprinting signals, and contains
> no analytics, beacons, or error reporting. You supply data
> through attributes and properties; the component renders it and
> emits intent events back to your page. What you store, log, or
> send after that is yours to govern.
>
> Sensitive values (one-time codes, phone numbers, email addresses,
> postal addresses, search queries, typed coupon codes, payment
> references) are never reflected to attributes, never persisted
> by the component, and leave it only through declared never-log
> events. Never log those events, put them in a URL, or forward
> them to analytics. The event table marks every never-log event.
>
> Shadow DOM is not a privacy boundary, masking is presentation
> rather than security, and pseudonymous or guest data is not
> anonymous. The host obligations checklist and data-inventory
> template in the privacy doc state what a deployment must still
> do itself.

### 12.3 Exact wording: showcase privacy page

The showcase privacy page carries this text (Bangla rendering from
the strings catalog; until speaker review lands it counts as
untranslated under the global-toggles coverage rule, never
silently machine-filled):

> ## Privacy on this site
>
> This showcase runs no analytics, sets no cookies, and makes no
> requests to other sites. Demo data is fictional and labelled.
> Anything you type into a demo stays in your browser's memory,
> is redacted in the event log, and is gone when you leave.
>
> The only storage used is five preference keys on your device,
> written when you change a display toggle:
> `bazaar-ui-theme`, `bazaar-ui-lang`, `bazaar-ui-numerals`,
> `bazaar-ui-dir`, `bazaar-ui-motion`. They hold display choices
> only — no identifier, no timestamp, no visit count. Clearing
> site data in your browser removes them.
>
> Documentation search keeps no recent searches. A submitted
> search puts your query in the page address (`#/search?q=...`),
> where your browser history can keep it; nothing is sent to a
> server, because there is no server.
>
> BazaarUI components themselves store nothing. In a real shop,
> the shop — not the component — decides what is stored, and its
> privacy policy is the one that governs your data.

Banned claim shapes in README, showcase, and component copy
(validator COPY scan): "anonymous" for ID/guest data, "fully
private", "bank-grade", "military-grade", "we never collect
anything" as a host claim rendered by a component, "GDPR
compliant" or any named-law compliance claim for the library,
"secure" as an unqualified component property, and any privacy
policy link the library invents. Library copy states mechanisms
(no requests, no storage, redacted readout) that CI can prove;
host claims travel only through the trust-claim schema.

## 13. Validator and browser-check assertions

### 13.1 Validator rules (static, BZV-PRI family)

These extend `system-validator.md`; rule IDs are allocated here and
the validator seat implements them without renumbering existing
BZV-EXT/ONE/EVT rules, which remain in force.

| Rule | Check |
| --- | --- |
| BZV-PRI-001 | Ambient-authority API ban in components and showcase: `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, Cache Storage, `navigator.geolocation`, `Notification`, push/service-worker APIs, clipboard read, contacts. Sole allowlist: the five showcase toggle keys, in the shell/toggles modules only, key names literal. Components have zero allowlist entries (generalises BZV-ONE-005). |
| BZV-PRI-002 | Network API ban: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, dynamic `import()` of non-literal or external specifier, `new Worker`, `new Image` src assignment, `document.write`, `console.*` in components (BZV-EXT-003 plus console). |
| BZV-PRI-003 | Fingerprinting surface ban: canvas/WebGL/audio context creation for identification, font enumeration, `navigator.hardwareConcurrency`, `deviceMemory`, battery, `navigator.language(s)` reads, timezone reads for locale choice. Media-query reads for colour scheme, reduced motion, forced colors are the allowlist. |
| BZV-PRI-004 | Class D containment: no manifest attribute with sensitivity other than `public`; no reflected `class-d` property; no Class D key in `observedAttributes`, `setAttribute` literals, `dataset`, `title`, or `aria-label` templates; structured `json` attribute schemas contain no `class-d` field (API-manifest 6.4, 7.1.1, 7.2). |
| BZV-PRI-005 | Event sensitivity: every detail key declares sensitivity; `neverLog` equals "any key is class-d" both ways; Class D keys appear only in the section 5.3 closed event list; `email` appears only in `bz-newsletter-subscribe`; Class D keys are last in declared order; dispatch-site detail literals match the schema exactly (extends BZV-EVT-004). |
| BZV-PRI-006 | Storage inventory: literal storage key strings in showcase equal exactly the five `bazaar-ui-*` keys; any other key, any `bz:v1` key in shipped code (host recipe is documentation, not library code), or any storage write outside toggle-activation paths fails. Docs search modules contain no storage API at all. |
| BZV-PRI-007 | Image and anchor policy: every template `img` carries `referrerpolicy="no-referrer"`, `decoding="async"`, and lazy loading where below-fold per component spec; every cross-origin anchor template carries `rel="noopener noreferrer"`; no `preconnect`/`prefetch`/`prerender` link; no tracking-parameter literals (`utm_`, `gclid`, `fbclid` kin) in components, showcase, or README examples. |
| BZV-PRI-008 | Consent construction: no `checked` attribute or property default on consent inputs in templates, fixtures, or examples; no manifest field capable of pre-checking consent; consent label templates contain channel and content slots; withdrawal control present in every subscribed-state fixture. |
| BZV-PRI-009 | URL construction: no template or showcase route builds a query/fragment from a Class D key name or variable; showcase parameter registry equals section 8.2 plus shell identity parameters; share-link generation code absent from components. |
| BZV-PRI-010 | Fixture and demo PII scan: demo data, presets, fixtures, README examples contain no complete BD phone shape, no email outside reserved example domains, no order/tracking/payment-reference shape from the manifest pattern list, no real-looking address. Fictional shapes are allowlisted by pattern, not by exception list. |
| BZV-PRI-011 | Copy scan: banned privacy claim shapes (section 12.3) absent from components, showcase, README, demo data; never-log warnings present beside 100% of Class D events in README and detail-page data, generated from the manifest and diffed. |
| BZV-PRI-012 | Clipboard discipline: clipboard write only inside explicit copy-action handlers; clipboard read absent everywhere; copied payload templates contain no Class D key except host-issued code/reference copy actions declared in the manifest. |
| BZV-PRI-013 | Provider boundary: `suggestionProvider` is the only host-callback property receiving a Class D value; no other component accepts a function property that receives typed input. Voice/camera/location/push surfaces emit intent events only, with no permission API present (with PRI-001). |
| BZV-PRI-014 | Redaction generation: showcase redaction key list is generated from manifest `class-d` marks and diffed; a hand-maintained redaction list fails. Undeclared-event rendering path contains no detail rendering. |

### 13.2 Browser-check assertions (runtime)

Static absence is not runtime proof (validator section 6.4). In
every matrix cell, browser-check records and asserts:

1. **Network same-origin only.** Every request origin equals the
   served origin or is the initial document; external request
   count 0; zero `data:`/`blob:` subresource requests; zero failed
   requests; zero responses 400+. Per-component standalone
   fixtures: zero network beyond the host page and the one copied
   component file.
2. **Cookie jar empty.** After load and after every declared
   interaction, the context cookie jar is empty and no
   `Set-Cookie` response header was seen.
3. **Storage snapshot.** `localStorage` keys are a subset of the
   five toggle keys with values in their closed sets;
   `sessionStorage`, IndexedDB, and Cache Storage are empty; no
   service worker is registered. Snapshot before and after each
   interaction suite; any new key fails with the key named.
   Toggling writes exactly the one axis key; loading with URL
   parameters writes nothing; docs search open/type/submit/select/
   reload writes nothing (docs-search A11).
4. **Class D canary grep.** For each Class D surface, type a
   unique synthetic canary value (OTP digits, phone, email,
   address line, search query, coupon code, lookup pair) and
   assert the canary string is absent from: URL, document title,
   toasts, event-log readout (which shows `"[redacted]"` with key
   name), playground state panel, all storage, all cookies, all
   network request URLs and bodies, console messages, and every
   DOM attribute outside the input element itself. The canary may
   exist only in the input value and in the captured never-log
   event detail held by the test harness.
5. **Consent unchecked.** Newsletter, push-category, and
   wishlist-notify fixtures render every consent control
   unchecked on first load, after error submission, after
   back-navigation, and after reload; withdrawal control present
   in subscribed fixtures; decline does not re-ask within the
   cooldown fixture.
6. **Wishlist scope honesty.** Each persistence-scope fixture
   renders its exact scope words; device/visit/unknown fixtures
   render the shared-device warning; no fixture renders durability
   words beyond its scope.
7. **Media and link policy at runtime.** Rendered images carry
   `referrerpolicy="no-referrer"` and image requests carry no
   `Referer` header; external anchors render
   `rel="noopener noreferrer"`; no request URL contains a tracking
   parameter.
8. **Docs search privacy.** No recents UI after searches and
   reload; overlay typing writes no URL; submitted `q` appears
   only in the hash route; footer warning present.
9. **Masking.** Masked fixtures render masked forms with raw
   digits absent from DOM text; reveal auto-remasks where the
   component spec states a timer; OTP destination label renders
   host-masked text only.

Reports carry these as named fields with counts (requests by type,
external count, cookie count, storage keys seen, canary surfaces
checked). A browser-check job that did not run reports NOT-RUN and
the gate report says runtime-unverified; it never implies proof.

## 14. Applier notes

- Implement order: manifest sensitivity fields and redaction
  generation first (PRI-004/005/014 depend on them), then component
  API removals (search `value` attribute, address prefill
  attributes, promo `persist-dismissal`), then showcase privacy
  page and README section, then validator PRI family, then
  browser-check assertions. Each step is one consolidated push
  with CI as judge, per workspace law.
- Migration is breaking where it removes attributes
  (`value` on search-bar, prefill attributes on address-form,
  `persist-dismissal` on promo/campaign slot): record in
  `legacyNames`, no dual behaviour, hosts move to property-side
  setting and host-owned dismissal in the same release note.
- No new component, token, or icon is introduced by this spec.
  The privacy page reuses shell layout and trust/empty iconography
  already in the manifest; if a lock glyph is wanted it is the
  existing `lock` key, decorative, never a security claim.

## 15. Conflicts and sides taken (audit seat 97 to ratify)

- **C1. Class letters collide.** Phase 1 defines A never-collect,
  B preference, C host-owned, D sensitive; the event manifest
  section 4.6 defines A public, B pseudonymous, C behavioural,
  D never-log; the API manifest uses `public`/`class-d` words.
  Side taken: Phase 1 meanings own the letters A-D library-wide
  (newsletter section 11 already uses them); event sensitivity
  values rename to `public`/`pseudonymous`/`behavioural`/
  `never-log`; per-key sensitivity stays `public`/`class-d`.
  Audit 97 ratifies the rename and the manifest migration.
- **C2. Storage key namespace.** Phase 1 host recipe uses `bz:v1`
  keys; showcase toggles and shell use five `bazaar-ui-*` keys;
  promo uses `bz-campaign-dismissals-v1`. Side taken: showcase
  keeps its five `bazaar-ui-*` keys (legacy continuity, disclosed
  by name); `bz:v1:<purpose>` is the host recipe namespace and
  never appears in shipped library code; the promo key is deleted
  with C3. Audit 97 ratifies.
- **C3. Component-owned dismissal persistence.** Phase 1 Class B
  permits opt-in component-owned campaign dismissal; promo spec
  section 9.7 implements `persist-dismissal` writing
  `bz-campaign-dismissals-v1`; validator BZV-ONE-005 bans all
  component storage; newsletter/empty-state make dismissal and
  cooldown host-owned. Side taken: components store nothing, zero
  exceptions; dismissal/cooldown/recents/wishlist guest state are
  host-owned under the `bz:v1` recipe; `persist-dismissal` is
  removed. This is stricter than Phase 1's permission, which is
  a ceiling, not a requirement. Audit 97 ratifies the removal.
- **C4. Class D event list is incomplete and one entry is wrong.**
  Event manifest section 4.6 lists 8 Class D events and says
  `bz-phone-confirm` carries the confirmed number; phone-field
  section 11.4 shows confirm carries no digits and
  `bz-phone-change` carries the canonical value; search events
  carrying query are absent from the list; Q&A compose events are
  named as keys but not listed as events. Side taken: component
  specs win on payloads; the closed list is section 5.3 of this
  spec (phone-change in, phone-confirm out, search exception
  named, Q&A in). The "exactly 8" acceptance count in the event
  manifest is superseded. Audit 97 ratifies the list.
- **C5. Class D values as attributes.** Search-bar declares a
  `value` attribute for initial query; address-form's current
  component has name/phone/address/district prefill attributes
  (its own conflict C3); API-manifest section 6.4 bans Class D
  attributes outright. Side taken: privacy wins; initial query and
  address prefill are property-only, attributes removed at the
  breaking release. District/locality alone is Class C and may
  stay attribute-side where the address spec declares it as
  locality identity, never bundled with detail lines. Audit 97
  ratifies.
- **C6. Redaction spelling.** OTP/event-manifest `"[redacted]"`
  versus showcase-detail bare `redacted`. Side taken:
  `"[redacted]"` with key name visible, one spelling everywhere
  including copied logs. Already ruled in event-manifest section
  6.3; recorded here so the privacy page and README match.
  Audit 97 ratifies.
- **C7. Search query in URL.** Phase 1 bans Class D in URLs but
  permits search query as host choice with warning; docs search
  puts `q` in the hash route; order lookup bans its pair
  absolutely. Side taken: all three stand as scoped exceptions
  with labels (sections 8.1, 8.3); the ban remains absolute for
  every other Class D value, and product search URL use carries
  the warning in pattern docs. Audit 97 ratifies.
- **C8. Host-fed external media versus no-external-anything.**
  Validator BZV-EXT bans external subresources in shipped code and
  demo data; product-card section 13.4 accepts host-fed absolute
  `https` image/href URLs. Side taken: both stand, scoped —
  library and showcase ship zero external references; host-fed
  media URLs are host data rendered under referrer/lazy/allowlist
  policy (section 8.4), and the distinction is stated in README
  so "no external anything" is never overclaimed for a host page.
  Audit 97 ratifies.
- **C9. Impression events versus no analytics.** Promo slot emits
  impression visibility facts; Phase 1 bans analytics/beacons.
  Side taken: impression is a host-page intent event carrying
  campaign identity only, emitted once per promo rules; the
  library contains no analytics transport, and forwarding is a
  disclosed host decision (sections 4.1, 11). If audit prefers,
  the event can be renamed to make the boundary louder; payload
  does not change. Audit 97 ratifies.
- **C10. Consent versus checkout terms.** Checkout spec requires
  terms acceptance (`consent-required` error code) while consent
  rules ban bundling. Side taken: terms acceptance is a contract
  act with its own unchecked-by-default control where the host
  requires explicit acceptance; it never shares a control with
  marketing/push/personalisation consent, and error copy names
  the terms, not "consent" generically, in user-facing strings.
  Audit 97 ratifies the copy split.
- **C11. Clipboard copy of codes.** Phase 1 Class A bans clipboard
  reads; coupon/voucher/alert specs offer copy actions. Side
  taken: reads banned absolutely; writes only on explicit copy
  action, host- or API-confirmed before success echo, payload
  limited to host-issued codes/references and public keys/names
  in the showcase (BZV-PRI-012). Audit 97 ratifies.

## 16. Measurable acceptance checks

1. Validator BZV-PRI-001..014 implemented and green on the exact
   commit; component storage/network/cookie/geolocation/
   notification/service-worker API occurrences = 0; showcase
   storage key literals = exactly the 5 named keys; `bz:v1`
   occurrences in shipped code = 0.
2. Manifest: attributes with sensitivity other than `public` = 0;
   reflected `class-d` properties = 0; Class D detail keys outside
   the section 5.3 event list = 0; `email` detail keys outside
   `bz-newsletter-subscribe` = 0; `neverLog` mismatches = 0;
   Class D keys not in last position = 0.
3. Browser-check, every matrix cell: external requests = 0;
   cookie jar = 0 cookies and 0 `Set-Cookie` headers;
   `localStorage` keys subset of the 5 toggle keys with closed-set
   values; `sessionStorage`/IndexedDB/Cache Storage entries = 0;
   service workers registered = 0.
4. Standalone fixture per shipped component: network requests
   beyond host page plus the one component file = 0; console
   errors = 0; page errors = 0.
5. Class D canary suite: canary absent from 100% of checked
   surfaces (URL, title, toast, readout, state panel, storage,
   cookies, network, console, non-input DOM attributes) across
   OTP, phone, address, search, coupon, newsletter, and order
   lookup fixtures; readout shows `"[redacted]"` for 100% of
   Class D keys, nested included; undeclared-event row renders
   zero detail.
6. Consent fixtures: consent controls checked on load, after
   error, after back-navigation, and after reload = 0 across
   newsletter, push categories, and wishlist notify; withdrawal
   control present in 100% of subscribed-state fixtures; no
   manifest field can pre-check consent (validator).
7. Docs search: storage writes across open/type/submit/select/
   reload = 0; recents UI present = 0; overlay typing URL writes
   = 0; footer `q` warning present on the search page and privacy
   page.
8. Wishlist scope fixtures: 4 of 4 scopes render exact scope
   words; shared-device warning present in device, visit, and
   unknown fixtures (3 of 3) and absent in account fixture.
9. Media/link runtime: rendered images with
   `referrerpolicy="no-referrer"` = 100%; image requests carrying
   a `Referer` header = 0; external anchors with
   `rel="noopener noreferrer"` = 100%; request URLs containing
   tracking parameters = 0; `preconnect`/`prefetch`/`prerender`
   links = 0.
10. Fixture/demo PII scan: complete BD phone shapes, non-example
    emails, and order/tracking/payment-reference shapes in demo
    data, presets, fixtures, and README examples = 0.
11. README privacy section and showcase privacy page match
    sections 12.2 and 12.3 verbatim (diff = 0 outside the generated
    never-log list); never-log warnings present beside 100% of
    Class D events in README and detail pages; banned privacy
    claim shapes in shipped copy = 0.
12. Host obligations checklist and data-inventory template present
    in the README privacy doc with every section 11 item; the
    not-legal-advice sentence present exactly once.
13. This spec file: zero emoji by the shared text scanner;
    conflicts C1-C11 each name the side taken and the audit 97
    ratification owed.
