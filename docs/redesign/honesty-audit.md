# BazaarUI redesign - honesty audit A (applier seat 91)

Date: 2026-12-25. Slice: emoji and icon-glyph evidence, banned
vocabulary, external resources. Owned file: this file only.
Everything else was read, not edited. Static audit only: no build,
test suite, server, or browser. One static validator run and one
independent scan script (kept outside the repo) are the evidence
base. Codepoints are named U+XXXX; no literal glyphs are quoted.

Snapshot honesty: parallel seats were writing during this audit.
The validator run saw 235 files; the final independent scan, minutes
later, saw 239 files (docs grew 109 to 111 audit files). Counts
below name which instrument produced them. This file itself is
excluded from both counts. Blocked surfaces are counted, never
passed: `components/image-gallery.js` (seat 11), README (seat 71).

## 1. Emoji and icon-glyph evidence (independent scan)

Method: every file in the repo (239 files, 0 binary, all valid
UTF-8) classified as components-41 (the 41 redesigned components),
image-gallery-legacy, showcase (showcase/ plus index.html, 25
files), manifest (47), docs (111), tools (7), README (1), workflows
(2), root-other (4). Every non-ASCII codepoint was categorised:
pictograph/icon-glyph (U+1F000-U+1FAFF, U+2600-U+27BF,
U+2300-U+23FF, U+2B00-U+2BFF, U+25A0-U+25FF, arrows
U+2190-U+21FF, and the validator backstop singles), emoji-sequence
(variation selectors, skin tones, regional indicators, keycap,
tag characters), bullet U+2022, section sign U+00A7, fullwidth
ASCII, Cyrillic/Greek confusables, fold-digit literals
(U+0660-U+0669, U+06F0-U+06F9, U+FF10-U+FF19), NBSP, allowlisted
typography, quotes, zero-width, Bangla block U+0980-U+09FF, danda
U+0964/U+0965, other.

### 1.1 Raw hits by class

| Class | Pictograph | Emoji-seq | Bullet | Fold-digit literal | Section | Other |
|---|---|---|---|---|---|---|
| components-41 | 0 | 0 | 0 | 0 | 0 | 0 |
| image-gallery-legacy | 0 | 0 | 0 | 0 | 0 | 0 |
| showcase | 0 | 0 | 0 | 2 | 0 | 0 |
| manifest | 0 | 0 | 0 | 0 | 0 | 60 |
| docs | 0 | 0 | 0 | 0 | 84 | 0 |
| tools | 0 | 0 | 0 | 0 | 0 | 0 |
| README | 6 | 1 | 0 | 0 | 0 | 0 |
| workflows, root-other | 0 | 0 | 0 | 0 | 0 | 0 |

Detail of every flagged raw hit:

- README (seat 71, blocked, counted not passed): 7 banned glyph
  hits. U+1F6CD plus U+FE0F at line 65, U+1F3A7 line 66, U+1F455
  line 67, all inside a category-rail example `icon` attribute
  teaching emoji-as-icon usage; U+2192 x3 at line 131 in the
  component table. The validator reports only 4 of the 7 because
  it deduplicates identical rule-plus-codepoint per file per layer
  (the three arrows collapse to one line, count=1). Exact count
  is 7.
- showcase fold-digit literals x2: `showcase/pages/search.js:53`
  raw U+FF10-U+FF19 range in a digit-fold regex. Code, not copy,
  but the raw form breaks the R-10 escaped canonical form; the
  validator flags both (BZV-EMO-005). Owner: search page seat.
- manifest other x60: U+3002 (ideographic full stop) x60 in
  `manifest/components/quantity-stepper.json`, used as Bangla
  sentence punctuation in generated bn descriptions where danda
  U+0964 or a full stop belongs. The validator misses all 60: its
  backstop set includes U+3030 and U+303D but not U+3002, and the
  codepoint is not Extended_Pictographic. Validator blind spot,
  owner defect-fix seats; data owner manifest generation.
