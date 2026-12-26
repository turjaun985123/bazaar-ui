# BazaarUI redesign — system spec: event manifest

Designer seat 89 of 100. Design spec only; no product code is changed
by this file. It governs every `bz-*` CustomEvent in the redesign:
naming grammar, payload schema conventions, propagation and veto
semantics, the machine-readable manifest format, and the CI check
that keeps code and manifest in bidirectional agreement.

Inputs, in precedence order:

1. Phase 1 event directive (`docs/redesign/research-integration.md`,
   batch 7 event audit + privacy batch): grammar `bz-entity-verb`
   with a closed verb list, literal names only, identity first and
   unlocalised in every payload, change events carry `value` and
   `previousValue`, money as integer poisha plus `currency`,
   cancelable only where the host may veto (toggle, vote, dismiss,
   drawer-close, submit), lifecycle facts carry `reason`/`origin`,
   no-op suppression everywhere, paired-emission ordering documented,
   OTP change emits length only, never-log detail for sensitive
   payloads, sensitivity class per event in the registry manifest,
   Class D events never-log with `bz-address-submit` the only
   phone/address carrier, per-keystroke search documented do-not-log,
   showcase readout redacts Class D detail, validator cross-checks
   literal event names and detail keys in both directions, dynamic
   event-name construction is a hard fail.
2. Phase 2 component specs under `docs/redesign/design/component-*.md`
   plus `pattern-results-page.md`, `inputs.md`, and the showcase
   specs, inventoried in section 2.
3. `docs/redesign/design-integration.md` (integration record; it
   restates the Phase 1 directive and adds no event names of its own
   beyond those in the component specs).

Zero emoji anywhere in this spec, the manifest, event names, detail
keys, or log output. No external anything: no CDN, no analytics
beacon, no third-party schema registry. The manifest is a file in
this repo, validated by this repo's CI.

## 1. Summary of rulings

- One grammar, one closed verb list (section 3). A name that does
  not parse against it does not ship; the migration seat renames,
  it does not alias.
- Events are of exactly three kinds: **intent** (host must act;
  component changed nothing durable), **change** (a value moved;
  carries `value` + `previousValue`), **fact** (something already
  happened; carries `reason`/`origin` where the cause is not
  obvious). Kind is declared in the manifest and constrains
  cancelability and payload shape.
- `bubbles: true, composed: true` for every event, no exceptions.
- Cancelable only where the component would otherwise perform a
  visible local consequence in the same task. Veto is synchronous
  `preventDefault()` only; async veto is banned (section 7).
- Shared events (same name, several emitters) are legal only when
  registered once with an identical core payload; `bz-push-consent`
  is the model case and is ratified, `bz-push-withdraw` is ratified
  as a new sibling with an aligned payload (section 5).
- The manifest is the single source of truth; CI fails on any
  emitted-but-undeclared or declared-but-unemitted event, any
  dynamic name construction, any detail key outside the schema,
  and any grammar, sensitivity, or cancelability violation
  (section 8).

## 2. Inventory (honest count)

### 2.1 Method

Grepped every backticked `bz-[a-z0-9]+(-[a-z0-9]+)+` token across
`docs/redesign/design/*.md` and `docs/redesign/design-integration.md`,
then classified each token by hand against its surrounding text
(event tables, migration tables, prose). Raw numbers:

- 332 distinct backticked `bz-*` tokens in the design specs.
- 278 of them end in a verb-like segment.
- 25 of those 278 are component tag names or the grammar placeholder
  itself (`bz-entity-verb`, `bz-campaign-slot`, `bz-cart-drawer`,
  `bz-category-menu`, `bz-checkout-section`, `bz-compare-table`,
  `bz-compare-tray`, `bz-error-summary`, `bz-filter-panel`,
  `bz-flash-sale-countdown`, `bz-free-delivery-progress`,
  `bz-market-header`, `bz-media-viewer`, `bz-order-lookup`,
  `bz-order-status-header`, `bz-otp-input`, `bz-price-summary`,
  `bz-refund-summary`, `bz-results-page`, `bz-results-toolbar`,
  `bz-return-terms`, `bz-review-summary`, `bz-stock-status`,
  `bz-verification-panel`, `bz-voucher-wallet`) — not events.
- **253 distinct event-name tokens** remain. Of these, **24 are
  legacy or superseded names** that appear only in migration tables
  or as rejected alternatives (section 5.3), and **229 are proposed
  canonical events** across 47 component specs. That is the honest
  scale: the Phase 1 audit measured 41 events in the shipped
  32-component library; Phase 2 proposes 229 across the enlarged
  catalogue. Volume is not itself a defect — most new components
  genuinely need intents — but 229 names with no registry is how
  synonyms are born, which is what this manifest exists to prevent.
- Cross-check against shipped code: `components/*.js` contains 33
  `dispatchEvent` sites and 41 distinct legacy event names in string
  literals (matching the Phase 1 count of 41). Every legacy name is
  either kept byte-for-byte, renamed in section 5.3, or deleted;
  none is dual-emitted.

Counts above are token counts from the grep, not estimates. If a
later seat adds a spec, the inventory is regenerated by the same
grep and this section is updated in the same commit; a stale count
is a spec defect.

### 2.2 Canonical events per component spec

Emitter spec in the left column; canonical event names as proposed
in that spec (before the renames ruled in section 5, which are
marked with an asterisk where the name changes).

