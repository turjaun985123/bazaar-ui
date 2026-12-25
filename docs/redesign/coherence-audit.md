# BazaarUI redesign - docs coherence audit (applier seat 75)

Date: 2026-12-25. Scope owned by this seat: `showcase/routes.json`,
`showcase/shell.js`, glyph sweep of `docs/redesign/design/*.md`, and
this file. Everything else was read, not edited. Static analysis only:
no local build, linter, test run, or server. `node --check` on
`showcase/shell.js` passes; `showcase/routes.json` parses as JSON;
seat 70 `mountSearchOverlay` import resolves to a function.
`tools/validate.mjs` was run once statically (see section 5); the
repository gate as a whole still fails on other seats' surfaces and
nothing here claims otherwise.

## 1. Route registry verdict

`showcase/routes.json` carries 9 templates and 60 concrete routes:
home 1, components index 1, component detail 42, foundations index 1,
foundations pages 8, patterns index 1, pattern pages 5, search 1.
Counts in the file (`concreteRoutes` 60, `componentDetailRoutes` 42,
`foundationsPages` 8, `patternPages` 5, `proposedComponents` 29,
`withheldPatterns` 1) match the routes array exactly.

Module resolution, before this seat: 58 of 60 routes resolved to a
page module on disk or to the shell. Two pointed at missing files:

- `#/foundations/tokens` pointed at missing
  `showcase/pages/foundations-tokens.js`. Fixed here: remapped to
  `showcase/pages/foundations-type.js` (page `foundations-type`),
  the landed seat 51 module whose slug table already handles
  `tokens` as its spacing view, alongside `typography`, `motion`,
  and `accessibility`. After the fix that module serves 4 routes.
- `#/components` points at missing `showcase/pages/components.js`.
  This is blocked seat 46 (components index). Note the filename the
  route table and shell fallback both expect is `components.js`,
  not `components-index.js`; seat 46 must land under that name or
  the coordinator must remap the route. Until then the shell renders
  its honest not-yet-available state for this route. Not passed
  silently: named here and in the seat report.

After this seat: 59 of 60 routes resolve; the one unresolved route
is the seat 46 components index above. The two shell-rendered index
routes (`#/foundations`, `#/patterns`) resolve through the shell
index fallback by design.

Page modules on disk: 14 files in `showcase/pages/`. Thirteen are
routed directly. The fourteenth, `component-detail-controls.js`, is
not an orphan: `component-detail.js` lazy-imports it. No orphan page
modules. `showcase/demo.js`, `registry.js`, and `toggles.js` are
infrastructure imported by pages/shell, not routes.

Shell routing defect found and fixed in `showcase/shell.js`:
concrete `routes.json` rows carry a `slug` field for detail,
foundations, and pattern pages alike, and `matchRoute` copied it
into `params.slug` and validated it against the component registry.
Every foundations slug (`tokens`, `colour`, ...) and pattern slug
(`cart`, `checkout`, ...) therefore failed validation and rendered
the unknown-route view, even though the page modules exist.
`matchRoute` now maps the row slug to the param its section
validates (`slug` for components, `fslug` for foundations, `pslug`
for patterns). The no-`routes.json` fallback table also gained
concrete foundations/pattern rows pointing at the landed modules,
replacing the generic `foundations-page` / `pattern-page` rows that
named modules which do not exist.

Chunk declarations in `routes.json` were stale against landed data
files and are fixed here: colour now declares
`showcase/data/tokens.json`, icons `showcase/data/icons.json`,
pattern pages `showcase/data/demo.json` (product detail also
`icons.json`), the four foundations-type routes and the patterns
index declare no chunk (inline data / shell-rendered), and the
components index declares `manifest/index.json` as the landed data
it will consume (assumption for seat 46 to confirm). One declared
chunk still does not exist: `manifest/components/image-gallery.json`
on the blocked detail route, which is exactly the fetch the detail
page attempts before rendering its blocked state (seat 11).

