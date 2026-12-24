# BazaarUI - Documentation and README design specification

Seat 94 of 100, Phase 2 design. Slice: the repository README, the
docs/ folder structure, and the generation, link-checking, emoji-scan,
and tone rules that keep both honest. This spec designs documents and
the checks on documents. It contains no product code and changes no
product code.

Binding inputs read for this slice: the current README.md (factual
baseline and defect inventory, section 1.3); research-integration.md
(claim gating, honest demo data, Bangla and RTL readiness, banned
copy, validator directives); design-integration.md batches 1-7 and
coordinator rulings R1-R5; showcase-home.md (claims gating, sections
0, 3.3, 4, 5); system-api-manifest.md (manifest schema, nine groups,
status model, canonical example, migration table placement);
system-token-icon-reconciliation.md (49 of 52 semantic slots, 41
colour tokens); icon-geometry-logo.md section 10 (logo mark, wordmark
lockup, favicon derivation); system-bangla-strings-glossary.md
section 0 (speaker-review law); system-numerals-locale.md sections
1-2 (claimed and not-claimed locale surface);
component-trust-badge-assurance.md section 3 (banned vocabulary);
system-validator.md (emoji scan scope, COPY scope conflict C10,
banned-copy families). Where this spec and a sibling disagree, the
conflict is recorded in section 12 with the side taken; audit seat 97
ratifies.

Standing law restated because it constrains every ruling below: zero
emoji anywhere, including README examples; everything custom-built,
including icons and the logo; no external badges, images, fonts, or
CDNs; single-file zero-dependency Web Components; taka by default;
every factual claim generated, CI-proven, or cut.

This file is written in plain ASCII. That is deliberate: a spec about
the emoji scan must pass its own scan without relying on any
allowlist entry.

---

## 0. Non-negotiable law for this slice

1. **Claim-gated copy.** Every factual claim in the README and in
   docs/ is one of: (a) generated from a named machine-readable
   source, (b) gated on a named CI check that runs on the same
   commit, or (c) removed. There is no fourth category. Section 2 is
   the claim register; a claim not in the register does not ship.
2. **No social proof.** No download counts, star counts, fork counts,
   contributor counts, testimonials, user logos, "trusted by" lines,
   or usage claims, in text, image, or badge form. None exist in
   evidence, so none are designed.
3. **No external badges or images.** The current CI and Pages badge
   images are removed, not restyled. A badge is an external image
   whose content the repository does not control and whose green
   state a static README cannot truthfully assert for the commit a
   reader is viewing. Status is a plain text link to the workflow
   runs page (section 4.11). The only images in the README are
   same-repository custom SVG files generated from the icon
   geometry spec (section 4.1).
4. **Counts are generated or absent.** Component counts, group
   counts, token counts, icon counts, coverage counts, byte sizes,
   and version numbers are never typed by hand. If generation is
   unavailable at apply time, the count is omitted, never typed as
   a placeholder.
5. **Zero emoji, no glyph substitutes.** No emoji, no icon font, no
   unicode symbol standing in for an icon in README or docs prose,
   tables, or code examples. Icon-typed attribute values take
   manifest icon keys only. The scan scope is section 10.3.
6. **Copy-a-file is the install story.** No package-manager command,
   no CDN link, no registry URL, no version pin that implies a
   registry. The quickstart shows: copy one file, load it with a
   module script tag, use the tag. This matches showcase-home
   section 0 rule 4; the README and the home page must never teach
   two different installs.
7. **Draft status is stated, not implied.** Bangla strings are draft
   and speaker-review-required until the strings manifest records
   review. RTL is a test mode, not a locale. Accessibility is
   described as practices and known limits, never as a conformance
   level. Browser support is stated as CI evidence, not as a
   promise about untested engines.
8. **No dead links, no promised surfaces.** Every link resolves to a
   same-repository file, a live showcase route, or an allowlisted
   external URL (section 10.2). Planned work appears only as
   manifest status "proposed" with no file, no snippet, and no
   date. There is no roadmap section and no "coming soon" copy.
9. **Generated sections are never hand-edited.** A hand edit inside
   a generated marker block is a CI failure by regenerate-and-diff
   (section 10.1), not a review comment.
10. **Plain tone.** Exact nouns, exact numbers or no numbers, no
    marketing superlatives. Section 11 is the banned-vocabulary
    contract for documentation copy.

---

## 1. Scope, surfaces, and baseline defects

### 1.1 Surfaces this spec owns

- `README.md` at the repository root: structure, copy gates,
  generated blocks, logo presentation.
- `docs/` folder structure: what lives where, what is authored,
  what is generated, what is program record rather than product
  documentation.
- `CONTRIBUTING.md` and `CHANGELOG.md` at the root: placement and
  content contract (their full text is authored in Phase 3 against
  this contract).
- `assets/` logo SVG files referenced by the README: generation
  source and naming (the artwork itself is owned by
  icon-geometry-logo.md section 10).
- The documentation checks: regenerate-and-diff, link checking,
  emoji scan scope, banned-copy scan scope, heading and alt-text
  rules. The validator seat owns the scanner implementation; this
  spec owns what the documentation surfaces require of it.

### 1.2 Surfaces this spec does not own

- Showcase page copy (showcase seats), component API content
  (manifest seat), token values (colour seats and seat 85), icon
  path data (icon seats), Bangla string content (strings seat),
  migration table row content (generated from `legacyNames`),
  release process mechanics (no release process is in evidence;
  section 4.13 states only what the README may claim about
  versions).

### 1.3 Baseline defects in the current README (all must close)

Recorded so Phase 3 can verify closure one by one. Line references
are to the README as read for this spec.

- D1. Two external badge images (CI, Pages) at the top. Removed per
  law 3.
- D2. Tagline and "Why single-file" claims name React, Vue, Laravel,
  and Rails with no CI fixture per framework. Cut to the generic
  sentence per showcase-home conflicts item C5 (section 4.2).
- D3. Quickstart example shows `old-price` and `badge="-38%"`: an
  unlabelled reference price with a percent, which the price
  grammar forbids. Replaced by the manifest canonical example with
  a labelled reference kind or no reference price (section 4.4).
- D4. Quickstart example shows `rating="4.6" reviews="2314"` and a
  named seller with no fictional-data disclosure. The generated
  example carries the disclosure line (section 4.4).
- D5. Second example passes emoji as category icon values. Banned
  pattern; icon values are manifest keys (section 4.4). The second
  example itself is cut: one canonical example only, matching
  showcase-home section 5.1.
- D6. `currency` attribute documented as the way to change currency.
  The numerals spec claims one currency and no currency attribute.
  The README must not document an attribute the redesign removes
  (section 4.7, conflict C14).
- D7. Component tables are hand-typed in five groups, with counts
  typed in prose ("32 components in five groups"). Replaced by
  generated tables in the nine manifest groups (section 4.5).
- D8. Theming table lists the pre-redesign 16 tokens with hand-typed
  defaults. Replaced by a generated summary over the reconciled
  inventory (section 4.6).
- D9. Accessibility section states practices as unqualified facts
  with no gate and no known limits. Replaced by gated practices
  plus generated known limits, no conformance claim (section 4.9).
- D10. Browser support claims current Chrome, Edge, Firefox, and
  Safari. CI exercises Chromium only (Playwright, pinned in
  package.json). Replaced by the evidence table (section 4.10).
- D11. Roadmap section promises wrapper packages, international-
  isation, and more components with no status or date discipline.
  Cut; the proposed table carries planned work honestly
  (section 4.5).
- D12. Verification section describes CI in hand-typed prose that
  can drift from the workflow files. Kept, but every job name and
  assertion class is gated on the workflow and tool files
  (section 4.11).
- D13. No Bangla, numerals, or RTL status anywhere. Added as a
  required section with draft status stated (section 4.8).
