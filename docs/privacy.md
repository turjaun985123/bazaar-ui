# BazaarUI privacy contract

BazaarUI components collect nothing and phone home never. This document is the privacy contract for the component library and the showcase: what data classes exist, what components never do, how sensitive values are contained, what the showcase stores, and what a host deployment must still do itself. It states mechanisms that can be checked in the tree and in CI. It makes no legal compliance claim: these patterns support a privacy-respecting implementation, and they do not by themselves make a deployment compliant with any law.

The two quoted blocks below are the exact public wording for the README privacy section and the showcase privacy page. They are reproduced verbatim so every surface says the same thing. Wording changes are design decisions, not copy edits.

## Exact wording: README privacy section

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

## Exact wording: showcase privacy page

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

## The four data classes

Every field, attribute, property, event detail key, storage key, and URL parameter belongs to exactly one class. Origin never downgrades a class: a host-supplied phone number is Class D even though the host already knows it. Derived values inherit the highest class of their inputs; a hash of a Class D value is Class D, because a hashed phone number or email address is a lookup key, not anonymisation.

| Class | Name | Definition | Examples from landed components |
|---|---|---|---|
| A | Never-collect | Signals and actions the library never reads, derives, stores, or sends, in any component or the showcase, at any setting | Analytics events, beacons, fingerprinting signals (canvas, WebGL, audio, and font enumeration; hardware concurrency; device memory; battery; installed-font or plugin lists), cookies, cross-site identifiers, precise location, contacts, clipboard reads, keystroke timing, any network request of the component's own, browser-language or timezone sniffing for language or numeral choice |
| B | Non-personal preference | Non-personal UI preference or campaign-dismissal facts, persisted only on explicit user action or explicit host opt-in, only under the closed storage inventory below, never as identity | Showcase theme, language, numerals, direction, and motion choices; host-held campaign dismissal from `bz-promo-banner`, newsletter decline cooldown, promo frequency memory |
| C | Host-owned personal and commerce data | Data about a person, their orders, or their commerce that the host supplies. The library renders it and emits intents about it; it never fetches, stores, enriches, or forwards it | Product, price, stock, and seller data in `bz-product-card`, `bz-price-tag`, `bz-stock-status`, and `bz-seller-card`; cart contents in `bz-cart-drawer` and `bz-cart-line-item`; order and parcel state in `bz-order-timeline`; review and question author display names in `bz-review-card` and `bz-qa-item`; masked destination labels; saved-address summaries the host chooses to show |
| D | Sensitive transient | Values whose disclosure harms the person directly or acts as a credential. Memory-only in the component, emitted once at declared intent, marked never-log | The one-time code in `bz-otp-input`; phone numbers in `bz-phone-field` and `bz-address-form`; recipient name and address detail lines in `bz-address-form`; the typed query in `bz-search-bar`; the typed coupon code in `bz-coupon-box`; the order-number-plus-phone pair in `bz-order-lookup`; payment references; email addresses being collected; free-text question or answer input where inline compose is enabled; consent and share tokens |

Two kinds of value never enter the class system at all: PINs and passwords. No BazaarUI component renders a PIN or password field for a merchant page, and `bz-payment-picker` structurally bans them. National ID, date of birth, and gender are likewise never collected in checkout or address surfaces; there is no field, attribute, or event for them.

Public demo data is not a fifth class. Showcase demo data is fictional Class C-shaped data, labelled fictional on every surface, and it obeys Class C and Class D handling exactly as real data would, so the demo cannot teach a host an unsafe pattern. Personal data is Class C plus Class D. Pseudonymous identifiers (product ID, seller ID, entity ID, campaign ID) are Class C identity fields; pseudonymous is not anonymous, because an ID joined with host records identifies a person.

Classification procedure for anything new, in order: a signal about the device, browser, or behaviour that the user did not type or choose for this purpose is Class A and is not collected. A value on the Class D list, or one that acts as a credential, is Class D. Data about an identifiable person, their orders, money, or history is Class C. A non-personal preference the user explicitly set is Class B, and it still needs a storage inventory entry before it may persist. Anything unclassifiable defaults to the stricter neighbour, and free text the user types defaults to Class D, because users paste phone numbers and addresses into free text.

## Handling matrix