- docs section sign U+00A7 x84 in two design specs
  (component-search-bar 24, radius-shadow-elevation 60).
  Docs-design class is relaxed for this glyph by spec; recorded,
  not a product defect.
- Fullwidth ASCII, raw confusables, NBSP: 0 in every class.

### 1.2 Allowlisted typography and Bangla (context checked)

Allowlisted typography totals: components-41 233 (em dash U+2014
x104, middot U+00B7 x92, en dash U+2013 x16, ellipsis U+2026 x13,
minus U+2212 x6, times U+00D7 x2), showcase 163, manifest 86,
docs 3338, README 16, image-gallery 1. Bangla block totals:
components-41 22625 (taka U+09F3 x35), showcase 20025 (taka x4),
manifest 330050, docs 11081 (taka x354), tools 695, README 2
(both taka). Danda U+0964: components 360, showcase 283, manifest
10882, docs 53. Zero-width: components x4, all one regex class at
`components/market-footer.js:225` (the claim normaliser naming
what it strips); showcase x1, a ZWNJ inside Bangla text in
index.html. Curly quotes: showcase x18, docs x4. Angle quotes
U+2039/U+203A: image-gallery x1 each, see 1.3.

Spot-verified contexts (independent predicates, then read by
eye): taka sits adjacent to digits, placeholders, or inside
amount regexes; middot and dashes are separators between words,
placeholders, or join/concat operands; danda closes Bangla
strings. The validator's narrower context predicate still flags
12 BZV-EMO-001 lines (components 3: flash-sale-countdown danda
after a template placeholder, promo-banner middot in a Bangla
sponsored string, toast-stack times as a count badge; showcase
6; README 3). Read individually, 11 of 12 are legitimate
typography in template contexts the predicate cannot see; the
toast-stack U+00D7 count badge is the one worth an owner look
(times sign doing badge duty, though paired with a count).
These are predicate-correction candidates for defect-fix seats,
in the same family as R-11 to R-20, not emoji defects.

### 1.3 Sole-content glyph duty and CSS content

Independent sole-content scan (button/a/span/li/td/div/p/bdi with
1-2 non-space characters, taka span excluded): components-41
31 R-06 passes (aria-hidden or paired screen-reader text), 0
fails. Showcase 10 passes, 1 fail:
`showcase/pages/component-detail-controls.js:355` sole em dash
in a table cell without aria-hidden or paired text (validator
BZV-EMO-006 agrees; owner detail-controls seat).
Image-gallery 2 fails: U+2039 and U+203A as sole content of the
prev/next buttons at lines 147-148, angle quotes doing icon duty
with aria-labels but no SVG. The validator misses both because
its sole-content glyph-duty set does not include U+2039/U+203A.
Second validator blind spot. CSS `content:` non-ASCII glyphs:
0 in every class.

So the blocked image-gallery file, counted separately and never
passed: 0 raw pictographs, but 2 icon-duty glyphs, 1 data URI
(section 3), 1 literal script-src example the validator reads as
a subresource. It is not clean; it is differently dirty.

### 1.4 Decoded layers (spot-verified independently)

- JS escapes: components-41 405 total, 339 non-ASCII, all
  accounted for: digit-fold range endpoints x240 (40 carrier
  components x 6 escapes: U+0660, U+0669, U+06F0, U+06F9,
  U+FF10, U+FF19, the R-10 canonical escaped form), Bangla digit
  endpoints x80, taka x5, zero-width x7 (normaliser classes),
  Bangla block endpoints x4, minus x1, combining-mark range
  U+0300/U+036F x2. Zero pictograph escapes in components.
  Showcase 25 escapes, 22 non-ASCII, same fold families in two
  foundations pages plus taka and zero-width; the validator
  flags the showcase fold escapes (7 BZV-EMO-005 lines across
  component-detail-controls and foundations-localisation)
  because its digit-fold allowlist context is product-class
  only. Docs 10 escapes, all in the numerals spec canonical
  bzFold text, flagged x6 by the validator: the spec's own
  canonical form fails the docs layer scan. Predicate gap,
  owner defect-fix seats. Manifest 2 escapes (em dash). Tools
  91 escapes, 85 non-ASCII: scanner range endpoints and
  self-test vectors, by design.