- D14. No logo. Added per section 4.1, custom SVG only.

---

## 2. The claim gate

### 2.1 The three gates

- **Generated.** The text or number is emitted by the documentation
  generator from a named source file (section 10.1). The source is
  the truth; the README is a projection. Examples: component rows,
  counts, token family summary, coverage counts, logo SVG path
  data.
- **CI-proven.** The sentence asserts a property that a named CI
  check verifies on every push and pull request. The check is named
  in the register; if the check is removed, the sentence is removed
  in the same change. Examples: zero imports per component file,
  one registered tag per file, duplicate-registration guard.
- **Cut.** Everything else. A claim that is true today but has no
  generator and no check is cut, because it will be false silently
  later. Softening ("aims to", "designed to") does not rescue a
  cut claim; it converts a false fact into an unverifiable intent,
  which is also cut from the README. Intent belongs in the redesign
  program record, labelled as such.

### 2.2 Claim register

Each row: the claim as the README may state it, its gate, and the
source or check. Phase 3 appliers copy sentences from this register
or file a register amendment; they do not compose new factual
sentences in the README.

| ID | Claim | Gate | Source or check |
|---|---|---|---|
| DOC-C01 | Component count, shipped and proposed, total and per group | Generated | API manifest entries, status field |
| DOC-C02 | Each shipped component is one self-contained file with no dependencies and no build step | CI-proven | Validator zero-import and one-tag-per-file checks |
| DOC-C03 | Loading the same component file twice is harmless | CI-proven | Duplicate-registration guard check; if the guard is not enforced, the sentence is cut |
| DOC-C04 | Works in a plain HTML page and inside any framework that renders HTML | CI-proven | Standard custom-elements behaviour plus the standalone single-file fixture; no framework is named without a passing fixture for that framework |
| DOC-C05 | Prices are in taka by default; money is integer poisha | Generated | Price grammar in the manifest attribute types; example values from the canonical example |
| DOC-C06 | Discount percent derives only from a labelled lowest-price-in-prior-30-days reference | CI-proven | Price component claim-gating checks; example arithmetic validator-checked |
| DOC-C07 | Themed through CSS custom properties, including dark mode | Generated | Token manifest family summary; dark values exist per token |
| DOC-C08 | Token count and family list | Generated | Token manifest; slot count per seat 85 counting rule |
| DOC-C09 | Bangla coverage: reviewed keys of total keys | Generated | Strings manifest review status; unreviewed counts as untranslated |
| DOC-C10 | Numeral defaults per surface class | Generated | Numerals spec table transcribed into the strings/numerals manifest data the generator reads; if no such data exists, the sentence is authored once here and change-controlled by spec amendment |
| DOC-C11 | Accessibility practices listed in section 4.9 | CI-proven | Validator A11Y family and browser-check assertions named per practice |
| DOC-C12 | Known accessibility and behaviour limits | Generated | Manifest knownLimits entries, aggregated |
| DOC-C13 | Browsers and viewports exercised in CI | Generated | CI workflow matrix and browser-check configuration |
| DOC-C14 | CI job names and what each job asserts | CI-proven | Workflow files; job names generated from them where the generator can read them, else authored and reviewed against the workflow in the same diff |
| DOC-C15 | Showcase URL | Authored, link-checked | One allowlisted external URL; liveness is a scheduled check, not a README claim (section 10.2) |
| DOC-C16 | Licence name and copyright holder | Generated | LICENSE file first lines; the generator fails if they change shape |
| DOC-C17 | Version number | Generated or absent | Release tag or package version, only if a release process exists; today package.json is private at 0.1.0, so the README shows no version (conflict C11) |
| DOC-C18 | Icon count, if stated | Generated | Icon manifest entries; the README states it only in the foundations pointer, or not at all |
| DOC-C19 | Nothing phones home; no network calls from components | CI-proven or cut | Validator network-API ban; if not enforced at apply time, cut, per showcase-home conflicts item C6 |
| DOC-C20 | Repository layout tree | Generated | Directory listing filtered by the layout allowlist in section 4.12 |

Rules for the register:

- A numeral in README prose that is not inside a generated block
  and is not a structural constant of this spec (44px touch floor,
  viewport sizes in the evidence table generated from CI config,
  section numbers) fails review. The banned-copy scanner flags
  bare numerals in authored README prose for human review; it does
  not auto-fail, because step numbers and the like are legitimate.
  Generated blocks are exempt from the flag and bound by diff.
- Percentages appear only where the underlying counts also appear
  generated beside them (coverage). A bare percent is a claim with
  its denominator hidden.
- Dates appear only as generated `since` values in the component
  table or changelog entries. No "recently", no "new" in prose;
  the derived new-chip state belongs to the showcase, not the
  README.

### 2.3 What the README never contains

- Download, star, fork, contributor, or user counts; testimonials;
  user logos; "trusted by" lines.
- External badge images of any kind, including licence badges,
  version badges, and coverage badges. The licence is a text link
  to the LICENSE file.
- Screenshots of components. A screenshot is a rendered frame that
  goes stale silently and, per standing law, rendered frames are
  not pushed to GitHub. The live showcase is the visual proof; the
  README links to it.
- Animated images. No GIF, no animated SVG. The logo does not
  animate (icon-geometry-logo section 10.6).
- Pricing, plans, or commercial terms. There is no commercial
  offer in evidence.
- Support promises: no response-time, maintenance, or stability
  guarantee. The contributing section states how to file an issue;
  it does not promise an answer.

---

## 3. README anatomy (exact section order)

The README has exactly these sections, in this order, with these
headings. Adding, removing, or reordering a section is a spec
amendment, not an applier choice. Heading text is authored and
stable, because external links anchor to it; renaming a heading
requires keeping the old anchor working or recording the break in
the changelog.

1. Logo mark and title (section 4.1)
2. What BazaarUI is (section 4.2)
3. Live showcase (section 4.3)
4. Quickstart (section 4.4)
5. Components (section 4.5, generated tables)
6. Theming (section 4.6, generated summary)
7. Events (section 4.7)
8. Bangla, numerals, and RTL status (section 4.8)
9. Accessibility (section 4.9)
10. Browser support (section 4.10, generated evidence table)
11. Verification (section 4.11)
12. Repository layout (section 4.12, generated tree)
13. Contributing (section 4.13)
14. Licence (section 4.14)

Length budget: the authored prose of the README, excluding generated
tables and code blocks, is at most 900 words. The README is a door,
not the documentation; depth lives in the showcase detail pages and
docs/ guides. A README that needs more prose is signalling that a
guide is missing.

One H1 only (the title). H2 for the sections above. H3 only inside
Components (group headings, generated) and nowhere else. No heading
skips a level. No bold-paragraph pseudo-headings.

---

## 4. README sections

### 4.1 Logo mark and title

The wordmark law (icon-geometry-logo section 10.8) is that the
wordmark is real text, never outlined paths. GitHub-flavoured
Markdown strips inline SVG, so the mark cannot be inlined in the
README; it ships as same-repository SVG files and the wordmark
stays real text beside it. Conflict C2 records the side taken.

- Files: `assets/logo-mark.svg` (light surfaces) and
  `assets/logo-mark-dark.svg` (dark surfaces). Both are generated
  from the exact path data in icon-geometry-logo sections 10.3 and
  10.4, with fills bound to the canonical colour token values from
  colour-light.md and colour-dark-cvd.md. The two-tone form is
  used: arch and wave in primary, lamp dot in marigold. Hex
  literals are legal in these two files only, because an SVG image
  cannot read the host page tokens; the generator writes the
  canonical values and regenerate-and-diff catches drift when the
  canonical tables change. The placeholder hexes in the geometry
  spec are never shipped.
