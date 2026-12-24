# BazaarUI - Showcase global toggles

Phase 2 design specification, designer seat 82 of 100. Design spec only;
no product code is changed by this document. This seat owns the
semantics of the five showcase global toggles - theme, language,
numerals, direction (RTL test), and motion: what each one flips, how
the chosen value is resolved, where it is stored, how it reaches the
shell chrome and every hosted component, and how the visitor is told
what happened.

The shell seat (`showcase-shell-ia.md`) owns placement: all five
toggles live in one preferences panel opened from the header
preferences button (`sliders` icon key plus the visible word
"Preferences" at 1024px and up, icon-only with that accessible name
below), a 360px popover at 768px and up and a bottom sheet below,
modal at every width. This spec does not move them. It fixes what
happens inside the panel and everywhere the panel's choices land.

Zero emoji anywhere in this spec or in the surfaces it describes.
Every glyph is a custom icon from the delivered registry, referenced
by key only, or real text. Token names only; colour values live in
`colour-light.md` and `colour-dark-cvd.md`. No external fonts,
images, libraries, or CDNs. The `sun`, `moon`, `monitor`, and
`settings` icon keys are undelivered (design-integration Batch 2,
ruling R5, and shell conflict C1/C2): no toggle option carries an
icon of its own, and visible text labels carry every option. The
only icon keys this spec uses are `sliders` (panel entry, owned by
the shell), `close` (panel close), `check` (selected-option mark),
and `info` (mode-strip marker). All four are delivered keys.

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` - Phase 1 law: global
   toggles theme system/light/dark, language English/Bangla,
   numerals, RTL test mode, motion preview, all 44px, persisted,
   URL-overridable; language and numerals decoupled; locale
   resolution attribute, ancestor `lang`, document `lang`, English;
   RTL is a readiness contract, not a shipped locale; motion toggle
   can only add reduction; no tracking, local-only preferences;
   patch, never remount; honesty gating is structural.
2. `docs/redesign/design-integration.md` - coordinator rulings:
   canonical colour source, `close` canonical, `settings` and
   `more-vertical` undelivered, cart flips in RTL (R1).
3. `showcase-shell-ia.md` section 6 - panel placement, geometry,
   group order, URL keys, persistence keys, pre-paint and
   patch-never-remount contract. This spec implements that contract
   and flags the two places it departs from its letter (section 15).
4. Foundation specs: `colour-dark-cvd.md` section 10 (standalone
   theme precedence, three-state toggle), `typography.md` section 2
   (numeral defaults per surface, tabular handling, lakh grouping)
   and section 11 (accessible-name numeral templates), `motion.md`
   section 10 (System/Reduce toggle, dual-trigger reset),
   `focus-forced-colors.md` (double ring, forced-colors vocabulary),
   `inputs.md` section 5.7 (segmented control), `buttons.md`,
   `spacing-layout.md`, `radius-shadow-elevation.md`.
5. Sibling showcase specs: `showcase-component-detail.md` section 9
   (chrome and stage flip together, no light island),
   `showcase-components-index.md` sections 15 and 17 (numeral
   defaults, catalog completeness), `showcase-home.md` section 12
   (unreviewed Bangla does not ship).

Conflicts, the side taken, and what seat 85 (systems reconciliation)
or audit seat 97 must ratify are collected in section 15. Nothing in
section 15 is hidden.

## 0. Laws the toggles enforce

1. **Five independent axes.** Theme, language, numerals, direction,
   and motion never change each other. Bangla LTR, English RTL,
   Bengali digits in English chrome, Latin digits in Bangla chrome,
   dark with reduced motion, and every other combination are valid,
   reachable, and tested. The single coupling is a default, not a
   state change: when numerals is set to Default, the prose-count
   digit system follows the language (section 5.2). Choosing a
   language never writes the numerals axis.
2. **Chrome and stage flip together. No islands.** Every toggle
   applies to the shell header, sidebar or drawer, footer, the
   mounted route view, every demo stage on it, code blocks, and
   token swatches in the same patch. A light stage inside dark
   chrome (or the reverse) is a defect, because it hides exactly
   the contrast failures the theme toggle exists to reveal. The
   only sanctioned exceptions are surfaces whose subject is the
   comparison itself (foundations colour side-by-side specimens,
   owned by that seat) and LTR text islands for code, identifiers,
   and URLs inside RTL mode (section 6.3) - direction islands for
   text, never theme or language islands for surfaces.
3. **Chosen, resolved, and source are three different facts.** For
   each axis the shell tracks the chosen value (what the visitor
   picked, for example theme System), the resolved value (what is
   on screen, for example dark), and the source (URL, persisted,
   operating system, or default). The panel shows the chosen value
   as the checked option and states the resolved value in words
   whenever the two differ or could be mistaken (sections 3.4,
   5.4, 7.4). No surface ever displays the chosen value as if it
   were the resolved one.
4. **Precedence is URL, then persisted, then operating system, then
   default.** Identical for all five axes; only theme and motion
   have an operating-system signal. A URL parameter never writes to
   storage by itself. Sharing a link never rewrites the recipient's
   saved preferences (section 2).
5. **Patch, never remount.** Flipping any toggle patches attributes
   and text in place. Route view, scroll position, focus, open
   overlays, demo state, form values, and text selection survive
   every flip (section 9). A toggle that loses focus, scroll, or
   playground state is a defect, however correct its colours are.
6. **Preferences are the visitor's, stored locally only.** Five
   `localStorage` keys on the visitor's device, no cookies, no
   analytics, no network request, no fingerprinting signal read for
   any axis (section 2.4). The panel says so in plain words.
7. **Honesty is labelled, never silent.** Untranslated Bangla
   strings are marked as English where they stand and counted in
   the panel (section 4.4). RTL mode is labelled a test mode while
   it is on, in the panel, in a mode strip, and in the document
   title suffix (section 6.4). A toggle whose effect is currently
   overridden - theme under forced-colors, motion System under an
   operating-system reduce setting - says so under its group
   instead of pretending a difference (sections 3.5, 7.4).
8. **Text labels carry; icons decorate.** Every option has a
   visible text label in both languages. No option is icon-only,
   no flag stands for a language, and no colour is the only cue for
   the selected option (section 8.3).

## 1. The five axes at a glance

| Axis | Panel group label (English) | Options (chosen values) | URL key and values | Persisted key | Default chosen | OS signal |
| --- | --- | --- | --- | --- | --- | --- |
| Theme | Theme | System, Light, Dark | `theme=system\|light\|dark` | `bazaar-ui-theme` | `system` | `prefers-color-scheme` |
| Language | Language | English, Bangla | `lang=en\|bn` | `bazaar-ui-lang` | `en` | none |
| Numerals | Numerals | Default, Latin digits, Bengali digits | `numerals=latn\|beng` (absent means Default) | `bazaar-ui-numerals` (absent means Default) | Default (absent) | none |
| Direction | Direction (RTL test) | Left to right, Right to left | `dir=ltr\|rtl` | `bazaar-ui-dir` | `ltr` | none |
| Motion | Motion | System, Reduce | `motion=system\|reduce` | `bazaar-ui-motion` | `system` | `prefers-reduced-motion` |

Group order in the panel is fixed as tabled (shell section 6.1):
Theme, Language, Numerals, Direction (RTL test), Motion. Option
order inside each group is fixed as tabled and never reorders by
current value, language, or direction; in RTL the row mirrors but
the DOM and reading order stay as tabled.

Two deliberate shapes in this table need stating before the detail:

- **Numerals has three chosen values, not two.** The typography
  ruling is per-surface: Latin digits for price, OTP, phone, and
  IDs; Bengali digits for prose counts and dates in Bangla mode,
  Latin in English mode. A two-option Latin/Bengali control cannot
  represent that ruling as its resting state: whichever option
  showed as checked before the visitor touched anything would
  misdescribe half the surfaces, and clicking the already-checked
  option to make it explicit would be a no-op. Default is therefore
  a real, selectable, checked option meaning "the per-surface
  ruling decides" (section 5). It is also the group's reset,
  satisfying the shell rule that each toggle's default option is
  its reset. Seat 85 and audit 97 ratify (conflict C1).
- **Language and direction have no operating-system level.** The
  shell does not read `navigator.language` or any locale signal.
  A first visit is English LTR regardless of browser settings, so
  shared links, screenshots, and support reports start from a
  known state, and no locale signal is collected even locally.
  Bangla is one explicit choice away and persists. Seat 97
  ratifies (conflict C2).

## 2. Resolution, precedence, persistence, privacy

### 2.1 Resolution algorithm (per axis, identical shape)

```text
resolve(axis):
  if URL hash query carries a valid value for axis: chosen = that, source = url
  else if storage carries a valid value for axis:  chosen = that, source = persisted
  else: chosen = axis default, source = default
  resolved = apply OS signal if chosen defers to it (theme System,
             motion System), else chosen itself
             (numerals Default resolves per surface, section 5.2)