| Handling | Class A | Class B | Class C | Class D |
|---|---|---|---|---|
| Collect | Never | Only on explicit user action or host opt-in | Host supplies; component never fetches | Only in the field that needs it, for the stated purpose |
| Attribute | Not applicable | Preference state may be an attribute | Public catalogue and state attributes allowed per manifest | Never. No attribute, no reflection, no data attribute, no title, no aria-label carrying the value |
| Property | Not applicable | Allowed | Structured data property-side | Property-only sink, write-only unless the component manifest ratifies host read-back |
| DOM text | Not applicable | Allowed | Rendered as supplied, minimised | Only inside its own input, or a confirmation beat; masked everywhere else; never in a toast, title, or live-region summary beyond masked form |
| Storage | Never | Closed inventory only, expiry stated | Never by the library; host storage is a host obligation | Never, including hashed, including session storage, including form-restore drafts |
| URL query or fragment | Never | Showcase toggle parameters only | Public catalogue state only | Never, with two documented exceptions: host-chosen product search query and documentation search `q` |
| Events | No analytics-shaped event exists | Intent events only | Identity-first, minimised payload | Declared never-log events only, once at intent, Class D keys last |
| Logging and analytics | Library logs nothing | Host may log the preference fact | Host decides under its policy; the library emits no analytics event to log | Never log, never forward to analytics, session replay, or error reporting |
| Showcase | No signal read | Five keys disclosed on the privacy page | Fictional, labelled | Fictional presets only; readout redacts to `[redacted]` |
| Retention in component | Not applicable | Session memory unless the inventory says persisted | While mounted and host-fed | Cleared on success, expiry, lock, disconnect, or explicit clear, per component |
| Copy to clipboard | Clipboard reads never | Not applicable | Only on explicit copy action, host-confirmed echo | Only host-issued codes and references on explicit copy action; typed secrets have no copy affordance |

## What components never do

- **No network requests of their own.** No component calls fetch, XMLHttpRequest, WebSocket, EventSource, or sendBeacon, opens a worker, registers a service worker, or loads an image it chose itself. There is no error reporting, crash reporting, version check, update check, licence check, or telemetry of any kind, including on failure paths. A component that fails renders its honest error or empty state and emits its declared intent event; it does not phone the failure anywhere. Host-fed media and links are the only network surface, under the link and image rules below. The showcase shell and pages fetch same-origin manifest and data JSON from the same repository; that is the showcase loading its own documentation data, not a component phoning home, and no request leaves the origin.
- **No storage.** No component reads or writes local storage, session storage, IndexedDB, Cache Storage, or cookies, at any attribute setting. Campaign dismissal, decline cooldown, frequency memory, recent searches, wishlist and cart guest state, and address drafts are host-owned; components emit the intent and render the host's asserted state. One rule, components store nothing, is auditable with zero allowlist exceptions, and a copied single file can never surprise a host by writing to their origin's storage.
- **No cookies and no consent banner.** The library sets no cookies, reads no cookies, and ships no consent banner, because it stores nothing that needs consenting to and tracks nothing that needs opting out of. A host that sets its own cookies or runs its own analytics owns that banner and that policy.
- **No analytics.** No analytics or beacon event exists in the event manifest. Impression and visibility facts, such as the promo impression event, are intent events to the host page only, carrying campaign identity only. Whether the host forwards them to an analytics system is a host obligation to disclose, and library copy never calls them analytics.
- **No fingerprinting or ambient-signal collection.** Canvas, WebGL, and audio fingerprinting surfaces, font enumeration, hardware and memory properties, battery, connection-type sniffing for identity, browser language for language choice, timezone for locale choice, and screen dimensions beyond layout are banned reads. The library ships no helper that mints a device ID, and storage is never used as identity. Permitted ambient signals are presentation-only media queries: prefers-color-scheme, prefers-reduced-motion, forced-colors, and container or viewport size for layout. These choose pixels, not identity; they are not stored beyond the visitor's explicit toggle choice and are not combined into a profile.
- **No permission requests.** Components never touch geolocation, notification permission, push subscription, clipboard read, contacts, or persistent-storage requests. Location, push, voice, and camera flows are host intents: the component emits the request event and never opens a microphone, camera, or speech service itself.
- **No keystroke or behaviour measurement.** Keystroke timing, dwell, scroll depth, hover paths, and interaction cadence are Class A. Debounce timers exist to avoid excess provider calls, never to measure the typist, and no event carries timing-of-typing fields.

Host callback boundaries are disclosures to the host and are governed as such. The search suggestion provider receives the Class D query because the host asked for suggestions; the component debounces, aborts superseded calls, honours the minimum query length, and holds no endpoint. The host's provider must not log the query or send it to a third party without disclosure.

## Class D structural containment