- HTML entities: components 156, showcase 87, image-gallery 5,
  tools 4. Named entities are only amp/lt/gt/quot plus rsquo x2
  in showcase. Numeric entities: 0 anywhere. No star, heart,
  check, or arrow entity smuggling.
- Percent-encoding: 77 runs total (showcase 67, components 6,
  docs 3, tools 1); decoded non-ASCII codepoints: 0. The one
  substantive percent payload is the index.html favicon data
  URI, decoded in section 3: plain SVG rect shapes, no glyph.
- CSS escapes: 0 real occurrences (3 regex false positives in
  tools). Atob: 0 in product/showcase (1 docs mention).
  String.fromCodePoint/fromCharCode: 0 in product/showcase,
  16 in tools (scanner and numerals vectors), 2 docs mentions.
- Concat-fold and base64 layers: no product/showcase surface
  found by the independent scan beyond the data URIs in
  section 3.

Validator cross-check: BZV-EMO lines 36 (001 x12, 003 x1,
005 x22, 006 x1), emojiHits counter 35 (sole-content excluded
from that counter), self-test vectors 35/35. NOT-RUN:
BZV-EMO-010 rendered DOM scan and BZV-EMO-COMMIT commit-message
scan; both need browser/CI evidence this seat cannot produce.
Rendered host-supplied text is therefore unproven by either
instrument (see 2.4).

## 2. Banned vocabulary

### 2.1 Validator COPY families, current counts

One static run, 235 files, 37285 strings scanned, 156 exempted
banned-list strings, overall gate FAIL 471 violations with 4
NOT-RUN (other families are other seats' evidence; COPY/EMO/EXT
are this slice):

| Rule | Lines | Hit count | Reading |
|---|---|---|---|
| BZV-COPY-001 | 5 | 6 | hard phrases |
| BZV-COPY-002 | 14 | 29 | constructions |
| BZV-COPY-003 | 32 | 131 | review-flag words uncovered |
| BZV-COPY-004 | 0 | 0 | decline set, pre-checked |
| BZV-COPY-005 | 13 | 124 | catalog parity |
| BZV-COPY-006 | 0 | 0 | demo-data shape/arithmetic |
| BZV-COPY-RECORD | 1 | 1 | structured-record claims |

Hard hits 35 is not 35 copy defects. Classified by reading each
line: predicate false positives awaiting the R-11 to R-17
corrections (which are granted in apply-rulings.md but not yet
in the validator: no disclosure-vocabulary allowlist, no
host-ranked "Best saving for this cart" allowlist entry, no
record-context label handling) account for the market-footer
kind labels ("Buyer protection", "Warranty" as claim-kind
headings beside structured fields), coupon-box best-saving,
promo-banner no-cap/stackable composed claim lines, pattern
pages A67 template matches, and the localisation page discussing
the lowest-price rule. Genuine authored-copy findings: search-bar
default "Trending" heading label (A18, needs source/updated-at
or a neutral default), foundations-type specimen line carrying
trusted-seller/fast-delivery phrases and their Bangla equivalents
x2 (type specimen as banned-example surface, but unlabelled as
such, unlike the honesty page), OTP as a component display name
in index.html, registry, routes, and foundations-type (A08
versus component naming; coordinator ruling owed, since the tag
itself is bz-otp-input), demo.json seller-response warranty
sentence (the single COPY-RECORD hit; record lacks guarantor,
window, remedy fields). COPY-003's 131 review hits concentrate
in price-summary 16, product-card 14, cart-drawer 12,
delivery-options 11, cart-line-item 9, price-tag 9: mostly
reasoned "Free" and verified-delivery constructions the R-11
disclosure allowlist is meant to cover. Until defect-fix seats
land R-11 to R-20 in the validator, COPY counts overstate copy
defects and understate nothing; the gate cannot go green on
copy evidence alone. COPY-005: 12 components with English
catalogs and no Bangla entries, price-summary 112 keys missing
Bangla entries, 39 catalogs BN_REVIEWED=false. R-16 accepts an
absent Bangla table with labelled English fallback; partial
tables still fail, and price-summary is partial. Owner:
price-summary seat plus the 12 catalog seats.

