# BazaarUI redesign — showcase documentation search

Phase 2 design specification, designer seat 83 of 100. Design spec
only; no product code is changed by this document. This seat owns
documentation search for the showcase: one client-side search across
components, foundations, patterns, icons, and tokens — the index and
its generation, size budget and lazy load, ranking, Bangla/Banglish
synonym handling, the overlay and the `#/search?q=` page as one
implementation, the keyboard model, grouped result anatomy with
honest counts, zero-results recovery, the recent-searches decision,
and the query-in-URL rules.

Sibling seats own what this search points at and where its entry point
sits. `showcase-shell-ia.md` (seat 73) owns header placement, overlay
geometry, the route grammar, and the byte budgets; this spec builds
inside that contract and flags every place it asks the shell to move.
`showcase-components-index.md` owns the in-page component filter;
`showcase-foundations-icons.md` and `showcase-foundations-colour.md`
own their in-page filters. Those are local filters over one
collection. This spec is the only cross-collection search, and it
never replaces them (section 19, C2).

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` — Phase 1 law: search
   covers attributes, events, and Bangla/Banglish synonyms with the
   query in the URL; shell plus index at most 60KB gzip, detail route
   at most 35KB, dynamic import per component; no analytics, no
   external request; a search query is Class D sensitive transient
   data, permitted in a URL only as a documented host choice with a
   warning; honesty law (counts computed, never typed; absent is
   unknown, zero is confirmed empty, error is never rendered as
   emptiness).
2. `docs/redesign/design-integration.md` — coordinator rulings:
   canonical colour token names win; seat 85 reconciles token and
   manifest counts; audit seat 97 ratifies cross-seat conflicts.
3. `showcase-shell-ia.md` — route `#/search?q=<query>`, query cap 80
   characters, hash cap 2048 characters, search index module at most
   35KB gzip loaded when the overlay first opens or the search route
   mounts, overlay geometry, slash shortcut, focus rules on route
   change, unknown-route search suggestion.
4. `showcase-components-index.md` section 8 — component manifest
   fields, normalisation, AND across words, no fuzzy matching in the
   result set, ranking tiers, mark highlighting, replaceState
   throttling, did-you-mean in the empty state. This spec generalises
   that ranking across kinds; it does not fork it (section 5.4).
5. `showcase-foundations-icons.md` section 4 and
   `icon-manifest-contact-sheet.md` section 2 — icon manifest fields
   including `synonyms` (search data only, never a valid attribute
   value), icon ranking order, matched-synonym note, `empty-search`
   scene.
6. `showcase-foundations-colour.md` section 1.2 — token manifest
   module fields (`name`, `group`, `role`, `kind`, `status`); the
   manifest is the only showcase file permitted to contain colour
   literals, which this index therefore never copies (section 2.5).
7. `component-search-bar.md` — the product search component. Its
   combobox contract, folding-is-matching-not-display law, and
   recent/trending honesty rules are precedents. It is not reused as
   documentation chrome: shell search and the `bz-search-bar` demo
   stay visually and semantically distinct (shell section 5).
8. Foundations: `colour-light.md`, `colour-dark-cvd.md`,
   `spacing-layout.md`, `radius-shadow-elevation.md`,
   `typography.md`, `motion.md`, `focus-forced-colors.md`,
   `inputs.md`, `badges-chips.md`. This file names tokens and icon
   keys only; it restates no token value and contains no hex colour
   and no emoji anywhere.

## 0. Decisions taken in this spec

D1. **One engine, one renderer, two hosts.** A single search module
(index data, matching and ranking, result-row rendering) serves the
header overlay and the `#/search` page. The overlay is the same
grouped results, capped for speed; the page is the same grouped
results, complete and shareable. There is no second ranking, no
second row design, and no state in which the overlay and the page
disagree about what a query matches or in what order.

D2. **Client-side index only.** No external search service, no search
library, no network request per keystroke, no analytics. The index
is a generated same-origin module, lazy-loaded once, searched in
memory synchronously. Matching a few hundred entries is not a
workload that needs a service, and a service would break the Phase 1
no-external-request and Class D query rules outright.

D3. **Five kinds, grouped, group order earned by best match.**
Results group under Components, Patterns, Foundations, Icons, and
Tokens. Groups are ordered by the ranking tier of their best result,
so an exact token or icon-key match is never buried under a weaker
component match; ties fall back to journey order (Components,
Patterns, Foundations, Icons, Tokens). Within a group, tier order,
then manifest order. Every group heading carries its computed count;
the summary line carries the computed total. No count is typed.

D4. **Attributes and events are match reasons, not a sixth kind.** A
query matching `bz-otp-complete` returns the OTP component, labelled
with the matched event, and lands on its API section. The visitor
asked for a component by remembering its API; answering with a
detached event row would make them assemble the answer themselves.

D5. **No persisted recent searches. None.** No `localStorage` key, no
cookie, no in-memory list of past queries presented as history. The
empty state offers computed browse starting points instead. Rationale
in section 12; the product `bz-search-bar` recent group is a host
assertion about a shopper and does not transfer to documentation.

D6. **The query lives in the URL only where the shell already
promised it.** Typing in the overlay writes nothing to the URL;
submitting navigates to `#/search?q=<query>`. Typing on the search
page rewrites `q` by history replacement, throttled. Back never
steps through keystrokes on either surface.

D7. **Deterministic ranking, no popularity.** No click counts, no
recency boost, no personalisation, no sponsored anything. The same
query against the same index returns the same order on every device,
in every screenshot cell, forever. That reproducibility is worth
more than a relevance model nobody can audit.

D8. **Synonyms are manifest data, never generated.** Bangla and
Banglish terms come from the component manifest `keywords`, the icon
manifest `synonyms`, and the foundations, pattern, and token
manifests' keyword fields (section 2.3). The engine folds script and
digits for matching; it never transliterates, never stems, and never
invents a form a manifest did not declare.

## 1. Scope and boundaries

In scope: the index contents and generation contract, matching and
ranking across kinds, overlay behaviour inside the shell geometry,
the search page, keyboard and pointer models, result anatomy, all
states (empty query, loading, zero results, index failure), URL and
history rules, privacy, responsive, dark, forced-colors,
reduced-motion, Bangla, and RTL behaviour, accessibility semantics,
copy templates, and measurable acceptance checks.

Out of scope, owned elsewhere:

- Header entry placement, overlay outer geometry, drawer search row,
  route grammar, global preference parameters: shell seat 73. This
  spec consumes them; section 19 lists the three places it asks for
  amendments (kind parameter, foundations section parameter, slash
  precedence).
- The components-index filter, icon contact-sheet filter, and colour
  page filter: their seats. Documentation search links into those
  pages with their own `q` parameters where a result kind lives
  there (section 8.4); it does not absorb their filters.
- Manifest schemas themselves: component manifest (index seat), icon
  manifest (seat 23), token manifest (colour seat), foundations and
  pattern manifests (shell). This spec states the fields it reads
  and fails generation when they are absent (section 2.6); schema
  changes are seat 85's reconciliation.
- The `bz-search-bar` product component and the results-page pattern:
  seats 30 and the pattern seat. Product search over a merchant
  catalogue is a different problem with a host provider; nothing
  here constrains it beyond the shared honesty law.

## 2. The index: contents and generation

### 2.1 Corpus

The index contains exactly one entry per searchable thing:

| Kind | One entry per | Source manifest | Destination |
| --- | --- | --- | --- |
| `component` | component manifest entry, shipped and proposed | component manifest | detail route, or components index for proposed (8.4) |
| `pattern` | pattern manifest entry | pattern manifest | `#/patterns/<pslug>` |
| `foundation` | foundations page, plus each named section a foundations manifest declares | foundations manifest | `#/foundations/<fslug>` |
| `icon` | icon manifest entry | icon manifest | icons page with `q` and `detail` |
| `token` | token manifest entry, ratified and pending | token manifest | tokens or colour page with `q` |

Expected scale at the Phase 2 gate: roughly 72 components (32
shipped plus proposed), under 12 patterns, 8 foundations pages with
their declared sections, roughly 140 icons, and roughly 52 tokens —
under 320 entries. The design must stay correct and inside budget at
twice that (section 3.3); it is not required to scale to a corpus
this library will never have.

Foundations sections are entries only when the foundations manifest
declares them with a stable section slug and both-language titles.
The generator never scrapes headings out of page modules: a heading
that exists only in prose is findable by reading the page, and
inventing index entries from markup would drift the moment copy is
edited. A foundations page with no declared sections contributes
exactly one entry, itself.

### 2.2 Entry shape

Each generated entry carries, and only carries:

| Field | Content | Notes |
| --- | --- | --- |
| `kind` | one of the five kinds | closed set |
| `id` | stable identifier: component slug, pattern slug, foundations slug or slug/section, icon key, token name | the exact-match target |
| `title` | display title, English | rendered verbatim |
| `titleBn` | display title, Bangla | required; generation fails without it |
| `summary` | one-line purpose or role, English, at most 110 characters | same cap as the component manifest purpose |
| `summaryBn` | one-line purpose or role, Bangla | required |
| `meta` | kind-specific label data: component group and status; icon family and namespace; token group, kind, and status; pattern group | rendered as chips and meta line; also searchable |
| `terms` | search-only strings: keywords and synonyms in English, Bangla, Banglish; attribute and event names for components; group and family labels in both languages | never rendered as visible copy except the matched-term note (8.3) |
| `href` | destination hash, fully formed | generated, never assembled at runtime from parts the index does not hold |

Attribute and event names ride in `terms` with a marker distinguishing
them from keywords, because the matched-term note must say "event"
or "attribute" truthfully (section 8.3) and the destination section
depends on it. Everything else in `terms` is an undifferentiated
synonym pool.

### 2.3 What each manifest must supply

- Component manifest: the fields the index seat already requires
  (`tag`, `name`, `nameBn`, `purpose`, `purposeBn`, `group`,
  `status`, `keywords` with at least one Bangla or Banglish synonym
  where a natural one exists, `attributes`, `events`). This spec
  adds no field; it reads the same manifest the components index
  reads, so the two surfaces cannot disagree about a component.
- Icon manifest: `key`, family, namespace, `synonyms`, `usedBy`
  count for the meta line. Title is the key itself; summary is
  generated from family and namespace labels, not authored per icon,
  because 140 hand-written summaries would rot. Bangla title is the
  key (keys are Latin identifiers and stay Latin in Bangla mode,
  per the icons page); Bangla summary is the family label in Bangla.
- Token manifest: `name`, `group`, `role` with its Bangla key,
  `kind`, `status`. Keywords for tokens are derived, not authored:
  the token name split on hyphens, its group label, and its kind
  word, in both languages where labels exist. A token whose role
  text mentions a component does not thereby become that component;
  role words match at the lowest tier only (section 5.2).
- Foundations and pattern manifests: slug, both-language title,
  both-language one-line summary, and a `keywords` array under the
  same rule as components (at least two terms, at least one Bangla
  or Banglish where natural). If a manifest lacks `keywords` today,
  generation fails and names the entry; the fix is authored data,
  not a generator fallback (section 19, C5).

### 2.4 Generation

- A build-time generator under `tools/` reads the five manifests and
  writes one generated module, `showcase/search-index.js`, exporting
  the entry array and a corpus stamp (entry count per kind and a
  hash of the source manifests). The generated file is committed so
  GitHub Pages serves it with no build step, and CI regenerates and
  diffs: drift between manifests and the committed index fails the
  build, exactly as the icon manifest hash check does.
- Generation is deterministic: manifest order preserved, no
  timestamps inside the entry data, stable key order. Two runs over
  the same manifests produce byte-identical output.
- Normalised match forms are computed at generation time where they
  are pure functions of the entry (identifier variants with and
  without the `bz-` prefix and the leading dashes of a token name,
  hyphen-split words), and at load time where they are cheap
  (case-folded term lists). The query side always normalises at
  runtime (section 4.1). Precomputing everything would inflate the
  module to save microseconds nobody can measure at this corpus size.
- The generator validates as it writes (section 2.6) and refuses to
  emit a partial index. A search index that silently dropped the
  icons is worse than a red build.

### 2.5 What the index must never contain

- Colour literals or token values. Token entries carry name, group,
  kind, role, and status only. The token manifest is the one file
  permitted colour literals; copying values into the index would
  create a second, drifting copy and break the colour seat's
  validator rule. A visitor searching a literal value finds nothing,
  correctly: values are not identifiers, and the colour page is
  where values live.
- Icon SVG bodies, component snippets, demo data, preset data, or
  any fixture content. Search finds documentation, not demo fiction;
  a query matching only demo data must return zero results, not a
  component that happens to demo that word.
- Hand-typed counts, rankings, popularity weights, or curated
  boosts. If a number appears in search UI, it was computed from the
  index at render.
- Anything fetched, phoned home, or personalised. The index is the
  same bytes for every visitor.

### 2.6 Generation validation

The generator fails the build when: an entry lacks a Bangla title or
summary; a component or pattern lacks keywords; two entries share
kind and id; an `href` does not resolve against the route grammar
and the manifests (a component href naming an unregistered slug, an
icon href naming an unregistered key); a term equals another entry's
exact identifier within the same kind (a synonym that shadows a real
key, already banned for icons, extended to all kinds); or the
generated module exceeds the size budget in section 3. Each failure
names the manifest and entry. Appliers do not hand-edit the generated
file to get green; they fix the manifest.

## 3. Size budget and lazy load

### 3.1 Budget

The shell budgets the search index module at most 35KB gzip, the same
rule as a route module. This spec tightens it into two numbers so
growth is visible before it is a crisis:

| Payload | Target | Hard cap |
| --- | --- | --- |
| Index data module, gzip | at most 20KB | 28KB (split trigger, 3.3) |
| Search engine and renderer code, gzip | at most 10KB | counted with data against the shell 35KB |
| Data plus code combined, gzip | at most 28KB | 35KB, the shell cap |

Estimated data at gate scale: 72 components at roughly 260 bytes of
entry data, 140 icons at roughly 90 bytes, 52 tokens at roughly 90
bytes, patterns and foundations at roughly 180 bytes each — about
42KB raw, compressing to roughly 13–16KB gzip because titles, group
labels, and href prefixes repeat. The estimate is a planning figure,
not a claim: CI measures the committed module deterministically and
the acceptance check (section 18, A2) reads the measured number.

The overlay frame (empty dialog, input, close button) is shell
markup inside the shell budget, per the shell boundary table. The
engine, renderer, and data are not: a visitor who never searches
downloads none of them. The search route's byte readout in the shell
footer reports data plus code as that route's payload, labelled gzip,
computed from CI manifest data like every other route.

### 3.2 Lazy-load triggers

The module loads exactly once per session, on the first of:

- the search overlay opening (header button, drawer row, or slash);
- the `#/search` route mounting, cold or navigated;
- pointer hover or keyboard focus resting on the header search entry
  for 120ms, or `pointerdown` on it — the shell's existing prefetch
  rule for route links, extended to the search entry.

Prefetch suppression follows the shell rule unchanged: no hover or
focus prefetch under data-saver or a 2G-class connection; explicit
opening always loads, because the visitor asked. No idle-time load,
no speculative load on home, no load because a demo contains a
search bar. Once loaded, the module stays for the session; closing
the overlay unmounts its DOM and listeners, never the index.

### 3.3 Split trigger

If measured data gzip exceeds 28KB, the index splits by kind into
two chunks — components, patterns, and foundations in one; icons and
tokens in the other — imported in parallel on the same triggers and
merged before the first result renders. It remains one logical index
with one ranking; the split is a transport detail the visitor never
sees, and partial results from one chunk are never rendered as if
complete. Below the trigger, one chunk: two requests to save bytes
nobody is spending yet is complexity without a customer. Seat 85
owns the measurement and ratifies the trigger value (section 19, C6).

### 3.4 Load behaviour

- Opening the overlay never waits for the index. The dialog opens,
  the input takes focus, and typing works immediately; a query typed
  before the index arrives is applied the moment it lands, with no
  retyping and no caret movement.
- A loading indicator appears only if loading exceeds 150ms (the
  shell skeleton rule): three reserved-height skeleton rows at the
  result-row geometry of section 8.1, `aria-hidden`, with a polite
  "Loading search index" status. Faster loads swap directly; no
  skeleton flash.
- On the search page the same rule holds, with the heading and input
  present from the first frame so focus and title are correct during
  load.
- Failure (chunk 404, parse error, offline mid-load) renders the
  error state of section 11.4 with a Retry action that re-imports.
  The typed query survives. Failure is never rendered as zero
  results.

## 4. Normalisation and synonym handling

### 4.1 Normalisation

Applied identically to the query and to indexed text, extending the
components-index normalisation to all kinds:

1. Unicode NFC.
2. Case-fold (Latin and any cased script; Bangla has no case).
3. Strip Latin diacritics (a query typed with an accent matches the
   unaccented term and the reverse).
4. Hyphens, underscores, slashes, and dots become spaces; repeated
   whitespace collapses; leading and trailing whitespace trims. So
   `cat grocery`, `cat-grocery`, and `cat_grocery` are one query,
   and a token name typed with or without its dashes resolves.