Class D handling is structural, not a comment. Sensitivity is declared per attribute, property, structured field, and event detail key in the manifests. A Class D value is never an attribute, never reflected, never persisted, never logged, and never in a URL, toast, title, readout, or fixture. It leaves a component only through its declared never-log intent event, or a declared form value, once at intent. The search surface is the one named exception, below.

The closed list of Class D events is:

| Event | Class D keys | Fires | Landed state |
|---|---|---|---|
| `bz-address-submit` | Address model value: name, phone, alternate phone, detail lines | Once at submit intent; the only phone and address carrier in the library | Shipped in `bz-address-form` |
| `bz-phone-change` | Canonical phone value | Once at commit with the changed value; no previous value | Shipped in `bz-phone-field` |
| `bz-otp-complete`, `bz-verification-submit` | Code | Once at completion or submit intent; change events carry length only | Shipped in `bz-otp-input` |
| `bz-coupon-code-submit` | Typed code | Once at submit intent | Shipped in `bz-coupon-box` |
| `bz-order-lookup-submit` | Order ID and phone pair | Once at submit intent; generic failure, enumeration-proof | Shipped in `bz-order-lookup` |
| `bz-newsletter-subscribe` | Email | Once at subscribe intent; the only email carrier | Proposed component, not shipped |
| `bz-return-submit` | Description, evidence references, payout identifier where collected | Once at submit intent | Proposed component, not shipped |
| `bz-qa-ask`, `bz-qa-answer` | Question or answer free text | Once at submit intent, only where the host enables inline compose | Shipped in `bz-qa-item`; never-log only where inline compose is enabled, otherwise the payload is identity only |
| Search events | Query, value, previous value | Named exception, below | Shipped in `bz-search-bar` |

Any new Class D key or event is a manifest change that must be ratified by name; it never slips in as a payload addition. Email appears in exactly one event. The phone confirmation event carries no digits.

Search is the one surface where the Class D value must move before submit: `bz-search-change` carries value and previous value per edit, the clear event carries the previous value, suggestion selection and retry carry the query, and the suggestion provider receives the debounced query. Every search event is never-log and redacted in the showcase readout despite firing per keystroke. The host must not log, analytics-forward, or third-party-send per-keystroke queries; the only sanctioned uses are rendering suggestions and routing the submitted query. Recent searches are a host assertion rendered back, never component storage, and the query is never reflected to an attribute; an initial query is property-only.

Never-log means never-log. For every never-log event: do not write detail to console, log files, analytics, session replay, error reporting, or support tickets; do not put it in a URL; mask it in any admin or support view; exclude the fields from replay tools or mask the inputs there. The redaction spelling library-wide is `[redacted]`, with the key name visible. A host-side logging wrapper should replace Class D keys with `[redacted]` before any logging call, generated from the manifest key list so it cannot drift.

Form-associated components follow the same rule: a declared form value carrying a Class D value is a Class D carrier, hosts treat form data as never-log, and form reset or restore must not resurrect a Class D value into an attribute or storage. Browser autofill is the user's agent acting for the user; fields carry correct autocomplete tokens, and components never read autofilled values beyond their own field.

## Rendering personal data

Render only what the surface needs. Review, question, and seller surfaces show the display name the host supplies, minimised by the host; full legal names, phone numbers, and addresses never render on public surfaces. Location on reviews and seller cards is coarse locality at most. Guest is not anonymous and copy must not say so: a guest order, guest wishlist, or guest lookup is still personal data with a device or phone number attached. Identity change clears or re-scopes device state, and logout offers clearing device-saved guest data. Alt text is minimised and never carries a phone number, address, order ID, or a file name with personal data.

Masking is presentation, not security, and copy says so where it matters. A stored phone shown back outside its entry field is masked; email is masked in subscription and confirmation states; mobile-banking account and payment reference are masked with only the last few characters shown; order ID is masked in notifications and toasts; address is shown as locality plus masked detail outside the address book; the one-time-code destination is a host-masked label, and the code component never receives the raw phone or email at all. Reveal is an explicit tap and auto-remasks where the component states a timer. The full phone number appears in exactly one place by design, the confirmation beat where masking would defeat the check, and in the field the user is actively editing.

No Class D value, and no unmasked Class C identifier, appears in a toast, document title, notification preview, or page heading. Toasts are transient echo and undo only and are never the sole carrier of a payment, order, or money failure. There are no fake protection claims: no screenshot-blocked theatre and no watermarking theatre. The defence is showing less.