## 2. Query registry verdict

The closed query-key registry is consistent between
`showcase/routes.json`, `showcase/toggles.js`, and the shell:

- Global keys identical in both files, same order and value sets:
  `theme` (system/light/dark), `lang` (en/bn), `numerals`
  (latn/beng, default by absence), `dir` (ltr/rtl), `motion`
  (system/reduce). Shell link serialisation uses the same five axes
  and defaults.
- Route-local keys: for all 60 concrete routes, the key set,
  enumerated values, and write mode in `routes.json` match
  `localQueryKeysForPath` in `toggles.js` exactly (0 mismatches,
  checked programmatically against the imported registry).
- Refused keys identical: density, variant, state, family, surface,
  grey, test, page. One naming tension, identical in both files so
  not a divergence: `surface` is refused generally yet is a valid
  local key on `#/foundations/accessibility`. The sanitiser honours
  the local definition on that route and strips it elsewhere; the
  refused list should be read as "refused except where a route
  declares it". Owner if reworded: seat 44 (toggles/routes wording).
- Stage slugs and icons namespace values identical in both files.
- Free-text cap 80 and hash cap 2048 agree across routes, toggles,
  and shell.

Page consumption gap (not a registry divergence): the
foundations-type module does not read the `q`, `group`, `copy`, or
`stage` keys declared for `#/foundations/tokens`, nor `q`/`copy` on
typography, nor `section` on motion/accessibility; its spacing
search is an internal input, not URL state. The keys are accepted
and preserved by the sanitiser but have no effect on those pages.
Owner: seat 51 (consume the keys) or seat 44 (drop them from the
registry). Named, not silently passed.

## 3. Slug and tag alias verdict

Canonical detail route carries the slug; tag forms are aliases.
`routes.json` alias table and `toggles.js` `EXACT_ALIASES` agree on
all 6 exact aliases (`#top`, `#components`, `#icons`, `#colour`,
`#typography`, `#tokens`), and the alias rules (shipped tag,
proposed tag to filtered index, section path, one trailing slash)
match the `resolveRouteAlias` implementation. Proposed components
(29) have no detail route and alias to `#/components?q=bz-<slug>`;
the withheld compare pattern and dropped variant-selector have no
route. All consistent.