5. Identifier prefixes are optional at match time: a leading `bz-`
   or `bz ` on a component identifier, and leading dashes on a token
   name, are stripped for the exact-identifier comparison only. The
   typed text is never rewritten in the input.
6. Bengali digits fold to Latin digits for matching, and Latin
   digits match Bengali-digit terms through the same fold. Typed
   digits stay as typed in the input and the URL; folding is a
   matching service, not a display rewrite (the `bz-search-bar`
   law).
7. Zero-width joiner and non-joiner are removed for matching only,
   on both sides, so a Bangla word typed with or without the joiner
   a keyboard may or may not insert still matches. Display text is
   never altered.

No stemming in any language, no transliteration generation, no
edit-distance matching inside the result set. A wrong stem or a
generated transliteration silently hides or invents a match; the
empty state's did-you-mean (section 11.3) is where near-misses are
surfaced, visibly, as a question.

### 4.2 Bangla and Banglish synonyms

- Synonyms are authored manifest data (section 2.3): Bangla script
  terms, Banglish transliterations, and English alternates, reviewed
  by a Bangla speaker like every other Bangla string in the shell.
  The engine's whole job is to match them; it contributes no
  vocabulary of its own.
- Both languages are searched in both UI modes. Switching the shell
  to Bangla never makes the English catalogue unfindable, and the
  reverse. Result titles render in the UI language; a match that
  fell in the other language is explained by the matched-term note
  (section 8.3), never by silently switching the row's language.
- A synonym is search data only. It is never rendered as a name, a
  tag, an icon key, or a token name, and the matched-term note labels
  it as a matched term so nobody copies a synonym into an attribute
  expecting it to work — the icon manifest's existing law, extended
  to every kind.