- Presentation markup, authored once:

  ```html
  <p>
    <picture>
      <source media="(prefers-color-scheme: dark)"
              srcset="assets/logo-mark-dark.svg">
      <img src="assets/logo-mark.svg" alt="" width="72" height="72">
    </picture>
  </p>

  # BazaarUI
  ```

- The image alt is empty on purpose: the mark is decorative beside
  the H1, which carries the name as real text. A non-empty alt
  would make a screen reader announce the name twice. The
  alt-text check (section 10.4) allowlists exactly this one empty
  alt, keyed by file path.
- Rendered size 72 by 72 CSS pixels, aspect locked 1:1, at or above
  the 48px stacked-lockup minimum and the 20px full-mark minimum.
  The favicon derivation is never used in the README; it is a
  size-appropriate cut for 16px, not the logo.
- Clear space: the SVG canvas carries its own padding so the
  painted extent keeps the section 10.5 clear space (one eighth of
  mark width) inside the image box; no README element is placed
  inside that space, and no border, ring, shadow, or background
  chip is added by Markdown or HTML attributes.
- The mark is not a link. In the showcase the lockup links home;
  in the README there is no home to link to, and a self-link to the
  repository root teaches nothing. No link wrapping, no title
  attribute.
- Misuse rules of icon-geometry-logo section 10.6 apply unchanged:
  no stretch, rotate, mirror, recolour outside the two generated
  forms, outline, shadow, gradient, separation of arch and wave,
  second dot, ring, or animation. The generator emits the files;
  nobody hand-edits path data in assets/.
- Social preview and Open Graph images are out of scope for the
  README. If one is ever made, it is a custom SVG composition from
  the same mark and wordmark-as-text rule, recorded in the program
  record, never an external service render. No claim about it
  appears in the README.

### 4.2 What BazaarUI is

Two short paragraphs and a boundary sentence. English source copy,
each sentence gated as noted; appliers use this copy verbatim or
amend the register.

Paragraph 1: "BazaarUI is a component library for building
ecommerce marketplace interfaces: product cards, cart drawers,
checkout forms, order tracking, and the surfaces around them. Each
component is a standard Web Component in a single self-contained
JavaScript file, themed through CSS custom properties, with prices
in taka by default." Gates: DOC-C02, DOC-C05, DOC-C07.

Paragraph 2: "Copy one file, drop one tag, ship. There is no
package to install, no build step, and no framework lock-in: it
works in a plain HTML page and inside any framework that renders
HTML." Gates: DOC-C02, DOC-C04. No framework is named. Naming one
requires a passing CI fixture for that framework, recorded in the
register first.

Boundary sentence, required: "It is not a framework, a storefront
theme, or a hosted service; there is no account and no package to
install." The clause "nothing phones home" is added only while
DOC-C19 is CI-proven; otherwise it stays out. This matches
showcase-home section 4.1 so the two surfaces cannot drift.

No statistics band, no fact-row numerals, no component count in
this section. The count appears once, generated, in section 4.5.

### 4.3 Live showcase

One line, authored, link-checked: "Live showcase:" followed by the
showcase URL as a Markdown link with the URL as its own link text,
so the destination is visible in plain-text renderings and in
print. One sentence after it, gated: "Every shipped component in
the table below has a live demo there." Gate: the showcase index
is generated from the same manifest; if a shipped entry lacks a
detail route, the sentence is cut until the route exists. Proposed
components have no live demo and the sentence must not imply they
do (showcase-components-index honesty rule).

No screenshot, no badge, no "try it now" urgency copy. The link is
the whole section.

### 4.4 Quickstart

Structure, mirroring showcase-home section 5 so a reader who saw
either surface recognises the other:

- Intro sentence: "There is nothing to install. Pick a component,
  copy its file into your project, and use its tag."
- Three numbered steps: copy the file; load it with one module
  script tag; use the tag and listen for its events. Step copy is
  the showcase-home section 5.1 copy, adapted only where the
  README medium requires it (no step-number circles, no copy
  button; Markdown numbered list).
- One code block: the manifest canonical example for the product
  card, generated, identical in attribute values to the showcase
  home quickstart and the component detail page, because all three
  render from the same manifest `example` entry
  (system-api-manifest section 11.3). Nobody hand-types a snippet
  anywhere; a hand-edited README snippet is a regenerate-and-diff
  failure.
- Fictional-data disclosure line directly under the code block:
  "The product, price, and seller in this example are fictional
  demo data." Required because the example shows a price and a
  seller name. The disclosure is adjacent to the data, not in a
  footnote.
- Result note: "That is the whole integration. Load as many or as
  few components as the page needs; each file registers its element
  once." The duplicate-load sentence ("including a file twice is
  harmless") appears only while DOC-C03 is CI-proven.

Canonical example content rules (the generator and validator
enforce; this spec states them for the README surface):

- Module script tag with a same-repository relative path
  (`components/product-card.js`), then the element, then one event
  listener using the manifest's real event name for that component,
  payload accessed generically with no invented detail keys.
- Money attributes are integer poisha under the redesigned API.
  A reference price appears only with its reference kind labelled
  in the same example; only the lowest-price-in-prior-30-days kind
  may produce a percent or saving, and the percent is derived by
  the component, never passed as an attribute. If the manifest
  example cannot express a labelled reference, the example shows a
  price with no reference price at all. An unlabelled struck price
  or a percent attribute in the README fails CI (defect D3).
- No emoji in any attribute value. Icon-typed attributes take
  manifest icon keys. The category-rail emoji example (defect D5)
  is deleted and its pattern is scanner-banned: an icon-typed
  attribute whose value is not a manifest key fails the example
  validation, in the README as everywhere.
- No external URL, no CDN, no package name, no version pin. The
  path is a file path because the file is the product.
- No real-looking complete phone, order, or tracking identifier;
  no Class D value; demo arithmetic exact to the poisha.
- At most 24 lines. If the canonical example grows past that, it
  is shortened in the manifest, not truncated in the README.
- Structured data (JSON in an attribute) is not shown in the
  quickstart. It is documented on the detail page of each
  component that takes it, generated from the manifest attribute
  types. The README does not teach a second data pattern in
  passing.

### 4.5 Components (generated tables)

Intro line, generated: the shipped count, the proposed count, and
the group count, for example rendered as "N shipped components in
G groups, plus M proposed." The numbers come from the manifest;
the sentence template is authored here. If generation is
unavailable, the intro is omitted and the tables still render from
the last generated state only if diff is clean; a stale table is
never shipped knowingly (section 10.1).

Shipped table, generated, one H3 per manifest group in group order
(the nine groups of system-api-manifest section 4.2), groups with
zero shipped entries omitted from the shipped table:

| Column | Source | Rules |
|---|---|---|
| Tag | manifest `tag` | Code span, exact |
| Purpose | manifest `purpose.summary.en` | Verbatim, no truncation, no added claims; passes banned-copy and emoji scans at manifest validation |
| Status | manifest `status` | The literal value `shipped`; no derived state, no "new" |
| File | manifest `file` | Code span, `components/<file>`, link-checked to exist |

Row order within a group is manifest order (group order, then
entry `order`), identical to the showcase index, so the two
surfaces cannot disagree about sequence. A component appears in
exactly one group; cross-references are not duplicate rows.

Proposed table, generated, under its own H3 "Proposed" after the
shipped groups, with an authored lead sentence: "Proposed
components are designed but not shipped. They have no file to copy
and no live demo." Columns: Tag, Purpose, Status (literal
`proposed`). No File column, no snippet, no date, no order implied
beyond manifest order. A proposed row links to its design spec in
docs/redesign/design/ where one exists, link-checked; the link
text is the spec file name, so the reader sees they are entering
the program record, not product documentation.

Conflict C3 records why proposed components are in the README at
all: the status column was required, and hiding designed-but-
unshipped work would make the shipped table read as the whole
catalogue. The separation, the lead sentence, and the missing File
column keep a consumer from trying to copy a file that does not
exist.

