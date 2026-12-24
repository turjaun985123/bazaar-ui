# BazaarUI — Component API manifest design specification

Designer seat 88 of 100, systems batch. This spec defines the
machine-readable component API manifest that succeeds
`showcase/registry.js`: its closed schema, what is authored and what
is generated, the bidirectional drift checks that fail CI, the API
grammar restated as manifest validation, the taxonomy ruling input,
and how the showcase detail, index, search, and home surfaces consume
it. Design specification only; no product code is written here.

Inputs, in precedence order where they disagree:

1. `docs/redesign/research-integration.md` — API consistency and
   event audit directives (126 attribute slots, 78 unique names, 41
   events, 0/32 form-associated, 0/32 disabled/loading/error at audit
   time), the privacy four-class contract (Class D), and the
   validator directive: registry becomes a machine-readable API
   manifest with closed attribute types, properties, slots, events
   with detail schemas, icon keys, states, examples, and size tier;
   the validator cross-checks both directions.
2. `docs/redesign/design-integration.md` — batch rulings; batch 7
   records the open reconciliations this spec must answer: taxonomy
   group count (shell 7 vs index 9 vs home 6) and manifest schema
   extensions (family/variant fields).
3. Component specs under `docs/redesign/design/component-*.md` — the
   API tables are the transcription source for manifest entries.
4. Showcase specs: `showcase-component-detail.md` section 4
   (manifest contract the template consumes),
   `showcase-components-index.md` sections 3-5 (data contract,
   nine-group taxonomy, status model), `showcase-docs-search.md`
   sections 2.2-2.6 (search entry shape and generation),
   `showcase-home.md` section 6 (six families),
   `showcase-shell-ia.md` section 3.2 (seven groups),
   `showcase-demo-data.md` sections 12-13 (scenario kinds and the
   preset-to-scenario reference rule).
5. Current state on disk: `showcase/registry.js` (666 lines, 5
   categories, 32 entries, fields `tag`, `file`, `name`, `category`,
   `description`, `attributes[{name, description}]`,
   `events[{name, description}]`, `snippet`), `tools/validate.mjs`
   (checks only that every file in `components/` has a registry tag
   and file string, and counts match), `showcase/showcase.js`
   (imports `COMPONENTS` and `CATEGORIES`).

Zero emoji anywhere in the manifest, its projections, or this spec.
No external anything: no external schema dialect, no network fetch,
no third-party validator. The schema is defined by this document and
enforced by the repo's own zero-dependency validator under `tools/`.

## 0. Decisions this slice ratifies

- **D1. One authored entry per component, JSON, closed schema.**
  `manifest/components/<slug>.json`, one file per tag, shipped and
  proposed alike. Unknown fields fail CI; there is no extension
  mechanism short of a schema version bump (section 19). JSON, not a
  JS module, so the manifest is data that cannot execute, diffs
  cleanly, and is readable by the validator, the showcase generator,
  and a human without running anything.
- **D2. Authored semantics, extracted facts, generated projections.**
  Meaning (types, defaults and their rationale, descriptions,
  guidance) is authored in the entry. Mechanical facts (observed
  attributes, literal event names, slot names, token aliases,
  embedded icon keys, gzip size) are extracted from the component
  file by the validator and compared against the entry in both
  directions; drift in either direction fails CI (section 15).
  Showcase payloads are generated projections of the entries,
  committed to the repo because GitHub Pages serves with no build
  step, and CI regenerates and diffs them byte for byte.
- **D3. Three projections, sized for their routes.** A light index
  projection for the components index and shell navigation, one
  detail chunk per component for the detail route, and the search
  index generated from the light projection plus group labels.
  The full authored manifest is never shipped to a visitor whole
  (section 2.3).
- **D4. Nine groups are canonical.** The manifest `group` field
  takes the nine index keys. The shell's seven and home's six are
  derived presentation rollups computed from `group` by a fixed
  mapping table, never stored per component (section 4.2). Audit
  seat 97 ratifies.
- **D5. Proposed components carry the full schema.** A proposed
  entry is transcribed from its delivered design spec's API table
  with `status: "proposed"`, `file: null`, `since: null`. When the
  component is built, the same entry becomes the contract the
  implementation is checked against; building a component whose
  behaviour differs from its proposed entry means amending the
  entry in the same commit, visibly. Status-conditional requiredness
  is tabled in section 3.3; the schema itself does not fork.
- **D6. Presets reference scenarios; demo data never enters the
  manifest.** A preset is an id, bilingual labels, a scenario
  identifier from the demo-data spec, and a simulated-flow
  disclosure where one exists. Attribute/property/slot assignments
  live in the scenario modules. This takes the demo-data and index
  side over the detail spec's preset-assignments wording
  (conflicts, C5).
- **D7. Class D is structural, not a comment.** Sensitivity is a
  schema field on attributes, properties, structured-data fields,
  and event detail keys. A Class D value may exist only as a
  property or an event detail key; a Class D attribute, a reflected
  Class D property, a Class D value in an example, preset, snippet,
  or URL is a validator failure, not a review note (sections 6.4,
  9.3, 16).
- **D8. No data defaults, enforced by schema shape.** A default is
  an object `{kind, value}` where `kind` is one of `none`,
  `presentational`, `mechanical`, `policy`. `kind: "none"` requires
  `value: null` and renders on the detail page as the words
  "None — absent renders empty" (detail spec section 8.2). There is
  no field in which a data default could be written without naming
  its kind and, for `policy`, its rationale.
- **D9. Counts are never stored.** Attribute counts, event counts,
  group counts, shipped/proposed totals, and the new-chip state are
  computed from the entries at render or generation time. The
  manifest stores `since` (a date) and derives `new`; it stores
  arrays and derives their lengths.
- **D10. `registry.js` dies by cutover, not by dual maintenance.**
  One migration sequence (section 18): draft entries generated from
  the current registry, entries authored to full schema alongside
  the breaking-release component rewrites, consumers switched to
  the generated projections, `registry.js` replaced by a generated
  compatibility re-export for one release, then deleted. At no
  point are two hand-maintained lists both authoritative.

## 1. Scope and non-goals

In scope: the per-component entry schema; the groups file; the
generated projections and their budgets; generation-versus-authoring
boundaries; bidirectional validation rules; API grammar enforcement
as manifest validation; taxonomy values and mappings; consumption
contracts for detail, index, search, home, and shell; the
`registry.js` migration path; measurable acceptance checks.

Out of scope, owned elsewhere and only referenced here:

- Token values and the semantic token inventory (colour seats;
  seat 85 reconciles token count inside the cap of 52). The manifest
  records which tokens a component consumes, never their values.
- Icon path data and the icon manifest (seat 23). The manifest
  records which icon keys a component embeds and which keys its
  icon-typed attributes accept; bodies and hashes live in the icon
  manifest.
- Demo entities and scenario definitions (demo-data seat). The
  manifest references scenario identifiers only.
- The validator's implementation and the browser-check matrix
  (validator seat). This spec states the rules as numbered,
  testable requirements; the applier implements them.
- Pattern, foundations, and route manifests (shell seat). Search
  generation reads them alongside this manifest; their schemas are
  not defined here.
- Component behaviour itself. Where a component spec and this
  schema cannot express each other, that is a schema bug filed
  against this spec (detail spec section 4), resolved by a schema
  version bump, never by hand-written page prose or a free-form
  manifest field.

## 2. Files, projections, and budgets

### 2.1 Authored files

| Path | Contents | Author |
|---|---|---|
| `manifest/components/<slug>.json` | One entry per tag; `<slug>` is the tag without the `bz-` prefix | Component applier, transcribed from the component spec |
| `manifest/groups.json` | The nine groups: key, order, EN/BN labels, scope line EN/BN, home rollup key, shell rollup key, home family icon key | This spec's section 4.2 table, transcribed once |
| `manifest/schema-version.json` | `{ "schemaVersion": 1, "verbListVersion": 1 }` | Bumped only per section 19 |

Authored JSON formatting is canonical so diffs are reviewable:
2-space indent, keys in schema order (section 3.1 order, not
alphabetical — identity first, API next, guidance last, mirroring
how a reviewer reads a component), arrays in authored order where
order is meaning (attributes, events, presets, related) and sorted
where it is not (tokens, icons, keywords within a locale). A
formatter check in CI fails non-canonical formatting; appliers run
the repo formatter, they do not hand-align.

### 2.2 Extracted facts (not committed)

The validator extracts from each shipped component file, in memory,
per CI run: the `customElements.define` tag; `observedAttributes`;
public property names (getters, setters, and `Object.defineProperty`
with a literal name); public method names; literal event names and
their detail object keys; slot names in the template; token names
in the alias block; embedded icon keys and their normalised body
hashes; `static formAssociated`; deterministic gzip size. Extracted
facts are compared against the entry (section 15) and reported in
the CI summary; they are not written to a committed file, because a
committed extraction is a second copy that can itself drift and
because size figures would churn every diff. The one exception:
projections (2.3) embed merged facts a visitor's browser needs
(counts are computed, not embedded; see D9).

Extraction is deliberately conservative: the component authoring
conventions it relies on (literal event names, literal detail
objects, one alias block, an `ICONS` embedding helper) are Phase 1
law. Where the extractor cannot prove a fact — a dynamically
constructed event name, a spread into a detail object, a computed
property name — it fails with the file and line, it does not guess
and does not warn. Unprovable is indistinguishable from drift.

### 2.3 Generated projections (committed, regenerate-and-diff)

| Projection | Path | Contents | Budget (gzip) |
|---|---|---|---|
| Index projection | `showcase/manifest-index.js` | Per entry: `tag`, `slug`, `name`, `purpose.summary`, `group`, `status`, `statusNote`, `file`, `since`, `spec`, `schematic`, `preview`, `keywords`, attribute names, event names, `formAssociated`, `order`, `specFamily`. Plus the groups table | At most 24 KB for the full catalogue (index spec section 7.4) |
| Detail chunk | `showcase/manifest/<slug>.js` | The full entry for one component, minus nothing except `legacyNames` | At most 8 KB per component; inside the 35 KB detail-route budget with template and at most 10 KB demo data |
| Search index | `showcase/search-index.js` | Generated per docs-search spec section 2.4 from this manifest and the icon, token, foundations, and pattern manifests | Target at most 20 KB, hard cap 28 KB (docs-search section 3.1) |
| Migration table | `docs/migration-api.md` (generated section) | Legacy attribute/event/category names mapped to manifest names, from `legacyNames` | Not shipped to visitors |

Generation rules, identical for every projection:

- Deterministic: manifest order preserved (group order, then entry
  `order`), stable key order, no timestamps, no absolute paths, no
  locale-dependent sorting. Two runs over the same entries produce
  byte-identical output.
- Committed output is regenerated in CI and diffed; any byte of
  drift fails the build and names the projection. Appliers never
  hand-edit a generated file to get green; they fix the entry.
- Each generated file carries a header comment naming its generator
  and the schema version, and a corpus stamp: entry count and a
  SHA-256 hash of the authored entries it was generated from. The
  stamp is how a stale projection is recognised in review without
  running anything.
- Generation validates as it writes (section 15 rules marked G) and
  refuses to emit a partial projection. A projection that silently
  dropped a component is worse than a red build.
- Projections contain no colour literals, no icon bodies, no demo
  data, no preset assignments, and no Class D values. The index
  projection contains attribute and event names only, never their
  descriptions; descriptions are detail-chunk content. This is
  what keeps the index payload inside 24 KB at 72 entries.

### 2.4 Why not one manifest file

A single authored file for 72 entries would make every component
commit touch the same file, defeat per-component review, and force
the detail route to download the catalogue. Per-component files
match the library's own law — one file per component — and make the
manifest entry reviewable in the same diff as the component it
describes. The groups file is separate because group labels are
shared strings, not per-component facts, and because home and shell
rollups are properties of groups, not of components.

## 3. Schema overview

### 3.1 Top-level fields (closed set, schema order)

Every entry is one JSON object with exactly these fields. "Req."
is requiredness for a shipped entry; section 3.3 tables the
proposed differences. Types are defined in the sections named.