Where a host persists guest state on device, the shared-device sentence is mandatory, in the wishlist banner shape: "Saved on this device only; anyone using this browser can see this list." Clear-all is enumerable across every host key plus host guest data. Erase is distinct from clear-all: it removes tombstones and undo history, is labelled irreversible, and never claims to delete account data.

## Storage inventory

Components store zero keys. The showcase's complete storage footprint is five preference keys, written only when the visitor activates a toggle option, never on load, never from a URL parameter, and never from an operating-system signal:

| Key | Values | Written when |
|---|---|---|
| `bazaar-ui-theme` | `system`, `light`, `dark` | Theme option activated |
| `bazaar-ui-lang` | `en`, `bn` | Language option activated |
| `bazaar-ui-numerals` | `latn`, `beng`; removed for Default | Numerals option activated |
| `bazaar-ui-dir` | `ltr`, `rtl` | Direction option activated |
| `bazaar-ui-motion` | `system`, `reduce` | Motion option activated |

No cookies, no session storage, no IndexedDB, no cache storage, no service worker, no identifier, no timestamp, no visit count, no expiry. Storage failure degrades silently to session-only preferences. Documentation search writes nothing: no recent-searches key, no cookie, no in-memory history presented as a feature. Within one page session the last overlay query is retained in memory, restored selected on reopen, destroyed by the clear button, and dies on reload. That is the ceiling.

Where a host persists guest state on device, the documented recipe is the only sanctioned shape, and the host privacy document discloses it: keys namespaced `bz:v1:` with a versioned expiry envelope; contents limited to IDs and price-at-save for wishlist and cart, campaign identity and dismissal facts for campaign dismissal, purpose and expiry for decline cooldown; no personal data ever, including hashed; no storage as identity and no device-ID minting; stated caps and absolute expiry; silent failure when storage is unavailable, with the component rendering the host-asserted scope and inventing no durability beyond it. Session storage is permitted in the host recipe only for non-sensitive draft UI state, never Class D and never identity. Address drafts never contain phone or detail lines in storage; a restored draft restores locality choices and field shape, and the user re-enters the sensitive lines. Consent ticks are never restored from any draft.

## URLs, links, and media

Never in a query string or fragment, in library-generated links, showcase routes, share links, or documented host patterns: phone, name, address, one-time code, coupon or voucher code, email, payment reference or account identifier, order-ID-plus-phone, tracking-ID-plus-phone, precise coordinates, cart or wishlist contents, consent tokens, push endpoints, and any Class D value. Share links are opaque, expiring, revocable, and private by default; the token is a credential and travels only as the share mechanism itself, never alongside personal data. The library injects no tracking parameters into any href, ever; host hrefs render byte-for-byte after allowlist validation.

Permitted URL state is public catalogue state: category, filter facets, sort, page, product and seller identity, and showcase toggle parameters. A product search query in the URL is a host choice with a documented warning, because URLs leak into history, logs, referrer headers, and screenshots; a host that puts the query in the URL must still never log it as analytics. Order lookup is never a URL.

Showcase hash-route parameters are limited to toggle axes, component, pattern, and foundation identity, preset identity, and documentation search `q`. A URL parameter never persists by itself, and sharing a link never rewrites the recipient's stored preferences. A preset URL never encodes Class D values or form values. Documentation search is the labelled exception: typing in the overlay writes nothing to the URL; submitting navigates to the search route with `q`; the search page carries the warning that the query is in the page address and in browser history. No recents are persisted, no popularity or personalisation ranking exists, and the index is generated client-side from manifests, so the query never leaves the device.

Cross-origin anchors carry `rel="noopener noreferrer"`. Every rendered image carries `referrerpolicy="no-referrer"`, lazy loading below the fold, and asynchronous decoding. Lazy loading is privacy as well as performance: an image below the fold that is never scrolled to is never requested. Video preload is `none`. There is no preconnect, prefetch, or prerender to third-party hosts, ever. Href and image values accept relative and absolute https URLs; script schemes, data URIs in the photo path, and protocol-relative URLs to unlisted hosts are invalid. In the showcase and demo data, hardcoded external URLs are banned outright: demo imagery is inline custom artwork and navigation hrefs use reserved example domains only.

## Consent

Consent in BazaarUI surfaces obeys four construction rules, by construction rather than by copy:

1. **Unchecked.** Every consent checkbox or switch starts unchecked, in every render, after every error, after every back-navigation or draft restore. Host data has no field that can pre-check it. Restored drafts restore text only, never a tick.
2. **Separate.** One consent per purpose and per channel. Email never implies push, SMS, or WhatsApp, and the reverse. Offers consent is separate and visually separated. Consent is never bundled with account creation, checkout, code verification, voucher collection, order placement, saving an address, saving to a wishlist, signing in, or merging a guest list. Checkout terms acceptance is a contract act, not marketing consent, and the two never share a checkbox.
3. **Specific.** The label names channel, content, and sender or category in one whole template, with frequency cap and quiet hours stated before consent where they apply. No opt-in renders without a host-asserted frequency cap. Consent to "updates" without channel and content words does not render.
4. **Withdrawable.** Every subscribed or granted presentation carries its withdrawal control in the same surface family that collected consent, at no greater effort than consent took: no login wall beyond the host's normal account gate, no reason, no survey, no confirmshaming. Withdrawal from marketing never touches transactional messages, and copy states that only where the host asserts it.

Typing an email is not consent, and a pre-existing account email prefilled into the field is presentation, not consent. Double opt-in confirmation completes email consent. Decline is remembered by the host with a cooldown so refusal is not re-asked into submission; decline state is Class B host data. Where a host personalises ranking or recommendations, opting out actually stops the ranking input, not just its label, and no personalisation is derived from Class D data without explicit consent for that use. Sponsored placement is labelled and never disguised as personalisation.

The consent record (purpose, channel, wording version, timestamp, source surface) is host data, stored by the host, never by the component, and never in a URL. Form fields carry stated purpose at capture, optional fields never block or nag, and saving an address is a separate explicit choice from using it for one order.

## Showcase privacy and demo data

The component detail page event log subscribes to exactly the manifest-declared events, newest first, capped, with keys in manifest schema order. Any detail key whose manifest sensitivity is class-d renders as `[redacted]` with the key name visible, nested keys included; search query keys redact identically. An undeclared emitted event renders as an undeclared-event row and its detail is not rendered at all, because an undeclared payload has no sensitivity declaration to trust. Copying the log copies the redacted form. Class D values are excluded from every other readout: playground state panel, preset rows, snippet generation, URL, title, toast, and storage.

The showcase runs no analytics, no beacon, no fingerprinting, no cookies, and no request to any other site: fonts are system stacks, icons and artwork are inline custom drawing, demo imagery is generated artwork, and every request is same-origin. The five preference keys and the documentation `q` parameter are the complete footprint. Adding analytics to a fork is the fork's decision and must not be described as BazaarUI behaviour.

Demo data is one fictional world, labelled fictional on every surface. No real-looking complete phone number, order ID, tracking ID, payment reference, or email address on a real domain appears in demo data, presets, fixtures, examples, or screenshots; fictional addresses use reserved example domains and fictional numbers use shapes that cannot dial a real subscriber. Typed values in a live demo are the visitor's own: they stay in memory, redact in the readout, and die with the page.

## Host obligations checklist

The library's guarantees end at the component boundary. A host shipping BazaarUI owns the following. Retention periods, subprocessor lists, and lawful bases are the host's to state truthfully, never invented by library copy. This checklist is not legal advice.

Data handling:

- [ ] Inventory every field fed to a component by class; keep Class D out of attributes, URLs, logs, analytics, session replay, error reporting, and support tooling; apply the redaction pattern before any logging call.
- [ ] Treat never-log event detail and Class D form values as credentials in transit and at rest: TLS everywhere, access control, retention limits, deletion path, breach process.
- [ ] Mask Class C and Class D identifiers in admin, support, notification, and email surfaces; never email or message a full phone number, address, or payment reference back to the user except the one-time code itself to its destination.
- [ ] Enumeration resistance on lookup, phone check, and account recovery: generic failure, identical observable behaviour, rate limiting and abuse controls server-side. The component provides the honest surface; the host provides the resistance.
- [ ] Guest data: state scope truthfully, honour clear-all and erase, offer clearing at logout, clear or re-scope on identity change, never call guest data anonymous.

Network and third parties:

- [ ] Set a Referrer-Policy at least as strict as `strict-origin-when-cross-origin`, stricter where search or order URLs exist; keep Class D out of URLs so referrers have nothing to leak.
- [ ] Re-host or proxy seller and buyer media; reject tracking pixels; strip EXIF and re-encode uploads; no email-hash avatar services; disclose every third party that receives component-emitted data in the host privacy policy.
- [ ] Do not forward wishlist or cart contents, search queries, or order identities to trackers as a rendering side effect. If the host runs analytics, behavioural events are opted into deliberately and disclosed, and Class D never goes.
- [ ] Suggestion provider: debounce and abort honoured, queries not logged, no third-party suggestion service without disclosure.