```

Rules:

- Valid values are the closed sets in section 1, matched exactly,
  lowercase. An invalid value (`theme=blue`, `lang=BN`,
  `numerals=bengali`) is ignored for resolution and removed from
  the hash by history replacement on load (shell section 1.3). An
  invalid persisted value is treated as absent and overwritten on
  the next explicit choice; it is never echoed into the DOM.
- Duplicate query keys: the first occurrence wins. Malformed
  percent-encoding makes the whole query unreadable and every axis
  resolves from persisted or default; the malformed query is left
  in place and no error is shown (shell section 1.3).
- Resolution runs once in the pre-paint script (section 10) and
  again whenever an input changes: a toggle interaction, a
  `hashchange` the shell did not cause, a `storage` event from
  another tab, or an operating-system signal change while the
  chosen value defers to it. Each re-resolution patches only the
  axes whose resolved value actually changed.
- The hash query is the only URL channel. A pre-hash search string
  (`?theme=dark` before the `#`) is not read, not preserved, and
  not stripped; the showcase is one hash-routed document and the
  motion spec's `?motion=reduce` phrasing describes host pages in
  general, not this shell (conflict C3).

### 2.2 What a toggle interaction writes

Activating an option in the panel is the only action that persists.
It writes, in one patch:

1. The persisted key, with the chosen value - except numerals
   Default, which removes `bazaar-ui-numerals` so absence stays the
   single representation of Default. Theme System and motion
   System are written as the literal `system`: following the OS is
   a choice the visitor made, distinct from never having chosen,
   and it must survive a later URL override being removed.
2. The hash query, by history replacement (no new history entry):
   the parameter is present if and only if the chosen value
   differs from the axis default, and absent when it equals the
   default. A copied address bar therefore reproduces the view on
   a stranger's device, including every non-default preference,
   which is shell law 4. This departs from the shell section 1.3
   sentence that drops the parameter when it equals the persisted
   value; after a toggle interaction the value always equals the
   persisted value, so that sentence would strip every parameter
   the panel writes and break shareability (conflict C4, side
   taken here).
3. The root attributes and component attributes of section 9.2,
   and the announcement of section 11.

Route-local parameters (`q`, `group`, `section`, `preset`, and the
icons-route keys) are preserved byte-for-byte across every toggle
write. Toggle parameters keep a fixed relative order when several
are present - `theme`, `lang`, `numerals`, `dir`, `motion` - after
route-local parameters, so two visitors in the same state produce
the same link text.

### 2.3 URL overrides across navigation

- A parameter that arrived from the URL and whose toggle the
  visitor has not touched stays in the URL across route changes
  (shell section 1.3): a shared Bangla RTL dark link stays Bangla
  RTL dark as the recipient navigates, and nothing is written to
  storage.
- The moment the visitor touches that toggle, the axis becomes
  theirs: the new chosen value persists and the URL is rewritten
  by the rule in 2.2. Touching one axis never persists, strips, or
  rewrites another axis's URL override.
- Back and Forward restore the query of that history entry, and
  resolution re-runs from it. Because toggle writes use history
  replacement, Back never steps through preference flips; it steps
  through routes, each carrying the query it was left with.

### 2.4 Persistence and privacy

| Key | Values written | Written when |
| --- | --- | --- |
| `bazaar-ui-theme` | `system`, `light`, `dark` | Theme option activated |
| `bazaar-ui-lang` | `en`, `bn` | Language option activated |
| `bazaar-ui-numerals` | `latn`, `beng`; removed for Default | Numerals option activated |
| `bazaar-ui-dir` | `ltr`, `rtl` | Direction option activated |
| `bazaar-ui-motion` | `system`, `reduce` | Motion option activated |

- These five keys are the complete storage footprint of the
  toggles. No cookies, no `sessionStorage`, no IndexedDB, no
  cache storage, no service worker registration, no expiry, no
  identifier, no timestamp, no visit count. Nothing is sent
  anywhere: no analytics, no beacon, no external request of any
  kind is caused by resolving, flipping, or persisting a toggle.
- Legacy migration (shell section 6.2): the pre-redesign shell
  stored `bazaar-ui-theme` as `dark` or `light`. Those values are
  read as that explicit choice and are already valid in the new
  closed set; the first new write may add `system`. No other
  legacy keys exist and none are read.
- Storage failure degrades silently to session-only preferences:
  every read and write is guarded, a throwing `localStorage`
  (private mode, disabled storage, quota) never blocks a flip,
  never shows an error, and never changes what the panel displays.
  URL parameters keep working. The panel footer line promises
  device storage, not permanence, so it stays accurate.
- Clearing is the visitor's browser control: choosing each
  group's default option returns behaviour to defaults (numerals
  Default also removes its key), and clearing site data removes
  all five keys. There is no reset-all button (shell section 6.1);
  five defaults are five activations, each announced.
- Cross-tab: a `storage` event for any of the five keys
  re-resolves that axis in this tab, patching in place, unless
  this tab holds a URL override for the axis, which continues to
  win until touched. The flip is announced politely (section 11)
  but focus and scroll never move. A tab never writes storage in
  response to a `storage` event, so tabs cannot echo-loop.

## 3. Theme: System, Light, Dark

### 3.1 What flips

The resolved scheme (light or dark) re-resolves every `--bz-*`
semantic token for the shell chrome and every hosted component in
one patch: page background, header, sidebar or drawer, footer,
route view, demo stages, code block colours, token swatches,
scrollbars, native form controls, and the `theme-color` meta. The
stage frame takes the same scheme as the chrome around it; there
is no light island in dark mode and no dark island in light mode
(law 2). Product art and media inside demos keep their own colours
in both schemes - they are content, not chrome - but their frames,
captions, badges, and scrims follow the scheme.

### 3.2 Chosen versus resolved

- Light and Dark are explicit: resolved equals chosen, and the
  operating-system signal is ignored until System is chosen again.
- System defers: resolved follows `prefers-color-scheme`,
  including live operating-system changes while the page is open.
  An OS flip while System is chosen patches the scheme in place
  with the same transition suppression as a panel flip, moves no
  focus, and is announced only if the preferences panel is open
  (the visitor is looking at the control that explains it);
  otherwise it is silent, because the visitor changed their OS,
  not this page.
- No OS signal at all (older engine, signal unavailable): System
  resolves to light, the documented default of the standalone
  precedence in `colour-dark-cvd.md` section 10.1.

### 3.3 Application

- Root: `data-bz-theme` carries the chosen value (`system`,
  `light`, `dark`); `data-bz-theme-resolved` carries the resolved
  value (`light`, `dark`) and is what shell CSS keys off, so the
  shell never duplicates the media query. `color-scheme` on the
  root follows the resolved value so native selects, scrollbars,
  and form controls match.
