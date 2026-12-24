# BazaarUI redesign — route manifests design specification

Designer seat 96 of 100. Slice: the closed hash-route table for the
showcase, the route manifest schema every route is generated from,
generation and dead-link validation, and the deep-link stability
promise. Design specification only; no product code in this file.
Zero emoji anywhere in this spec, the manifest, or its projections.
No external anything: no CDN, font, analytics, or remote manifest;
every route, module, and datum is same-origin in this repository.

## 0. Sources and precedence

Read before writing, in precedence order where they conflict:

1. `design-integration.md` batches 7 and the seat-85 ruling it
   records; `system-token-icon-reconciliation.md` section 6 (seat 85,
   the closed query-key registry this spec amends only by the named
   additions in section 4.3, each handed to audit seat 97).
2. `showcase-shell-ia.md` (seat 73): route grammar section 1, legacy
   aliases 1.4, deep-linking 1.5, lazy boundaries and budgets
   section 7, focus and scroll restoration section 10, unknown route
   section 11. This spec is the manifest form of that grammar; it
   does not re-decide shell layout, chrome, or focus mechanics.
3. `system-api-manifest.md`: component manifest entries, nine groups,
   shipped/proposed status, generated projections and their budgets,
   regenerate-and-diff. Route generation consumes its projections;
   it never re-authors component facts.
4. Showcase page seats: home, components index, component detail,
   foundations colour, foundations icons, foundations
   type/spacing (tokens, typography, motion, accessibility),
   patterns, demo data, global toggles, docs search, responsive
   (screenshot artifact matrix section 15). Their route needs are
   inputs; where a page seat asked for a route or key the shell or
   seat 85 refused, section 12 records the side taken.
5. Disk truth at spec time: 32 files in `components/`, showcase
   shell in `showcase/`, `index.html` carrying legacy `#top` and
   `#components` anchors. Counts in this file are a snapshot for
   reviewers; no surface copies them into code. Every count a
   visitor or a validator sees is computed from the manifests.

Binding laws inherited, not re-argued: one static document on
GitHub Pages, hash routing, no server rewrites; lazy by route;
every view is a link; proposed components are never presented as
shipped; counts and byte readouts are generated or omitted, never
typed or estimated; Bangla is a first-class rendering of every
shell surface; the user's eyes are the final design gate and green
CI is not design approval.

## 1. Decisions in one page

- **D1. Nine route templates, 51 concrete routes, one catch-all.**
  At spec time the closed table expands to: home (1), components
  index (1), component detail (32, shipped only), foundations index
  (1), foundations pages (8), patterns index (1), pattern pages
  (6), search (1) = 51 concrete canonical routes, plus the unknown
  route as the single catch-all template. The manifest stores 9
  template rows plus alias rows; concrete rows are generated. Any hash that is not
  a generated concrete route, a declared legacy alias, or a
  canonicalisation case in section 3.4 is the unknown route. There
  is no tenth template without amending this file and audit
  seat 97 ratifying.
- **D2. Canonical detail route carries the slug, not the tag.**
  `#/components/product-card`, never `#/components/bz-product-card`
  as the canonical form. The tag form is a legacy alias that
  history-replaces to the slug form (section 3.5). Rationale and
  the losing specs are in conflict C1.
- **D3. Proposed components have no detail route until shipped.**
  A `status: "proposed"` manifest entry generates no route row, no
  sidebar detail link, no search detail destination, and no
  screenshot cell. Its only destinations are the components index
  filtered to it (`#/components?q=<tag>`) and its design-spec file
  link from the index card. The route appears in the same commit
  that flips status to shipped and adds the component file; before
  that commit the would-be URL is an unknown route with a
  suggestion, which is the honest answer. Conflict C2.
- **D4. Routes are generated, shell routes are authored.** Detail,
  foundations, and pattern rows derive from the component,
  foundations, and pattern manifests. Home, the three indexes,
  search, and unknown are authored once in the shell route table.
  Nobody hand-writes a concrete route list anywhere: not in the
  router, not in navigation, not in search, not in the screenshot
  matrix, not in tests. All of them read the generated route
  manifest.
- **D5. One closed query-key registry.** Five global override keys
  on every route (seat 85, unchanged) plus route-local keys tabled
  per route in section 4. Seat 85 keys stand verbatim; this spec
  adds the minimum page seats proved they need (section 4.3) and
  refuses the rest by name (section 4.4). A key not in the registry
  is invalid: ignored for rendering, stripped by history
  replacement on load, never echoed unescaped.
- **D6. The route manifest is data, projections are generated.**
  Authored inputs are JSON manifests; the shipped route table is a
  generated, committed, regenerate-and-diff projection, exactly as
  the API manifest projections work. Measured byte sizes are CI
  output injected at deploy, never committed, so the diff gate
  stays deterministic.
- **D7. Deep links are a stability promise, not a convenience.**
  A canonical route published in any release keeps resolving to
  the same view, or to a declared alias redirect to its successor,
  for as long as the showcase exists. Renaming a slug is a
  breaking change with an alias row, never a silent edit
  (section 9).
- **D8. Unknown and malformed are rendered, never thrown.** The
  shell never throws on a hostile hash, never redirects an unknown
  route home, and never silently corrects a published broken link
  beyond the declared canonicalisations. The bad hash stays in the
  address bar (section 10).

## 2. Route grammar

The shell grammar (seat 73 section 1.1) stands; this section is
its manifest-enforceable form.

```text
hash        = "#/" path [ "?" query ]
path        = ""                                ; home
            | "components"                      ; components index
            | "components/" slug                ; component detail
            | "foundations"                     ; foundations index
            | "foundations/" fslug              ; foundations page
            | "patterns"                        ; patterns index
            | "patterns/" pslug                 ; pattern page
            | "search"                          ; search results
slug        = shipped component slug, kebab-case
fslug       = "tokens" | "colour" | "typography" | "icons"
            | "motion" | "accessibility" | "localisation" | "honesty"
pslug       = "results-page" | "product-detail" | "compare"
            | "cart" | "checkout" | "order-tracking"
query       = pair *( "&" pair )
pair        = key "=" value                     ; percent-encoded UTF-8
```

Slug grammar, all three families: lowercase ASCII kebab-case
matching `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 48 characters, never
localised, never translated in Bangla mode, rendered Latin mono
where shown. A component slug is the tag minus `bz-` and the file
stem minus `.js` (`components/product-card.js`, tag
`bz-product-card`, slug `product-card`); the API manifest validator
already proves `slug === tag.slice(3)`, and route generation
re-checks it rather than trusting it. Foundations and pattern
slugs are closed enumerations in their manifests; adding one is a
manifest edit plus, for foundations, staying inside the cap of
eight (a ninth page requires merging or removing one, ratified by
audit seat 97, mirroring the nine-group cap).

Reserved words, never valid as a slug in any family: `components`,
`foundations`, `patterns`, `search`, `home`, `index`, `unknown`,
and any string beginning `bz-` in the component family (that
prefix is the tag alias space, section 3.5). A manifest entry
claiming a reserved slug fails generation.

## 3. The closed route table

### 3.1 Templates

| # | Route id | Pattern | Kind | Source |
|---|---|---|---|---|
| 1 | `home` | `#/` | authored | shell table |
| 2 | `components-index` | `#/components` | authored | shell table |
| 3 | `component-detail` | `#/components/<slug>` | generated | component manifest, shipped only |
| 4 | `foundations-index` | `#/foundations` | authored | shell table |
| 5 | `foundations-page` | `#/foundations/<fslug>` | generated | foundations manifest, 8 entries |
| 6 | `patterns-index` | `#/patterns` | authored | shell table |
| 7 | `pattern-page` | `#/patterns/<pslug>` | generated | pattern manifest, 6 entries |
| 8 | `search` | `#/search` | authored | shell table |
| 9 | `unknown` | catch-all | authored | shell table |

