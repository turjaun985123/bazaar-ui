# BazaarUI redesign -- system validator (designer seat 90)

The CI static-check suite for the redesign: one validator, run only in
GitHub Actions, that makes the program laws machine-checkable -- zero
emoji and zero text-glyph icons anywhere, zero external resources,
custom inline SVG icons with no drift from the manifest, token
discipline with computed contrast, single-file components with size
tiers, a bidirectional API/event manifest, honesty copy bans, logical
CSS only, a closed breakpoint allowlist, a motion property allowlist,
and hash-checked replicated patterns.

This spec is design only. It writes no product code. Phase 3 appliers
implement it as an extension of the existing `tools/validate.mjs`,
sharing one text-scan module with `tools/browser-check.mjs`. Every
codepoint in this spec is named numerically (U+XXXX); no glyph under
discussion is pasted, so this file itself passes the scanner it
specifies. The whole file is plain ASCII by construction.

Sources integrated: Phase 1 verification and emoji-audit directive
(`docs/redesign/research-integration.md`, verification plan section),
Phase 2 integration rulings R1-R5 and batch notes
(`docs/redesign/design-integration.md`), spacing validator rules
V1-V9, buttons BTN-01..16, motion validator rules 1-8, icon manifest
and contact-sheet rules, newsletter NL-V1..NL-V9, trust-badge banned
vocabulary, showcase-responsive screenshot viewports (section 15),
and the current `tools/validate.mjs` / `tools/browser-check.mjs` /
`.github/workflows/ci.yml` as the baseline to extend, not replace.

## 1. Laws the validator exists to enforce

1. Zero emoji anywhere in the repository, in any encoding, in source,
   docs, demo data, filenames, commit messages in the pushed range,
   rendered DOM (light and shadow), and CI tool output itself.
2. Every icon is a custom hand-built inline SVG from the canonical
   manifest. No icon font, no text glyph, no data URI, no external
   image, no emoji substitute.
3. Zero external resources: no external fonts, images, scripts,
   styles, frameworks, or CDNs in components or showcase. Navigation
   links are the only external URLs, from a closed allowlist.
4. Single file per component, zero dependencies, no build step. A
   component copied alone outside the repo renders correctly.
5. Tokens: semantic `--bz-*` names only in components, values only
   from the canonical colour tables, contrast computed, count capped.
6. Honesty copy: banned unqualified vocabulary never ships in
   defaults, catalogs, demo data, README, or showcase copy.
7. Logical CSS only, closed breakpoint thresholds, motion on
   transform/opacity (plus the bounded paint exception), replicated
   pattern blocks byte-identical across files.
8. CI is the only judge. No local builds, linters, tests, or servers
   (workspace law). Appliers push a branch and read the CI verdict;
   the validator is designed so one push produces one complete,
   consolidated failure report -- one fix round, not a drip feed.

## 2. Baseline: what exists today and what changes

Current `tools/validate.mjs` (kept, extended): parses every
`components/*.js` as an ES module with `node:vm` SourceTextModule
(parse only, never executed), requires exactly one
`customElements.define` with tag `bz-` + basename, bans imports,
checks registry/README presence and count equality, and checks local
`src`/`href` references in `index.html` exist. Current
`tools/browser-check.mjs` (kept, extended by the browser-check seat):
serves the repo on localhost, drives headless Chromium (Playwright
devDependency) at 390x844 and 1440x900, asserts zero console/page
errors and failed requests, no horizontal overflow, zero dead or
broken links including shadow DOM, cart badge flow, drawer, theme
toggle, search filter, and uploads screenshots as a CI artifact.

Baseline defects this spec closes, named so appliers do not preserve
them by accident:

- Both tools print non-ASCII status glyphs (U+2713 check mark in
  browser-check pass lines, U+2717 ballot X in validator failure
  lines). Phase 1 requires ASCII-only PASS/FAIL tool output. The
  tools are inside their own scan scope (section 5.5); those strings
  are replaced with `PASS` / `FAIL` text.
- `index.html` carries a data-URI favicon whose payload is a
  percent-encoded pictograph inside an SVG text element. The
  decode-and-rescan layers (section 5.3) exist precisely so this
  class cannot hide; the fix is the local hand-built favicon file
  from the icon-geometry spec, and data URIs become a hard failure.
- The validator today checks tag presence in README by substring.
  Phase 1 requires per-attribute and per-event README checks against
  the API manifest (section 10).
- Registry is hand-written showcase data. It becomes (or is checked
  against) a machine-readable API manifest (seat 88) and event
  manifest (seat 89); this spec defines the checks, those seats own
  the schema fields.
- CI runs validate and browser-check as parallel jobs and Pages
  deploys after validate only. Section 16 specifies the job order:
  validate, then browser-check, then Pages build, then verify-live.

## 3. Architecture

### 3.1 Files (Phase 3 applier deliverables, named here)

| File | Role |
| --- | --- |
| `tools/validate.mjs` | Orchestrator. Existing entry point and command unchanged: `node --experimental-vm-modules tools/validate.mjs`. Runs every static family, prints the consolidated report, sets the exit code. |
| `tools/lib/text-scan.mjs` | The one shared emoji/text-glyph scanner. Imported by the validator (source scan) and by browser-check (rendered scan) so the rules cannot drift. Zero dependencies, Node Unicode property escapes. |
| `tools/lib/extract.mjs` | Lexical extraction helpers: string/template/comment-aware scanning of JS and CSS inside component files, literal-object extraction for ICONS, observedAttributes, event dispatch sites, alias blocks, pattern blocks. |
| `tools/validator-allowlist.mjs` | Reviewed allowlist data (section 4.4). Data only, no logic. |
| `tools/pattern-registry.mjs` | Replicated-pattern registry data (section 15). Data only. |
| `showcase/icon-manifest.js` | Canonical icon manifest data (seat 23 format). Imported by validator and showcase. |
| `showcase/api-manifest.js` | API + event manifest data (seats 88/89 schema). Imported by validator, showcase detail/index, browser-check interaction derivation. |
| `showcase/token-manifest.js` | Canonical token data (seat 85 alias pattern; values from colour-light / colour-dark-cvd). Imported by validator and foundations pages. |

Manifest paths for token/API data are proposed here and owned by
seats 85/88/89; if those seats land different paths, the validator
reads the path from one constant at its top and this spec's checks
are unchanged. If a manifest file is absent, the validator fails
closed (BZV-TOK-001 / BZV-API-001 / BZV-ICO-001) -- a missing
manifest is a violation, never a skipped family.

### 3.2 Hard constraints on the validator itself

- Zero dependencies. Imports allowed: `node:` builtins, the shared
  text-scan module, the allowlist/pattern data modules, and the
  three manifest data modules. Importing Playwright, any package, or
  any network module (`node:http`, `node:https`, `node:net`,
  `node:dns`) in the validator is itself a violation (BZV-META-005).
  The validator never touches the network; offline operation is
  proven by its import list, not asserted.
- Component code is never executed by the validator. Parsing uses
  `vm.SourceTextModule` as today. Manifest data modules are imported
  only after a static purity check: no imports of their own, no
  function declarations, no calls -- exported literals only
  (BZV-META-006). A manifest that computes is a manifest that can lie.
- Decidability contract: every check is designed so the answer is
  decidable from literal source. Where a component constructs a
  value dynamically (event name, icon key, attribute name, codepoint)
  so the validator cannot decide, that construction is the violation
  (fail, with the rule named), never a silent skip. This single
  principle is what makes bidirectional manifest checks, icon drift
  checks, and the emoji scan sound without a full parser dependency.
- Extraction is lexical, not regex-over-raw-text: the extractor
  tracks line/block comments, single/double-quoted strings, template
  literals with nested `${}` expressions, and CSS inside template
  literals and `<style>` text, so a banned pattern inside a comment
  is reported as comment-scope (still scanned for emoji, section 5)
  but not mistaken for code, and a pattern split across string
  concatenation is folded when all parts are literal.
- Determinism: file lists sorted, violations sorted by
  (family, rule, path, line, column), hashes and gzip computed with
  fixed parameters (section 9.2). Two runs on the same commit
  produce byte-identical reports except the elapsed-time line.
- Runtime budget: the full static suite completes in under 60
  seconds on a standard GitHub-hosted runner for the 72-entry
  catalogue (32 shipped + 40 proposed as they land). Runtime is
  printed in the report; exceeding the budget is a REVIEW item
  (section 4.3), not a silent slowdown.
- Header: every run prints Node version, Unicode version, and ICU
  version (`process.versions`) so a scanner behaviour change across
  Node upgrades is visible in the log that judged the commit. CI
  pins Node 22 (current workflow); range backstops (section 5.2)
  make the emoji verdict independent of ICU version anyway.

### 3.3 What the validator is not

Static checks prove absence of banned things and consistency between
code and manifests. They do not prove rendering, layout, focus
behaviour, or design quality. Those belong to browser-check
(rendered scan, same-origin request proof, overflow, interactions,
screenshot artifact at the showcase-responsive section 15 viewports:
gate cells 390x844 and 1440x900, plus floor 320x568, small mobile
360x800, tablet 768x1024, sidebar pair 1023x768 / 1024x768, laptop
1280x800, landscape 844x390, cap 1920x1080, zoom 720x450) and to the
owner's design verdict on the live site. The validator report states
this boundary in its summary (section 16) so a green static run is
never reported as a verified product.

## 4. Rule IDs, severity, allowlists

### 4.1 ID scheme

Canonical form: `BZV-<FAMILY>-<NNN>`. Families: META (validator
self-checks), EMO (emoji/text glyph), EXT (external resources), ICO
(icon manifest), TOK (tokens/contrast), ONE (single-file/size), API
(attributes/properties/slots/examples), EVT (events), COPY (banned
honesty vocabulary), LAY (layout CSS: breakpoints, physical
properties, spacing, floors), MOT (motion), PAT (replicated
patterns), A11Y (static accessibility structure).

Earlier specs named rules locally: spacing V1-V9, buttons BTN-01..16,
motion rules 1-8, newsletter NL-V1..NL-V9, trust TRB-04, countdown
FSC-30, promo PB-28, and similar per-component IDs. Those IDs remain
valid as aliases: the report prints the canonical ID first and the
alias in parentheses where one exists, e.g.
`BZV-LAY-003 (spacing V3)`. Component-specific rules that are not
generic (for example NL-V5, no pre-checked consent) stay owned by
their component spec; the validator implements them as
manifest-driven checks where the manifest can declare them, and the
component acceptance checklist covers the rest. No rule is ever
renumbered; a retired rule keeps its ID with status retired in the
registry table inside `tools/validate.mjs` header comment.

This spec defines 101 rules. The count is a floor for the gate, not
a progress metric: appliers report rules implemented and rules
passing, and any rule not yet implemented is listed in the report
as NOT-RUN with its ID, which fails the gate (BZV-META-004). A
validator that quietly implements 60 of 101 rules and prints PASS
is the exact failure mode this program keeps rejecting.

### 4.2 Severity

| Severity | Meaning | Exit effect |
| --- | --- | --- |
| ERROR | Hard violation of a program law. | Exit 1. |
| REVIEW | Violation unless a reviewed allowlist entry covers this exact instance (section 4.4). Uncovered REVIEW items fail. Covered items are listed in the report with their allowlist reason, so review debt is visible every run. | Exit 1 if any uncovered. |
| WARN | Time-boxed notice. Every WARN rule instance carries an expiry date in the allowlist; after expiry it becomes ERROR automatically. WARN exists only for migration debt with a named end, never as a permanent parking lot. | Exit 0 while unexpired. |
| INFO | Counts and measurements in the summary. | None. |

There is no warning-only permanent tier. Phase 1 banned-copy design
(hard-fail phrases plus review-flag words) maps to ERROR phrases and
REVIEW words; everything else in this spec is ERROR unless a table
row says otherwise.

### 4.3 Exit codes

- `0` -- all implemented rules pass, no NOT-RUN rules, self-tests
  pass.