- Components: every demo mount point receives `theme="light"` or
  `theme="dark"` - the resolved value, never `system` - so chrome
  and stage agree even where `:host-context` is unsupported and
  even if the shell's own token values were host-overridden. This
  is the shell conflict C5 fallback promoted to the primary
  mechanism; seat 85 ratifies (conflict C5). The attribute is
  patched on OS flips under System exactly as on panel flips.
- `meta name="theme-color"` is updated to the resolved `--bz-bg`
  token value read from computed style, never a literal typed into
  markup (shell section 13.1). If the read fails, the meta is left
  unchanged rather than guessed.
- The flip is instant. A transition-suppression guard
  (`data-bz-theme-switching` on the root for one frame, removed
  after two animation frames) prevents hundreds of components
  animating colour; under reduced motion there is no transition in
  any case. No cross-fade, no animated scheme change, in either
  motion mode.

### 3.4 Panel presentation

Options System, Light, Dark, text only (sun, moon, and monitor
keys undelivered; if seat 85 or 97 assigns them later, they join
as decoration beside the labels, geometry unchanged, never
replacing text). Under the group, a status line in `caption`
`--bz-text-muted`, reserved minimum block size 20px so it never
shifts the groups below when its text changes:

- System chosen: "System is currently Light." or "System is
  currently Dark.", naming the resolved scheme.
- Light or Dark chosen: the line states the source when it is not
  the visitor's own persisted choice - "Set by this link." for a
  URL override - and is otherwise empty but still reserved.
- Forced-colors active: the line is replaced by the forced-colors
  note of section 3.5, which outranks the other two.

### 3.5 Forced-colors interplay

The theme toggle never overrides forced-colors. While
`forced-colors: active` matches, system colours win visually for
chrome, panel, and components alike (closed vocabulary in
`focus-forced-colors.md` section 7.1); flipping theme still
records the chosen value, updates the URL, and announces, but
paints nothing different, and the panel must say so: status line
"Forced colors are on. Your device colours override the theme;
your choice is still saved." The selected option remains
identifiable by `Highlight` fill, `HighlightText` label, the
`check` mark, and weight (section 12). When forced-colors turns
off, the resolved scheme repaints with no reload and no
re-selection. Theme-color meta updates continue but are inert
under forced-colors and are never presented as a visible change.

## 4. Language: English, Bangla

### 4.1 What flips

The `lang` attribute on the root element (`en` or `bn`), and with
it every shell string: skip links, header labels, navigation group
labels, search and preferences labels, panel headings, group
labels, option labels (except the own-script exceptions of
section 8.2), hints, status lines, announcements, unknown-route
copy, footer lines, loading and error copy, accessible names, and
the document title. Hosted pages re-render their chrome strings
from the same catalog. Demo components receive the locale through
section 9.2 and render their built-in strings in that language
where their catalogs provide them.

Identifiers never localise: component display names in navigation
(proper names of code artefacts), tag names, attribute, property,
event, and slot names, token names, slugs, code block contents,
event-log keys, preset ids, and the build marker stay Latin,
mono where the shell already sets them mono, inside `dir="ltr"`
islands with bidi isolation, and carry `lang="en"` where a screen
reader would otherwise apply Bangla pronunciation to them.

Demo fixture data (fictional product names, seller names, review
text) is content, not chrome: it follows the component's own
locale contract as a correct host would set it, and fictional
proper nouns stay as authored, marked with `lang` where needed.
The language toggle never machine-translates anything at runtime.

### 4.2 Typography consequences

Bangla renders with the Bangla line-height table and reserved line
boxes from `typography.md`, letter-spacing reset to normal, no
uppercase transform on Bangla text, and the system stack with
Bangla faces appended outside the host font variable. Reserved
boxes are held in both languages for navigation rows, header
labels, and panel options, so flipping language changes no header
height (56px below 768, 64px at 768 and up, plus hairline) and no
panel geometry beyond label wrapping inside reserved minima.
Labels wrap; they never truncate in navigation, the panel, or
toggle options. If the device has no Bangla face, text falls
through the stack and still renders; the toggle never downloads a
font and never shrinks Bangla below the type floors to fit.

### 4.3 Strings catalog discipline

Every string the toggle can surface is a catalog entry: whole
templates with named placeholders, no fragment concatenation, no
literals outside the defaults table. Bangla entries are real
Bengali script, reviewed by a Bangla speaker before shipping;
draft strings in design specs, including the drafts quoted in this
document, are not copied into the shell unreviewed. Unreviewed
Bangla is treated as untranslated (section 4.4), never shipped as
if reviewed, and never written in Banglish.

### 4.4 Coverage honesty: untranslated strings are labelled

Catalog completeness is a CI gate for shell chrome: a missing
Bangla entry for a shell string fails the build, so shipped shell
chrome is complete or the build is red. Demo content, hosted-page
copy, and component built-in strings can lag that gate. Wherever
they do, the fallback is labelled, never silent:

- An untranslated string or contiguous untranslated block renders
  its English text with `lang="en"` on the element, so assistive
  technology pronounces it as English inside a Bangla page.
- It carries a visible marker: a small chip reading the Bangla
  word for English (draft, speaker review required) in `caption`
  weight 600, `--bz-text-muted` on `--bz-surface-muted`, 1px
  `--bz-border` edge, `--bz-radius-pill`, minimum block size 20px,
  inline padding `--bz-space-3` (6px), placed at the inline-start
  of the block or immediately after an isolated inline string.
  One marker per contiguous block, not one per sentence. The
  marker is real text, announced as part of the block, never an
  icon alone and never colour alone. In forced-colors it is
  `Canvas` fill, `CanvasText` label and border.
- Identifiers, proper names, code, and fixture proper nouns
  (section 4.1) are exempt categories, not untranslated strings;
  they take no marker and are excluded from coverage counts.
- The panel Language group carries a coverage status line
  (reserved 20px, `caption`, `--bz-text-muted`) whenever Bangla
  is chosen: the count of untranslated strings on the current
  route, computed from the catalog and route manifest, never a
  typed literal - for example "3 strings on this page are not yet
  translated and are marked." At zero it reads "Every string on
  this page is translated." In English mode the line is empty but
  reserved. The foundations localisation page lists the full
  uncovered set by key; the panel line links nowhere and is
  information, not a warning.
- Coverage counts follow the numerals axis like every prose count
  (section 5.3), and the announcement on flipping to Bangla
  includes the count when it is non-zero (section 11).

Shipping Bangla mode with silently mixed English, or with
machine-guessed Bangla presented as reviewed, is a defect of the
same class as a fabricated price.

## 5. Numerals: Default, Latin digits, Bengali digits

### 5.1 Decoupling

Numeral system is decoupled from language (Phase 1, ratified in
`typography.md` section 2.3). The axis selects digit glyphs only:
it changes no words, no grouping, no currency, no date format.
Lakh grouping (1,23,456) applies in both systems; grouping
separators are part of the formatted string, never CSS. The taka
sign stays in its own span in both systems. Accessible names use
the same digit system as the visible text they name, with the
currency word, percent, and count noun spelled by template
(`typography.md` section 11).

### 5.2 The three chosen values and per-surface resolution

Surfaces divide into two classes:

| Class | Surfaces |
| --- | --- |
| Money and code class | Prices, reference prices, totals and fee rows, percent chips, OTP digits, phone numbers, order IDs, countdown segments, quantity values, rating numerals, badge counts, page numbers |
| Prose class | Counts in sentences and headings (component total, result counts, group counts), prose dates, byte readout, coverage counts, suggestion counts |

Resolution:

- **Default (absent):** money and code class in Latin digits;
  prose class in Bengali digits when language is Bangla, Latin
  digits when language is English. This is the typography ruling
  exactly, and it is why Default exists as an option (section 1).
- **Latin digits (`latn`):** both classes in Latin digits,
  including prose counts in Bangla chrome.
- **Bengali digits (`beng`):** both classes in Bengali digits,
  including prices, OTP, phone, and IDs in English chrome. An
  explicit Bengali choice is the host selecting Bengali for every
  surface, which `typography.md` permits; the toggle would be
  dishonest if it silently exempted prices from the visitor's
  explicit selection. Seat 97 ratifies against the home spec's
  narrower reading (conflict C6).