Nine rows are listed because detail, foundations-page, and
pattern-page are each one template; with the two alias families
in section 3.5 the router matches eleven shapes. Route ids are
stable identifiers used in the manifest, screenshot cells, search
entries, and validator messages; renaming an id is a breaking
change to CI artefacts and requires the same care as renaming a
slug.

### 3.2 Concrete expansion at spec time

| Route id | Concrete routes | Count |
|---|---|---|
| `home` | `#/` | 1 |
| `components-index` | `#/components` | 1 |
| `component-detail` | one per shipped slug (section 3.3) | 32 |
| `foundations-index` | `#/foundations` | 1 |
| `foundations-page` | tokens, colour, typography, icons, motion, accessibility, localisation, honesty | 8 |
| `patterns-index` | `#/patterns` | 1 |
| `pattern-page` | results-page, product-detail, compare, cart, checkout, order-tracking | 6 |
| `search` | `#/search` | 1 |
| **Total concrete** | | **51** |
| `unknown` | every other hash | catch-all |

Foundations order is navigation order everywhere (sidebar, index,
prev/next, screenshot matrix): Tokens, Colour, Typography, Icons,
Motion, Accessibility, Localisation, Honesty. Pattern order is
journey order (patterns seat): results-page, product-detail,
compare, cart, checkout, order-tracking. Component detail order
is manifest order: nine-group order, then `order` within group;
that order drives sidebar, prev/next, and search tie-breaks, and
is never re-sorted by the router.

Ownership note, stated plainly: colour, icons, typography,
tokens, motion, and accessibility have page specs. Localisation
and honesty have route rows, titles, and index entries in this
table but no dedicated page spec yet; their content is assembled
from the strings/glossary seat, the global-toggles coverage
surface, and the demo-data disclosure respectively. Audit seat 97
either commissions the two page specs or ratifies assembly from
those sources; the routes exist either way because the shell
navigation already promises eight pages (conflict C9).

### 3.3 The 32 shipped detail slugs

Generated from disk and the component manifest, listed here once
so reviewers can check the expansion; this list is never copied
into code.

address-form, breadcrumb-trail, cart-drawer, cart-line-item,
category-rail, coupon-box, delivery-options, empty-state,
filter-panel, flash-sale-countdown, image-gallery, market-footer,
market-header, mobile-bottom-nav, order-timeline, otp-input,
pagination-bar, payment-picker, price-summary, price-tag,
product-card, promo-banner, qa-item, quantity-stepper,
rating-stars, review-card, search-bar, seller-card,
skeleton-card, sort-select, toast-stack, variant-picker.

The 40 proposed entries generate no row. When one ships, exactly
one concrete route is added by generation; no other file is
edited to make it reachable.

### 3.4 Canonicalisation (the only silent corrections)

Exactly these, each by history replacement so Back never lands on
the non-canonical form:

- Bare `#` on first load becomes `#/`; an empty hash is left alone
  and renders home (shell rule, unchanged).
- One trailing slash is stripped: `#/components/` becomes
  `#/components`. Two or more trailing slashes, or an empty
  interior segment (`#/components//product-card`), is malformed
  and renders unknown; the shell does not guess which segment the
  author meant.
- Invalid query keys and invalid values for enumerated keys are
  stripped (section 4.5); the route itself still renders.
- Legacy aliases resolve per section 3.5.

Everything else is literal: path matching is case-sensitive
(`#/Components` is unknown, with a suggestion), the American
spelling `#/foundations/color` is unknown with the colour page
suggested (search synonyms cover findability; a second route
would fork every link), percent-encoded path segments are not
decoded into slugs (`#/components/product%2Dcard` is unknown),
and a hash longer than 2048 characters is unknown with the
reason "link too long".

### 3.5 Legacy aliases (closed list)

Resolved before route matching, by history-replacing navigation
to the canonical route. Alias rows live in the manifest
(section 5.4) so the validator can prove each target exists.

| Legacy hash | Canonical target | Notes |
|---|---|---|
| `#top` | `#/` | pre-redesign page top |
| `#components` | `#/components` | pre-redesign section anchor |
| `#icons` | `#/foundations/icons` | shell seat |
| `#colour` | `#/foundations/colour` | colour seat |
| `#typography` | `#/foundations/typography` | type/spacing seat |
| `#tokens` | `#/foundations/tokens` | type/spacing seat |
| `#bz-<slug>`, shipped | `#/components/<slug>` | pre-redesign tag anchor |
| `#bz-<slug>`, proposed | `#/components?q=bz-<slug>` | index card; no detail exists (D3) |
| `#/components/bz-<slug>`, shipped | `#/components/<slug>` | detail-seat tag form (C1) |
| `#/components/bz-<slug>`, proposed | `#/components?q=bz-<slug>` | as above |
| `#/components/<slug>/<section>` | `#/components/<slug>?section=<section>` | detail-seat path form (C3) |

Rules:

- `#bz-<slug>` for a slug in neither shipped nor proposed sets is
  unknown, with the slug offered as a search suggestion.
- The section path form accepts only the section values in
  section 4.2; an unrecognised section segment is unknown, not a
  detail page with the segment dropped, because the author
  published a link to somewhere that does not exist.
- Alias resolution preserves a query string only if every pair
  parses as a valid global override or a valid local key of the
  target route; otherwise the query is dropped whole. In practice
  legacy links carry none.
- Demo-internal anchors inside component demos are demo data, not
  shell routes. Demo seats rewrite them to canonical routes or
  inert example destinations; the router aliases nothing beyond
  this table.
- No new alias is added for a route that was never published.
  Aliases exist to keep published links alive, not to offer
  alternate spellings; each addition needs evidence of a published
  link or an audit-seat ratification recorded in the manifest row.

## 4. Query-key registry (closed)

### 4.1 Global override keys (every route, seat 85 verbatim)

| Key | Values | Default when absent |
|---|---|---|
| `theme` | `system`, `light`, `dark` | persisted choice, else `system` |
| `lang` | `en`, `bn` | persisted choice, else `en` |
| `numerals` | `latn`, `beng` | persisted choice, else per-surface default; the Default toggle option omits the key |
| `dir` | `ltr`, `rtl` | persisted choice, else `ltr`; RTL is a labelled test mode |
| `motion` | `system`, `reduce` | persisted choice, else `system` |

Precedence URL, then persisted, then OS signal where one exists,
then default. A URL parameter never writes to storage by itself;
only an explicit toggle interaction persists, so sharing a link
never rewrites the recipient's saved preferences. A global key
that arrived from the URL and has not been touched stays in the
URL across route changes; a toggle change updates the hash by
history replacement and drops the key when the new value equals
the persisted-or-default value. Invalid global values are ignored
and stripped on load; no error view for a bad preference value.
Global keys are valid on the unknown route too: a shared Bangla
link to a dead address still renders Bangla.

### 4.2 Route-local keys

Valid only on their route. Carried across a route change only
where a rule below says so; otherwise dropped on navigation, so a
detail preset never leaks into a pattern link.