| # | Field | Type | Req. | Section |
|---|---|---|---|---|
| 1 | `schemaVersion` | integer, currently 1 | yes | 19 |
| 2 | `tag` | string, `bz-` prefixed kebab-case | yes | 4.1 |
| 3 | `slug` | string, tag minus `bz-` | yes | 4.1 |
| 4 | `name` | `{en, bn}` display names | yes | 5.1 |
| 5 | `group` | one of the nine group keys | yes | 4.2 |
| 6 | `order` | integer, unique within group | yes | 4.3 |
| 7 | `specFamily` | kebab-case slug naming the design-spec family | yes | 4.4 |
| 8 | `familyRole` | `standalone` / `primary` / `companion` / `conditional` | yes | 4.4 |
| 9 | `status` | `shipped` / `proposed` | yes | 4.5 |
| 10 | `statusNote` | `{en, bn}` or null, EN at most 60 characters | yes (null allowed) | 4.5 |
| 11 | `file` | string like `product-card.js`, or null | shipped only | 4.5 |
| 12 | `spec` | path under `docs/redesign/design/` | yes | 4.5 |
| 13 | `since` | ISO date `YYYY-MM-DD`, or null | shipped only | 4.5 |
| 14 | `purpose` | `{summary: {en, bn}, body: {en, bn}}` | yes | 5.2 |
| 15 | `keywords` | `{en: [], bn: [], banglish: []}` | yes | 5.3 |
| 16 | `formAssociated` | boolean | yes | 7.4 |
| 17 | `attributes` | array of attribute entries | yes, may be empty only per 6.1 | 6 |
| 18 | `properties` | array of property entries | yes, may be empty | 7 |
| 19 | `methods` | array of method entries | yes, may be empty | 7.3 |
| 20 | `slots` | array of slot entries, named slots only | yes, may be empty | 8 |
| 21 | `events` | array of event entries | yes, may be empty | 9 |
| 22 | `strings` | array of template-string entries | yes, may be empty | 7.5 |
| 23 | `errorCodes` | array of error-code entries | yes, may be empty | 7.6 |
| 24 | `tokens` | array of `{name, role: {en, bn}}` | yes, non-empty for shipped | 10.1 |
| 25 | `icons` | array of `{key, usage: {en, bn}}` | yes, may be empty | 10.2 |
| 26 | `states` | array of state entries | yes, at least 3 for shipped | 11.1 |
| 27 | `presets` | array of preset entries, at most 12 | yes, at least 1 for shipped | 11.2 |
| 28 | `example` | example entry or null | shipped only | 11.3 |
| 29 | `controlledBindings` | array of `{event, target, detailKey}` | yes, may be empty | 11.4 |
| 30 | `interactions` | array of browser-check interaction entries | yes, at least 1 for shipped | 11.5 |
| 31 | `guidance` | array of do/don't entries | yes, may be empty only with `guidanceNone` | 12.1 |
| 32 | `guidanceNone` | `{reason: {en, bn}}` or null | yes (null allowed) | 12.1 |
| 33 | `honesty` | array of honesty entries | yes, may be empty | 12.2 |
| 34 | `accessibility` | array of accessibility entries | yes, non-empty | 12.3 |
| 35 | `knownLimits` | array of known-limit entries | yes, may be empty | 12.4 |
| 36 | `related` | array of tags, at most 6 | yes, may be empty | 12.5 |
| 37 | `preview` | `{schematic, schematicVariant, liveEligible, stage}` | yes | 13.1 |
| 38 | `sizeTier` | `s` / `m` / `l` | yes | 13.2 |
| 39 | `legacyNames` | `{attributes: {}, events: {}, category: string or null}` | yes | 18 |

Rules for the whole object:

- No field may be omitted. Absence is expressed by an explicit
  `null` or an empty array where the table allows it, so a missing
  field always means a malformed entry, never a shorthand. This is
  the manifest form of the demo-data absence rule: absent, empty,
  and zero are distinct states, used deliberately.
- No additional field may appear, at any nesting level. Every
  nested entry type in sections 4-13 is likewise a closed field
  set. A behaviour the schema cannot express is a schema bug
  (section 1), filed and fixed by version bump.
- All human-readable strings that a visitor or host developer reads
  are `{en, bn}` pairs. Identifiers (`tag`, attribute names, event
  names, token names, icon keys, scenario ids, error codes) are
  single Latin strings, never localised, never translated in Bangla
  mode.
- Every `{en, bn}` pair: `en` non-empty; `bn` non-empty and
  containing Bangla script, except where the English is itself an
  identifier or code, in which case the pair does not exist and the
  field is a plain string. Machine-translated Bangla is never
  generated; an unreviewed Bangla string is authored data awaiting
  speaker review, counted as untranslated by the global-toggles
  coverage rule, not silently shipped as finished.
- Strings pass the banned-copy scan (superlatives, unverifiable
  claims, banned trust vocabulary) and the emoji scan. A purpose or
  guidance line that fails the scan fails CI, not review.

### 3.2 Bilingual pair shape

`{en, bn}` is the only localisation shape in the schema. There is
no per-field `nameBn` suffix style (the index spec's field names
`name`, `nameBn`, `purpose`, `purposeBn` map onto `name.en`,
`name.bn`, `purpose.summary.en`, `purpose.summary.bn` in the index
projection; the projection may flatten pairs for payload size, the
authored entry never does). One shape means the validator's
Bangla-presence check is one rule, not forty.

### 3.3 Status-conditional requiredness

| Field | `shipped` | `proposed` |
|---|---|---|
| `file` | required, file exists in `components/` | must be `null`, and no such file exists |
| `since` | required ISO date | must be `null` |
| `example` | required | must be `null` (no import snippet for a component that does not exist; index honesty rule) |
| `presets` | at least 1, exactly one `isDefault: true` | may be empty; if present, scenario ids must resolve |
| `states` | at least 3, covering typical plus empty-or-error plus loading-or-edge | may be empty; fixture states from the spec are encouraged |
| `interactions` | at least 1 | must be empty (nothing to exercise yet) |
| `tokens`, `icons` | extracted from file, must match | authored from the spec's token/icon sections; checked for existence in the token and icon manifests, not against a file |
| `sizeTier` | budget the file is measured against | planned tier from the spec; becomes the budget on shipping |
| `attributes`, `properties`, `events`, `slots` | extracted and compared both directions | authored from the spec API table; grammar rules (section 16) apply in full |

The `new` display state is derived: `shipped` and `since` within
14 days before the visitor's current date in Asia/Dhaka (the
badges-chips new-chip window, reused verbatim by the index spec).
It is never stored, so it can never go stale in data.

## 4. Identity, taxonomy, and status

### 4.1 Tag and slug

- `tag` matches `^bz-[a-z][a-z0-9]*(-[a-z0-9]+)*$`, is unique
  across the catalogue, and equals the `customElements.define`
  argument in `file` for shipped entries.
- `slug` is `tag` with the `bz-` prefix removed, stored explicitly
  because the shell router, the detail route
  (`#/components/<tag>` uses the tag; file paths use the slug), and
  search ids read it constantly. The validator checks
  `slug === tag.slice(3)`; a stored value that disagrees is drift,
  not a rename mechanism. Renaming a tag is a breaking release
  with a `legacyNames` record, never a slug edit.
- `file` for shipped entries is `<slug>.js` unless the component
  spec ratifies a different file name (the current catalogue has
  none: every file is its slug plus `.js`). A mismatch is allowed
  only with the spec named in `spec` stating it; the validator
  checks the file exists and defines `tag`.

### 4.2 The nine groups and the two rollups (taxonomy ruling input)

Side taken: the index spec's nine groups are the manifest
taxonomy. Rationale, restated from the index spec and binding
here: Phase 1 splits Cart and Checkout and adds Forms and
Verification and Trust; the proposed inventory (72 entries) puts
enough tags in Orders and in Trust that folding them into Feedback
would swamp it and misfile the order family, which is where the
current registry already misfiles `bz-order-timeline` under
Feedback and State. Nine is the cap: a tenth group requires
removing or merging one, ratified by audit seat 97.

`manifest/groups.json` carries exactly these nine entries, in this
order. Order is display order everywhere: index sections, filter
chips, jump rail, sidebar, prev/next traversal.

| Order | `key` | Label EN | Label BN | Shipped / proposed at spec time |
|---|---|---|---|---|
| 1 | `navigation` | Navigation and layout | নেভিগেশন ও লেআউট | 5 / 1 |
| 2 | `discovery` | Discovery and listing | খোঁজ ও তালিকা | 6 / 6 |
| 3 | `product` | Product detail | পণ্যের বিবরণ | 9 / 7 |
| 4 | `cart` | Cart | কার্ট | 4 / 3 |
| 5 | `checkout` | Checkout and payment | চেকআউট ও পেমেন্ট | 2 / 3 |
| 6 | `forms` | Forms and verification | ফর্ম ও যাচাই | 2 / 6 |
| 7 | `orders` | Orders, delivery and returns | অর্ডার, ডেলিভারি ও রিটার্ন | 1 / 6 |
| 8 | `feedback` | Feedback and state | ফিডব্যাক ও অবস্থা | 3 / 6 |
| 9 | `trust` | Trust and engagement | আস্থা ও সম্পৃক্ততা | 0 / 2 |

Counts in the last column are a snapshot for reviewers (32 shipped,
40 proposed, 72 total, verified against disk by the index seat);
no surface copies them into code. Every count a visitor sees is
computed from the entries.

The shell's seven groups and home's six families are derived
rollups. Each group entry carries `shellKey` and `homeKey`; the
mapping is total and fixed:

| Manifest group (9) | Shell rollup (7) | Home family (6) |
|---|---|---|
| `navigation` | `navigation` | `navigation` |
| `discovery` | `discovery` | `discovery` |
| `product` | `product` | `product` |
| `cart` | `cart` | `cart` |
| `checkout` | `checkout` | `checkout` |
| `forms` | `forms` | `checkout` |
| `orders` | `feedback` | `feedback` |
| `feedback` | `feedback` | `feedback` |
| `trust` | `feedback` | `feedback` |

Consequences, stated plainly so no applier rediscovers them:

- Home's six families over the shipped 32 reproduce exactly:
  navigation 5, discovery 6, product 9, cart 4, checkout 4
  (2 checkout + 2 forms), feedback 4 (1 orders + 3 feedback).
  Home shows shipped counts only; a family whose shipped count
  generates as zero is omitted and the intro family count
  regenerates (home spec section 6.3). Trust therefore produces
  no home card until a trust component ships, which is the honest
  form of the home seat's empty-group objection: the group exists
  in the taxonomy, the card waits for a member.
- The shell sidebar may render seven rollup headings (its current
  design) or nine group headings; either way it reads the same
  `group` field and the same mapping. No surface keeps its own
  member list. If the shell keeps seven, its `feedback` heading
  label must say it covers feedback, trust, and orders, as its
  spec already requires.
- Two member assignments change against the shell spec's table,
  because the index assignment wins: `bz-price-summary` is `cart`
  (its first surface is the cart page; checkout reuses it and the
  detail page cross-links both journeys), not shell-`checkout`;
  `bz-address-form` and `bz-otp-input` are `forms`, reaching
  home's checkout family only through the rollup. The shell table
  is superseded on these three tags (conflicts, C2).
- Deliberate family split stands: `bz-notification-centre` is
  `orders` (its primary content is order and delivery notices);
  `bz-notification-list` and `bz-notification-item` are
  `feedback`. Wishlist item/list are `product`, not `trust`,
  because the wishlist spec binds them to the product-card toggle
  pattern. Audit seat 97 may ratify or reunite; the manifest makes
  either ruling a one-field edit per tag.
- A component appears in exactly one group. Cross-references are
  `related` (section 12.5), never duplicate entries. Patterns,
  foundations artefacts, and internal sub-parts denied their own
  element by their spec get no entry at all (index spec 4.3); a
  product-art asset component gets no entry until a spec ratifies
  its tag.

Group labels and scope lines are strings-catalog data in
`groups.json` (`label: {en, bn}`, `scope: {en, bn}`), with the
home family icon key per home rollup (`menu`, `search`, `tag`,
`cart`, `shield-check`, `bell` per home spec 6.2) recorded on the
group entries that map to each family, identical across groups
sharing a family. Group keys are stable identifiers and never
localised; renaming a key is a breaking change to URLs that carry
the group filter.