Developer instrumentation is exempt from the axis in all three
states: event-log sequence numbers, stage size readouts, byte
figures inside code, the build marker SHA, and version numbers
stay Latin, because they are identifiers being inspected, not
amounts being read. The footer byte readout is prose and follows
the axis; the same figure inside a code block does not.

### 5.3 What flips, and layout survival

Root: `data-bz-numerals` carries `default`, `latn`, or `beng`.
Components: explicit `latn` or `beng` is set as the `numerals`
attribute on every demo mount point; Default removes the
attribute, so each component's own per-surface defaults apply -
the showcase demonstrates the standalone contract instead of
overriding it. Shell counts re-render in the resolved prose
system.

Bengali digits are not guaranteed tabular in the system Bangla
faces (`typography.md` section 2.3), so alignment never rests on
digit width alone: amount columns keep `text-align: end`, the
reserved sign slot, and `min-width` in `ch` on fixed-slot numerals
(OTP boxes, countdown segments, quantity value, badge count).
Flipping numerals moves no adjacent control and changes no row
height; digit glyphs swap inside reserved boxes. Slashed zero
stays restricted to OTP and mono codes in Latin mode and has no
Bengali counterpart.

### 5.4 Panel presentation

Options Default, Latin digits, Bengali digits. The two explicit
options carry own-script digit examples as part of their visible
labels - "Latin digits 0123" and the Bengali equivalent with
Bengali digit glyphs - so the choice is recognisable before it is
applied, in either UI language. Under the group, the reserved
20px status line explains Default only while Default is checked:
"Prices and codes use Latin digits. Counts follow the language."
While an explicit option is checked the line names its scope:
"All numbers, including prices, use Bengali digits." (or Latin).
The explanation is part of the control, because Default is the
one option whose effect cannot be seen from its label alone.

## 6. Direction: Left to right, Right to left (RTL test)

### 6.1 What flips

The `dir` attribute on the root (`ltr` or `rtl`). The whole shell
and every hosted component mirror through logical properties
only: sidebar moves to the inline-start side (physically right in
RTL), the drawer anchors and slides from inline-start, the header
row mirrors, breadcrumbs, chip rows, card footer order, stage
caption, prev/next placement, and focus-ring offsets follow
inline direction. Physical properties in shell CSS are a validator
failure outside the documented allowlist (shell section 13.5).

Icon flip behaviour follows the registry flip flags, applied by
the icon mechanism, never by ad-hoc transforms in toggle code:
chevrons, `arrow-left`, `arrow-right`, and `cart` flip (ruling
R1: cart flips, superseding the Phase 1 never-flip list);
`search`, `close`, `check`, `info`, `heart`, `star`, payment
marks, and the logo mark never flip. `sliders` is disputed between
the core-actions registry (flip) and the shell spec (no flip);
the registry flag wins until seat 85 rules, because one mechanism
must own flipping (conflict C7). Prev/next arrows point
reading-forward in both directions, so "next" is toward the
inline-end.

Keyboard geometry follows inline direction: inline-next is
ArrowRight in LTR and ArrowLeft in RTL for composite widgets,
including the panel's own radio groups (section 8.4). DOM order,
tab order, and reading order do not change; only the inline axis
mirrors. Focus never moves on a direction flip.

### 6.2 Independence from language

Direction is not a language. Bangla RTL and English RTL are both
valid test states; choosing Right to left changes no string, no
`lang` attribute, and no numeral system. Bangla text in RTL mode
keeps Bangla line-heights and shaping; Latin text in RTL mode
keeps Latin metrics. Letter-spacing stays reset for Bangla and
for any Arabic-script fixture text.

### 6.3 LTR islands and bidi isolation

Code blocks, event-log JSON, tag and attribute names, URLs, the
attempted-path display, and the build marker stay LTR inside
`dir="ltr"` islands with bidi isolation; their headers, copy
buttons, and surrounding chrome mirror around them. Every amount,
percent, phone number, OTP, ID, slug, and user-generated or
fixture name inside RTL text is bidi-isolated so it never renders
scrambled. The OTP digit group stays LTR by design in both modes.
The panel itself mirrors: group labels align inline-start, option
rows mirror, the close button moves to the inline-end.

### 6.4 Test-mode labelling

RTL here is a readiness test affordance, not a language claim, and
it is labelled as one at every surface where a screenshot or a
shared link could be mistaken for shipped RTL support:

- The panel group label is always "Direction (RTL test)", in both
  languages (Bangla draft, speaker review required), with options
  "Left to right" and "Right to left". The status line under the
  group, while Right to left is checked, reads: "Test mode:
  layout is mirrored to check RTL readiness. This is not an
  Arabic or Urdu translation."
- While RTL is active, a mode strip renders directly below the
  header, full shell width, minimum block size 52px, padding
  `--bz-space-4` (8px) block and page gutter inline, fill
  `--bz-primary-soft`, block-end hairline `--bz-border`, text
  `body-sm` `--bz-text`: `info` icon at 20px, the sentence "RTL
  test mode - layout mirrored for testing, not a translation.",
  and an "Exit RTL test" button, minimum 44px block size, at the
  inline-end, which sets direction back to Left to right through
  the same write path as the panel (persist, URL, announce).
  The strip is in flow, not an overlay, so it appears in
  screenshots and never occludes a demo sticky bar; entering RTL
  preserves the scroll anchor by the heading-position rule of
  section 9.3 so the strip's height does not jump the content.
  In forced-colors the strip is `Canvas` with a `CanvasText`
  block-end border and the button takes the secondary-button
  mapping. The strip exists only in RTL; LTR renders no strip and
  reserves no space for it.
- The document title gains the suffix " (RTL test)" while RTL is
  active, after the view name, in the current language.
- No copy anywhere in the shell claims Arabic, Urdu, or any RTL
  language support, in either language, in any toggle state.

Seat 97 ratifies the strip as an addition to the shell layout
(conflict C8); the alternative - panel-only labelling - was
rejected because a screenshot of the mirrored page would carry no
evidence it was a test.

## 7. Motion: System, Reduce

### 7.1 What flips

The resolved motion state for shell chrome and every hosted
component: duration tokens `--bz-duration-1` through
`--bz-duration-4` at their specified values, or all collapsed to
`--bz-duration-0` under reduction, through the canonical
dual-trigger reset block of `motion.md` (operating-system media
query, or the explicit attribute). Route swaps, scrolling, and
anchor jumps are instant in both states; the shell contains no
smooth-scroll call at all. Reduced end states are geometrically
identical to full-motion end states: same layout, same focus,
same labels, same open or closed state of every overlay. Nothing
is revealed only by animation in either state.

### 7.2 Chosen versus resolved

- Reduce is explicit and absolute: resolved is reduced regardless
  of the operating system.
- System defers to `prefers-reduced-motion`, including live OS
  changes while the page is open, patched silently unless the
  panel is open (same rule as theme, section 3.2).
- There is no Full option. Nothing in the showcase countermands
  an operating-system reduce setting - not the toggle, not a URL
  parameter, not a persisted value. `motion=full` is an invalid
  value and is stripped like any other. Precedence, highest
  first: explicit Reduce, then OS reduce, then full motion.

### 7.3 Application and live switching

Root: `data-bz-motion` carries the chosen value (`system` or
`reduce`); shell CSS reduction triggers on
`data-bz-motion="reduce"` or the media query, with trigger parity
enforced by the validator. Components: every demo mount point
receives `motion="reduce"` under explicit Reduce and
`motion="auto"` under System, per `motion.md` section 10, so the
component's own dual trigger decides under System. Flipping
applies immediately without reload: in-flight animations cut to
their end states, open drawers, sheets, toasts, and the panel
itself stay open with identical geometry, and no animation
restarts because the toggle flipped. The panel's own enter and
exit follow the resolved state: sheet and popover transitions
collapse to instant cuts under reduction, with identical focus
and inert behaviour.