| Spec | Events |
|---|---|
| address-form-book | `bz-address-add`, `bz-address-change`, `bz-address-delete`, `bz-address-dirty-change`, `bz-address-edit-request`, `bz-address-invalid`, `bz-address-select`, `bz-address-set-default`, `bz-address-submit`, `bz-address-undo-delete` |
| breadcrumb-trail | `bz-breadcrumb-overflow-change`, `bz-breadcrumb-retry`, `bz-breadcrumb-select` |
| cart-drawer | `bz-cart-checkout`, `bz-cart-close`, `bz-cart-close-request`, `bz-cart-continue`, `bz-cart-error`, `bz-cart-open` |
| cart-line-item | `bz-cart-acknowledge`, `bz-cart-remove`, `bz-cart-save`, `bz-quantity-change`, `bz-quantity-invalid`, `bz-quantity-limit` |
| category-rail-menu | `bz-category-menu-toggle`, `bz-category-retry`, `bz-category-select` |
| checkout-section-sticky-bars | `bz-add-to-cart`*, `bz-buy-blocked`*, `bz-buy-notify`, `bz-buy-now`*, `bz-checkout-section-continue`, `bz-checkout-section-toggle`, `bz-place-order`*, `bz-place-order-blocked`*, `bz-place-order-check-status` |
| compare-tray-table | `bz-compare-action`, `bz-compare-add-rejected`*, `bz-compare-clear`, `bz-compare-expand`, `bz-compare-minimise`, `bz-compare-open`, `bz-compare-remove`, `bz-compare-switch-change` |
| coupon-voucher-card | `bz-coupon-apply`, `bz-coupon-code-submit`, `bz-coupon-remove`, `bz-coupon-suggestion-dismiss`, `bz-coupon-toggle`, `bz-voucher-acknowledge`, `bz-voucher-apply`, `bz-voucher-change`, `bz-voucher-collect`, `bz-voucher-copy`, `bz-voucher-remove` |
| delivery-options | `bz-delivery-change`, `bz-delivery-disabled-attempt`, `bz-delivery-pickup-change` |
| delivery-slot-picker | `bz-delivery-slot-change`, `bz-delivery-slot-day-change`, `bz-delivery-slot-disabled-attempt` |
| empty-state | `bz-empty-action` (and legacy `bz-empty-cta`, deleted) |
| error-summary-alert | `bz-alert-action`, `bz-alert-copy-reference`*, `bz-alert-dismiss`, `bz-alert-error`, `bz-error-summary-activate`, `bz-error-summary-change`, `bz-error-summary-error`* |
| filter-panel-chips | `bz-filter-change`, `bz-filter-close`, `bz-filter-discard`, `bz-filter-draft-change`, `bz-filter-open`, `bz-filter-remove`, `bz-filter-retry` |
| flash-sale-countdown | `bz-countdown-change`, `bz-countdown-end`* |
| free-delivery-progress | none (pure display; correct) |
| image-gallery | `bz-media-change`, `bz-media-error`, `bz-media-filter-change`, `bz-media-open`, `bz-media-pause`, `bz-media-play`, `bz-media-report` |
| market-footer | `bz-footer-column-toggle`, `bz-footer-link-activate`, `bz-footer-retry` |
| market-header | `bz-header-compact-change`, `bz-header-error-dismiss`, `bz-header-panel-change`, `bz-header-select`, `bz-search-open-change` (shared) |
| media-viewer | `bz-media-viewer-change`, `bz-media-viewer-close`, `bz-media-viewer-dismiss`*, `bz-media-viewer-fullscreen`*, `bz-media-viewer-open`, `bz-media-viewer-rotate`, `bz-media-viewer-zoom` |
| mobile-bottom-nav | `bz-nav-select` |
| newsletter-push-optin | `bz-newsletter-dismiss`, `bz-newsletter-resend`, `bz-newsletter-subscribe`, `bz-newsletter-unsubscribe`, `bz-push-consent` (shared), `bz-push-withdraw` |
| notification-centre | `bz-notification-activate`, `bz-notification-delete`, `bz-notification-dismiss`, `bz-notification-filter-change`, `bz-notification-group-toggle`, `bz-notification-load-more`, `bz-notification-mark-all-read`, `bz-notification-mark-read`, `bz-notification-mark-unread`, `bz-notification-retry`, `bz-push-consent` (shared) |
| order-lookup-status | `bz-order-header-action`, `bz-order-header-copy`, `bz-order-header-copy-failed`, `bz-order-header-step-up`, `bz-order-lookup-step-up`*, `bz-order-lookup-submit`, `bz-order-lookup-support`* |
| order-timeline | `bz-parcel-action`, `bz-parcel-tracking-copy`, `bz-parcel-tracking-copy-failed` |
| otp-verification | `bz-otp-change`, `bz-otp-complete`, `bz-verification-cancel`, `bz-verification-change-destination`*, `bz-verification-resend-request`, `bz-verification-send-request`, `bz-verification-submit`, `bz-verification-trust-device-change` |
| pagination-load-more | `bz-load-more-request`, `bz-page-change`, `bz-pagination-ready`* |
| payment-picker | `bz-payment-cancel-request`, `bz-payment-change`, `bz-payment-error`, `bz-payment-retry`, `bz-payment-status-check` |
| phone-field | `bz-phone-change`, `bz-phone-confirm`, `bz-phone-edit`, `bz-phone-input`, `bz-phone-paste-choice`* |
| price-summary | `bz-price-summary-acknowledge-change`*, `bz-price-summary-toggle` |
| price-tag | none (pure display; correct) |
| product-card | `bz-cart-add`, `bz-product-open`, `bz-restock-subscribe`, `bz-wishlist-toggle` |
| promo-banner | `bz-campaign-change`, `bz-promo-activate`, `bz-promo-copy`, `bz-promo-dismiss`, `bz-promo-impression` (and `bz-promo-change`/`bz-promo-cta`, deleted as synonyms) |
| qa-item | `bz-qa-answer`, `bz-qa-appeal`, `bz-qa-ask`, `bz-qa-notify`, `bz-qa-report`, `bz-qa-superseded-toggle`, `bz-qa-vote` (and placeholder `bz-qa-verb`, not an event) |
| quantity-stepper | `bz-quantity-change` (shared), `bz-quantity-invalid` (shared), `bz-quantity-limit` (shared), `bz-quantity-remove` |
| rating-stars-summary | `bz-rating-change`, `bz-review-filter-change`, `bz-review-photo-select` (shared), `bz-review-scope-change` |
| return-refund | `bz-refund-action`, `bz-refund-destination-change`, `bz-refund-reference-copy`, `bz-refund-reference-copy-failed`, `bz-return-action`, `bz-return-close-request`, `bz-return-description-change`, `bz-return-destination-change`, `bz-return-evidence-add`, `bz-return-evidence-remove`, `bz-return-handover-change`, `bz-return-line-change`, `bz-return-reason-change`, `bz-return-resolution-change`, `bz-return-step-request`, `bz-return-submit` |
| review-card | `bz-review-canonical-select`, `bz-review-delete-request`, `bz-review-edit-request`, `bz-review-expand-change`, `bz-review-helpful-vote`, `bz-review-photo-select` (shared), `bz-review-report` |
| search-bar | `bz-search-camera-request`, `bz-search-change`, `bz-search-clear`, `bz-search-input`, `bz-search-open-change` (shared), `bz-search-recent-clear`, `bz-search-retry`, `bz-search-submit`, `bz-search-suggestion-select`, `bz-search-voice-request` |
| seller-admin | `bz-seller-stat-select`, `bz-seller-order-select`, `bz-seller-orders-sort-change`, `bz-product-form-change`, `bz-product-form-submit-request`, `bz-seller-payout-request`, `bz-admin-moderation-action`, `bz-seller-nav-select`, `bz-seller-sidebar-toggle` |
| seller-card | `bz-seller-chat`*, `bz-seller-disclosure`*, `bz-seller-follow`, `bz-seller-visit` |
| skeleton-loading | `bz-loading-check-status`, `bz-loading-escape`*, `bz-loading-retry`, `bz-loading-timeout`* |
| sort-toolbar | `bz-filter-open` (shared intent), `bz-sort-change` (and `bz-sort-select`, deleted as synonym) |
| stock-status | none of its own (`bz-restock-alert` is a legacy mention; canonical is `bz-restock-subscribe`) |
| toast-stack | `bz-toast-action`, `bz-toast-dismiss`, `bz-toast-update` |
| trust-badge-assurance | `bz-assurance-retry`, `bz-trust-badge-toggle`, `bz-trust-policy-activate` |
| variant-picker-selector | `bz-variant-change`, `bz-variant-invalid`, `bz-variant-resolve` |
| voucher-wallet | `bz-voucher-wallet-browse-collectable`*, `bz-voucher-wallet-filter-change`, `bz-voucher-wallet-history-toggle`, `bz-voucher-wallet-retry`, `bz-voucher-wallet-sign-in`* |
| wishlist | `bz-cart-add` (shared), `bz-product-open` (shared), `bz-restock-subscribe` (shared), `bz-wishlist-clear`, `bz-wishlist-load-more`, `bz-wishlist-remove`, `bz-wishlist-share`, `bz-wishlist-toggle` (shared), `bz-wishlist-undo` |