| Route | Key | Values | Meaning |
|---|---|---|---|
| home | — | — | no local keys |
| components-index | `q` | free text, max 80 chars | index filter text |
| components-index | `group` | one of the nine group keys | group filter; absent means all |
| components-index | `status` | comma list from `shipped`, `new`, `proposed` | status filter; absent means all three |
| components-index | `sort` | `journey`, `name`, `recent` | sort; absent means journey |
| components-index | `view` | `grid`, `list` | view; absent means grid |
| component-detail | `section` | `playground`, `code`, `states`, `api`, `accessibility`, `guidance`, `related` | sub-anchor scroll; not a route change |
| component-detail | `preset` | preset id from the component manifest | curated state preset |
| component-detail | `stage` | stage slug (section 4.6) | stage container width |
| foundations-index | — | — | no local keys |
| foundations-page | `section` | section slug declared by that page's manifest entry | sub-anchor scroll; not a route change |
| foundations colour | `q` | free text, max 80 chars | token search text |
| foundations colour | `group` | colour group key or `all` | token group filter |
| foundations colour | `sim` | `none`, `protanopia`, `deuteranopia`, `tritanopia`, `achromatopsia` | colour-vision simulation |
| foundations colour | `copy` | `name`, `var` | copy format |
| foundations typography | `q` | free text, max 80 chars | specimen search text |
| foundations typography | `copy` | `name`, `var` | copy format |
| foundations tokens | `q` | free text, max 80 chars | token search text |
| foundations tokens | `group` | token group key or `all` | token group filter |
| foundations tokens | `copy` | `name`, `var` | copy format |
| foundations tokens | `stage` | stage slug (section 4.6) | layout stage container width |
| foundations motion | `pattern` | motion pattern slug from the motion manifest | specimen preselected for replay |
| foundations accessibility | `surface` | `all`, `surface`, `fill`, `media`, `clipped` | focus specimen background filter |
| foundations icons | `q` | free text, max 80 chars | contact-sheet search |
| foundations icons | `ns` | family value (section 4.7) | family filter |
| foundations icons | `size` | `14`, `16`, `18`, `20`, `22`, `24`, `28`, `32` | specimen size |
| foundations icons | `mode` | `light`, `dark`, `split` | specimen surface mode; never theme |
| foundations icons | `detail` | icon key from the icon manifest | detail panel open on that key |
| foundations icons | `filled` | `all`, `outline`, `fill` | filled-variant filter |
| foundations icons | `rtl` | `all`, `flip`, `keep` | flip-registry filter |
| foundations localisation | — | — | `section` only |
| foundations honesty | — | — | `section` only |
| patterns-index | — | — | no local keys |
| pattern-page | `scenario` | scenario id from the pattern manifest | curated composition state |
| pattern-page | `section` | `demo`, `composition`, `scenarios`, `guidance`, `code`, `accessibility` | sub-anchor scroll; not a route change |
| pattern-page | `stage` | stage slug (section 4.6) | stage container width |
| search | `q` | free text, max 80 chars | search query |
| search | `kind` | `component`, `pattern`, `foundation`, `token`, `icon` | result-kind filter; absent means all kinds |
| unknown | — | — | global keys only |

Key-name reuse is deliberate and bounded: `q` always means "the
free-text filter of this page", `group` always means "the group
filter of this page" with page-local values, `section` always
means sub-anchor scroll, `stage` always means the stage slug set,
`copy` always means copy format. No route reuses a global key
name with a local meaning; `mode` on icons is the one near-miss
and seat 85 already disambiguated it from `theme`.

### 4.3 Additions to the seat-85 registry, for audit ratification

Seat 85 closed the registry and said no seat adds a key without
amending its table. This spec is that amendment, and audit seat
97 ratifies or strikes each row. Seat-85 keys are unchanged:
globals, index `q`/`group`, detail `section`/`preset`/`stage`,
patterns `scenario`/`stage`, icons `q`/`ns`/`size`/`mode`,
search `q`/`kind`.

Added, each because a page seat proved linkable state that a
screenshot cell or a shared link must reproduce:

- Index `status`, `sort`, `view` (index seat section 12.1): a
  filtered catalogue view is shareable or it is a rumour. `sort`
  and `view` also persist locally; URL wins over persisted.
- Detail `section` values replaced (C3): the detail template's
  real sections, not the shell's earlier list.
- Foundations `section` (search seat C4, type/spacing seat): a
  foundations section search result must land on the section.
- Colour `q`, `group`, `sim`, `copy` (colour seat section 1.1).
- Typography `q`, `copy`; tokens `q`, `group`, `copy`, `stage`;
  motion `pattern`; accessibility `surface` (type/spacing seat
  section 1.2, with `stage` converted to slugs and `density`
  refused, section 4.4).
- Icons `detail` (search destination requires it), `filled`,
  `rtl` (icons seat section 1). The icons seat's `family`,
  `surface`, and `grey` spellings are not adopted (C5).
- Pattern `section` (patterns seat section 2.3).

### 4.4 Refused keys (closed means refused by name)

- `density`: refused by seat 85; density is a host layout choice,
  not a visitor preference. The tokens page density specimen is
  session state. A link carrying `density` has it stripped.
- `variant`: promo variant is layout-selected (seat 85).
- Free-form `state`, and per-component attribute keys: presets and
  scenarios are the closed forms of state; bounded manifest
  controls are session state, or links rot when APIs change.
- Icons `family` (spelling superseded by `ns`, values by the
  family field), `surface` (superseded by `mode`), `grey`
  (greyscale proof is a specimen toggle, not link state; the
  screenshot matrix covers it), `test` (naming-test seed is a
  test harness input, never a published link).
- `page` / pagination keys anywhere: index and search are single
  lists by design; there is no pagination route.
- Any key carrying a Class D value, a demo-data identifier, or a
  visitor's typed demo input: demo interaction is never
  serialised into the URL. The scenario or preset id is the
  shareable unit.

### 4.5 Value handling

- Unknown keys: ignored for rendering, stripped by history
  replacement on load, never echoed into the DOM unescaped. This
  tightens the shell seat's preserve-unknown-keys rule to seat
  85's strip rule; conflict C6.
- Duplicate keys: first occurrence wins; later duplicates are
  stripped on the next state write.
- Invalid enumerated values fall back to the route default and
  are stripped; the page renders. Exceptions that keep a visible
  notice because the visitor asked for a named thing: unknown
  `preset` (default preset plus caption), unknown `scenario`
  (default scenario plus caption). Unknown `detail` icon key
  opens nothing and shows no error; a stale link is not a user
  fault. Unknown `section` renders the page top with no notice
  and strips the key.
- Free-text `q` is truncated to 80 characters for matching,
  rendered as text never markup in every surface including the
  document title, and percent-decoding failure makes the whole
  query unreadable: defaults render, malformed query is stripped,
  nothing throws.
- State writes from page controls use history replacement, except
  where a page spec already ruled otherwise: index filter and
  sort changes push one entry, search kind-chip activation pushes
  one entry, opening the icon detail panel pushes one entry so
  Back closes it. Keystrokes, stage drags, and toggle flips never
  push. The manifest records the write mode per key (section 5.2)
  so the router enforces it uniformly instead of each page
  remembering.

### 4.6 Stage slugs

One vocabulary across detail, patterns, and tokens, per seat 85:
the value is a slug, never a raw pixel number, so links survive
stage-width retuning. The manifest maps slug to container width.

| Slug | Container width | Offered on |
|---|---|---|
| `compact` | 320px | detail, patterns, tokens |
| `phone` | 390px | detail, patterns, tokens |
| `tablet` | 768px | detail, patterns, tokens |
| `desktop` | 1024px | patterns, tokens |
| `full` | available column | detail, patterns, tokens |