### 7.4 Panel presentation

Options System, Reduce. The reserved 20px status line states the
resolved truth: while System is checked and the OS already
reduces, "Your system already reduces motion. System and Reduce
look the same here."; while System is checked and the OS does
not reduce, "Motion follows your system setting."; while Reduce
is checked, "Motion is reduced on this page, whatever your
system setting." The control never pretends a difference that is
not there, and never hides one that is.

## 8. The preferences panel: anatomy and interaction

Placement and outer geometry are the shell's (section 6.1 there):
360px popover anchored to the preferences button at 768px and up,
bottom sheet below 768, radius `--bz-radius-lg` (sheet top
corners `--bz-radius-sheet`), fill `--bz-surface-overlay`, 1px
`--bz-border` edge, shadow level 3, padding `--bz-space-6`
(16px) plus safe-area block-end in sheet form, maximum block size
`calc(100dvh - env(safe-area-inset-top) - 24px)` in sheet form
with its own scroll. This section fixes the inside.

### 8.1 Structure

DOM order is reading order is tab order:

1. Header row: heading "Preferences" (`h2`, `h3` type role) at
   inline-start, close button at inline-end (`close` icon 20px,
   44x44px, accessible name "Close preferences"). The header row
   is sticky at the panel's block-start while the panel scrolls,
   fill `--bz-surface-overlay`, so the close target never scrolls
   away on a short landscape phone.
2. Five groups in fixed order (section 1), gap `--bz-space-6`
   (16px) between groups. Each group is a `fieldset` whose
   `legend` is the visible group label (`body-sm`, weight 600,
   `--bz-text`, block-end margin `--bz-space-3` 6px), followed by
   the segmented track, followed by the reserved status line
   (sections 3.4, 4.4, 5.4, 6.4, 7.4).
3. Footer line, `caption`, `--bz-text-muted`, block-start hairline
   `--bz-border`, padding block-start `--bz-space-5` (12px):
   "Preferences are stored on this device only. Copy the address
   bar link to share this view." No reset button, no account
   prompt, no other control.

The panel is a modal dialog at every width: `aria-labelledby` the
heading, `aria-describedby` the footer line, focus trapped, page
behind inert, Escape closes, scrim activation closes, focus
returns to the preferences button on close by any path. Opening
moves focus to the checked option of the Theme group - the first
control the visitor came to use - with the dialog's name and
description announced from the labelling; the close button is one
Shift+Tab away through the trap wrap and Escape is always
available. Seat 97 ratifies initial focus against the drawer
convention of focusing close (conflict C9).

### 8.2 Labels and own-script exceptions

Group labels, option labels, status lines, heading, close name,
and footer line render in the current language from the catalog,
with three exceptions that never localise, because a visitor who
cannot read the current language must still find their way out:

- The Language options are always "English" and "বাংলা" (the
  Bangla own-script name for Bangla), in both modes. No flags.
- The Numerals explicit options always carry their digit examples
  (section 5.4): "0123" for Latin, "০১২৩" for Bengali.
- The wordmark and component names stay as section 4.1 requires.

Bangla labels set the wrap point: option labels wrap to two lines
inside the option minimum rather than shrinking, truncating, or
dropping below type floors.

### 8.3 Segmented option geometry and states

Each group is a segmented track of native radio inputs, one
`name` per group, visually hidden inputs with label elements as
the visible options. Native radios are the semantics; no
`role="radio"` reimplementation, no `aria-pressed` buttons, never
mixed in one control (`inputs.md` section 5.7).

| Measure | Value |
| --- | --- |
| Track fill | `--bz-surface-inset` |
| Track radius | `--bz-radius-md` (12px) |
| Track padding | 4px |
| Gap between options | 4px |
| Option minimum block size | 48px, grows with wrapped Bangla labels |
| Option minimum inline size | 44px; options share the track equally (`flex: 1`) and wrap to a second row inside the track rather than shrinking below 44px |
| Option radius | `--bz-radius-sm` (8px) |
| Option padding | 8px block, 6px inline |
| Option label | `body-sm`, weight 600 unselected, 700 selected, centred, wrap allowed, never truncated |
| Check slot | 20px inline size reserved in every option, `check` icon at 16px when selected, empty otherwise, so selection never shifts label position |
| Border | 1px transparent reserved on every option; selected edge `--bz-primary` |

States:

- **Unselected:** transparent fill over the track, label
  `--bz-text`, no check mark. (Muted label text from the inputs
  spec is not used here; these labels are the control's only
  content and take full text colour in both schemes.)
- **Hover:** fill `--bz-surface-muted`, label unchanged. Paint
  only, no transform, in both motion modes.
- **Selected:** fill `--bz-primary-soft`, 1px `--bz-primary`
  edge, `check` mark in `--bz-primary-text`, label weight 700 in
  `--bz-primary-text`. Four cues - fill, edge, mark, weight -
  colour last, per `colour-dark-cvd.md` section 10.2 generalised
  to all five groups. Identifiable in greyscale and under every
  CVD simulation without hue.
- **Focus:** the double ring of `focus-forced-colors.md` (2px
  inner, 3px outer, 5px footprint), external variant, drawn
  around the option label; the focused option raises above its
  neighbours so the ring never clips against the 4px gap or the
  track edge. Focus and selected are different marks and co-occur
  without masking: ring outside, edge and mark inside.
- **Pressed:** hover fill, no scale, no translation.
- **Disabled:** no option is ever disabled. Every combination is
  valid (law 1), forced-colors and OS settings change effects,
  never availability, and a disabled option would hide the
  visitor's own saved choice from them.

At 320px viewport the sheet content column is 288px (320 minus
16px padding each side); three-option groups (Theme, Numerals)
give each option about 90px, enough for two-line Bangla labels at
`body-sm` inside the 48px minimum, which grows to fit. Two-option
groups give about 140px each. No option shrinks below 44px inline
or 48px block at any width, text scale, or language; at 200
percent zoom the sheet scrolls and options wrap, targets intact.

### 8.4 Keyboard

- Tab reaches each group once, landing on its checked option;
  Shift+Tab leaves the same way. The panel's tab stops are: close
  button, then five groups - six stops total, trapped.
- Arrow keys move within the group and select on move (native
  radio behaviour): inline-next and inline-previous follow
  direction (ArrowRight/ArrowLeft swap meaning in RTL), Up and
  Down are previous and next in both directions, movement wraps
  at both ends. Selection follows focus, so each arrow press is a
  full toggle flip: persist, URL, patch, announce (coalesced per
  section 11). Space on the focused checked option is a no-op;
  there is no separate confirm step and no Enter-to-apply.
- Home and End are not claimed; native radio groups do not
  provide them uniformly and the groups hold at most three
  options.
- Escape closes from anywhere in the panel. No other key is
  intercepted; browser and OS chords pass through. The `/` search
  shortcut does not fire while the panel is open.
- Pointer: activating a label selects, persists, patches, and
  keeps the panel open and focus on that option, so several axes
  can be set in one visit and each effect is visible behind the
  scrim before closing. The panel never closes itself on a flip.

### 8.5 Announcements from the panel

Covered in section 11; the panel-specific rule is that the native
radio announcement (label, checked, position in group) is the
primary feedback, and the live-region message adds only the
consequence the radio cannot state.

## 9. Propagation and patch-never-remount

### 9.1 The patch contract

Every flip - panel, mode-strip exit, OS signal change, cross-tab
storage event, URL edit - applies as one patch with these
invariants, asserted by the checks in section 14:

- No route view remount: the `h1`, stage elements, and component
  host elements are the identical DOM nodes before and after.
- Focus stays on the identical element, including a focused
  control inside a demo, a focused radio in the panel, and text
  selection inside an input or code block. If the focused
  element's label text changes language, focus does not move and
  its accessible name updates in place.