The old five-group hand-typed tables and the typed count sentence
(defect D7) are deleted in the same change that lands generation;
the two forms never coexist.

### 4.6 Theming (generated summary)

Authored intro, gated DOC-C07: "Every component reads the same
`--bz-*` CSS custom properties, so one theme block on the host page
restyles the library, including dark mode. Components also work
copied alone: each file carries its own token alias block with
light values and a dark override, so a single copied file follows
the operating-system colour scheme with no host theme at all."
The standalone-dark sentence is gated on the alias pattern
(seat 85) being applied to every shipped component and checked by
the validator; until then it reads "each file carries fallback
values for the tokens it uses" only if that is what the code does.
The sentence describes the shipped mechanism, whichever it is; it
never describes the intended one early.

Generated summary table, one row per token family, not one row per
token. Columns: Family (token name pattern, code span), Purpose
(authored once per family in the token manifest data), Count
(generated). Rows cover at minimum: colour semantic tokens, spacing
scale, radius scale, shadow scale, control heights, motion,
typography, shell geometry, z-index bands. The slot total and the
cap are generated ("49 of 52 semantic slots" is the seat 85 result;
the README prints whatever the token manifest computes, never the
typed figure).

The full token table with light and dark values lives in the
showcase foundations colour page and the token manifest; the
README links to both and does not duplicate 41 colour rows that
would drift (conflict C12). No hex value appears in the README
theming section. A reader who needs a value follows the link; a
reader who needs the mechanism has it here.

One authored example block, small and honest:

```css
:root {
  --bz-radius-lg: 8px;
}
```

Rules for the example: it overrides a non-colour token, so it
cannot teach a contrast-breaking colour change by copy-paste.
Beside it, one authored warning sentence: "Colour tokens form
contrast-checked pairs (text on surface, on-primary on primary,
and so on). Overriding one side of a pair without the other can
break the contrast the library checks in CI; the foundations page
lists the pairs." Gate: the validator contrast-pair table exists.
No example sets a brand colour, because any hex in the README
becomes an implied recommendation with no pair beside it.

Dark-mode precedence is stated in one authored sentence, gated on
the dark spec: explicit theme attribute over host tokens over
operating-system preference. The exact attribute name is generated
from the token manifest data or copied from the dark spec by
register amendment; appliers do not invent it here.

Currency is not a theming topic. There is no currency token and no
currency attribute (defect D6, conflict C14); taka formatting is
section 4.8.

### 4.7 Events

Authored summary, three sentences maximum, gated on the event
manifest grammar: components emit `CustomEvent`s named
`bz-<entity>-<verb>` from a closed verb list; events bubble and are
composed, so one listener on `document` can coordinate a page;
payloads live on `event.detail`, identity first and unlocalised.
One authored caution sentence, required: "Some payloads carry
sensitive values. Do not log `event.detail` wholesale; each
component detail page marks which keys are never-log." Gate: the
event manifest sensitivity classes exist. Per-component event
tables are generated on detail pages, never duplicated in the
README. No event name appears in the README except the one in the
generated quickstart example, so a rename cannot strand a typed
name here; the migration table (section 6.3) carries renames.

---

### 4.8 Bangla, numerals, and RTL status

This section exists so that no reader infers readiness from the
showcase toggles. It states draft status in the first sentence.
Authored template with generated counts; appliers fill only the
generated slots.

Template: "Bangla strings are drafted but not yet speaker-reviewed:
R of T library strings are reviewed, and unreviewed strings count
as untranslated. Until review is recorded, Bangla mode shows
labelled English fallback rather than draft Bangla presented as
final. English is the built-in catalog and the fallback for every
missing string."

Gates: R and T generated from the strings manifest (DOC-C09);
the fallback sentence gated on the strings spec section 3.6
behaviour shipping. When review completes for a table, the counts
move and the sentence stays true without editing. The section is
removed only when coverage is complete and reviewed, by spec
amendment, not by an applier deciding the numbers look good.

Numerals, authored, gated DOC-C10: "Language and numerals are
separate axes. By default, prices, one-time codes, phone numbers,
and identifiers use Latin digits; prose counts and dates in Bangla
mode use Bengali digits. Amounts are integer poisha, grouped in
lakh style, with the taka symbol prefixed and no space. Dates and
times render in the Asia/Dhaka timezone on the Gregorian calendar.
There is one currency, Bangladeshi taka; there is no currency
attribute and no conversion."

RTL, authored: "Right-to-left layout is a test mode, not a locale.
Layout mirrors through logical properties and directional icons
flip from a registry, but there is no Arabic or Urdu catalog, and
strings stay in the resolved English or Bangla catalog. Do not ship
an RTL locale on the strength of this mode." Gate: the numerals
spec section 1 non-claims; the showcase labels the toggle a test
mode (global-toggles section 6).

Explicit non-claims, one authored sentence each, because absence
of a claim is not legible: no third language; no Bangla or Hijri
calendar date; no locale detection from browser language, IP, or
device timezone - the host declares language and numerals, the
library resolves what was declared.

No Bangla script appears in the README. Draft Bangla in the README
would be draft copy presented as final on the most-read surface,
and the README has no review-status marker mechanism. Bangla
belongs in the strings catalog and the showcase, where coverage is
counted and fallback is labelled.

### 4.9 Accessibility

No conformance claim. The words "compliant", "conformance", and any
WCAG level claim do not appear as assertions about BazaarUI. A
conformance level is an audit result over a whole product in
context; this library has component-level checks and known limits,
and the README says exactly that.

Authored opening sentence: "Accessibility is checked per component
in CI; it is not certified as a whole, and no conformance level is
claimed. What follows is what is checked, and the known limits."

Checked practices list. Each bullet is gated on its named check;
a bullet whose check does not exist yet is omitted until it does,
not softened:

- Interactive targets at least 44px. Gate: validator layout rules
  and browser-check geometry assertions.
- Visible focus indicator on every interactive element, including
  programmatic focus after route and dialog changes. Gate: focus
  spec checks in validator and browser-check.
- Full keyboard operation for interactive components, with roving
  tabindex where the pattern requires it. Gate: browser-check
  interaction declarations per component.
- Colour is never the only signal; state also changes shape, icon,
  weight, or text. Gate: design rule plus forced-colors blocks
  checked by the validator A11Y family.
- Text and non-text contrast pairs computed in CI for light and
  dark themes, with named exemptions. Gate: validator contrast
  pair table. The achieved minima are not printed in the README;
  they are generated on the foundations colour page where the
  pairs are visible. A ratio in the README without its pair is a
  claim with its denominator hidden.
- Reduced-motion behaviour with end-state parity. Gate: motion
  reset block presence in the validator, end states in
  browser-check.
- Live regions for toasts, cart changes, and form errors; loading
  placeholders expose one status, not decorative noise. Gate:
  per-component accessibility entries in the manifest, exercised
  by browser-check where declared.

Known limits, generated: the manifest `knownLimits` entries,
aggregated and deduplicated by the generator, rendered as a short
list under the authored heading sentence "Known limits, generated
from the component manifest:". If the list is empty, the generator
prints "No known limits are recorded in the manifest." - a
statement about the record, not a claim that none exist. Honest
examples of the kind of limit that belongs here, from sibling
specs: a token pair restricted to large text and non-text use;
editor or input behaviour that drops a class of input; a surface
where a screen-reader announcement is coarse by design. The
generator prints what the manifest says; appliers do not curate
the list down.

Closing authored sentence: how to report an accessibility problem
(link to the repository issues page, allowlisted external URL),
with no response-time promise.

### 4.10 Browser support

Evidence, not promise. The current claim of current Chrome, Edge,
Firefox, and Safari (defect D10) is replaced by a generated table
and an authored requirements sentence.