Detail offers compact/phone/tablet/full (detail seat section
5.5); patterns add desktop (patterns seat section 5.3 values
320/390/768/1024/full, respelled as slugs). A stage slug valid in
the registry but not offered on that route falls back to the
route default and is stripped. The stage is a real container
width, never a scaled transform; on a viewport narrower than the
stage the frame keeps its width and scrolls inside its wrapper
with both numbers shown. Default stage per component comes from
the component manifest preview data; per pattern from the pattern
manifest. Changing preset or scenario does not reset stage.

### 4.7 Icons `ns` values

`ns` keeps its spelling so published links survive (seat 85) and
filters the icon manifest `family` field. Values are the family
enumeration: `core-nav`, `core-actions`, `status`, `media`,
`category`, `payment`, `trust`, `empty`, `product`, `promo`.
Seat 85's interim values (`core`, `cat`, `pay`, `empty`, `prod`,
`promo`, `trust`, `filled`) are superseded: `filled` is the
`filled` key's job, and prefix families are not display families.
A legacy `ns=core` value is invalid under the new enumeration,
falls back to all families, and is stripped; no published link
depends on it because the redesign has not shipped. Conflict C5.

## 5. Route manifest schema

### 5.1 Files

| File | Authored or generated | Contents |
|---|---|---|
| `manifest/routes.shell.json` | authored | the six authored templates (home, three indexes, search, unknown), alias rows, global key registry |
| `manifest/components/<slug>.json` | authored | component entries (API manifest spec) |
| `manifest/foundations.json` | authored | eight foundations entries: slug, order, titles, description, sections, module |
| `manifest/patterns.json` | authored | six pattern entries (patterns seat section 2.2 fields) |
| `showcase/route-manifest.js` | generated, committed | the concrete route table the shell ships: one row per concrete route plus alias rows, light enough for the shell bundle |
| `showcase/route-bytes.js` | generated at deploy, not committed | measured gzip sizes per route for the byte readout; absent means readout omitted |

Unknown fields in any authored manifest fail generation; there is
no extension bag. JSON, not a JS module, for authored inputs, so
manifests are data that cannot execute and diffs stay reviewable.

### 5.2 Row schema (generated concrete row)

Every field, closed set. `req` means generation fails without it.

| # | Field | Type | Req | Meaning |
|---|---|---|---|---|
| 1 | `routeId` | one of the nine template ids | yes | template this row expands |
| 2 | `path` | canonical hash path without `#`, e.g. `/components/product-card` | yes | match target; unique across rows |
| 3 | `slug` | slug or null | generated rows | component, foundations, or pattern slug |
| 4 | `module` | same-origin path under `showcase/` | yes | lazy route module, or `shell` for shell-rendered rows |
| 5 | `chunks` | ordered list of same-origin paths | yes, may be empty | data chunks the route imports (manifest chunk, icon manifest, search index) |
| 6 | `components` | ordered list of component slugs | yes, may be empty | component files the route may import; the lazy-import allowlist |
| 7 | `budgetBytes` | integer gzip cap | yes | route-owned code plus data cap (section 6.2) |
| 8 | `preload` | `never`, `intent`, `idle-neighbour` | yes | prefetch rule (section 6.3) |
| 9 | `title` | `{en, bn}` templates | yes | document title templates (section 7.1) |
| 10 | `heading` | `{en, bn}` | yes | the view `h1` text, known before the module loads |
| 11 | `breadcrumb` | ordered list of `{label: {en, bn}, path or null}` | yes, may be empty | breadcrumb trail; last entry path null (current page) |
| 12 | `navSection` | `home`, `components`, `foundations`, `patterns`, `none` | yes | header section-active and sidebar group |
| 13 | `navLabel` | `{en, bn}` or null | yes | sidebar/drawer row label; null means not a nav row |
| 14 | `navOrder` | integer or null | yes | order inside the nav section; null iff navLabel null |
| 15 | `queryKeys` | list of `{key, values, write}` | yes, may be empty | route-local keys from section 4.2; `write` is `replace` or `push` |
| 16 | `searchEntry` | object or null | yes | search index projection seed (section 8.1) |
| 17 | `screenshot` | `core`, `extended`, `sampled`, `none` | yes | screenshot artifact inclusion tier (section 8.2) |
| 18 | `aliases` | list of legacy hashes | yes, may be empty | alias rows targeting this route |
| 19 | `source` | `{manifest, key}` | yes | provenance: which authored entry generated this row |

Example, one generated detail row (illustrative values; titles and
labels are strings-catalog data, Bangla pending speaker review
where marked in section 7):

```json
{
  "routeId": "component-detail",
  "path": "/components/product-card",
  "slug": "product-card",
  "module": "showcase/routes/component-detail.js",
  "chunks": ["showcase/manifest/product-card.js"],
  "components": ["product-card"],
  "budgetBytes": 35840,
  "preload": "intent",
  "title": { "en": "{name} - Components - BazaarUI", "bn": "{name} - {components} - BazaarUI" },
  "heading": { "en": "Product card", "bn": "..." },
  "breadcrumb": [
    { "label": { "en": "Components", "bn": "..." }, "path": "/components" },
    { "label": { "en": "Product detail", "bn": "..." }, "path": "/components?group=product" },
    { "label": { "en": "Product card", "bn": "..." }, "path": null }
  ],
  "navSection": "components",
  "navLabel": { "en": "Product card", "bn": "..." },
  "navOrder": 210,
  "queryKeys": [
    { "key": "section", "values": ["playground", "code", "states", "api", "accessibility", "guidance", "related"], "write": "replace" },
    { "key": "preset", "values": "manifest:presets", "write": "replace" },
    { "key": "stage", "values": ["compact", "phone", "tablet", "full"], "write": "replace" }
  ],
  "searchEntry": { "kind": "component", "id": "product-card" },
  "screenshot": "core",
  "aliases": ["#bz-product-card", "#/components/bz-product-card"],
  "source": { "manifest": "components", "key": "product-card" }
}
```

`values` is either a closed enumeration or a manifest reference
(`manifest:presets`, `manifest:scenarios`, `manifest:sections`,
`manifest:iconKeys`, `manifest:motionPatterns`) resolved at
generation or at runtime from the already-loaded chunk; the
router never hardcodes preset or scenario ids.

### 5.3 Per-template field rules

- `home`: module `showcase/routes/home.js`; components list is the
  hero demo set declared by the home seat, capped by the home
  payload rule; breadcrumb empty; navSection `home`; searchEntry
  null (home is found by being home, not by search); screenshot
  `extended`.
- `components-index`: module `showcase/routes/components-index.js`;
  chunks include the index projection; components empty at mount
  (live previews import on visitor action, each import checked
  against the shipped slug set, not this row); screenshot
  `extended`.
- `component-detail`: one row per shipped entry; module is the
  shared detail template; chunks exactly the one detail manifest
  chunk; components exactly the one slug, plus any related-demo
  slugs the entry declares, each shipped; breadcrumb Components,
  group (linking to the filtered index), name; navOrder from
  group order and entry order; screenshot `core`.
- `foundations-index`, `patterns-index`: module `shell` (the shell
  renders the list from manifest data already in the bundle, so
  the index cannot drift from its manifest and costs no extra
  payload); components empty; screenshot `core`.