- Scroll position is preserved within 1px of block offset, except
  the mode-strip entry and exit (section 6.4), where the heading
  anchor rule of 9.3 applies. Inline scroll inside rails and
  tables keeps its logical position: the same item stays at the
  inline-start edge across a direction flip.
- Demo state survives: cart contents, quantity, variant selection,
  open drawer or sheet inside a demo, toast stack, form values
  and validation state, gallery index, countdown deadline,
  playground preset and stage width. A toggle is a host attribute
  change, and components patch on attribute change by their own
  contracts; the shell never re-creates a component to apply a
  preference.
- Open shell overlays survive flips they did not cause: the
  preferences panel stays open across its own flips (8.4), and a
  cross-tab or OS flip does not close the drawer or search
  overlay.
- History length is unchanged; the hash rewrite is a replacement.
  Document title updates in the same patch.

### 9.2 Attribute propagation table

Root element (`html`) and every demo mount point (the host element
of each hosted component, plus stage containers that host plain
markup) receive, in the same patch:

| Axis | Root | Each demo mount point |
| --- | --- | --- |
| Theme | `data-bz-theme` = chosen; `data-bz-theme-resolved` = resolved; `color-scheme` = resolved | `theme` = resolved (`light` or `dark`) |
| Language | `lang` = `en` or `bn` | `lang` and `locale` both = `en` or `bn` |
| Numerals | `data-bz-numerals` = `default`, `latn`, or `beng` | `numerals` = `latn` or `beng` when explicit; attribute removed under Default |
| Direction | `dir` = `ltr` or `rtl` | `dir` = `ltr` or `rtl` |
| Motion | `data-bz-motion` = `system` or `reduce` | `motion` = `reduce` under Reduce, `auto` under System |

Notes:

- Setting both `lang` and `locale` on mount points is deliberate:
  component specs split between the two names for the locale
  resolution root, and setting both to the same value satisfies
  either contract today. Seat 85 ratifies one canonical name;
  the showcase then drops the other with no behaviour change
  (conflict C10).
- Mount points created after a flip (route change, lazy demo,
  preset change) are stamped with the current resolved state
  before they are connected, so a component never paints one
  frame in the wrong scheme, language, direction, numerals, or
  motion and then corrects. The stamp is part of mounting, not a
  patch after it.
- Foundations specimens that intentionally show both schemes or
  both digit systems side by side are exempt from the mount stamp
  for the axis they demonstrate, and are labelled as specimens;
  the exemption is per specimen, declared in that page's spec,
  never a general stage island.
- The shell never sets host `--bz-*` token values to force a
  scheme; tokens resolve from the canonical tables by scheme.
  Host-token override remains a consumer mechanism the showcase
  does not use against its own components.

### 9.3 Scroll anchoring on strip entry and exit

Entering or leaving RTL adds or removes the 52px mode strip below
the header. To keep the reader's place, the shell records the
block offset of the first heading or stage at or below the
scroll-pad line before the patch and restores that element to the
same offset after it, within 2px, with instant scrolling in both
motion modes. At the very top of a route no compensation applies
and the strip simply appears. The same rule covers the coverage
marker insertion on a language flip if it changes block heights
above the anchor.

## 10. Pre-paint application: no flash of wrong state

A small inline script in the document head, after the shell
stylesheet and before any body markup, resolves all five axes and
stamps the root before first paint. It is the only inline script
the shell permits itself (with the boot watchdog of shell section
14 sharing its budget), contains no external reference, and is
counted in the 60KB shell-plus-index gzip budget; its own ceiling
is 2KB gzip.

Order of operations, all synchronous, none deferred:

1. Read the hash query; extract and validate the five toggle
   parameters against their closed sets.
2. Read the five persisted keys, each guarded so a throwing
   storage read yields absence, not an exception.
3. Resolve chosen and resolved per section 2.1, reading
   `prefers-color-scheme` and `prefers-reduced-motion` through
   `matchMedia` where available.
4. Stamp the root: `lang`, `dir`, `data-bz-theme`,
   `data-bz-theme-resolved`, `data-bz-numerals`,
   `data-bz-motion`, and `color-scheme`.
5. Read the resolved `--bz-bg` token from computed style and set
   the `theme-color` meta; on any failure leave the meta as
   authored.
6. Mark the document as preference-stamped so the shell module,
   when it boots, adopts this state instead of re-resolving into
   a different one. The module re-reads inputs only on the change
   events of section 2.1.

Guarantees:

- First paint is already in the resolved scheme, language
  direction, and motion state: no dark flash on a light choice,
  no LTR paint before an RTL link settles, no animated frame
  before reduction applies. Static fallback markup (shell section
  14) is authored in English LTR and is replaced on boot; the
  pre-paint stamp still applies scheme and direction to it, so a
  slow connection shows readable content in the visitor's scheme,
  never a white flash.
- The script tolerates malformed hashes, missing `matchMedia`,
  and throwing storage, and never throws: any internal failure
  leaves the authored defaults (English, LTR, system theme and
  motion, numerals Default) and the page still boots.
- The script writes nothing: no storage write, no hash rewrite.
  Invalid-parameter stripping and URL normalisation happen in the
  shell module after boot, by history replacement, without a
  repaint of wrong state because resolution already ignored the
  invalid values.

## 11. Announcements

One polite live region for the shell (shell section 2.1), visually
hidden, never a toast, never focusable, never assertive. Toggle
feedback uses it under these rules:

- Exactly one message per flip, stating the consequence in the
  current language, from catalog templates. The native radio
  announcement already states the option and its checked state;
  the live message never repeats the option label alone. Draft
  English templates (Bangla counterparts catalog-owned, speaker
  reviewed):
  - Theme Light or Dark: "Theme set to Dark. Saved on this
    device." (scheme word substituted; the saved clause appears
    only when the flip persisted, not for URL or OS changes.)
  - Theme System: "Theme follows your system, currently Dark."
  - Language Bangla: the message is in Bangla, naming the switch
    and, when non-zero, the untranslated count on this page
    (section 4.4). Language English: "Language set to English."
  - Numerals explicit: "All numbers now use Bengali digits,
    including prices." Numerals Default: "Numbers use the
    default: Latin digits for prices and codes, counts follow
    the language."
  - Direction RTL: "RTL test mode on. Layout is mirrored for
    testing; this is not a translation." Direction LTR: "RTL
    test mode off. Layout is left to right."
  - Motion Reduce: "Motion reduced on this page." Motion System:
    "Motion follows your system setting." plus, when the OS
    already reduces, "Your system already reduces motion."
- Coalescing: rapid flips (arrow-keying through a group, flipping
  several axes in one panel visit) replace the pending message;
  the region is cleared and the latest message set after 300ms of
  quiet, so a screen reader hears the settled state once, not a
  queue of intermediates. The visual patch itself is never
  delayed by coalescing.
- Source honesty: OS-driven and cross-tab flips announce with
  their source ("Theme changed to Dark, following your system.";
  "Preferences changed in another tab: theme Dark.") and never
  claim the visitor saved anything. URL-arrival state on cold
  load is not announced; the page simply is that way, and the
  panel status lines explain it on open.
- Language flip announcement is composed in the new language,
  including its numerals. No English accessible name survives a
  Bangla render, in announcements or anywhere else (shell
  section 6.2), except the exempt identifiers of section 4.1.
- Announcements never move focus, never open or close anything,
  and are identical in content whether the flip came from
  keyboard, pointer, mode strip, OS, or another tab, apart from
  the source clause.

## 12. Forced-colors summary for the panel and strip

Closed system-colour vocabulary only (`Canvas`, `CanvasText`,
`ButtonFace`, `ButtonText`, `ButtonBorder`, `Field`, `FieldText`,
`LinkText`, `Highlight`, `HighlightText`, `GrayText`, `Mark`,
`MarkText`); `forced-color-adjust: none` is banned in the panel,
the strip, and shell chrome with no exceptions.