Consent and communication:

- [ ] Consent unchecked, separate, specific, and withdrawable in the collecting surface family; frequency caps and quiet hours enforced as stated; double opt-in where asserted; decline cooldown honoured; withdrawal actually stops the channel.
- [ ] Transactional versus marketing separation kept; one-time-code and order messages never carry marketing that consent did not cover.
- [ ] Personalisation opt-out actually stops ranking; no personalisation from Class D without explicit consent.

Presentation honesty:

- [ ] Shared-device sentence wherever guest state persists on device; scope words match the real storage; expiry rendered only where real.
- [ ] No invented privacy claims or policy links in component copy: privacy links point to the host's real policy, and claims such as "we never sell your data" render only as host-asserted trust claims under the trust-claim schema.
- [ ] Masking, consent, and scope words are real text in both languages, never icon-only and never colour-only.

### Data-inventory template

A host deployment fills in one row per field it feeds to a component or receives from one:

| Field | Class | Purpose | Source | Storage | Retention | Sharing | Deletion path |
|---|---|---|---|---|---|---|---|
| Example: phone number at checkout | D | Delivery contact and order lookup | Typed by the buyer in `bz-phone-field` or `bz-address-form` | Host order record, access-controlled | Host to state | Host to state, named processors only | Host to state |
| Example: cart contents | C | Render the cart and compute totals | Host commerce state | Host session or account record | Host to state | Never forwarded to trackers as a rendering side effect | Host to state |

## Honest limits

- **Shadow DOM is not a privacy boundary.** Anyone with the page can inspect component internals and values in memory. Encapsulation is for styling and API hygiene, not secrecy.
- **The host page sees everything.** Events, form values, and property sets are visible to every script on the page, including third-party scripts the host adds. BazaarUI cannot protect data from the host's own page.
- **Masking is presentation, not security.** A masked value's raw form exists wherever the host stored it; masking only reduces shoulder-surfing and screenshot exposure.
- **Pseudonymous is not anonymous; guest is not anonymous.** IDs, device-saved lists, and phone-keyed orders identify people when joined with host records.
- **No protection against the device or browser.** Malware, extensions, shared browsers, browser history (including documentation `q` and host search URLs), screenshots, and autofill stores are outside the library's control.
- **Host behaviour is host behaviour.** Storage, logging, analytics, retention, and sharing after an intent event leaves the component are the host's. The contract makes the safe path the easy path and names the unsafe ones, but it cannot enforce them in a host codebase.
- **No legal compliance claim.** The patterns support privacy-respecting implementation; they do not by themselves make a deployment compliant with any law.

Banned claim shapes in README, showcase, and component copy: "anonymous" for ID or guest data, "fully private", "bank-grade", "military-grade", "we never collect anything" as a host claim rendered by a component, any named-law compliance claim for the library, "secure" as an unqualified component property, and any privacy policy link the library invents. Library copy states mechanisms that CI can check; host claims travel only through the trust-claim schema.

## Known deviations in the current tree

This contract describes the redesigned library. The current tree is unreleased, and the following deviations are recorded rather than hidden:

- `bz-image-gallery` still ships its pre-redesign file and has no manifest entry, so its sensitivity declarations do not exist yet. It renders host-fed media only and stores nothing, but it is not covered by the manifest checks until its replacement lands.
- Search query events (`bz-search-change`, `bz-search-submit`) are declared never-log in the event manifest; the legacy `bz-search-input` name is not dispatched.
- The event manifest records one never-log flag drift entry, in the price-summary manifest: `bz-price-summary-acknowledge` is marked never-log while its declared detail keys include no Class D key. The drift fails safe (it over-marks rather than under-marks), but the equality between never-log and the presence of a Class D key does not yet hold in both directions.
- Proposed components named in the Class D table (`bz-newsletter-signup` and the return flow) are not shipped, so their rows describe the contract they must meet, not landed behaviour.

Static checks support this contract: banned-API scans over components and showcase, storage-key inventory, sensitivity declaration checks, and fixture scans for real-looking personal data. Runtime proof (same-origin network, empty cookie jar, storage snapshot, Class D canary search across URL, title, toasts, readout, storage, and network) belongs to the browser check in CI. A privacy claim without a named check does not ship, and a check that did not run is reported as not run, never implied as proof.