### 2.2 Union list versus honesty spec A01-A80

Validator union inventory, counted from source: HARD_PHRASES
112 unique, BANGLA_PHRASES 16, REVIEW_WORDS 15, CONSTRUCTIONS
42 regexes, RECORD_RULES 33, decline closed set 11. A01-A80
references present in validator source: 74 of 80. The six
without an explicit reference, checked one by one: A02 and A16
are covered by phrase entries (almost-there family; one-size-
fits-all with hyphen normalisation). A44 (shield/seal/award
glyph adjacency to incomplete claims) is not implemented: no
shield logic exists in the validator. A58 is partial: COPY-004
checks decline-labelled catalog keys against the closed set,
but does not enumerate toast, empty, error, promo-dismiss, and
checkout-optional decline surfaces. A64 is partial: COPY-004
flags literal checked checkboxes in templates (product always,
showcase in consent/add-on keyword scope), but a host-set
checked property or a fixture default-true field is not static
evidence it can see. A72 (typed numerals in showcase/README
authored prose outside generated blocks) is not implemented.
Normalisation A75-A78 is implemented: NFKC, a 14-entry
confusable map, repeated-letter and single-letter-spacing
collapse, inserted-qualifier construction. A79/A80 are seed
lists only (5 synonym phrases, 3 Banglish phrases), explicitly
reviewer-owned and incomplete. A73/A74 Bangla coverage is
partial in a stronger sense: see 2.7.

### 2.3 Runtime BANNED constants inventory

Exactly 3 of 41 redesigned components reject banned vocabulary
at runtime, plus the honesty showcase page displaying examples:

- market-footer: BANNED 45 entries (23 English, 22 Bangla),
  normalised matching, applied to claim fields, payment labels,
  and notes. The canonical list.
- seller-card: BANNED 15 English entries, applied to trust
  claim fields and honour name/source, plus a top-seller rule.
  Missing 9 of the footer's English entries (genuine guaranteed,
  secure checkout, safe payments, hassle-free returns, 100%
  authentic, 100% original, authenticity guaranteed, trusted by
  thousands, cod everywhere), all 22 Bangla entries, and adds
  best seller, which the footer lacks.
- promo-banner: BANNED regex, 20 urgency alternatives, plus a
  NUMBER_CLAIM regex; applied to headline, sponsor, and label
  fields. A different vocabulary (urgency, per R-12) but stored
  under the same constant name.
- foundations-honesty page: 7 labelled example groups,
  allowlisted in the validator as banned examples.

Validator PAT-003 already reports the drift: promo-banner and
seller-card banned-copy hashes differ from the canonical
market-footer hash (2 violations). R-12 allows distinct named
rejection vocabularies, but these three share one name with
three contents; either rename per vocabulary or unify. Owner:
defect-fix seats with the three component owners.

### 2.4 Host free-text surfaces unscanned (named)

The validator scans authored strings. It does not scan, and
mostly cannot scan, host-supplied runtime text. Named surfaces:

- Label-override attributes: 761 distinct observed attribute
  names across the 33 components with extractable attribute
  lists, a large share of them label-*, *-label, heading, name,
  title, reason, and note free-text overrides. A host can put
  any banned phrase in any of them; only market-footer,
  seller-card, and promo-banner reject claim vocabulary, and
  only in their claim fields, not their label overrides.