Authored sentence: "Components use native custom elements, shadow
DOM, ES modules, container queries, and logical CSS properties.
There are no polyfills and no transpilation. A browser without
those platform features will not run the components."

Generated evidence table, from the CI workflow matrix and the
browser-check configuration (DOC-C13):

| Column | Source |
|---|---|
| Engine exercised in CI | Workflow matrix / Playwright project names |
| Viewports asserted | Browser-check configuration (today 390x844 and 1440x900) |
| What is asserted | Authored summary gated on browser-check content: console errors, page errors, failed requests, horizontal overflow, dead and broken links, declared component interactions |

Authored closing sentence, required while the matrix is
Chromium-only: "CI exercises Chromium only. Other engines are
expected to work where they implement the platform features above,
but they are unverified until they join the CI matrix, and this
table will say so when they do." The word "expected" is the one
sanctioned expectation in the README, because it is immediately
bounded by "unverified" and by the table. Version numbers appear
only generated from the CI configuration; "current" and "latest"
as browser claims are banned vocabulary (section 11).

### 4.11 Verification

Authored prose gated DOC-C14, no badge, no pass claim. A static
README cannot assert that CI is green for the commit a reader is
viewing; it can state what CI runs and link to the runs.

Content: the job names (generated from the workflow files where
readable), one line per job stating what it asserts, the statement
that the showcase deploys to GitHub Pages from the main branch
only after validation passes (gated on the Pages workflow), and
plain text links labelled "CI runs" and "Pages deploys" to the
workflow pages. The dev-only nature of the browser-check
dependency is stated in one sentence: Playwright is a pinned
devDependency for CI; components and showcase have zero
dependencies and consumers install nothing. Gate: package.json
shape checked by the validator dependency-surface rule.

Assertion summaries must match the tools. If browser-check gains
or loses an assertion class, the summary changes in the same diff;
review checks the summary against the tool, and the claim register
names the tool file as the source.

### 4.12 Repository layout

Generated tree (DOC-C20) from the layout allowlist, with an
authored one-line purpose per top-level entry:

- `components/` - one self-contained file per shipped component;
  the library.
- `index.html` and `showcase/` - the documentation showcase,
  loading components as a consumer would.
- `manifest/` - machine-readable component, group, token, icon,
  and strings data; the source the showcase and these tables are
  generated from. (Path per system-api-manifest; if seat 97 moves
  it, the tree regenerates.)
- `assets/` - generated logo SVG files referenced by this README.
- `docs/` - guides, migration table, and the redesign program
  record (section 5).
- `tools/` - validator, browser-check, and documentation
  generator; CI only, zero dependencies except the pinned
  Playwright devDependency.
- `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `LICENSE`.

The tree is generated so a renamed directory cannot strand a typed
path; purposes are authored here and change by amendment. The
validator command line is not printed in the README; it lives in
CONTRIBUTING.md, where a contributor will run it. The README does
not teach repository internals to consumers.

### 4.13 Contributing

Summary plus link; the contract lives in CONTRIBUTING.md
(section 6.1). Authored summary, gated on the validator enforcing
what it states: "One file per component is the defining rule. A new
component is a single self-contained file in `components/` with
zero imports, shadow DOM, semantic `--bz-*` tokens, icon keys from
the manifest, and a documentation header, plus one manifest entry
with purpose, attributes, events, states, and a canonical example.
The validator enforces the structure; the showcase index, detail
page, and the tables in this README regenerate from the manifest."
Plus: "Generated sections of this README are marked and must not
be hand-edited; run the documentation generator and commit its
output." Plus the link to CONTRIBUTING.md. No contributor count, no
"join our community" copy, no code-of-conduct claim unless a
CODE_OF_CONDUCT.md exists and is linked in the same change.

Version and release statements: none. While package.json is
private and no release process is in evidence, the README shows no
version number, no download link, and no release badge
(conflict C11). When a release process exists, the version is
generated from the release tag and the changelog (section 6.4)
becomes the release record; the register is amended first.

### 4.14 Licence

One authored line with generated slots (DOC-C16): licence name and
copyright holder read from the LICENSE file, linked as a relative
Markdown link to `LICENSE`. Form: "MIT, copyright 2026
turjaun985123. See LICENSE." The year and holder are generated
from the file, not typed, so a licence change cannot strand a
stale line. No licence badge image. No "free" claim; the licence
name is the claim (showcase-home section 3.3 banned-copy rule).

---

## 5. docs/ folder structure

### 5.1 The tree

```
docs/
  README.md                  index of product documentation (authored)
  migration-api.md           breaking-change migration table
                             (authored intro, generated table)
  guides/
    getting-started.md       host integration beyond the quickstart
    theming.md               token pairs, dark precedence, overrides
    localisation.md          Bangla, numerals, RTL host contract
    accessibility.md         host responsibilities and known limits
    honesty.md               claim-gating rules a host must keep
  redesign/                  program record, not product documentation
    README.md                what this folder is and how to read it
    seat-ledger.md           program record: seats, counts, gate
    research-integration.md  Phase 1 decision record
    design-integration.md    Phase 2 decision record
    research/                Phase 1 seat notes (archive)
    design/                  Phase 2 specifications (archive)
    apply/                   Phase 3 applier records
