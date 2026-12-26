# Changelog

All notable changes to BazaarUI are recorded here, newest first.
Entries state user-visible changes in plain words. Counts are taken
from the manifest records in `manifest/`, not typed from memory.

## Unreleased

- Product card default design polish from the reference study in
  `docs/reference-study.md`: stacked tinted depth, inset arch media
  stage with spotlight, price-led type hierarchy and a designed
  hover surface. API, events and the eight variants are unchanged.
  Tier2 seller/admin expansion is paused after seller stat cards;
  the remaining five components are not built.

- Seller and admin: `bz-seller-stat-cards` (Seller Stat Cards) with the eight design variants.

- Market footer design variants (shadcn/Magic-UI-grade polish, original code).
- Cart/checkout design variants: cart-drawer, cart-line-item, coupon-box,
  price-summary, checkout-section, delivery-options, payment-picker.
- Cart drawer design variants: `variant` selects one of eight
  design identities (loud-bazaar, premium-river, neo-brutal,
  rickshaw-art, swiss-grid, night-market, deal-machine,
  soft-clay); absent or unknown values keep the default design.
  Slotted line items keep their own design, under ruling R-32.
  The same eight identities are being added to every component
  under the owner's standing order; progress is recorded in
  `docs/redesign/variant-program.md`.

- Category rail design variants: `variant` also selects one of
  eight design identities (loud-bazaar, premium-river,
  neo-brutal, rickshaw-art, swiss-grid, night-market,
  deal-machine, soft-clay) using tile presentation; the existing
  tile, chip and list values are unchanged. A category discount
  badge renders only in deal-machine from `discountPercent` with
  its `discountAsOf` date, under ruling R-31.

- Product card design variants: `variant` selects one of eight
  design identities (loud-bazaar, premium-river, neo-brutal,
  rickshaw-art, swiss-grid, night-market, deal-machine,
  soft-clay); absent or unknown values keep the default design.
  Variant fact chips and lines render only from structured data
  with their companions, under ruling R-30.

## 0.2.0 - 2026-12-26

The redesign described below, released as `v0.2.0` on 2026-12-26.
42 single-file components, 177 custom hand-built SVG icon keys,
zero emoji, and zero external requests from components or showcase.
The package version is `0.2.0` and the package stays private: the
copy-a-file model is the distribution model, and the GitHub release
of the same name carries the library and showcase as a zip.
Known limits at release: Bangla strings are unreviewed everywhere
(every catalogue is flagged unreviewed, with labelled English
fallback), 99 declared interactions are not-run-bounded and 18
browser-matrix items are not run, and design quality is the
project owner's verdict, not a claim of this changelog.

Breaking release. 212 counted breaking rows; the
migration guide is `docs/migration-api.md`. No alias shims inside
components and no dual event emission. Consumers who cannot migrate
keep the previous component files.

### Breaking

- Events: 24 of 41 legacy event names renamed or deleted, and 17
  kept names with breaking payload or contract changes. Fourteen
  grammar renames were applied in place so event names end in an
  admitted verb, and 11 synonyms and placeholders were merged or
  deleted so one concept has one name. Payloads are identity-first,
  change events carry value and previous value, and no payload
  carries a display name, a localised string, or an array index as
  identity.
- Money: float taka attributes deleted. Every money attribute,
  property, JSON field, and event detail key is an integer count of
  poisha with a `-poisha` or `Poisha` suffix. A migrated zero is a
  declared free state with a reason, or a pending state, never free
  by arithmetic.
- Reference prices: an unlabelled struck price no longer renders.
  A reference amount requires a declared reference kind
  (`lowest-30d`, `mrp`, or `previous`), and percent and save figures
  derive only from `lowest-30d`.
- Defaults: fabricated data defaults deleted. Absent or invalid
  data renders the component's empty, unavailable, or degraded
  state, never a demo product, price, heading, count, deadline,
  district list, or preselected option. Pages that relied on
  invented data will show honest empty states until the host
  supplies real data.
- State: selection, open state, counts, votes, and follow and
  wishlist state are host-owned. Components emit cancelable intent
  events and revert if the host does not echo the new value.
  Legacy self-toggling behaviour is deleted.
- Invalid values: silent clamping deleted. Out-of-grammar values
  degrade visibly instead of being corrected to a plausible wrong
  value.
- Sensitive values: one-time codes, typed coupon codes, phone
  numbers, and addresses are never reflected to attributes, never
  persisted, and leave a component only through declared never-log
  events. The privacy contract is `docs/privacy.md`.
- Slots: named slots only. The five legacy default slots are
  renamed to named slots or deleted, per component in the migration
  guide.
- Icons: emoji strings, text glyphs, and raw SVG in host API
  deleted. Hosts pass closed-registry icon keys; an unknown key
  renders the generic fallback. Refused alias keys do not resolve.
- Tokens: all 16 legacy tokens change value or role. The accent
  token is narrowed to star and histogram fill only, control
  boundaries move to the strong border token, semantic colours
  split into fill, text, and tint duties, and the legacy radius and
  shadow names are host-facing aliases only, so setting them no
  longer re-themes the library. Retired design-era token names are
  listed with their migrations in the migration guide.
- Registry: the hand-maintained showcase registry shape is replaced
  by authored manifest entries under `manifest/` with generated
  projections, and the five legacy category strings are replaced by
  nine manifest groups. Legacy showcase hash anchors resolve to
  canonical hash routes by history replacement.
- Per-component attribute, property, method, and behaviour breaks
  are tabled row by row in the migration guide: 186 per-component
  rows, 16 token rows, 6 icon-surface rows, and 4 registry rows.

### Added

