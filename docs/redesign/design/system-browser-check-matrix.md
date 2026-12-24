# BazaarUI redesign -- browser-check matrix (designer seat 91)

The CI runtime verification suite for the redesign: one browser-check
program, run only in GitHub Actions, that drives headless Chromium
(Playwright, pinned devDependency, CI only) over the showcase routes,
the standalone component fixtures, and the live GitHub Pages site, and
asserts what static checks cannot -- zero console and page errors, no
horizontal overflow, every control exercised from the API manifest,
rendered text free of emoji, icons rendered as custom inline SVG,
zero dead or broken links including shadow DOM, same-origin-only
network, keyboard and focus behaviour, and a screenshot artifact the
owner judges design from.

This spec is design only. It writes no product code. Phase 3 appliers
implement it as an extension of the existing `tools/browser-check.mjs`,
sharing the one text-scan module with the validator
(`tools/lib/text-scan.mjs`, seat 90). The whole file is plain ASCII by
construction; every glyph under discussion is named numerically
(U+XXXX), never pasted, so this file passes the scanner it specifies.

Sources integrated: Phase 1 verification and emoji-audit directive,
keyboard navigation patterns, screen-reader and shadow-DOM directive,
and RTL readiness (`docs/redesign/research-integration.md`); Phase 2
integration rulings R1-R5 and batch notes
(`docs/redesign/design-integration.md`); system-validator handoffs
(seat 90: EMO-010 rendered scan, section 6.4 same-origin proof,
ICO-007 unknown-key runtime fallback, section 9.1 standalone fixture,
EVT-004 redaction, EVT-005 interaction declarations, LAY-006/007
runtime overflow and one-sticky-bar, MOT-002 end-state parity,
section 16.1 CI job order and verify-live contract); system-api-
manifest interactions schema and runtime complement R1-R4 (seat 88,
section 11.5 and section 15); system-event-manifest runtime check
(seat 89, section 8.3); showcase-responsive screenshot viewports and
matrix (seat 84, sections 15-16); showcase shell route grammar,
global toggles axes, component detail, and demo-data determinism
(seats 73-84); focus and forced-colors Playwright specification
(seat 7, section 10.3, tests T1-T13); motion browser matrix
assertions (seat 6, section 9.4); icon manifest contact sheet proof
layer (seat 23, section 7.5); and the current
`tools/browser-check.mjs`, `.github/workflows/ci.yml`, and
`.github/workflows/pages.yml` as the baseline to extend, not replace.

## 1. Laws the suite exists to enforce

1. Runtime proof, not static inference. A green validator run never
   implies a working page. This suite is the only evidence for
   rendering, layout, focus, events, and network behaviour, and its
   report states that boundary in both directions: it does not prove
   design quality, screen-reader behaviour, or real-device behaviour.
2. Zero emoji in rendered output. Light DOM and every shadow root,
   after load and after each declared interaction, scanned by the
   identical shared scanner the validator uses on source. Demo data
   is authored content; a pictograph arriving through it fails here
   even if its source encoding evaded the static scan.
3. Zero external anything at runtime. Every request in every cell is
   same-origin; zero `data:` or `blob:` subresources; zero font
   requests; no service worker; no websocket. Navigation links are
   the only external URLs and they are never fetched by the suite.
4. Every control exercised, derived from data. Controls come from
   the API manifest interaction declarations (seat 88 section 11.5),
   never from a hand-maintained list in the check program, so a new
   component cannot ship unexercised and a removed control cannot
   leave a stale assertion passing vacuously.
5. Single-file proof outside the showcase. Each shipped component,
   copied alone into a directory outside the repo tree, defines,
   renders, and behaves with zero network beyond its own file.
6. The owner's eyes are the final design gate. Screenshots are an
   artifact for judgement, uploaded always, never committed, never
   pushed as rendered frames to GitHub, and never pixel-diffed
   against unapproved baselines. Geometry assertions passing is not
   presented as design approval.
7. Honest run accounting. Every planned cell is reported PASS, FAIL,
   or NOT-RUN with a reason; NOT-RUN in the tier the gate requires
   fails the gate. No silent retries, no quarantine tier, no skipped
   cell dressed as a pass. A flaky cell is a defect in the product
   or the suite, investigated, never averaged away.
8. CI is the only judge. No local builds, linters, tests, or servers
   (workspace law). Appliers push a branch once, read the complete
   consolidated report, and fix in one round; the suite is designed
   so one push produces the whole failure list, not a drip feed.
9. Playwright is CI-only. It stays a pinned devDependency; the
   library and showcase remain zero-dependency, and nothing in this
   suite may leak a test hook, a fixture, or a dependency into
   shipped files. The suite drives components as a user does --
   accessible names and roles, never CSS selectors into shadow DOM
   for interactions (seat 88 section 11.5).

## 2. Baseline: what exists today and what changes

Current `tools/browser-check.mjs` (kept, extended): serves the repo
statically on 127.0.0.1, drives headless Chromium at 390x844 and
1440x900 with `colorScheme: light` and `reducedMotion: reduce`,
asserts zero console errors, page errors, failed requests, and HTTP
400-or-above responses; no horizontal overflow
(`scrollWidth <= clientWidth`); zero dead links (`href="#"`) and zero
broken in-page anchors including shadow DOM; cart badges start empty
in header and mobile bottom nav, read 1 after add-to-cart with a
toast; cart drawer opens and closes; dark-mode toggle flips both
ways; component search filters the index (`cart` yields 5 of 32);
screenshots land in `artifacts/browser-check/` for CI upload. CI runs
validate and browser-check as parallel jobs; Pages deploys after
validate only, uploading the whole repo directory, with no
verify-live step.

Baseline defects this spec closes, named so appliers do not preserve
them by accident:

- Pass lines print U+2713. Phase 1 requires ASCII-only PASS/FAIL tool
  output; the suite is inside its own scan scope (validator META-001)
  and its report text is self-scanned before printing (section 14).
- One page, two viewports, light English LTR only. The redesigned
  showcase is a hash-routed shell with roughly 92 routes (section 5)
  and five toggle axes; the baseline proves nothing about detail
  routes, Bangla, RTL, dark, forced-colors, the 320px floor, or the
  1023/1024 sidebar transition.