- `foundations-page`: module per page under
  `showcase/routes/foundations-<fslug>.js`; icons row chunks
  include the icon manifest; colour row chunks include the colour
  token manifest; typography, tokens, motion, accessibility rows
  share the foundation token data chunk, counted in each importing
  route's readout; components empty (foundations pages document
  what components consume and must stay readable while every
  component is broken; specimens are showcase markup, never a
  component file); screenshot `core` for all eight; colour and icons rows carry
  tier `extended`.
- `pattern-page`: module is the shared pattern template; chunks
  include the pattern data chunk; components is the pattern
  manifest composition list filtered to shipped slugs, with
  proposed members named in copy as proposed and never imported;
  screenshot `core` for all six; the results-page row carries
  tier `extended`, matching the responsive sampled set.
- `search`: module `showcase/routes/search.js`; chunks include
  the search index; navSection `none`, navLabel null (search is a
  header action, not a destination); screenshot `extended`.
- `unknown`: module `shell`; navSection `none`; searchEntry null;
  screenshot `sampled` (one cell per matrix, not per bad hash);
  title and heading fixed by section 7.

### 5.4 Alias rows

Alias rows are generated alongside concrete rows: `{alias, target,
kind}` where kind is `exact`, `shipped-tag`, `proposed-tag`, or
`section-path`. The two tag kinds expand over the component
manifest (shipped targets the detail row, proposed targets the
filtered index), so shipping a component moves its alias target
by generation with no alias edit. The section-path kind expands
over shipped slugs and the section enumeration. Alias targets are
validated to exist as concrete rows; an alias pointing at a
proposed detail route is a generation failure, which is D3
enforced mechanically.

## 6. Lazy chunks, budgets, preload

### 6.1 Boundaries

| Boundary | Loads when | Contains |
|---|---|---|
| Shell bundle | initial document | shell markup, CSS, router, navigation rendering, preferences, search overlay frame, generated route manifest, index projection data, foundations and pattern index data |
| Route module | route first mounts | that view's rendering code and copy |
| Data chunk | with its route module | detail manifest chunk, icon manifest, colour/foundation token data, pattern data, search index |
| Component file | a view first mounts that component | the single self-contained `components/<slug>.js`, imported exactly as a consumer imports it, never bundled |

Component files are imported by dynamic import of their
same-origin relative path, one file per component. A defined
component is never re-imported or redefined; unmounting removes
DOM and listeners, never code or definitions. Route modules are
same-origin files under `showcase/`, cached by the browser after
first mount. Module URLs may carry the short build SHA as a query
suffix so a new deploy never mixes old shell with new route code;
component file URLs carry no suffix, because the file a visitor
copies must be the file that ran.

The route manifest in the shell bundle is the minimum for
navigation, unknown-route suggestions, titles, and breadcrumbs:
path, slug, heading, nav fields, query-key shapes. Full API
tables, scenario data, and composition copy live in route chunks,
never in the shell. This split is what keeps the shell budget
reachable as documentation grows.

### 6.2 Budgets (gzip, deterministic, CI-measured)

| Payload | Cap | Manifest field |
|---|---|---|
| Shell plus index (HTML, shell CSS/JS, route manifest, index projection) | 60 KB | authored shell row |
| Any detail, foundations, or pattern route module plus route-owned data | 35 KB (35840 bytes) | `budgetBytes` per row |
| Search route module plus search index | 35 KB, index target 20 KB hard cap 28 KB inside it | search row |
| Detail manifest chunk | 8 KB, inside the detail 35 KB | chunk check |
| Index projection | 24 KB, inside the shell 60 KB | chunk check |
| Home route module plus hero demo component files | 35 KB route-owned, demo files counted in readout | home row |
| Component files a route imports | own per-file tiers, counted in the route readout, not double-counted into 35 KB | readout only |

The icons route is the known pressure point: the icon manifest
counts in its readout and inside its 35 KB. If it alone exceeds
the cap, the remedy is manifest compression or family-split lazy
loading owned by the manifest seat, never a silent budget raise
(shell conflict C8, carried). A budget change is a manifest edit
with a stated reason, reviewed like a slug rename.

The shell displays a per-route byte readout ("This page: NN KB",
gzip, tabular numerals following the numeral setting) computed
from `route-bytes.js`. If that file is absent (local build), the
readout is omitted rather than estimated. Prefetched-but-unvisited
bytes are reported separately from initial payload in CI, never
folded into the readout.

### 6.3 Preload and prefetch rules

`preload` values, closed:

- `intent`: fetch the route module and its chunks when a link to
  it is hovered or focused for 120ms, or on pointerdown.
  Prefetch fetches, never executes. This is the value for detail,
  foundations-page, and pattern-page rows.
- `idle-neighbour`: additionally, after the current route is idle,
  prefetch the prev/next rows in manifest order. Reserved for
  detail and pattern rows only, and only the immediate neighbours;
  reading order is the one prediction the manifest can honestly
  make.
- `never`: no prefetch. Search index (loads on overlay open or
  search mount), unknown, and any row whose chunks include the
  icon manifest: the contact sheet is heavy and its visitors
  arrive deliberately.

Suppression, all rows: data saver on, connection reports 2G or
slow-2G, or the link is in the touch drawer and has never been
visited (no hover exists; pointerdown still applies). No
speculative prefetch of all routes, no idle crawl of the library:
the library total is far beyond a slow-connection budget, and
spending a visitor's data on unvisited pages is banned. Rapid
navigation races resolve by mount token; the last requested route
wins, stale imports mount nothing, move no focus, write no title.

### 6.4 Loading, error, offline

Route mount shows the view skeleton only if loading exceeds
150ms; heading and title are correct from the first frame because
the manifest row carries them, so focus can move immediately. A
failed route or component import renders the route error view
naming what failed by slug, with Retry and links to components
index and home; shell chrome keeps working; error copy claims
the load failed, never that the component is missing. Offline
after first load: visited routes keep working from browser cache,
unvisited routes show the error view with offline wording. No
service worker in this phase; offline is cache luck, not a
promise, and no copy claims otherwise.

## 7. Titles, breadcrumbs, navigation

### 7.1 Title templates

Document title is set on mount, before focus moves. Templates
are manifest data with `{name}`-style placeholders filled from
the row; Bangla templates come from the strings catalog and are
draft until speaker review, which the manifest records per row
rather than hiding. Slugs, tags, and the word BazaarUI stay Latin
in both languages.

| Route | EN template | BN template shape |
|---|---|---|
| home | `BazaarUI - Single-file Web Components for ecommerce marketplaces` | strings-catalog equivalent |
| components-index | `Components - BazaarUI` | `{components} - BazaarUI` |
| component-detail | `{name} - Components - BazaarUI` | `{name} - {components} - BazaarUI` |
| foundations-index | `Foundations - BazaarUI` | `{foundations} - BazaarUI` |
| foundations-page | `{name} - Foundations - BazaarUI` | `{name} - {foundations} - BazaarUI` |
| patterns-index | `Patterns - BazaarUI` | `{patterns} - BazaarUI` |
| pattern-page | `{name} - Patterns - BazaarUI` | `{name} - {patterns} - BazaarUI` |
| search, no query | `Search - BazaarUI` | `{search} - BazaarUI` |
| search, query | `Search: {q} - BazaarUI` | `{search}: {q} - BazaarUI`, q as text |
| unknown | `Page not found - BazaarUI` | strings-catalog equivalent |

A filtered index or a preset detail does not change the title;
the view name is the title, state is the page's business. Search
is the one exception because the query is the view.

### 7.2 Breadcrumbs

Generated per row, rendered by the shell frame: 44px rows,
`aria-label="Breadcrumb"`, current page as text with
`aria-current="page"`, ancestors as real links carrying any
global override keys currently in force.