```

Rules:

- `docs/README.md` is the index of product documentation only. It
  links the guides and the migration table, and links the redesign
  folder once, labelled as program record. It contains no component
  tables; the manifest and showcase own those.
- Guides are authored long-form host documentation. A guide never
  duplicates a generated table; it links the showcase page or the
  manifest file where the table is generated. A guide that needs a
  count either generates it through the same marker mechanism or
  does not state it.
- Guide set is closed at the five above. A sixth guide requires a
  spec amendment naming the host question it answers that the
  showcase detail pages do not. Empty placeholder guides are
  banned: a guide file exists only when its content is complete
  enough to pass link, emoji, and banned-copy checks on its own
  claims. Until then, the index does not link it.
- No file under docs/ is shipped to showcase visitors. The showcase
  is generated from manifests; docs/ is for repository readers.
  Nothing in docs/ may be a runtime dependency of a component or
  the showcase.

### 5.2 The redesign program record: labelling and naming

The redesign folder is a program record: seat assignments, counts,
decision records, and specifications written to be applied and then
archived. It is not product documentation, and it must never read
as if it were. Professional naming means the folder explains itself
to a reader who arrives from a search result with no context.

- `docs/redesign/README.md` is required and authored. First
  paragraph, in substance: "This folder is the record of the
  BazaarUI redesign program ordered 2026-12-24: 100
  planner/researcher seats, then 100 designer seats, then 100
  applier seats, with zero emoji and everything custom-built. It
  is a program record, not product documentation. Product
  documentation is the showcase and docs/guides/. Specifications
  here describe intended behaviour at design time; shipped
  behaviour is defined by the components and the manifest."
- The seat ledger keeps its file name `seat-ledger.md` while the
  program is running, because seat specs and integration files
  link to it and mid-program renames break the record's own
  cross-references. Its title line and the redesign README label
  it "program record" in words. At program close, the archive step
  renames it to `program-record.md`, updates every internal link
  in the same change, and leaves a one-line `seat-ledger.md` stub
  pointing to the new name for one release cycle, so external
  links do not die silently. Conflict C10 records the side taken:
  professional label now, professional file name at archive, never
  a silent rename.
- Seat counts in the ledger are actual started, completed, and
  failed counts, never rounded up to the ordered total. This is
  already the ledger's own rule; this spec ratifies it as a
  documentation honesty rule: a program record that inflates its
  own counts cannot be trusted on component counts either.
- Integration files are decision records. They are append-only
  during their phase; a reversed decision is recorded as a new
  ruling that names the superseded text, never by editing history
  to look unanimous.

### 5.3 Spec archive rules

- Design specifications under `docs/redesign/design/` are frozen
  when Phase 3 applies them. After freezing, a spec is not edited
  to match shipped code. If shipped behaviour diverges, the
  divergence is recorded in the apply record and, where it changes
  the contract, in a new decision entry; the spec stands as what
  was designed. Silent spec edits destroy the audit trail the
  program exists to create.
- Each archived spec keeps its seat line and its conflicts section.
  A spec superseded by a later ruling gains a one-line header note
  naming the superseding file and section, added by the archive
  step, not by rewriting the body.
- Research seat notes under `research/` are inputs, not decisions.
  The integration file is the decision record; a reader who wants
  the ruling reads the integration file, and the archive README
  says so.
- Apply records under `apply/` state, per slice: what was applied,
  which spec sections, CI evidence on the exact commit, and known
  divergences. An apply record never claims a design quality
  verdict; that is the owner's, from the live site.

### 5.4 What never lives in docs/

- Generated showcase projections, screenshots, contact sheets, or
  CI artifacts. Artifacts are uploaded by CI, never committed
  (validator generated-artifact gate).
- Copies of component files, token tables, or icon path data.
  docs/ links the source; it does not mirror it.
- Host or buyer data, demo data files, or fixtures. Demo data is
  showcase data with its own charter.
- Draft Bangla presented without its draft label. Any Bangla in
  docs/ outside the strings catalog carries the speaker-review
  status of its source table, or it is removed.

---

## 6. Companion root and docs files

### 6.1 CONTRIBUTING.md

Root file, authored, linked from README section 4.13. Content
contract:

- The one-file rule and the exact steps to add a component:
  component file, manifest entry, canonical example, icon keys if
  new (manifest entry plus registry plus allowlist decision in the
  same change), strings entries with review status, validator and
  browser-check runs, documentation regeneration.
- The checks a contributor runs locally, with exact commands, and
  the statement that CI is the judge: a local pass is not the
  gate, the CI run on the exact commit is.
- Generated-section rule: which files and blocks are generated,
  the generator command, and the regenerate-and-diff failure mode.
- Copy rules: zero emoji, icon keys only, banned vocabulary,
  claim gating for any new factual sentence in README or docs/.
- How to propose a token, icon, group, or verb-list addition:
  each is a design decision recorded in the owning spec and the
  manifest schema, never an applier or contributor improvisation.
- Issue reporting: what a useful report contains (component tag,
  attributes, browser, expected and actual behaviour), with the
  never-log caution for sensitive payloads.

CONTRIBUTING.md contains no counts that are not generated, no
contributor wall, and no promise of review time.

### 6.2 docs/README.md index

Authored. One paragraph per guide stating the host question it
answers, the migration table link with its one-line purpose, and
the single labelled link into the redesign program record. No
tables of components, tokens, or icons.

### 6.3 Migration guide placement

`docs/migration-api.md`, per system-api-manifest: authored
introduction plus a generated table. It is permanent product
documentation, not part of the redesign archive, because a host
upgrading across the breaking release needs it after the program
record is frozen (conflict C9).

- Authored intro: what changed in one paragraph, who must act
  (any host using a renamed attribute, event, or category), and
  the statement that there are no alias shims inside components:
  the old name does not work, it is listed here so it can be
  replaced.
- Generated table from manifest `legacyNames`: component tag, kind
  (attribute, event, category), old name, new name. Sorted by tag,
  then kind, then old name. Every legacy name in the manifest
  appears exactly once; a legacy name with no row, or a row with
  no legacy name, fails regenerate-and-diff.
- Behaviour changes that are not renames (money becomes integer
  poisha, reference price requires a kind, icon values become
  keys, currency attribute removed) are authored sections, each
  with before and after examples that pass the example validator:
  the before example is marked as removed API and is exempt from
  the icon-key and money checks only inside its labelled code
  block, by explicit marker the scanner recognises; the after
  example passes every check. An unmarked old-API example anywhere
  in docs/ fails.
- The migration table is linked from the README only in the
  contributing and verification context if at all; consumers on
  the current API do not need it in their path. It is linked from
  docs/README.md and from the changelog entry for the breaking
  release.

### 6.4 CHANGELOG.md

Root file, authored per release, newest first. Contract:

- One section per released version, headed by version and date.
  While no release process exists, the file either does not exist
  or contains a single "Unreleased" section that makes no version
  claim; it never invents a version history backwards.
- Entries state user-visible changes: components added (tag names,
  cross-checked generated against manifest `since` dates),
  breaking changes (linking the migration table), behaviour fixes
  in plain words. No commit-message dumps, no generated-from-git
  entries: a changelog generated from commit subjects publishes
  internal noise as release notes (conflict C11).
- No counts that are not generated, no superlatives, no "huge
  release" copy. The banned-vocabulary scan applies in full;
  CHANGELOG.md is product copy, not program record.
- A breaking release entry names the migration table and the
  absence of alias shims in its first lines, not in a footnote.

---

## 7. Generated versus authored: the boundary

### 7.1 Marker contract

Every generated block in a Markdown file is wrapped in HTML
comments:

```
<!-- generated:start id=components-shipped source=manifest -->
... generated content ...
<!-- generated:end id=components-shipped -->
```

- `id` is unique per file and stable; renaming an id is a breaking
  change to the generator contract.
- `source` names the input the block is generated from, in words a
  reviewer can check.
- The marker lines themselves are authored once and never
  regenerated. Content between them is generator output only.
- A generated block with no markers, or markers with no generator
  rule, fails CI. There is no informal "keep this updated by hand"
  block anywhere in README or docs/.
- Generated files that are wholly generated (the two logo SVGs)
  carry a generator comment as their first line naming the source
  spec and the canonical tables, and are bound by the same diff.

### 7.2 The generator

- One tool, `tools/generate-docs.mjs`, zero dependencies, Node
  built-ins only, no network access, deterministic output: same
  inputs, byte-identical outputs, on any machine. Sorting is
  explicit everywhere; no locale-dependent collation, no timestamps
  in output, LF line endings, final newline, no trailing spaces.
- Inputs: the API manifest entries and groups file, the token
  manifest, the icon manifest (logo path data and counts), the
  strings manifest (coverage), the CI workflow files and
  browser-check configuration (evidence table), the LICENSE file,
  and the directory listing (layout tree). A missing input fails
  closed with an ASCII error naming the file; the generator never
  falls back to a typed default.
- Outputs: the marked blocks in README.md and docs/migration-api.md,
  any marked blocks in guides, and assets/logo-mark.svg plus
  assets/logo-mark-dark.svg.
- The generator is a dev tool. It is never shipped to visitors,
  never imported by a component or the showcase, and adds no
  dependency. Running it is part of contributing (section 6.1);
  CI runs it again and diffs (section 10.1).

### 7.3 Authored text discipline

- Authored sentences that assert facts cite the claim register in
  review. The register (section 2.2) is the allowlist of factual
  sentences for the README; guides may assert more, gated the same
  way, with the gate named in the guide's own text where a reader
  would otherwise have to trust it.
- Authored text never contains a count, size, percent, version, or
  date that a generator could produce. If it matters enough to
  print, it matters enough to generate.
- Authored examples are banned where a canonical example exists.
  The only code blocks in the README are the generated quickstart
  example and the authored theming override of section 4.6, which
  is checked by the CSS token scan (token exists, non-colour).

---

## 8. Tone and banned vocabulary for documentation

### 8.1 Tone rules

- Plain and exact. Short sentences. The reader is a developer
  deciding whether to copy a file; every sentence either helps
  that decision or is cut.
- No marketing superlatives, no urgency, no scarcity, no
  confirmshaming, no exclamation marks in README or guides. The
  documentation is not a campaign (showcase-home law 3, applied to
  every documentation surface).
- Minimising words are banned where they hide real work: "simply",
  "just", "easily", "effortless", "seamless". If a step is one
  line, show the line; do not call it simple.
- Second person for instructions, no first-person plural promises.
  "Copy the file" is an instruction. "We make it easy" is a claim
  with no gate and is cut.
- Brand name is `BazaarUI`, exact case, never translated,
  transliterated, spaced, or lowercased in prose. File and package
  names keep their literal forms in code spans.

### 8.2 Banned vocabulary

The trust banned list (component-trust-badge-assurance section 3)
applies to README, CHANGELOG.md, CONTRIBUTING.md, and guides in
full, normalised as that spec defines (case-fold, whitespace
collapse, punctuation stripping, percent folding, Bengali digit
folding). Documentation additions, same enforcement:

- Quality superlatives without a measured comparator beside them:
  best, fastest, lightest, lightweight without a generated byte
  size, blazing, awesome, amazing, beautiful as a quality claim,
  production-ready, battle-tested, enterprise-grade, world-class.
- Adoption claims: popular, widely used, trusted by, loved by,
  industry standard, de facto.
- Currency and freshness claims: current, latest, modern,
  cutting-edge, state of the art, next-generation, as claims about
  BazaarUI or about browsers. "Current" is permitted only as a
  structural word with a named referent ("the current API" in the
  migration guide, meaning the shipped one).
- Roadmap promises: coming soon, planned for, will support,
  roadmap. Proposed status is stated through the generated table,
  not through promise verbs.
- Free without the licence context. The licence is named; "free"
  as a price or freedom claim needs its basis in the same
  sentence, and in the README it does not appear at all.
- Accessibility conformance assertions: compliant, conformance,
  certified, and any WCAG level attached to BazaarUI as a claim.
  Naming WCAG as the source of a checked practice ("contrast pairs
  computed to the WCAG relative-luminance formula") is permitted;
  claiming the level is not.

Exemption, narrow: docs/redesign/** may list banned phrases in
order to ban them, and the migration guide may show removed API in
labelled blocks (section 6.3). This follows validator conflict
C10: COPY rules exempt the program record, emoji hard rules do
not. README, CHANGELOG.md, CONTRIBUTING.md, and guides have no
exemption; they are copy-paste surfaces scanned as product.

Bangla banned equivalents apply on the same terms wherever Bangla
appears in documentation, from the strings catalog review, never
invented in a guide.

---

## 9. Accessibility of the documents themselves

- One H1 per file; heading levels never skip; headings describe
  their section, never "More" or "Other".
- Link text describes the destination. "Click here", bare "link",
  and URL-as-text are banned except the showcase URL in section
  4.3, where the URL is the information. The same link text never
  points to two destinations in one file.
- Tables have a header row; no layout tables; no merged-cell
  meaning. Generated tables keep purpose text short enough to read
  cell by cell; the manifest purpose length cap is the enforcement.
- Images: alt text required, empty only for the decorative logo
  mark beside the H1 (section 4.1) and any future decorative mark
  allowlisted by path with a reason. No image carries information
  that is absent from adjacent text.
- Code blocks declare their language (html, css, js) so assistive
  technology and syntax highlighting treat them as code. Code is
  always left-to-right; no Bangla or RTL prose wraps a code block
  in a way that reorders it.
- No information by colour, position, or icon alone in prose:
  "the table below" is permitted only when the table immediately
  follows; "the green badge" never appears, because there are no
  badges.

---

## 10. Documentation checks in CI

### 10.1 Regenerate-and-diff

CI runs the generator on the exact commit and fails if any output
differs from the committed file. The failure message is ASCII,
names each differing file and block id, and states the command to
regenerate. It does not auto-fix in CI and does not commit on the
contributor's behalf. A pull request that changes a manifest entry
without regenerating the README table fails; a pull request that
hand-edits a generated block fails identically. The two failures
are the same failure, which is the point.

Determinism is itself checked: the generator runs twice in CI and
the two outputs must be byte-identical, so a nondeterministic
generator cannot pass by luck.

### 10.2 Link checking

- Internal relative links: target file must exist; fragment must
  match a heading anchor under the GitHub slug algorithm,
  computed by the checker, not approximated. Case-sensitive.
- Showcase hash routes linked from docs: route must exist in the
  showcase route manifest. A link to a proposed component's detail
  route fails, because that route must not exist as a live demo.
- External links: closed allowlist, each entry with a reason.
  Initial allowlist: the showcase URL, the repository URL, the
  CI runs and Pages deploys workflow URLs, the issues URL. Any
  other external URL in README, guides, CHANGELOG.md, or
  CONTRIBUTING.md fails until allowlisted by amendment. No URL
  shorteners, no tracking parameters, no affiliate links, ever.
- Dead links: `href="#"`, empty href, and placeholder URLs are
  banned in documentation exactly as in the showcase.
- Liveness of allowlisted external URLs is checked on a schedule
  and on demand, not as a pull-request gate: a third party being
  down must not block a documentation fix, and a green pull
  request must not be read as proof the showcase is up. The
  scheduled check reports; it does not edit files.
- Images: relative src must exist; external image URLs fail
  unconditionally, which is the badge ban enforced mechanically.

### 10.3 Emoji scan scope

The shared text scanner (system-validator) runs over: README.md,
CONTRIBUTING.md, CHANGELOG.md, docs/** including the redesign
program record, assets/*.svg, and every code block inside those
files, including attribute values in examples. Scope rulings:

- Emoji hard rules have no docs exemption. A design spec that must
  discuss a glyph names its codepoint in ASCII (for example
  U+2713); it never prints the glyph. This spec is the example:
  plain ASCII throughout.
- The closed allowlist with context predicates stands as the
  validator spec defines it: the taka sign in money context,
  Bangla digits in Bangla strings, ordinary punctuation. The
  allowlist is not extended for documentation convenience; a
  bullet character typed as text, a check mark in a table, or an
  arrow character in prose all fail. Lists are Markdown lists;
  arrows are the ASCII digraph or the word "to"; status is a word.
- Icon-typed attribute values in examples must be manifest keys;
  the example validator and the emoji scan are separate checks and
  both must pass, so a key-shaped emoji substitute cannot slip
  through either.
- Commit messages for documentation changes are scanned by the
  same rule the validator seat defines for the repository; this
  spec adds no separate message policy.

### 10.4 Structure checks

- Heading order and single H1 per file (section 9).
- Alt-text presence with the path-keyed decorative allowlist.
- Generated marker integrity: matched start and end, unique ids,
  known source names.
- Banned-vocabulary scan over README, CHANGELOG.md,
  CONTRIBUTING.md, and guides, with the program-record exemption
  of section 8.2 and no other.
- Bare-numeral flag in authored README prose for human review
  (section 2.2), reported as a review list, not a hard failure.
- README authored-prose word budget (section 3), computed over
  authored text outside generated blocks and code blocks.

All documentation check output is ASCII PASS or FAIL lines with
file, line, and rule id. No status glyphs in tool output.

---

## 11. Measurable acceptance checks

Phase 3 is done with this slice when every check below passes on
the exact commit, in CI, with counts reported. "Looks right" is
not a check.

- DOC-A01. Regenerate-and-diff clean: generator run produces zero
  diff across README.md, docs/migration-api.md, guides, and both
  logo SVGs; two consecutive runs byte-identical.
- DOC-A02. Component tables exact: shipped rows equal manifest
  shipped entries, proposed rows equal proposed entries, per-group
  counts sum to the totals, intro counts equal table counts, zero
  duplicate tags, zero shipped rows without an existing file,
  zero proposed rows with a file or snippet.
- DOC-A03. Quickstart example identical to the manifest canonical
  example for the product card and to the showcase home snippet,
  byte for byte in attribute values; example parses; attributes
  and icon keys valid against the manifest; money integer poisha;
  reference price labelled or absent; percent attribute absent;
  arithmetic exact; fictional-data disclosure present adjacent.
- DOC-A04. Logo files generated from icon-geometry path data:
  path data hash equals the manifest logo entry; fills equal
  canonical colour token values for light and dark; alt empty;
  width and height 72; no link wrapper; no other image in the
  README.
- DOC-A05. Zero external images and zero badge URLs in README,
  guides, CHANGELOG.md, and CONTRIBUTING.md, by scanner rule, not
  by inspection.
- DOC-A06. Emoji scan zero findings across the section 10.3 scope,
  including code blocks and attribute values; scanner self-test
  vectors pass before the scan.
- DOC-A07. Banned-vocabulary scan zero findings across README,
  CHANGELOG.md, CONTRIBUTING.md, and guides, including respelled
  variants under normalisation; program-record exemption applied
  only under docs/redesign/**.
- DOC-A08. Link check zero broken: internal files, heading anchors
  under the GitHub slug algorithm, showcase routes against the
  route manifest, external URLs subset of the allowlist, zero
  dead or placeholder links.
- DOC-A09. Claim register audit: every factual sentence in the
  README maps to a register row; every register row's gate exists
  (generator source present or CI check present); sentences whose
  gate is absent are absent from the README. Checked by reviewer
  against the register, with the mapping recorded in the apply
  record.
- DOC-A10. Bangla status exact: coverage counts in section 4.8
  equal strings-manifest reviewed and total counts; draft sentence
  present while any table is unreviewed; zero Bangla script in the
  README; RTL test-mode sentence present; non-claims present.
- DOC-A11. Accessibility section honest: zero conformance
  assertions by scanner and review; each practice bullet's named
  check exists in CI; known-limits list equals manifest
  knownLimits aggregation.
- DOC-A12. Browser evidence exact: engines and viewports in the
  table equal the CI matrix and browser-check configuration;
  Chromium-only sentence present while the matrix is
  Chromium-only; zero typed browser version numbers.
- DOC-A13. Theming summary exact: family rows and counts equal the
  token manifest; slot total computed, not typed; zero hex values
  in the theming section; example overrides a non-colour token
  that exists.
- DOC-A14. Docs structure exact: tree matches section 5.1; guides
  closed set; redesign README present with program-record
  labelling; migration table rows equal manifest legacyNames,
  each exactly once; changelog, if present, passes banned-copy
  and contains no invented version.
- DOC-A15. Structure: one H1 per file, no skipped heading levels,
  alt rules pass, marker integrity passes, README authored prose
  at or under 900 words, section order and headings exactly as
  section 3.
- DOC-A16. Baseline defects D1-D14 each closed, verified against
  the list in section 1.3 in the apply record, one line per
  defect with its evidence.

---

## 12. Conflicts, sides taken, and audit 97 ratifications

- C1. CI and Pages badges versus status visibility. Side taken:
  badges removed; plain text links to workflow runs. A badge is an
  external image asserting a state a static file cannot assert for
  the reader's commit. Audit 97 to ratify the external-image ban
  covering badges without exception.
- C2. Wordmark as real text versus README logo image. Side taken:
  mark as generated same-repository SVG image, wordmark as the H1
  real text, alt empty. GitHub Markdown strips inline SVG, so the
  showcase lockup form cannot be copied literally. Audit 97 to
  ratify the two-file light/dark generation and the empty-alt
  allowlist entry.
- C3. Proposed components in the README versus consumer confusion.
  Side taken: included, in a separate generated table with status,
  no file, no snippet, no date, and a lead sentence. Hiding them
  would misstate the catalogue; mixing them into the shipped table
  would invite copying files that do not exist. Audit 97 to
  ratify.
- C4. Taxonomy: nine manifest groups versus shell seven versus
  home six. Side taken: README uses the nine manifest groups, the
  canonical taxonomy; shell and home rollups are presentation
  derivations and do not leak into the README. Audit 97 to ratify
  with the manifest seat's ruling.
- C5. Framework names in copy. Side taken: no framework named
  without a passing CI fixture for it, per showcase-home C5. The
  current README names four; all four come out. Audit 97 to
  ratify the fixture requirement.
- C6. Browser support claim versus Chromium-only CI. Side taken:
  evidence table generated from CI configuration, other engines
  stated unverified. The evergreen claim is cut until the matrix
  earns it. Audit 97 to ratify, and to decide whether Firefox and
  WebKit join the matrix in Phase 3 or the honest sentence stands.
- C7. Accessibility statement versus conformance claim. Side
  taken: practices plus generated known limits, no level claimed,
  conformance vocabulary banned as assertion. Audit 97 to ratify.
- C8. Bangla readiness versus draft strings. Side taken: draft
  status and generated coverage in the README, zero Bangla script
  in the README, RTL labelled test mode with non-claims. Audit 97
  to ratify the removal condition for the section.
- C9. Migration guide placement: permanent docs/ versus redesign
  archive. Side taken: docs/migration-api.md, permanent, authored
  intro plus generated table, per system-api-manifest. Audit 97
  to ratify.
- C10. Seat ledger naming. Side taken: labelled program record
  now, renamed to program-record.md at archive with a stub for one
  release cycle; no mid-program rename. Audit 97 to ratify the
  rename timing.
- C11. Changelog and version claims. Side taken: authored
  changelog, never generated from commit subjects; no version in
  the README while no release process exists. Audit 97 to ratify,
  and to name the release process owner if one is created.
- C12. Token table completeness versus drift. Side taken:
  generated family summary in the README, full values in showcase
  foundations and the token manifest, zero hex in the README.
  Audit 97 to ratify.
- C13. Banned-copy scan scope for documentation. Side taken:
  README, CHANGELOG.md, CONTRIBUTING.md, and guides scanned as
  product with no exemption; docs/redesign/** exempt from COPY so
  specs can list what they ban; emoji hard rules exempt nothing.
  Follows validator conflict C10. Audit 97 to ratify both halves.
- C14. Currency attribute. Side taken: the README documents no
  currency attribute and no currency token, following the
  numerals spec one-currency claim; the current README currency
  documentation is a baseline defect (D6) and its removal is a
  migration-table behaviour change. Audit 97 to ratify against any
  component spec still carrying a currency attribute.
- C15. Roadmap section versus proposed table. Side taken: roadmap
  cut; proposed status carries planned work with no dates or
  promise verbs. Audit 97 to ratify.
- C16. Screenshots in the README versus live showcase. Side taken:
  no screenshots, no rendered frames committed; the showcase link
  is the visual proof. Audit 97 to ratify.

Ratifications owed by audit seat 97, collected: C1 external-image
ban without badge exception; C2 logo generation form and empty-alt
allowlist; C3 proposed table in README; C4 nine-group README
taxonomy; C5 framework fixture requirement; C6 browser evidence
wording and matrix decision; C7 no-conformance wording; C8 Bangla
draft section and its removal condition; C9 migration placement;
C10 ledger rename timing; C11 changelog authorship and version
absence; C12 token summary depth; C13 scan scopes; C14 currency
attribute removal; C15 roadmap removal; C16 screenshot ban. Until
ratified, appliers implement the side taken here and record any
divergence in the apply record.

---

## 13. Phase 3 order for this slice

1. Generator and marker contract, with determinism check, before
   any README rewrite, so the rewrite lands generated.
2. Logo SVG generation from canonical path data and token values.
3. README rewrite against sections 3-4, closing defects D1-D14 in
   the same change; badges, emoji example, and roadmap deleted,
   not left for a later pass.
4. docs/README.md, redesign README labelling, migration guide
   intro, CONTRIBUTING.md, and guides only as each is complete.
5. Documentation checks wired into CI: regenerate-and-diff, link
   check, emoji scope, banned-copy scope, structure checks.
6. Acceptance checks DOC-A01 to DOC-A16 reported with counts on
   the exact commit; design quality of the rendered README is the
   owner's verdict, as with the showcase.