| Element | Forced-colors expression |
| --- | --- |
| Panel and sheet | `Canvas` fill, 2px `CanvasText` border on exposed edges, scrim transparent |
| Heading, group labels, status lines, footer line | `CanvasText`; status and footer lines are essential text and never `GrayText` |
| Track | `Canvas` fill, 1px `ButtonBorder` edge |
| Unselected option | `Canvas` fill, `ButtonText` label, 1px `ButtonBorder` edge so the target boundary exists |
| Selected option | `Highlight` fill, `HighlightText` label and `check` mark, weight 700 retained |
| Focus | 3px `Highlight` outline, 2px offset; on a selected option the `Canvas` gap separates outline from fill |
| Close button | `ButtonFace` fill, `ButtonText` glyph and border |
| Mode strip | `Canvas` fill, `CanvasText` text and block-end border; exit button as secondary button (`Canvas`, `ButtonText`, `ButtonBorder`) |
| Untranslated marker chip | `Canvas` fill, `CanvasText` label and border |
| Shadows | Gone; borders carry every boundary the shadow carried |

Selected, focused, and current remain three distinguishable marks
with all hue removed, and every status line that explains an
override (theme under forced-colors, motion under OS reduce)
remains readable text, because in forced-colors those lines are
the only place the override is stated.

## 13. Mobile and desktop behaviour summary

| Aspect | Below 768px | 768px and up |
| --- | --- | --- |
| Panel form | Bottom sheet, full inline size, top corners `--bz-radius-sheet`, safe-area block-end padding | 360px popover anchored to the preferences button, `--bz-radius-lg` |
| Panel scroll | Own scroll, sticky header row, maximum block size per section 8 | Own scroll if needed at short heights, same sticky header |
| Options | Equal share of 288px-plus content column, wrap to two rows inside track before shrinking | Equal share of 328px content column (360 minus padding) |
| Entry button | Icon-only, accessible name "Preferences" | `sliders` icon plus visible "Preferences" at 1024 and up; icon-only 768 to 1023 |
| Mode strip | Wraps to two lines if needed; exit button stays 44px and moves below the sentence rather than truncating it | One row: icon, sentence, exit button at inline-end |
| Flip effects | Identical semantics, announcements, persistence at every width; no axis is desktop-only or mobile-only | Identical |

Landscape phones use the width rules as written; the sheet's
maximum block size follows the dynamic viewport height. At 400
percent reflow the sheet behaves as the narrow case. No toggle
target shrinks below 44px inline or 48px block at any width,
zoom, or text scale, and the shell never scrolls horizontally
because of the panel or strip in English LTR, Bangla LTR, or
English RTL.

## 14. Measurable acceptance checks

Every check runs in CI (validator plus browser-check matrix) or is
a named manual pass. "Looks right" is not a check.

### 14.1 Resolution and precedence

1. Precedence matrix: for each axis, seed combinations of URL
   value, persisted value, OS signal (theme and motion), and
   default; cold-load each and assert chosen, resolved, panel
   checked option, and root attributes. URL beats persisted beats
   OS beats default in every cell.
2. A URL override writes nothing: cold-load with all five
   parameters non-default, navigate two routes, assert
   `localStorage` still holds the prior five values byte-for-byte
   and the parameters persist in the hash.
3. Invalid values (`theme=blue`, `lang=BN`, `motion=full`,
   `numerals=bengali`, `dir=sideways`) resolve from the next
   precedence level, are stripped from the hash by replacement,
   and produce no console error. Duplicate keys take the first.
   A malformed percent sequence renders defaults.
4. Toggle write shape: flipping each axis to a non-default value
   persists the key, adds the parameter, keeps history length
   unchanged, and preserves route-local parameters byte-for-byte;
   flipping back to default removes the parameter (and, for
   numerals Default, removes the storage key).
5. Storage throwing (emulated): every flip still applies,
   announces, and updates the URL; no error UI appears; cold load
   resolves from URL or default.
6. Cross-tab: changing each key in a second tab patches the first
   tab within one storage event, focus and scroll unchanged, and
   a URL override in the first tab continues to win for its axis.
   No tab writes storage in response to a storage event (write
   count assertion).

### 14.2 Theme

7. No island: in dark resolved scheme, computed background of
   header, sidebar, stage frame, code block, and one demo
   component surface all resolve from dark tokens; the same
   assertion inverted in light. A foundations specimen exemption
   is the only allowed mismatch and carries its specimen label.
8. System follows live OS change: flip the emulated
   `prefers-color-scheme` with System chosen; scheme patches,
   `theme` attribute on every mount point updates, focus node and
   scroll offset unchanged, no announcement while the panel is
   closed, one announcement while it is open. With Dark chosen,
   the OS flip changes nothing.
9. Transition suppression: during a scheme flip, no element
   reports a running colour transition; computed durations under
   the guard are 0ms; after two frames the guard attribute is
   gone.
10. `theme-color` meta equals the computed `--bz-bg` value in
    both schemes after cold load and after a flip; no literal
    colour value for it exists in shell markup (validator grep).

### 14.3 Language and coverage

11. Bangla render: aria snapshot of shell chrome contains no
    English accessible name outside the exempt identifier set;
    header height within 1px of English; navigation and panel
    labels wrap without truncation at 264px sidebar, 320px
    drawer, and 320px sheet; document title is the Bangla view
    name.
12. Identifiers byte-identical across the flip: tag names,
    attribute names, token names, slugs, code block text, and
    build marker unchanged; each carries `lang="en"` or an LTR
    island where section 4.1 requires.
13. Coverage honesty: seed a route fixture with three
    untranslated strings; in Bangla mode each renders English
    with `lang="en"` and exactly one visible marker per
    contiguous block; panel coverage line reports the count 3 in
    the active numeral system; flipping to Bangla announces the
    count. At zero untranslated, the line states completeness.
    Catalog completeness check fails the build on a missing
    shell-chrome Bangla key (negative test).
14. Language flip preserves route, query, preset, demo state,
    focus node, and scroll within 1px; own-script language
    options read identically in both modes.

### 14.4 Numerals

15. Default resolution: English plus Default shows Latin digits
    in prices and prose counts; Bangla plus Default shows Latin
    prices, OTP, phone, and IDs with Bengali prose counts and
    dates; explicit Bengali shows Bengali digits in prices and
    OTP; explicit Latin shows Latin prose counts in Bangla
    chrome. Lakh grouping intact in all four cells.
16. Attribute contract: explicit choices set `numerals` on every
    mount point; Default removes the attribute from every mount
    point; newly mounted demos are stamped before connection
    (no frame with the wrong attribute, asserted by mutation
    observer in the test).
17. Layout survival: flipping numerals changes no row height by
    more than 1px and moves no adjacent control, on a price
    summary, OTP, countdown, and quantity stepper fixture, in
    both languages. Accessible names use the visible digit
    system (aria snapshot).

### 14.5 Direction

18. RTL mirror: sidebar on the physical right, drawer opens from
    the right, header row mirrored, chevrons and cart mirrored,
    `search`, `close`, `check`, `info`, and logo mark unmirrored
    (transform assertions per registry flag), code and build
    marker LTR, OTP group LTR, amounts bidi-isolated.
19. Test-mode labelling: while RTL is active the mode strip is
    visible with its sentence and 44px exit button, the title
    carries the RTL test suffix, and the panel group label reads
    "Direction (RTL test)"; exiting via the strip persists `ltr`,
    removes the `dir` parameter, removes the strip, and restores
    the scroll anchor within 2px. No string in either catalog
    claims Arabic or Urdu support (validator grep over catalog
    values for the claim pattern, reviewed by hand).
20. Independence: English RTL and Bangla RTL both render with
    unchanged strings and numeral systems; direction flip changes
    no `lang` attribute and no storage key except
    `bazaar-ui-dir`.

### 14.6 Motion