- `1` -- one or more ERROR or uncovered REVIEW violations, or any
  NOT-RUN rule.
- `2` -- tool error: scanner self-test failure, unreadable manifest,
  extractor crash. Exit 2 means the verdict is unknown; CI must
  report it as validator-broken, never as pass or as product
  failure. A self-test failure aborts before scanning (a scanner
  that fails its own vectors cannot clear the repo).

### 4.4 Allowlists: reviewed data, no inline suppression

- No inline suppression comments anywhere (`validator-ignore`,
  `eslint-disable`-style, or ad-hoc). A comment claiming exemption
  has no effect and its presence is itself flagged (BZV-META-003)
  so the attempt is visible.
- Every exemption is an entry in `tools/validator-allowlist.mjs`:
  `{ rule, path, match, reason, owner, expires }` where `match` is
  the exact string, codepoint-plus-context, URL, or selector being
  exempted -- never a glob over a directory, never a whole file for
  a content rule. `reason` is a sentence a reviewer can disagree
  with. `expires` is a date or `never` only for structural entries
  (SVG namespace identifier, repo/Pages navigation URLs).
- Stale entries fail: an allowlist entry that matches nothing in the
  current tree is an ERROR (BZV-META-002). Allowlists rot into
  loopholes when entries outlive the code they exempted; the count
  of allowlist entries per rule is printed every run.
- Adding an allowlist entry is a design decision visible in diff
  review, same standing as the trust spec's rule that banned-list
  additions are recorded in the spec, never an applier choice.

## 5. Emoji and text-glyph scanner (EMO)

One shared module, two callers: validator source scan and
browser-check rendered scan. Identical rules, identical allowlist,
identical failure format. Host-supplied runtime content is out of
scope (a host may put anything in its own text nodes); everything
the library, showcase, demo data, docs, and tools author is in
scope, and icon-typed fields are in scope by manifest key (a host
value that is not a manifest key renders the generic fallback and
is a host defect the showcase fixtures must not model).

### 5.1 File classes and scan scope

Scope is every tracked file (`git ls-files` in CI; fallback: walk
excluding `.git/`, `node_modules/`, `artifacts/`) plus filenames,
plus commit messages in the pushed range (section 5.6). Untracked
files do not exist in a clean CI checkout. Generated artifacts are
excluded from source scan and covered by rendered scan instead;
committing a generated artifact (screenshot, contact sheet) into
the repo is an EXT/ONE violation (BZV-EXT-010).

| Class | Paths | Emoji rules | Text-glyph structural rule | Typography context predicates |
| --- | --- | --- | --- | --- |
| product | `components/*.js` | hard | yes | enforced |
| showcase | `index.html`, `showcase/**` | hard | yes | enforced |
| docs-user | `README.md` | hard | yes (examples are copy-paste surface) | enforced |
| tools | `tools/**`, `.github/**`, `package.json` | hard | output strings ASCII-only (5.5) | n/a |
| docs-design | `docs/**` | hard | no (specs discuss glyphs numerically; a pasted pictograph still fails) | relaxed (5.4 note) |
| data | manifests, demo data, fixtures | hard | yes | enforced |

Binary files: presence is gated, content is not text-scanned. The
only permitted tracked binaries are exact-path allowlisted (the
hand-built favicon derivatives if PNG sizes are committed). Any
other binary -- image, font, archive -- fails BZV-EXT-009, because
a binary is where an external asset or a rendered frame hides.
Rendered frames and screenshots are never committed (standing law);
they travel as CI artifacts.

### 5.2 Hard-fail codepoint rules

The scanner iterates grapheme clusters (Intl.Segmenter where
available, codepoint iteration otherwise) and applies, in order:

| Rule | Check |
| --- | --- |
| BZV-EMO-001 | Any codepoint with Unicode property Extended_Pictographic, minus the closed allowlist (5.4). This is the primary net. |
| BZV-EMO-002 | Any codepoint with property Emoji_Presentation, unconditionally (no allowlist subtraction: nothing allowlisted has emoji presentation). |
| BZV-EMO-003 | Sequence components anywhere: variation selectors U+FE00..U+FE0F and U+E0100..U+E01EF; skin-tone modifiers U+1F3FB..U+1F3FF; regional indicators U+1F1E6..U+1F1FF; keycap combiner U+20E3; tag characters U+E0020..U+E007F; object replacement and interlinear annotation characters U+FFF9..U+FFFB. |
| BZV-EMO-004 | ZWJ U+200D and ZWNJ U+200C only where both neighbours are in allowed script ranges (Bangla U+0980..U+09FF, Arabic U+0600..U+06FF for test data, Devanagari U+0900..U+097F) and neither neighbour is a pictograph. Bangla conjuncts pass through the virama U+09CD neighbour rule; a ZWJ joining pictographs fails even if each side were somehow allowlisted. |
| BZV-EMO-005 | Range backstops, independent of ICU/Unicode version, so a pictograph added in a newer Unicode than the runner's ICU still fails: U+1F000..U+1FAFF, U+2600..U+27BF (miscellaneous symbols and dingbats: includes star U+2605, heart U+2665, check U+2713, ballot X U+2717), U+2300..U+23FF (technical: watch, hourglass, media controls), U+2B00..U+2BFF (stars, arrows), U+25A0..U+25FF (geometric shapes used as play/bullet glyphs), U+2190..U+21FF (arrows), plus singles U+203C, U+2049, U+2122, U+2139, U+3030, U+303D, U+3297, U+3299. Backstop hits report as EMO-005 even when EMO-001 also matches; one violation per cluster, highest-priority rule named. |
| BZV-EMO-006 | Text-glyph icon ban, structural: an element (in template HTML, rendered DOM, or README example) whose entire trimmed text content is one or two non-alphanumeric glyphs, inside a button, link, aria-hidden span, icon slot, or badge, is an icon and must be inline SVG. Named list included regardless of context in product/showcase classes: U+2605, U+2606, U+2665, U+2661, U+2713, U+2714, U+2715, U+2717, U+2718, U+00D7 as sole content (multiplication sign as close icon), U+002B / U+2212 / U+002D / U+003C / U+003E / U+2022 as sole button or link content. ASCII plus/minus remain legal in prose, phone, and amount contexts -- the ban is on sole-content icon duty, not on arithmetic. |
| BZV-EMO-007 | CSS `content` glyphs banned except: empty string, `counter(...)`, `attr(...)` for non-icon text, and quote characters U+201C/U+201D/U+2018/U+2019 in blockquote decoration. A `content` value containing any non-allowlisted pictograph or a sole glyph from the EMO-006 list fails. |
| BZV-EMO-008 | Encoding hygiene: invalid UTF-8 fails; BOM U+FEFF fails in product/showcase/tools classes; lone UTF-16 surrogates in JS escapes fail; overlong or non-shortest encodings fail at the byte layer. A file the scanner cannot decode is a violation, never skipped. |
| BZV-EMO-009 | Filenames and directory names scanned with the same rules; a pictograph in a path fails with the path reported in escaped form. |
| BZV-EMO-010 | Rendered scan (browser-check caller): after load and after each declared interaction, walk light DOM and every shadow root; collect text nodes, `aria-label`, `title`, `placeholder`, `alt`, input `value`, document title, and pseudo-element `content` for icon/button/link selectors; run the identical scanner with element context. Demo data is authored content, so a pictograph arriving via demo data fails here even if source scan missed its encoding. |
| BZV-EMO-011 | Decode-and-rescan layers (5.3): a hit in any decoded layer fails with the layer chain named. Non-literal codepoint construction fails closed. |
| BZV-EMO-012 | Scanner self-test vectors (5.7) run before every scan, in validator and browser-check. Any vector mismatch is exit 2. |

### 5.3 Decode-and-rescan layers

Each layer's output is rescanned by the full rule set; layers
compose to a maximum depth of 4 and a maximum decoded size of
1 MiB per string, beyond which the string fails as undecidable
rather than passing unexamined. The report names the chain, for
example `layer=raw>percent>entity`, with the original file, line,
and column of the outermost literal.

| Layer | Decoded form | Notes |
| --- | --- | --- |
| raw | File bytes decoded as UTF-8 | Invalid sequences fail EMO-008. |
| percent | Percent-encoded byte runs decoded as UTF-8, iterated | Catches the baseline favicon payload class: percent-encoded pictograph bytes inside a data URI or URL string. Malformed percent sequences in product strings fail closed. |
| entity | HTML entities: decimal `&#...;`, hex `&#x...;`, and a closed named-entity table covering pictographic and symbol names (star, heart, check, cross, arrow families) | Unknown named entity in product/showcase template fails closed; in docs-design prose it is REVIEW (specs may discuss entity syntax). |
| js-escape | JS string escapes: `\u{...}`, `\uXXXX` with surrogate-pair combining, `\xXX` | Lone surrogate fails EMO-008. Escapes are decoded in strings, template literals, and JSON/manifest data. |
| css-escape | CSS escapes `\XXXXXX` (1-6 hex digits plus optional whitespace terminator) in style text and `content` values | Applies inside component style templates and showcase CSS. |
| from-codepoint | Literal numeric arguments to `String.fromCodePoint(...)` and `String.fromCharCode(...)` evaluated and scanned | Non-literal argument (variable, expression, spread) in product/showcase fails EMO-011. In `tools/` the scanner's own vector construction is the single allowlisted use, by exact path and function name. |
| data-uri | `data:` URI payloads: percent-decoded or base64-decoded, then rescanned; SVG payloads additionally parsed for text elements | The URI itself already fails EXT rules in product/showcase (section 6); this layer ensures docs/tooling mentions cannot smuggle a glyph and that the failure report can name the hidden codepoint. |
| base64-call | Literal arguments to `atob(...)` decoded and rescanned | Generic base64-looking strings (hashes in manifests) are not decoded -- false positives there would train appliers to ignore the scanner. Only explicit decode calls and data URIs are layers. |
| concat-fold | Adjacent literal string concatenation and template literals with only literal interpolations folded before scanning | Splitting a pictograph's escape sequence across concatenated literals does not evade the scan. |

### 5.4 The closed allowlist (exact)

These codepoints are not emoji and not icons; they are typography
and currency. Each entry has a context predicate; outside its
context the codepoint fails like any other hit. The list is closed:
additions are a design-spec amendment, recorded here, never an
applier or allowlist-file choice. (The allowlist file of section 4.4
exempts instances of REVIEW rules; it cannot add codepoints here.)

| Codepoint | Name | Permitted context (product/showcase/README) |
| --- | --- | --- |
| U+09F3 | Bengali taka sign | Currency context only: inside the price anatomy taka span or immediately adjacent to an amount (digit, amount placeholder, or amount template expression) in price, summary, coupon, and wallet surfaces. Never sole content, never an icon, never in a button label without an amount. |
| U+00B7 | Middle dot | Separator between two non-empty text runs on the same line (meta lines, breadcrumb-adjacent meta, seller metrics). Never sole content, never leading or trailing a text node, never a bullet substitute at line start. |
| U+2014 | Em dash | Prose punctuation between words or clauses. Never sole content. |
| U+2013 | En dash | Numeric/date ranges and prose. Never sole content, never a minus sign in amounts (amounts use the price anatomy sign rules). |
| U+00A9 | Copyright sign | Legal line only: footer identity/legal block or LICENSE-adjacent line, adjacent to a year or holder name. This is the one allowlisted codepoint that carries the Emoji property; the subtraction in EMO-001 exists for it, and the context predicate is what keeps it from becoming a pictograph slot. |
| U+00B0 | Degree sign | Immediately after a number (temperature, angle in media viewer rotation readout). Never sole content. |
| U+2026 | Horizontal ellipsis | Pagination and range typography only (page-number gaps, truncated range labels). Not loading copy, not a menu icon, not trailing button text. |
| U+2018, U+2019, U+201C, U+201D | Curly quotes | Quoted prose and CSS quote decoration (EMO-007). Apostrophe U+2019 inside words is prose. |
| U+0980..U+09FF | Bangla block | Bangla strings catalog, Bangla demo data, language names. Includes digits U+09E6..U+09EF and combining marks; conjuncts via virama U+09CD pass EMO-004. |
| U+00D7 | Multiplication sign | Dimension and quantity prose only (viewport dimensions in docs, quantity-by-price lines), adjacent to numbers on both sides or a number and a unit. Sole content fails EMO-006 (close-icon duty). |
| U+0660..U+0669, U+06F0..U+06F9 | Arabic-Indic digits | Tool test vectors only, constructed numerically (5.7), never committed as literal glyphs in product, showcase, or docs. A literal occurrence in a tracked file fails. |