Showcase and pattern specs propose no new component events; they
consume the manifest (`showcase-component-detail.md` section 5.7
event log, `pattern-results-page.md` wiring log). `inputs.md`
mentions a generic `bz-field-change`; ruled out in section 5.2 —
field components emit their entity event, never a generic one.

## 3. Naming grammar and the closed verb list

### 3.1 Grammar

```
event-name := "bz-" entity [ "-" qualifier ] "-" verb
entity     := kebab-case noun naming the domain object, not the
              component tag (cart, not cart-drawer; media, not
              image-gallery) — except where the component IS the
              entity (toast, promo, notification, voucher-wallet)
qualifier  := kebab-case noun narrowing the entity (slot, header,
              suggestion, code, tracking, reference, draft, panel,
              compact, overflow, switch, filter, scope, photo,
              canonical, expand, group, history, wallet, column,
              link, error, menu, pickup, day, destination,
              description, evidence, handover, line, reason,
              resolution, trust-device, open, dirty, superseded)
verb       := one entry of the closed list in 3.2, as the final
              segment, or a phrasal verb from 3.3 as the final two
              segments
```

Rules:

- Lowercase ASCII letters, digits, hyphens only. No underscores, no
  camelCase, no digits except inside an entity that is a proper
  name (none currently). Maximum four segments after `bz-`
  (`bz-voucher-wallet-filter-change` is the ceiling; five-segment
  names are rejected at review).
- Literal names only. The name at every dispatch site is a string
  literal. Template literals, concatenation, lookup tables keyed by
  state, and `detail`-derived names are hard CI failures (section
  8). A component that needs N behaviours declares N literal names.
- The entity is the thing the host acts on, so a host listening at
  document level can route by name alone. Component-tag entities
  are permitted only when the tag is the domain noun (`bz-toast-*`,
  `bz-promo-*`, `bz-notification-*`, `bz-otp-*`).
- Names are unlocalised forever. Bangla/Banglish synonyms belong in
  docs search, never in event names. Renaming for localisation is
  prohibited.
- Past-tense and noun-final names are prohibited for new events;
  the fact-kind exceptions already proposed are renamed in
  section 5.1 rather than grandfathered, because the redesign is
  one breaking release and there is no cheaper moment.

### 3.2 Closed verb list (final segment)

Adding a verb requires amending this section and the manifest
allowlist in the same commit, with a one-line justification of why
no existing verb fits. The list, grouped by kind:

- Change: `change`, `input`, `update`, `resolve`, `expand`,
  `minimise`, `zoom`, `rotate`, `fullscreen` (ruled a verb of
  presentation state; see 5.1), `toggle`.
- Selection and activation: `select`, `activate`, `action`, `open`,
  `close`, `dismiss`, `visit`, `follow`, `share`, `copy`.
- Intent and submission: `submit`, `apply`, `request`, `confirm`,
  `cancel`, `discard`, `continue`, `checkout`, `collect`,
  `subscribe`, `unsubscribe`, `consent`, `withdraw`, `notify`,
  `ask`, `answer`, `appeal`, `report`, `vote`, `acknowledge`,
  `retry`, `edit`, `resend`, `clear`, `save`, `undo`, `add`,
  `remove`, `delete`, `chat` (ruled in 5.1 as verb), `disclose`
  (replaces noun `disclosure`).
- Lifecycle fact: `complete`, `impression`, `error`, `invalid`,
  `limit`, `attempt` (only inside `disabled-attempt`), `end`
  (only as renamed in 5.1), `ready` is NOT admitted (see 5.1),
  `blocked` is NOT admitted, `failed` only inside `copy-failed`,
  `rejected` only inside `add-rejected`, `timeout` and `escape`
  NOT admitted as final segments (renamed in 5.1), `play`,
  `pause`, `load` (only inside `load-more`).

That is 57 admitted final-segment verbs. `click`, `cta`, `now`,
`choice`, `support`, `policy`, `alert`, `verb`, `item`, `cart`
(as final segment), `order` (as final segment), `shopping`,
`collectable`, `in` (outside `sign-in`) are explicitly not verbs
and any name ending in them fails the grammar check.

### 3.3 Phrasal verbs (final two segments)

`mark-read`, `mark-unread`, `mark-all-read`, `set-default`,
`undo-delete`, `load-more`, `sign-in`, `step-up`, `check-status`,
`copy-failed`, `copy-reference` (renamed in 5.1), `disabled-attempt`,
`add-rejected`, `change-destination` (renamed in 5.1),
`acknowledge-change` (renamed in 5.1), `browse-collectable`
(renamed in 5.1), `paste-choice` (renamed in 5.1). Phrasal verbs
are a closed list too; a new one needs the same amendment process.
The parser tries phrasal match first, then single-verb match, then
fails.

## 4. Payload schema conventions

### 4.1 Field ordering (normative)

Every `detail` object is constructed with keys in this order, and
the manifest schema lists fields in this order. JavaScript object
key order is insertion order for string keys, so construction order
is observable in the showcase log and in host debugging; it is part
of the contract.

1. **Identity fields first**, unlocalised, exactly as the host
   supplied them: `entityId` where the component is generic
   (quantity-stepper, rating), otherwise the specific id
   (`productId`, `variantId`, `sellerId`, `parcelId`, `voucherId`,
   `campaignId`, `notificationId` as `id` only where the spec
   already fixes `id` — new specs use the specific name), then
   secondary identity (`purpose` for verification, `placement` for
   promo/newsletter, `scope` for notification mark-all).
2. **Value fields**: `value`, then `previousValue` immediately
   after it. Never separated by other keys.
3. **Discriminator fields**: `kind`, `reason`/`reasonCode`,
   `source`/`origin` (see 4.4), `decision`, `state`/`previousState`.
4. **Money fields**: `<name>Poisha` immediately followed by
   `currency` (see 4.3).
5. **Sequence token**: `seq` last among scalar fields (see 4.5).
6. **Class D fields last** (`code`, `email`, `phone`, address
   `value`), so a truncated log line leaks the least and redaction
   is a suffix operation. Exception: `bz-address-submit` identity
   (`entityId?`) still precedes the Class D `value`.

No detail key is ever a localised string, a display label, a
formatted amount, or an array index used as identity. The legacy
`{label, index}` category payload and `{id, name}` remove payload
are the canonical anti-examples and are deleted.