### 4.3 Order within group

`order` is a positive integer, unique within its group, assigned
in journey order (the index spec's assignment tables), not
alphabetical. Gaps are permitted and encouraged (multiples of 10)
so inserting a component is a one-entry edit. Manifest order —
group order, then `order` — is the default order on the index,
the prev/next traversal order on detail pages, and the tie-break
order in search. Alphabetical is a sort option computed at render,
never stored.

### 4.4 Spec family and family role

Design-integration batch 7 flags "manifest schema extensions
(family/variant fields)" as open. This spec closes it with two
fields, and deliberately no `variant` field, because "variant" in
this library already means a product variant and a component
geometry variant; a third meaning in the manifest would be a
standing invitation to confuse them.

- `specFamily`: kebab-case slug naming the design-spec family the
  tag was specified in, normally the `spec` file name without the
  `component-` prefix and `.md` suffix (for example
  `coupon-voucher-card` for `bz-coupon-box` and `bz-voucher-card`;
  `notification-centre` for the centre/list/item trio). The
  validator checks that entries sharing a `specFamily` name the
  same `spec` file. Family is how search, related-component
  curation, and the demo-data scenario matrix refer to a set of
  tags that were designed together, including across the one
  deliberate group split.
- `familyRole`: `standalone` (the only tag in its family),
  `primary` (the family's main tag), `companion` (a supporting
  tag specified alongside the primary), or `conditional` (built
  only if a named audit admits it — exactly one entry today,
  `bz-variant-selector`, which must also carry a `statusNote`
  saying so). A family has at most one `primary`; a `standalone`
  family has exactly one entry. If the scope audit rejects a
  conditional tag, its entry is removed in the same commit that
  records the rejection; it is never left as a permanent maybe.

### 4.5 Status, spec, since, status note

- `status` is `shipped` or `proposed`, and nothing else. There is
  no `deprecated`, `beta`, `stable`, or maturity score in v1; the
  word `deprecated` is reserved for a future release spec to
  define. Manifest status and disk must agree: `shipped` with no
  file, or a file in `components/` with no shipped entry, fails
  CI. The page never guesses a status.
- `spec` is required for every entry, shipped included: the
  design spec that is the entry's transcription source. Proposed
  cards link to it ("Read the design spec"); shipped detail pages
  do not render it, but the validator uses it to check that every
  attribute and event in the spec's API table appears in the entry
  or in `legacyNames` (section 15, rule B9), which is how spec
  drift is caught in the other direction.
- `since` is the ISO date the file first shipped, authored once at
  shipping and never edited. It drives the derived `new` state
  and the index's recently-added sort.
- `statusNote` is `{en, bn}` or null, EN at most 60 characters,
  rendered as a second muted line under the purpose on the index
  card. Exactly two entries carry one at spec time
  (`bz-variant-selector`: composite, built only if the scope audit
  admits it; `bz-price-summary`: shared by cart and checkout
  surfaces). Adding a note requires the owning component spec to
  state the fact first; the field exists so honesty notes have a
  home that is not the purpose sentence.

## 5. Names, purpose, and keywords

### 5.1 Name

`name: {en, bn}`. English is the display name in title case
("Product Card"); Bangla is the display name in Bangla mode. Both
are required for every entry, shipped and proposed: the index
heading, the detail title, and the search title all read them, and
docs-search generation fails without a Bangla title. Where a
Bangla name genuinely does not exist yet, the entry is not ready
to merge; the detail spec's fallback (English name standing with
`lang="en"`) is a runtime safety net, not an authoring option.

### 5.2 Purpose: summary and body

The index wants one sentence of at most 110 characters; the detail
title block wants one to three sentences including what the
component is not for. One field cannot serve both without either
starving the detail page or bloating every index card and search
entry, so `purpose` has two tiers (conflicts, C3):

- `purpose.summary: {en, bn}` — one sentence, EN at most 110
  characters, stating what the component does for a shopper or a
  host. No marketing claim, no number the component does not
  itself guarantee. Read by: index card, search summary, related
  card one-liner (first sentence rule is then unnecessary; the
  summary is the one-liner).
- `purpose.body: {en, bn}` — one to three sentences, EN at most
  360 characters, stating what the component is for and, where the
  spec draws a boundary (gallery browses, viewer inspects), what
  it is not for. Read by: detail title block only; therefore it
  lives in the detail chunk, not the index projection.

Both tiers pass the banned-copy scan. The summary must not be a
truncation of the body or vice versa; they are separately authored
sentences, and the validator checks only length, sentence count
(summary exactly one terminal full stop; body one to three), and
scan cleanliness — quality is review's job, shape is CI's.

### 5.3 Keywords

`keywords: {en: [], bn: [], banglish: []}` — search synonyms,
never rendered as visible copy except the search matched-term
note. Rules:

- At least 2 English, at least 1 Bangla, at least 1 Banglish term
  per entry. The docs-search rule ("at least one Bangla or
  Banglish synonym where a natural one exists") is tightened here
  to both, because every commerce concept in this catalogue has a
  Bangla word and a Banglish spelling in actual use; an entry that
  cannot name them is an entry whose author has not thought about
  who searches for it. Audit seat 97 may relax this to the
  docs-search wording if transcription proves a genuine gap; the
  schema shape does not change either way.
- Bangla terms contain Bangla script; Banglish terms are Latin
  script, lowercase, no diacritics. English terms lowercase.
  Terms are single words or short phrases (at most 3 words).
- No keyword may equal another entry's tag, slug, attribute name,
  or event name, and no keyword may equal its own entry's tag or
  slug (those are already exact-match identifiers). A synonym that
  shadows a real identifier is banned, extending the icon
  manifest's rule to components (docs-search section 2.6).
- Attribute and event names are not keywords; search reads them
  from the `attributes` and `events` arrays with their marker, so
  the matched-term note can say "attribute" or "event" truthfully.
- Keywords are authored data, never generated, never derived by
  transliteration at build time. The engine folds script and case;
  it never invents a form the manifest did not declare.

## 6. Attributes

### 6.1 Attribute entry (closed field set)

| Field | Type | Rule |
|---|---|---|
| `name` | kebab-case string | Unique within entry; grammar rules section 16 |
| `type` | one of the closed types, 6.2 | Determines parser, control, and validation |
| `role` | `identity` / `selection` / `state` / `content` / `label` / `config` / `data` | Drives naming rules, 16.2 |
| `required` | boolean | Required attributes render the word "Required" on detail; absence renders the unavailable/empty form |
| `default` | `{kind, value, rationale}` | 6.3; `rationale` is `{en, bn}` or null |
| `enumValues` | array of strings, or null | Required non-null iff `type` is `enum`; at least 2 values |
| `constraints` | object or null, closed keys 6.2 | Numeric bounds, length caps |
| `reflects` | boolean | Whether the property setter reflects to the attribute |
| `sensitivity` | `public` only | `class-d` here is a hard failure, 6.4 |
| `controlGroup` | `content` / `state` / `behaviour` | Detail control-panel grouping, in manifest order within group |
| `description` | `{en, bn}` | Includes invalid-value behaviour where the type admits invalid input |
| `example` | string or null | A valid attribute-string form, used by snippet generation tests; never a Class D value, never emoji |
| `invalidBehaviour` | `empty` / `unavailable` / `omit-claim` / `ignore` | What renders when the value is absent or invalid |
| `stringKey` | string or null | The `strings` template key this label attribute overrides, if any |
| `legacyName` | string or null | Pre-breaking-release name, for the migration table; the component must not observe it |

An entry's `attributes` array may be empty only if the component
genuinely observes no attributes (the current `bz-toast-stack`
shape). Under the API grammar every component carries at least its
state attributes where it has states, so an empty array on a
shipped entry is a manifest failure surfaced as such (detail spec
8.6), unless the component spec ratifies the exception and the
entry's `honesty` array records it.

### 6.2 Closed attribute types

Phase 1 froze nine types. Component specs as delivered also use
decimal ratings, plain dates, icon keys, product-art keys, and
identity strings, none of which the nine express without lying
(a rating average is not an `int`; a ship date is not an offset
datetime; an icon key is not a free `string`). Side taken: extend
the closed set to fourteen, each with one copied parser, and let
audit seat 97 ratify the extension (conflicts, C8). The set is
closed: a fifteenth type is a schema version bump.

| Type | Attribute-string syntax (strict) | Property type | Invalid renders |
|---|---|---|---|
| `string` | Any text; empty string distinct from absent where the spec says so | string or null | Per `invalidBehaviour` |
| `id` | Non-empty, no whitespace, at most 128 chars; opaque, unlocalised | string or null | Identity absent; events carry null |
| `boolean` | Presence only; any value, including the string `false`, means true | boolean | Absence is the only false form |
| `enum` | Exactly one of `enumValues`, case-sensitive | string or null | Unavailable/unknown form of the claim, never the first value |
| `int` | `^-?(0\|[1-9][0-9]*)$`, within `constraints` | integer or null | Absent form, never clamped, never 0 |
| `count` | `^(0\|[1-9][0-9]*)$` | integer or null | Absent form; 0 is a real count and renders as zero where the spec says so |
| `money-poisha` | `^(0\|[1-9][0-9]*)$` — integer poisha, no sign, no decimal point, no grouping separators, no currency symbol | integer or null | Price unavailable, never 0, never free |
| `decimal` | `^-?[0-9]+(\.[0-9]+)?$`, within `constraints` (rating average 0 to 5) | number or null | Absent form |
| `url` | Relative URL, or absolute `https` URL; no script schemes, no data URIs in photo paths, no protocol-relative URLs | string or null | Fall-through form (title becomes open-intent button; image falls through the media chain) |
| `datetime` | ISO 8601 with explicit offset (`Z` or `+06:00` form); offsetless is invalid | string or null | Freshness/derivation does not happen; no client-clock substitution |
| `date` | `YYYY-MM-DD`, real calendar date | string or null | Absent form |
| `icon-key` | A key in the icon manifest, exact match | string or null | Generic fallback icon, captioned in showcase fixtures |
| `art-key` | A key in the closed `prod-` vocabulary | string or null | `prod-generic` or no-photo form per spec, always disclosed |
| `json` | JSON text parsing to the declared schema (7.2 shape) | structured value or null | Empty state; empty array/object honoured as a real value |

`constraints` is null or an object with only these keys, each
optional: `min`, `max` (numbers, for `int`/`count`/`decimal`/
`money-poisha`), `maxLength` (positive integer, for `string`/
`id`), `maxItems` (positive integer, for `json` arrays — the
attribute JSON payload cap Phase 1 requires in the manifest).
Constraints narrow a type; they never widen it, and a constraint
that contradicts the type syntax (a negative `min` on
`money-poisha`) fails validation.

Money naming is part of the type: a `money-poisha` attribute's
name ends in `-poisha`, its property ends in `Poisha`, and event
detail keys carrying money end in `Poisha` with a sibling
`currency` key (section 9.2). Legacy taka-float attributes
(`price`, `old-price`, `subtotal` in the current registry) do not
survive the breaking release and appear only as `legacyName`
values.

### 6.3 Defaults: none, presentational, mechanical, policy

`default: {kind, value, rationale}`:

- `kind: "none"` — `value` must be null, `rationale` must be
  null. Absent or invalid renders the `invalidBehaviour` form.
  This is the default for every data-bearing attribute: no default
  name, price, rating, seller, stock state, sponsor, image,
  selection, or count, in the component or in fixtures presented
  as real.
- `kind: "presentational"` — geometry or presentation choice with
  a safe resting form (`kind: grid`, heading level 3, size `md`).
  `value` is the attribute-string form; `rationale` null.
- `kind: "mechanical"` — machinery the host should not have to
  repeat (`currency: BDT`, theme `system`, motion `system`,
  numerals locale-derived — the last recorded as
  `value: "locale-derived"` with the derivation in `description`).
- `kind: "policy"` — a host-policy threshold with a shipped
  resting value (low-stock threshold 5). `rationale` is required
  `{en, bn}` stating why the resting value is honest (for example:
  the threshold only derives a "low" label from an exact count;
  it asserts no stock fact). Policy is the narrowest gate: a
  default that asserts a fact about the world is data, and data
  defaults do not exist. Audit seat 97 ratifies each `policy`
  default by name; the validator lists them all in the CI summary
  so the set can never grow quietly.

Boolean attributes: `default` is always `{kind: "none", ...}`;
absence is false, presence is true, and there is no third form to
default to. Enum attributes with a presentational/mechanical
default must include the default in `enumValues`. A required
attribute must have `kind: "none"` — required with a default is a
contradiction the schema refuses to store.

### 6.4 Sensitivity on attributes

`sensitivity` on an attribute entry is the literal string
`"public"`. The field exists so the rule is checked, not assumed:
Class D values (OTP code, phone, address, search query, coupon
code, payment identifiers) are never reflected to attributes
(Phase 1 privacy contract), so a Class D attribute cannot be
declared, and the extractor additionally fails any shipped
component that reflects a property whose manifest entry is Class D
(section 15). Host-fed Class D display data (a masked destination
label) is public by construction — the host masks before feeding —
and its `description` must say so.

## 7. Properties, methods, form association, strings, error codes

### 7.1 Property entry (closed field set)

| Field | Type | Rule |
|---|---|---|
| `name` | camelCase string | Unique within entry; for attribute-backed properties, the camelCase of the attribute name |
| `type` | `string` / `boolean` / `integer` / `number` / `money-poisha` / `enum` / `array` / `object` / `strings-catalog` | JS-side type |
| `access` | `read-write` / `read-only` / `write-only` | Read-only for derived values (a floored percent); write-only only for Class D sinks |
| `attribute` | attribute name or null | Non-null iff this property backs an attribute |
| `enumValues` | array or null | Required iff `type` is `enum`; must equal the attribute's where both exist |
| `schema` | structured schema or null | Required for `array`/`object`; 7.2 |
| `default` | `{kind, value, rationale}` as 6.3 | `value` is the JSON value, not the attribute string |
| `sensitivity` | `public` / `class-d` | Class D rules 7.1.1 |
| `description` | `{en, bn}` | Structured properties summarise their schema and state the no-data-default rule |

Every attribute has exactly one property entry whose `attribute`
names it, with pre-upgrade property capture in the component
(Phase 1 grammar). Property-only entries (`attribute: null`) are
for structured data the host sets as objects, the `strings`
catalog, derived read-only values, and Class D sinks. A property
whose name collides with a method name, or with a private-internal
naming pattern (leading underscore), fails validation: private
internals are not API and never appear in the manifest.

#### 7.1.1 Class D properties

A `sensitivity: "class-d"` property: has `attribute: null`; is
never reflected; never appears in `example`, presets, snippets, or
URLs; gets no generated control on the detail page (a preset
scenario supplies fictional data, and the control panel shows a
read-only row naming the preset, as for structured data); and is
`write-only` unless the component spec ratifies read access for
the host that supplied it. The OTP code is the limiting case and
the model: no `value` attribute, no `value` getter, received once
in the complete/submit event detail, cleared by a `clear()`
method. Where a component spec gives the host no property at all
for a Class D value, the manifest records no property either —
absence in the manifest is the documentation.

### 7.2 Structured-data schema shape

For `json` attributes and `array`/`object` properties, `schema`
is `{kind: "array" | "object", fields: [...], maxItems}` where
each field is `{name, type, required, enumValues, sensitivity,
description}` with `type` from the property type set plus `id`,
`url`, `icon-key`, `art-key`, `datetime`, `date`, and nested
`array`/`object` to a maximum depth of 2. Field-level sensitivity
applies: a structured field carrying a phone number inside an
address object is `class-d` even though the object property is
host-supplied, and such a schema may only ride a property, never
a `json` attribute (attributes are public by 6.4, so a `json`
attribute whose schema contains a Class D field fails validation
— this is how address data is forced property-side). Icon-typed
fields inside structured data validate against the icon manifest
exactly as `icon-key` attributes do; raw SVG or a non-key value
in demo data, snippets, or defaults fails.

### 7.3 Methods

`methods: [{name, signature, returns, sensitivity, description}]`.
`signature` is a compact string in a fixed grammar
(`clear()`, `push(options: object): string`, `show()`,
`focus()`), validated by pattern, rendered verbatim in the detail
properties table as a row of type "Method" (detail spec 8.3; no
separate methods table). Methods are the minority API: hosts drive
components through attributes and properties and listen for
events. A method that returns a Class D value is banned outright —
Class D leaves a component only through its declared intent event,
once. `focus()` delegating to an internal control is the one
method every interactive component may declare without further
justification.

### 7.4 Form association

`formAssociated` is a boolean, required for every entry, stated
plainly on the detail facts row ("Form-associated: No" is
documentation, not a gap to hide). True requires the component to
implement the full contract (attachInternals, setFormValue,
setValidity anchored internally, reset/disabled/restore
callbacks) and the extractor verifies `static formAssociated`
agrees. The ten form components Phase 1 names are the expected
true set; a true outside a form-family spec, or a false inside
one, is flagged in the CI summary for audit, not silently
accepted. Form value sensitivity follows the value: an OTP form
value is the complete code only, empty while incomplete, and the
manifest records that in the relevant property or method
description, because the form value is a Class D carrier hosts
must handle as one.

### 7.5 Template strings

`strings: [{key, placeholders: [], description: {en, bn}}]` — the
template keys the component consumes from the `strings` property
catalog (string tiers: catalog, then label attributes, then
built-in English defaults). Keys are kebab-case, prefixed
`label-` for accessible-name and visible-label templates.
`placeholders` names the named placeholders the whole template
carries; singular/plural are template choices through plural
rules, never string surgery, so a key whose English needs both
forms declares both placeholder sets in its description. A label
attribute's `stringKey` must resolve to an entry here. The
validator checks every key the component reads appears here and
every key here is read (bidirectional, section 15), because an
undocumented template key is an untranslatable string waiting to
ship.

### 7.6 Error codes

`errorCodes: [{code, consequence: {en, bn}}]` — structured,
locale-independent codes the component can surface through its
`error` attribute or error events. Codes are kebab-case and never
change when copy or language changes. `consequence` states the
money/stock/order effect and the exact next action; a code with no
consequence words is a host defect the showcase validator flags,
so the manifest requires the words up front. The `error`
attribute (section 16.2) is type `string` with its valid values
exactly this array's codes; the validator cross-checks the two,
which gives enum-like strictness without forcing every error
surface into an enum attribute whose values differ per component.

## 8. Slots

`slots: [{name, required, fallback, fallbackDescription,
contentKind, description, keyboardNote}]`:

- `name` is a named slot, kebab-case, unique within entry. There
  is no default slot in this library (Phase 1: named slots only).
  The detail spec's slots table naming a default slot "(default)"
  is superseded: a component whose spec describes default-slot
  content names it (`content`, `items`, `media`) in its manifest
  entry and its template, at the breaking release (conflicts, C4).
  The validator fails a template containing an unnamed `<slot>`
  and an entry declaring `name: "default"` or `""`.
- `required` boolean. Required slots are always populated by
  presets and get no show/hide toggle on the detail page;
  optional slots get the toggle where the preset declares fixture
  content.
- `fallback`: `none` / `text` / `component-state`, with
  `fallbackDescription: {en, bn}` stating what renders when the
  slot is empty. "Nothing" is a valid explicit answer; a blank is
  not. Where the fallback chain is the point (media slot over
  photo attribute over art key over no-photo), the description
  states the chain.
- `contentKind`: `text` / `interactive` / `component` / `media` /
  `actions` — the expected content kind, which is also a keyboard
  decision: `keyboardNote: {en, bn}` or null states the tab-order
  consequence of slotting interactive content, required non-null
  when `contentKind` is `interactive` or `actions`. Slot content
  can never displace honesty furniture (sponsored chip, disclosure
  chip, wishlist toggle on the product card); where a spec draws
  that line, `description` states it.
- Slotted content in presets and examples is fixture markup from
  scenario modules, fictional and labelled; the manifest records
  only that a preset supplies the slot (through its scenario), not
  the markup.

## 9. Events

### 9.1 Event entry (closed field set)

| Field | Type | Rule |
|---|---|---|
| `name` | literal `bz-<entity>-<verb>` | Grammar 9.2; literal names only, dynamic construction hard-fails extraction |
| `description` | `{en, bn}` | When it fires, ordering against paired events, no-op suppression |
| `cancelable` | boolean | True only where the host may veto, 9.2 |
| `vetoMeaning` | `{en, bn}` or null | Required iff `cancelable`; states what preventing the event keeps true |
| `bubbles` | literal `true` | Uniform mechanics; any other value fails schema validation |
| `composed` | literal `true` | As above |
| `noOpSuppressed` | literal `true` | An interaction that changes nothing emits nothing, everywhere |
| `ordering` | `{after: [event names], before: [event names]}` | Paired-emission ordering, names must resolve within the entry or its family |
| `neverLog` | boolean | Must equal "any detail key is Class D", 9.3 |
| `detail` | array of detail-key entries | 9.2; may be empty only for pure lifecycle facts with identity in the name's entity |

`bubbles` and `composed` are stored as literal-true fields rather
than omitted, so the detail events table caption ("All events
bubble and are composed") is generated from data and a deviating
component is a validator failure, not a table footnote.

### 9.2 Name grammar and detail schema

Name grammar: `bz-` + entity + `-` + verb, where entity is the
component slug or a domain entity the component acts on (`cart`,
`wishlist`, `otp`, `verification`, `product`, `restock`), and
verb is the final hyphen token, from the closed verb list:
`change`, `toggle`, `select`, `open`, `close`, `dismiss`,
`submit`, `cancel`, `request`, `complete`, `add`, `remove`,
`apply`, `clear`, `vote`, `subscribe`, `unsubscribe`, `retry`,
`expire`, `end`, `action`, `activate`, `search`, `sort`,
`navigate`, `load`, `error`. The list is versioned
(`verbListVersion`); adding a verb is a schema change reviewed
like one, because 41 ungrammatical event names is the disease
this manifest exists to cure. Click-shaped names
(`bz-cart-click` in the current registry) do not survive: the
event names the intent, not the input device, and keyboard
activation emits the same event as pointer activation.

Detail keys: `[{key, type, required, enumValues, sensitivity,
description}]`, `type` from the property type set plus `id`.
Rules:

- Identity first: where the component has identity attributes
  (role `identity`), the first detail keys are those identities in
  attribute order, camelCase (`productId`, `variantId`,
  `sellerId`), unlocalised, null where absent. Identity is echoed
  in every payload; a host never has to guess which entity an
  intent concerns. Exceptions are declared, not assumed: an event
  whose payload is a Class D value alone (`bz-otp-complete`:
  `{code}`) or a component-owned id (`bz-toast-action`:
  `{toastId}`) states the exception in its `description`.
- Change events carry `value` and `previousValue`, in that order,
  after identity. Toggle events are change events. Quantity-change
  payloads are unified across emitters (cart line item and
  quantity stepper emit the same detail shape for the same fact).
- Money in payloads is integer poisha in a `*Poisha` key of type
  `money-poisha`, plus a sibling `currency` key of type `enum`
  with values `["BDT"]`. Legacy float money in payloads is
  deprecated at the breaking release and absent from the manifest.
- Lifecycle facts carry `reason` and/or `origin` enum keys where
  the spec defines them (drawer close reason, product-open
  origin); the enum values are closed in the entry.
- No detail key carries a localised string, a display name the
  host already knows, or user data beyond the identities, amounts,
  and Class D values the spec names. Payload minimisation is
  checked by review against this rule and by the sensitivity
  fields mechanically.
- `cancelable: true` only where the host may veto: toggle, vote,
  dismiss, drawer-close, submit, and their spec-ratified kin
  (verification cancel). A cancelable event's `vetoMeaning` states
  the kept-true state ("a host that prevents it keeps the previous
  saved state with no visual patch") and the host's confirm-or-
  roll-back obligation through the controlled attribute.
- Renames happen only at the breaking release, recorded in
  `legacyNames.events`; side-effecting intents are never
  dual-emitted under old and new names.

### 9.3 Class D in events

A detail key with `sensitivity: "class-d"` makes the event
`neverLog: true` (the validator checks the equality both ways).
Never-log events: emitted once at intent, never per keystroke
(OTP change emits filled length only; the code rides the complete
and submit events only); redacted in the showcase event log to
`{code: "[redacted]"}` form per key; excluded from any readout,
toast, title, URL, and storage in the showcase; and documented on
the detail page with the never-log warning beside the event, in
both languages. The address-submit event is the only phone/address
carrier in the library; any other event declaring a Class D key
must be ratified by name in audit (the validator lists all
Class D detail keys in the CI summary, as with policy defaults).
Search-query events are Class D by class even where the host may
choose to put the query in its own URL; the manifest marks the
key, the host decides, the library never logs.

## 10. Tokens and icons consumed

### 10.1 Tokens

`tokens: [{name, role: {en, bn}}]`, sorted by name. `name` is a
semantic `--bz-*` token from the canonical token inventory; the
manifest never carries values (values live in the colour
foundations; the token manifest is the one file permitted colour
literals). `role` states the token's job in this component
("Selected ring", "Sale fill") for the detail tokens table. Only
tokens the component's alias block consumes appear; the extractor
reads the alias block and compares both directions, and unused
aliases and primitive `--bz-p-*` references already fail under
Phase 1 token law. A host overriding a token the component does
not consume changes nothing, and this table is how they know.
Token-name or token-count disagreements between seats are settled
by seat 85 inside the semantic cap of 52; the manifest consumes
the settled names and invents none.

### 10.2 Icons

`icons: [{key, usage: {en, bn}}]`, sorted by key. `key` is a key
in the icon manifest (namespaces `core` implicit, `cat-`, `pay-`,
`empty-`, `prod-`, `promo-`, `trust-` per the icon seats and
batch-2 rulings: `categories` canonical, `close` canonical and
`x` removed, tray-style `share`, `error-cross` outline only).
For shipped entries the set equals the embedded icon subset the
extractor finds, hash-compared against the icon manifest;
unknown key, body mismatch, unused embedded icon, or undeclared
alias fails (Phase 1 icon conformance). `usage` states where the
component draws the key, for the foundations icons page
used-by data and for reviewers checking the filled-variant and
RTL-flip registries. Icon-typed attribute values, structured-data
icon fields, demo data, and snippets validate against the same
manifest; there is no emoji or glyph fallback anywhere in the
system — the current registry's emoji icon values in category and
navigation snippets are exactly what this field replaces.

## 11. States, presets, example, controlled bindings, interactions

### 11.1 States

`states: [{id, label: {en, bn}, kind, scenarioId, presetId}]`:

- `id` kebab-case, unique within entry. `kind` is one of the
  demo-data scenario kinds: `typical`, `edge`, `empty`, `error`,
  `loading`, `long-text`, `rtl`. Context states (dark, Bangla,
  numerals, reduced motion, forced colours) are global toggles
  over the same scenarios, never separate states.
- `scenarioId` references a scenario in the demo-data modules;
  the states gallery cell renders that scenario. A state added to
  a component spec without a manifest entry fails CI, and a
  manifest state whose scenario does not resolve fails generation.
- `presetId` is the preset that reaches this state, or null where
  the state is gallery-only. Gallery cells equal manifest states,
  one to one (detail spec acceptance A8); presets are the curated
  subset, at most 12, and a component with more fixture states
  shows its 12 most instructive as presets and the rest in the
  gallery. The cap is a curation forcing function, recorded here.
- Coverage floor for shipped entries: at least one `typical`, at
  least one of `empty`/`error`, at least one of
  `loading`/`edge`. Error states use invalid values a real host
  could send, captioned as invalid-data fixtures, so the
  component's refusal reads as designed behaviour.

### 11.2 Presets

`presets: [{id, label: {en, bn}, scenarioId, isDefault,
simulated}]`:

- `id` kebab-case, unique within entry, stable: it rides the
  detail URL (`preset=<preset-id>`), so renaming an id breaks
  shared links and is treated like renaming an attribute.
- `label` names the state, not the data ("Out of stock", not a
  product name). Labels localise; ids never do.
- `scenarioId` resolves in the demo-data scenario modules, which
  own the entity references, overrides, and the atomic
  attribute/property/slot assignment. The manifest preset carries
  no assignments (D6). Scenario overrides are captioned in the
  scenario, never mutate the catalogue, and the fictional-data
  disclosure rides every surface that renders a preset.
- Exactly one preset per shipped entry has `isDefault: true`;
  it is the initial stage state and the unknown-preset fallback
  (with the not-found caption, never silent substitution).
- `simulated` is null, or `{timingMs, canFail, caption: {en,
  bn}}` where a preset fakes a host response. The word
  "Simulated" appears in the label or caption, the timing is
  fixed and disclosed, and a simulation that can fail says so
  before it runs. Loading presets resolve on their captioned
  timing to content, empty, or error — never an indefinite
  spinner — and a failure variant exists wherever a success
  variant does.

### 11.3 Example (the canonical snippet source)

`example: {presetId, attributes: [{name, value}], slots:
[{name, fixtureId}], properties: [{name, value}]}` or null for
proposed. The example is the one canonical usage the home
quickstart, the detail code block, and the README all render from;
nobody hand-types a snippet anywhere. Rules:

- Attribute values are attribute-string forms, validated against
  the declared type, enum values, icon/art keys, and money syntax
  at generation time. An example that would render the unavailable
  form fails CI; the canonical example must be a working,
  honest usage.
- Attributes appear in manifest order in the generated snippet.
  Property assignments render as property-assignment form in the
  snippet's script block, never as fake attributes. Slot content
  renders from the named scenario fixture, fictional and labelled
  where the surface requires disclosure.
- No Class D value, no emoji, no external URL, no real-looking
  complete phone/order/tracking identifier, no invented claim
  (a discount percent in an example must derive from its own
  poisha figures under the price grammar). Demo arithmetic in
  examples is exact and validator-checked.
- If the generated snippet exceeds the home code region's line
  budget, the example is shortened in the manifest, not scrolled
  or truncated on the page (home spec section 5).

### 11.4 Controlled bindings

`controlledBindings: [{event, target, detailKey}]` — the
controlled-state contract in data: when the component emits
`event`, a correct host applies `detail[detailKey]` to the
attribute or property named by `target` (an attribute name or a
property name, distinguished by which array it resolves in). The
detail playground, acting as host, applies exactly these bindings
and updates the matching control; where no binding exists for a
change event, the playground caption states the host-controlled
fact instead of letting the component look broken. The component
itself never mutates its controlled attributes; user action emits
intent, the host feeds new values. A binding whose event, target,
or detail key does not resolve fails validation.

### 11.5 Interactions (browser-check declarations)

`interactions: [{id, presetId, action, target, expectEvent,
expectDetailKeys}]` — the manifest declarations the browser-check
matrix derives its controls from, so a new component cannot ship
unexercised (Phase 1 validator law). `action` is from a closed
set (`activate`, `toggle`, `select`, `type`, `clear`, `open`,
`close`, `dismiss`, `submit`, `step-up`, `step-down`, `navigate`);
`target` names the control by its accessible-name template key or
label string key, never by a CSS selector into shadow DOM (the
check drives the component as a user does); `expectEvent` is a
declared event name or null; `expectDetailKeys` lists the detail
keys the check asserts, validated against the event's schema,
with Class D keys asserted for presence and redaction, never for
value in logs. Each interaction asserts the declared event fires
once, with schema-valid detail, and focus is preserved or lands
where the accessibility entry says. Shipped entries declare at
least one interaction per event that a user action can emit;
lifecycle-only events are covered by preset mounting.

## 12. Guidance, honesty, accessibility, known limits, related

### 12.1 Guidance (do/don't)

`guidance: [{id, rule: {en, bn}, doScenarioId, dontScenarioId,
consequence: {en, bn}}]`. Pairs come from the component spec's
honesty and misuse rules. The do and don't panels render live
mini-fixtures from the referenced scenarios (fictional data,
charter-labelled; a don't about fake discounts uses figures that
prove the point without asserting a real claim), or, where a live
fixture would mislead, the scenario carries caption-only content
and the panel renders the caption. `consequence` states what goes
wrong, in one sentence, both languages.

Minimum one pair per shipped entry, or `guidanceNone: {reason}`
stating plainly that no known misuse pattern is recorded yet.
Invented guidance is the documentation form of fabricated
defaults; an honest empty with a reason beats a strawman don't.
`guidance` non-empty requires `guidanceNone: null`, and vice
versa; the schema refuses both-at-once and neither.

### 12.2 Honesty entries

`honesty: [{claim: {en, bn}, gate: [names]}]` — the claims this
component makes only under stated conditions, rendered on the
detail page as the honesty-notes list. `gate` names the
attributes, properties, or events that gate the claim (for
example: percent tag gated on `reference-kind` being
`lowest-30d`; free delivery gated on `delivery-reason`). Every
name in `gate` must resolve in the entry. These lines are
generated from the manifest, reviewed by the honesty-copy audit;
the template writes none of them. An empty array is permitted
only where the component makes no conditional claim, and the
detail page then renders the closed-set empty sentence.

### 12.3 Accessibility entries

`accessibility: [{area, note: {en, bn}}]`, non-empty for every
entry. `area` is closed: `structure`, `keyboard`, `names`,
`announcements`, `targets`, `motion`, `forced-colors`, `rtl`.
Notes are structured entries, not prose paragraphs: the keyboard
pattern (one tab stop per composite, arrows inside, commit keys),
the accessible-name template (referencing `strings` keys), live-
region behaviour, minimum target sizes where they exceed the
44px floor, and component-specific RTL facts (phone and OTP
groups stay LTR by design). Generic system facts (the double
focus ring, forced-colors vocabulary) are foundations content and
are not repeated per component; an entry records only what is
true of this component beyond the system defaults, plus any
deviation, which audit must ratify.

### 12.4 Known limits

`knownLimits: [{limit: {en, bn}, workaround: {en, bn} or null}]`.
Mandatory field, may be empty. An empty array renders "No known
accessibility limits are recorded. This is a statement about our
records, not a conformance claim" (detail spec 10.2) — the
manifest never generates a conformance badge, score, or
certification claim. Limits include honest capability limits
beyond accessibility where a host would otherwise discover them
by failure (monospace-cell non-ASCII rendering, IME behaviour,
hover placement), each with the workaround or an explicit null.

### 12.5 Related

`related: [tag, ...]`, ordered, at most 6, no self-reference,
every tag resolves to an entry. Related means "used with or
confused with", curated in the manifest; algorithmic same-group
filler is banned — if the list is short, the section is short.
Reciprocity is not required (the card points at the drawer more
than the reverse), but the validator reports one-way links in the
CI summary so curation gaps are visible. Same-family tags are
expected in each other's related lists unless the spec says
otherwise; absence is reported, not failed.

## 13. Preview and size tier

### 13.1 Preview

`preview: {schematic, schematicVariant, liveEligible, stage}`:

- `schematic`: one of the index spec's closed 18 primitive keys
  (`header-bar`, `rail-chips`, `breadcrumb-line`, `bottom-nav`,
  `footer-columns`, `search-field`, `filter-panel`, `toolbar-row`,
  `banner-band`, `product-card`, `price-line`, `gallery-stage`,
  `option-chips`, `stepper-row`, `form-fields`, `radio-cards`,
  `timeline-steps`, `message-stack`). Exactly one per entry;
  adding a primitive requires showing no existing key reads as the
  component's shape at card width, ratified by audit.
- `schematicVariant`: a second key from a closed set capped at 12,
  or null. The set is owned by the index applier; this spec
  requires only that it be closed, enumerated in `groups.json`'s
  sibling `manifest/preview.json` at first use, and validated.
  (Seat 85/97 confirm the set; conflicts, C6.)
- `liveEligible`: boolean. False is mandatory for overlay
  components whose truth is a modal state, page-chrome components
  that would nest a second header or footer inside a card, and
  time-driven components (index spec 7.3 names the current set).
  Proposed entries are never live-previewed regardless of this
  flag; the flag records eligibility once shipped.
- `stage: {defaultWidthPx, fullBleed, sticky}` — the detail
  stage's default container width for this component (an integer
  from the closed width set the detail spec defines; the stage is
  at real container width, never scaled), whether the component
  is full-bleed in the stage, and whether the stage scrolls in
  flow because the component is itself sticky. Stage width and
  preset are page state, not preferences, and do not persist
  across components.

### 13.2 Size tier

`sizeTier`: `s`, `m`, or `l`, mapping to the Phase 1 per-file
deterministic-gzip budgets: `s` at most 2,600 bytes, `m` at most
3,500 bytes, `l` at most 4,500 bytes, measured by the validator
with fixed gzip settings (level 9, zero mtime) on the single
component file. The tier is assigned in the manifest, displayed
on the detail page as a neutral budget fact ("Size tier M", no
"lightweight" adjective), and measured in CI; a file over its
tier fails, and the fix is shrinking the file or re-tiering with
audit ratification recorded in the commit, never a silent budget
raise. Library total (100 KB gzip) and route budgets are sums the
validator reports from the same measurements.

Component specs that state other figures (a 4 KB file, a 7.5 KB
pair, an 11 KB trio) are stating planning estimates; the manifest
tier is the enforceable budget, per file. Pair and trio budgets
remain spec-level guidance checked in review, not manifest
fields, because the schema has one job per field and a second
budget shape would drift against the first (conflicts, C7). A
spec whose honest size needs more than `l` is a scope problem for
audit seat 97, not a fourth tier invented by an applier.

## 14. Generation versus authoring

The boundary in one table. "Authored" means a human writes it in
the entry and review judges it. "Extracted" means the validator
reads it from the component file and compares. "Generated" means
a projection or page fact computed from entries, never stored.

| Fact | Authored | Extracted | Generated |
|---|---|---|---|
| Tag, file, group, order, family, status, since | yes | tag/file existence checked | counts, new state |
| Name, purpose, keywords | yes | — | search terms, card text |
| Attribute names | yes | observedAttributes compared | index name list, control panel |
| Attribute types, defaults, descriptions | yes | parser presence spot-checked by fixtures | API table, controls, snippet validation |
| Property/method names | yes | declarations compared | API table |
| Slot names | yes | template compared | slot toggles, API table |
| Event names, detail keys | yes | literals compared | event log subscriptions, API table |
| Cancelable, ordering, sensitivity | yes | dispatch options compared where literal | redaction, never-log warnings |
| Token names | role authored | alias block compared | tokens table, swatches |
| Icon keys | usage authored | embedded subset + hashes compared | used-by data |
| States, presets | ids, labels, scenario refs | — | gallery cells, preset row, URL state |
| Example | assignments authored | — | snippet text everywhere it appears |
| Guidance, honesty, accessibility, limits | yes | — | detail sections |
| Related | yes | — | related cards |
| Size tier | assigned | gzip measured | tier badge, budget report |
| Schematic, preview, stage | yes | — | index card stage, detail stage |
| Legacy names | yes | absence from code checked | migration table |

Two corollaries. First, nothing a visitor reads is authored in
showcase code: if a fact appears on a page, it came from an entry
or a groups/strings catalog, so mutating the entry mutates the
page and nothing else (detail spec acceptance A2). Second,
nothing mechanical is authored twice: an applier who renames an
attribute edits the component and the entry in one commit, and
CI proves the two agree; the projections follow by regeneration.

## 15. Bidirectional validation (drift fails CI)

Rules are numbered for the validator seat and for acceptance
fixtures. Every rule has a positive fixture (a valid entry that
passes) and a negative fixture (a mutation that fails) run against
the validator itself every CI run, per Phase 1 fixture law. A
rule that cannot fail is not a rule.

Schema and catalogue (S):

- S1. Every entry parses as JSON, has exactly the closed field
  set at every nesting level, and every required field is present
  with the right type. Unknown field, missing field, wrong type:
  fail, naming file and field path.
- S2. Tags unique; slugs equal tag minus prefix; `order` unique
  within group; group keys exactly the nine; family rules (4.4)
  hold; related tags resolve, no self, at most 6.
- S3. Status/disk agreement both directions: shipped entries
  equal the set of files in `components/`; proposed entries have
  no file; every component file has exactly one entry. (This
  generalises the current validator's registry count check.)
- S4. Every `{en, bn}` pair complete; Bangla contains Bangla
  script; length caps hold (summary 110, body 360, statusNote
  60); banned-copy and emoji scans clean over every string in
  every entry and projection.
- S5. Keywords: counts per locale, script rules, no shadowing of
  any tag, slug, attribute, or event name in the catalogue.
- S6. Scenario references resolve: every `states[].scenarioId`,
  `presets[].scenarioId`, guidance scenario id, and example slot
  fixture id exists in the demo-data modules; every scenario in
  the demo-data matrix is referenced by at least one entry or
  pattern (orphan scenarios reported).
- S7. Preset rules: at most 12, exactly one default for shipped,
  simulated disclosures complete, coverage floor (11.1) holds.
- S8. Example validation: attribute values parse under declared
  types, enum values in set, icon/art keys in manifest, money
  syntax strict, demo arithmetic exact, no Class D, no emoji, no
  external URL.

Authored-versus-implementation, both directions (B), shipped
entries only:

- B1. Attributes: declared set equals `observedAttributes` set.
  Declared-not-observed and observed-not-declared both fail.
- B2. Properties and methods: declared public names equal
  extracted public names. A declared property with no declaration,
  or a public declaration with no entry, fails. Private
  (underscore) names are ignored by extraction and banned in the
  manifest.
- B3. Slots: declared set equals template slot set; unnamed slot
  in template fails; declared slot absent from template fails.
- B4. Events: declared names equal literal dispatch names in the
  file. Dynamic name construction fails extraction outright.
- B5. Detail keys: for each event, declared key set equals the
  extracted detail object key set at every dispatch site; spread
  into a detail object fails extraction. Identity-first order is
  checked against the declared order.
- B6. Dispatch options: where `bubbles`/`composed`/`cancelable`
  are literals at the dispatch site, they equal the entry; a
  non-literal option fails extraction (mechanics are uniform and
  written uniformly).
- B7. Tokens: declared set equals alias-block token set; no
  primitive references; no unused aliases (Phase 1 token law,
  restated as a manifest comparison).
- B8. Icons: declared set equals embedded subset; each embedded
  body hash equals the icon manifest hash for its key; unused
  embedded icon fails.
- B9. Spec transcription: every attribute and event name in the
  `spec` file's API tables appears in the entry or in
  `legacyNames`; every entry attribute/event appears in the spec
  or is recorded as a post-spec addition in the entry's honesty
  or guidance. (Checked by name, per attribute and event, never
  by tag substring — the Phase 1 README rule applied to specs.)
  The README is checked the same way against the entries.
- B10. Form association: `formAssociated` equals the extracted
  static flag; true implies the internals contract symbols are
  present.
- B11. Strings: template keys read in code equal declared
  `strings` keys; label-attribute `stringKey` values resolve.
- B12. Size: deterministic gzip of `file` within `sizeTier`
  budget; library total within 100 KB; projections within their
  budgets (2.3).
- B13. Legacy absence: no `legacyNames` attribute is observed, no
  legacy event is dispatched, no legacy category string appears
  in showcase code. Alias shims inside components are banned
  (Phase 1); this rule is the ban, checked.
- B14. Class D containment: no Class D property is reflected
  (extraction finds no attribute write of its name or value), no
  Class D key appears in any other event's detail, no Class D
  value shape appears in examples, presets, projections, or
  fixtures (fixture PII scan, Phase 1).

Generation (G):

- G1. Regenerate all projections; byte-diff against committed
  files must be empty. Corpus stamps must match the entries.
- G2. Search index generation validation (docs-search 2.6):
  Bangla titles present, keywords present, kind+id unique, hrefs
  resolve against route grammar and manifests, no term shadows an
  identifier, size budget holds.
- G3. Snippets generated from every `example` parse as HTML with
  only declared attributes, valid icon keys, and exact demo
  arithmetic.
- G4. Route payload sums from projection sizes plus component
  files stay inside shell/index/detail budgets; the per-route
  readout the shell footer shows is computed from the same sums.

Runtime complement (R), in the browser-check matrix, because
static extraction cannot prove behaviour:

- R1. Each shipped component mounts standalone (copied alone
  outside the repo tree, minimal and rich examples), defines,
  renders, zero console errors, zero network beyond the one file.
- R2. Each declared interaction fires its declared event exactly
  once with schema-valid detail (keys, types, sensitivity
  redaction in the readout), focus preserved or landing as
  declared.
- R3. Invalid attribute values from a generated fixture set
  (one per type: fractional poisha, offsetless datetime, unknown
  enum, boolean `false` string, disallowed URL scheme) render
  the declared `invalidBehaviour` form, never zero, never a
  default choice.
- R4. The detail playground subscribes to exactly the declared
  events; an emitted undeclared event surfaces as a visible
  manifest-mismatch error in the log, never swallowed.

## 16. API grammar enforcement as manifest validation

The Phase 1 grammar, restated as checks on the entry itself.
These run on proposed entries too: a proposed API that breaks the
grammar is fixed in the spec and entry before anyone builds it.

### 16.1 Types and defaults

- G-1. Every attribute type is in the closed fourteen (6.2);
  `enum` carries `enumValues`, every other type carries null.
- G-2. No data defaults: `default.kind` is `none` for every
  attribute of role `identity`, `selection`, or `data`, and for
  every `money-poisha`, `count`, `id`, `url`, `datetime`, `date`,
  `art-key`, and `json` attribute regardless of role.
  Presentational/mechanical/policy defaults appear only where
  6.3 permits, policy always with rationale, and the full policy
  list is printed in the CI summary.
- G-3. Boolean presence-only: type `boolean` implies default
  kind `none`, example is either null or the empty string
  (presence form), and no enum-like value list exists anywhere
  for it. Snippet generation emits the bare attribute name.
- G-4. Integer poisha strict syntax: type `money-poisha` implies
  name ends `-poisha`; example values and preset/example figures
  match `^(0|[1-9][0-9]*)$`. A decimal point, sign, grouping
  separator, or currency symbol in any authored money value
  fails. The same syntax binds event detail examples and demo
  data the manifest references.
- G-5. Invalid renders unavailable/empty: `invalidBehaviour` is
  declared for every attribute, and `ignore` is permitted only
  for label/config attributes whose absence is genuinely
  invisible; a data attribute may not declare `ignore`.

### 16.2 Naming

- G-6. Selection is `value`: an attribute of role `selection` is
  named `value`, or `<thing>-value` where the component has more
  than one selection. No `selected`, `current`, `active`, or
  `chosen` attribute names. (The current registry's `active` on
  the bottom nav and `step` on the timeline are legacy names.)
- G-7. Identity is `<entity>-id`: role `identity` implies type
  `id` and a name ending `-id`; the property ends `Id`; event
  detail identity keys match. No bare `id` attribute (the host's
  element id is the host's), no identity smuggled into `name`.
- G-8. State names are exact: `disabled` (boolean), `loading`
  (boolean), `error` (string code, values from `errorCodes`).
  No `is-disabled`, `busy`, `pending` as a whole-component state
  name, or `error-code` — specs that wrote `error-code` rename
  to `error` at the breaking release, recorded in `legacyNames`
  (conflicts, C9). Scoped pending states keep scoped names
  (`wishlist-pending`, `resend-pending`) and are role `state`
  booleans; the unscoped names are reserved for whole-component
  state so a host learns one trio.
- G-9. `kind` names the kind enum: an attribute named `kind` is
  type `enum` describing what kind of thing the component
  instance is; conversely a component-kind enum is named `kind`,
  not `type`, `variant`, or `mode`. Claim-state enums are
  `<claim>-state` (`price-state`, `stock-state`,
  `delivery-state`); geometry enums are `kind` or a scoped name
  the spec ratifies (`action` on the product card). `variant` as
  an attribute name is banned library-wide (product-variant
  confusion); the current skeleton `variant` attribute is a
  legacy name for `kind`.
- G-10. Label attributes are `<thing>-label` or `label`;
  heading attributes are `heading`/`subheading`; no `title`
  attribute (it collides with the global HTML attribute's
  tooltip semantics), no `placeholder` without a visible label
  story in the accessibility entries.

### 16.3 Properties, slots, events, Class D

- G-11. Property for every attribute: exactly one property entry
  per attribute, name the camelCase of the attribute name, type
  compatible per the 6.2 table, enum values equal where both
  exist. Reflection is declared per attribute and is false for
  structured (`json`) attributes whose property is the real API.
- G-12. Named slots only (section 8); slot names kebab-case, no
  `default`, no empty string.
- G-13. Event grammar (9.2): name shape, closed verb list,
  identity-first detail, change carries `value`/`previousValue`,
  money poisha plus currency, cancelable only with veto meaning,
  `neverLog` equals Class D presence.
- G-14. Class D property-only: sensitivity `class-d` appears only
  on properties, structured fields inside property schemas, and
  event detail keys; never on an attribute, never reflected,
  never in example/preset/snippet/URL. A `json` attribute schema
  containing a Class D field fails; the data moves to a property.
- G-15. Controlled state: every change/toggle event either has a
  `controlledBindings` entry or its description states why the
  component is uncontrolled for that fact. The component never
  mutates its own controlled attributes; that is behaviour, but
  the manifest makes the contract enumerable so the playground
  and the browser check can act as correct hosts.

## 17. How the showcase consumes the manifest

One entry, five readers. No reader parses component files at
runtime; no reader invents a value for a missing field — a missing
required field is a CI failure, not a runtime fallback.

### 17.1 Component detail (detail spec sections 3-11)

Reads the detail chunk for the tag. Title block: `name`,
`purpose.body`, group label from `groups.json`, size-tier badge
from `sizeTier`, facts row computed from array lengths plus
`file` and `formAssociated`. Playground: preset row from
`presets` (labels localised, ids in the URL), stage from
`preview.stage`, control panel generated from `attributes` and
scalar `properties` in manifest order under `controlGroup`
headings, one control per closed type per the detail spec's
control table (boolean checkbox, enum select with explicit
absent option, money text input with exact taka-equivalent hint,
json and Class D as read-only preset rows), host updates applied
through `controlledBindings`. Event log: subscribes to exactly
`events`, renders detail keys in declared order, redacts Class D
keys, chips cancelable events, surfaces undeclared emissions as
manifest mismatch. Code block: generated from `example`. States
gallery: one cell per `states` entry. API tables: attributes,
properties (methods as rows), events, slots, tokens, all in
manifest order with the detail spec's fixed column sets; empty
subsections render the closed-set empty sentence. Guidance,
honesty, accessibility, known limits: sections 12.1-12.4
rendered as structured entries. Related and prev/next:
`related`, then manifest order within group. A field the schema
does not define cannot appear on the page; behaviour the manifest
cannot express is a schema bug (section 1), not page prose.
Proposed entries have no detail route in v1 (index cards link to
the spec; search sends proposed results to the index); the full
schema on proposed entries means a future spec-mode detail page
needs no schema change.

### 17.2 Components index (index spec sections 3-10)

Reads the index projection only — no demo fixtures, no
descriptions, no guidance in the index payload. Cards from `tag`,
`name`, `purpose.summary`, `group`, `status` (plus derived `new`
from `since`), `statusNote`, `schematic`/`schematicVariant`
stage, `preview.liveEligible` gating the live-preview button
(shipped only, component file and preset chunk dynamically
imported on request, never prefetched). Group sections, filter
chips, and jump rail from the nine groups in order; within group,
manifest order. Search and filters run client-side over the
projection: name, Bangla name, purpose, keywords in three
locales, attribute names, event names, group labels. Every count
on the page — total, shipped, proposed, per-group — is computed
from the projection at render; the honesty grep for a literal
shipped count outside the manifest (index spec section 10) is
part of acceptance. With JavaScript disabled the index is a
readable list generated from the same projection at build time;
with the projection failed, an honest error with retry, never a
silently empty page.

### 17.3 Docs search (docs-search spec sections 2-3)

The generator reads the index projection (which carries every
field docs-search section 2.3 requires of the component manifest:
tag, name, Bangla name, purpose summary both languages, group,
status, keywords, attribute names, event names) alongside the
icon, token, foundations, and pattern manifests, and emits
`showcase/search-index.js` with component entries whose `terms`
carry keywords plus marked attribute/event names, `meta` carrying
group and status, and `href` to the detail route (shipped) or the
components index (proposed). This spec adds no field for search;
search reads the same manifest the index reads, so the two
surfaces cannot disagree about a component. Synonyms are manifest
data, never generated; generation fails on a missing Bangla title
or missing keywords and names the entry.

### 17.4 Home (home spec sections 5-6)

Reads the index projection and `groups.json`. Family cards are
the six home rollups over shipped entries only, counts generated,
zero-count families omitted with the intro count regenerated,
card target the index filtered to that family (the filter value
is the rollup key; the index resolves it to its member groups
through the same mapping, so a home family link and an index
group filter can never disagree about membership). The
quickstart snippet is generated from the featured component's
`example` — the manifest's canonical example, validated per S8 —
and the live mini-storefront demo mounts real components fed by
demo-data scenarios, with the event name in its readout taken
from the manifest's real event for that component. No download,
star, or testimonial numbers anywhere; no token or icon count
unless generated from the token table and icon manifest.

### 17.5 Shell (shell spec sections 3, 7)

Sidebar and drawer navigation read `slug`, `tag`, `name`,
`group` from the index projection, grouped by the seven shell
rollups or the nine groups (4.2), in manifest order, with counts
computed from the same data. The router validates component
routes against the projection's tags; an unknown tag renders
not-found with closest matches, never a silent redirect. Legacy
bare `#<tag>` fragments alias to detail routes. The footer
payload readout is computed from projection and route sizes
(rule G4). Package version shown in the shell comes from manifest
data (schema version plus release version recorded at generation),
never typed into shell code.

## 18. Migration path from `registry.js`

Current shape, for the record: `CATEGORIES` (5 strings:
Navigation & Layout, Discovery, Product, Cart & Checkout,
Feedback & State) and `COMPONENTS` (32 entries; attributes and
events as name/description pairs; free-form `snippet` strings,
several containing emoji icon values; no types, no defaults, no
slots, no properties, no tokens, no states). `showcase.js`
renders sections, filter chips, counts, and attribute/event
tables from it. `tools/validate.mjs` checks tag/file presence and
count equality by string matching. Every one of those facts is
superseded by this spec; the migration is sequenced so the
showcase never renders from two sources at once.

- **Step 1 — draft generation (mechanical, one commit).** A
  one-off generator under `tools/` reads `registry.js` and writes
  32 draft entries: `tag`, `file`, `name.en` carried over;
  `description` becomes draft `purpose.summary.en` and
  `purpose.body.en`; `category` maps to `group` by the table
  below and is recorded in `legacyNames.category`; attribute and
  event names become entries with placeholder types marked for
  authoring and their legacy names recorded where the grammar
  will rename them; `snippet` is mined for example attribute
  assignments and then discarded (emoji-bearing snippets are
  rewritten, not carried). Draft entries are visibly drafts:
  `schemaVersion: 0`, and the validator in migration mode reports
  incompleteness per entry instead of failing, for this step
  only. The showcase still renders from `registry.js`.
- **Step 2 — authoring to full schema (with the breaking
  release).** Each component's applier, rewriting the component
  to its design spec, completes its entry from the spec's API
  table in the same commit series: closed types, defaults with
  kinds, properties, slots, events with detail schemas and
  sensitivity, tokens, icons, states, presets with scenario
  references, example, guidance, accessibility, limits. The 40
  proposed entries are authored from their specs in the same
  pass. When an entry reaches `schemaVersion: 1`, the full rule
  set (sections 15-16) applies to it with no migration mode.
  Category mapping applied at this step, per tag, not per old
  category, because the old categories do not map cleanly:

  | Old category | Tags | New group |
  |---|---|---|
  | Navigation & Layout | header, category-rail, breadcrumb, bottom-nav, footer | `navigation` (all 5) |
  | Discovery | search, filter, sort, pagination, countdown, promo | `discovery` (all 6) |
  | Product | card, price-tag, rating, gallery, variant, quantity, seller, review, qa | `product` (all 9) |
  | Cart & Checkout | cart-line-item, cart-drawer, coupon-box, price-summary | `cart` |
  | Cart & Checkout | delivery-options, payment-picker | `checkout` |
  | Cart & Checkout | address-form, otp-input | `forms` |
  | Feedback & State | toast-stack, skeleton-card, empty-state | `feedback` |
  | Feedback & State | order-timeline | `orders` |

- **Step 3 — projections and consumer cutover (one commit).**
  The generator lands, projections are generated and committed,
  `showcase.js` and the shell/index/detail/search/home modules
  switch to the projections, and the validator switches from
  string-matching `registry.js` to rules S/B/G/R. In the same
  commit `registry.js` is replaced by a generated compatibility
  module re-exporting `COMPONENTS` (light projection entries in
  the old field shape where expressible) and `CATEGORIES` (the
  nine group labels), header-marked generated and deprecated.
  Nothing hand-maintained remains in it. Legacy `#<tag>` anchors
  keep resolving through the shell alias rule.
- **Step 4 — deletion (next release).** The compatibility module
  is deleted; the generated migration table
  (`docs/migration-api.md`, from `legacyNames`) is the permanent
  record of every renamed attribute, event, and category, checked
  per name by rule B9. No alias shims ever existed inside
  components; the shim was showcase-side, generated, and
  time-boxed.

Failure mode this sequence refuses: a long-lived dual registry
where the showcase reads one list and the validator checks
another. At every step exactly one source is authoritative, and
the step that changes the source changes the validator with it.

## 19. Versioning and change policy

- `schemaVersion` is an integer on every entry and in
  `manifest/schema-version.json`; all entries share one version.
  Adding a field, a type, a verb, a group, a schematic key, or a
  closed-set value anywhere is a version bump with this spec
  amended in the same commit. Removing or renaming a field is a
  breaking bump and a migration-table entry.
- Within a version, entries change freely; projections regenerate.
  A change to an attribute name, type, default kind, event name,
  detail key, or sensitivity class is an API change: it lands
  with the component change, is recorded in `legacyNames` if it
  renames anything shipped, and is called out in the release
  notes generated from the entry diff.
- The verb list, schematic set, and group set are the three
  closed vocabularies most likely to grow; each growth is a
  reviewed schema change, never an applier's local addition,
  because each is load-bearing for search, index rendering, and
  URLs respectively.
- Bangla strings are authored data under speaker review. An
  unreviewed Bangla string counts as untranslated in coverage
  reporting (global-toggles rule); it does not block the schema,
  and it is never machine-generated to fill a field.

## 20. Measurable acceptance checks

Each check is stated so a CI run or a reviewer can return a
number, not an impression. "Catalogue" means all entries present
at run time (72 at spec time: 32 shipped, 40 proposed).

- A1. Schema conformance: 100% of entries pass S1-S5; unknown
  fields 0, missing fields 0, duplicate tags 0, duplicate
  within-group orders 0.
- A2. Taxonomy: group counts sum to the catalogue total; shipped
  counts per home rollup sum to the shipped total and reproduce
  5/6/9/4/4/4 over the shipped 32 at migration; every entry in
  exactly one group; tenth group absent.
- A3. Status/disk: shipped entries equal `components/` file set
  exactly (symmetric difference 0); proposed entries with a file
  0; shipped entries without `since` 0; `new` derived, stored
  nowhere (grep for a stored new flag: 0 hits).
- A4. Bilingual completeness: `{en, bn}` pairs with empty or
  non-Bangla-script `bn`: 0. Summary length violations 0; body
  sentence-count violations 0; banned-copy hits 0; emoji hits 0
  across entries and projections, by codepoint scan.
- A5. Keywords: entries below per-locale minima 0; shadowing
  keywords 0; Banglish terms with diacritics or uppercase 0.
- A6. Grammar: section 16 rule violations 0 across shipped and
  proposed entries; data defaults 0; policy defaults enumerated
  in the CI summary with count matching the entries; boolean
  attributes with a non-none default 0; money attributes not
  ending `-poisha` 0; authored money values failing strict
  syntax 0.
- A7. Class D containment: Class D attributes 0; reflected Class
  D properties 0; Class D values in examples, presets,
  projections, URLs, fixtures 0; events with Class D detail keys
  enumerated in the CI summary, each with `neverLog: true` and
  redaction proven in the browser check.
- A8. Bidirectional drift: B1-B14 mismatches 0 in both
  directions for every shipped entry; extraction failures
  (dynamic event names, detail spreads, non-literal dispatch
  options) 0; legacy names observed or dispatched 0.
- A9. Generation: regenerate-and-diff byte difference 0 for
  index projection, every detail chunk, search index, and
  migration table; corpus stamps match; two consecutive
  generations byte-identical.
- A10. Budgets: index projection at most 24 KB gzip at 72
  entries; each detail chunk at most 8 KB gzip; search index at
  most 20 KB target / 28 KB cap; each component file within its
  size tier (2,600 / 3,500 / 4,500 bytes); library total at most
  100 KB gzip; shell plus index at most 60 KB; detail route at
  most 35 KB including demo data at most 10 KB.
- A11. Presets and states: presets per entry at most 12; shipped
  entries without exactly one default preset 0; unresolved
  scenario references 0; coverage-floor violations 0; simulated
  presets without disclosure 0; gallery cells equal manifest
  states for every shipped entry.
- A12. Examples: every shipped example validates (S8) and its
  generated snippet parses with only declared attributes;
  snippet text on home, detail, and README byte-equal to the
  generated form for the same entry; hand-typed snippet strings
  in showcase code 0 by grep.
- A13. Consumers: detail page facts equal manifest values for
  all shipped entries (mutating an entry description changes the
  page and nothing else); index card count equals catalogue
  total; index counts computed, literal shipped-count grep
  outside manifest 0; search generation validation (G2) passes;
  home family counts sum to shipped total; shell navigation
  counts equal manifest counts.
- A14. Validator self-test: every S/B/G rule has a positive and
  a negative fixture; the fixture suite runs each CI run and
  every negative fixture fails with the expected rule id. Rule
  count and fixture count reported in the CI summary.
- A15. Runtime: R1-R4 pass in the browser-check matrix core
  cells; undeclared events emitted 0; invalid-value fixtures
  render declared forms for 100% of closed types; interactions
  declared for 100% of user-emittable events on shipped entries.
- A16. Migration completeness: after cutover, hand-maintained
  registry content 0 lines; `legacyNames` covers 100% of
  renamed attributes, events, and the 5 old categories; the
  generated migration table lists every one; emoji-bearing
  legacy snippets surviving anywhere 0.

## 21. Worked examples (shape only, abbreviated)

Two fragments showing the schema carrying the two hardest cases:
money honesty on the product card, and Class D on the OTP input.
Descriptions are shortened here; real entries carry full
bilingual text. These fragments are illustrations of shape, not
transcriptions to copy.

Product card, identity and price attributes and one event:

```json
{
  "tag": "bz-product-card",
  "slug": "product-card",
  "group": "product",
  "specFamily": "product-card",
  "familyRole": "standalone",
  "status": "shipped",
  "attributes": [
    { "name": "product-id", "type": "id", "role": "identity",
      "required": true,
      "default": { "kind": "none", "value": null, "rationale": null },
      "enumValues": null, "constraints": null, "reflects": true,
      "sensitivity": "public", "controlGroup": "content",
      "invalidBehaviour": "unavailable", "stringKey": null,
      "legacyName": "product-id", "example": "demo-p01" },
    { "name": "price-poisha", "type": "money-poisha", "role": "data",
      "required": false,
      "default": { "kind": "none", "value": null, "rationale": null },
      "enumValues": null, "constraints": { "min": 0 },
      "reflects": true, "sensitivity": "public",
      "controlGroup": "content", "invalidBehaviour": "unavailable",
      "stringKey": null, "legacyName": "price", "example": "124900" },
    { "name": "reference-kind", "type": "enum", "role": "data",
      "required": false,
      "default": { "kind": "none", "value": null, "rationale": null },
      "enumValues": ["lowest-30d", "mrp", "was"],
      "constraints": null, "reflects": true,
      "sensitivity": "public", "controlGroup": "content",
      "invalidBehaviour": "omit-claim", "stringKey": null,
      "legacyName": null, "example": "lowest-30d" }
  ],
  "events": [
    { "name": "bz-cart-add", "cancelable": false,
      "vetoMeaning": null, "bubbles": true, "composed": true,
      "noOpSuppressed": true,
      "ordering": { "after": [], "before": [] },
      "neverLog": false,
      "detail": [
        { "key": "productId", "type": "id", "required": true,
          "enumValues": null, "sensitivity": "public" },
        { "key": "variantId", "type": "id", "required": true,
          "enumValues": null, "sensitivity": "public" },
        { "key": "sellerId", "type": "id", "required": true,
          "enumValues": null, "sensitivity": "public" },
        { "key": "quantity", "type": "integer", "required": true,
          "enumValues": null, "sensitivity": "public" },
        { "key": "pricePoisha", "type": "money-poisha",
          "required": true, "enumValues": null,
          "sensitivity": "public" },
        { "key": "currency", "type": "enum", "required": true,
          "enumValues": ["BDT"], "sensitivity": "public" }
      ] }
  ],
  "sizeTier": "l"
}
```

OTP input, Class D by absence plus one never-log event:

```json
{
  "tag": "bz-otp-input",
  "slug": "otp-input",
  "group": "forms",
  "specFamily": "otp-verification",
  "familyRole": "primary",
  "status": "shipped",
  "formAssociated": true,
  "attributes": [
    { "name": "length", "type": "int", "role": "config",
      "required": true,
      "default": { "kind": "none", "value": null, "rationale": null },
      "enumValues": null, "constraints": { "min": 4, "max": 8 },
      "reflects": true, "sensitivity": "public",
      "controlGroup": "behaviour", "invalidBehaviour": "unavailable",
      "stringKey": null, "legacyName": "length", "example": "6" }
  ],
  "properties": [
    { "name": "strings", "type": "strings-catalog",
      "access": "read-write", "attribute": null,
      "enumValues": null, "schema": null,
      "default": { "kind": "mechanical", "value": null,
        "rationale": null },
      "sensitivity": "public" }
  ],
  "methods": [
    { "name": "clear", "signature": "clear()", "returns": "void",
      "sensitivity": "public" },
    { "name": "focus", "signature": "focus()", "returns": "void",
      "sensitivity": "public" }
  ],
  "events": [
    { "name": "bz-otp-change", "cancelable": false,
      "vetoMeaning": null, "bubbles": true, "composed": true,
      "noOpSuppressed": true,
      "ordering": { "after": [], "before": ["bz-otp-complete"] },
      "neverLog": false,
      "detail": [
        { "key": "filledLength", "type": "integer",
          "required": true, "enumValues": null,
          "sensitivity": "public" },
        { "key": "length", "type": "integer", "required": true,
          "enumValues": null, "sensitivity": "public" },
        { "key": "complete", "type": "boolean", "required": true,
          "enumValues": null, "sensitivity": "public" }
      ] },
    { "name": "bz-otp-complete", "cancelable": false,
      "vetoMeaning": null, "bubbles": true, "composed": true,
      "noOpSuppressed": true,
      "ordering": { "after": ["bz-otp-change"], "before": [] },
      "neverLog": true,
      "detail": [
        { "key": "code", "type": "string", "required": true,
          "enumValues": null, "sensitivity": "class-d" }
      ] }
  ],
  "sizeTier": "m"
}
```

Note what is not in the OTP fragment: no `value` attribute, no
`value` property, no getter for the code. The schema makes the
safe shape the only shape that validates.

## 22. Conflicts, side taken, and audit 97 ratifications

- C1. **Taxonomy count: shell 7 vs index 9 vs home 6.** Side
  taken: nine canonical groups in the manifest; seven and six
  are derived rollups by fixed mapping (4.2). The shell and home
  designs stand as presentations; neither owns a member list.
  Audit 97 ratifies the nine keys, the mapping, and whether the
  shell sidebar renders seven rollup headings or nine group
  headings.
- C2. **Member assignments that differ between seats.**
  `bz-price-summary` cart (index) over checkout (shell);
  `bz-address-form`/`bz-otp-input` forms (index) reaching home
  checkout only by rollup; notification centre in orders with
  list/item in feedback (index split) over family co-location;
  wishlist in product over trust. Side taken: index assignments
  throughout. Audit 97 ratifies or reunites the notification
  split and confirms price-summary.
- C3. **Purpose length: detail 1-3 sentences vs index at most 110
  characters.** Side taken: two-tier purpose, summary plus body
  (5.2). Audit 97 confirms the caps.
- C4. **Default slot naming.** Detail slots table names a default
  slot "(default)"; Phase 1 mandates named slots only. Side
  taken: named only; components with default-slot content rename
  it at the breaking release; the detail table's "(default)" row
  form is retired. Audit 97 confirms no component genuinely needs
  an unnamed slot.
- C5. **Preset assignments: detail spec places assignments in the
  manifest; demo-data and index specs place demo data outside
  it.** Side taken: manifest presets reference scenario
  identifiers only; assignments live in scenario modules (D6).
  Audit 97 confirms, and the detail applier reads assignments
  through the scenario resolver.
- C6. **Ownership overlap: seat 85 (token/manifest
  reconciliation) vs this seat (API manifest schema).** Side
  taken: this spec owns the component entry schema, taxonomy
  values, validation rules, and projections; seat 85 owns token
  inventory/count, icon registry count, and dark tint completion,
  which this schema consumes as inputs. The `schematicVariant`
  closed set (index applier, capped 12) and the family/variant
  question (closed here as `specFamily`/`familyRole`, no variant
  field) need seat 85/97 confirmation that no other consumer
  expected a different shape.
- C7. **Size budgets: three tiers vs per-spec figures** (4 KB
  files, 7.5 KB pairs, 11 KB trio, 1.4 KB data tables). Side
  taken: per-file tier in the manifest is the enforceable
  budget; pair/trio/table figures remain spec guidance. Any
  component that cannot fit tier `l` is a scope question for
  audit 97, not a new tier. Audit 97 ratifies tier assignments
  for the known-large components (cart drawer, media viewer,
  compare table, empty state, address form with its district
  table).
- C8. **Attribute type set: Phase 1 nine vs delivered specs'
  usage.** Side taken: closed fourteen, adding `id`, `decimal`,
  `date`, `icon-key`, `art-key` (6.2), each with one parser and
  strict syntax. Audit 97 ratifies the extension or maps each
  addition back onto the nine with the loss stated.
- C9. **Error attribute name: `error` vs `error-code`.** Side
  taken: `error`, string code validated against `errorCodes`
  (7.6, G-8); `error-code` becomes a legacy name. Audit 97
  confirms across the form and verification specs.
- C10. **Keyword minima: docs-search "Bangla or Banglish where
  natural" vs this spec's both-required.** Side taken: at least
  1 Bangla and 1 Banglish per entry (5.3). Audit 97 may relax to
  the docs-search wording if transcription finds a genuine gap;
  schema shape unchanged either way.
- C11. **Index projection size vs search completeness.** The
  index projection carries keywords and attribute/event names for
  72 entries inside 24 KB gzip. If generation measures over
  budget, the remedy in order is: shorten summaries to cap,
  drop `specFamily` from the projection, then split keywords and
  API names into the lazy search chunk (index search then loads
  it on first focus, as the index spec's split trigger already
  contemplates). The budget does not silently rise. Audit 97
  ratifies whichever remedy measurement forces.
- C12. **Policy defaults vs Phase 1 "presentational/mechanical
  only".** Side taken: a third kind, `policy`, with mandatory
  rationale and CI enumeration (6.3), because delivered specs
  contain honest policy thresholds that are neither presentation
  nor machinery. Audit 97 ratifies each policy default by name;
  any that asserts a world fact is reclassified as data and
  removed.

Ratifications owed by audit seat 97, collected: C1 taxonomy and
shell heading count; C2 member assignments; C3 purpose caps; C4
named-slots-only; C5 scenario-reference presets; C6 schema
ownership boundary and schematic-variant set; C7 tier assignments
for large components; C8 fourteen-type set; C9 `error` naming;
C10 keyword minima; C11 projection-size remedy if triggered; C12
each policy default by name. Until ratified, appliers build to
the side taken here; a contrary ruling changes entries and this
spec in one commit, with projections regenerated, never a silent
divergence between manifest and page.