| Route | Trail |
|---|---|
| home, indexes, search, unknown | none (the h1 names the view) |
| component-detail | Components, group label (to filtered index), component name |
| foundations-page | Foundations, page name |
| pattern-page | Patterns, pattern name |

Group label is the nine-group manifest label, not a shell rollup
label, so the breadcrumb, the index filter it links to, and the
search meta line all say the same word.

### 7.3 Navigation section and active state

Four header destinations in fixed order: Home, Components,
Foundations, Patterns. Search and Preferences are header actions,
never navigation links. Sidebar order: Home, Components index,
the nine component groups with their shipped detail rows,
Foundations index plus eight pages, Patterns index plus six
patterns. Proposed components appear in no sidebar row; the index
is their home until they ship.

Exactly one link in the rendered navigation carries
`aria-current="page"`: the current concrete row's link. Index rows
carry it only on the exact index route; detail, foundations, and
pattern rows mark their header destination section-active without
`aria-current`, and mark their group heading row by weight only.
Unknown and search rows carry `aria-current` nowhere; an unknown
route belongs to no section. Active styling is never colour-only
(fill, weight 700, inline-start bar; forced-colors mapping per
shell seat).

## 8. Search and screenshot projections

### 8.1 Search index entries

Search generation reads the route manifest alongside the
component, icon, token, foundations, and pattern manifests. Each
route row's `searchEntry` seeds at most one entry; the search
index entry shape (kind, id, titles, summaries, meta, terms,
href) is owned by the docs-search seat. Route-manifest rules:

- Shipped component: kind `component`, href the detail route;
  attribute/event matches href the detail route with
  `section=api`, generated, never assembled at runtime.
- Proposed component: kind `component` with proposed status in
  meta, href `#/components?q=<tag>`. Never a detail href (D3).
- Pattern: href the pattern route. Foundations page: href the
  page route; a declared section: href the page route with
  `section=<slug>`, now that section 4.3 ratifies the key.
- Icon: href `#/foundations/icons?q=<key>&detail=<key>`, valid
  because `detail` is in the registry (section 4.3).
- Token: href the colour page with `q=<name>` for colour tokens,
  the tokens page with `q=<name>` for non-colour tokens. The
  docs-search seat left this open (its C7); side taken here:
  each token kind lives on the page that documents it, conflict
  C7.
- Home, indexes, search, unknown: no entry. Browsing rows on the
  empty search page link to the three index routes, generated
  from the manifest, counts computed from the index.

Every generated href is validated against this route table at
generation time. An href naming an unregistered slug, a proposed
detail route, or an unregistered query key fails generation.

### 8.2 Screenshot artifact inclusion

The responsive seat owns viewports and cells; the route manifest
owns which routes enter the matrix, so the matrix regenerates
when routes do.

Tiers are cumulative: `extended` rows also get their `core`
cells, and `sampled` is the only tier below core.

| Tier | Routes | Cells |
|---|---|---|
| `core` | every concrete route (51 at spec time) | gate mobile 390x844 and gate desktop 1440x900, light, English, LTR, reduced motion |
| `extended` | home, components index, one detail, colour, icons, one pattern, search, plus rows marked extended in section 5.3 | dark at both gates; Bangla, RTL, Bangla-RTL at 390; forced-colors at 1440; floor, transition pair, landscape, cap cells |
| `sampled` | unknown route, route error view | one cell per gate viewport |
| `none` | proposed components (no route), alias forms | alias landing asserted by navigation tests, not screenshots |

Each capture carries a manifest entry (route path, viewport,
theme, language, direction, motion, forced-colors, commit SHA)
and uploads as a CI artifact always, pass or fail, never
committed to the repository and never pushed as rendered frames.
No pixel-diff gate before user-approved baselines exist. A route
added by generation enters the core matrix automatically; a
route whose row lacks a screenshot tier fails generation, so
coverage cannot silently shrink.

## 9. Generation and validation

### 9.1 Pipeline

```text
manifest/components/*.json   (authored, API manifest spec)
manifest/foundations.json    (authored, this spec section 5.1)
manifest/patterns.json       (authored, patterns seat)
manifest/routes.shell.json   (authored, this spec)
        |
        v  tools: generate-routes (CI and local, deterministic)
showcase/route-manifest.js   (generated, committed)
        |
        +--> shell router, navigation, breadcrumbs, titles
        +--> search index generation (href validation)
        +--> screenshot matrix route list
        +--> dead-link validation corpus
        +--> route-bytes.js at deploy (measured, not committed)
```

Generation is deterministic: manifest order preserved (authored
shell rows, then group order and entry order, foundations order,
pattern journey order), keys in schema order, no timestamps in
the committed projection. Regenerate-and-diff in CI: a stale
projection fails the build and names the file. Appliers never
hand-edit the projection; a hand edit is drift and the diff gate
says so. Generation refuses to emit a partial table: any invalid
input fails the whole generation with every error listed, because
a route table missing one row is a site with a silent hole.

### 9.2 Validation rules (CI, all must pass)

- V-R1 Schema: every authored manifest validates against its
  closed schema; unknown fields fail; required fields present.
- V-R2 Slug grammar: every slug matches the grammar, is at most
  48 characters, is not reserved, and is unique in its family.
  Component slug equals tag minus `bz-`; shipped file exists and
  defines the tag; proposed entry has no file and no route row.
- V-R3 Expansion counts: concrete rows equal authored rows plus
  shipped components plus foundations entries plus pattern
  entries; foundations entries number exactly eight; pattern
  entries exactly six until a pattern admission changes the
  manifest and this spec together.
- V-R4 Path uniqueness: no two concrete rows share a path; no
  alias equals a concrete path; no alias targets a missing or
  proposed detail route.
- V-R5 Query registry: every row's queryKeys are a subset of
  section 4.2 for that route, values match the registry, write
  modes match section 4.5; no row declares a refused key.
- V-R6 Modules and chunks exist on disk, are same-origin paths
  under `showcase/` or `components/`, and contain no external
  URL. Every component slug in a row's components list is
  shipped. Foundations rows list no components.
- V-R7 Budgets: measured gzip per row at or under budgetBytes;
  shell total at or under 60 KB; index projection at or under
  24 KB; search index at or under 28 KB. Over-budget names the
  row and the measured bytes; raising a cap is a reviewed
  manifest edit, never a validator edit.
- V-R8 Titles and headings: both languages present for every
  row; Bangla draft status recorded; no title contains a count,
  a claim, or an emoji.
- V-R9 Search hrefs: every generated search href resolves
  against the route table and query registry.
- V-R10 Screenshot tiers: every concrete row has a tier; core
  matrix route list equals the concrete route list.
- V-R11 Emoji and external scan: zero emoji and zero external
  references in manifests, projection, and route modules.
- V-R12 Alias evidence: every exact alias row carries its
  justification (published link or ratification reference).

### 9.3 Dead-route and dead-link validation

Two directions, both mechanical:

- **Links to routes.** Every hash href in showcase markup, route
  modules, demo data, README, and generated projections is
  extracted and resolved against the route table plus alias
  table. An href that resolves to unknown fails CI and names the
  file and href. Demo-internal example destinations must be
  marked inert in demo data; an unmarked dead demo link fails
  like any other. External links are checked only for being
  declared external in the manifest of the page that carries
  them; the shell itself carries none beyond the repository link
  in the footer.
- **Routes to links.** Every concrete route is reachable: it
  appears in navigation, or is linked from its index row, or is
  the search or unknown route. An orphan detail row (shipped
  component missing from its group) fails generation. Prev/next
  chains cover every detail and pattern row exactly once.