- JSON property surfaces: seller, claims, payments, fees,
  discounts, products, reviews, questions, answers, addresses.
  COPY-RECORD judges only showcase/data/demo.json and manifest
  example objects; production host records are never seen.
- Manifest component JSON is excluded from COPY scanning
  entirely (only its example objects reach COPY-RECORD), and
  showcase/data/search-index.json, icons.json, tokens.json are
  excluded as generated data.
- Slots: host light-DOM content (assurance, actions, media,
  and similar named slots) renders unscanned by construction.
- Image and link URLs bound from host data (section 3): alt
  text, avatar, logo, product image sources.
- Emoji in host text: BZV-EMO-010 rendered scan is NOT-RUN;
  no component strips pictographs from host strings at runtime
  that this audit found. Zero-emoji is proven for authored
  source, not for rendered host data.

This is a structural limit of a component library, not a
defect list; it must be stated wherever zero-emoji or
no-dark-pattern claims are made about rendered pages.

### 2.5 Struck-MRP saving implication

Percent and save lines are correctly gated everywhere checked:
price-tag, product-card, and cart-line-item generate percent or
save only for reference-kind lowest-30d (floored, capped 99,
card chip suppressed below 5 percent), MRP and previous render
labelled, previous requires a date in price-tag. The implication
gap from audit section 2.2 (G06) is still present and now
inconsistent across components: product-card strikes the
reference amount for every kind including MRP
(`components/product-card.js:616`, an s element), cart-line-item
strikes MRP and previous but not lowest-30d
(`components/cart-line-item.js:334`), price-tag strikes no
reference kind (only the changed-state previous amount, which
is a real price change, labelled). A struck MRP beside a lower
price reads as a saving no arithmetic line states. One ruling
should settle struck-reference policy library-wide; owners
product-card and cart-line-item seats, coordinator to rule.

### 2.6 Trust limit-shape

Market-footer is the strong form: at most 3 claims, closed kind
enum, guarantor/scope/limit/remedy/policyLabel/policyHref all
required, length caps, banned-vocabulary scan on every field,
claim verbs rejected inside policyLabel, limit must contain a
digit or a bound word (English and Bangla bound words), deferral
limits ("terms apply", "see policy") rejected, validUntil must
not be expired against asOf when present. Residual weakness:
limit is still free text, so a bound word alone passes; scope
and remedy quality are host-attested; validUntil is optional,
so a claim with no expiry renders indefinitely.
Seller-card trustClaim has the same required fields and caps
but none of the shape checks: no limit bound-word test, no
policyLabel claim-verb test, no validUntil field at all. The
same claim record is judged by two standards depending on which
component renders it. Owner: seller-card seat, align to footer
shape or record why not.

### 2.7 Paid add-ons opt-in schema; Bangla banned partiality

Paid add-ons: no shipped component offers a paid add-on
control. The only schema trace is price-summary fee kinds
(cod, payment, service, wrap, installation, other) with state
exact/free/pending, exact requires amount above zero, free
requires a reason, and the ledger must recompute to the total.
There is no opt-in, selected-by, or consent field: a host can
present an exact gift-wrap or installation fee with no record
that the buyer chose it, and the component will ledger it.
COPY-004's pre-checked rule has no add-on checkbox to judge.
If add-on selection is ever added, the opt-in state field must
be part of the schema from the first version; today the honest
statement is that add-on consent is entirely host-side and
unrepresented. Fee label is also host free text, unscanned.

Bangla banned list: validator BANGLA_PHRASES has 16 entries,
all trust/footer family, all drafted and unreviewed (the
validator prints the count every run). It is a strict subset of
market-footer's 22 Bangla entries; missing 6, including the
100-percent-safe and 100-percent-genuine Bangla forms and the
trusted-by-millions/thousands Bangla forms. Coverage against
A73/A74: urgency/scarcity Bangla equivalents 0, confirmshaming
0, coupon/chance 0, error/empty 0. With 39 of 41 catalogs
BN_REVIEWED=false and labelled English fallback rendering, the
practical exposure today is host Bangla text and the
foundations-type specimen, but the list must not be described
as Bangla coverage. It is a trust-family draft. Owner:
validator seat plus a Bangla reviewer; nobody should mark it
reviewed without one.