- Assertions are hand-written against today's DOM (`#component-
  search`, `button.add`, badge selectors, the literal counts 32 and
  5). Every count and control in the redesign is manifest-derived;
  a hand-typed count is exactly the drift the manifest exists to
  kill. The baseline journeys survive as named journey assertions
  (section 8.4) re-expressed against manifest data.
- Fail-fast: the first assertion throws and the run stops, so one
  push reveals one defect. The redesign collects all failures across
  all cells and reports once (section 14), matching the validator's
  consolidated-report discipline and the push-once law.
- No rendered emoji scan, no icon-render assertion, no same-origin
  proof beyond failed requests (an external request that succeeds
  passes today), no standalone fixture, no keyboard or focus check,
  no screenshot manifest, no live-site verification.
- CI installs with `npm install` (unpinned resolution) and
  `npx playwright install --with-deps chromium` on every run, runs
  browser-check in parallel with validate, and Pages uploads path
  `.` -- the whole repo, docs and tools included. Section 15
  specifies lockfile install, job order, payload-only upload with a
  build marker, and verify-live.

## 3. Architecture

### 3.1 Files (Phase 3 applier deliverables, named here)

| File | Role |
| --- | --- |
| `tools/browser-check.mjs` | Orchestrator. Existing entry point and command unchanged: `node tools/browser-check.mjs`. Parses mode flags (section 3.3), builds the cell plan from manifests, serves, drives Chromium, collects every result, prints the consolidated ASCII report, writes the JSON report and screenshot manifest, sets the exit code. |
| `tools/lib/text-scan.mjs` | The one shared emoji/text-glyph scanner (seat 90). Imported here for the rendered scan; identical rules, identical allowlist, identical self-test vectors. Never forked, never copied. |
| `tools/lib/cells.mjs` | Cell-plan construction: route inventory from manifests, axis combinations per tier, deterministic cell IDs, shard assignment. Pure data in, pure data out; no browser, no network. |
| `tools/lib/assertions.mjs` | Per-cell assertion implementations (section 7) operating on a Playwright page plus the cell record. |
| `tools/lib/fixtures.mjs` | Standalone fixture generation into a temp directory outside the repo tree (section 10) and invalid-value fixture generation (section 8.3). |
| `tools/lib/report.mjs` | Report rendering: ASCII text report, JSON report, screenshot manifest, contact-sheet HTML. Self-scans its own output through text-scan before writing (section 14.4). |
| `tools/verify-live.mjs` | Live Pages verification (section 13). Separate entry point because it runs after deploy, against the public origin, with no repo server. Shares assertions and report code with browser-check. |
| `showcase/api-manifest.js` | API + event manifest data (seats 88/89). Read for routes (slugs, status), interactions, events, examples, presets, icon keys accepted. |
| `showcase/icon-manifest.js` | Canonical icon manifest data (seat 23). Read for expected viewBox per namespace, flip registry, filled allowlist. |
| `showcase/token-manifest.js` | Canonical token data (seat 85). Read only where a runtime assertion needs a canonical value (focus ring geometry is asserted from the focus spec constants, not token values; see section 9.2). |

Manifest paths are owned by seats 85/88/89 and the route-manifest
seat (96); if those seats land different paths, the suite reads each
path from one constant at its top and this spec's checks are
unchanged. If a manifest is absent or fails its purity shape, the
suite fails closed with exit 2 (tool error, section 14.3) -- a
missing manifest is never a skipped tier.

### 3.2 Hard constraints on the suite itself

- Dependencies: Playwright at the pinned version in
  `devDependencies`, installed from the lockfile (`npm ci`), plus
  Node builtins and the shared modules above. Adding any other
  devDependency -- including an accessibility audit engine -- is a
  reviewed allowlist change under validator EXT-005, not an applier
  decision (conflict C1). Aria snapshots use Playwright's built-in
  aria snapshot support; no new package is needed for them.
- Chromium only. Forced-colors emulation is Chromium-only (seat 7
  section 10.3); Firefox and WebKit behaviour is a manual-matrix
  item, recorded with versions, never claimed from this suite.
- The suite never writes into the repo tree. Fixtures, screenshots,
  reports, and the contact sheet land in `artifacts/browser-check/`
  (CI artifact, gitignored) or a temp directory. Validator EXT-010
  fails committed artifacts; this suite must be incapable of
  producing one in the tree.
- No test hooks in shipped code. Event capture, clock control, and
  state seeding happen from the harness side (`addInitScript`,
  URL toggle parameters, manifest presets). If an assertion seems
  to need a hook inside a component, that is a spec defect to raise,
  not a hook to add.
- Determinism: cell plan sorted by cell ID; demo data on the fixed
  demo clock (demo now 2026-12-24T12:00:00+06:00, seat 81 demo-data
  spec section 9); reduced motion in every cell except the named
  motion-on cells; timers and countdowns frozen at disclosed demo
  values; device scale factor 1 for geometry cells, 2 only for the
  verdict contact-sheet captures (section 12). Two runs on the same
  commit produce the same cell set, the same assertion counts, and
  byte-identical JSON except timestamps and elapsed times.
- Header: every run prints Node version, Playwright version,
  Chromium version, Unicode and ICU versions, commit SHA (from CI
  environment), mode, tier, shard assignment, and planned cell
  count, so the log that judged the commit names its own tools.

### 3.3 Modes and entry points

One program, four modes, selected by flag; the no-flag invocation
keeps today's meaning (the gate):

| Mode | Command shape | What runs | When |
| --- | --- | --- | --- |
| gate | `node tools/browser-check.mjs` | Core tier (section 6.2) + interactions + standalone fixtures + keyboard journeys + screenshot artifact | Every push and pull request; required for Pages |
| extended | `node tools/browser-check.mjs --tier=extended` | Gate tier plus extended and geometry-sweep tiers (sections 6.3-6.4) | Pushes to main, release candidates, manual dispatch; required before a release claim |
| shard | `node tools/browser-check.mjs --tier=<t> --shard=<i>/<n>` | The deterministic subset of the tier assigned to shard i of n (section 6.6); writes a partial JSON report | CI matrix jobs only |
| merge | `node tools/browser-check.mjs --merge=<dir>` | Reads partial reports, asserts cell-set completeness against the plan, prints the consolidated report, sets the gate exit code | CI job after shards; also the only mode that may print a tier verdict |
| live | `node tools/verify-live.mjs --url=<pages-url> --sha=<sha> --payload-manifest=<file>` | Section 13 | After Pages deploy |

A shard run never prints PASS for the tier; it prints its own cell
counts and `tier verdict: pending merge`. A merge with a missing,
duplicated, or unknown cell ID is NOT-RUN for the missing cells and
fails (section 14.2). Local invocation is not a supported mode:
workspace law makes CI the only judge, and the program prints that
in its header when the CI environment marker is absent -- it still
runs (appliers may need it in a workflow debug step) but its output
is labelled `non-CI run: not a verdict`.

## 4. Rule IDs and severity

Canonical form: `BZC-<FAMILY>-<NNN>`. Families: CELL (plan and
accounting), ERR (console/page/request errors), GEO (overflow and
geometry), EMO (rendered emoji scan; rule semantics owned by seat
90, IDs here name the runtime assertion), ICO (rendered icons),
LNK (links), NET (network and same-origin), CTL (controls and
events), KEY (keyboard and focus), ONE (standalone fixtures), SHOT
(screenshot artifact), LIVE (verify-live), META (suite self-checks).

Severity, mirroring the validator (seat 90 section 4.2):

- ERROR: fails the gate. The default; every rule below is ERROR
  unless marked REVIEW.
- REVIEW: fails unless covered by a reviewed allowlist entry in
  `tools/browser-check-allowlist.mjs` (data only: rule, route or
  cell pattern, reason, owner, expiry date). Covered REVIEW items
  print every run with their reason. An expired entry, or an entry
  matching nothing current, is itself an ERROR (staleness discipline,
  validator META-002 generalised).
- There is no permanent WARN tier and no inline suppression. A
  comment, attribute, or query parameter that silences a check in
  shipped code is a defect; exemptions live in reviewed data only.

Every failure line names: rule ID, cell ID (section 6.1), route,
viewport, axis values, and the measured fact (counts, widths, URLs,
event names). A failure that cannot name its cell is a suite bug and
reports as META.

## 5. Route inventory (derived, never typed)

The plan derives routes from manifests and the shell route grammar
(seat 73 section 1); no route list is hand-maintained in the suite.

| Route class | Derivation | Count at spec time |
| --- | --- | --- |
| Home | `#/` | 1 |
| Components index | `#/components` | 1 |
| Component detail | `#/components/<slug>` for every catalogue entry, shipped and proposed | 72 (32 shipped + 40 proposed) |
| Foundations index | `#/foundations` | 1 |
| Foundations pages | `#/foundations/<fslug>` from the foundations manifest (colour, icons, type/spacing, motion, accessibility, localisation, honesty at spec time) | F (7-8) |
| Patterns index | `#/patterns` | 1 |
| Pattern recipes | `#/patterns/<pslug>` from the pattern manifest (results, product detail, compare, cart, checkout, order tracking) | 6 |
| Search | `#/search?q=<query>` with a fixed query set: one English term, one Bangla term, one Banglish term, one zero-results term, empty query | 5 cells, 1 route |
| Unknown route | one unregistered slug and one case-mismatched path (`#/Components`) | 2 cells |
| Legacy aliases | `#top`, `#components`, `#icons`, and `#bz-<slug>` for a sampled shipped and a sampled proposed slug | 5 cells |

Total route cells at spec time: R = 72 + F + 6 + 15, about 100. The
report prints R and its derivation counts; a route added to a
manifest without appearing in the plan is a CELL failure, checked by
reconciling plan counts against manifest counts (section 16, A2).

Proposed-component detail routes render documentation with no live
preview and no import snippet (batch 7 ruling). They are full
citizens of the core tier for errors, overflow, emoji, links, and
network; they declare no interactions and mount no component, and
the suite asserts exactly that absence (a live preview on a proposed
route is a CTL failure, not a bonus).

Cold load versus in-shell navigation: the core tier navigates the
hash route sequence inside one page per axis combination (the shell
is one document; this is how a visitor moves), with error, request,
and assertion attribution segmented per route. In addition, a
cold-load sample -- home, index, one shipped detail, one proposed
detail, icons, one pattern, search, unknown -- loads each route
directly from a fresh context at both gate viewports, proving
deep-linking (seat 73 section 1.5) and catching state that only
works after in-shell navigation. State leakage between routes in
the sequential pass (a toggle, a toast, a badge count surviving a
route change it should not survive) is itself asserted where the
shell spec names the expectation (toggle preservation is wanted;
cart badge persistence across routes is wanted; an open overlay
surviving a route change is not).

## 6. The matrix: dimensions, tiers, budget, sharding

### 6.1 Dimensions and cell identity

A cell is one route under one axis combination at one viewport.
Dimensions, with the closed value sets the plan may use:

| Dimension | Values | Mechanism |
| --- | --- | --- |
| Route | section 5 inventory | hash navigation or cold load |
| Viewport | 390x844, 1440x900 (gates); 320x568, 360x800, 768x1024, 1023x768, 1024x768, 1280x800, 844x390, 1920x1080, 720x450 (extended, seat 84 section 15.1) | context viewport; resize sweep per section 6.4 |
| Theme | light, dark, system-dark (OS dark, toggle System) | `theme=` URL parameter plus context `colorScheme` |
| Language | en, bn | `lang=` URL parameter |
| Numerals | default (absent), latn, beng | `numerals=` URL parameter |
| Direction | ltr, rtl (test mode) | `dir=` URL parameter |
| Motion | reduce, system-reduce (OS reduce, toggle System), motion-on | context `reducedMotion` plus `motion=` URL parameter |
| Forced-colors | none, active (crossed with light and dark scheme) | context `forcedColors: active` (Chromium emulation) |

Axis values are set through the showcase's own URL toggle parameters
(seat 82: `theme`, `lang`, `numerals`, `dir`, `motion`) wherever the
showcase owns the axis, because that exercises the real resolution
path (URL over persisted over OS over default) instead of a harness
back door; OS signals (colour scheme, reduced motion, forced
colors) are set through the Playwright context. Persisted storage
starts empty in every context; one named journey (section 8.4)
proves persistence and URL precedence explicitly. Every cell asserts
the resolved state it intended: root `lang`, `dir`, theme attribute,
numerals attribute, and each mounted component's resolved `theme`
attribute match the cell record (a cell that silently rendered light
English under a dark Bangla label is a CELL failure, not a pass).

Cell ID grammar, stable and sortable:
`<tier>/<route-key>/<viewport>/<theme>-<lang>-<numerals>-<dir>-<motion>-<forced>`
for example `core/detail-product-card/390x844/light-en-default-ltr-reduce-none`.
Route keys are manifest slugs or the fixed names home, index,
foundations, patterns, search, unknown, alias. Cell IDs appear in
failure lines, the JSON report, screenshot filenames (section 12),
and shard assignment; renaming a slug renames its cells, which the
merge completeness check treats as a plan change, never a flake.

### 6.2 Core tier (the gate, every push)

- Every route (section 5) at both gate viewports, light, English,
  numerals default, LTR, reduced motion, no forced-colors:
  about 100 routes x 2 = about 200 cells.
- Cold-load sample (section 5) at both gates: 8 routes x 2 = 16.
- Interactions suite (section 8): every shipped component's declared
  interactions on its detail route at 390x844, plus overlay and
  form components repeated at 1440x900.
- Standalone fixtures (section 10): every shipped component, minimal
  and rich, at 390x844 light; dark-scheme repeat for every component
  (standalone dark defaults are a named Phase 1 defect class).
- Keyboard journeys (section 9): the named set at 390x844 and
  1440x900.