Not allowlisted, by deliberate omission: bullet U+2022 (the middle
dot is the separator; lists use markup), non-breaking hyphen
U+2011, prime marks, section sign U+00A7 in product copy (docs may
write "section"), arrows of any kind (icons exist), check/cross/
star/heart glyphs (icons exist), and the taka abbreviation letters
as a substitute for U+09F3 in price anatomy (typography spec owns
the span anatomy; the scanner only gates the codepoint).

Docs-design relaxation: in `docs/**`, context predicates for
U+2014, U+2013, U+00B7, U+00D7, quotes, and ellipsis are not
enforced (specs are prose about the system), but EMO-001..005,
EMO-008, EMO-009, and EMO-011 apply with full force. A pictograph
pasted into a design spec fails exactly as one in a component.

### 5.5 Failure output format (no glyph in the output)

A scanner that prints the offending glyph into CI logs re-publishes
the thing it bans and breaks log tooling. Every EMO violation is
reported as numbers and names only:

```text
FAIL BZV-EMO-001 components/product-card.js:142:18 codepoints=U+2605 cluster=1 layer=raw context=button-sole-content -- pictograph in product source; use a manifest icon key
FAIL BZV-EMO-011 index.html:8:42 codepoints=U+1F6CD U+FE0F cluster=1 layer=raw>percent context=data-uri -- decoded pictograph; remove the data URI, use the local favicon file
```

Fields: severity word, rule ID (plus alias), path:line:column
(column in codepoints from line start), codepoint list of the
cluster, cluster length, decode layer chain, structural context
where known, one-line fix hint. The grapheme itself, and any
surrounding text containing it, never appears. Paths containing
pictographs are reported with the offending codepoints escaped as
`U+XXXX` in place.

Tool output as a whole is ASCII-only: validator and browser-check
print `PASS`/`FAIL` words, never U+2713/U+2717 or any pictograph,
and the validator scans its own report text through the scanner
before printing (BZV-META-001) -- if the report would contain a
banned codepoint, that is a tool error (exit 2), because the report
generator is broken.

### 5.6 Commit messages

Commit messages in the pushed range are scanned with EMO-001..005
and EMO-011 (a pictograph in a commit subject is repo content).
This requires the CI checkout to fetch enough history to compute
the range (`fetch-depth: 0` or the PR base). If the range cannot be
determined in CI, the check reports NOT-RUN and fails the gate
(BZV-META-004) rather than passing unexamined; the workflow change
is part of the Phase 3 validator slice (conflict C13, audit 97 to
ratify). Local history rewriting to clean old messages is not
required; the scan covers the pushed range only.

### 5.7 Self-test vectors

Vectors are stored as arrays of codepoint numbers and escape
spellings constructed in code, so the repository never contains the
glyphs being tested for. They run on every CI invocation, before
scanning, in both validator and browser-check (same module). Each
vector asserts rule ID and pass/fail, not just pass/fail.

Positive vectors (must fail, with the named rule): single pictograph
U+1F600 (EMO-001); pictograph with variation selector U+2764 U+FE0F
(EMO-003); ZWJ sequence U+1F468 U+200D U+1F469 U+200D U+1F467
(EMO-001/004); flag pair U+1F1E7 U+1F1E9 (EMO-003); keycap
U+0031 U+FE0F U+20E3 (EMO-003); skin-tone sequence U+1F44D U+1F3FD
(EMO-003); text star U+2605 and check U+2713 in a button label
(EMO-005/006); sole plus U+002B as button content (EMO-006);
percent-encoded UTF-8 bytes of U+1F6CD inside a data URI string
(EMO-011); HTML decimal and hex entities for U+2605 (EMO-011);
JS surrogate-pair escape spelling of U+1F600 (EMO-011); CSS escape
spelling of U+2713 in a content value (EMO-007/011);
`String.fromCodePoint` with literal argument 0x1F600 (EMO-011);
`String.fromCodePoint` with a variable argument in product scope
(EMO-011 fail-closed); double percent-encoding of U+2605 (EMO-011,
depth 2); concatenation-fold split escape (EMO-011); lone surrogate
escape (EMO-008); BOM at product file start (EMO-008); middle dot
as sole content (EMO-006 via allowlist context); taka sign as sole
button content (allowlist context failure); copyright sign outside
a legal line (allowlist context failure).

Negative vectors (must pass): taka sign adjacent to a digit amount;
middle dot between two text runs; em dash between words; en dash
in a numeric range; degree sign after a number; ellipsis in a
pagination gap label; copyright sign in a legal line with year;
Bangla word with virama conjunct (consonant + U+09CD + consonant);
Bangla digits U+09E6..U+09EF in a Bangla string; ZWJ between two
Bangla codepoints; multiplication sign between two numbers;
curly-quoted prose; ASCII plus in a phone-number string; the full
text of this spec file (docs-design class).

Vector count and pass count are printed in the report header. A
vector that starts passing after a Node/ICU upgrade is a scanner
regression caught by EMO-012 before it can clear a dirty tree.

## 6. External-resource scan (EXT)

Static scan proves no authored reference can fetch anything external;
browser-check proves at runtime that nothing did (6.4). Both halves
are required; neither is reported as the other.

### 6.1 What is banned

| Rule | Check |
| --- | --- |
| BZV-EXT-001 | External subresource references in product/showcase/index: `src`, `href` on link/script/img/iframe/embed/object/source/track/video/audio/input, `poster`, `data`, `action`, `formaction`, `background`, `cite` on blockquote/q where it loads, meta refresh, and `srcset`/`imagesrcset` entries -- any value that is an absolute `http:`/`https:` URL, protocol-relative `//host/...`, or a non-allowlisted scheme. Relative and root-relative same-repo paths must exist on disk (existing index.html check, generalised to showcase and templates). |
| BZV-EXT-002 | CSS external loads: `@import` in any form (components and showcase; single-file law already bans it, this rule names the external case), `@font-face` anywhere (no webfonts, system stacks only), and `url(...)` values that are absolute, protocol-relative, or data URIs. Same-repo relative `url(...)` in showcase CSS must resolve to a tracked file; component CSS `url(...)` fails outright (a single file cannot reference a sibling asset and stay single-file). |
| BZV-EXT-003 | JS network and loading APIs in product/showcase: `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, dynamic `import()`, `new Worker`, `navigator.serviceWorker` registration, `new Image` with assigned src, `document.write`. Hosts fetch data and pass it in; components render. The showcase shell loads same-repo component modules by relative path only, from the registry/manifest, never a computed external URL. |
| BZV-EXT-004 | Data URIs: zero in components, zero in showcase and index.html (Phase 1 said zero in components and recommended zero in showcase; this spec takes the hard side, conflict C2). The favicon is a local hand-built file. In docs-design, a data URI payload in a code fence fails (copy-paste surface); prose mention of the scheme name passes. Demo product imagery is inline SVG from the prod- manifest namespace, never a data URI. |
| BZV-EXT-005 | Framework and dependency surface: `package.json` has no `dependencies` entries; `devDependencies` is a closed allowlist (today: `playwright` at the pinned version, for browser-check only); no CDN script/style tags; no framework import specifiers (bare specifiers) anywhere in product/showcase; package scripts contain no network fetch commands. Adding a devDependency is a reviewed allowlist change with reason. |
| BZV-EXT-006 | Font families: `font-family` values in product/showcase CSS resolve to the typography spec's system-stack allowlist (token values from the token manifest, plus generic families). A named family outside the stack -- the usual fingerprint of a webfont the author forgot to load or loaded elsewhere -- fails. Bangla faces are appended structurally per typography spec, not loaded. |
| BZV-EXT-007 | Hardcoded external URLs in demo data, fixtures, and defaults: image URLs, avatar URLs, product URLs, map embeds, video embeds. Demo data uses inline SVG art and reserved example domains for navigation hrefs only (6.2). A literal `http` string in a component file that is not the SVG namespace identifier fails. |
| BZV-EXT-008 | SVG references: `<image>` and `<use>` with external or fragment-external href inside components/showcase; `href`/`xlink:href` values that are not same-document fragments or allowlisted navigation. Icon bodies ban these elements entirely (ICO geometry rules); this rule covers scene/logo/showcase SVG. |
| BZV-EXT-009 | Tracked binary gate (5.1): any tracked binary file not on the exact-path allowlist fails. Fonts, images, and archives have no legitimate committed form in this repo except favicon derivatives. |
| BZV-EXT-010 | Generated-artifact gate: committed screenshots, contact sheets, validator JSON reports, or browser-check artifacts fail. Artifacts are uploaded by CI, never committed, never pushed as rendered frames to GitHub. |

### 6.2 URL allowlist (exact strings, navigation only)

Subresources have no allowlist: nothing external loads, full stop.
Navigation links (`<a href>`, README links, docs links) may use
exactly these, as literal strings, in the named files only:

| URL (exact prefix) | Where | Why |
| --- | --- | --- |
| `http://www.w3.org/2000/svg` | components, showcase, favicon | SVG namespace identifier. Never fetched; the one `http:` literal permitted in product code. Also `http://www.w3.org/1999/xlink` if a legacy attribute survives -- appliers remove it instead; the entry exists so the scan can name it, expires with the redesign. |
| `https://github.com/turjaun985123/bazaar-ui` (exact, plus `/actions/workflows/ci.yml` and `/actions/workflows/pages.yml` badge paths) | `index.html` footer/header link, `README.md`, docs | Repository link and CI/Pages badges. Badge images are README-only navigation-adjacent images rendered by GitHub, never loaded by the showcase. |
| `https://turjaun985123.github.io/bazaar-ui/` | `README.md`, docs | Live showcase link. |
| `https://example.com/`, `https://example.org/`, `https://example.net/`, and `*.example` hostnames | demo data, fixtures, README examples | Reserved example domains for modelled host hrefs (seller shop link, policy link). Navigation href fields only; never a subresource, never in component defaults. |
| `#/...` hash routes and `#anchor` fragments | showcase, README | Same-page navigation; broken-anchor and dead-link assertions live in browser-check, scheme shape is checked here. |
| `mailto:` and `tel:` with literal values | footer contact block, demo data | Only where the footer spec defines a contact line; values come from structured data, scanned for banned copy like any claim. |

Any other absolute URL in any tracked file is a violation, including
in comments (a comment URL is how a CDN reference survives a cleanup)
and in docs-design (specs cite sources by name, not by live link,
except the repo/Pages entries above). Host-supplied href values at
runtime are governed by each component's href scheme allowlist
(https, mailto, tel, relative) -- a runtime component rule, fixture-
checked, not something the static scan can see.

### 6.3 Literal versus bound values

Components render host-supplied image URLs (product media, avatars).
The scan bans authored literals, not bindings: an `<img>` whose src
is bound from an attribute/property is legal; the same element with
a literal external src fails EXT-001/007. A literal relative src in
a component fails EXT-002's single-file reasoning (the file must
work copied alone). Showcase demo imagery is inline SVG; a demo
`<img>` with any literal src fails. This distinction is decidable
because templates are literal text with `${}` bindings the extractor
already tracks.

### 6.4 Same-origin runtime proof (handoff to browser-check)