- Coverage honesty: where a natural Bangla or Banglish synonym
  exists, the manifest carries it (the index seat's keyword rule).
  Where none exists, the entry simply has fewer terms; the generator
  does not invent one and the UI does not apologise per entry. The
  zero-results recovery (section 11.3) is the honest surface for a
  vocabulary gap, and its browse links do not depend on vocabulary.

### 4.3 Query shape

- Multi-word queries are AND across words: every query word must
  match somewhere in the entry, in any field, in any order. Word
  order matters only for the phrase bonus in ranking (section 5.3).
- One character is a valid query. There is no minimum-length nag;
  a single letter returns a large, honestly counted result set,
  capped in the overlay and paged on the page (sections 6.3, 7.3).
- The query cap is 80 grapheme clusters (the shell's 80-character
  rule, counted grapheme-safely so a Bangla conjunct is never split
  by the cap). Typing past the cap is allowed in the input; matching
  and the URL use the first 80 clusters, and a note under the input
  says so while the excess exists (section 11.5). Silent truncation
  of typed text is banned; stated truncation is a contract.

## 5. Ranking

### 5.1 Principles

Ranking is a pure function of the query and the index: deterministic,
explainable per row by its matched-term note, and identical in the
overlay and on the page. No popularity, recency, click, or
personalisation signal exists to argue about.

### 5.2 Tiers

Each entry that matches is placed in the strongest tier any of its
fields earns. For a multi-word query, each word earns its own tier
against the entry and the entry's tier is the weakest word's tier —
one strong word does not drag a barely-matching entry up the list.

| Tier | Match |
| --- | --- |
| T0 | Exact identifier: component slug or tag, pattern slug, foundations slug, icon key, token name — prefixes optional per 4.1 |
| T1 | Identifier prefix, or exact full title in either language |
| T2 | Title prefix, or exact title word in either language |
| T3 | Exact synonym or keyword (English, Bangla, Banglish), or exact attribute or event name |
| T4 | Title substring, synonym or keyword prefix, attribute or event prefix |
| T5 | Exact word in summary, role, group, family, namespace, or kind label, in either language |
| T6 | Substring anywhere else: summary substring, synonym substring, meta substring |

A query word matches a field word exactly, as a prefix, or as a
substring, in that strength order, and the tier table already prices
that in: exact beats prefix beats substring at every field level.

### 5.3 Ordering within and across tiers

1. Tier, strongest first.
2. Phrase bonus: an entry whose title or identifier contains the
   whole normalised query as a contiguous phrase sorts ahead of
   same-tier entries that match word-by-word only. The bonus never
   crosses a tier boundary.
3. Shipped before proposed, ratified before pending, within the same
   tier and phrase class: the usable thing first, with the status
   chip saying why its neighbour is second. Status never demotes
   across tiers — an exact proposed match still beats a substring
   shipped match, because the visitor named it.
4. Manifest order (journey order for components: group order, then
   registry order; family order for icons; group order for tokens).

Group order on screen is derived, not fixed: groups sort by the tier
of their best entry, then by the journey order Components, Patterns,
Foundations, Icons, Tokens. A group with no matches does not render
at all — no empty group headings, in the overlay or on the page, so
heading navigation never lands on a void and counts never need a
zero explained.

### 5.4 Relationship to sibling rankings

The components index ranks exact tag, name prefix, name word,
keyword, attribute or event, purpose. The icons page ranks exact
key, key prefix, key substring, synonym exact, synonym substring,
family word. The tier table above is the union of the two, with
title standing for name and identifier standing for tag and key, so
a query typed into documentation search and the same query typed
into the components index order the components the same way. Where
the union forced a choice — attribute and event exact sharing T3
with keyword exact, following the index seat; identifier substring
folded into T4 title substring rather than the icons page's higher
slot — the side taken is recorded in section 19, C3, for audit
ratification. Local filters keep their own code; only the order is
shared, and the acceptance checks pin the shared order with fixture
queries (section 18, A5).

### 5.5 Highlighting

Matched text is highlighted with `mark` where the match falls in
visible row text (title, identifier, summary): ground
`--bz-warning-tint`, ink `--bz-text`, no weight change, radius
`--bz-radius-xs`. Highlight ranges are grapheme-safe; a range that
would split a Bangla conjunct widens to the cluster boundary. A
match that fell in a synonym, the other language, or an attribute or
event highlights nothing and is explained by the matched-term note
instead — the engine never guesses a range it cannot map. In forced
colors, `mark` maps to Highlight ground with HighlightText ink.
Highlighting is presentation only; accessible names always use the
plain text.

## 6. The overlay

### 6.1 Frame

The shell owns the frame: modal dialog, inline size
`min(640px, calc(100vw - 32px))`, block-start offset 96px at 768 and
up, full-height sheet below 768 with safe-area padding, radius
`--bz-radius-lg` (sheet radius below 768), scrim `--bz-scrim`, close
button 44x44 with the `close` icon key and accessible name "Close
search". This spec owns everything inside it:

1. Input row: `search` icon key at 20px, decorative, at inline-start
   inset `--bz-space-5` (12px); input block size 52px, type role
   body-lg, fill `--bz-surface-inset`, border 1px
   `--bz-border-strong`, radius `--bz-radius-md`; clear button
   (`close` icon key, 44x44 target, accessible name "Clear search")
   at inline-end, present only when the query is non-empty. The
   input is the combobox (section 16.1).
2. Summary line: body-sm, `--bz-text-muted`, block padding
   `--bz-space-4` (8px), inline padding `--bz-space-6` (16px). The
   polite live region for result counts (section 16.3).
3. Results region: grouped rows (section 8), scrollable, max block
   size `min(60vh, 560px)` at 768 and up; below 768 it takes the
   sheet height remaining after input row, summary, and footer, so
   the on-screen keyboard shrinks the list, never the input.
4. Footer row: hairline top border `--bz-border`, block padding
   `--bz-space-4`, inline padding `--bz-space-6`. Holds the "See all
   results" action when results exceed the overlay cap (6.3), and
   the keyboard hint text ("Arrow keys to move, Enter to open,
   Escape to close") in caption role `--bz-text-muted`, shown only
   on pointer-fine devices. The hint is text, not a kbd-badge
   decoration, and it is not announced.

The dialog surface is `--bz-surface-overlay` with shadow level 2
(`--bz-shadow-2`); rows sit directly on it with hairline separators
`--bz-border` between groups, not between rows.

### 6.2 Opening, closing, focus

- Opening moves focus to the input with any retained session query
  selected (section 12.2), so typing replaces it and arrowing keeps
  it. Cold open with no retained query: empty input, empty-query
  state (section 11.1).
- Escape closes from anywhere in the dialog, including with an
  active descendant; it does not first clear the active descendant
  or the query. The shell law is one Escape, closed, focus back to
  the invoking entry point (header button, or header button again
  when invoked from the drawer). Scrim activation and the close
  button do the same. The query is retained in memory for the
  session (section 12.2); closing is not clearing.
- Selecting a result closes the dialog and navigates; focus lands on
  the destination view heading per the shell focus table, or the API
  section heading when the destination names a section.
- Route change from any other cause closes the dialog first,
  releasing inert before focus moves (shell rule).
- Focus is trapped while open, per the native dialog model. Tab
  cycles input, clear button when present, close button, and the
  footer action when present. Result rows are not tab stops; they
  are reached by arrow keys through the combobox (section 9).

### 6.3 Overlay cap

The overlay renders at most 4 rows per group and at most 12 rows
total, taking the strongest results in group order. Group headings
always show the full computed count for the group, so a heading
reading "Components (9)" above 4 rows is honest, and the footer
action reads "See all {total} results" whenever the total exceeds
the rows shown. When the total fits, there is no footer action and
the summary line says the total plainly. The cap is a rendering cap,
never a matching cap: counts, ranking, and the page all see the full
set. Arrow-key navigation moves within rendered rows only; the
"See all" action is the path to the rest, reachable by Tab and by
Enter with no active descendant (section 9).

### 6.4 What the overlay never does

It never writes the query to the URL while typing, never pushes
history, never shows recent or trending anything, never renders a
result the page would not render for the same query, and never
keeps results from a previous query on screen labelled as current:
on every keystroke the active descendant resets and rows re-render
synchronously from the in-memory index, inside one frame budget
(section 18, A9). There is no debounce; a few hundred entries do not
need one, and debounce on a local index reads as lag. Live-region
announcements are throttled (section 16.3); rendering is not.

## 7. The search page

### 7.1 Anatomy

Route `#/search`, optionally `?q=<query>` and `?kind=<kind>`
(section 10). Inside the shell content column, max inline size the
shell reading measure, in order:

1. Heading "Search documentation" (h1), and when a query is active
   a lede line naming it: "Results for {query}" with the query in
   bidi isolation. The document title stays the generic "Search
   documentation" regardless of query (section 10.4).
2. Input row: same construction as the overlay input (6.1) at block
   size 52px, full column width, with a visible label "Search
   documentation" above it on mobile and visually hidden on desktop
   where the heading labels the region. Placeholder is a hint, never
   the label: "Component, attribute, event, icon key, token, or
   keyword".
3. Kind filter chips: All, Components, Patterns, Foundations,
   Icons, Tokens — the chip construction from `badges-chips.md`,
   44px targets, single-select, each chip carrying its computed
   count under the current query. A zero-count chip remains
   selectable and leads to the zero state naming the filter, exactly
   as the components index treats zero-count group chips; disabling
   it would hide the reason. The chip row is one tab stop with arrow
   keys within.
4. Summary line: "Showing {shown} of {total} results" or, unfiltered
   and fully shown, "{total} results", with per-kind counts when a
   kind filter is active. Polite live region.
5. Grouped results: the same rows as the overlay (section 8) as
   real links in grouped lists (section 16.2), group headings as h2
   with counts.
6. Show-more action when the rendered cap (7.3) hides results, and
   the privacy note (section 12.3) in caption role at the foot.

### 7.2 Arrival and focus

- Cold load or deep link: focus untouched, browser default; the
  input is not autofocused. A shared link must land as a document,
  not as a form demanding input.
- Arrival by overlay submit (Enter with no active descendant, or
  "See all results"): focus moves to the page input with the query
  intact and caret at the end, because the visitor was mid-search
  and the page is the continuation of that act.
- Arrival by result selection never lands here; results navigate to
  their destinations.
- Back or Forward to a search entry restores query, kind filter,
  scroll position, and focus to the result link that was activated,
  per the shell history rule; if that link no longer exists under
  the restored filter, focus goes to the h1.

### 7.3 Page rendering cap

The page renders at most 60 rows initially, in group order, and the
summary always states shown against total. "Show more results"
reveals the next 60 in place, keeps focus on the button, and
announces the new shown count. There is no pagination route and no
infinite scroll: a documentation corpus of this size finishes, and
the count line proves it. The cap exists for the one-letter query,
not for normal use; a query matching more than 60 entries is a
browsing act and the kind chips are the intended narrowing tool.

### 7.4 One implementation, stated plainly

Overlay and page share: the index, normalisation, ranking, group
derivation, row rendering, matched-term notes, highlighting, empty
and zero and error states, and copy templates. They differ only in
host chrome (dialog against page), cap (12 against 60-plus), the
kind chips (page only; the overlay's job is speed, and its group
headings already carry the counts the chips would filter by), and
semantics (combobox listbox against link lists, section 16). An
applier who finds themselves writing a second matcher or a second
row has misread this spec.

## 8. Result anatomy and honest counts

### 8.1 Row geometry

One row construction everywhere:

- Min block size 56px; block padding `--bz-space-4` (8px), inline
  padding `--bz-space-6` (16px) in the overlay, `--bz-space-5`
  (12px) on the page where the column edge already provides margin.
  Rows grow with content; nothing truncates the title.
- Leading slot 40x40, radius `--bz-radius-md`, fill
  `--bz-surface-muted`, present only for icon results, holding the
  icon glyph itself at 24px in `--bz-text`. Other kinds have no
  leading slot and no placeholder box: a component row is text, and
  inventing a kind glyph per kind would spend icon vocabulary on
  decoration the kind chip already provides. Token rows show no
  swatch, because the index holds no values (section 2.5) and a
  swatch painted from anywhere else would be a second source of
  truth.
- Title line: body role, weight 600, `--bz-text`, one line with
  grapheme-safe ellipsis only past the column width, full title in
  the accessible name. Beside it, the identifier in mono caption
  role `--bz-text-muted`, bidi-isolated, LTR always: tag, icon key,
  token name, or slug. For foundations sections the identifier is
  the page slug; for patterns, the pattern slug.
- Meta line: body-sm, `--bz-text-muted`, one line, ellipsis past the
  width: summary, or the matched-term note when the match needs
  explaining (8.3), or both joined by a separator when both fit the
  contract — summary first, note second, note never dropped to keep
  summary.
- Chip cluster at inline-end: kind chip (caption role, pill radius,
  `--bz-surface-muted` fill, `--bz-text-muted` ink) naming the kind
  in words, and a status chip when status is not the plain case:
  "Proposed" for proposed components, "Pending" for pending tokens,
  "New" for components inside the index seat's 14-day window. Chips
  are text; no kind icon, no colour-only meaning.
- Trailing affordance: `arrow-right` icon key at 16px,
  `--bz-text-muted`, shown on the active or hovered row only, flip
  behaviour per the registry. It is decoration; the row is the
  target, full width, at least 56px tall, exceeding the 44px floor.

Active descendant (overlay) and keyboard focus (page) share one
visual: `--bz-primary-soft` fill, title weight 700, and a 3px
inline-start bar in `--bz-primary` inside the row radius — the shell
active-navigation construction, reused so "where am I" looks the
same everywhere in the documentation. Hover is `--bz-surface-muted`
fill with no bar. Selected is never colour alone.

### 8.2 Group headings and counts

Group heading: body-sm, weight 700, `--bz-text-muted`, uppercase
only in English (Bangla has no case and the transform is reset),
block padding `--bz-space-5` above and `--bz-space-3` below, inline
padding matching the rows. The heading text is "{Kind} ({count})"
with the count computed under the current query and, on the page,
the current kind filter. The summary line total is the sum of group
counts; if those ever disagree, that is a defect the acceptance
checks catch (section 18, A4), not a rounding choice. Counts follow
the numerals preference; identifiers never do.

### 8.3 Matched-term note

When the strongest match fell outside the visible title, identifier,
and summary — a synonym, the other language, an attribute, an event,
a group or family label — the meta line carries a note naming what
matched, from closed templates:

- "Matched keyword: {term}"
- "Matched attribute: {term}" / "Matched event: {term}"
- "Matched in Bangla: {term}" / "Matched in English: {term}" when
  the match is the other language's title or summary word.

The term renders verbatim in its own script, bidi-isolated. The note
is how ranking stays explainable: every row can answer "why am I
here" without the visitor trusting the engine. A row whose match is
visible and highlighted carries no note; noise is also a honesty
failure.

### 8.4 Destinations

| Result | Destination |
| --- | --- |
| Shipped component, title or keyword match | `#/components/<slug>` |
| Shipped component, attribute or event match | `#/components/<slug>?section=api` |
| Proposed component | `#/components?q=<tag>` — the index card, which carries the spec link and the proposed status |
| Pattern | `#/patterns/<pslug>` |
| Foundations page | `#/foundations/<fslug>` |
| Foundations section | `#/foundations/<fslug>` until the shell ratifies a section parameter (section 19, C4); the row title names the section so the landing is not a surprise |
| Icon | `#/foundations/icons?q=<key>&detail=<key>` — contact sheet filtered to the key with its detail open |
| Token | `#/foundations/tokens?q=<name>`, or the colour page equivalent if seat 85 rules tokens live there (section 19, C7) |

Destinations are generated into the index (section 2.2) and
validated against the route grammar at generation. Search never
assembles a destination at runtime, never links to a repository file
when a documentation route exists, and never links a proposed
component to a detail route that does not exist — a 404 dressed as a
result is the exact dishonesty the proposed status exists to prevent.

## 9. Keyboard model

### 9.1 The slash shortcut

Pressing `/` opens the overlay when focus is not in a text field,
textarea, select, or contenteditable, and no modifier is held. No
Ctrl or Cmd chord is claimed; browser and operating-system chords
are never intercepted. Two precedence rules keep the shortcut honest
where a page has its own search field:

- On `#/search`, `/` focuses the page input and selects its content.
  Opening a modal copy of the page the visitor is already on would
  be theatre.
- On routes with a route-local filter field (components index, icons
  contact sheet, colour page), `/` focuses that field, as those
  specs already promise. Everywhere else, `/` opens the overlay.

The shortcut is documented in the overlay footer hint, in the header
entry's keyboard hint chip (shell section 5), and on the
accessibility foundations page. It is never the only path: the
header entry is always visible and always a tab stop.

### 9.2 Overlay keys

Focus stays in the input; the active descendant moves. Navigation
never mutates the typed query (`aria-autocomplete="list"`, the
`bz-search-bar` law): arrowing changes the active descendant only,
and the input value changes only when the visitor types, clears, or
selects.

| Key | Behaviour |
| --- | --- |
| ArrowDown | Activate the next row, wrapping from last to first; from none, activate the first row |
| ArrowUp | Activate the previous row, wrapping from first to last; from none, activate the last row |
| Home / End | With an active descendant: first / last row. With none: native caret behaviour preserved |
| PageDown / PageUp | Move the active descendant by 5 rows, clamped at the ends |
| Enter | With an active descendant: open that result. With none and a non-empty query: navigate to `#/search?q=<query>`. With an empty query: nothing, and no announcement nag |
| Escape | Close the overlay, return focus to the invoking entry (6.2) |
| Tab / Shift+Tab | Cycle the dialog tab stops (6.2); the active descendant is retained but Enter after tabbing away from the input activates the focused control, not the row |
| Typing, Backspace, Delete | Native editing; active descendant resets to none; results re-render synchronously |

Enter during IME composition confirms the composition and does
nothing else; the handler checks composition state before acting,
because a Bangla IME Enter that navigates away mid-word would make
the search unusable in the language it claims to support. The same
guard applies on the page.

### 9.3 Page keys

The page input is a plain search field (section 16.2), so its keys
are the field's plus the list accelerators:

| Key | Behaviour |
| --- | --- |
| ArrowDown in input | Move focus to the first result link, or to the zero-state primary action when there are no results |
| ArrowDown / ArrowUp on a result link | Move focus to the next / previous result link across group boundaries; from the last, ArrowDown goes to the show-more action when present, else stays |
| Home / End on a result link | First / last rendered result link |
| PageDown / PageUp on a result link | Move by 5 links, clamped |
| Enter on a result link | Native link activation, including modifier-click and middle-click for new-tab behaviour the overlay cannot offer |
| Escape in input | First press clears the query and kind filter stays; second press, with an empty query, moves focus to the h1 |
| Escape elsewhere on the page | No-op. A stray keypress never destroys a composed query and filter from outside the field |
| `/` | Focus the input, select content (9.1) |

Tab order on the page: skip links, shell chrome, input, clear
button when present, kind chip row (one stop), then result links in
reading order, then show-more. Result links are all tab stops —
roving tabindex across results was rejected by the components index
for cards and is rejected here for the same reason: hiding results
from sequential navigation to save tab presses trades a known cost
for an invisible one. The arrow keys and the kind chips are the
accelerators.

### 9.4 Pointer and touch

Rows activate on click or tap across their full area. Hover sets
the hover fill but never the active descendant; pointer and keyboard
positions are independent until one of them acts. On touch, the
overlay sheet keeps the input visible above the on-screen keyboard
(6.1), rows keep their 56px floor, and no hover-only affordance
carries meaning. Long-press on a page result link offers the
browser's native link menu, because it is a link; the overlay rows
offer no long-press menu and do not pretend to.

## 10. Query in URL and history

### 10.1 Parameters

The search route recognises `q` and `kind` beyond the shell's global
preference parameters. `kind` is one of `component`, `pattern`,
`foundation`, `icon`, `token`; absent means all kinds. An invalid
`kind` value is ignored for rendering, removed by history
replacement on load, and never renders an error — the shell's rule
for invalid global values, applied locally. Duplicate keys: first
occurrence wins, per the shell grammar. Unknown keys are preserved
and ignored, per the shell grammar. Adding `kind` to the shell's
closed per-route key table is a ratification owed (section 19, C1);
until then the shell preserves it as an unknown key and this route
reads it, which the grammar already permits.

### 10.2 Writing rules

- Overlay typing writes nothing. Overlay submit pushes exactly one
  history entry: `#/search?q=<encoded query>`, preserving any global
  preference parameters already in the hash.
- Page typing rewrites `q` by history replacement, throttled to at
  most one write per 300ms, with a final write on blur and on
  submit-equivalent Enter. Keystrokes never push.
- Kind chip activation pushes one entry. Clearing the query on the
  page replaces `q` away and leaves `kind` as the visitor set it;
  clearing everything is the zero-state action's job, and it pushes.
- An empty query omits `q` entirely: `#/search`, never `#/search?q=`.
  The default kind omits `kind`. Shared links are as short as the
  state allows, per the shell preference-parameter rule.
- Encoding is percent-encoded UTF-8, spaces as `%20`, never `+` in
  the hash. A Bangla query round-trips byte-identically through
  copy, paste, and reload. Malformed percent sequences render the
  page with defaults and leave the hash in place; the shell never
  throws on a hostile hash, and neither does this route.
- The 80-cluster cap (4.3) applies to the written value. A pasted
  link whose `q` exceeds the cap renders with the capped query, the
  excess note (11.5), and a replacement write of the canonical
  capped form, so the address bar never claims a query the page is
  not running.
- The hash length cap of 2048 characters (shell grammar) bounds the
  whole link; a longer hash is the unknown-route view, not a search.

### 10.3 History behaviour

Back from a result returns to the search entry with query, kind,
scroll, and focus restored (7.2). Back from the search page returns
to wherever the visitor was before submitting, in one step, because
typing never pushed. Forward replays the same. The overlay is not a
history entry: opening and closing it leaves history untouched, and
Back while it is open closes it and navigates, per the shell route
change rule, rather than trapping the visitor in a dialog the
browser thinks is a page.

### 10.4 What the URL never carries

No query in the document title (generic title, 7.1), no query in any
analytics or beacon (none exist), no query reflected into attributes
beyond the input's own value, and no other Class D data ever: the
documentation query is the single documented exception to the URL
ban, permitted by Phase 1 as a host choice with a warning, and the
warning is the privacy note in section 12.3. A query that happens to
contain a phone number or an OTP is still just a query; search does
not detect, redact, or warn per query, because the note already
states the rule for every query and per-query detection would be a
false promise of protection.

## 11. States

### 11.1 Empty query

Overlay, cold: no result rows. A browse block instead — five
starting-point rows, one per kind, generated from the index ("Browse
components ({count})", "Browse patterns ({count})", "Browse
foundations", "Browse icons ({count})", "Browse tokens ({count})"),
each navigating to that collection's index route, arrow-key
reachable like results, plus one line of guidance: "Search by name,
tag, attribute, event, icon key, token, or keyword — in English,
Bangla, or Banglish." Counts are computed from the index; a kind
with zero entries omits its row rather than advertising an empty
collection. These are browse links, labelled as browse, never
dressed as popular or trending searches, because no such data
exists and inventing it is banned.

Page, empty query: the same browse block under the input, the kind
chips showing full-corpus counts, and the summary reading the corpus
total per kind. Arriving at `#/search` with no query is a legitimate
destination, not an error and not a dead end.

### 11.2 Results present

Grouped rows per sections 5 and 8, summary counts per 8.2, caps per
6.3 and 7.3. The summary line is the only place totals are stated,
and it states them computed. No "about N results", no rounded
counts, no count that includes rows the kind filter excluded without
saying so.

### 11.3 Zero results

Zero is a confirmed statement about the index, rendered only when
the index loaded and the query matched nothing. Construction: the
`empty-search` scene at most 120px tall in the overlay and 160px on
the page, custom SVG from the manifest, decorative; heading naming
the cause from closed templates:

- Query only: "No documentation matches {query}."
- Query plus kind filter: "No {kind} matches {query}." with the
  other kinds' counts stated when they are non-zero, because the
  answer may exist one chip away and hiding that is a false zero.

Recovery ladder, in order, each step computed and honest:

1. Did-you-mean: at most one suggestion, when a title, identifier,
   or keyword sits within edit distance 2 of a query word or shares
   its prefix. Rendered as a button, "Did you mean {name}?", which
   replaces the query. One suggestion; a list of guesses is a second
   search problem.
2. Drop-a-word: for multi-word queries, when removing one word
   yields results, a button naming the removal and the true count:
   "Try without {word} ({count} results)". Computed by actually
   running the reduced query; never estimated.
3. Clear actions: "Clear search" primary, and on the page with a
   kind filter active, "Search all kinds" secondary. Both 48px
   minimum height. Activating either keeps focus in the input
   (overlay) or moves it to the summary region with the restored
   count announced (page).
4. Browse links: the empty-query browse block (11.1), so the exit
   does not depend on vocabulary at all.

What zero results never does: auto-correct the query, show unrelated
entries as if they matched, claim a component does not exist when
only the vocabulary failed (the heading says no documentation
matches, not that the thing is absent from the library), or render
before the index has loaded.

### 11.4 Index load failure

Heading "Search could not load", one sentence stating that the
documentation index failed to load and no results can be shown, the
typed query preserved in the input, a Retry button (48px) that
re-imports the module, and the browse block below so navigation
still works. The state uses the error construction, never the
empty-state scene: error is never rendered as confirmed emptiness.
Retry success re-runs the preserved query and announces the count;
retry failure returns to this state with the query still intact.
The failure is announced politely, once, not assertively — the
visitor is typing, not being interrupted.

### 11.5 Query over the cap

When the input exceeds 80 grapheme clusters, a note under the input
in caption role `--bz-warning-text`: "Search uses the first 80
characters." Matching, counts, and the URL use the capped form; the
input keeps the full typed text so the visitor can edit it down.
The note is associated with the input by `aria-describedby` while
present and removed when the query fits again.

### 11.6 Stale and race states

There is no async result race: matching is synchronous over the
in-memory index. The only race is index arrival against typing,
handled in 3.4, and route change against a pending load: if the
visitor navigates away before the index lands, the load completes
silently into the session cache and nothing renders into the new
view. A query typed in the overlay, submitted before the index
arrived, lands on the search page in its loading state with the
query intact and resolves when the index lands.

## 12. Recent searches and privacy

### 12.1 Decision: none persisted

Documentation search keeps no recent-searches list. No
`localStorage` key, no cookie, no server record (there is no
server), no in-memory history presented back as a feature. The
reasons, in order of weight:

1. Phase 1 classifies a search query as Class D sensitive transient
   data: memory-only, never persisted. The product search-bar keeps
   recents as a host assertion under the host's own privacy policy;
   the documentation has no host and no policy to hide behind, so
   the default is the strict one.
2. The shell already ruled no recently-viewed list and no favourites;
   navigation history is the browser's. A recent-queries list is the
   same feature wearing a search costume.
3. The value is low and the substitute is honest: documentation
   queries are navigational, the browse block and kind chips cover
   the cold start, and the browser's own history and address-bar
   completion already remember `#/search?q=` visits for visitors who
   want that.
4. A shared or borrowed device must not greet the next visitor with
   the previous visitor's queries. Clearable storage still leaks
   until cleared; absence does not leak.

Trending and popular searches are likewise absent, permanently:
there is no data source, and fabricating one violates the honesty
law. Any future proposal to add recents must reopen this section
with a privacy design, not slip in as an overlay enhancement.

### 12.2 Session retention

Within one page session, the last overlay query is retained in
memory and restored, selected, on reopen (6.2). It is not a list, it
is never rendered as history, it dies on reload or navigation away
from the shell document, and the clear button destroys it
immediately. Submitting to the search page hands the query to the
URL, where the visitor can see exactly what is kept and share or
discard it deliberately.

### 12.3 The URL warning

The search page footer carries, in caption role `--bz-text-muted`,
in both languages: "Your search words are part of this page's link.
Anyone you share the link with can see them. Nothing is sent to a
server; searching happens on your device." The overlay footer hint
area carries the short form on pointer-fine devices when space
allows, and the accessibility foundations page states the full rule.
This is the documented warning Phase 1 requires for the query-in-URL
exception, placed where the sharing decision is made.

## 13. Responsive behaviour

Breakpoints follow the shell: below 768, 768 to 1023, 1024 and up.
The overlay geometry is the shell's (6.1); this section governs the
interior and the page.

- Below 768: overlay is the full-height sheet; input row pinned at
  the top with safe-area top padding, results scroll beneath, footer
  pinned at the bottom with safe-area bottom padding. Page input and
  chips stack; the chip row scrolls inline with snap, chips never
  shrinking below 44px targets; rows keep 56px floor and the chip
  cluster wraps below the title line rather than compressing it.
- 768 to 1023: overlay dialog at the 96px offset, results max block
  size `min(60vh, 560px)`. Page column is the shell content width;
  kind chips wrap to a second row only if needed.
- 1024 and up: page column is the shell reading measure inside the
  sidebar layout; no second column, no facet rail — five kinds do
  not earn a rail, and the chips already carry the counts a rail
  would repeat.
- At 320px viewport width the overlay sheet, input, clear button,
  and one result row with kind and status chips must fit with no
  horizontal scroll and no target below 44px; the identifier line
  ellipsises before any control shrinks.
- Text scaling to 200 percent: rows grow, the overlay results region
  scrolls, the input and footer stay pinned, and no row content
  clips. Fixed heights exist only as minima in this spec.
- The on-screen keyboard on mobile shrinks the results region, never
  the input row or footer; the active descendant scrolls into view
  within the region with scroll-padding equal to the row height, so
  arrowing never hides the active row behind the footer.

## 14. Dark, forced colors, reduced motion

### 14.1 Dark

All surfaces resolve through semantic tokens, so dark is the token
swap, not a second design: dialog `--bz-surface-overlay`, input
`--bz-surface-inset`, rows on the dialog surface, active row
`--bz-primary-soft` with `--bz-primary` bar, mark ground
`--bz-warning-tint` with `--bz-text` ink, chips
`--bz-surface-muted`. Icon-result glyphs render in `currentColor`
from `--bz-text`. No search-specific dark value exists; if a row
state is illegible in dark, the token pair is wrong and the colour
seats own the fix. The overlay follows the shell theme toggle
including System; it never pins its own theme.

### 14.2 Forced colors

System-colour mapping, following `focus-forced-colors.md`:

| Element | Mapping |
| --- | --- |
| Dialog and sheet | Canvas ground, CanvasText border, scrim transparent |
| Input | Field ground where provided, ButtonBorder border, CanvasText ink |
| Active descendant / focused row | Highlight ground, HighlightText ink and bar |
| Hover row | Canvas ground with CanvasText underline on the title |
| Mark highlight | Highlight ground, HighlightText ink |
| Kind and status chips | Canvas ground, CanvasText ink and border; the word carries the meaning |
| Group heading and summary | CanvasText |
| Focus ring | Highlight outer band per the focus spec |
| Icon-result glyph | CanvasText via `currentColor` |
| Empty-search scene | CanvasText strokes on Canvas; decorative, `aria-hidden` |

`forced-color-adjust: none` is banned in search chrome with no
exceptions: there is no swatch here whose literal colour is the
information (token rows carry no swatch, 8.1), so nothing needs the
exemption.

### 14.3 Reduced motion

Overlay open and close use the motion spec's dialog pattern:
transform and opacity only, duration token `--bz-duration-2`
entering and `--bz-duration-1` leaving, collapsing to instant under
the shell motion preference set to Reduce or the operating-system
reduced-motion signal. Result rows never animate in, stagger, or
cross-fade on keystroke: results are information, and animating them
per keystroke is noise with a frame budget. The active-descendant
bar does not slide between rows. Skeleton rows are static blocks, no
shimmer. End states are identical with and without motion; nothing
is communicated by movement alone.

## 15. Bangla and RTL

### 15.1 Bangla

- Every search string is a strings-catalog entry with a reviewed
  Bangla counterpart: labels, placeholders, summary templates, group
  names, kind and status words, matched-term notes, zero and error
  copy, browse rows, privacy note, live-region announcements, and
  accessible names. Templates are whole sentences with named
  placeholders; no fragment concatenation.
- Bangla line-height applies to titles, summaries, and notes; rows
  reserve the Bangla line-height in Bangla mode so switching
  language does not reflow the list under the visitor's finger.
- No uppercase transform, letter-spacing, or truncation rule from
  the Latin system applies to Bangla text. Ellipsis is grapheme-safe
  in both scripts.
- Identifiers (tags, icon keys, token names, slugs) stay Latin mono,
  bidi-isolated, in Bangla mode exactly as the icons page keeps keys
  Latin. A Bangla query matching a Latin identifier by synonym is
  explained by the matched-term note, not by transliterating the
  identifier.
- Counts follow the numerals preference (Latin or Bengali digits);
  the 80-character cap note and byte readouts follow it too.
  Identifiers and the query text itself never have digits rewritten.

### 15.2 RTL test mode

The shell RTL toggle mirrors search with logical properties
throughout: input icon at inline-start, clear button at inline-end,
active bar at inline-start, chip cluster at inline-end, drawer and
sheet anchoring per the shell. Icon flip follows the registry:
`arrow-right` flips; `search` and `close` do not. The query input is
`dir="auto"` so a Bangla or Latin query types in its own direction
inside an RTL shell; result titles and notes are bidi-isolated per
run so a Latin identifier inside a Bangla row, or the reverse, never
reorders its neighbours. ArrowUp and ArrowDown are vertical and
unaffected; there is no horizontal arrow navigation in results to
mirror. Physical left and right in search CSS is a validator failure
outside the documented allowlist, same as the shell.

## 16. Accessibility semantics

### 16.1 Overlay: combobox and listbox

The overlay implements the APG combobox pattern, the same contract
`bz-search-bar` implements, so the documentation and the product
component teach one keyboard model:

| Element | Semantics |
| --- | --- |
| Input | Native search input with `role="combobox"`, `aria-expanded` true while the dialog is open, `aria-controls` naming the listbox, `aria-autocomplete="list"`, `aria-activedescendant` present only when a row is active, `aria-describedby` naming the cap note while present |
| Results container | `role="listbox"`, accessible name "Search results", `aria-busy` true only during index load |
| Group | `role="group"` with `aria-label` equal to the visible group heading including its count; the heading element inside is presentational so it is not announced twice |
| Row | `role="option"`, stable id from kind and entry id, `aria-selected` true only for the active descendant |
| Browse rows (empty query) | Options in the same listbox under a group labelled "Browse", so arrowing works identically before and after typing |
| Zero, error, loading blocks | Outside the listbox; status text in the polite live region; recovery actions are normal tab stops after the input |
| Footer action | A real button outside the listbox |

Row accessible name template: "{title}, {kind word}, {identifier}.
{summary}" plus status word when present and the matched-term note
when present, in the UI language. Highlight markup never enters the
name. Because the overlay caps rendered rows, options carry
`aria-setsize` and `aria-posinset` against the full result total, so
a screen reader announces position in the true set, not in the
capped rendering; the summary line states the same total in words.

### 16.2 Page: search field and link lists

The page deliberately does not reuse the combobox: its results are
destinations a visitor may tab through, copy, and open in a new tab,
and a listbox option can do none of those. Instead: the input is a
plain search field with a visible or visually hidden label (7.1);
kind chips are toggle buttons with `aria-pressed`, one tab stop,
arrow keys within; each group is a `section` labelled by its h2
heading with count; results are a `ul` of `li` elements each holding
one link whose accessible name follows the same template as 16.1.
Arrow-key movement between links (9.3) is an accelerator layered on
full tabbability; it removes nothing from the tab order. The two
semantic models over one renderer are a recorded conflict with the
shell's "same results as a page" phrasing, side taken in section 19,
C8: same results, same order, same rows — semantics fitted to host.

### 16.3 Live regions and announcements

One polite `role="status"` region per surface, patched in place,
never assertive. It announces: the result total after a 600ms pause
in typing, with the final count always announced; the restored count
after clear actions; index load failure once; retry success with
the count; show-more with the new shown count. It never announces
per keystroke, never announces the active descendant (the combobox
mechanism does that), and never announces a count for a query the
visitor has already typed past. Announcement templates are whole
sentences with correct Bangla plural handling from the strings
catalog.

### 16.4 Focus visibility and targets

Every interactive element shows the double focus ring from
`focus-forced-colors.md` in its external variant, with clearance so
the ring never clips against the overlay scroll region or the page
column edge; the results region carries scroll-padding for the ring
and the active row. All targets are at least 44px; rows are at
least 56px. The clear button, close button, chips, footer action,
recovery actions, and show-more all meet the floor at every width
and text scale.

## 17. Copy templates

English source templates; every one has a reviewed Bangla counterpart
in the strings catalog with the same placeholders. Placeholders are
named; counts are computed; the query renders bidi-isolated wherever
it appears.

| Key | Template |
| --- | --- |
| search-label | Search documentation |
| search-placeholder | Component, attribute, event, icon key, token, or keyword |
| search-guidance | Search by name, tag, attribute, event, icon key, token, or keyword — in English, Bangla, or Banglish. |
| summary-total | {total} results |
| summary-shown | Showing {shown} of {total} results |
| summary-kind | {total} results in {kind}; {allTotal} in all kinds |
| group-heading | {kind} ({count}) |
| see-all | See all {total} results |
| show-more | Show more results |
| matched-keyword | Matched keyword: {term} |
| matched-attribute | Matched attribute: {term} |
| matched-event | Matched event: {term} |
| matched-bangla | Matched in Bangla: {term} |
| matched-english | Matched in English: {term} |
| browse-kind | Browse {kind} ({count}) |
| zero-query | No documentation matches {query}. |
| zero-kind | No {kind} matches {query}. |
| zero-elsewhere | {count} results in other kinds. |
| did-you-mean | Did you mean {name}? |
| drop-word | Try without {word} ({count} results) |
| clear-search | Clear search |
| search-all-kinds | Search all kinds |
| load-error-heading | Search could not load |
| load-error-body | The documentation index failed to load, so no results can be shown. Your search words are kept. |
| retry | Retry |
| loading-index | Loading search index |
| cap-note | Search uses the first 80 characters. |
| privacy-note | Your search words are part of this page's link. Anyone you share the link with can see them. Nothing is sent to a server; searching happens on your device. |
| keyboard-hint | Arrow keys to move, Enter to open, Escape to close |
| status-proposed | Proposed |
| status-pending | Pending |
| status-new | New |

Singular forms are separate templates selected by count, in both
languages; no template appends a plural letter to a computed count.

## 18. Acceptance checks

Measurable, in CI browser-check and the validator unless stated.
Each check names its fixture; a check that cannot fail is not a
check.

- A1. Generation: regenerating the index from the manifests produces
  a byte-identical module to the committed one. Removing a Bangla
  title, a keyword array, or renaming an icon key in a fixture
  manifest makes generation fail naming the entry. Adding a fixture
  entry to any manifest adds exactly one search result for its
  identifier with zero search-code edits.
- A2. Budget: measured gzip of the index data module is at most
  20KB at gate scale and never above the 28KB split trigger without
  the split in place; data plus engine plus renderer is at most
  35KB gzip. The shell and index initial payload contains zero bytes
  of search data, engine, or renderer, asserted by module graph.
- A3. Lazy load: loading home, the components index, and a detail
  route issues no request for the search module. Opening the overlay
  issues exactly one; reopening issues none. With data-saver
  emulated, hover issues none and explicit open still loads. Typing
  a query before a throttled index arrives applies it on arrival
  with caret and selection preserved.
- A4. Honest counts: for a fixture query set, the summary total
  equals the sum of group counts equals the number of entries the
  matcher returns, in overlay and page, with and without a kind
  filter. Group headings never render with a zero count. Overlay
  headings show full counts above capped rows; "See all {total}"
  appears exactly when total exceeds rows shown.
- A5. Ranking fixtures, asserted in order: an exact tag query ranks
  that component first overall; an exact icon key ranks the icon
  group first; an exact token name with and without leading dashes
  ranks the token group first; an exact event name returns its
  component with the matched-event note and the API-section
  destination; a Banglish basket synonym returns the cart family
  components ahead of any purpose-word match; a Bangla keyword query
  in English UI mode returns its entries with matched-in-Bangla
  notes; a two-word query matches only entries matching both words;
  overlay order and page order are identical for every fixture.
- A6. Normalisation: hyphen, underscore, space, and case variants of
  one identifier query return identical ordered results; a Bengali
  digit query matches the Latin-digit term; a Bangla query with and
  without zero-width joiner returns identical results; typed text is
  never rewritten in the input in any of these cases.
- A7. Keyboard: slash opens the overlay from body focus, does not
  open it while typing in a demo text field, focuses the local field
  on the components index and icons page, and focuses the page input
  on `#/search`. ArrowDown and ArrowUp wrap; Home, End, PageDown,
  and PageUp behave per section 9; Enter opens the active row,
  submits with none active, and does nothing on an empty query;
  Escape closes the overlay from every state and returns focus to
  the invoking entry, including when invoked from the drawer. IME
  composition Enter neither selects nor submits, tested with a
  synthetic composition sequence.
- A8. URL and history: overlay typing changes no URL and adds no
  history entry; submit pushes exactly one entry with the encoded
  query; a Bangla query round-trips through copy and reload
  byte-identically; page typing replaces at most once per 300ms and
  never pushes; kind activation pushes once; empty query omits `q`;
  invalid `kind` is removed by replacement with no error view;
  Back from a result restores query, kind, scroll, and focus; a
  query past 80 clusters shows the cap note and writes the capped
  form; document title never contains the query.
- A9. Performance: keystroke to repainted results within one frame
  (16ms) on the low-end profile at gate corpus size, measured and
  reported; regression beyond twice the recorded baseline fails
  review even under the cap. No network request fires per keystroke,
  asserted by request log. No layout shift in the overlay or page
  during index load, typing, or show-more, at 390x844 and 1440x900.
- A10. States: empty query shows the browse block with computed
  counts and no recent or trending anything; zero results shows the
  `empty-search` scene, the correct heading template, and at most
  one did-you-mean; a multi-word zero with a fruitful drop-a-word
  shows the true reduced count; index failure shows the error
  state, preserves the query, and Retry recovers; zero state never
  renders while the index is loading or failed.
- A11. Privacy: no `localStorage` or cookie key is written by search
  across open, type, submit, select, and reload, asserted by storage
  snapshot diff; reopening the overlay in-session restores the last
  query selected, and after reload it does not; the privacy note is
  present on the search page in both languages.
- A12. Accessibility: keyboard-only completion of open, type, arrow,
  open result, submit to page, filter by kind, show more, clear, and
  zero-state recovery; focus visible at every stop; combobox
  attributes per 16.1 including setsize against the full total;
  page results are links in grouped lists with heading order h1 then
  h2; live region announces at most once per 600ms pause and always
  the final count; all targets at least 44px, rows at least 56px,
  at 320px width and 200 percent text scaling with no horizontal
  scroll.
- A13. Dark, forced colors, reduced motion: dark render uses token
  surfaces only, asserted by computed-style scan for non-token
  colours in search chrome; forced-colors cell shows active row,
  mark, chips, and dialog boundary identifiable by system colours
  and words, with zero `forced-color-adjust: none`; reduced-motion
  render has instant overlay transitions and static skeletons with
  identical end states.
- A14. Bangla and RTL: Bangla UI renders every template from the
  catalog with no English leakage outside identifiers; searching in
  English from Bangla UI and in Bangla from English UI both return
  results with correct matched-term notes; numerals preference
  changes counts and never identifiers; RTL render mirrors input,
  clear button, active bar, and chips, flips `arrow-right`, does
  not flip `search` or `close`, and keeps identifiers LTR-isolated,
  with no overflow at 390x844.
- A15. Honesty scans: rendered search surfaces in English and Bangla
  contain zero emoji, zero external subresources, and only delivered
  icon keys; the index module contains no colour literal, no SVG
  body, and no demo-data string from the fixture set; a query
  matching only demo data returns the zero state.

## 19. Conflicts, side taken, ratifications owed

C1. **`kind` parameter against the shell's closed key table.** The
shell grammar lists only `q` for the search route. Side taken: this
spec adds `kind` with closed values and invalid-value removal,
relying on the grammar's unknown-key preservation until the table is
amended. Seat 85 ratifies the key registry entry; audit seat 97
confirms no other route reuses `kind` with a local meaning.

C2. **Cross-collection search against three local filters.** The
components index, icons page, and colour page each own a local
search field, and a visitor could ask why documentation has four
searches. Side taken: they answer different questions — filter this
collection against find anything — and documentation search links
into the local filters with their `q` parameters instead of absorbing
them. Seat 97 ratifies the division or directs a merge, knowing a
merge deletes either the overlay's speed or the local filters'
composition with group, family, and status controls.

C3. **Ranking union against sibling orders.** The components index
places attribute and event matches below keyword matches; the icons
page places identifier substring above synonym exact. Side taken:
the tier table (5.2) shares T3 between keyword exact and attribute
or event exact, and folds identifier substring into T4. Component
order for component-only queries is unchanged except where an
attribute-exact and keyword-exact component tie, where manifest
order now decides. Audit seat 97 ratifies the union or restores a
strict field order, and the fixture queries in A5 are updated to
whichever ruling lands.

C4. **Foundations section destinations.** Foundations sections are
searchable entries, but the shell defines a `section` parameter only
for component detail. Side taken: section results land on the
foundations page with the section named in the row title; no
parameter is invented. Seat 85 either extends `section` to
foundations and pattern routes in the grammar, in which case
generated hrefs gain it with zero ranking change, or ratifies
page-level landing.

C5. **Foundations and pattern keyword fields.** This spec requires
`keywords` and both-language summaries in the foundations and
pattern manifests; if those manifests do not carry them yet,
generation fails by design. Side taken: authored data or a red
build, never generator-invented synonyms. Seat 85 confirms the
manifest fields and assigns the authoring; seat 97 ratifies that a
missing Bangla summary blocks the index rather than degrading to
English-only entries.

C6. **Index budget split trigger.** The shell caps the search index
module at 35KB gzip; this spec targets 20KB for data and splits by
kind past 28KB. Side taken: measure first, split on the trigger,
never raise the cap silently. Seat 85 owns the measurement at gate
scale and ratifies or moves the trigger with the measured number in
hand.

C7. **Token destination page.** The shell lists both a tokens page
and a colour page; the colour seat's token manifest and table live
on the colour page. Side taken: token results link to the tokens
route with `q`, on the reading that the tokens page is the token
reference and colour is its colour chapter. If seat 85 rules the
colour page is the token reference, generated hrefs change target
and nothing else in this spec moves. Seat 97 confirms which page a
developer copying a token name should land on.

C8. **Overlay listbox against page link list.** The shell promises
the search route "renders the same results as a page". Side taken:
same results, order, rows, and counts; semantics fitted to host —
combobox and listbox in the modal overlay, plain field and link
lists on the page — because page results must be tabbable, copyable,
and openable in a new tab. Audit seat 97 ratifies the semantic split
or directs one model on both, accepting the cost named in 16.2.

C9. **Slash precedence.** The shell opens the overlay on slash
anywhere outside a text field; the components index and icons page
focus their local fields on slash. Side taken: route-local field
wins where one exists, page input wins on `#/search`, overlay
everywhere else (9.1). Seat 97 ratifies the precedence so the
accessibility foundations page can document one rule.

C10. **No recents against product-search precedent.** Phase 1 gives
`bz-search-bar` grouped recent suggestions; this spec gives
documentation search none. Side taken: the component's recents are a
host assertion under a host privacy policy, documentation has no
host, and Class D plus the shell's no-recently-viewed ruling govern
(12.1). Seat 97 ratifies the asymmetry or reopens section 12 with a
privacy design; appliers must not add recents as an enhancement.

C11. **Proposed components in results.** The components index lists
proposed components with spec links; the detail template covers the
32 shipped. Side taken: proposed entries are searchable, labelled,
and land on their index card (8.4), never on a detail route that
does not exist. Seat 97's scope audit may change which proposed
entries exist; the destination rule stands for whatever survives.

## 20. Non-goals and handoffs

Non-goals: no external search service or library; no server-side
index; no full-text search over page prose, spec documents, or code
snippets; no fuzzy matching inside results; no popularity, trending,
recent, or sponsored anything; no voice or camera input to
documentation search; no search history, export, or sharing beyond
the URL itself; no replacement of the three local filters; no
redesign of the header entry or overlay frame the shell owns.

Handoffs: seat 85 takes C1, C4, C5, C6, and C7 (key registry,
section parameter, manifest fields, budget measurement, token
destination). Audit seat 97 takes C2, C3, C8, C9, C10, and C11
(filter division, ranking union, semantic split, slash precedence,
recents asymmetry, proposed scope). Appliers take the generator,
the search module, and the acceptance fixtures, in that order: the
index contract first, because every surface in this spec is a view
over it.