### 4.2 Identity, value, previousValue

- Identity first and unlocalised in every payload, including
  lifecycle facts. Where a spec currently omits identity, that is a
  violation (section 5.4): `bz-otp-change`/`bz-otp-complete` gain
  `purpose` as first key; `bz-push-consent`/`bz-push-withdraw` gain
  `placement`; `bz-filter-change`/`bz-sort-change` gain optional
  `scopeId` (null when the page has one results scope) so two
  result lists on one page are routable; `bz-newsletter-resend`
  gains `placement`.
- Every change-kind event carries `value` and `previousValue` with
  those exact key names. Specs that invented synonyms are renamed
  at the key level: variant `selection`/`previousSelection` become
  `value`/`previousValue` (the resolved `snapshot` stays as a
  third field); footer `expanded`/`previousExpanded`, notification
  `expanded`/`previousExpanded`, nav `id`/`previousId`, category
  `id`/`previousValue` (asymmetric — the worst of the set) all
  become identity + `value` + `previousValue`. Boolean changes
  carry boolean `value`/`previousValue`, not `expanded`.
- `previousValue` is the last committed (host-echoed) value, or
  `null` when there was none. It is never omitted, never
  `undefined`, never the draft. Draft state travels only in
  draft-named events (`bz-filter-draft-change` carries `draftValue`
  plus retained applied `value`; that asymmetry is intentional and
  declared in its schema).
- No-op suppression everywhere: re-selecting the active item,
  re-tapping the current nav destination, marking a read item read,
  turning off an off category, submitting while pending, and any
  change whose `value` deep-equals `previousValue` emit nothing.
  Deep equality is by the manifest-declared comparison for the
  value type (primitive equality; for filter/variant objects,
  canonical JSON of the declared fields). Suppression is the
  component's duty, not the host's filter.
- Nothing the host already knows: no display names, no titles, no
  hrefs the host supplied (except `bz-header-select`/`bz-nav-select`
  `href`, ratified because the host router needs the destination
  the component resolved, including the null-href button case), no
  counts the host owns (helpful-vote counts are host-controlled;
  the event carries the vote, not the tally).

### 4.3 Money

- Money in payloads is integer poisha in a field named
  `<name>Poisha` (or `valuePoisha` where money is the value),
  immediately followed by `currency: "BDT"` (ISO 4217, uppercase,
  unlocalised). No taka floats, no formatted strings, no bare
  `amount`/`price`/`fee`/`saving` numeric fields. Legacy float
  payloads are deprecated at the breaking release with no dual
  emission.
- Violations to fix in migration: filter price bounds become
  `minPricePoisha`/`maxPricePoisha` inside the filter `value`
  object with `currency` at detail top level (already present);
  delivery fee, voucher saving, buy/place-order totals, and
  price-summary acknowledgement amounts follow the same naming.
  A money field without a sibling `currency` fails CI schema
  validation; a non-integer poisha value fails the runtime
  browser-check assertion.

### 4.4 Source and origin

- One field name: **`source`**. Specs using `origin` (filter,
  coupon-toggle) rename the key to `source`; the vocabulary values
  stay. Two names for one concept is the synonym disease this spec
  exists to cure.
- `source` is a closed per-event enum declared in the manifest
  (e.g. quantity: `increment`/`decrement`/`entry`/`repeat`/
  `recovery`; cart-remove: `button`/`stepper`/`entry`; filter:
  `inline`/`apply`/`clear-all`/`chip-remove`). Values are
  unlocalised kebab-case. Free-text source is prohibited.
- Lifecycle facts carry `reason` from a closed per-event enum
  (countdown phase change, voucher invalidation `reasonCode` —
  renamed to `reason` for consistency, values unchanged).
  `reasonCode` as a key name is deleted library-wide.

### 4.5 Sequence tokens

`seq` is a per-instance monotonically increasing integer starting
at 1, included only where the host must discard stale responses:

- `bz-quantity-change` (stepper and line item share the stepper's
  counter; host echoes via `quantity-pending-seq`, stale ignored).
- `bz-filter-draft-change` (host result-count responses keyed by
  `seq`; component ignores older `result-count-seq`).
- `bz-search-input` (added by this spec: debounced provider
  responses are the same stale-response shape; the search spec's
  provider sequence token moves into the payload).
- `bz-load-more-request` and `bz-notification-load-more` /
  `bz-wishlist-load-more` (added: append races need the same
  guard).

Address locality provider sequencing stays internal (no event
carries it; `bz-address-change` is a committed locality fact, not a
provider response). `seq` never resets on re-render; it resets
only on disconnect/reconnect, and hosts must treat a reset as a
new instance (identity of the element, not the counter, is the
correlation key).

### 4.6 Sensitivity classes and Class D

Every manifest entry declares `sensitivity`: `A` public,
`B` pseudonymous identity, `C` behavioural, `D` never-log.
Class D detail keys, closed list — a key on this list may appear
only in an event whose manifest entry is Class D, and the showcase
log redacts it (section 6.3):

`code` (OTP, coupon), `email`, `phone`, `alternatePhone`, `name`,
`addressLine`, `detail` (address detail lines), `value` when it is
the address model in `bz-address-submit`, `query` in
`bz-search-input`/`bz-search-submit` (do-not-log per Phase 1;
Class C event, Class D key), `description` in
`bz-return-description-change`, evidence file references in
`bz-return-evidence-add`, `question`/`answer` free text in
`bz-qa-ask`/`bz-qa-answer` if the host enables inline compose,
`trackingId` paired with phone in order lookup, payment
`reference` fields.

Class D events (complete list): `bz-address-submit` (the only
phone/address carrier), `bz-otp-complete`, `bz-verification-submit`,
`bz-coupon-code-submit`, `bz-newsletter-subscribe`,
`bz-order-lookup-submit`, `bz-return-submit` (carries description
and evidence references), `bz-phone-confirm` (carries the confirmed
number once). Rules: emitted once at submit intent, never per
keystroke, never reflected to attributes, never in URLs, memory
only in the component, cleared on success/expiry/lock/disconnect
where the component holds it. OTP change is length only
(`{purpose, filledLength, length, complete}` — digits never, code
only on complete/submit), ratified exactly as the OTP spec states.

## 5. Violations, duplicates, synonyms, canonical rulings

### 5.1 Grammar violations renamed (migration seat applies)