Static absence is not runtime proof. Browser-check records every
request in every matrix cell and asserts: request origin equals the
served origin, or the request is the initial document; zero
`data:`/`blob:` subresource requests; zero failed requests; zero
responses with status 400 or above. It reports, per cell and in
total: request count by type (document, script, style, image, font,
other), external request count (must be 0), and the list of any
offending URLs. The validator report carries a handoff section with
these fields marked `browser-check` as their source; if the
browser-check job did not run, the fields read NOT-RUN and the
consolidated gate report says deployed-unverified / runtime-
unverified rather than implying proof. The standalone fixture
(section 9.1) adds the stronger per-component claim: zero network
beyond the one copied file.

## 7. Icon manifest drift (ICO)

Canonical source: `showcase/icon-manifest.js` (seat 23 format:
key, namespace, viewBox, body, sha256, rtl, filled/pair, label
pairing, synonyms, seat provenance). Components embed copied subsets
in a literal `ICONS` object; the validator proves every embedded
copy is the manifest glyph, every referenced key exists, and the
flip registry is honoured. Integration rulings bind the manifest
content: cart and cart-fill flip (R1), `categories` is canonical and
`grid-view` is distinct (R2), error-cross octagon outline only (R3),
tray-style share with no `share-forward` key (R4), `close` canonical
and `x` removed as undeclared alias, 21 `cat-` keys, `promo-`/
`trust-` namespaces accepted. The validator reads the manifest as
data; if the manifest still contains a superseded key (for example
`share-forward` in the provisional registry table), that is a
manifest defect for seat 85/97 to correct before the gate, and the
validator's alias rule (ICO-004) is what makes the correction
checkable. The validator never parses design-spec markdown for icon
data.

### 7.1 Hash and normalisation (exact)

`sha256` = SHA-256 hex of the UTF-8 string
`viewBox + "\n" + normalisedBody`. Normalisation, applied identically
to manifest bodies and embedded copies: trim leading/trailing
whitespace; collapse every whitespace run to one space; remove the
space in ` />` and any space between `>` and `<`; nothing else.
Attribute order, number spelling, and path command choices are
significant -- `M3.2 4.2` and `M3.20 4.2` hash differently by design,
because the canonical authored form fixes one spelling and silent
respelling is how drift starts. Binding viewBox into the hash stops
a body being transplanted into the wrong family (core 24, empty 120,
prod 240) unnoticed. A hash change in review means a glyph changed:
manifest entry and every embedded copy change in the same commit.

### 7.2 Rules

| Rule | Check |
| --- | --- |
| BZV-ICO-001 | Manifest present, pure data (META-006), closed schema: only declared fields, key grammar (`core` bare kebab, `cat-`, `pay-`, `empty-`, `prod-`, `promo-`, `trust-` prefixes; `-fill` suffix only on the filled allowlist), namespace/prefix agreement, viewBox fixed per namespace (core/cat/pay `0 0 24 24`, empty `0 0 120 120`, prod `0 0 240 240`, promo/trust per seat 24 declaration in manifest), entries sorted namespace-then-key, no duplicate keys. |
| BZV-ICO-002 | Every manifest `sha256` recomputes from viewBox + normalised body. A hand-typed or stale hash fails. |
| BZV-ICO-003 | Embedded-subset drift: in each component/showcase file, the `ICONS` object is a literal object (literal keys, literal string values, no concatenation, no template interpolation, no spread). Every embedded body normalises and hashes to its manifest entry. A body with no manifest key, or a hash mismatch, fails naming file, key, expected hash prefix, actual hash prefix. |
| BZV-ICO-004 | No undeclared aliases: no two manifest entries share a normalised body hash unless they are a declared outline/fill pair; no embedded body duplicates another key's body; synonyms are lowercase, never equal to a real key, and never usable as keys in code, defaults, demo data, or snippets. (`x` for `close` is the worked example: any `x` reference fails here.) |
| BZV-ICO-005 | Referenced-key closure: every icon key referenced anywhere authored -- component defaults, template literals, demo data, registry/API manifest examples, README snippets, showcase data -- is a manifest key. Icon-typed attribute values are keys only: a raw SVG string, a glyph, or a non-key value in an icon field fails. Undelivered keys referenced by component specs (settings, more-vertical, ruler, rotate-ccw, social-*, briefcase, coupon/info aliases at integration time) fail here until seat 85 delivers them into the manifest or audit 97 ratifies their absence and the references are removed. Ticket is canonical over coupon (batch 5 ruling). |
| BZV-ICO-006 | No unused embedded icons: every key in a file's `ICONS` subset is referenced by that file's templates or helper calls. Dead glyphs are size waste and drift surface. The `generic` fallback (and `prod-generic` / `prod-no-photo` where the prod family is used) is exempt from the unused rule and required by ICO-007. |
| BZV-ICO-007 | Unknown-key fallback: every component that accepts an icon key embeds `generic` (core family) and its helper resolves unknown, empty, or malformed keys to `generic` -- statically, the helper contains the fallback lookup against the embedded subset; at runtime, browser-check/standalone fixtures exercise an unknown key and assert the generic dashed-square renders with `aria-hidden="true"` and `focusable="false"`. `generic` is reserved: hosts must not pass it as a deliberate icon, and a fixture doing so fails ICO-005's spirit via the reserved-key list. Prod-family unknown keys fall back to `prod-generic`, declared explicitly in the embedding component. |
| BZV-ICO-008 | Flip registry: every manifest entry has a decided `rtl` value (`flip` or `keep`); `-fill` rtl equals its pair; pair reciprocity holds. Each embedding file carries a literal flip set (or the helper reads flip flags from embedded metadata) exactly equal to the manifest `flip` subset of its embedded keys -- no more, no fewer. The CSS rule `[dir="rtl"] .bz-icon[data-flip]` with `scaleX(-1)` exists exactly once per embedding file as part of the icon-helper pattern block (PAT). Cart and cart-fill are `flip` (R1); the logo mark is `keep` and is not a manifest entry. A flip-set drift fails naming the key. |
| BZV-ICO-009 | Geometry and body discipline, per manifest body parsed as an SVG fragment: element allowlist (path, circle, rect, line, polyline, polygon, ellipse); banned elements/attributes fail (text, image, foreignObject, gradients, filters, use, href, style, class, id, handlers, title, desc). Core/cat/pay: no `stroke-width` in body (wrapper owns 1.8), fills only `currentColor` or `none`, no hex, at most 5 elements (at most 3 for 14px keys: chevrons, check, plus, star, heart), dot-detail circles radius 1.3-1.5 with `stroke="none"`, `stroke-dasharray` only on `generic`. Empty/prod/promo/trust: token fills only (`var(--bz-*)` with canonical fallbacks), no raw hex outside the alias discipline of section 8. Wrapper contract in embedding files: `aria-hidden="true"`, `focusable="false"`, stroke 1.8, round caps/joins, size from the icon size scale classes, never a literal width/height attribute pair that breaks the scale. |
| BZV-ICO-010 | No bypass: any inline `<svg>` body in a component or showcase file that is not produced by the icon helper must hash-match a manifest entry (scene and product-art bodies live in empty/prod/promo/trust namespaces), except the logo lockup and favicon files named in the allowlist. A hand-pasted one-off SVG in a template fails here even if it looks like the manifest glyph -- if it is the glyph, it goes through `ICONS`; if it is not, it belongs in the manifest first. Contact sheet is generated in CI from the manifest (multiple sizes, light/dark, RTL pairs, forced-colors) into the artifact, never committed (EXT-010). |

## 8. Token checks (TOK)

Canonical values: colour-light and colour-dark-cvd tables, carried
as data in the token manifest (seat 85 settles name/count
reconciliation inside the semantic cap). Token literals in other
foundation specs are interface illustrations; the validator checks
code against the manifest, never against spec prose. Each component
replicates an alias block at the top of its shadow stylesheet
mapping the semantic tokens it uses to private `--_` names with
literal fallbacks (light values; dark values under the theme/media
block). The alias block is delimited by marker comments
`/* bz-alias:start */` ... `/* bz-alias:end */` -- exactly one per
component -- so the validator can find the one place literals are
legal without guessing.