The browser-check matrix then exercises the table live: every
concrete route cold-loaded and via in-shell navigation renders
its h1 and title; every alias lands canonical with history
replacement; sampled unknown shapes render the unknown view.

### 9.4 Adding, shipping, renaming, removing

- **New proposed component:** manifest entry only. No route, no
  nav row, index card and search entry generated. Nothing else
  edited.
- **Shipping a component:** file added, status flipped, `since`
  set, in one commit. Generation adds the detail row, nav row,
  alias targets retarget, search href retargets, screenshot core
  gains a route, prev/next chains rewire. If any of those needs a
  hand edit, generation is incomplete and that is the bug.
- **New pattern or foundations page:** admission by evidence per
  the patterns seat, manifest entry, cap check (six patterns,
  eight foundations) amended in this spec in the same commit.
- **Renaming a slug:** breaking. The old slug becomes an exact
  alias row to the new route in the same commit, the manifest
  records the rename in `legacyNames`, and the alias is never
  removed while the showcase exists. Preset, scenario, and
  section ids follow the same rule inside their routes.
- **Removing a component or page:** the route becomes an alias to
  its index (components) or foundations index, with the removal
  stated on the landing view by the index copy, never a bare
  unknown for a once-published route. Removal of a shipped
  component is a library breaking release, not a docs edit.

## 10. Deep-link stability, unknown and malformed handling

### 10.1 The promise