- Screenshot artifact (section 12): gate captures for the verdict
  contact sheet subset plus one capture per core cell at DSF 1.

Core is the tier Pages waits for (section 15). A core NOT-RUN fails
the gate. Core must stay fast enough that nobody argues for skipping
it: budget in section 6.5.

### 6.3 Extended tier (main, release candidates, dispatch)

Sampled routes S, fixed by name in the plan data (reviewed change to
alter): home, components index, one product detail (product-card),
one overlay detail (cart-drawer), foundations colour, foundations
icons, patterns results, search. Extended axis combinations, each
applied to all of S unless noted:

| Combination | Viewport | Proves |
| --- | --- | --- |
| dark, en, ltr | both gates | dark tokens, elevation ladder, no light leak |
| system-dark (OS dark, toggle System) | 390x844 | OS resolution path, pre-paint correctness |
| light, bn, numerals default | 390x844 | Bangla fit, prose Bengali digits, price Latin digits |
| light, bn, numerals beng | 390x844 | all-Bengali numerals incl. money class |
| light, en, numerals beng | 1440x900 | numerals axis independent of language |
| light, en, rtl | 390x844 | logical properties, icon flip registry, LTR islands |
| light, bn, rtl | 390x844 | combined script and direction stress |
| forced-colors active, light scheme | 1440x900 | seat 7 T6-T13 surface |
| forced-colors active, dark scheme | 390x844 | forced-colors under dark OS theme |
| motion-on (no reduce anywhere) | both gates | end-state parity against the reduced core cells (section 7.9) |
| system-reduce (OS reduce, toggle System) | 390x844 | trigger parity with explicit Reduce |

That is 13 combinations x 8 routes = 104 cells, plus the viewport
set of section 6.4. Extended NOT-RUN on a pull request is reported
as `extended: NOT-RUN (tier not required for this event)` and does
not fail the PR gate; extended NOT-RUN on main or a release
candidate fails that gate (conflict C2). The report always names
which tiers ran, so a green PR is never quoted as extended proof.

### 6.4 Geometry sweep (extended)

Seat 84 acceptance R2 asks overflow proof at 13 widths x 3
language/direction combinations on 8 routes. Cold-loading 312 cells
would dominate the runtime budget for geometry that container
queries decide continuously; the sweep therefore loads each sampled
route once per language/direction combination (en-ltr, bn-ltr,
en-rtl) at 1440x900 and steps the viewport through widths 320, 360,
390, 480, 560, 768, 900, 1023, 1024, 1200, 1280, 1440, 1920
(height 900, except 844x390 landscape and 320x568 floor as separate
cold cells), asserting the overflow rule and the named geometry
measurements (column arithmetic, sidebar presence, header height)
at each step after settle. Resize is also the honest test for the
1023/1024 transition (seat 84 R7: drawer closes, inert releases,
focus moves), which a cold load cannot prove. Cold-load spot checks
at 320x568, 1023x768, and 1024x768 on home and one detail route
guard against resize-only correctness. Text-scaling cells (root
font 130 and 200 percent, seat 84 R9) and the 720x450 zoom cell run
on S at the gates in this tier. Print (A4 PDF, seat 84 section 11)
is captured for home, index, and one detail as artifact only;
print geometry assertions are the responsive spec's named cells,
reported, not gated, until the owner ratifies print as a gate
(conflict C3).

### 6.5 Runtime budget

Budgets are printed every run; exceeding one is REVIEW (visible,
allowlistable with an expiry) rather than a silent slowdown, and
exceeding twice the budget is ERROR.

| Tier | Wall-clock budget (sharded) | Per-shard budget | Notes |
| --- | --- | --- | --- |
| Core gate | 12 minutes | 8 minutes | Includes Playwright install from cache; install time reported separately |
| Extended (incl. geometry sweep) | 20 minutes | 10 minutes | Main and release only |
| Verify-live | 8 minutes | n/a | Includes bounded propagation wait (section 13) |

The plan prints estimated cell count and measured per-cell median
and p95 duration. If the catalogue grows (40 proposed components
shipping roughly doubles interactions and standalone fixtures), the
budget is re-ratified by spec amendment with the new counts, never
absorbed by quietly sampling the core tier down. Sampling is an
extended-tier tool; core coverage is total by definition.

### 6.6 Sharding and parallelism

- CI runs the gate as a matrix of N shard jobs (default N=4 core,
  N=4 extended) plus one merge job. Shard assignment is
  deterministic: SHA-256 of the cell ID, modulo N. The same commit
  shards identically on every rerun, so a failure reproduces in the
  same shard.
- Within a shard, at most 4 browser contexts run concurrently
  (GitHub-hosted runner memory); contexts are isolated (fresh
  storage, fresh cache) per axis combination. Concurrency is a
  plan constant printed in the header, not tuned per run.
- Each shard uploads its partial JSON report and its screenshots as
  artifacts always, pass or fail. The merge job downloads all
  partials, asserts the union of cell IDs equals the plan exactly
  (no missing, no duplicate, no unknown), and prints the
  consolidated report. A crashed shard is NOT-RUN for its cells;
  the merge verdict is FAIL with the shard named. There is no
  partial-green.
- Workflow hardening (validator section 16.1 handoff): least-
  privilege `permissions` per job, `timeout-minutes` on every job
  (shard budget plus install headroom), concurrency group per ref
  with cancel-in-progress for pull requests only (never for main or
  Pages), actions pinned to full-length commit SHAs with a comment
  naming the version, `npm ci` from a committed lockfile, Playwright
  browser binaries cached keyed on the lockfile hash. The exact
  workflow YAML is the Phase 3 workflow slice; this spec fixes the
  contract it must satisfy (section 15).

## 7. Per-cell gate assertions

Every cell, core and extended, runs the full assertion set below
unless a rule names its tier. Assertions collect; a cell with three
defects reports three failures. Each assertion records its measured
counts even on pass, because the consolidated report's numbers
(requests, links scanned, icons rendered, strings scanned) are the
evidence, and a count of zero where the manifest expects content is
a failure, not a pass.

### 7.1 Errors (ERR)

- BZC-ERR-001 Console errors: count equals 0. Every `console` event
  of type error during the cell, attributed by route segment,
  including errors logged inside shadow-root component code and
  errors during interactions. The failure line carries the message
  text truncated to 200 characters, ASCII-escaped (section 14.4).
- BZC-ERR-002 Page errors: count equals 0. Uncaught exceptions and
  unhandled promise rejections (`pageerror`), same attribution.
- BZC-ERR-003 Console warnings: counted and printed per cell;
  a warning fails REVIEW unless allowlisted with reason. Warnings
  are how deprecations and framework-free mistakes announce
  themselves before they become errors; silently ignoring them
  trains the same blindness as ignoring the scanner (conflict C4).
- BZC-ERR-004 Failed requests and HTTP status: zero `requestfailed`
  events, zero responses with status 400 or above, in every cell.
  A 404 for a same-origin file is a broken reference the static
  validator should have caught; both reports naming it is correct,
  not duplication.

### 7.2 Overflow and geometry (GEO)