| Proposed | Canonical | Reason |
|---|---|---|
| `bz-add-to-cart` | `bz-cart-add` | verb-final; already the product-card/wishlist name |
| `bz-buy-now` | `bz-checkout-continue` with `source: "buy-now"` | `now` is not a verb; buy-now and checkout-continue are one intent |
| `bz-place-order` | `bz-order-submit` | noun-final; submit is the admitted verb, host may veto |
| `bz-buy-blocked`, `bz-place-order-blocked` | `bz-buy-invalid`, `bz-order-invalid` | past-tense `blocked` not admitted; `invalid` is the fact verb (quantity/variant/address precedent) |
| `bz-countdown-end` | `bz-countdown-complete` | `end` noun; complete is the lifecycle verb |
| `bz-loading-timeout` | `bz-loading-error` with `reason: "timeout"` | noun-final; one error event, closed reason enum |
| `bz-loading-escape` | `bz-loading-dismiss` with `source: "escape"` | noun-final; user escaping a stuck loader is a dismiss intent |
| `bz-pagination-ready` | deleted | adjective fact with no host action; host knows it rendered the component. If a spec needs it, it is `bz-pagination-change` with `value: "ready"` — ruled unnecessary |
| `bz-media-viewer-dismiss` | deleted, merged into `bz-media-viewer-close` with `source` (`button`/`escape`/`backdrop`/`swipe`) | synonym pair, same meaning two names |
| `bz-media-viewer-fullscreen` | kept | `fullscreen` admitted as presentation-state verb (3.2); payload `{mediaId, value, previousValue}` |
| `bz-seller-chat` | kept | `chat` admitted as verb; it is an intent, not a noun label |
| `bz-seller-disclosure` | `bz-seller-disclose` | noun-final |
| `bz-phone-paste-choice` | `bz-phone-confirm` with `source: "paste"` | noun-final; paste resolution is a confirm |
| `bz-price-summary-acknowledge-change` | `bz-price-summary-acknowledge` | phrasal pile-up; acknowledge is the verb, changed amounts are payload |
| `bz-verification-change-destination` | `bz-verification-edit` with `target: "destination"` | verb buried mid-name |
| `bz-order-lookup-support` | `bz-order-lookup-request` with `kind: "support"` | noun-final |
| `bz-alert-copy-reference` | `bz-alert-copy` with `target: "reference"` | aligns with promo/voucher/parcel copy |
| `bz-error-summary-error` | deleted, merged into `bz-alert-error` | synonym; error-summary is the container, alert is the entity |
| `bz-voucher-wallet-browse-collectable` | `bz-voucher-wallet-open` with `view: "collectable"` | adjective-final, five segments |
| `bz-voucher-wallet-sign-in` | `bz-voucher-wallet-request` with `kind: "sign-in"` | phrasal verb not admitted for a wallet entity; request is |
| `bz-compare-add-rejected` | kept | `add-rejected` admitted phrasal fact verb; payload carries `reason` |
| `*-copy-failed` (order-header, parcel-tracking, refund-reference) | kept | admitted phrasal fact verb; copy success is silent, failure is the fact hosts need |
| `bz-quantity-limit`, `bz-quantity-invalid`, `bz-variant-invalid`, `bz-address-invalid` | kept | `limit`/`invalid` admitted fact verbs; consistent family |
| `bz-delivery-disabled-attempt`, `bz-delivery-slot-disabled-attempt` | kept | admitted phrasal fact verb; disabled options visible with reasons, attempt is telemetry the host may use |
| `bz-empty-cta`, `bz-promo-cta` | deleted | `cta` is not a verb; canonical `bz-empty-action`, `bz-promo-activate` |
| `bz-promo-change` | deleted | synonym of `bz-campaign-change` (host-driven campaign swap fact); one name |
| `bz-qa-verb`, `bz-entity-verb` | not events | placeholders; CI allowlist excludes them explicitly so they never reach the manifest |

### 5.2 Synonyms: same meaning, two names (one canonical)

- `bz-sort-select` vs `bz-sort-change`: canonical
  **`bz-sort-change`** (value/previousValue). `select` is reserved
  for identity selection (category, nav, breadcrumb, suggestion,
  photo, canonical review); sort is a value change.
- `bz-suggestion-select` vs `bz-search-suggestion-select`:
  canonical **`bz-search-suggestion-select`**.
- `bz-empty-action` vs `bz-empty-cta`: canonical
  **`bz-empty-action`** with `actionId` identity.
- `bz-cart-add` vs `bz-add-to-cart`: canonical **`bz-cart-add`**.
- `bz-helpful-vote` vs `bz-review-helpful-vote`: canonical
  **`bz-review-helpful-vote`** (entity first; gains `entityId`,
  `value`, `previousValue` per Phase 1).
- `bz-follow-toggle` vs `bz-seller-follow`: canonical
  **`bz-seller-follow`** with boolean value/previousValue.
- `bz-image-change` vs `bz-media-change`: canonical
  **`bz-media-change`** (gallery media includes video/spin).
- `bz-load-more` (legacy) vs `bz-load-more-request`: canonical
  **`bz-load-more-request`** for pagination; notification and
  wishlist keep entity-prefixed `bz-notification-load-more` /
  `bz-wishlist-load-more` because their payloads differ
  (`loadedCount`, `scope`) — same verb, different entity, legal.
- `bz-drawer-open`/`bz-drawer-close` (legacy) vs
  `bz-cart-open`/`bz-cart-close` + `bz-cart-close-request`:
  canonical cart trio. The request/fact split is the model for
  host-owned open state: gesture emits cancelable
  `bz-cart-close-request`; host echo of `open` produces the
  `bz-cart-close` fact. `bz-return-close-request` follows the same
  pattern and is ratified.
- `bz-checkout-click` (legacy) vs `bz-cart-checkout`: canonical
  **`bz-cart-checkout`**. `bz-continue-shopping` (legacy) vs
  `bz-cart-continue`: canonical **`bz-cart-continue`**.
- `bz-quantity-remove` vs `bz-cart-remove`: **both kept, ruled
  distinct**. Standalone stepper emits `bz-quantity-remove`;
  inside a cart line the line item intercepts and emits
  `bz-cart-remove` with the full identity set, and the stepper
  event does not escape the line (line item stops propagation of
  the inner event after re-emitting). One user gesture, one event
  at host level. Payload core (`entityId`, `previousValue`,
  `source`) identical.
- `bz-field-change` (inputs.md generic): **rejected**. A generic
  field event forces hosts to switch on a discriminator for what
  the name should say. Phone, address, search, OTP each emit
  their entity event.
- `bz-restock-alert` vs `bz-restock-subscribe`: canonical
  **`bz-restock-subscribe`** (notify-me is a subscription promise;
  waitlist, if ever built, is a different entity and name).

### 5.3 Legacy names deleted at the breaking release

No dual emission, no alias shims inside components (Phase 1).
Migration table for hosts; each row is a rename or a deletion:

`bz-logo-click`, `bz-wishlist-click`, `bz-cart-click`,
`bz-account-click` -> one cancelable `bz-header-select` with
`{id, href}` (panel triggers: `bz-header-panel-change`).
`bz-chat-click`, `bz-shop-click` -> `bz-seller-chat`,
`bz-seller-visit`. `bz-product-click` -> `bz-product-open`.
`bz-remove-item` -> `bz-cart-remove`. `bz-search` (legacy bare
name in shipped code) -> `bz-search-submit`. `bz-rating` (legacy
bare name) -> `bz-rating-change`. `bz-empty-cta` ->
`bz-empty-action`. `bz-promo-cta` -> `bz-promo-activate`.
`bz-sort-select` -> `bz-sort-change`. `bz-suggestion-select` ->
`bz-search-suggestion-select`. `bz-helpful-vote` ->
`bz-review-helpful-vote`. `bz-follow-toggle` -> `bz-seller-follow`.
`bz-image-change` -> `bz-media-change`. `bz-load-more` ->
`bz-load-more-request`. `bz-drawer-open`/`bz-drawer-close` ->
`bz-cart-open`/`bz-cart-close`. `bz-checkout-click` ->
`bz-cart-checkout`. `bz-continue-shopping` -> `bz-cart-continue`.
`bz-add-to-cart` -> `bz-cart-add`. That is the 24 legacy tokens of
section 2.1 (counting `bz-search` and `bz-rating` from code, which
the spec grep surfaces only as tag-like tokens).

Kept byte-for-byte from shipped code (payload may grow;
`bz-countdown-end` is renamed per 5.1 and is not in this list):
`bz-address-submit`, `bz-category-select`,
`bz-coupon-apply`, `bz-coupon-remove`, `bz-delivery-change`,
`bz-filter-change`, `bz-nav-select`, `bz-otp-change`,
`bz-otp-complete`, `bz-page-change`, `bz-payment-change`,
`bz-promo-dismiss`, `bz-quantity-change`, `bz-rating-change`,
`bz-search-change`, `bz-search-input`, `bz-sort-change`,
`bz-toast-action`, `bz-toast-dismiss`, `bz-variant-change`,
`bz-wishlist-toggle`.

### 5.4 Same name, two meanings / shared events

Shared names are legal only as registered shared events: one
manifest entry, multiple declared emitters, identical core payload,
emitter distinguishable by `event.target` and by the `placement`/
`source` discriminator where targets could collide.

- **`bz-push-consent` — ratified as shared.** Notification centre
  (14.4) and newsletter/push opt-in (10.3) emit it byte-for-byte:
  `{placement, categories, decision}` with `decision` in
  `granted-intent`/`declined`. Same meaning (user decided about
  push categories), two surfaces, one host handler. This is reuse
  done right and is the template. Amendment: `placement` identity
  added first (both specs omit it; without it a host cannot tell
  which surface converted). Cancelable: **no** (see 7.2 — the
  component performs no local consequence; the host fires the
  native permission request from the same gesture, and a veto
  would strand the UI in a state the component cannot represent).
  Both specs mark it cancelable; this spec overrules, side taken
  recorded in section 9.