A canonical hash route that has shipped in a deployed showcase
keeps resolving to the same view, or history-replaces through a
declared alias to its successor view, indefinitely. Query state
that was valid when published keeps its meaning: enumerated
values are never repurposed, stage slugs keep naming stage
widths (the width behind a slug may be retuned by at most the
manifest edit that says so; the slug keeps meaning "the phone
stage"), preset and scenario ids keep naming the same curated
state or alias to it. Global override keys keep their values and
precedence. This promise is why the registry is closed and why
renames cost an alias row: links in issues, chats, and other
people's documentation are part of the product.

### 10.2 Unknown route

Rendered for: unknown path, unknown component/foundations/pattern
slug, proposed component detail URL, unregistered legacy alias,
wrong-case path, American-spelling foundations slug, empty or
double interior segment, percent-encoded path segment, over-long
hash. Behaviour (shell seat section 11, binding): bad hash stays
in the address bar; no redirect home; no silent correction;
title "Page not found - BazaarUI"; h1, one plain sentence,
attempted path as mono text in an LTR island truncated at 80
characters with a copy button; recovery links Search (overlay
prefilled with the last segment when it looks like a slug),
Components index, Home; up to three nearest suggestions by slug
edit distance and prefix from the manifest, computed never
hardcoded, zero suggestions valid. No `bz-empty-state` (its
closed kinds have no not-found kind), no invented scene artwork,
no aria-current anywhere. Bangla rendering covers all copy; the
attempted path stays Latin mono. A proposed-component URL gets
one addition: when the slug matches a proposed entry, the first
suggestion is that component's index card and the sentence says
the component is proposed and has no page yet, because that is
known and saying only "not found" would hide it.

### 10.3 Malformed query on a valid route

The route renders; the query is repaired. Invalid keys and
values stripped by replacement, duplicates resolved first-wins,
undecodable query dropped whole, free text rendered as text.
Unknown preset or scenario renders the default with a caption
naming the requested id as escaped text. Nothing in query
handling ever renders the unknown view, moves focus, or throws.
A hash that is only a query (`#?theme=dark`) is malformed path
structure and renders unknown with globals applied; the canonical
form is `#/?theme=dark`.

### 10.4 Focus and scroll restoration (contract reference)

Mechanics owned by the shell seat section 10; the route manifest
guarantees the inputs: heading text known before load, section
enumerations per row, breadcrumb and nav identity per row.
Contract: link activation moves focus to the new h1 with the
programmatic ring and scrolls to top or the section target;
cold load moves no focus and scrolls to top or section; Back and
Forward restore route, query state, scroll position, and focus
to the invoking link where it still exists, else the h1;
section-only changes are not route changes (no remount, focus to
the section heading only when a section link was activated);
scroll restoration is manual and per history entry, in memory
only, nothing about navigation history persisted. Route swap is
instant in both motion modes. Any route row whose heading or
sections are missing breaks this contract, which is why V-R8 and
the section enumerations are generation gates.

## 11. Acceptance checks (measurable)

Every check runs in CI (validator plus browser-check matrix) or
is a named manual pass. "Looks right" is not a check.

- A1. Route table: generation from the authored manifests emits
  exactly 51 concrete rows at spec-time inputs (1 home, 1
  components index, 32 detail, 1 foundations index, 8 foundations
  pages, 1 patterns index, 6 pattern pages, 1 search) plus the
  unknown template; the count is computed, and a fixture manifest
  with one component flipped to shipped emits 52.
- A2. Proposed gate: for each of the 40 proposed entries, no
  concrete row, no nav row, and no search detail href exists;
  cold-loading `#/components/<proposed-slug>` renders the unknown
  view naming the proposed status with the index card as first
  suggestion; `#bz-<proposed-slug>` lands on
  `#/components?q=bz-<proposed-slug>`.
- A3. Every concrete route cold-loaded and reached by in-shell
  navigation renders its manifest h1 and document title in
  English and Bangla; exactly one aria-current in navigation,
  none on search and unknown.
- A4. Aliases: `#top`, `#components`, `#icons`, `#colour`,
  `#typography`, `#tokens`, three sampled `#bz-<shipped-slug>`,
  three sampled `#/components/bz-<slug>`, and one section-path
  form each land on the canonical route with history replacement
  (Back does not return to the alias); `#bz-not-a-component`
  renders unknown.
- A5. Unknown shapes: unknown path, unknown slug, wrong-case
  path, `#/foundations/color`, double-slash path, empty segment,
  percent-encoded segment, and a 2049-character hash each render
  the unknown view with the bad hash preserved, no aria-current,
  recovery links present, console clean.
- A6. Query registry: each global key with each valid value
  applies on home, one detail route, and the unknown route;
  invalid values are stripped with the view rendered; each
  route-local key with a valid value reproduces its state from a
  cold link; a refused key (`density`, `variant`, `state`,
  `family` on icons) is stripped and changes nothing; an unknown
  key is stripped; duplicate keys resolve first-wins; a malformed
  percent sequence renders defaults.
- A7. Section deep links: cold load of a detail route with each
  section value scrolls to that heading with focus unmoved;
  activating a section link moves focus to the section heading
  without remount; the same for one foundations page and one
  pattern page.
- A8. Preset and scenario: a copied detail link reproduces
  preset and stage; an unknown preset renders the default with
  the caption; the same pair for pattern scenario; stage slugs
  set the stage container to the manifest width within 1px and
  never scale the component.
- A9. Budgets: shell plus index at most 60 KB gzip; every route
  row measured at or under its budgetBytes; index projection at
  most 24 KB; search index at most 28 KB; the byte readout on
  three sampled routes equals the CI-measured value, and with
  route-bytes absent the readout is omitted, not estimated.
- A10. Lazy discipline: cold load of home and of one detail deep
  link fetches no component file outside the row's components
  list (network log asserted); the search index is not fetched
  before overlay open or search mount; the icon manifest is not
  fetched before the icons route mounts.
- A11. Prefetch: hovering a detail link 120ms fetches its module
  and chunk without executing; with data saver emulated, no
  prefetch occurs; no idle crawl fetches an unvisited route
  beyond prev/next neighbours of a detail or pattern route.
- A12. Dead links: the link extractor over showcase markup,
  route modules, demo data, README, and projections reports zero
  hrefs resolving to unknown; seeding a dead href in a fixture
  fails CI naming file and href; every concrete route is
  reachable from navigation or its index.
- A13. Regenerate-and-diff: editing an authored manifest without
  regenerating fails CI naming the projection; hand-editing the
  projection fails the same way; generation output is byte-stable
  across two runs.
- A14. Focus and scroll: keyboard navigation to a detail route
  lands focus on the h1 with the programmatic ring; Back restores
  scroll position and focus; cold load leaves focus untouched and
  first Tab reaches the first skip link; section change by URL
  edit scrolls without moving focus.
- A15. Search destinations: every generated search href resolves
  against the route table (validator), and sampled results land
  as tabled in section 8.1: shipped component detail, attribute
  match to `section=api`, proposed to filtered index, icon to
  icons route with detail open, colour token to colour page,
  non-colour token to tokens page, foundations section to its
  section.
- A16. Screenshot matrix: core cells exist for all 51 concrete
  routes at 390x844 and 1440x900; extended and sampled cells per
  section 8.2; each capture carries its manifest entry; artifact
  uploads on pass and fail; no screenshot is committed.
- A17. Failure honesty: blocking one route module renders the
  error view naming the slug with working Retry and shell
  navigation intact; rapid A-B-A navigation mounts only the final
  route with matching title and heading; console clean.
- A18. Zero emoji, zero external: emoji scan and external-URL
  scan over manifests, projection, route modules, and rendered
  home, detail, icons, and unknown views in English and Bangla
  report zero.
- A19. Manual pass recorded per release: screen-reader route
  change announcement, Bangla title and breadcrumb review, and
  the user's design verdict on the contact sheet. Geometry and
  route assertions passing is not presented as design approval.

## 12. Conflicts — side taken, audit seat 97 ratifications

- C1. **Detail route slug vs tag.** Shell and docs-search use
  `#/components/<slug>`; component-detail and system-api-manifest
  section 4.1 use `#/components/<tag>`. Side taken: slug is
  canonical (shorter, matches the file stem a visitor copies, and
  the legacy `#bz-<slug>` anchor already carries the prefix the
  tag form would duplicate); the tag form is a declared alias so
  no link written from either spec breaks. Audit 97 ratifies; the
  API manifest sentence is corrected by the applier.
- C2. **Proposed detail route.** Components-index section 12.3
  links proposed cards to a spec-mode detail route; docs-search
  section 8.4 refuses to link proposed components to a detail
  route. Side taken: no detail route until shipped (task ruling,
  D3). A spec-mode page would still be a page implying a
  component; the index card plus spec file link carries the same
  facts honestly. Audit 97 ratifies; index card link target
  changes to the filtered index self-link plus spec link.
- C3. **Section form and values.** Shell and seat 85: query key
  `section` with values overview/examples/states/api/
  accessibility/honesty. Detail seat: path segment with values
  playground/code/states/api/accessibility/guidance/related,
  matching its real section order. Side taken: query form (seat
  85, one mechanism for detail, foundations, patterns) with the
  detail seat's values (the sections that exist); the path form
  aliases in. Shell section values overview/examples/honesty name
  sections the template does not have and are dropped before
  shipping, so no published link depends on them. Audit 97
  ratifies the value set.
- C4. **Query keys beyond seat 85.** Page seats requested keys
  seat 85 had not registered. Side taken: the additions in
  section 4.3, each tied to linkable state a screenshot cell must
  reproduce; refusals in section 4.4 stand even where a page seat
  asked (`density`, icons `grey`/`test`). Audit 97 ratifies or
  strikes row by row; appliers implement the registry as tabled
  here, not as each page seat spelled it.
- C5. **Icons key spellings and `ns` values.** Icons seat:
  `family`, `surface`, `size` 16/20/24/32, `grey`, `detail`,
  `test`. Seat 85: `ns`, `mode`, `size` 14-32 set. Side taken:
  seat-85 spellings `ns` and `mode` (published-link stability
  argument already made there), seat-85 size set, icons seat's
  `detail`/`filled`/`rtl` adopted, `family`/`surface`/`grey`/
  `test` refused; `ns` values become the family enumeration
  (section 4.7). Audit 97 ratifies.
- C6. **Unknown query keys: preserve vs strip.** Shell seat
  preserves unknown keys in the address bar for a future shell;
  seat 85 strips them. Side taken: strip (seat 85). A closed
  registry that preserves unknown keys is not closed, and a
  future key can be added by amending the registry before any
  link needs it. Audit 97 ratifies.
- C7. **Token search destination.** Docs-search left colour page
  vs tokens page open. Side taken: each token kind lands on the
  page that documents it (section 8.1), with `q` prefilled.
  Audit 97 ratifies.
- C8. **Stage values: pixel numbers vs slugs.** Patterns seat
  values are 320/390/768/1024/full; detail seat offers
  320/390/768/full; seat 85 requires slugs. Side taken: slugs
  compact/phone/tablet/desktop/full with manifest widths
  (section 4.6); numeric labels remain the visible control text.
  Audit 97 ratifies the slug names.
- C9. **Localisation and honesty pages have no page spec.** The
  shell promises eight foundations pages; six have specs. Side
  taken: routes, titles, breadcrumbs, and index entries are
  declared now so navigation never promises a dead link; content
  assembles from strings/glossary, global-toggles coverage, and
  demo-data disclosure. Audit 97 either commissions two page
  specs or ratifies assembly. Until content lands, the pages
  render their assembled content or the route does not ship in
  navigation; a coming-soon page is banned.
- C10. **Taxonomy in breadcrumbs and index filter.** Shell seven
  rollup groups vs index/API-manifest nine groups. Side taken:
  nine groups everywhere the route manifest speaks (breadcrumb,
  `group` values, nav order), with shell and home rollups derived
  per the API manifest mapping. This follows the API manifest's
  own ruling input; audit 97 owns the final taxonomy ratification
  and a change there is a manifest edit, not a route edit.
- C11. **Foundations index and patterns index richness.** Shell
  renders both indexes from manifest data; patterns seat designs
  a richer patterns index (cards, journey order). Side taken:
  shell-rendered from the pattern manifest, with the patterns
  seat's content model (title, description, icon, component and
  scenario counts computed) as the manifest fields it renders.
  No separate index module; if the design outgrows shell
  rendering, the row's module field changes and nothing else
  does. Audit 97 ratifies.
- C12. **Search overlay vs search route.** Carried from shell
  C11, settled by the docs-search seat: overlay for speed, route
  for shareability, one engine. Route manifest consequence: the
  search row exists, the overlay writes no URL while typing, and
  submitting from the overlay navigates to the route. No audit
  action beyond noting closure.

## 13. Non-goals

- No history-API routing, server rewrites, per-route static HTML,
  or server-side rendering; one static document, hash routing.
- No service worker, offline promise, install prompt, analytics,
  telemetry, or any external request from the shell.
- No route for accounts, cart, wishlist, or any commerce surface;
  commerce chrome belongs to demos inside pattern and detail
  stages.
- No per-component attribute state in URLs, no knob-editor links,
  no demo-input serialisation.
- No new foundations page, pattern, or route template without
  amending this spec and audit ratification; caps are eight and
  six.
- No redesign of page interiors: this spec is the table of
  addresses, the manifest that generates them, and the promise
  that they keep working.