- BZC-GEO-001 No horizontal overflow, every cell, after load and
  after each interaction that changes layout: document scroll width
  at most client width plus 1px, and no element bounding box
  extending past the viewport inline edges except inside a
  designated scroll region (the seat 84 section 10 inventory,
  read from plan data), a full-bleed band background, or a closed
  overlay (seat 84 section 16 definition). The 1px tolerance is
  sub-pixel rounding, not headroom; the measured excess prints on
  every cell so a 1px pass trending upward is visible (conflict C5
  against the baseline's strict comparison).
- BZC-GEO-002 Named geometry: the measurements seat 84 acceptance
  names for that cell (content column widths, sidebar presence and
  width, header height, card columns, stage width honesty) assert
  by bounding box within 1px. The suite implements the responsive
  spec's table as plan data; it invents no geometry of its own.
- BZC-GEO-003 Target size: every standalone interactive element
  (button, link, input, select, summary, chip, tab) in light and
  shadow DOM measures at least 44px in both dimensions at 320 and
  390 widths (seat 84 R12), adjacent target separation at least
  8px where the layout spec names it, inline prose links the only
  exception and never the sole action in their row. Hit-layer
  constructions (badges-chips spec) measure by their hit box, not
  their painted box. Core tier: sampled routes S plus every detail
  route's stage; extended: every route.
- BZC-GEO-004 One sticky bar: at any scroll position sampled (top,
  mid, bottom) at most one page sticky element joins the header
  (validator LAY-007 runtime half; compare tray, checkout bar,
  bottom nav, and toolbar replacements included), and combined
  sticky block size stays within the seat 84 R16 cap.
- BZC-GEO-005 Focus not obscured is asserted in the keyboard suite
  (section 9), not per cell; geometry here asserts the scroll-
  padding contract values compute as declared on the shell.

### 7.3 Rendered emoji and text-glyph scan (EMO)

- BZC-EMO-001 Rendered scan clean, every cell, after load and after
  each declared interaction: walk light DOM and every shadow root;
  collect text nodes, `aria-label`, `title`, `placeholder`, `alt`,
  input `value`, document title, and pseudo-element `content` for
  icon, button, and link selectors; run the shared scanner with
  element context (validator EMO-010, identical rules and
  allowlist). Hits equal 0. The report prints strings scanned and
  hits per tier, with Unicode and ICU versions in the header.
- BZC-EMO-002 Scanner self-test vectors run before the first cell
  in every shard (validator EMO-012); any vector mismatch is exit 2
  for the shard, and the merge verdict is FAIL with tool error
  named -- a broken scanner clears nothing.
- Host-supplied content boundary (validator conflict C15): demo
  data and fixtures are authored and scanned; the suite makes no
  claim about arbitrary host content at runtime. Icon-typed fields
  are in scope by manifest key (section 7.4), so host values cannot
  inject glyphs through icon slots.

### 7.4 Icons render as SVG (ICO)

- BZC-ICO-001 Every icon is inline SVG: in every cell, each element
  carrying the icon helper's marker class or `data-icon` key is an
  `<svg>` element; count of icon-marked non-SVG elements equals 0.
  Text-glyph icons are additionally caught by EMO-001's structural
  rule; both firing is correct.
- BZC-ICO-002 ViewBox per family: every rendered icon SVG's
  `viewBox` equals its manifest namespace value (core/cat/pay
  `0 0 24 24`, empty `0 0 120 120`, prod `0 0 240 240`,
  promo/trust per manifest declaration). A transplanted body in
  the wrong family fails here even if it looks right.
- BZC-ICO-003 Accessibility attributes: decorative icons carry
  `aria-hidden="true"` and `focusable="false"`, no `title`, no
  `role`; informative SVG (gallery art, empty scenes where the
  spec declares meaning) carries `role="img"` and a non-empty
  accessible name from the strings catalog. An SVG with neither
  treatment, or both, fails.
- BZC-ICO-004 No bypass content: rendered icon SVG contains no
  `text`, `image`, `use`, `foreignObject`, gradient, or filter
  elements, and no `href` attributes (validator ICO-009 runtime
  mirror). Scene and product-art SVG obeys the same element
  discipline per its namespace rules.
- BZC-ICO-005 Stroke and size: core/cat/pay icons compute
  `stroke-width` 1.8 (wrapper-owned), round caps and joins, and a
  rendered size from the icon size scale (14-32px steps); filled
  variants compute fill `currentColor` and appear only for
  manifest filled-allowlist keys. Size is measured by bounding
  box, so a CSS override breaking the scale fails.
- BZC-ICO-006 Key validity and count: every `data-icon` key in the
  rendered tree is a manifest key; per detail route, rendered icon
  count is at least the manifest-declared minimum for the mounted
  preset (a component that silently renders no icons where its
  preset declares icon-bearing controls fails). The contact-sheet
  route asserts rendered card count equals manifest entry count
  and each card's specimen count matches the size strip contract.
- BZC-ICO-007 Unknown-key fallback (validator ICO-007 runtime half):
  standalone fixtures and one showcase fixture set a bogus icon key
  on a representative component per icon-accepting family; the
  generic dashed-square renders with `aria-hidden="true"` and
  `focusable="false"`, console clean, and no layout shift against
  the valid-key render beyond 1px. Prod-family bogus keys render
  `prod-generic`.
- BZC-ICO-008 RTL flip: in RTL cells, icons whose manifest `rtl`
  value is `flip` (cart and cart-fill included, ruling R1) compute
  a horizontal flip transform; `keep` icons compute none. Sampled
  on the icons route detail pairs and on every S route; the flip
  set asserted equals the manifest flip subset of rendered keys,
  no more, no fewer.

### 7.5 Links (LNK)

Collection walks light DOM and every shadow root, as the baseline
does, and additionally records each link's route context and
accessible name. Classification is total: every collected `href`
lands in exactly one class, and the class counts print per tier.

- BZC-LNK-001 Dead links equal 0: `href="#"`, empty `href`,
  `href="javascript:..."`, and `href="data:..."` anywhere,
  including shadow DOM and demo data rendered into components.
- BZC-LNK-002 Hash routes resolve: every `#/...` href matches the
  shell route grammar and its slug exists in the relevant manifest
  (component, foundations, pattern); query keys are within the
  route's closed set. A link to a proposed component's detail route
  is valid; a link to an unregistered slug is broken, however
  plausible it looks.
- BZC-LNK-003 In-page anchors resolve: every `#anchor` href (legacy
  aliases included) resolves to an element ID or a declared alias
  target on the current route; `section=` sub-anchors on detail
  routes name a declared section.
- BZC-LNK-004 Relative file references exist: same-origin relative
  hrefs (README-style file links rendered in showcase copy, favicon,
  payload files) return 200 from the local server. The suite checks
  by request log where the browser fetched them and by a bounded
  same-origin HEAD sweep of collected unique relative hrefs where
  it did not; external hrefs are never fetched.
- BZC-LNK-005 External navigation allowlist: absolute external
  hrefs match the validator section 6.2 exact-string allowlist
  (repo, Pages, reserved example domains in demo data, `mailto:`
  and `tel:` in declared contact fields). Any other external href
  fails, including in demo data. `target="_blank"` links carry
  `rel="noopener"` (or `noreferrer`, which implies it).
- BZC-LNK-006 Link purpose: every link has a non-empty accessible
  name; icon-only links name their destination from the strings
  catalog; no two links with different destinations share an
  identical name on the same route (sampled on S routes, extended
  tier; full-route in core where the name set is small).

### 7.6 Network and same-origin proof (NET)

- BZC-NET-001 Same-origin only (validator section 6.4 handoff):
  every request in every cell has origin equal to the served
  origin, or is the initial document. External request count
  equals 0. The report prints request counts by type (document,
  script, style, image, font, other) per tier and lists any
  offending URL in full.
- BZC-NET-002 Zero `data:` and `blob:` subresource requests; zero
  font requests (system stacks only); image requests only for
  same-origin payload files the manifest declares (favicon at spec
  time; demo imagery is inline SVG, so a demo image request is a
  defect). Websocket and EventSource connections equal 0; service
  worker registrations equal 0.
- BZC-NET-003 Request budget per route class: cold-load request
  count and transferred bytes stay within the showcase budgets
  (shell plus index, detail route; seat 88 A10 figures as plan
  data). Measured from the request log with cache disabled, so the
  number is the stranger's first visit, not a warm-cache fiction.
  Budget breach is REVIEW with the measured bytes printed; the
  static size gate remains the validator's.
- The local server serves only the repo tree (gate/extended) or
  only the fixture directory (standalone, section 10), binds
  127.0.0.1 on an ephemeral port, returns 404 outside the root, and
  logs every request it serves; server log and browser request log
  reconcile (a request the browser made that the server never saw
  is external by construction and fails NET-001).

### 7.7 Structure and names (per cell, sampled depth)

- BZC-CELL-001 Route rendered: exactly one `h1` in the mounted
  view, document title matches the route pattern, the route's
  declared landmark structure present, no route stuck in its
  loading state after settle (settle definition section 7.10).
- BZC-CELL-002 Aria snapshot: for S routes and every detail route's
  stage, Playwright aria snapshot contains no unnamed button, link,
  or input; no `img` without `alt` treatment; heading levels do not
  skip. Snapshots are asserted structurally in the run and uploaded
  as artifact text for review; they are not diffed against
  committed baselines (same rule as screenshots, section 12.4) and
  a snapshot pass is never reported as screen-reader verified
  (Phase 1 manual matrix stands).
- BZC-CELL-003 Language attributes: root `lang` matches the cell
  language; Bangla cells render Bangla-script text in chrome and
  stage (script-presence check on sampled strings, so an
  untranslated fallback rendering English under `lang="bn"` is
  counted and reported against the toggles spec coverage count,
  not hidden); numerals cells render the declared digit script in
  the money and prose classes per the numerals spec table.

### 7.8 Forced-colors and dark cells (additional assertions)

- BZC-GEO-006 Forced-colors geometry parity: bounding boxes of
  header, sidebar, toolbar, first card row, and stage frame in
  forced-colors cells equal the light core cell within 1px
  (seat 84 R22); seat 7 tests T6-T13 assert computed system-colour
  mapping, focus outline, selected-state distinction, data-graphic
  distinction, swatch exception, disabled treatment, and gradient
  removal on their named surfaces. Emulation approximates Windows
  High Contrast; the report says so (seat 7 section 11).
- BZC-GEO-007 Dark geometry parity: same boxes, dark versus light,
  within 1px. A theme that changes layout is a defect, not a style.

### 7.9 Motion cells (additional assertions)

- BZC-GEO-008 Reduced-motion end-state parity (validator MOT-002
  runtime half, seat 6 section 9.4): in reduced cells all duration
  tokens compute to `0ms` and `document.getAnimations()` is empty
  after settle, infinite loops included; in motion-on cells, after
  animations complete, geometry, focus target, and accessible
  labels of drawer, toast, menu, accordion, badge, and gallery
  equal the reduced cell's end state. Trigger parity: system-reduce
  and explicit Reduce cells produce identical computed durations.

### 7.10 Settle definition

A cell is settled when: network idle for 500ms (no in-flight
requests), no running animations under reduced motion, lazy route
module mounted (route heading present), and demo-clock-driven
content rendered at its frozen value. Waits are condition-based
(`waitForFunction` on named predicates), never fixed sleeps; every
wait has a timeout (default 10s, the baseline's value) and a timeout
is a failure naming the predicate, not a retry. Countdown and
simulated-preset timers run on the demo clock with disclosed
timings; the suite advances no clock it does not own, and a preset
that never resolves fails CELL-001.

## 8. Controls asserted per component (CTL)

### 8.1 Derivation from the API manifest

Interactions come from `interactions` declarations (seat 88
section 11.5): `{id, presetId, action, target, expectEvent,
expectDetailKeys}`, action from the closed set (`activate`,
`toggle`, `select`, `type`, `clear`, `open`, `close`, `dismiss`,
`submit`, `step-up`, `step-down`, `navigate`), target named by
accessible-name template key, never a shadow-DOM selector. The
suite resolves the target's accessible name from the strings
catalog in the cell language, locates it by role and name inside
the component host (Playwright locators pierce open shadow DOM),
and drives it as a user does: click, tap-equivalent click, keyboard
where the action is keyboard-defined, typing with real key events.

Coverage accounting, printed every run:

- Shipped components with at least one interaction, or a
  display-only declaration with reason (validator EVT-005 static
  half; the suite asserts the runtime half: a display-only
  component's stage contains no interactive element).
- Declared interactions versus executed interactions: equal, or the
  difference is NOT-RUN and fails the gate.
- User-emittable events with at least one interaction asserting
  them: 100 percent for shipped entries (seat 88 A15).
- Proposed components: zero interactions executed, zero live
  previews mounted (section 5).

Interactions run in English core cells; a sampled subset (one
interaction per component family, plus every overlay open/close)
repeats in Bangla and RTL extended cells, resolving targets by
their Bangla accessible names -- a control findable only by its
English name in a Bangla cell is a localisation defect the sample
exists to catch (conflict C6).

### 8.2 Event assertions

An init-script harness subscribes, before any page script runs, to
every event name in the event manifest plus a capture-phase listener
recording any `bz-` prefixed CustomEvent type it sees. Per
interaction:

- BZC-CTL-001 Exactly once: the declared event fires exactly once
  for the gesture; zero and two are both failures. Paired emissions
  assert documented order (seat 89 section 8.3: OTP change before
  complete before submit; cart close-request before close; sequence
  numbers monotonic where declared).
- BZC-CTL-002 Detail schema: detail keys equal the declared schema
  keys in order; types, enum values, integer poisha (no fractional,
  no float money), `previousValue` present on change events,
  identity keys present and unlocalised, `currency` sibling on every
  `*Poisha` key. Validation is generated from the manifest schema,
  not hand-written per event.
- BZC-CTL-003 Class D containment: Class D keys (OTP codes, phone,
  email beyond the one declared subscribe event, payment
  identifiers) are asserted for presence and type only; their
  values never enter the report, the JSON, or the screenshot
  manifest. The showcase event log renders them as `"[redacted]"`
  (seat 89 ruling) and the suite asserts the redaction in the
  rendered log (validator EVT-004 runtime half). An OTP change
  event detail containing a digit string fails outright.
- BZC-CTL-004 No-op suppression: declared no-op gestures (active
  nav re-tap, active category re-select, read-item mark-read,
  identical-value change, pending resubmit; seat 89 acceptance 9)
  fire zero events and change no visible state.
- BZC-CTL-005 Cancelable veto: for every cancelable event, a
  fixture listener calls `preventDefault()`; state, focus, and any
  paired fact event are all suppressed, and the component remains
  operable afterwards. Non-cancelable events assert
  `cancelable: false` on the captured event object; mechanics
  (`bubbles`, `composed`) assert true on every captured event.
- BZC-CTL-006 Undeclared events equal 0: any `bz-` event type not
  in the manifest, or declared for a different component, fails
  (seat 88 R4); on detail routes the showcase log's
  manifest-mismatch row must also appear for a seeded undeclared
  event in the self-test suite (section 16.2), proving the human
  surface and the harness agree.
- BZC-CTL-007 Focus preservation: after the interaction, focus is
  where the accessibility entry declares -- preserved on the
  control for patch-in-place updates (node identity asserted where
  the component spec requires it: the focused element before and
  after is the same node), or landed on the named destination for
  open/close/remove flows. Focus on `body` after a component-
  initiated move is always a failure.
- BZC-CTL-008 Controlled contract: where a controlled binding is
  declared, the detail playground applies it and the component
  reflects the host-fed value; where none is declared, the
  component does not mutate its own controlled attribute (asserted
  by attribute snapshot before and after the gesture).

### 8.3 Invalid-value fixtures

Per seat 88 R3: for each shipped component, generated fixtures set
one invalid value per declared attribute type it accepts --
fractional poisha, offsetless datetime, unknown enum, boolean
`"false"` string, disallowed URL scheme, out-of-range count,
malformed JSON -- on the standalone fixture page (section 10), and
assert the declared `invalidBehaviour` form renders: unavailable or
empty, never zero, never a default choice, never a fabricated
price, count, deadline, or rating. Console stays clean; an invalid
value that throws is a failure, because hosts will send them.

### 8.4 Named journeys (showcase-level, from the baseline)

Manifest interactions prove components; journeys prove the composed
showcase. Each is a named assertion set with measured expectations
derived from demo data and manifests at runtime, never typed
literals (the baseline's `5 of 32` becomes: visible index cards
equal manifest entries whose search fields match the query,
computed by the suite from the same index data the page uses --
and a second assertion that the page's stated count equals that
number, so the page cannot agree with itself wrongly).

- J1 Search filters: query `cart` filters the index; result count
  text, visible cards, and manifest-derived expectation agree;
  clearing restores all entries; zero-results query renders the
  recovery ladder, not a blank page.
- J2 Cart badge flow (baseline, generalised): badges in header and
  mobile bottom nav start absent (empty cart, never a seeded
  count); add-to-cart from a product card makes every badge read
  the exact unit count with a toast; quantity change updates all
  badges; emptying removes them. Badge accessible names carry the
  exact count.
- J3 Drawer cycle: cart drawer opens from header, traps focus
  (section 9), closes by button, by Escape, and by backdrop, focus
  returning to the invoking control each time; empty state offers
  its CTA and is never a dead end.
- J4 Theme toggle: Light/Dark/System flips chrome and stage
  together, persists across reload, URL parameter overrides
  persisted value without overwriting it, and removing the
  parameter restores the persisted choice (seat 82 precedence).
  The same precedence journey runs for language and numerals at
  sampled depth.
- J5 Toggle preservation: flipping each of the five axes preserves
  route, scroll position within 2px, focus identity, overlay state,
  preset, and stage width (seat 84 R19).
- J6 Docs search: overlay and page search share one engine; a
  Banglish synonym query finds its component; keyboard selection
  navigates; Escape closes exactly the search layer.
- J7 Checkout pattern walk: the checkout pattern route completes
  guest phone-first flow on demo data to the confirmation panel,
  amount-in-label consistent at every step, no PIN field anywhere
  in the tree (asserted by input inventory), pending-unknown state
  offering check-status as primary action.
- J8 Browse-to-checkout keyboard journey: section 9.1, the Phase 1
  acceptance journey, shared between CTL and KEY accounting.

## 9. Keyboard and focus checks (KEY)

Seat 7 section 10.3 (T1-T13) and Phase 1 keyboard patterns are the
requirements; this section assigns them cells, budgets, and rule
IDs. All keyboard checks drive real Tab, Shift+Tab, arrow, Enter,
Space, and Escape key events; programmatic `.focus()` is used only
to set up a named starting point, never to simulate the journey.

### 9.1 Tab order samples and budgets

- BZC-KEY-001 Skip links first: on home, index, one detail, and
  search at both gates, the first two tab stops are the skip links,
  activating one lands focus on its target with the hash unchanged
  (seat 84 R18).
- BZC-KEY-002 Order equals visual order: tab sequence on sampled
  routes (S plus checkout pattern) matches DOM order; no positive
  `tabindex` anywhere in light or shadow DOM (runtime mirror of
  the validator rule); one tab stop per composite widget (rail,
  radiogroup, tab list, gallery, toolbar, OTP group), navigation
  landmarks excepted -- every nav link is a stop.
- BZC-KEY-003 Tab-stop budgets: header at most 8 stops (at most 4
  below 768px, at most 7 at 1440 per seat 84 R5 -- the stricter
  number binds per viewport), category rail exactly 1 roving stop,
  product card at most 3 stops, product-detail core purchase path
  at most 12 stops, modal trap contains only its controls. Counts
  measured by walking Tab until focus leaves the region or repeats;
  the walk is capped and a cap hit is a failure (a focus loop
  outside a modal is a trap defect).
- BZC-KEY-004 Focus never lost: `document.activeElement` is never
  `body` after any component-initiated move across all journeys;
  patch-in-place updates, removals, disables, and closes each land
  focus on their named destination (CTL-007 shares this evidence).

### 9.2 Focus-visible ring presence

- BZC-KEY-005 Ring computed style: at every stop of the
  browse-to-checkout journey (J8), the focused element computes
  outline width 3px, style solid, offset 2px external or the
  declared inset value, with the 2px inner band present in
  box-shadow (seat 7 T1); in forced-colors cells, outline 3px solid
  with colour differing from element and page backgrounds, and
  HighlightText on Highlight for selected-plus-focused inset cases
  (seat 7 T7).
- BZC-KEY-006 Ring not clipped, not obscured: focused bounding box
  expanded by 5px intersects neither sticky chrome (seat 7 T2) nor
  a clipping scroll-container edge; rail, chip-row, bottom-nav,
  and thumb-rail first/middle/last focused items screenshot into
  the artifact with ring pixels sampled on all four sides where
  the focus spec requires the pixel check (seat 7 T3). Pixel
  sampling asserts ring-coloured pixels exist; it is not a
  pixel-diff against a baseline.
- BZC-KEY-007 Programmatic focus ring: error summary landing,
  drawer and filter-sheet open/close, cart line removal, OTP
  advance each show the ring (`data-bz-focus-ring` present or
  `:focus-visible` matching; seat 7 T4).
- BZC-KEY-008 Pointer focus: clicking a button or chip shows no
  ring; clicking each input type shows border-plus-ring (seat 7
  T5). A ring on pointer focus is a failure, not a bonus.

### 9.3 Modal trap, return, and Escape layers

- BZC-KEY-009 Trap containment: with cart drawer, filter sheet,
  media viewer, search overlay, and preferences sheet open in turn
  (both gates where the form differs by viewport), Tab and
  Shift+Tab cycle only within the topmost surface including
  slotted content; background is inert (asserted by attempting to
  focus and click a background control: neither takes effect);
  scroll lock holds (page scroll position unchanged under wheel
  and keyboard scroll attempts).
- BZC-KEY-010 Focus return: closing each surface by button,
  Escape, and backdrop returns focus to the exact invoking node
  (identity, not merely an equivalent control); where the invoker
  was removed while open, focus lands on the declared fallback in
  the focus spec's chain, never body.
- BZC-KEY-011 Escape closes exactly one layer: stacked scenario --
  drawer open, media viewer or menu opened from inside it, search
  overlay above that where the composition allows -- each Escape
  closes only the topmost layer, returns focus into the layer
  below, and a final Escape with nothing open changes nothing and
  emits nothing. Cancelable close-request veto (CTL-005) leaves
  the layer open and focus untouched. Native dialog `cancel`
  routing asserts the same reason vocabulary as button close.
- BZC-KEY-012 Roving tabindex and arrows: sampled composites
  (category rail, variant picker axis, rating input, gallery
  thumbs, pagination, sort toolbar) -- arrows move within, wrap
  or stop per the component spec, disabled options are
  arrow-focusable with reason announced (aria-disabled, never the
  disabled attribute), selection-follows-focus only where the spec
  declares it cheap and reversible. In RTL cells, arrow direction
  mirrors for horizontal composites and sentinel-based end states
  hold; OTP and phone groups stay LTR by design and assert it.
- BZC-KEY-013 Combobox model: search-bar suggestions follow the
  APG combobox pattern -- expanded state, activedescendant patching
  without node replacement, arrow/Enter/Escape semantics, polite
  result-count announcement present in the live region (asserted
  by text content, never reported as screen-reader verified).

## 10. Standalone single-file fixtures (ONE)

The runtime half of validator section 9.1 and seat 88 R1, and the
proof behind the copy-a-file quickstart: if it only works inside
the showcase, it does not ship.

- BZC-ONE-001 Generation: for each shipped component, CI generates
  a fixture in a temp directory outside the repo tree containing
  exactly one copied file -- the component -- plus a generated host
  page. The fixture server root is that directory, so repo files
  are unreachable by construction, not by assertion. Host page
  markup is generated from manifest data with proper escaping,
  never committed per component.
- BZC-ONE-002 Minimal and rich mounts: the host page mounts the
  minimal example (the manifest canonical `example`, seat 88
  section 11.3) and the rich example (the default preset's
  scenario, section 11.2) as separate pages (conflict C7 reconciles
  validator wording with manifest schema). Assertions per mount:
  element defined (`customElements.get` returns the class), shadow
  root rendered non-empty, declared states reachable, zero console
  errors, zero page errors, rendered emoji scan clean, icons per
  section 7.4, overflow clean at 390x844, thumbnail screenshot of
  the rich mount into the artifact.
- BZC-ONE-003 Network beyond the file equals 0: requests are
  exactly the host page and the component file. The harness favicon
  request is answered 204 by the fixture server, classified
  `harness`, printed in the count, and never silently dropped --
  the honest number is 2 product requests plus 1 harness request.
- BZC-ONE-004 Standalone theming: mounts repeat under OS dark with
  no host tokens set (alias-block dark defaults must carry the
  component alone), under host-set semantic tokens (host theming
  must win where the token spec declares precedence: theme
  attribute over host tokens over OS), and sampled under Bangla
  labels, RTL direction, and forced-colors. A component that needs
  showcase CSS to look or behave correctly fails here.
- BZC-ONE-005 Standalone interactions: each component's declared
  interactions execute once on the rich mount with the same event
  assertions as section 8.2, proving behaviour does not depend on
  showcase host code. Invalid-value fixtures (section 8.3) and
  unknown-icon fixtures (ICO-007) also live here.
- Fixture count equals shipped component count, printed; a shipped
  component without examples fails statically first (validator
  ONE-006) and is NOT-RUN here, failing the gate either way.
  Proposed components have no file and no fixture; asserting their
  absence from `components/` is the validator's ONE-008, referenced
  in the consolidated report, not re-proved here.

## 11. What the suite does not prove (honest limits)

Printed in every consolidated report, so green is never oversold:

- Design quality, density, Bangla fit as judged by a reader, dark
  balance: the owner's verdict on the live site and contact sheet.
- Screen-reader behaviour: aria snapshots and live-region text are
  structural evidence only; the manual reader matrix per release,
  recorded with versions, stands (Phase 1).
- Real Windows High Contrast themes and Firefox forced-colors:
  Chromium emulation approximates (seat 7 section 11); manual pass
  recorded per release.
- Real-device behaviour: touch, safe-area insets on hardware,
  iOS zoom, low-end Android frame rates. Emulated viewports and
  budgets are proxies; device verdicts are the owner's.
- Host-page integration: arbitrary host CSS, token overrides beyond
  the declared hooks, and host-supplied content (including its
  emoji) are outside the boundary (validator C15).
- Performance on user networks: request counts and bytes are
  measured on localhost with cache disabled; they bound payload,
  they do not measure field vitals.

## 12. Screenshot artifact (SHOT)

### 12.1 Capture set

- BZC-SHOT-001 One capture per core and extended cell at DSF 1
  (geometry truth), viewport capture by default; full-page capture
  for home, index, and one detail route at both gates, with sticky
  elements made static for full-page so they do not repeat or
  smear, and a scrolled capture wherever a sticky toolbar or rail
  is the subject (seat 84 section 15.1). Standalone rich-mount
  thumbnails (ONE-002), focus-ring captures (KEY-006), icon
  contact-sheet route under light, dark, RTL, forced-colors, and
  CVD simulation modes (seat 23 sections 7.5-7.6; simulation is
  labelled simulation in the manifest, never proof), and
  forced-colors contact captures (seat 7 T9/T13) complete the set.
- Capture conditions: reduced motion except motion-on cells (which
  capture after animations complete), demo clock frozen, lazy
  content mounted before capture, caret hidden, animations settled
  per section 7.10. A capture taken before settle is a suite defect
  the seeded suite (section 16.2) guards.

### 12.2 Naming and manifest

- Filename grammar: the cell ID with each slash replaced by `--`,
  then `--<kind>.png`, where kind is `viewport`, `fullpage`,
  `scrolled`, `thumb`, or
  `focus`. Names are ASCII, lowercase, sortable; the cell ID inside
  the name makes every image traceable to its report line without
  opening the manifest.
- `screenshot-manifest.json` in the artifact root: one entry per
  capture -- file, cell ID, route, viewport, device scale factor,
  theme, language, numerals, direction, motion, forced-colors,
  kind, commit SHA, byte size, SHA-256 of the PNG. The merge job
  asserts manifest entries equal captures on disk equal planned
  captures; a missing capture is NOT-RUN for that cell's SHOT rule
  and fails the gate (a red run still uploads what it captured).
- Artifact upload always, pass or fail, retention per repository
  settings; nothing is committed, nothing is pushed as rendered
  frames to GitHub (validator EXT-010, workspace law). The report
  links the artifact by workflow run ID, never by a committed path.

### 12.3 Verdict contact sheet

- BZC-SHOT-002 The curated subset seat 84 section 15.3 names --
  home, index, product detail, overlay detail, foundations colour,
  foundations icons, patterns results, search at both gates in
  light English; Bangla home and index at 390; RTL detail at 390;
  dark home and detail at 1440; forced-colors index at 1440;
  landscape detail at 844x390; floor home at 320 -- captured at
  DSF 2 so text and icon strokes judge fairly, assembled into one
  contact-sheet image plus the individual captures.
- Assembly without new dependencies: the suite generates
  `contact-sheet.html` (labels in ASCII text under each capture:
  route, viewport, axis values) referencing the PNG files, then
  screenshots that page with the same Chromium. No image library,
  no external tool (conflict C8). The HTML ships in the artifact
  beside the PNG so the sheet is inspectable at full resolution.
- The sheet is ordered for judgement, not coverage, and its header
  states the verdict questions (design, density, Bangla fit, dark
  balance) and that geometry passing is not design approval. The
  owner's verdict, when given, is recorded by the coordinator
  against the commit SHA; the suite never records approval itself.

### 12.4 No pixel-diff gate before approved baselines

- BZC-SHOT-003 No pixel comparison gates any cell until the owner
  approves baselines. Before approval the suite computes no diff
  verdict at all -- not even an informational percentage in the
  gate report, because an unapproved number in a green report
  becomes a de facto gate (conflict C9).
- Baseline approval process, when the owner chooses it: owner
  approves a named commit's contact sheet; baselines are that
  commit's captures, stored outside the repo tree (CI artifact
  promotion or release asset -- never committed PNGs, per EXT-010
  and the never-push-frames law); the diff rule, tolerance, and
  update protocol land by spec amendment with the storage location
  named. Until that amendment, any diff tooling in the suite is a
  defect.

## 13. Live Pages verification (LIVE)

The fresh-download equivalent for Pages: prove the public site a
stranger receives is byte-for-byte the commit that passed the gate,
and that it works there. Contract from validator section 16.1 and
Phase 1; this section owns the runtime assertions.

### 13.1 Build marker and payload manifest

- Pages build stages only the showcase payload (index, showcase
  modules, component files, favicon, and declared payload files --
  never docs, tools, or tests) into a staging directory, injects
  `<meta name="bz-build" content="<commit-sha>">` into the staged
  index copy (the repo file is never modified), and emits
  `payload-manifest.json`: every staged path with byte size and
  SHA-256, plus the commit SHA. The manifest is a build artifact
  passed to verify-live, not committed and not deployed.
- BZC-LIVE-001 Payload completeness: staged file set equals the
  declared payload set derived from manifests (every shipped
  component file present, no proposed component file, no docs or
  tools path). A payload that quietly grows is a failure here
  before it is a surprise on the public site.

### 13.2 Verify-live assertions

Runs after deploy, against the public Pages URL, in its own job:

- BZC-LIVE-002 Propagation, bounded and reported: poll the live
  index until its `bz-build` marker equals the deployed SHA, with
  backoff, for at most 5 minutes. Marker mismatch inside the window
  is reported as `propagating (serving <old-sha>)`, a distinct
  state from failure; window expiry is FAIL naming both SHAs.
  This is the one sanctioned retry in the whole suite (section
  14.5), because CDN propagation is not a product defect and
  pretending otherwise manufactures flakes.
- BZC-LIVE-003 Hash comparison: fetch every payload file from the
  live origin and compare SHA-256 of the decompressed body against
  the payload manifest; count of mismatches equals 0, each mismatch
  naming path, expected and actual hash prefixes, and byte sizes.
  Content types assert sane per extension (a component served as
  text/html is a deploy defect even if bytes match). The marker-
  injected index compares against the staged index hash, so the
  injection itself is verified, not assumed.
- BZC-LIVE-004 Live smoke subset: Playwright against the live URL
  -- home, index, one shipped detail, icons, search at both gate
  viewports, light English reduced motion, plus dark and Bangla
  home at 390 -- running ERR, GEO-001, EMO-001, LNK-001..003, and
  NET-001 with same-origin meaning the Pages origin. Zero external
  subresources on the live site is asserted from the request log,
  not from the static scan.
- BZC-LIVE-005 Fresh-download standalone: one component file
  fetched from the live origin, hash-checked against the repo file,
  mounted in a temp fixture exactly as section 10; it defines and
  renders with zero network beyond itself. This is the stranger's
  copy-a-file path, proven on the served bytes.
- Reporting: deploy green without verify-live green is reported
  `deployed-unverified` in the consolidated gate report, never as
  live proof (validator section 16.1). Verify-live NOT-RUN on a
  main push fails the release claim for that commit while leaving
  the deploy itself standing -- the site may be up; the claim is
  what is gated.

## 14. Failure report format, NOT-RUN honesty, flake policy

### 14.1 ASCII report shape

Deterministic order (tier, family, rule, cell ID), grouped by
family, violations capped at 200 printed lines with the true total
stated; the JSON report carries the full list. Example shape
(illustrative counts):

```
BazaarUI browser-check -- commit <sha> -- tier core -- shards 4
node <v> playwright <v> chromium <v> unicode <v> icu <v>
scanner self-test vectors: 34/34 pass
cells: planned 214, pass 211, fail 3, not-run 0
interactions: declared 96, executed 96; events covered 41/41
standalone fixtures: 32 components x2 mounts, dark repeat 32
requests: total 1830 (document 214, script 1204, style 214,
  image 198, font 0, other 0), external 0, failed 0
links scanned 5210 incl. shadow DOM: dead 0, broken-route 1,
  broken-anchor 0, external-allowlisted 64
icons rendered 3120: viewbox-ok 3120, aria-ok 3119
strings scanned 48210, emoji hits 0
screenshots: 238 captures, manifest entries 238, contact sheet yes
elapsed 6m41s (budget 12m), per-cell median 1.9s p95 4.2s

FAIL GEO (1)
FAIL BZC-GEO-001 core/detail-price-tag/390x844/light-en-default-ltr-reduce-none
  scrollWidth=412 clientWidth=390 excess=22px widest=div.price-row
FAIL LNK (1)
FAIL BZC-LNK-002 core/index/1440x900/light-en-default-ltr-reduce-none
  href=#/components/price-tagg route slug not in manifest
FAIL ICO (1)
FAIL BZC-ICO-003 core/detail-seller-card/390x844/light-en-default-ltr-reduce-none
  svg[data-icon=shield-check] aria-hidden missing, role missing

browser handoff to validator: requests 1830, external 0,
  rendered-scan hits 0, overflow gate cells 200/200 pass,
  standalone 32/32, live marker NOT-RUN in this job
result: FAIL (3 errors, 0 review uncovered, 0 not-run) exit 1
```

Pass evidence prints as counts, never as a bare PASS word: a tier
with zero links scanned or zero icons rendered cannot look like a
tier that proved links and icons.

### 14.2 NOT-RUN honesty

- Every planned cell, interaction, fixture, journey, and capture
  ends PASS, FAIL, or NOT-RUN with a reason (`shard crashed`,
  `manifest missing`, `tier not required for this event`,
  `verify-live not run`). NOT-RUN inside a required tier fails the
  gate (exit 1). Tier-not-required NOT-RUN is labelled with its
  tier and event so it cannot be quoted as coverage.
- Implemented-rule accounting mirrors the validator: rules defined
  in this spec versus rules implemented in the suite print every
  run; an unimplemented rule reports NOT-RUN by ID and fails. The
  suite may not silently lag the spec.
- Handoff fields (validator section 16): this report supplies
  request counts, external count, rendered-scan hits, overflow
  results, standalone count, screenshot count, and live marker
  state; the validator report references them as browser-check
  sourced and prints NOT-RUN when this job did not run. Neither
  tool fabricates the other's numbers.

### 14.3 Exit codes

- `0` -- required tiers complete, zero ERROR, zero uncovered
  REVIEW, zero NOT-RUN in required tiers.
- `1` -- any assertion failure, uncovered REVIEW, or required-tier
  NOT-RUN. The product or the plan is wrong; fix and push again.
- `2` -- tool error: scanner self-test failure, unreadable or
  impure manifest, browser launch failure, report self-scan
  failure. No product verdict is claimed; the report says so in
  its first line. A tool error is never reported as a product pass
  or disguised as a product failure.

### 14.4 Report hygiene

- Pure ASCII, no colour codes, no status glyphs. Offending strings
  from the page (console messages, link text, scanner hits) are
  escaped to codepoint notation (U+XXXX) and truncated; the report
  never re-publishes a pictograph into CI logs (validator section
  5.6 discipline) and never prints a Class D value (CTL-003).
- The rendered report text passes the shared scanner and an ASCII
  check before printing; failure is exit 2 (META).
- JSON report: `artifacts/browser-check/report.json` with schema
  version, commit SHA, tier, shard map, per-cell results, per-rule
  results, full violation list, counts block, screenshot manifest
  reference, and elapsed times. CI artifact only, never committed.

### 14.5 Flake policy (no silent retries)

- Retries equal 0 in every tier. Playwright test retries, per-
  assertion retry loops, and wait-until-pass polling beyond the
  settle definition are banned in the suite; the seeded suite
  (section 16.2) includes a grep-level check that no retry option
  is configured. The single exception is verify-live propagation
  polling (LIVE-002), bounded, backoff, and reported per attempt.
- A cell that fails and then passes on a manual whole-job rerun of
  the same commit is reported `FLAKY-SUSPECT` with both run IDs;
  the first run's verdict stands until a root cause is named --
  product race, suite race, or infrastructure -- and fixed or
  recorded by the coordinator. Green-on-rerun never erases red.
- No quarantine list, no skip annotation, no expected-failure
  marker in the gate. A genuinely broken cell blocks the gate
  until fixed; if the owner explicitly accepts a known defect for
  a release, it rides as a REVIEW allowlist entry with owner,
  reason, and expiry (section 4), printed every run -- visible
  debt, never invisible.
- Timing sensitivity is designed out, not retried out: condition-
  based waits (section 7.10), demo clock, reduced motion, frozen
  countdowns, deterministic data. A new timing-dependent assertion
  must name its settle predicate in review.

## 15. CI wiring contract

Phase 3 workflow slice implements; this spec fixes the contract
(validator section 16.1 job order, extended):

1. `validate` -- static suite, Node 22, full-history checkout for
   the commit-message scan.
2. `browser-check` shards -- need `validate`; `npm ci`; Playwright
   Chromium from cache keyed on lockfile; gate tier on every push
   and pull request, extended tier added on main, release
   candidates, and dispatch; artifacts (partial reports,
   screenshots) uploaded always.
3. `browser-check-merge` -- needs all shards; completeness check;
   consolidated report; the gate verdict job branch protection
   names.
4. `pages-build` -- needs validate and browser-check-merge green;
   stages payload only, injects build marker, emits payload
   manifest (section 13.1); uploads Pages artifact.
5. `pages-deploy` -- needs pages-build; environment github-pages.
6. `verify-live` -- needs pages-deploy; section 13.2 against the
   deployed URL and SHA.

Workflow hardening per section 6.6. Pages deploys from main only;
a pull request never deploys and never runs verify-live, and its
report says `live: NOT-RUN (pull request)` rather than implying
the live site was checked. The consolidated gate report the
coordinator publishes names: commit, CI/Pages/verify-live run IDs
and conclusions, cell and assertion counts, error/overflow/link/
icon/emoji counts, screenshot artifact link, live marker and hash
result, honest limits (section 11), and owner design verdict
status. Green CI is necessary; the owner's eyes on the live site
are the final gate, and no output of this suite claims otherwise.

## 16. Acceptance checks (measurable)

All checks run in CI. "Browser-check works" is not a check; each
item is an assertion with a number, a rule ID, or an exit code.

- BZC-A01 Clean-tree gate: on the redesigned tree, gate tier exits
  0; cells planned equals pass plus fail plus not-run with fail and
  not-run both 0; rules implemented equals rules defined in this
  spec; scanner vectors all pass; report pure ASCII (self-scan
  evidence in the header).
- BZC-A02 Coverage reconciliation: planned detail routes equal
  catalogue entries; executed interactions equal declared
  interactions; user-emittable events covered 100 percent;
  standalone fixtures equal shipped components; screenshot manifest
  entries equal captures equal planned captures; links scanned and
  icons rendered both greater than 0 on every route class that
  declares them.
- BZC-A03 Gate geometry: overflow assertion holds on 100 percent of
  core cells (both gates, every route) and on the geometry sweep
  widths including 320 floor and the 1023/1024 pair; named geometry
  measurements within 1px; target-size audit clean at 320 and 390.
- BZC-A04 Error and network zeros: console errors 0, page errors 0,
  failed requests 0, HTTP 400-or-above 0, external requests 0,
  data/blob subresources 0, font requests 0, websockets 0, service
  workers 0, across all tiers run; request counts by type printed.
- BZC-A05 Rendered scan: strings scanned greater than 0 per tier,
  emoji hits 0 after load and after interactions; seeded pictograph
  in demo data fails EMO-001 (seed S04).
- BZC-A06 Icons: rendered icon SVGs counted per tier; viewBox,
  aria, stroke, and size violations 0; unknown-key fixtures render
  generic/prod-generic; RTL flip set equals manifest flip subset
  of rendered keys.
- BZC-A07 Links: dead 0, broken-route 0, broken-anchor 0, external
  hrefs 100 percent allowlisted, shadow-DOM links included in the
  scanned count (proven by seed S06, a dead link inside a shadow
  root).
- BZC-A08 Controls and events: every declared interaction fires its
  event exactly once with schema-valid detail; no-op fixtures fire
  0; veto fixtures suppress state, focus, and paired facts for 100
  percent of cancelable events; undeclared events 0; Class D values
  absent from report, JSON, and event log (grep of artifacts for
  the fixture code value returns 0 hits); focus never on body after
  component-initiated moves.
- BZC-A09 Keyboard: skip links first two stops on sampled routes;
  tab-stop budgets hold (header, rail 1, card at most 3, purchase
  path at most 12); ring computed-style assertions pass at every
  journey stop in normal and forced-colors cells; trap, return,
  and Escape-layer scenarios pass for every overlay surface at both
  gates; pointer-focus ring absence holds.
- BZC-A10 Standalone: 100 percent of shipped components define and
  render minimal and rich mounts outside the repo tree, dark repeat
  included, network exactly host page plus component file plus
  counted harness favicon; invalid-value fixtures render declared
  degradation for 100 percent of closed types the component
  accepts.
- BZC-A11 Matrix honesty: extended tier on main runs all 13 axis
  combinations on all 8 sampled routes plus the geometry sweep;
  a deliberately omitted shard makes merge report NOT-RUN and exit
  1 (seed S12); tier-not-required labelling appears on pull
  requests.
- BZC-A12 Screenshots: contact sheet contains exactly the section
  12.3 subset at DSF 2 with labels; manifest hashes recompute;
  artifact uploads on a failing run as well as a passing one
  (proven by the seeded-defect workflow run); zero captures
  committed (validator EXT-010 evidence referenced).
- BZC-A13 Verify-live: marker equals deployed SHA; payload hash
  mismatches 0 across every staged file; live smoke subset green
  at both gates; fresh-download standalone mount renders; a
  deliberately stale marker (previous SHA) inside the propagation
  window reports propagating, and after the window reports FAIL
  naming both SHAs (seeded in the workflow self-test, not against
  the real site).
- BZC-A14 Runtime and determinism: core wall clock within budget
  (section 6.5) with elapsed printed; two runs on the same commit
  produce identical cell sets, assertion counts, and JSON except
  timestamps and elapsed; shard assignment identical across reruns.
- BZC-A15 Flake discipline: retry configuration grep returns 0;
  report format matches section 14.1 (ASCII, grouped, capped,
  counts present); exit codes 0/1/2 each produced by their seeded
  conditions (clean, seeded defect, broken scanner vector).
- BZC-A16 Handoff completeness: consolidated gate report shows
  validator summary, browser counts (cells, errors, overflow,
  links, icons, emoji strings/hits, requests/external), standalone
  count, screenshot artifact, live marker and hash result, honest
  limits, and owner verdict status -- or states which did not run.

### 16.1 Seeded-defect suite

Runs in CI on every push against a temp copy of the staged payload
(never the repo tree), so a suite regression that stops catching a
class fails the build even when the product tree is clean. Each
seed must produce exit 1 and the named rule ID; negative seeds exit
0. The seed list is a floor; each Phase 3 slice adds seeds for the
rules it implements in the same push.

| Seed | Mutation | Expected |
| --- | --- | --- |
| S01 | Component logs a console error on mount | BZC-ERR-001 |
| S02 | Route content widened past the viewport at 390 | BZC-GEO-001 |
| S03 | Overflow only inside a designated scroll region | exit 0 (negative) |
| S04 | Pictograph (U+1F600) injected through demo data | BZC-EMO-001 |
| S05 | Icon replaced by a text glyph in a button | BZC-EMO-001 and BZC-ICO-001 |
| S06 | Dead `href="#"` inside a shadow root | BZC-LNK-001 |
| S07 | Link to unregistered component slug | BZC-LNK-002 |
| S08 | External image URL in demo data | BZC-NET-001 and BZC-LNK-005 |
| S09 | Icon SVG with wrong-family viewBox | BZC-ICO-002 |
| S10 | Interaction fires its event twice | BZC-CTL-001 |
| S11 | Detail carries a fractional poisha value | BZC-CTL-002 |
| S12 | One shard partial report withheld from merge | NOT-RUN, exit 1 |
| S13 | Drawer Escape closes two layers at once | BZC-KEY-011 |
| S14 | Focus ring outline removed on one control | BZC-KEY-005 |
| S15 | Component imports a sibling file (standalone mount) | BZC-ONE-003 (extra request) or mount failure named |
| S16 | Invalid enum renders a default choice | section 8.3 failure named by component |
| S17 | Undeclared `bz-` event dispatched | BZC-CTL-006 |
| S18 | Clean temp copy, no mutation | exit 0 (negative) |

## 17. Conflicts, sides taken, and audit 97 ratifications

Each conflict names the side this spec takes. Audit seat 97 either
ratifies the side or overturns it with a recorded ruling; appliers
build to the side taken until then, because a verification spec
that leaves its own gates ambiguous cannot be implemented twice
the same way.

- C1 Accessibility audit engine. Phase 1 names axe with a documented
  rule set; validator EXT-005 closes devDependencies to Playwright
  only, and the program law is zero external anything with
  everything custom-built. Side taken: no axe dependency; aria
  snapshots plus the named structural assertions (CELL-002, KEY
  family) carry the runtime accessibility evidence, and the manual
  reader matrix stands. Audit 97 to ratify, or to approve axe-core
  as a reviewed EXT-005 allowlist addition with the rule set named
  -- in which case its violations enter as REVIEW until the owner
  promotes them.
- C2 Tiered NOT-RUN. Validator META-004 makes NOT-RUN fail the
  gate, unqualified; a matrix this size cannot run extended on
  every pull request inside its budget. Side taken: NOT-RUN fails
  within the tier required for the event (core always; extended on
  main and release candidates); tier-not-required is labelled with
  tier and event and never quoted as coverage. Audit 97 to ratify
  the event-to-tier mapping.
- C3 Print gate. Seat 84 specifies print cells; no owner ruling
  makes print a release gate. Side taken: print captures are
  artifact-only, reported, not gated. Audit 97 to ratify or
  promote with named assertions.
- C4 Console warnings. Baseline asserts errors only; several
  component specs treat warnings as defects. Side taken: warnings
  are REVIEW -- fail unless allowlisted with reason and expiry,
  printed every run. Audit 97 to ratify.
- C5 Overflow tolerance. Baseline asserts strict
  `scrollWidth <= clientWidth`; seat 84 section 16 defines the
  assertion with plus 1px and bounding-box exceptions for scroll
  regions, full-bleed bands, and closed overlays. Side taken: seat
  84 definition, measured excess printed on every cell. Audit 97
  to ratify.
- C6 Interaction language coverage. Running every interaction in
  English, Bangla, and RTL triples the suite's slowest part. Side
  taken: full interactions in English core; sampled subset (one per
  family plus all overlay open/close) in Bangla and RTL, resolved
  by localised accessible names. Audit 97 to ratify the sample
  rule.
- C7 Minimal/rich versus example/preset. Validator section 9.1 and
  seat 88 R1 say minimal and rich examples; the API manifest schema
  carries one canonical `example` plus presets and states, no
  minimal/rich pair. Side taken: minimal equals the canonical
  example, rich equals the default preset scenario; no new manifest
  fields. Audit 97 (with seat 88) to ratify the mapping.
- C8 Contact-sheet assembly. A montage normally wants an image
  library; zero-dependency law forbids adding one for CI cosmetics.
  Side taken: generated HTML sheet screenshotted by the same
  Chromium, HTML shipped beside the PNG. Audit 97 to ratify.
- C9 Pixel-diff baselines. Seat 84 and Phase 1 ban a pixel-diff
  gate before owner-approved baselines; validator EXT-010 and the
  never-push-frames law ban committing the baselines themselves.
  Side taken: no diff verdict and no informational diff percentage
  before approval; after approval, baselines live outside the repo
  tree and the diff rule lands by amendment (section 12.4). Audit
  97 to ratify the storage rule.
- C10 Standalone transport. Copy-a-file proof ideally includes
  opening the file from disk; ES modules do not load from `file://`
  under browser CORS rules, so a file-protocol fixture would fail
  every component for a browser-policy reason, not a product
  reason. Side taken: localhost server rooted at the fixture
  directory only; the quickstart documents serving over HTTP.
  Audit 97 to ratify.
- C11 Geometry sweep method. Seat 84 R2's 13-width by 3-combination
  matrix read literally is 312 cold loads; resize-stepping proves
  the same container-query geometry plus the transition behaviour
  cold loads cannot. Side taken: resize sweep with cold-load spot
  checks at 320, 1023, and 1024 (section 6.4). Audit 97 to ratify.
- C12 Verify-live retry versus flake policy. No-retry law versus
  CDN propagation reality. Side taken: bounded propagation polling
  is the single sanctioned retry, reported per attempt, with
  propagating as a distinct state (LIVE-002). Audit 97 to ratify
  the 5-minute window.
- C13 Screenshot scale. Geometry cells want DSF 1 truth; the owner
  judging strokes wants DSF 2. Side taken: both, labelled in the
  manifest -- DSF 1 per cell, DSF 2 for the verdict subset only.
  Audit 97 to ratify.
- C14 Ownership boundary with the validator (seat 90 conflict
  C17). Side taken, agreeing with seat 90: validator owns static
  families and manifest completeness for runtime checks; this suite
  owns runtime assertions and handoff fields; neither claims the
  other's evidence. Audit 97 to ratify the boundary and the
  handoff field list (section 14.2).

## 18. What Phase 3 owes, in dependency order

1. Shared text-scan module and ASCII tool output (validator slice);
   this suite imports it, never forks it.
2. Cell-plan construction from manifests, report rendering with
   self-scan, exit-code discipline, seeded-defect harness -- the
   skeleton that makes every later assertion reportable.
3. Core tier assertions (ERR, GEO, EMO, ICO, LNK, NET, CELL) over
   the route inventory at both gates; screenshot capture, manifest,
   and contact sheet.
4. Interactions and event assertions from the API/event manifests;
   invalid-value fixtures; named journeys J1-J8.
5. Keyboard and focus suite (KEY family, seat 7 T1-T13 cells).
6. Standalone fixtures (ONE family) and extended tier with geometry
   sweep.
7. Workflow wiring: sharding, merge completeness, job order,
   payload staging with build marker, verify-live.
8. Consolidated gate report on the exact release commit: validator
   summary, browser summary, screenshot artifact, live marker and
   hash result, honest limits, owner design verdict pending or
   given. Green CI is necessary; the owner's eyes on the live site
   are the final gate, and no output of this spec claims otherwise.