21. Reduce collapses every duration token to 0ms in chrome and
    components (computed style sample across drawer, sheet,
    toast, badge pop, skeleton); end-state geometry, focus, and
    labels identical to the full-motion cell within 1px; open
    overlays stay open across the flip; in-flight animation cuts
    to end state.
22. No countermand: with OS reduce emulated, System and Reduce
    produce identical computed durations, the panel status line
    states the OS already reduces, and `motion=full` in the URL
    is stripped as invalid. Live OS reduce change under System
    patches silently with the panel closed.
23. `motion` attribute on mount points reads `reduce` under
    Reduce and `auto` under System, stamped before connection
    for late mounts.

### 14.7 Panel, keyboard, patch invariants

24. Panel geometry: popover 360px at 768 and 1440; sheet full
    width at 360 and 320; option block size at least 48px and
    inline size at least 44px in English and Bangla at both
    widths; selected option shows fill, edge, check mark, and
    weight 700 (computed style plus mark presence); greyscale
    screenshot cell keeps selection identifiable.
25. Keyboard: six tab stops in the open panel (close plus five
    groups), trapped; arrows move and select with wrap, inline
    direction honoured in RTL; Escape closes and returns focus
    to the preferences button; opening focuses the checked Theme
    option; `/` does not open search while the panel is open.
26. Patch invariants across all five flips, from keyboard and
    pointer: `h1` and one demo host node identity unchanged,
    focus node unchanged, scroll within 1px (strip rule excepted
    at 2px anchor), demo cart quantity and form value unchanged,
    history length unchanged, panel stays open.
27. Announcements: one polite message per settled flip with the
    section 11 content shape; three rapid arrow flips produce one
    message naming the final state; Bangla flip message is in
    Bangla with matching numerals; no assertive region is used.

### 14.8 Pre-paint, forced-colors, honesty scans

28. No flash: cold load with persisted dark and `theme=light` in
    the URL paints light in the first-paint screenshot and leaves
    storage untouched; the same for persisted RTL with `dir=ltr`,
    and persisted Reduce with no parameter (first frame already
    reduced). Pre-paint script at most 2KB gzip, no external
    reference, counted in the shell budget readout.
29. Forced-colors cell: panel, selected option, focus ring, mode
    strip, and untranslated marker identifiable by system colours
    plus non-colour cues; theme flip still persists and announces
    with the forced-colors status line shown; validator grep
    finds no `forced-color-adjust: none` in shell or panel CSS.
30. Rendered-text scan in English and Bangla, LTR and RTL, light
    and dark: zero emoji, zero external subresources, icon
    references only delivered registry keys (`sliders`, `close`,
    `check`, `info` for this surface), no flag stands for a
    language, counts in panel lines equal computed catalog and
    manifest counts.
31. Manual pass recorded per release: screen-reader flip
    announcements on one desktop and one mobile reader, Bangla
    panel-string review sign-off, owner design verdict on the
    panel and mode strip at 390 and 1440. Snapshot passes are
    never reported as screen-reader verification.

## 15. Conflicts flagged for seat 85 and audit seat 97

C1. **Numerals option count.** The programme brief and shell
section 6.1 describe numerals as Latin/Bengali; `typography.md`
section 2.3 ratifies a per-surface default that a two-option
control cannot represent as its resting state, and the shell
requires each group's default option to be its reset. Side taken:
three options - Default, Latin digits, Bengali digits - with
Default as absence in URL and storage, and the attribute removed
from mount points so component defaults apply. Seat 85 (token and
attribute reconciliation) and audit 97 ratify, or direct a
two-option control and accept which surface class it misdescribes
at rest.

C2. **No browser-language detection.** Precedence in the brief is
URL, persisted, OS, default; language has no OS signal in this
spec and `navigator.language` is deliberately unread, for
deterministic first paint and to collect no locale signal. Side
taken: first visit English LTR. Audit 97 ratifies or directs
detection, in which case it enters at the OS level for language
only and the pre-paint script grows accordingly.

C3. **URL channel.** `motion.md` section 10 writes `?motion=reduce`;
the shell is hash-routed and its query lives after the hash. Side
taken: hash query only, pre-hash search string ignored. Seat 85
ratifies the wording fix in the motion spec's showcase paragraph.

C4. **Parameter retention after a toggle write.** Shell section
1.3 drops a parameter when the new value equals the persisted-or-
default value, which after any panel flip is always true and
would strip the parameter the flip just wrote, breaking shell
law 4 (a copied link reproduces the view). Side taken: parameter
present if and only if chosen differs from the axis default
(section 2.2). Seat 85 reconciles the shell text; audit 97
confirms shareability outranks link brevity.

C5. **Theme propagation mechanism.** `colour-dark-cvd.md` section
10.1 resolves through `theme` attribute or `:host-context`
ancestor `data-bz-theme`, with support flagged for seat 85; shell
conflict C5 takes `data-bz-theme` on the root with a per-mount
fallback. Side taken here: per-mount `theme` set to the resolved
scheme is the primary mechanism, root attributes carry chosen and
resolved for chrome, guaranteeing chrome and stage together
regardless of `:host-context` support. Seat 85 ratifies; if it
instead standardises on `:host-context`, the mount stamp for
theme is dropped and sections 9.2 and 14.2 checks change
mechanism, not outcome.

C6. **Explicit Bengali numerals scope.** `showcase-home.md`
section 12 keeps demo prices Latin unless a component spec
explicitly selects Bengali for prices; `typography.md` permits
the host to select either system for either surface, and
`showcase-component-detail.md` section 9 lets the toggle
override. Side taken: an explicit Bengali choice flips every
class including prices and OTP, and the panel status line says
so; Default preserves the per-surface ruling. Audit 97 ratifies
the scope of an explicit choice.

C7. **`sliders` flip flag.** `icons-core-actions.md` registers
`sliders` as flipping in RTL; shell sections 6.2 and 13.5 list it
among non-flipping icons. Side taken: the registry flag wins,
one mechanism owns flipping, and the shell text is corrected to
match. Seat 85 (manifest reconciliation) rules; geometry and
labelling are unaffected either way.

C8. **RTL mode strip.** The shell layout has no strip below the
header; this spec adds one while RTL is active so screenshots
and shared views carry their test-mode label, with an exit
button. Side taken: strip in flow, 52px minimum, scroll-anchor
compensation. Audit 97 ratifies the layout addition or directs
panel-and-title-only labelling, accepting unlabelled mirrored
screenshots.

C9. **Panel initial focus.** The drawer opens to its close
button (shell section 9.2); this spec opens the preferences
panel to the checked Theme option, because the visitor opened it
to change a setting and Escape plus trap wrap keep close
reachable. Side taken: first control, dialog labelled and
described. Audit 97 ratifies one convention for both overlays or
keeps the distinction with reasons recorded.

C10. **Locale attribute name.** Component specs split between
`locale` and `lang` as the resolution root. Side taken: the
showcase stamps both, same value, on every mount point. Seat 85
ratifies one canonical name for the library; the showcase drops
the other in the same change.

C11. **Undelivered toggle icons.** `colour-dark-cvd.md` section
10.2 specifies sun, moon, and monitor icons for the theme group;
no delivered spec contains those keys, and `settings` remains
unowned (shell C1/C2). Side taken: text-only options for all five
groups, `check` mark as the only in-panel icon, `sliders` as the
entry glyph. Seat 85 or 97 assigns the missing bodies or ratifies
text-only permanently; appliers invent no glyphs.

C12. **Segmented selected treatment.** `inputs.md` section 5.7
selects with surface fill, border-strong edge, and small shadow;
`colour-dark-cvd.md` section 10.2 selects with primary-soft fill,
primary edge, filled icon, and weight. Side taken: the colour
spec's treatment, minus the undelivered filled icon, plus the
`check` mark and weight 700, generalised to all five groups so
selection reads identically across the panel. Seat 85 ratifies
one segmented treatment library-wide; if inputs wins, geometry,
marks, and forced-colors mapping here are unchanged and only
fill and edge tokens swap.