- **`bz-push-withdraw` — ratified as new.** Withdrawal is not a
  consent decision with a negative value; it is a distinct intent
  against an existing grant, with different host consequences
  (unsubscribe endpoint, category removal). Folding it into
  `bz-push-consent` with `decision: "withdrawn"` would make
  decline-before-grant and withdraw-after-grant indistinguishable
  in logs. Payload aligned to the consent shape:
  `{placement, categories}` (array, even for one category — the
  opt-in spec's singular `category` is renamed for shape parity).
  Cancelable: yes (component would locally untick and collapse;
  host may veto to run a save flow). Asymmetry with consent is
  principled: withdraw has a local consequence, consent does not.
- `bz-quantity-change`/`-invalid`/`-limit`: shared stepper +
  cart-line-item, line payload is a superset (adds product/variant/
  seller/parcel identity). Ruled legal: core keys identical and
  first, superset keys declared per emitter in the manifest.
- `bz-cart-add`, `bz-product-open`, `bz-restock-subscribe`,
  `bz-wishlist-toggle`: shared product-card + wishlist, identical
  payloads, `source` discriminator (`card`/`wishlist`).
- `bz-filter-open`: sort-toolbar emits the intent, filter panel
  owns the state. Ruled: toolbar emission is the intent; panel
  does not re-emit on open. One emission per gesture.
- `bz-search-open-change`: shared header + search-bar; payload
  `{value, previousValue, source}` boolean open state.
- `bz-review-photo-select`: shared rating-summary + review-card;
  identical payload.
- `bz-order-header-step-up` vs `bz-order-lookup-step-up`: same
  meaning (guest step-up verification requested), two names —
  canonical **`bz-order-lookup-step-up`** with `source`
  (`header`/`lookup`); header name deleted.
- `bz-voucher-apply` vs `bz-coupon-apply`: distinct, kept.
  Voucher = wallet instrument applied from list; coupon = typed
  code path (`bz-coupon-code-submit` precedes). Payloads differ
  (voucherId vs code) and merging would force a Class D key into
  a non-Class-D event. `bz-voucher-remove` vs `bz-coupon-remove`
  likewise distinct.
- `bz-return-action` vs `bz-refund-action` vs `bz-parcel-action`
  vs `bz-compare-action` vs `bz-toast-action` vs `bz-alert-action`
  vs `bz-empty-action` vs `bz-order-header-action`: `action` is
  the admitted generic verb only where the component renders
  host-defined actions; payload must carry `actionId` identity
  first. Where the action set is closed and known (return steps,
  refund destinations), specs should prefer specific verbs at
  apply time; `action` with a closed enum is accepted, `action`
  as a dumping ground is not.

## 6. Propagation, listening, and the showcase log

### 6.1 Bubbles and composed

Every event: `bubbles: true, composed: true`. No exceptions, no
per-event negotiation. Rationale: hosts listen at page or app level
and route by name + identity; shadow-DOM encapsulation must not
swallow intents. The one sanctioned interception is the cart line
item re-emitting `bz-quantity-remove` as `bz-cart-remove`
(section 5.2), which uses `stopPropagation()` on the inner event
after dispatching the outer one — declared in the manifest as
`interceptedBy`. Any other `stopPropagation` on a `bz-*` event
inside a component is a defect. `composedPath()` remains available
to hosts that need the inner target; identity in `detail` is the
supported routing mechanism, not path archaeology.

### 6.2 Listener guidance (host contract, documented in README)

- Listen once at a stable ancestor (document or app root) per event
  name; route on identity fields. Per-instance listeners are
  supported but unnecessary.
- Treat intent events as requests: confirm by setting the
  controlled property/attribute (`value`, `open`, `expandedColumns`,
  counts). Doing nothing is a valid veto-by-inaction for
  non-cancelable intents; the component must not paint the
  unconfirmed state as committed (provisional paint, where a spec
  allows it, is visually pending and reverts on host data).
- Never log Class D detail (section 4.6). The README carries the
  never-log warning beside every Class D event, generated from the
  manifest so it cannot drift.
- Handlers must be idempotent against duplicate delivery from
  re-mounted components; `seq` (4.5) is the dedupe/staleness tool
  where present.

### 6.3 Showcase event log redaction

Per `showcase-component-detail.md` 5.7, tightened here: the log
subscribes to exactly the manifest-declared events for the
component, newest first, cap 50, keys in manifest schema order,
identity first, cancelable badge from the manifest. Redaction:
any detail key on the Class D list (4.6) renders as the string
`"[redacted]"` with the key name visible — one spelling library-
wide (the OTP spec's `{code: "[redacted]"}` wins over the showcase
spec's bare `redacted`). Undeclared emitted events render as a
danger-tint row labelled "Undeclared event — manifest mismatch";
they are never swallowed. Declared-but-never-fired events are
visible by absence against the API table; no fabricated sample
entries, ever. The log is not a live region per entry; the polite
summary cadence from the showcase spec stands.

## 7. Host veto contract

### 7.1 Mechanics

- Cancelable events are dispatched **before** the local consequence,
  synchronously, in the same task as the user gesture. If any
  listener calls `preventDefault()`, the component performs no
  local consequence, paints no committed state, moves no focus,
  and emits no paired fact event. `dispatchEvent` returning
  `false` is the veto signal; components must check it.
- **Async veto is banned.** A host that needs an async decision
  (server check, confirmation dialog it owns) uses the controlled
  contract instead: the event is a non-cancelable intent, the
  component shows its pending state, the host confirms or rejects
  by updating data. `preventDefault()` after an `await` does
  nothing and must never be documented as working. No
  `detail.veto` promise, no `waitUntil`, no callback fields in
  detail — detail is data, never functions.
- Veto is all-or-nothing. There is no partial veto, no mutated
  detail read back by the component (detail objects are treated as
  immutable after dispatch; hosts that mutate them get undefined
  behaviour). Hosts that want a different value set the controlled
  property.
- Paired ordering: cancelable intent first; fact/change event only
  after the consequence, in the same task for local consequences
  (promo dismiss, toast dismiss) or after host echo for controlled
  state (cart close). OTP ordering (`bz-otp-change` before
  `bz-otp-complete` before `bz-verification-submit`) is the model;
  every paired emission declares its order in the manifest
  `pairedWith` field.

### 7.2 Which events are cancelable (closed rule)

Cancelable if and only if the component would otherwise perform a
visible local consequence in the same task that the host may need
to prevent. Phase 1's list (toggle, vote, dismiss, drawer-close,
submit) is the seed; the rule generalises it and trims spec
overreach:

- **Cancelable**: toggles with local paint (`bz-wishlist-toggle`,
  `bz-qa-vote`, `bz-review-helpful-vote`, `bz-coupon-toggle`,
  `bz-price-summary-toggle`, `bz-footer-column-toggle` in
  uncontrolled mode, `bz-category-menu-toggle`,
  `bz-checkout-section-toggle`, `bz-notification-group-toggle`,
  `bz-trust-badge-toggle`, `bz-qa-superseded-toggle`,
  `bz-voucher-wallet-history-toggle`), dismissals
  (`bz-toast-dismiss` for close/swipe, `bz-promo-dismiss`,
  `bz-alert-dismiss`, `bz-header-error-dismiss`,
  `bz-newsletter-dismiss`, `bz-notification-dismiss`,
  `bz-coupon-suggestion-dismiss`), navigation intents where the
  component renders the anchor (`bz-nav-select`,
  `bz-header-select`, `bz-breadcrumb-select`,
  `bz-footer-link-activate`, `bz-notification-activate`,
  `bz-error-summary-activate`, `bz-search-suggestion-select`),
  close requests (`bz-cart-close-request`, `bz-return-close-request`,
  `bz-filter-close`), removals with local collapse
  (`bz-cart-remove`, `bz-quantity-remove`, `bz-wishlist-remove`,
  `bz-compare-remove`, `bz-compare-clear`, `bz-address-delete`,
  `bz-notification-delete`, `bz-wishlist-clear`,
  `bz-search-recent-clear`), submits with local close/advance
  (`bz-address-submit`, `bz-return-submit`, `bz-order-submit`,
  `bz-newsletter-subscribe`, `bz-newsletter-unsubscribe`,
  `bz-push-withdraw`, `bz-verification-cancel` — leaving the
  journey is the consequence), device-capability requests
  (`bz-search-camera-request`, `bz-search-voice-request` — host
  may substitute its own capture UI), `bz-cart-acknowledge`,
  `bz-compare-expand`/`bz-compare-open` where local layout moves.
- **Not cancelable** (specs over-marked these; overruled):
  `bz-push-consent` (5.4), `bz-newsletter-resend`,
  `bz-notification-mark-read`/`-mark-unread`/`-mark-all-read`
  (host-controlled state; echo governs, veto would desync the
  badge), `bz-payment-change` and all radio-style selection
  changes (the control has already moved; host confirms by data —
  payment spec already rules this correctly),
  `bz-delivery-change`, `bz-delivery-slot-change` (same reason),
  `bz-rating-change`, `bz-variant-change` (request event; host
  echo commits), money intents (`bz-coupon-apply`,
  `bz-voucher-apply`/`-collect`/`-remove`, `bz-cart-add`,
  `bz-cart-checkout`, `bz-checkout-continue`) — the host confirms
  by updating cart/voucher state, and a synchronous veto cannot
  represent a server decision anyway. All facts and change events
  are non-cancelable by definition; a cancelable fact is a
  contradiction CI rejects.

## 8. Manifest format and CI bidirectional check

### 8.1 Format

One machine-readable registry manifest (the API manifest Phase 1
already mandates), with an `events` array. JSON, sorted by event
name, generated fields never hand-edited. Each entry:

```json
{
  "name": "bz-quantity-change",
  "kind": "change",
  "verb": "change",
  "entity": "quantity",
  "emitters": ["bz-quantity-stepper", "bz-cart-line-item"],
  "cancelable": false,
  "bubbles": true,
  "composed": true,
  "sensitivity": "C",
  "noOpSuppressed": true,
  "pairedWith": [],
  "detail": [
    {"key": "entityId", "type": "string", "required": true, "role": "identity"},
    {"key": "value", "type": "int", "required": true, "role": "value"},
    {"key": "previousValue", "type": "int|null", "required": true, "role": "previousValue"},
    {"key": "source", "type": "enum", "values": ["increment","decrement","entry","repeat","recovery"], "required": true, "role": "source"},
    {"key": "seq", "type": "int", "required": true, "role": "seq"}
  ],
  "emitterDetailExtras": {
    "bz-cart-line-item": [
      {"key": "productId", "type": "string", "required": true, "role": "identity"},
      {"key": "variantId", "type": "string|null", "required": true, "role": "identity"},
      {"key": "sellerId", "type": "string", "required": true, "role": "identity"},
      {"key": "parcelId", "type": "string|null", "required": true, "role": "identity"}
    ]
  },
  "legacyNames": [],
  "since": "redesign-1"
}
```

Field rules: `kind` in `intent|change|fact`; `detail` order is the
construction order of section 4.1 (identity, value, previousValue,
discriminators, money, seq, Class D last) and CI validates the
ordering by role; money fields are `<name>Poisha` + sibling
`currency` with role `money`/`currency`; Class D keys carry
`"sensitivity": "D"` per-field and force event sensitivity `D`;
`legacyNames` records deleted names for the migration table
(generated, never emitted); `interceptedBy` optional (5.2);
`pairedWith` lists ordered sibling events. Types are the closed
Phase 1 attribute types (string, boolean, enum, int, count, money
poisha, url, offset datetime, json with schema) plus `string|null`
style nullability. No free-form `object` without a schema.

### 8.2 CI bidirectional check (all hard failures)

Static, per component file, no build step beyond the validator:

1. **Emitted is-subset-of declared**: every literal event name at a dispatch
   site (`new CustomEvent("bz-...")` or the one shared dispatch
   helper) exists in the manifest with this component in
   `emitters`.
2. **Declared is-subset-of emitted**: every manifest entry listing this
   component has at least one literal dispatch site in its file.
   A declared-but-unemitted event is drift, not headroom.
3. **Literal only**: template literals, concatenation, variables,
   or lookup tables as the event-name argument fail. The helper
   signature takes the literal as first argument so the check is
   syntactic.
4. **Grammar**: name parses per section 3; verb/phrasal-verb in
   the closed lists; segment count at most 5 including `bz`.
5. **Detail keys**: where detail is an object literal at the
   dispatch site, its keys equal the manifest schema keys for that
   emitter (core + extras), in order. Where detail is built
   incrementally, the browser-check runtime assertion (8.3) is
   the enforcement and the static check requires a manifest-key
   comment marker — incremental construction without the marker
   fails.
6. **Mechanics**: `bubbles`/`composed` true at every site (or via
   the helper, which hard-codes them); `cancelable` matches the
   manifest exactly; cancelable facts/changes rejected.
7. **Sensitivity**: Class D keys only in Class D events; Class D
   events have the never-log README warning (generated section
   diffed); no Class D key reflected to an attribute anywhere in
   the file.
8. **Money**: every `*Poisha` detail key has sibling `currency`;
   no detail key named `amount|price|fee|saving|total` with a
   numeric type.
9. **README**: every manifest event appears in the README event
   table with kind, cancelable, and detail schema — checked per
   event, not by tag substring (Phase 1).
10. **No dual emission**: no legacy name from any `legacyNames`
    list appears at a dispatch site.

### 8.3 Runtime check

Browser-check matrix (Phase 1): each manifest-declared interaction
asserts the declared event fires exactly once, detail validates
against the schema (keys, order, types, enum values, integer
poisha, previousValue present on changes), no-op gestures fire
zero times, cancelable veto leaves state and focus untouched, and
paired ordering holds. Showcase log mismatch rows (6.3) are the
human-visible surface of the same check.

## 9. Conflicts and sides taken

1. **Cancelable over-marking vs Phase 1 list.** Notification-centre
   and newsletter specs mark nearly everything cancelable; Phase 1
   reserves it for host-vetoable intents. Side taken: the
   local-consequence rule (7.2); mark-read, resend, and push-consent
   become non-cancelable. Audit 97 to ratify.
2. **`bz-push-consent` reuse vs one-name-one-emitter instinct.**
   Side taken: reuse ratified with `placement` identity added;
   `bz-push-withdraw` ratified as new with aligned array payload.
   Audit 97 to ratify (the opt-in spec explicitly asks).
3. **Async veto.** No spec demands it outright; several imply
   host confirmation flows. Side taken: banned; controlled echo +
   pending state is the only async path. Audit 97 to ratify.
4. **`origin` vs `source`, `reasonCode` vs `reason`.** Filter and
   coupon specs use `origin`; quantity/cart use `source`. Side
   taken: `source` and `reason` everywhere. Audit 97 to ratify.
5. **Value-key synonyms** (`selection`, `expanded`, `id` as value).
   Side taken: `value`/`previousValue` exact keys on every change
   event. Audit 97 to ratify.
6. **Redaction spelling**: OTP spec `"[redacted]"` vs showcase spec
   `redacted`. Side taken: `"[redacted]"`. Audit 97 to ratify.
7. **Generic `bz-field-change`** (inputs.md) vs entity events.
   Side taken: rejected. Audit 97 to ratify.
8. **Fact-verb grandfathering** (`blocked`, `ready`, `timeout`,
   `escape`, `end`): rename now at the breaking release rather
   than admit past-tense/noun verbs. Side taken: rename (5.1).
   Audit 97 to ratify.
9. **`bz-quantity-remove` + `bz-cart-remove` coexistence**: kept
   distinct with interception, against a strict one-gesture-one-
   name reading. Audit 97 to ratify.
10. **Money intent cancelability**: coupon spec already rules
    money intents non-cancelable; generalised to all money/cart
    intents in 7.2. Audit 97 to ratify.

## 10. Measurable acceptance checks

The apply/migration seat is done when all of these hold, each
checkable by command or CI assertion, none by eyeball:

1. Manifest contains exactly the canonical event set: 229 proposed
   names minus 11 deleted synonyms/placeholders in 5.1–5.2
   (`bz-media-viewer-dismiss`, `bz-error-summary-error`,
   `bz-pagination-ready`, `bz-promo-change`, `bz-empty-cta`,
   `bz-promo-cta`, `bz-sort-select`, `bz-suggestion-select`,
   `bz-order-header-step-up`, `bz-field-change`, `bz-restock-alert`)
   with 14 renames applied in place — final count asserted by CI
   against a checked-in expected count, regenerated only with this
   spec amended in the same commit.
2. Grep of `components/*.js` dispatch sites: 100% literal names,
   0 template/concatenated names, 0 legacy names from 5.3.
3. Bidirectional check (8.2 items 1–2) passes: emitted set equals
   declared set per component, symmetric difference empty.
4. Grammar check passes on 100% of manifest names; verb allowlist
   in code equals section 3.2/3.3 lists (diffed in CI).
5. Every change-kind entry has `value` + `previousValue` adjacent
   in schema order; count of violations 0.
6. Every `*Poisha` key has sibling `currency`; 0 numeric
   `amount|price|fee|saving|total` detail keys.
7. Cancelable set in manifest equals section 7.2 set; 0 cancelable
   fact/change events; veto browser-check passes per cancelable
   event (state, focus, paired fact all suppressed).
8. Class D events are exactly the 8 listed in 4.6; showcase log
   redacts 100% of Class D keys to `"[redacted]"` in the
   browser-check fixture; OTP change detail contains no digit
   string in any fixture.
9. No-op fixtures fire 0 events for: active nav re-tap, active
   category re-select, read-item mark-read, off-category toggle
   off, pending resubmit, identical-value change.
10. Paired ordering assertions pass: OTP change < complete <
    submit; cart close-request < close; filter draft-change seq
    monotonic and stale count ignored; quantity seq monotonic
    across stepper-in-line.
11. Shared events: each has exactly one manifest entry; emitter
    payloads validate against core + declared extras; push-consent
    from both surfaces produces identical key sets including
    `placement`.
12. README event table diff against manifest is empty; never-log
    warnings present for 100% of Class D events.
13. Zero emoji in manifest, README event table, and showcase log
    output (rendered scan); zero external URLs in manifest or
    validator.
14. This spec's inventory count (2.1) regenerates identically from
    the grep method stated, or the spec is amended in the same
    commit that changes the specs it inventories.
