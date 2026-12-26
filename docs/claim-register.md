# BazaarUI claim register

Every quantitative or quality claim in `README.md` is registered
here with the evidence that backs it. A claim not in this register
does not ship in the README. Each row names the claim as the README
may state it, the gate that keeps it true, and the source or check
a reviewer opens to verify it. The design source for this register
is `docs/redesign/design/system-docs-readme.md` section 2.2; this
file is the applied register for the shipped README and extends
that table with the claims the applied README actually makes.

Gates: Generated means the number or name is emitted from a named
machine-readable source. CI-proven means a named check in
`tools/validate.mjs` or the browser check verifies the property on
every push. Authored means a fixed string (a URL, a licence line)
that is link-checked or read from its source file. Dated
measurement means a figure measured on a named tree state and
labelled as such in the README, never presented as a standing
property.

| ID | Claim as stated in README | Gate | Evidence pointer |
| --- | --- | --- | --- |
| DOC-C01 | 43 component files in 10 manifest groups, plus 29 proposed | Generated | `manifest/index.json` counts and groups; `manifest/proposed.json` entries |
| DOC-C02 | All 43 tags have an authored manifest entry | Generated | `manifest/components/*.json` file count; `manifest/index.json` counts.missingManifest is 0 |
| DOC-C03 | Each component is one self-contained file, zero dependencies, no build step | CI-proven | Validator zero-import and one-tag-per-file checks in `tools/validate.mjs` |
| DOC-C04 | Including a file twice is harmless | CI-proven | Duplicate-registration guard `customElements.get` check in each component file, scanned by the validator |
| DOC-C05 | Works in a plain HTML page and inside any framework that renders HTML; no framework named | CI-proven | Standard custom elements plus the standalone single-file fixture in the browser check; no framework fixture exists, so none is named |
| DOC-C06 | Prices in taka (BDT) by default; money is integer poisha with a `-poisha` or `Poisha` suffix | Generated | Money attribute types in `manifest/components/*.json`; `manifest/numerals.json` |
| DOC-C07 | Percent and save figures derive only from a `lowest-30d` reference | CI-proven | Price claim-gating checks in the validator; canonical example in `manifest/components/product-card.json` |
| DOC-C08 | Quick-start example values are fictional demo data | Generated | Example block emitted from `manifest/components/product-card.json` example entry, disclosure line adjacent |
| DOC-C09 | API reference names 2,343 declared attributes and 140 declared events across 43 tags | Generated | Counted from `manifest/components/*.json` at generation, gallery included from its own manifest entry |
| DOC-C10 | Every declared attribute and event name appears verbatim in the README | CI-proven | Validator rule BZV-API-006 over `manifest/components/*.json` |
| DOC-C11 | Themed through `--bz-*` CSS custom properties, including dark mode; `theme` attribute selects the standalone scheme | Generated | Token alias blocks in component files; `manifest/tokens.json`; validator token checks |
| DOC-C12 | 41 colour tokens, 8 non-colour families, 49 of 52 semantic slots spent | Generated | `manifest/tokens.json` budget block and family member counts |
| DOC-C13 | Explicit theme attribute does not override host-set `--bz-*` tokens on ancestors | Authored, recorded limit | `docs/redesign/apply-rulings.md` R-02 |
| DOC-C14 | Events are `bz-<entity>-<verb>`, bubble, are composed, payloads identity-first on `event.detail` | Generated | `manifest/events.json` grammar and inventory; per-component event declarations |
| DOC-C15 | Never-log events are marked in the API reference | Generated | `neverLog` flags in `manifest/components/*.json`, emitted beside each event name |
| DOC-C16 | 177 icon keys in 185 registry entries, custom-drawn inline SVG, right-to-left flip decision per entry | Generated | `manifest/icons.json` counts and flip registry |
| DOC-C17 | 4 icon entries are composition keys with no standalone body and render the generic fallback alone | Generated | `manifest/icons.json` missingBodies notes |
| DOC-C18 | Zero emoji in the library, the showcase, and the README | CI-proven | Validator EMO rule family over product, showcase, and README |
| DOC-C19 | Bangla strings are drafted, not speaker-reviewed; `BN_REVIEWED = false`; labelled English fallback | CI-proven | `BN_REVIEWED` declaration in each redesigned component; validator strings checks; summary line "strings catalogs unreviewed" |
| DOC-C20 | Numeral defaults per surface class; Asia/Dhaka timezone; one currency, no conversion | Generated | `manifest/numerals.json`; numerals design spec as recorded there |
| DOC-C21 | Right-to-left layout is a test mode, not a locale; no Arabic or Urdu catalog | Authored, recorded non-claim | Numerals and localisation design record; showcase toggle labelling |
| DOC-C22 | Accessibility practices listed (44px targets, focus indicator, keyboard operation, colour never the only signal, contrast pairs computed, reduced motion, live regions) | CI-proven | Validator A11Y and layout rule families; browser-check geometry and interaction assertions; contrast pair table in the validator summary |
| DOC-C23 | No accessibility conformance level is claimed; known limits live in manifest `knownLimits` entries | Generated | Absence of conformance wording in README, checked by validator COPY constructions; `knownLimits` arrays in `manifest/components/*.json` |
| DOC-C24 | Simulated colour-vision exceptions exist for a small number of dark-theme sale and focus pairs | Authored, recorded limit | `docs/redesign/apply-rulings.md` R-19 |
| DOC-C25 | CI exercises headless Chromium only, at 390x844 and 1440x900, with the assertion classes listed | Generated | `.github/workflows/ci.yml` browser-check job; `tools/browser-check.mjs` viewport table |
| DOC-C26 | Other browser engines are unverified until they join the CI matrix | Authored, bounded expectation | Same evidence as DOC-C25; the sentence is the one sanctioned expectation, bounded by "unverified" |
| DOC-C27 | Components collect nothing, make no network requests of their own, set no cookies, write no storage | CI-proven | Validator banned-API and external-resource checks; `docs/privacy.md` contract and its exact-wording block, reproduced verbatim in the README |
| DOC-C28 | The showcase stores exactly five preference keys, written only on a toggle change, no analytics, no cookies | CI-proven | Storage inventory in `docs/privacy.md`; validator storage-key checks over the showcase |
| DOC-C29 | CI runs three jobs with the names and duties listed; Pages deploys from main after validation, then verifies the live site | Authored against workflow files | `.github/workflows/ci.yml` and `.github/workflows/pages.yml` job names, reviewed in the same diff |
| DOC-C30 | Playwright is a pinned devDependency for CI; consumers install nothing | Generated | `package.json` devDependencies and private flag |
| DOC-C31 | Library measured at 655,515 gzip bytes total on 2026-12-25 across all 42 component files including the gallery replacement; caps are measured size plus headroom | Dated measurement | Validator size summary on that tree; `docs/redesign/apply-rulings.md` R-01 and R-28 for the cap rule and re-ratification. The README labels the figure dated and points at the size report job for any commit |
| DOC-C32 | Repository layout tree | Generated | Directory listing of the tree at generation, filtered to the layout the README names |
| DOC-C33 | Showcase URL and CI runs URL | Authored, link-checked | The two allowlisted external URLs at the top of the README; liveness is a scheduled check, not a README claim |
| DOC-C34 | MIT licence, copyright 2026 turjaun985123 | Generated | First lines of `LICENSE` |
| DOC-C35 | Package version is `0.2.0`, private, redesign released as `v0.2.0` on 2026-12-26 | Generated | `package.json` version and private fields; `CHANGELOG.md` 0.2.0 section |
| DOC-C36 | Proposed components have no file, no import snippet, and no live demo | Generated | `manifest/proposed.json` entries carry no file; showcase routes carry no proposed detail route |
| DOC-C37 | No data defaults; absent or invalid data renders the declared empty, unavailable, or degraded state | CI-proven | Validator default-kind checks over manifest defaults; per-component invalidBehaviour declarations |
| DOC-C39 | Category rail design variants keep the tile, chip and list contract; a discount badge renders only in deal-machine with percent and as-of date | CI-proven | Browser-check design-variant phase in `tools/browser-check.mjs`; manifest variant enum and items schema in `manifest/components/category-rail.json`; ruling R-31 |
| DOC-C40 | Design variants on every component keep the default design and the full API contract; variant colour lives only in private aliases under R-30/R-32 | CI-proven | Browser-check design-variant phase in `tools/browser-check.mjs`; manifest variant enums; `docs/redesign/variant-program.md` |
| DOC-C38 | Controlled state is host-owned; intent events are cancelable where the manifest marks them | Generated | `controlledBindings` and event `cancelable` flags in `manifest/components/*.json` |

| DOC-C41 | Seller and admin Tier2 components carry the eight design variants, honest host-owned data, and one checked push per component | CI-proven | Browser-check design-variant phase; `docs/redesign/variant-program.md` Tier2 checklist; ruling R-33 |

Claims deliberately absent from the README, because no gate backs
them: download, star, fork, or contributor counts; testimonials
or user logos; framework support by name; browser support beyond
the Chromium evidence table; an accessibility conformance level;
native-speaker review of Bangla strings; a release version or
date for the redesign; delivery dates for proposed components;
any size figure presented as a standing property rather than a
dated measurement.

When a README sentence changes, its register row changes in the
same diff. When a gate is removed (a check deleted, a manifest
field dropped), the sentence it backed is removed in the same
change.