| Rule | Check |
| --- | --- |
| BZV-TOK-001 | Token manifest present, pure data, closed schema: semantic tokens with primitive mapping (`--bz-p-*` source), light value, dark value, role (text/fill/on/tint/border/focus/scrim/category), and the contrast pair table (TOK-007). Every semantic token maps to exactly one primitive; primitives are manifest-only vocabulary. |
| BZV-TOK-002 | Raw colour literals banned outside canonical places: hex, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `lab()`, named colours other than `transparent`/`currentColor`/`inherit` -- in component CSS outside the alias block, in showcase CSS outside its token block, and in JS template strings. Legal places: alias blocks (values must equal canonical, TOK-004), token manifest, favicon/logo files (allowlisted paths), icon scene token fallbacks (ICO-009). `color-mix()` is legal only where the dark spec sanctions soft-tint mixing and only with token arguments plus a static fallback declaration before it. |
| BZV-TOK-003 | Primitive references banned in components and showcase: any `var(--bz-p-*)` outside the token manifest and docs fails. Components consume semantics; primitives are how the palette is authored, not an API. |
| BZV-TOK-004 | Alias fidelity: every alias-block fallback equals the canonical light value for that semantic token; every dark-block value equals the canonical dark value; alias names are private (`--_` prefix) or the semantic name itself where the pattern spec says so; no alias redefines a semantic token to a different token's value. Fallback drift is the silent theme bug this rule exists to catch -- a component that looks right on a themed page and wrong standalone. |
| BZV-TOK-005 | `var()` fallbacks outside alias blocks banned (buttons BTN-03 generalised): component/showcase CSS outside the alias block uses `var(--_private)` or `var(--bz-semantic)` with no fallback argument. One place owns the literal; everywhere else references it. |
| BZV-TOK-006 | Unused and undeclared tokens: an alias defined in a file but never referenced in that file fails (dead weight, stale copy). A `var(--bz-*)` reference to a token not in the manifest fails. A manifest semantic token referenced nowhere in components/showcase counts against the cap and fails unless it carries a reserved entry (reason, owner, expiry) in the manifest -- reserved tokens are REVIEW-visible every run. Host-facing tokens (the closed list hosts may set, e.g. font and shadow hooks from typography) are declared as such in the manifest; components must not invent new host hooks. |
| BZV-TOK-007 | Contrast pairs computed: the manifest pair table declares every foreground/background pairing the design uses, per theme (light/dark), with kind (text, large-text, non-text) and minimum ratio (text 4.5, large/non-text 3.0; the colour specs' achieved minima -- light text 4.73, dark text 4.75, non-text 3.45/3.04 -- are reported, the floor is the gate). The validator computes WCAG relative-luminance contrast from canonical values, compositing alpha colours (scrim) over their declared backdrop, and resolving `color-mix` soft tints to their static fallback values. A pair below its floor fails unless the row is an explicit known-failure exemption with reason and owner (for example on-danger as non-text/large only, with the destructive button using danger-tint plus danger-text instead). A stale exemption -- a row that now passes but still carries the exemption -- fails, so exemptions cannot outlive their cause. CVD-critical pairs flagged in the manifest additionally check the delta-L floor from the dark/CVD spec; full Machado simulation evidence is a browser/screenshot artifact, not a static claim. |
| BZV-TOK-008 | Token count cap: distinct semantic `--bz-*` tokens in the manifest, light/dark counted once, primitives and private `--_` names excluded, must be at most the cap declared in the manifest, and the declared cap must be at most 52. The validator prints the spend (colour tokens, non-colour tokens, reserved, headroom). Seat 1's arithmetic (41 colour leaving 8) versus seat 2's reserve (11) is seat 85's reconciliation; the validator enforces whatever settled count the manifest declares, under the hard ceiling (conflict C4). |
| BZV-TOK-009 | Token name grammar and family discipline: semantic names match the manifest-declared grammar; category tints are the closed `--bz-cat-*` set; the marigold accent token is referenced only by rating-star/histogram selectors (colour spec narrowing; buttons spec validator note generalised); sale token only in sale contexts declared in the manifest; focus tokens only in focus rules. Context-restricted tokens declare their permitted selector patterns in the manifest; a reference outside them fails. |
| BZV-TOK-010 | Non-colour token discipline: spacing, radius, shadow, duration, easing, control-height, header/sticky heights, and z-index values come from their token families (spacing V4/V9, motion token rules, radius/shadow scale). Literal values in those properties outside alias/token blocks fail under the family rule that owns the property (LAY-004, MOT-003); TOK-010 covers the manifest side: every such token family is declared with its scale values, and a component aliasing a value off-scale fails TOK-004. Inventing a local z-index literal fails here (z scale is manifest data; batch 3 drift item closed by seat 85 declaring the scale). |

## 9. Single-file checks (ONE)

| Rule | Check |
| --- | --- |
| BZV-ONE-001 | Zero imports, complete form: no static `import`, no dynamic `import()`, no `export ... from`, no `require`, no `import.meta` in component files. (Existing validator rule, widened: dynamic import was checked, re-export and import.meta were not.) Showcase modules import only relative same-repo paths that exist. |
| BZV-ONE-002 | Exactly one `customElements.define` per component file, tag `bz-` + basename, class defined in the same file. No component registers another component's tag; no nested `bz-*` element usage inside a component template (composition is replicated patterns, section 15 -- cart-line-item ruling generalised; showcase patterns compose freely). |
| BZV-ONE-003 | Parse and shape: every component parses as an ES module (existing vm check); every showcase JS file parses; `index.html` local references exist (existing check, generalised to all local src/href in showcase HTML/templates). A parse failure names file and parser message, and the file's other checks report NOT-RUN for that file rather than passing vacuously. |
| BZV-ONE-004 | No sidecar files: `components/` contains only `<tag>.js` files -- no CSS, JSON, image, or helper module. One component, one file, copyable alone. |
| BZV-ONE-005 | Storage and ambient authority in components: no `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, `navigator.geolocation`, service-worker APIs (newsletter NL-V2 generalised to all components). Showcase persistence is limited to the global-toggles allowlisted keys; docs search persists no recents. |
| BZV-ONE-006 | Standalone fixture completeness (static half): every component has minimal and rich examples in the API manifest (section 10), so the runtime standalone proof (9.1) can be generated for every file. A component without examples fails here before browser-check ever runs. |
| BZV-ONE-007 | Size tiers (9.2): every component file's deterministic gzip size is at most its manifest-declared tier cap; unassigned tier fails; group caps (pair/trio combined budgets declared in the manifest) hold. |
| BZV-ONE-008 | Registry integrity (existing checks, manifest form): registry/API-manifest entry count equals components directory count; no duplicate tags; every component appears in registry, README, and components index data; proposed components (40) are declared proposed in the manifest and have no component file, no live preview, and no import snippet (showcase index ruling) -- a proposed entry with a file, or a shipped file declared proposed, fails. |

### 9.1 Standalone fixture (runtime half, browser-check)

For each shipped component, CI generates a fixture outside the repo
tree (temp directory): the single component file copied alone, plus
a generated host page mounting the manifest minimal example and the
rich example. Assertions: element defined, shadow root rendered
non-empty, zero console errors, zero page errors, zero network
requests beyond the component file and the host page itself,
rendered emoji scan clean (EMO-010), unknown-icon fallback renders
generic where the component accepts icon keys (ICO-007), and a
thumbnail screenshot at 390x844 with the rich example into the
artifact. Fixture HTML is generated from manifest examples with
proper escaping, never committed per component. This is the proof
behind the copy-a-file quickstart: if it only works inside the
showcase, it does not ship.

### 9.2 Size tiers and deterministic gzip

Tiers from Phase 1/component specs: small, medium, large --
labelled 2.6 KB, 3.5 KB, 4.5 KB in the specs. The validator
enforces exact byte caps declared per component in the API
manifest; the tier labels map to caps of 2600, 3500, and 4500
bytes of gzip output (conflict C5: specs do not define KB; exact
bytes in the manifest end the argument, audit 97 ratifies the
mapping). Gzip is deterministic: zlib level 9, mtime 0, no stored
filename, so sizes are comparable across runs and machines. The
report prints per-file raw bytes, gzip bytes, tier, and headroom,
plus library total gzip, showcase shell and detail-route budgets
where seat 92 declares them, and the largest five files. Raising a
component's tier is a manifest diff -- visible in review, with the
size report showing what the raise bought. Token-alias spend is
part of file size; there is no separate alias exemption, because
the alias block is what standalone correctness costs and the tier
must price it honestly.

## 10. API and event manifest, bidirectional (API / EVT)

The API manifest (seat 88) and event manifest (seat 89) are the
contract the showcase detail pages, components index, docs search,
browser-check interaction derivation, and this validator all read.
Closed schema per component: tag, status (shipped/proposed),
family/group, attributes (name, type, grammar/enum, default,
reflection, sensitivity), properties, slots, CSS custom properties
(host hooks), icon keys accepted, states, events (name, detail
schema with key/type/sensitivity class, bubbles, composed,
cancelable), interaction declarations for browser-check, examples
(minimal, rich, presets), size tier, and data-quality codes where
the component spec defines them. The validator checks code against
manifest and manifest against code; either direction drifting
fails. Literal-only construction (3.2) is what makes both
directions decidable.

| Rule | Check |
| --- | --- |
| BZV-API-001 | Manifest present, pure data, closed schema: unknown fields fail, required fields present, tag grammar `bz-` + kebab, attribute names kebab-case, no duplicate entries, shipped/proposed status consistent with disk (ONE-008). |
| BZV-API-002 | Code-to-manifest attributes: the literal `observedAttributes` array in each component equals the manifest attribute set declared observed; every literal `getAttribute`/`setAttribute`/`hasAttribute`/`removeAttribute` name in code is a declared attribute; a computed attribute name fails closed. |
| BZV-API-003 | Manifest-to-code attributes: every declared observed attribute appears in `observedAttributes` and is handled (read in code or reflected per declaration); every declared property has a getter/setter or field in code; every property in code with a public name (not `_`-prefixed) is declared. Boolean attribute semantics follow the manifest declaration (`open="false"` still open is a fixture defect the manifest grammar must make unrepresentable or explicitly flagged). |
| BZV-API-004 | Slots, parts, and host hooks: every `<slot name="...">` in templates is declared; every declared slot exists in the template; `part` attributes declared; CSS custom properties the component reads from the host are exactly the declared host hooks (TOK-006). |
| BZV-API-005 | Examples and snippets: minimal and rich examples exist for every shipped component (ONE-006); example markup parses as an HTML fragment; every tag is a known shipped component or standard element; every attribute in examples is declared for that tag with a value satisfying its grammar/enum; icon-typed values are manifest keys (ICO-005); demo arithmetic in examples is exact (integer poisha totals recompute; price examples satisfy the price anatomy fields). README snippets and showcase snippets pass the same checks -- documentation is code that readers copy. |
| BZV-API-006 | README completeness per attribute and event: README contains, for every shipped component, its tag, every declared attribute name, and every declared event name -- checked as manifest entries, not tag substring (upgrading the baseline check). A renamed attribute that README still documents under the old name fails both directions. |
| BZV-API-007 | Defaults honesty: component code contains no fabricated default data where the manifest declares a field host-supplied with no default (prices, counts, deadlines, ratings, stock, seller metrics, sender/purpose/frequency for newsletter NL-V9 generalised). The manifest declares forbidden-default fields per component; literal default values for those fields in code, catalogs, or fixtures fail. Demo data is the one place invented values live, labelled fictional, in showcase data files only. |
| BZV-API-008 | Grammar enforcement: attribute values in fixtures/examples/demo data satisfy declared grammars (phone +880 forms with the inversion regression vectors from the phone spec, OTP shapes, enum closures, integer-poisha fields are integers, percent fields in declared range). Invalid fixtures that exist to prove degradation are declared as invalid-fixtures in the manifest with the expected degradation, so the validator distinguishes a deliberate bad fixture from an accidental one. |
| BZV-EVT-001 | Code-to-manifest events: every `dispatchEvent(new CustomEvent('...'))` site has a literal event name declared for that component; dynamic event-name construction (concatenation, variable, template interpolation) fails closed. Event names follow the manifest grammar (seat 89: `bz-` prefix, kebab, verb form declared per event). |
| BZV-EVT-002 | Manifest-to-code events: every declared outbound event is dispatched somewhere in the component; every declared inbound/host event is listened for or documented as host-to-host. An event declared but never fired is a contract lie; an event fired but not declared breaks hosts silently. Both fail. |
| BZV-EVT-003 | Event mechanics: `bubbles: true` and `composed: true` on every component event (shadow-crossing law, uniform across the 41-name audit baseline and its successors); `cancelable: true` only where the manifest declares it, with the declared default-prevented behaviour; options object is a literal so mechanics are decidable. |
| BZV-EVT-004 | Detail schema: detail object literal keys at each dispatch site exactly match the declared detail schema for that event (no missing, no extra); sensitivity class per key declared; Class D keys (OTP codes, phone, email beyond the one declared subscribe event, payment identifiers) are marked never-log, and the showcase event log redaction list is generated from those marks -- validator checks the marks exist, browser-check asserts redaction in the rendered log. Email key present only in the declared newsletter subscribe event (NL-V7 generalised). |
| BZV-EVT-005 | Interaction declarations: every shipped component declares its browser-check interactions (control, action, expected event once with detail schema, focus preservation) or declares itself display-only with reason. Browser-check derives its control exercise from these declarations so a new component cannot ship unexercised; a component with interactive elements in its template (button, input, select, a[href], summary) and no interaction declaration fails here statically. |

## 11. Banned-copy scan (COPY)

Honesty vocabulary is structural, and the scan is its outer wall:
runtime claim rejection (trust spec) stops host data, this scan
stops authored defaults, catalogs, demo data, README, and showcase
copy from modelling the banned claim in the first place.

Scope: components, showcase, index.html, README, demo data,
fixtures, strings catalogs. Design specs under `docs/**` are exempt
from COPY (they must be able to list the banned phrases to ban
them); the banned list itself lives as one data constant, replicated
into components that need runtime rejection and hash-checked as a
pattern (PAT, trust TRB-04), with the validator importing the same
list -- runtime list and validator list cannot drift because drift
is a hash failure.

Normalisation before matching: Unicode case-fold, collapse internal
whitespace, strip punctuation between words, fold hyphen/space
variants, fold the percent sign and the word percent to one form,
fold Bengali digits to Latin for numeric absolutes, strip zero-width
characters for matching (their presence is separately judged by
EMO-004). Trivial respelling does not evade the scan. Bangla
equivalents from the strings catalog are scanned against every
string regardless of locale; locale never selects the list. Bangla
banned strings are catalog data reviewed by a Bangla reader (seat
86), not strings invented in validator code; until that review
lands, the Bangla list entries are declared with review status in
the catalog and the report prints the unreviewed count.

| Rule | Check |
| --- | --- |
| BZV-COPY-001 | Hard-banned phrases (ERROR), union of trust/footer/badges/seller/newsletter/promo/countdown lists: unqualified trust ("secure payments", "secure checkout", "safe payments", "easy returns", "hassle-free" forms, "risk-free", "trusted seller", bare "verified seller", "trusted by millions/thousands", "buyer protection" as bare scope in claim fields); absolutes ("100% safe/genuine/authentic/original" in either digit script, "genuine guaranteed", "authenticity guaranteed", "guaranteed delivery"); superlative quality claims ("best prices", "fair prices", "best seller" as quality, "top seller" without source/date fields the schema does not have); delivery slogans ("fast delivery", "nationwide COD" as slogan, "COD everywhere"); urgency/scarcity ("hurry", "limited time only" without an absolute end in structured data, "almost gone", "selling fast", "only N left" without exact stock fields, "offer ends soon" without a real deadline, evergreen timer copy, fake viewer/demand claims); confirmshaming constructions and decline labels outside the closed set (Not now / No thanks / Skip / Unsubscribe / Turn off); newsletter unqualified claims ("never miss out", "exclusive deals just for you" without scope, subscriber counts without as-of fields, "we will not spam you"); coupon theatre ("scratch card", "spin wheel" as signup mechanics); "unlock" as a signup gate verb; "one-size-fits-all" (sizing honesty). The list is closed in the data constant; additions are design decisions recorded in the owning spec and here. |
| BZV-COPY-002 | Banned constructions (ERROR), pattern-matched after normalisation: numeric absolute (100 + percent adjacent to safe/genuine/authentic/original/secure/trusted); superlative adjacent to seller/shop/price/delivery (best/top/number one/no. 1); scarcity count constructions without structured stock fields; countdown/urgency copy in a component whose manifest declares no real-deadline field; "free" as a price claim without a structured reason field adjacent in the same record (free delivery/returns require the reason field from Phase 1 -- the word in prose like "free of charge" in a policy label is REVIEW, COPY-003). |
| BZV-COPY-003 | Review-flag words (REVIEW): guaranteed, free, best, trusted, secure, safe, fast, exclusive, limited, genuine, authentic, verified, protection, premium, official -- as standalone claims in authored copy. Each occurrence needs an allowlist entry with context and reason (for example a policy label, a legal name, "verified-delivered" as the defined review denominator term, "fast" inside a host shop name in demo data declared as a name). Uncovered occurrences fail; covered ones print every run. Legal/shop/policy names are not scanned as claims where the field is declared a name field in the manifest (footer exemption); guarantor fields are scanned (trust conflict C3 ruling). |
| BZV-COPY-004 | Decline and consent copy: decline labels only from the closed set; no pre-checked consent modelled in fixtures (NL-V5 static half: no `checked` default true on consent checkboxes in code/templates/fixtures); incentive copy adjacent to consent with structured fields, never headline-alone (fixture shape check against manifest incentive schema). |
| BZV-COPY-005 | Strings catalog completeness: every catalog key has English and Bangla entries; no concatenated template fragments building sentences (placeholder templates only); consent templates contain channel, content, frequency, and withdrawal placeholders (NL-V8 generalised). Unreviewed Bangla entries count as untranslated in the report, matching the showcase toggles ruling. |
| BZV-COPY-006 | Demo-data honesty shape: demo values are fictional and labelled, reserved example domains only (EXT-007), fixed disclosed demo-now, integer poisha, five-count rating distributions, exact cart arithmetic recomputed by the validator, no download/star/testimonial numbers anywhere in showcase copy, no coming-soon patterns. A demo number that does not recompute fails here, not in a screenshot review. |

## 12. Layout CSS (LAY)

Spacing rules V1-V9 land here with canonical IDs; V-number aliases
print in the report.

| Rule | Check |
| --- | --- |
| BZV-LAY-001 (V1) | Breakpoint allowlist: every `@container` width threshold is one of 168, 360, 400, 480, 560, 768, 900, 1024, 1200 px; every container query is named (`bz-shell`, `bz-results`, `bz-card`, `bz-panel`); 168 appears only in product-card and skeleton-card; range syntax allowed with the same values; em/rem thresholds banned. No 720/1100/1280 threshold survives anywhere (responsive R1). |
| BZV-LAY-002 (V2) | Viewport queries banned in components: `@media` width/height in component files fails. Allowed component media features: prefers-color-scheme, prefers-reduced-motion, forced-colors, hover, pointer, orientation only where the bottom-nav landscape row requires it. Shell/showcase chrome files (allowlisted paths) may use viewport width queries with allowlist values plus 1440, for chrome only -- page layout inside the shell is container-driven (responsive spec law: viewport decides chrome, container decides layout). |
| BZV-LAY-003 (V3) | Physical property ban, logical only: `margin-left/right`, `padding-left/right`, `left`, `right`, `top`/`bottom` where a logical form exists (inset-block-start/end required, including sticky `top: 0` rewritten -- no sticky exception, conflict C7), `border-left/right` and physical corner longhands, `text-align: left/right`, `float`/`clear: left/right`, `background-position` with left/right keywords, `transform: translateX(...)` with a literal sign. Enumerated exceptions live in validator config, not code comments: `translateX(calc(var(--bz-dir, 1) * ...))` direction-sign form, box-shadow offsets (no logical form), background-position percentages, symmetric `inset: 0`, block-axis keyframe transforms. New exceptions need a design-spec amendment. |
| BZV-LAY-004 (V4/V9) | Spacing literals: padding, margin, gap, inset and longhands, scroll-padding/margin values are token references (`var(--_sp-*)`, `var(--bz-space-*)`, `var(--bz-gutter)`), `0`, or calc/max composed of those plus `env(safe-area-inset-*)`. Other px/rem literals in spacing properties fail, including shorthand positions. Borders at 1px are not spacing; the 2px optical nudge goes through the space token only. |
| BZV-LAY-005 (V5) | Control floors: interactive selectors (button, a[href], input, select, textarea, summary, label wrapping a control) declare min-block-size from control tokens at or above the 44px floor; literal min-block-size/height below 44px on an interactive selector fails; fixed `height` on a text-bearing control fails (min-block-size only, buttons BTN-04); form text font-size below 1rem on input/select/textarea fails; button pattern sizes 44/48/52/56 only. |
| BZV-LAY-006 (V6) | Overflow guards: `grid-template-columns` 1fr text tracks use `minmax(0, 1fr)` or children declare `min-inline-size: 0`; `100vw` width fails (100dvw only for fixed chrome with safe-area padding); `overflow-x: hidden` on html/body fails (masks defects; rails declare their own overflow-x auto). Runtime overflow proof is browser-check at the showcase-responsive section 15 viewports, 320px floor included. |
| BZV-LAY-007 (V7/V8) | Sticky and density discipline: sticky/fixed elements size from declared chrome tokens/values; hardcoded header/bar heights outside header, bottom-nav, and sticky-bar components fail (consumers use the published height tokens); compact-density rules never set control heights below the minimum token, font sizes, or gaps below the declared floor, and compact selectors in checkout/payment/OTP files fail outright. One-sticky-bar co-presence is a browser-check assertion paired with this static rule. |

## 13. Motion (MOT)

Motion rules 1-8 land here. Durations 0/120/180/240/300 ms, four
easing curves, all tokenised.

| Rule | Check |
| --- | --- |
| BZV-MOT-001 | Property allowlist: transitioned/animated properties only `transform` and `opacity`, plus the bounded paint exception (`color`, `background-color`, `border-color` at 150ms or under on small surfaces -- button pattern transitions are the canonical case; the exception requires the duration token at or below the 120 step or the pattern-block provenance, conflict C8). `transition: all` banned outright. Animating width, height, inset, margin, padding, box-shadow, or background-position fails. |
| BZV-MOT-002 | Reduced-motion parity: every component with any transition/animation contains the canonical dual-trigger reset (media query trigger and `:host([motion="reduce"])` trigger with identical declaration sets, pattern-hash-checked under PAT). A no-op reduced block (changes no computed value) fails. End-state parity under reduce is browser-checked. |
| BZV-MOT-003 | Token discipline: no literal durations or literal `cubic-bezier(...)` outside token definitions; durations only from the scale; bezier y-values within [0, 1]; easing keywords banned outside token definitions; `scroll-behavior: smooth` only inside rail/gallery scroll containers, smooth `scrollIntoView` banned in showcase code. |
| BZV-MOT-004 | Infinite allowlist: `animation-iteration-count: infinite` (or shorthand) only on the skeleton sweep and spinner rotation keyframes, each with offscreen-pause wiring present (IntersectionObserver or visibility handling named in the component spec). Any other infinite animation fails. |
| BZV-MOT-005 | Hover discipline: `:hover` rules setting transform require `@media (hover: hover)` gating and a matching reduced-motion reset. |
| BZV-MOT-006 | Banned patterns: keyframes/transitions implementing shake, confetti, flying elements, parallax, marquee, pulse, flashing (opacity keyframes with more than one direction change on a loop), height/width animation. Pattern names and shapes both checked: a keyframe named for a banned pattern fails, and the flashing shape fails under any name. |
| BZV-MOT-007 | Scale/translation guardrails: `scale()` within 0.95..1.2 (badge pop 1.2 and press 0.97 are the extremes; gallery zoom content scale exempt only where marked as content scale in the manifest), small-element enter/exit translate at most 12px (drawer/sheet/bottom-bar full-size translations exempt by pattern class). Badge pop scale is 1.2 per integration ruling, byte-identical across header, nav, and tray via PAT. |
| BZV-MOT-008 | Shadow and layout animation ban restated as its own rule for report clarity: no box-shadow transition/animation (pre-painted layer opacity plus translate instead, radius/shadow spec), no shadow animation under reduced-motion exceptions, selected state is inset ring plus second cue, never elevation change. |

## 14. Static accessibility structure (A11Y)

The static slice only; focus behaviour, live regions, combobox
interaction, and reader evidence belong to browser-check and the
manual matrix. Snapshot passes are never reported as screen-reader
verified.

| Rule | Check |
| --- | --- |
| BZV-A11Y-001 | Focus visibility structure: `outline: none` / `outline: 0` only inside the pattern block focus-visible rule (BTN-05 generalised); every interactive selector family in a file has a `:focus-visible` style; focus ring uses the double-ring tokens (2px inner, 3px outer) or the inset variant in clipped contexts declared in the manifest. |
| BZV-A11Y-002 | Forced-colors presence: every component where colour conveys state contains a `forced-colors` block using only the closed system-colour vocabulary; `forced-color-adjust: none` banned except the closed swatch allowlist (colour swatches, category tiles) declared in the manifest. |
| BZV-A11Y-003 | No positive `tabindex` anywhere in components/showcase/templates; `tabindex="-1"` only for programmatic-focus targets declared in the manifest; roving-tabindex composites declare their one-tab-stop pattern in interaction declarations (EVT-005). |
| BZV-A11Y-004 | Native-first structure: `role="button"` on non-button elements banned; click handlers on div/span banned (BTN-06 generalised); `role="text"` banned; cross-root IDREF attributes (`aria-labelledby`/`aria-describedby` pointing across shadow boundaries) banned outside declared patterns; `aria-owns` banned. Icon-only buttons carry aria-labels matching the name template: at least two words, verb first, not in the bare-word denylist (BTN-07). |
| BZV-A11Y-005 | Icon and image naming: decorative SVG wrappers carry `aria-hidden="true"` and `focusable="false"` (ICO-009 wrapper contract); meaningful images have alt text from data, never a filename; templates with visual glyphs replaced by SVG keep the accessible name in text, not in the glyph. Heading-level order in showcase templates is monotonic per route template. |

## 15. Replicated-pattern hash registry (PAT)

Single-file law means shared UI patterns are copied, not imported.
Copying without a drift check is how 32 components become 32
dialects. Every replicated pattern is registered once, delimited
in code by marker comments, and hash-checked in every file that
uses it.

Registry entry shape (data in `tools/pattern-registry.mjs`):
`{ id, canonicalSpec, markerStart, markerEnd, sha256, trigger,
omissions }` where `trigger` is the feature detection that makes
the block mandatory in a file (a class name, element, or helper
name), and `omissions` is the per-file allowlist of rule selectors
that file may omit (unused variants). Normalisation for pattern
hashing: line endings to LF, trailing whitespace stripped, exactly
one trailing newline; nothing else -- the block is byte-identical
by design, private names use the shared `--_` prefix vocabulary so
no per-file renaming is needed or permitted. Where omissions are
allowlisted for a file, the validator reconstructs the expected
block (canonical minus omitted rules, parsed at rule granularity)
and hashes that; editing a rule is never an omission.

Registered patterns at redesign gate (canonical source in
parentheses; appliers register the block when the first consuming
component lands, and PAT-002 fails any use before registration):

| Pattern id | Canonical source | Trigger (examples) |
| --- | --- | --- |
| `pattern-buttons` | buttons.md section 11 | `bz-btn` class in template |
| `pattern-inputs` | inputs.md field blocks | field anatomy classes |
| `pattern-badges-chips` | badges-chips.md replicated CSS | badge/chip classes |
| `pattern-stepper` | quantity-stepper spec | stepper control markup |
| `pattern-price` | price-tag spec + typography taka span anatomy | price amount markup |
| `pattern-overlay` | cart-drawer / checkout sheet-dialog machinery | dialog/sheet element or overlay classes |
| `pattern-focus-ring` | focus-forced-colors spec | interactive elements (all components) |
| `pattern-reduced-motion` | motion.md canonical reset block | any transition/animation (MOT-002) |
| `pattern-icon-helper` | icon-geometry helper + generic fallback | `ICONS` object present |
| `pattern-skeleton` | skeleton-loading box-for-box blocks | skeleton classes |
| `pattern-banned-copy` | trust spec banned list constant | runtime claim rejection present |
| `pattern-pop` | badge pop keyframes (scale 1.2 ruling) | badge pop class |

| Rule | Check |
| --- | --- |
| BZV-PAT-001 | Registry integrity: every entry has canonical spec reference, markers, hash recomputing from the canonical block text stored in the registry data, and at least one consuming file (a pattern with no consumers is retired or fails as dead registry weight, REVIEW). |
| BZV-PAT-002 | Mandatory presence: a file matching a pattern trigger contains the delimited block; using the pattern's classes/markup without the block fails. Using a pattern before it is registered fails (no unregistered replication). |
| BZV-PAT-003 | Hash fidelity: each delimited block hashes to the registry value (or the omission-reconstructed value for that file). Drift fails naming pattern, file, expected and actual hash prefixes, and the first differing line number -- appliers fix by re-copying the canonical block, never by editing the copy to match. |
| BZV-PAT-004 | No dead blocks: a delimited block in a file whose templates never use the pattern fails (size waste); omission allowlist entries for files that no longer omit, or omit rules they use, fail as stale (META-002 discipline). |
| BZV-PAT-005 | Marker discipline: markers appear exactly once per pattern per file, in order, inside the component style/template region the registry declares; nested or overlapping pattern blocks fail; marker comments contain no suppression language (META-003). |
| BZV-PAT-006 | Canonical change protocol: a registry hash change in a commit must touch every consuming file's block in the same commit (checked against the pushed diff where available in CI; where the diff is unavailable, the hash checks alone still guarantee consistency at the head commit, and the report says diff-check NOT-RUN rather than claiming the protocol was verified). |

## 16. META rules, CI wiring, and the consolidated report

| Rule | Check |
| --- | --- |
| BZV-META-001 | Report self-scan: the generated report text passes the EMO scanner and is pure ASCII before printing; failure is exit 2. Tool output strings in `tools/**` are ASCII-only (baseline U+2713/U+2717 strings removed). |
| BZV-META-002 | Allowlist and registry staleness: every allowlist entry matches something current; every omission/reserved/exemption entry is live (sections 4.4, 8, 15). Stale entries are ERROR. |
| BZV-META-003 | No inline suppression comments in any tracked file; their presence fails naming the file. Exemptions live in reviewed data only. |
| BZV-META-004 | No silent skips: any rule not implemented, any family whose manifest is missing, any check whose inputs are unavailable (commit range, diff) reports NOT-RUN with rule ID and reason, and NOT-RUN fails the gate (exit 1). The implemented-rule count and total-rule count print every run. |
| BZV-META-005 | Validator import discipline: only `node:` builtins (excluding network modules), shared text-scan, data modules, and manifest data. No Playwright, no packages, no network. |
| BZV-META-006 | Manifest purity: manifest and registry data modules contain exported literals only -- no imports, no function declarations, no calls, no computed values. Data that computes cannot be reviewed as data. |

### 16.1 How Phase 3 appliers run it (CI only)

Appliers do not run the validator locally. Workspace law: no local
builds, linters, tests, or servers; GitHub Actions is the only
judge. The applier loop is: write the slice, push the branch once
(push whole, not drip), read the consolidated CI report, fix in one
round, push again. The validator is designed for that loop: all
families run in one invocation, all violations collect (no
fail-fast per family), and the report is complete enough to fix
from without a second exploratory push. The only abort is
self-test failure (exit 2), because a broken scanner's other
verdicts are worthless.

Workflow shape (Phase 3 slice implements; this spec defines the
contract): CI job `validate` runs
`node --experimental-vm-modules tools/validate.mjs` on Node 22 with
history fetched for the commit-message scan; job `browser-check`
needs `validate`, installs Playwright from the lockfile (`npm ci`),
runs the matrix and standalone fixtures, uploads screenshots and
the validator JSON report as artifacts always (pass or fail, so a
red run still shows what broke); Pages build needs both jobs green,
uploads only the showcase payload with a build-marker meta carrying
the commit SHA; `verify-live` fetches the live Pages URL with
propagation retry, asserts 200 and marker equals deployed SHA,
hash-compares served files against the repo at that SHA, asserts no
external subresource, and runs the live smoke subset. Deploy green
without verify-live green is reported deployed-unverified.
Workflow hardening (permissions, timeouts, concurrency, action
pinning, lockfile) is the browser-check/workflow seat's slice; the
validator's contract with it is the command, exit codes, and report
format defined here.

### 16.2 Consolidated failure report format

ASCII only, no colour codes, deterministic order, grouped by
family. Violations capped at 200 printed lines with the true total
stated (a 4000-line log helps nobody fix anything; the JSON report
carries the full list). Example shape:

```text
BazaarUI validator -- commit <sha> -- node 22.x unicode 15.1 icu 74.2
self-test vectors: 34/34 pass
rules: 101 implemented, 0 not-run; allowlist entries: 17 (0 stale)

FAIL EMO (2)
FAIL BZV-EMO-001 components/product-card.js:142:18 codepoints=U+2605 layer=raw context=button-sole-content -- pictograph in product source; use a manifest icon key
FAIL BZV-EMO-011 index.html:8:42 codepoints=U+1F6CD U+FE0F layer=raw>percent context=data-uri -- decoded pictograph; remove the data URI

FAIL TOK (1)
FAIL BZV-TOK-002 components/cart-drawer.js:88:14 literal=#7C1D2E outside alias block -- use the semantic token

PASS EXT ICO ONE API EVT COPY LAY MOT A11Y PAT META

summary
  files scanned: 214 (product 32, showcase 9, docs 96, tools 7, data 70)
  emoji: strings scanned 18342, hits 2, vectors 34/34
  external: violations 0, allowlisted navigation URLs 5
  icons: manifest 132, embedded copies 486, drift 0, flip sets 32
  tokens: semantic 49/52, contrast pairs 118, min text 4.73, min non-text 3.04, exemptions 2
  api: attributes 126, events 41, mismatches 0; examples 64
  sizes: largest gzip 4412/4500, library total gzip 96400
  copy: hard hits 0, review covered 3, review uncovered 0
  patterns: 12 registered, blocks checked 210, drift 0
  browser handoff: NOT-RUN in this job (browser-check job reports requests, rendered scan, overflow)
  result: FAIL (3 errors, 0 review uncovered, 0 warn) exit 1
```

Every violation line: severity word, canonical rule ID with alias
where one exists, path:line:column, the measured facts (codepoints,
hash prefixes, literal values that are safe to print, expected
versus actual), and a one-line fix hint. The summary always prints
the Phase 1 final-report numbers that static checks own: files and
strings scanned, emoji hits and vectors with Unicode/ICU versions,
external violations, icon manifest/embedded/drift counts, token
spend against cap, contrast rows and minima, API/event counts and
mismatches, sizes against tiers, copy hits and allowlist counts,
pattern blocks checked. Browser-owned numbers (requests, rendered
hits, overflow, links, screenshots, live marker) print in the
browser-check report and are referenced as handoff fields, never
fabricated by the validator.

JSON report: `tools/validate.mjs --json artifacts/validator-report.json`
writes the same data machine-readably (schema version field, commit
SHA from CI environment, per-rule results, full violation list,
summary counts) for artifact upload and for the coordinator's
consolidated gate report. The JSON file is a CI artifact, never
committed (EXT-010).


## 17. Acceptance checks (measurable)

All checks run in CI. "Validator works" is not a check; each item
below is an assertion with a number, a rule ID, or an exit code.

- VAL-A01 Clean-tree gate: on the redesigned tree, validator exits
  0, rules implemented equals rules defined (101 at this spec,
  growing only by spec amendment), NOT-RUN count 0, self-test
  vectors all pass, report is pure ASCII (META-001 self-scan
  evidence in the log header).
- VAL-A02 Seeded-violation suite (17.1): every seed produces exit 1
  and the named rule ID in the report; every negative seed produces
  exit 0. The suite runs in CI on every push, against a temp copy,
  so a validator regression that stops catching a class fails the
  build even when the product tree is clean.
- VAL-A03 Determinism: two validator runs on the same commit
  produce byte-identical reports except the elapsed-time line, and
  byte-identical JSON except timestamps.
- VAL-A04 Runtime: full static suite under 60 seconds on the CI
  runner; elapsed printed.
- VAL-A05 Offline proof: validator import list satisfies META-005
  (checked by the validator scanning its own imports); no network
  module present.
- VAL-A06 Counts reconcile: files scanned equals tracked file
  count; icon embedded copies counted equals the sum of ICONS
  subset sizes; token spend printed equals manifest semantic count;
  API attribute/event counts equal manifest totals; pattern blocks
  checked equals the sum over files of matched triggers.
- VAL-A07 Report completeness: a run with seeded violations in
  three families prints all three families in one report (no
  fail-fast), capped at 200 violation lines with true total, JSON
  carrying the full list.
- VAL-A08 Exit-code discipline: clean tree 0, seeded tree 1,
  deliberately broken self-test vector (harness flips one expected
  verdict in the temp copy) 2 with no product verdict claimed.
- VAL-A09 Handoff honesty: validator-only run prints browser
  handoff fields as NOT-RUN; consolidated gate report shows
  browser-check request counts, external count 0, rendered-scan
  hits 0, overflow results at gate viewports 390x844 and 1440x900
  (plus the responsive section 15 artifact set), standalone fixture
  count equals shipped component count, and verify-live marker
  match -- or states which of those did not run.
- VAL-A10 Allowlist hygiene: stale-entry seed fails META-002;
  inline-suppression seed fails META-003; allowlist count printed
  matches the data file.
- VAL-A11 Size evidence: per-file gzip sizes printed with tier and
  headroom; deterministic gzip verified by recomputing one file in
  the harness and matching the report byte count.
- VAL-A12 Contrast evidence: pair count, minima per theme and kind
  printed; a seeded token value change that drops a text pair
  below 4.5 fails TOK-007 naming the pair and computed ratio.

### 17.1 Seeded-violation fixtures (described, never committed as glyphs)

The harness copies the repo to a temp directory outside the tree,
applies one mutation per run, runs the validator, and asserts exit
code and rule ID. Mutations are constructed by the harness code
from codepoint numbers and escape spellings -- the harness source
contains digits and backslash spellings, never the glyphs -- and
the mutated copies are deleted after assertion. No seeded fixture
is committed, so the repo scan scope never contains a deliberate
violation that a future applier might mistake for content.

| Seed | Mutation (described numerically) | Expected |
| --- | --- | --- |
| S01 | Append a template string containing U+1F600 to a component | exit 1, BZV-EMO-001 |
| S02 | Replace a button label with sole U+2605 | exit 1, BZV-EMO-005/006 |
| S03 | Add a data-URI favicon link with percent-encoded U+1F6CD U+FE0F payload to index.html | exit 1, BZV-EMO-011 and BZV-EXT-004 |
| S04 | Add an HTML entity spelling (decimal) of U+2713 to a template | exit 1, BZV-EMO-011 |
| S05 | Add a JS surrogate-pair escape spelling of U+1F600 to a string | exit 1, BZV-EMO-011 |
| S06 | Add `String.fromCodePoint` with a variable argument to a component | exit 1, BZV-EMO-011 |
| S07 | Add a CSS content value with a CSS-escape spelling of U+2713 | exit 1, BZV-EMO-007 |
| S08 | Middle dot U+00B7 as sole badge content; taka sign U+09F3 as sole button content (two runs) | exit 1, allowlist context failure |
| S09 | Negative: taka sign adjacent to amount, middle dot separator, Bangla conjunct string, degree after number (one run) | exit 0 |
| S10 | Add an external stylesheet link and an `@font-face` rule to showcase | exit 1, BZV-EXT-001/002 |
| S11 | Add a `fetch` call and a dynamic `import()` to a component | exit 1, BZV-EXT-003, BZV-ONE-001 |
| S12 | Add a non-allowlisted absolute URL in a component comment | exit 1, BZV-EXT-007 |
| S13 | Change one coordinate digit in an embedded icon body | exit 1, BZV-ICO-003 with hash prefixes |
| S14 | Reference icon key `x` in a fixture; reference undelivered key `settings` (two runs) | exit 1, BZV-ICO-004/005 |
| S15 | Remove `generic` from an icon-accepting component; flip one entry in a flip set (two runs) | exit 1, BZV-ICO-007/008 |
| S16 | Paste a one-off inline SVG body not in the manifest into a template | exit 1, BZV-ICO-010 |
| S17 | Add a raw hex literal outside the alias block; add a `var(--bz-p-*)` reference (two runs) | exit 1, BZV-TOK-002/003 |
| S18 | Change one alias fallback value; leave one alias unused (two runs) | exit 1, BZV-TOK-004/006 |
| S19 | Darken a text token in the manifest copy until a pair drops below 4.5 | exit 1, BZV-TOK-007 with computed ratio |
| S20 | Add a 53rd semantic token to the manifest copy | exit 1, BZV-TOK-008 |
| S21 | Add a static import to a component; add a sidecar CSS file under components/ (two runs) | exit 1, BZV-ONE-001/004 |
| S22 | Pad a component past its gzip tier cap with a comment block | exit 1, BZV-ONE-007 with sizes |
| S23 | Rename an observed attribute in code only; rename in manifest only (two runs) | exit 1, BZV-API-002/003 |
| S24 | Dispatch an undeclared event; construct an event name by concatenation (two runs) | exit 1, BZV-EVT-001 |
| S25 | Drop `composed: true` from a dispatch; add an extra detail key (two runs) | exit 1, BZV-EVT-003/004 |
| S26 | Add banned phrase "secure payments" to demo data; add respelled variant with punctuation between words (two runs) | exit 1, BZV-COPY-001 |
| S27 | Add review word "guaranteed" to showcase copy without allowlist entry; then with a reviewed entry (two runs) | exit 1 BZV-COPY-003, then exit 0 with covered item printed |
| S28 | Add `margin-left` to a component; add a 720px container threshold; add a viewport width query to a component (three runs) | exit 1, BZV-LAY-003/001/002 |
| S29 | Add `transition: all`; add an infinite pulse keyframe; remove one reduced-motion trigger (three runs) | exit 1, BZV-MOT-001/004/002 |
| S30 | Edit one rule inside a copied button pattern block; use `bz-btn` in a file without the block (two runs) | exit 1, BZV-PAT-003/002 |
| S31 | Add an inline suppression comment; leave a stale allowlist entry (two runs) | exit 1, BZV-META-003/002 |
| S32 | Add `outline: none` outside the pattern block; add positive tabindex (two runs) | exit 1, BZV-A11Y-001/003 |
| S33 | Commit-message seed: harness creates a temp repo commit whose subject contains U+1F600 and runs the range scan | exit 1, BZV-EMO-001 (commit scope) |
| S34 | Negative: full clean tree plus allowlisted repo/Pages navigation links and example-domain demo hrefs | exit 0 |

The seed list is a floor. Each Phase 3 slice that implements a rule
family adds its seeds in the same push; a rule without a seed is
reported in the slice summary as unproven, matching the program
law that written is not working.

## 18. Conflicts, sides taken, and audit 97 ratifications

Each conflict names the side this spec takes. Audit seat 97 either
ratifies the side or overturns it with a recorded ruling; appliers
build to the side taken until then, because a validator spec that
leaves its own rules ambiguous cannot be implemented twice the
same way.

- C1 Rule ID namespaces. Component specs minted local IDs (V1-V9,
  BTN-01..16, NL-V1..NL-V9, TRB-04, FSC-30, PB-28, and more).
  Side taken: canonical BZV IDs with local IDs retained as printed
  aliases; component-specific rules stay owned by their specs and
  are implemented manifest-driven where possible. Audit 97 to
  ratify the alias table completeness across all 84 specs.
- C2 Data URIs in showcase. Phase 1: zero in components,
  recommended zero in showcase. Side taken: hard zero in showcase
  and index.html too (EXT-004); the favicon is a local file and
  demo art is inline SVG, so no legitimate data-URI use remains.
  Audit 97 to ratify.
- C3 URL allowlist strictness. Phase 1 exact-string allowlist for
  navigation links versus demo data needing modelled host hrefs.
  Side taken: exact strings for repo/Pages/namespace; reserved
  example domains permitted for demo/fixture navigation hrefs only,
  never subresources, never component defaults. Audit 97 to
  ratify.
- C4 Token cap arithmetic. Seat 1: 41 colour tokens leaving 8 of
  52. Seat 2: reserves 11 for non-colour semantics. Side taken:
  validator enforces the manifest-declared cap under a hard ceiling
  of 52 and prints the spend; seat 85 settles the final count.
  Audit 97 to ratify the settled count and the reserved-token list.
- C5 Size tier byte definition. Specs label tiers 2.6/3.5/4.5 KB
  without defining KB; newsletter spec budgets 4 KB per file and
  7.5 KB per pair, notification trio 11 KB combined -- figures that
  do not map cleanly onto the three tiers. Side taken: exact byte
  caps per component in the API manifest are the gate (tier labels
  map to 2600/3500/4500 gzip bytes); group caps are additional
  manifest declarations, and a component whose spec budget exceeds
  its tier cap needs a manifest tier assignment that says so in
  review, not a silent overage. Audit 97 (with seat 92, size
  tiers) to ratify byte caps and the newsletter/notification
  assignments.
- C6 Icon registry state. Provisional 132-entry registry predates
  integration rulings: 21 cat- keys (not 16), `x` removed,
  `share-forward` removed (R4), cart flip (R1), settings and
  more-vertical undelivered, several component-referenced keys
  undelivered (ruler, rotate-ccw, social-*, briefcase, coupon/info
  aliases), 10 product-art recipe scenes without exact bodies.
  Side taken: validator enforces the manifest as corrected by seat
  85 under the integration rulings; ICO-005 fails references to
  undelivered keys until delivered or ratified absent; product-art
  bodies are authored and hashed by their applier before the gate.
  Audit 97 to assign or ratify absence of settings/more-vertical
  and confirm the corrected registry count.
- C7 Physical `top`/`bottom`. Spacing V3 bans physical properties
  where a logical form exists and explicitly rewrites sticky
  `top: 0`; some component specs still write physical inset
  values. Side taken: logical only, no sticky exception
  (LAY-003); exceptions are the enumerated config list only.
  Audit 97 to ratify the exception list.
- C8 Motion paint exception. Phase 1 motion law is transform/
  opacity; motion spec adds color/background-color/border-color at
  150ms or under on small surfaces, and the button pattern uses
  150ms paint transitions. Side taken: exception stands, bounded
  by duration token and pattern provenance (MOT-001); "small
  surface" is not left to applier judgement. Audit 97 to ratify
  the bound.
- C9 Allowlisted typography versus zero-glyph absolutism. Copyright
  sign carries the Emoji property; degree, ellipsis, middle dot,
  dashes, and the taka sign are glyphs a naive scanner would flag.
  Side taken: Phase 1 closed allowlist with context predicates
  stands (5.4); absolutism applies to pictographs and icon-duty
  glyphs, not to currency and punctuation in context. Audit 97 to
  ratify the exact list, including the deliberate omissions
  (bullet, non-breaking hyphen, section sign in product copy).
- C10 Docs scope. Design specs must list banned phrases and
  discuss glyphs; README is copy-paste surface. Side taken: COPY
  and typography-context rules exempt `docs/**`, emoji hard rules
  do not; README is scanned as product. Audit 97 to ratify.
- C11 Severity philosophy. Several specs say "validator warning"
  for drift-class items. Side taken: no permanent warning tier;
  REVIEW fails without a reviewed allowlist entry, WARN expires
  into ERROR (4.2). Audit 97 to ratify, especially for unused
  manifest tokens and reserved entries.
- C12 Manifest locations and schemas. Token, API, and event
  manifest paths/schemas are seats 85/88/89 deliverables that land
  beside this spec. Side taken: proposed paths in 3.1, checks
  written against schema content not path; missing manifest fails
  closed. Audit 97 to confirm final paths and that schema fields
  cover every check input named here (tiers, interactions,
  sensitivity classes, forbidden defaults, invalid fixtures,
  context-restricted tokens, contrast pairs with exemptions).
- C13 Commit-message scan cost. Scanning the pushed range needs
  full-history checkout in CI. Side taken: fetch-depth change is
  part of the validator slice; unavailable range is NOT-RUN and
  fails the gate rather than passing unexamined. Audit 97 to
  ratify the workflow cost.
- C14 Arabic-Indic digit vectors. Phase 1 allowlists Arabic-Indic
  digits in tool test vectors only. Side taken: vectors are
  constructed numerically and never committed as literal glyphs
  anywhere, including tools (5.4, 5.7); a literal occurrence in a
  tracked file fails. Audit 97 to ratify.
- C15 Host content boundary. Rendered scan cannot distinguish
  library-authored text from host-supplied text at runtime. Side
  taken: demo data and fixtures are authored and scanned; real
  host content is out of scope; icon-typed fields are key-only by
  manifest so host values cannot inject glyphs through icon slots.
  Audit 97 to ratify the boundary statement for host-facing docs.
- C16 Baseline tool output glyphs. Current tools print U+2713 and
  U+2717 status marks. Side taken: replaced with ASCII PASS/FAIL
  in the validator slice; tools are inside their own scan scope
  from the first run, so the slice cannot land green while still
  printing them. No ratification needed; recorded so the change is
  not mistaken for scope creep.
- C17 Validator versus browser-check ownership. Standalone
  fixtures, rendered scan, same-origin proof, and screenshot
  matrix need a browser; everything else here is static. Side
  taken: validator owns static families and manifest completeness
  for runtime checks; browser-check (seat 91) owns runtime
  assertions and reports handoff fields; neither claims the
  other's evidence. Audit 97 to ratify the boundary and the
  handoff field list.

## 19. What Phase 3 owes, in dependency order

1. Shared text-scan module with self-test vectors; tools output
   ASCII; EMO family green on the tree as redesigned components
   land (the baseline tree will fail EMO/EXT until the glyph and
   favicon removal slices land -- that red is the scanner working,
   reported with counts, not suppressed).
2. Manifest data modules (icon corrected per C6, token per C4,
   API/event per C12) with purity and schema checks.
3. EXT, ICO, TOK, ONE, API, EVT, COPY, LAY, MOT, A11Y, PAT, META
   families with their seeds (17.1) in the same pushes.
4. Browser-check handoff fields, standalone fixtures, matrix cells
   at the responsive viewports, Pages verify-live.
5. Consolidated gate report on the exact release commit: validator
   summary, browser summary, live marker, screenshot artifact,
   honest limits, owner design verdict pending or given. Green CI
   is necessary; the owner's eyes on the live site are the final
   gate, and no validator output in this spec claims otherwise.