- 10 new shipped components, each a single self-contained file with
  zero dependencies: `bz-category-menu`, `bz-filter-chips`,
  `bz-results-toolbar`, `bz-load-more`, `bz-stock-status`,
  `bz-checkout-section`, `bz-sticky-buy-bar`, `bz-phone-field`,
  `bz-order-lookup`, and `bz-error-summary`. The tree now holds 42
  component files and 42 authored manifest entries.
- A manifest system under `manifest/`: per-component entries with
  closed types, defaults with kinds, properties, slots, event
  detail schemas with sensitivity declarations, tokens, icons,
  states, presets, examples, and legacy-name records, plus index,
  event, token, icon, and proposed-component records. The event
  registry records 225 canonical event names, 131 declared by
  shipped components and 94 belonging to proposed components. The
  token record holds 41 colour tokens and 8 non-colour families.
  The icon registry holds 177 custom-drawn keys in 185 entries.
- 29 proposed components are recorded in the manifest as proposed,
  with no component file and no import snippet. They are not
  shipped and are not part of this release until they land.
- A hash-routed showcase with component detail pages, foundations
  pages, pattern pages, documentation search, and display toggles
  for theme, language, numerals, direction, and motion. Demo data
  is fictional and labelled. The showcase stores exactly five
  preference keys, written only when a visitor changes a toggle,
  and runs no analytics and sets no cookies.
- Bangla and English string catalogs with numeral and direction
  handling in components and the showcase. Bangla strings that have
  not had speaker review are labelled as drafts where they appear,
  never silently presented as reviewed.
- Documentation: the migration guide (`docs/migration-api.md`) and
  the privacy contract (`docs/privacy.md`), including the four data
  classes, Class D containment rules, the storage inventory, and
  the host obligations checklist.

### Changed

- All 32 pre-redesign tags and file names survive, and the
  copy-one-file, zero-dependency, no-build distribution is
  unchanged. Every break is visible in attributes, data, listeners,
  and theme CSS rather than in missing elements.
- All 42 component files are redesigned. Components render
  once and patch in place, so focus survives updates, and loading,
  error, empty, and disabled-with-reason states are declared
  surfaces instead of invented content.
- The colour system is a declared-pair token system with light and
  dark values, six surface tiers, and semantic fill, text, and tint
  families. Prices are text-coloured. Forced-colors and
  reduced-motion handling are part of the component contract.
- Icons are custom-drawn registry keys with a binding
  right-to-left flip registry. Fill variants are a closed allowlist
  and always carry a second cue besides fill.
- Search suggestions are grouped items with ids and kinds supplied
  as a property, with a host suggestion-provider boundary. The flat
  string-array form is deleted.
- Checkout and cart surfaces state money, delivery, and payment
  splits explicitly in integer poisha, with host totals verified to
  the poisha and figures suppressed on mismatch.

### Removed

- Fabricated demo defaults in components, including demo
  categories, trails, districts, options, steps, images, columns,
  and the invented five-hour countdown. The countdown duration
  attribute is deleted; an offset-bearing deadline is required and
  there is no evergreen timer.
- Emoji icon values and text-glyph icon rendering, including star,
  heart, chevron, and letter-badge glyphs and provider letters.
- Currency symbol attributes. Where a currency attribute survives
  it is an ISO code with a mechanical `BDT` default, and other
  values are invalid.
- Reflected sensitive attributes, including the one-time-code and
  coupon-code value attributes and address prefill attributes.
- Legacy event names listed in the migration guide, with no dual
  emission and no compatibility mode.
- The legacy showcase single-page renderer and its hand-maintained
  registry tables as a source of truth. Generated rows are not
  hand-edited.

### Fixed

- Honesty defects: invented products, prices, counts, deadlines,
  and preselected options no longer render when the host supplied
  no data, and unlabelled discount claims no longer render without
  an attested reference kind.
- Privacy defects: sensitive values are no longer reflected to
  attributes, search and coupon payloads are declared never-log,
  and the showcase event log redacts sensitive keys.
- Accessibility defects: sub-44px targets, placeholder-as-label
  fields, colour-only selected states, and focus loss on re-render
  are addressed in the redesigned components, with double focus
  rings and text-paired icon meaning.

### Migration

- Follow the ordered consumer steps in `docs/migration-api.md`:
  pin the current files, fix the data layer first (integer poisha,
  stable ids, structured records, reference-price kinds), supply
  what defaults invented, rename attributes and restructure JSON,
  own the state, rename event listeners and then audit kept-name
  payloads field by field, re-theme the 16 legacy tokens, replace
  icon values with keys, and update registry and hash-link
  consumers.
- The dangerous breaks are the silent ones: a renamed attribute
  left in markup, a bare integer that meant taka in a poisha field
  (100 times wrong), a renamed event listener, a deleted payload
  field read as undefined, controlled state that is never echoed,
  and token role changes under a host theme. The migration guide
  lists what catches each one.
- A rename-and-flag codemod is feasible for rename rows and literal
  money values. It cannot supply real data, decide state ownership,
  attest a reference price, or map emoji to icon keys by meaning;
  those remain human work, and a page is not migrated because a
  codemod ran.

### Known limits in this release

- Some replacement surfaces named in the migration guide belong to
  proposed components that have not landed, including
  `bz-campaign-slot` and `bz-free-delivery-progress`, and the
  `bz-voucher-remove` and `bz-variant-resolve` events are
  registered as proposed rather than emitted. Those rows are
  marked partially verified or unverified in the guide.
- 4 of 185 icon registry entries are composition keys with no
  standalone body by design; used alone they render the generic
  fallback, as their manifest notes state.
- Runtime behaviour, visual quality, and real-device behaviour are
  proven by CI and by use, not by this changelog.