## 3. External-resource evidence

Independent scan, by class. Zero proof where zero is claimed:

- URLs: components-41 0 absolute URLs of any host. Showcase 2,
  both github.com navigation links (index.html, shell.js).
  README 6 (github.com x4, turjaun985123.github.io x2, badges
  and showcase link). Manifest 5: example.com x3 in order-
  timeline and payment-picker examples, facebook.com x1 and
  play.google.com x1 in market-footer example data; the
  validator flags the latter two (BZV-EXT-001) because manifest
  examples are not in its example-data context (R-13 granted,
  not yet implemented). Docs 11, all example domains, w3.org
  namespace mentions, github.io, github.com. Image-gallery 1
  w3.org SVG namespace. No CDN host, font host, image host,
  analytics, or framework host appears in any class.
- Fonts: @font-face 0 and @import 0 in components and showcase
  (docs 5/1 mentions, tools 2/2 scanner patterns). Font-family
  declarations: components 52, showcase 54, image-gallery 1;
  every value is a var(--_font) style alias, a system stack
  (system-ui, Segoe UI, Roboto, ui-monospace and similar), or a
  named local fallback list (Noto Sans Bengali, Hind Siliguri,
  Noto Sans, Arial). Named local fonts are not downloads; a
  host without them falls back. No webfont is fetched.
- CSS url(): components 9 matches, all false positives on
  reading (1 same-document clip-path fragment, 8 JS identifier
  shapes); showcase 0. No external or relative CSS resource.
- Subresources: script src in index.html 1, relative
  showcase/shell.js, plus 2 inline scripts. Link href 2:
  showcase/showcase.css relative, and the data-URI favicon.
  Img src literals: components 5, all bound host values
  (avatar, logo, product, thumbnail sources); image-gallery 2
  bound. Attr-external (src/href/poster/action with absolute or
  protocol-relative value): showcase 1, the github navigation
  link; components 0. SVG image/use href: 0 anywhere.
- Imports: components 0 static and 0 dynamic. Showcase static
  5, all relative; dynamic imports relative or template-built
  from relative bases (registry component loading, page lazy
  load). Tools: node: builtins plus playwright. Package.json:
  zero runtime dependencies; playwright 1.49.1 devDependency
  only, for the CI browser check. No framework anywhere.
- Network APIs: fetch in components 0; XMLHttpRequest,
  WebSocket, EventSource, sendBeacon, importScripts, Worker,
  serviceWorker: 0 in components and showcase (docs and tools
  mentions only).
- Fetch same-origin decidability: showcase fetch sites 10, all
  decidable by inspection. Five fetch a new URL with a relative
  literal against import.meta.url (icons, routes x2,
  search-index), one fetches a relative literal
  (showcase/routes.json), four fetch a url variable assigned in
  the same scope from new URL with a relative literal or
  template (tokens, routes, product-card manifest, and
  component-detail manifest with a slug template). The slug
  template is the one non-literal segment; it resolves inside
  manifest/components/ and a hostile slug can at most 404 or
  traverse within the same origin. demo.js loadDemoData accepts
  options.url and options.fetch injection seams; all 4 callers
  pass no options, so the default same-origin demo.json is what
  ships. Validator BZV-EXT-003 agrees: 0 showcase fetch
  failures. Runtime request proof (BZV-EXT-RUNTIME) remains
  NOT-RUN without the browser check.