Two superseded spec claims contradict this and are named, not
edited (outside this seat's ownership beyond the glyph sweep):
`docs/migration-api.md` and
`docs/redesign/design/system-migration-table.md` still state the
tag form `#/components/bz-<slug>` is canonical with the slug form
replacing to it, and map `#typography` to the dead route
`#/foundations/type-spacing`. The applied behaviour is the opposite
on both points. Owners: migration doc seat and the design-spec
owners; a recorded ruling or spec amendment should close this.

## 4. Search overlay wiring (seat 70)

Wired. The shell search dialog's submit-only form is replaced by a
mount point hosting seat 70 `mountSearchOverlay` from
`showcase/pages/search.js`, lazy-imported on first open (prefetched
on hover/focus of the search button), kept mounted across
close/reopen so its session query survives. The export contract
allowed this without editing `search.js`: `mountSearchOverlay(root,
{ formatNumber, onClose, onNavigate })` returns
`{ destroy, focus, setQuery, getQuery }`. The shell passes its
number formatter, closes the dialog on `onClose`, and re-serialises
`onNavigate` hrefs through its own link builder so global
preference keys ride along. Header button, drawer search button,
and the `/` shortcut all open the overlay. If the module import
fails, the dialog renders an honest load-failure note with a link
to `#/search` and a retry button; there is no dead form. Runtime
behaviour in a browser is unverified by this seat (static only);
CI browser-check owns that evidence.

## 5. Image-gallery detail route honesty (seat 11, blocked)

`image-gallery` is not in the component registry (41 registered
components), has no manifest entry, and the old
`components/image-gallery.js` file remains in the repository
unregistered, per R-05. Before this seat its detail route
dead-ended: `matchRoute` rejected the slug because it is absent
from the registry, rendering the generic unknown-route view, and
its tag aliases did not resolve because the shell passed only
registered slugs to the alias resolver.

Fixed in `showcase/shell.js` and `showcase/routes.json` without
registering the component: the blocked slug resolves to the detail
page, which already renders its honest blocked state (no manifest,
not registered, no live preview, old file not presented as the
redesigned component); `#bz-image-gallery` and
`#/components/bz-image-gallery` alias-resolve to that route; the
sidebar lists "Image Gallery (blocked)"; unknown-route suggestions
include it under the same label; and the route row's
`source.status` now reads `blocked` instead of `shipped`. The
component count in the sidebar remains the 41 registered
components. When seat 11 lands, removing the slug from the shell
blocked list and registering it closes this section.

## 6. Link integrity (static)

Method: extracted every `#/...` hash reference and every
`http(s)://` URL from the shipped surface (`index.html`,
`showcase/*.js`, `showcase/pages/*.js`, 19 files), the data surface
(`showcase/data/*.json` plus `showcase/routes.json`, 5 files), and
the docs surface (`docs/**/*.md`, `README.md`, `CHANGELOG.md`, 108
files), then classified each hash reference against the route
table, alias rules, and per-route query keys. Template fragments
ending in `/`, `=`, or `bz-` are counted as dynamic prefixes whose
completed form is generated from registry/manifest data.

- Shipped surface: 99 hash references - 77 concrete routes,
  22 dynamic prefixes, 0 dead, 0 bad query keys. External URLs: 2,
  both the repository URL. No other external destination.
- Data surface: 508 hash references - 427 concrete routes,
  71 tag aliases (all resolving), 10 dynamic prefixes, 0 dead.
  External URLs: 0.
- Docs surface: 172 hash references - 83 concrete routes,
  3 tag aliases, 74 dynamic prefixes, 11 dead, 1 bad-query-key
  example. External URLs: 22, all allowed destinations: repository
  5, Pages site 5, example domains (com/net/org/invalid) 4, W3C SVG
  namespace identifiers 3 (namespace names, not fetched links), and
  `https://...` placeholders 5. Markdown relative links: 1 total,
  0 broken.

The 12 docs-surface dead references, named:

- Intentional unknown-route examples in specs (correct as written):
  `#/Components` x3 (case sensitivity), `#/foundations/color` x2
  (spelling), `#/components//product-card` (empty segment),
  `#/components/product%2Dcard` (percent-encoding),
  `#/components/price-tagg` (typo suggestion example).
- Superseded claims (section 3): `#/foundations/type-spacing` x2.
- Superseded examples: `#/components/bz-product-card/api` in
  `showcase-component-detail.md` (tag-plus-section form does not
  resolve; slug-plus-section does), and the icons example URL in
  `showcase-foundations-icons.md` carrying refused keys `family`
  and `surface` (registry now uses `ns` and `mode`). Owners: the
  respective design-spec seats.

Dead/broken totals: shipped 0, data 0, docs 12 references of which
8 are intentional negative examples and 4 are superseded spec text.
No link in the shipped or data surface points outside the allowed
destinations.

## 7. Design-docs glyph sweep

Zero-emoji gate is repo-wide. The 100 files in
`docs/redesign/design/` were scanned for literal glyphs the
validator bans (backstop ranges U+2190-U+21FF, U+2300-U+23FF,
U+25A0-U+27BF, U+2B00-U+2BFF, U+1F000-U+1FAFF, bullet U+2022,
non-breaking hyphen U+2011, sequence codepoints, Arabic-Indic and
fullwidth digits) plus adjacent math typographic glyphs, and
replaced with ASCII equivalents preserving meaning. No check or
star glyphs were present; no HTML entities or unicode escapes
carried banned glyphs.

Replacements by class, 135 total across 16 files touched:

- U+2192 rightwards arrow -> `->` : 87
- U+2264 less-than-or-equal -> `<=` : 17
- U+2265 greater-than-or-equal -> `>=` : 10
- U+00B1 plus-minus -> `+/-` : 9
- U+03A3 sigma -> `sum` : 4
- U+2286 subset-of-or-equal -> `is-subset-of` : 2
- U+2194 left-right arrow -> `<->` : 1
- U+2260 not-equal -> `!=` : 1
- U+00B2 superscript two -> `^2` : 1
- Digit-fold regex literal ranges -> unicode escapes
  (`\u09E6-\u09EF` etc., identical semantics, codepoint-reference
  form): 1 line in `system-numerals-locale.md`
- U+0964 danda as subject -> `(U+0964)` reference: 2
  (`component-toast-stack.md` announce template,
  `system-bangla-strings-glossary.md` punctuation rule). These two
  were the only validator EMO hits inside the design docs; the
  remaining danda occurrences sit after Bangla text and pass the
  validator context predicate.

Files touched: badges-chips, component-free-delivery-progress,
component-media-viewer, component-payment-picker,
component-price-summary, component-stock-status, component-toast-stack,
icon-manifest-contact-sheet, icons-category-a, motion,
radius-shadow-elevation, system-bangla-strings-glossary,
system-event-manifest, system-numerals-locale,
system-token-icon-reconciliation, typography (all `.md` under
`docs/redesign/design/`).

Re-scan after the sweep: 0 remaining literal banned glyphs in the
100 design files. Remaining non-ASCII is validator-allowlisted in
the docs-design class: Bangla script and taka sign, em dash 2507,
en dash 386, middot 176, section sign 84, ellipsis 78,
multiplication sign 74, danda 53 (in Bangla context), minus sign
37, curly quotes 4. Spec meaning, numbers, and code semantics were
not changed; the one code-block edit is the digit-fold regex escape
form with identical ranges.

Validator cross-check: one static `tools/validate.mjs` run before
the danda fix reported FAIL overall (916 violations, 4 not-run,
other seats' surfaces) with emoji hits 61; exactly 2 of its EMO
failures were inside `docs/redesign/design/` (the danda pair above,
fixed after the run and re-scanned clean by the sweep scanner).
The other 28 EMO failures sit in components, showcase pages, and
README - owners are those component/page seats and blocked seat 71
(README), named here, not passed. The validator was not re-run
after the final two-line fix; parallel seats are still landing.

## 8. Remaining named incoherences and owners

1. Seat 46 components index absent: `#/components` renders the
   shell not-yet-available state; expected module filename is
   `showcase/pages/components.js`. Also to confirm the
   `manifest/index.json` chunk assumption recorded in section 1.
2. Seat 11 image-gallery blocked: route resolves to the blocked
   state (section 5); manifest entry and registration outstanding;
   old emoji-bearing component file remains unregistered.
3. Seat 68 strings and seat 71 README: blocked seats, not audited
   beyond link extraction; README carries 3 validator EMO hits.
   Neither surface is passed by this audit.
4. Seat 51 foundations-type query consumption gap (section 2), or
   seat 44 registry trim.
5. Migration/design spec superseded claims: tag-form canonical,
   `#typography` target, tag-plus-section example, icons example
   query keys (sections 3 and 6). Owners: respective spec seats;
   needs a recorded ruling or spec amendment, not a silent edit.
6. Refused-key wording tension for `surface` (section 2). Owner:
   seat 44.
7. Pattern page header comments still describe `routes.json` as
   pointing at generic pattern modules; the route table now names
   the landed per-pattern modules. Comment-only drift, owners are
   the pattern page seats.
8. Search overlay, blocked detail, and foundations/pattern routing
   fixes are statically verified only (`node --check`, import
   resolution, registry comparison). Browser behaviour, focus
   handling, and rendered states remain CI browser-check and
   owner-verdict territory.