- Data-URI inventory, complete: image-gallery 1 real
  (data:image/svg+xml placeholder generator, line 24, validator
  BZV-EXT-004); index.html 1 real (favicon, percent-encoded SVG
  rect shapes, validator BZV-EXT-004); manifest 2 inert
  examples ("data:," in load-more and pagination-bar example
  data); docs 7 mentions in specs and this audit family; tools
  6 scanner patterns. Product components-41: 0. The favicon is
  a deliberate single-file choice that the current rule bans
  outright; coordinator ruling or replacement owed, owner
  showcase shell seat. Image-gallery's is blocked-seat legacy.

Validator EXT cross-check: BZV-EXT-001 x4 (image-gallery
script-src example, qa-item spec example.invalid URL, manifest
facebook and play.google examples), BZV-EXT-004 x2 (the two
real data URIs), allowlisted navigation URLs 22. No EXT-002,
003, 005, 006, 007, 008, 009, or 010 failures.

## 4. Findings, named with owners

1. H-A-01 README emoji example teaches the banned pattern:
   7 glyph hits, seat 71. Replace icon values with manifest
   icon keys; arrows with words or an icon.
2. H-A-02 Image-gallery icon-duty angle quotes x2 plus data
   URI, seat 11 blocked. Counted, never passed.
3. H-A-03 Validator blind spots: U+3002 x60 in manifest,
   U+2039/U+203A sole-content. Defect-fix seats; manifest
   generation for the data.
4. H-A-04 Validator context predicates flag legitimate
   template typography (11 of 12 EMO-001 lines) and showcase/
   docs digit-fold escapes; R-11 to R-20 corrections granted
   but unimplemented, inflating COPY hard hits. Defect-fix
   seats. Until landed, COPY/EMO counts are upper bounds.
5. H-A-05 Runtime BANNED drift: 3 lists, 3 contents, one name;
   seller-card missing Bangla and 9 English entries.
   PAT-003 already red. Component owners plus defect-fix.
6. H-A-06 A44 and A72 unimplemented; A58 and A64 partial;
   A79/A80 seed-only. Validator seat, reviewer-owned lists.
7. H-A-07 Bangla banned list is a 16-entry trust-family draft,
   subset of the footer's 22, zero urgency/consent/chance/error
   coverage. Validator seat plus Bangla reviewer.
8. H-A-08 Struck MRP/previous implication inconsistent across
   product-card, cart-line-item, price-tag. Coordinator ruling,
   then component owners.
9. H-A-09 Seller-card trust claim lacks footer limit-shape,
   policyLabel verb check, and expiry. Seller-card seat.
10. H-A-10 Paid add-on fees ledger without any opt-in field;
    consent unrepresented in schema. Price-summary seat /
    coordinator schema ruling before any add-on control ships.
11. H-A-11 Genuine copy items inside the noise: search-bar
    Trending default, foundations-type specimen phrases,
    demo.json warranty sentence, price-summary partial Bangla
    catalog (112 keys). Named component/page/data owners.
12. H-A-12 Favicon data URI versus EXT-004 hard zero.
    Coordinator ruling or shell-seat replacement.
13. H-A-13 OTP display name versus A08. Coordinator ruling;
    the tag name itself is not copy.

## 5. Honest limits

Static evidence only. Rendered DOM emoji (BZV-EMO-010),
commit-message emoji (BZV-EMO-COMMIT), and runtime request
origin (BZV-EXT-RUNTIME) are NOT-RUN and unproven here; the
browser check owns them. Host-supplied text, slots, label
overrides, and image URLs are unscanned by design and named in
2.4; zero-emoji and banned-vocabulary verdicts cover authored
source and structured demo/manifest examples, not rendered
host data. Counts are a snapshot taken while parallel seats
wrote docs; component, showcase, manifest, tools, and README
counts were stable across the two scans, docs counts moved.
Bangla judgments are structural (list membership, counts), not
linguistic review; no Bangla entry here is reviewer-approved.
The validator's overall gate is red (471 violations) mostly
outside this slice; nothing in this audit claims the gate, the
release, or any blocked seat passes.
