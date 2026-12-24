# BazaarUI — Showcase component detail page (template for every component)

Seat 76 of 100, Phase 2 design. This specification fixes the one
template every component detail page in the showcase follows: anatomy,
order, measurements, playground behaviour, code presentation, API
tables, states gallery, do/don't, accessibility notes, related
components, and previous/next navigation. It is a design specification
only; it changes no product code. Appliers build the template once and
generate every component page from the machine-readable API manifest;
no component page is hand-authored HTML.

Binding inputs, in precedence order:

1. `design/colour-light.md` and `design/colour-dark-cvd.md` are the
   canonical colour token values. This spec names tokens only, never
   values. No hex, no primitive `--bz-p-*` reference, no fallback
   literal appears in the detail template.
2. Phase 1 showcase IA (`research-integration.md`, batch 7): hash-routed
   lazily mounted documentation shell; Home, Components index,
   Component detail with states matrix and API/accessibility/honesty
   sub-anchors, Foundations, Patterns; legacy tag anchors alias to
   detail routes; global toggles theme system/light/dark, language
   English/Bangla, numerals, RTL test mode, motion preview, all 44px,
   persisted, URL-overridable; detail route at most 35KB gzip,
   dynamic import per component; honest demo-data charter.
3. Foundation specs seats 1-12 (spacing, radius/shadow, typography,
   motion, focus/forced-colors, buttons, inputs, badges/chips, cards,
   icon geometry) and the component spec for the component being
   documented, whose showcase-fixtures section fixes which states must
   exist.
4. Icon keys only, from the delivered registry (seats 13-24 as
   reconciled in `design-integration.md` batch 2). Zero emoji anywhere:
   not in chrome, not in demo data, not in code snippets, not in event
   log output. Everything custom-built, including icons; no external
   font, script, stylesheet, image, or syntax highlighter.

## 0. Decisions this slice ratifies

D1. **One generated template, zero hand-written pages.** Every field on
the page comes from the API manifest entry for the component (tag,
file, name, category, purpose, attributes, properties, slots, events,
tokens consumed, states, examples/presets, size tier, related tags)
plus the component spec's fixture list. If a fact is not in the
manifest, the page does not state it. A missing manifest field renders
the section's explicit empty form (section 8.6), never invented prose.

D2. **Presets first, manifest controls second, freeform never.**
Phase 1 ruled "curated state presets, not a knob editor". This spec
keeps that ruling as the primary interaction and adds a bounded
control panel generated from the manifest for the secondary one. The
reconciliation, and its limits, are section 5.1 and conflict C1. No
control exists for anything the manifest does not declare, and no
control can put the component into a state its real API cannot reach.

D3. **The playground runs the real component file.** The preview mounts
the actual single-file component, dynamically imported from its real
path, with the real attributes/properties/slots the controls set. No
mock, no screenshot, no re-implementation, no iframe copy. What the
visitor sees is what a host page gets, including its failure states.

D4. **The code snippet is generated from live playground state.** The
snippet under the playground always shows the exact markup that
produces the current preview, preceded by the single-file import line.
Editing a control rewrites the snippet; the snippet is never a stale
hand-written example that disagrees with the preview.

D5. **Honesty is structural, not a disclaimer paragraph.** Fictional
demo data is labelled where it appears; event log shows real emitted
events only; invalid control input shows the component's real
unavailable/empty rendering, not a corrected guess; counts, prices,
deadlines, and stock in fixtures obey the honest demo-data charter
(exact arithmetic, absolute deadline beside any relative form, exact
stock, scoped verified claims, simulated flows labelled simulated).

D6. **The page documents the API it can prove.** API tables are
generated from the same manifest the validator checks code against,
so a table row that disagrees with the component is a CI failure, not
a documentation bug a reader discovers. Token table lists only tokens
the component actually consumes (its alias block), with role, never
values.

D7. **Detail page chrome is showcase-owned and visually quieter than
the component.** The component under documentation is the loudest
thing on the page. Chrome uses `--bz-bg`, `--bz-surface`,
`--bz-surface-muted`, `--bz-border`, `--bz-text`, `--bz-text-muted`,
and `--bz-primary-text` for links; sale, saved, success, warning, and
danger fills appear in chrome only inside the states gallery and
do/don't examples where the component itself produces them, plus the
single danger-tint form for a genuinely broken fixture (section 12).

D8. **Every section is deep-linkable.** Sub-anchors for playground,
code, states, API, accessibility, honesty/do-don't, related. Legacy
tag anchors (the pre-redesign per-tag fragment) alias to the detail
route. A copied link restores route, section, preset, and global
toggles (section 3.3).

## 1. Route, shell relationship, and page order

### 1.1 Route shape

- Canonical route: `#/components/<tag>` where `<tag>` is the full
  custom-element tag name, for example `#/components/bz-product-card`.
  Tag names are identifiers: Latin, lowercase, hyphenated, never
  localised, never translated in Bangla mode.
- Section sub-anchor: `#/components/<tag>/<section>` with section one
  of `playground`, `code`, `states`, `api`, `accessibility`,
  `guidance`, `related`. No section means top of page.
- Preset and toggle state ride in the query portion after the route
  (section 3.3). Unknown tag renders the shell's not-found state with
  the closest matching tags listed as links; it never silently
  redirects to a different component.
- Legacy alias: a bare `#<tag>` fragment (the old single-page anchor
  form) resolves to `#/components/<tag>` and rewrites the URL in
  place without adding a history entry.

### 1.2 What the shell owns vs what this template owns

The shell (showcase batch, seats 73-84) owns: top bar, global toggles,
components index, search, foundations and patterns routes, footer,
skip link, route mounting and focus management on route change. This
template owns everything inside the detail route's main landmark,
from breadcrumb to prev/next. The template must not re-implement a
global toggle; it reads shell state and reacts (section 9). Where
this spec states a shell behaviour it depends on (focus to heading on
route change, toggle persistence), it is a requirement on the shell,
flagged in section 17 if unconfirmed.

### 1.3 Section order (fixed for all 32 components)

1. Breadcrumb (Components / category / component name).
2. Title block: name, tag, category, purpose, status facts row.
3. On-this-page anchor list (desktop rail; mobile disclosure).
4. Playground: preset row, preview stage, control panel, event log.
5. Code: import line plus generated snippet, copy button.
6. States gallery (the states matrix).
7. API reference: attributes, properties, events, slots, tokens.
8. Guidance: do/don't pairs, honesty notes for this component.
9. Accessibility notes for this component.
10. Related components.
11. Previous / next component navigation.

Order rationale: a visitor evaluates in the order see it, copy it,
see its states, read its contract, learn its misuse modes, check its
accessibility, move on. API tables never precede the live component;
a page that opens with a table teaches that the table is the product.

A section with no manifest content still renders its heading and its
empty form (section 8.6), so the anchor list and muscle memory are
identical on every page. The only section that may be omitted whole
is Related, when the manifest declares no related tags and the
category has no other member; prev/next always renders (section 11).

## 2. Layout geometry

All spacing from the `--bz-space-*` scale (seat 3). All radii from
seat 4. Type roles from seat 5; role names below are that spec's.
Control heights never below 44px. Logical properties everywhere;
physical left/right appears only in this prose when naming a
non-flipping element.

### 2.1 Page frame

| Element | Desktop (1024px and up) | Tablet (768-1023px) | Mobile (below 768px) |
|---|---|---|---|
| Content max inline size | 1200px, centred | 100% | 100% |
| Page gutter (inline) | `--bz-space-9` (32px) | `--bz-space-8` (24px) | `--bz-space-6` (16px); `--bz-space-5` (12px) below 360px |
| Block padding top | `--bz-space-8` (24px) below shell bar | `--bz-space-7` (20px) | `--bz-space-6` (16px) |
| Block padding bottom | `--bz-space-11` (48px) | `--bz-space-10` (40px) | `--bz-space-9` (32px) |
| Section gap (between numbered sections) | `--bz-space-10` (40px) | `--bz-space-9` (32px) | `--bz-space-9` (32px) |
| Heading-to-content gap | `--bz-space-5` (12px) | `--bz-space-5` | `--bz-space-4` (8px) |

The 1200px cap is a reading measure, not a component constraint: the
preview stage inside it may be narrower than the component's widest
form, which is exactly what the viewport switcher (section 5.5)
exists to disclose. The stage never pretends to be wider than it is;
its current inline size is printed on the stage frame (section 5.4).

### 2.2 Two-column region (playground and API)

- At 1024px and up, the playground is two columns: stage column
  flexible (minimum 480px), control column 320px fixed, column gap
  `--bz-space-8` (24px). Event log sits under the stage, full stage
  width. Code block spans the full content width below both columns.
- At 768-1023px, stage full width, control panel below it in two
  control columns (each minimum 240px, gap `--bz-space-6`), event log
  below controls.
- Below 768px, single column in DOM order: preset row, stage, control
  panel (one column), event log, code. DOM order equals visual order
  equals tab order at every width; the desktop two-column layout is
  achieved with grid placement that preserves source order
  (stage, controls, log), never by reordering nodes.

### 2.3 On-this-page rail

- At 1280px and up, a 200px rail at the inline-end of the content,
  sticky below the shell bar with `scroll-padding` clearance per the
  focus spec formula, listing the seven section anchors. The content
  column shrinks; the 1200px cap includes the rail.
- Below 1280px, the anchor list is a horizontal wrapping row of links
  under the title block (each link minimum 44px block size, padding
  `--bz-space-3` block, `--bz-space-4` inline), not a disclosure:
  seven short links wrap to at most two rows at 320px in English and
  three in Bangla, which is cheaper than a collapsed control a
  visitor must discover. Current section is indicated by
  `--bz-primary-text` plus weight 600 plus a 2px underline offset 4px;
  never colour alone. Indication updates on scroll and on anchor
  activation; it is not a tab widget and takes no roving tabindex —
  every link is its own tab stop (navigation landmarks are not
  composites, Phase 1 keyboard law).

### 2.4 Surfaces and separation

- Page background `--bz-bg`. Title block sits directly on `--bz-bg`,
  no card. Playground stage frame: `--bz-surface` fill, 1px
  `--bz-border`, `--bz-radius-lg`, `--bz-shadow-0`. Control panel:
  `--bz-surface` fill, 1px `--bz-border`, `--bz-radius-lg`,
  shadow 0. Event log and code block: `--bz-surface-inset` fill, 1px
  `--bz-border`, `--bz-radius-md`, shadow 0. API tables: `--bz-surface`
  with row hairlines `--bz-border`. States gallery cells:
  `--bz-surface`, 1px `--bz-border`, `--bz-radius-md`. Do/don't
  panels: `--bz-surface` with a 3px inline-start edge (section 10).
  Related cards: `--bz-surface`, 1px `--bz-border`,
  `--bz-radius-md`, `--bz-shadow-0`, hover `--bz-shadow-1` via
  pre-painted layer opacity (no shadow animation, seat 4).
- Elevation is never used to mean selected, current, or important.
  Selected preset, current anchor, and active viewport width use
  ring plus weight plus a second cue (check icon or underline),
  per seats 4 and 10.

## 3. Title block, breadcrumb, and URL state

### 3.1 Breadcrumb

Rendered with the real `bz-breadcrumb-trail` component (dogfooding is
the proof method; the showcase uses the library it documents wherever
a component exists for the job). Items: Components (link to index),
category name (link to index filtered to that category), component
name (current page, not a link). Minimum block size 44px including
hit area. In Bangla mode the two link labels localise; the component
name follows section 3.2's name rule.

### 3.2 Title block anatomy

Top to bottom, gaps `--bz-space-4` (8px) unless stated:

1. **Eyebrow row:** category name in `label-sm` role, uppercase in
   Latin only (Bangla resets case per typography spec), colour
   `--bz-text-muted`; beside it, size-tier badge (manifest size tier,
   for example "Size tier M") as a neutral chip: `--bz-surface-muted`
   fill, `--bz-text` label, `--bz-radius-pill`, `badge` type role,
   block padding `--bz-space-2`, inline padding `--bz-space-4`. The
   tier is a budget fact, not a quality claim; no "lightweight" or
   similar adjective is generated.
2. **Title:** component display name, `display-sm` role (28px) on
   mobile, `h1` visual size from the type scale on desktop (the
   element is always the page `h1`; role is chosen by hierarchy, not
   element). Colour `--bz-text`. In Bangla mode the name localises if
   the manifest carries a Bangla name; otherwise the English name
   stands with `lang="en"` on the span so screen readers switch
   pronunciation. A machine-translated name is never generated.
3. **Tag line:** the tag in mono at `body-sm` size (mono restricted to
   codes and IDs, seat 5; a tag is a code), colour `--bz-text-muted`,
   preceded by no label. Beside it a copy-tag button (icon key `copy`,
   44px hit area, accessible name "Copy tag name bz-product-card").
   Copy feedback per section 6.3.
4. **Purpose:** one to three sentences from the manifest, `body` role,
   `--bz-text`, maximum measure 72ch. The purpose states what the
   component is for and, where the component spec draws a boundary
   (gallery browses, viewer inspects), what it is not for. Purpose
   text passes the banned-copy scan (no superlatives, no unverifiable
   claim); a purpose that fails the scan fails CI, not review.
5. **Facts row:** a wrapping row of label/value pairs, `body-sm`,
   gap `--bz-space-7` (20px) inline, `--bz-space-3` block. Facts, in
   order, each rendered only if the manifest carries it: file name
   (mono, for example `product-card.js`), attributes count, events
   count, slots count, form-associated yes/no, size tier. Counts are
   computed from the manifest arrays at render, never stored as
   numbers that can drift. "Form-associated: No" is stated plainly
   where false; absence of a capability is documentation, not a gap
   to hide.

### 3.3 URL state and restoration

- Query keys, all optional: `preset=<preset-id>`, plus the shell's
  global toggle keys (theme, language, numerals, direction, motion).
  Playground control edits beyond the preset are **not** serialised
  into the URL: a shared link must land on a curated, honest state,
  not on a stranger's half-edited knob combination that may render an
  unavailable state with no context. The preset id is the shareable
  unit. This is the URL-level expression of D2.
- On load with a preset id, that preset is applied before first paint
  of the stage (no flash of default then preset). Unknown preset id:
  default preset applies and a caption under the preset row states
  the requested preset was not found and the default is shown; no
  silent substitution.
- Browser back/forward restores route, section scroll position, and
  preset. Control edits do not create history entries. Changing
  preset replaces the query value without a history entry (preset
  browsing is not navigation); changing component is navigation and
  does create one.

## 4. Manifest contract the template consumes

The template is only as honest as its input. Per component, the
manifest entry must carry, and the validator must cross-check against
the component file in both directions (Phase 1 validator law):

| Field | Shape | Template use |
|---|---|---|
| tag, file, name, category | strings; name optionally with Bangla name | title block, route, import line, prev/next |
| purpose | 1-3 sentences, banned-copy clean | title block |
| attributes | name, closed type (string, boolean presence-only, enum with values, int, count, money integer poisha, url allowlisted, offset datetime, json with schema), required or optional, default if presentational/mechanical only, description, example value | control generation, API table, snippet generation |
| properties | camelCase name, type, read/write, description; structured-data properties carry schema summary | control generation (section 5.3), API table |
| slots | name, description, fallback behaviour, required or optional | slot controls, API table |
| events | literal name, detail schema (key, type, sensitivity class), bubbles/composed, cancelable, description | event log subscriptions, API table |
| tokens | token name, role in this component | token table |
| states | state id, label, trigger (preset or attribute combination), fixture data | states gallery, preset row |
| presets | preset id, label, attribute/property/slot assignments, fictional-data disclosure flag | preset row, initial stage |
| related | ordered tag list | related section |
| size tier | tier id | facts row |
| accessibility notes | structured entries (section 10.2) | accessibility section |
| guidance | do/don't pairs (section 10.1) | guidance section |

Rules: a field the manifest schema does not define cannot appear on
the page. A component spec that documents behaviour the manifest
cannot express is a manifest-schema bug to file against the API-manifest seat (systems batch, seats 85-96), not a reason to hand-write page prose. Sensitivity classes
on event detail keys drive event-log redaction (section 5.7).

## 5. Playground

The playground is the page's centre and its honesty test. Anatomy, in
DOM order: section heading "Playground", preset row, stage frame
(with stage toolbar), control panel, event log. Heading is `h2`,
`h2` role. A one-line caption under the heading states the charter in
plain words: "Live component. Demo data is fictional." — localised,
`body-sm`, `--bz-text-muted`. The caption is always present, even
when a preset's data looks plausible; plausibility is exactly when
the label matters.

### 5.1 Presets first, controls second (the knob-editor reconciliation)

- The preset row is the primary interaction: curated states from the
  component spec's fixture list, each a real, reachable, honestly
  labelled state (for example product card: standard, compact,
  on sale with lowest-30-day reference, out of stock, price
  unavailable, sponsored). Selecting a preset sets attributes,
  properties, and slot content as one atomic assignment.
- The control panel is secondary and bounded: it exposes only
  manifest-declared attributes and scalar properties, each with a
  control matched to its closed type (section 5.3), each constrained
  to values the type admits. It exists so a developer can answer
  "what does this one attribute do" without leaving the page; it is
  not a design tool and carries no freeform styling, no token editor,
  no arbitrary HTML injection.
- Structured-data properties (arrays/objects: items, columns, options)
  get **no editor**. They are set by presets only, and the control
  panel shows them as read-only rows naming the preset that supplies
  them ("Set by preset: Standard"). A JSON text area would invite
  invalid states the component correctly renders as empty, teaching
  the visitor that the component is broken when the data is. The one
  exception: a preset may declare one structured field as
  visitor-editable through a purpose-built control the component spec
  defines (for example a quantity), never raw JSON.
- Any control edit moves the playground out of the named preset: the
  preset row's selected state clears and a "Modified from <preset>"
  caption appears with a Reset button (section 5.6). The page never
  claims a curated state name for a hand-edited combination.
- Invalid input is shown, not prevented into invisibility: where a
  control admits text entry (string, int, money), entering an invalid
  value applies it to the component and the component's real
  unavailable/empty rendering shows, with a field-level message under
  the control naming the expected type. The playground does not
  silently clamp, coerce, or revert. (Bounds the component itself
  enforces, such as quantity limits with binding-limit reasons, are
  the component's behaviour and show as such.)

### 5.2 Preset row geometry and behaviour

- Row of preset chips, wrapping, gap `--bz-space-4` (8px). Each chip:
  minimum block size 44px, inline padding `--bz-space-6` (16px),
  `--bz-radius-pill`, `label` type role. Unselected: `--bz-surface`
  fill, 1px `--bz-border-strong`, `--bz-text` label. Selected:
  `--bz-primary-soft` fill, 2px inset ring `--bz-primary`, label
  `--bz-primary-text` weight 600, plus `check` icon key at 16px
  before the label. Hover (pointer only): `--bz-surface-muted` fill
  on unselected. Focus: the double ring (2px `--bz-focus-inner` plus
  3px `--bz-focus-ring`, 5px footprint, inset variant where the row
  clips). Pressed feedback is fill change only; no scale, no pop —
  chrome does not borrow component motion.
- Chips are toggle buttons (`aria-pressed`), one pressed at a time,
  each its own tab stop. Arrow-key roving is not applied: this is a
  small set of independent commands, and Phase 1 reserves roving for
  composite widgets. Maximum presets per component: 12. A component
  with more fixture states than 12 shows its 12 most instructive as
  presets and the rest in the states gallery; the cap is a
  curation forcing function, recorded in the manifest.
- Preset labels name the state, not the data: "Out of stock", not a
  product name. Labels localise; preset ids never do.
- Simulated flows (a preset that fakes a host response, for example
  add-to-cart pending then added) carry the word "Simulated" in the
  preset label or its caption, and the simulation timing is fixed
  and disclosed in the caption (for example "Simulated host confirms
  after 1 second"). A simulation that can fail says so before it runs.

### 5.3 Control panel generation

Panel: heading "Controls" (`h3` role), caption "Generated from the
API manifest. Only declared attributes and properties appear here."
Controls grouped in manifest order under group headings where the
manifest groups them (Content, State, Behaviour); ungrouped
components get one unheaded list. Each control row: label (`label`
role), the attribute name in mono `caption` size beside or under the
label, the control, and a hint line (`body-sm`, `--bz-text-muted`)
from the manifest description, truncated to two lines with the full
text in the API table. Row gap `--bz-space-6` (16px); label-to-control
gap `--bz-space-3` (6px); control-to-hint gap `--bz-space-2` (4px).

Control matched to closed type, all native elements (native-first
keyboard law; no re-implemented select, checkbox, or switch):

| Manifest type | Control | Notes |
|---|---|---|
| boolean presence-only | Native checkbox with custom-drawn box per inputs spec | Checked means attribute present. No indeterminate state is offered; absence is the false form. |
| enum | Native select, or radio group when 4 or fewer values and labels are short | Includes an explicit "Absent (default)" option where the attribute is optional, so absence itself is testable. Invalid enum values are not offered; invalid-enum rendering is proven in the states gallery fixture, not by the control. |
| string | Text input, 44px minimum, `body` size (16px floor against zoom-on-focus) | Applies on input, debounced 150ms. Empty string and absent are distinct where the API distinguishes them: a clear-to-absent button (icon key `close`, name "Remove attribute <name>") sits in the row when a value is present. |
| int / count | Text input with `inputmode="numeric"`, never `type="number"` (inputs spec) | Negative and non-numeric entry applies and shows real rendering plus field message. Stepper buttons are not added; the component's own stepper, if any, is in the stage. |
| money integer poisha | Text input, `inputmode="numeric"`, hint states "Integer poisha" and shows the formatted taka equivalent as the visitor types, computed exactly | The hint conversion is arithmetic, shown with Latin numerals; it never rounds. A float entry is invalid input, shown as such. |
| url allowlisted | Text input with hint naming the allowlist rule | A disallowed scheme applies and the component's refusal renders; the field message names the rule. The playground never fetches the URL. |
| offset datetime | Text input, hint shows the required format with a fictional example | Relative deadlines in fixtures are computed from page load with the absolute end shown (charter); the control edits the absolute value. |
| json with schema | No editor; read-only row (section 5.1) | Row shows attribute name, "Set by preset", current preset name. |
| scalar property (no attribute form) | Same control as its type, labelled with the property name and a "Property" tag | Setting it sets the JS property, and the snippet shows the property assignment form (section 6.2), never a fake attribute. |
| slot | Preset-supplied content toggle where the manifest declares optional slot content: checkbox "Show <slot> content" | Slot content itself is fixture markup from the manifest, fictional and labelled. No HTML editor. Required slots are always populated by the preset and get no toggle. |

Further control rules:

- Required attributes are marked with the word "Required" in the
  label row (both required and optional rendered, inputs spec), and
  removing a required attribute's value is allowed precisely so the
  visitor can see the component's missing-data rendering; the field
  message states the attribute is required. Honesty includes showing
  the hole.
- Controls reflect current component state after any change, including
  changes the component itself makes through its events where the
  manifest declares a controlled-state contract: if the visitor
  interacts with the stage component and it emits a change event, the
  playground (acting as host) applies the declared host update and
  the matching control updates to match. The playground is a correct
  host, demonstrating the contract, not a passive frame. Where the
  contract is host-controlled and the playground does not apply an
  update, the caption says so ("Host-controlled: this demo does not
  apply the change") rather than letting the component look broken.
- Control panel maximum height: none. The panel grows; the stage is
  sticky on desktop (section 5.4) so long panels scroll past a
  visible preview. Collapsing the panel behind a disclosure is
  banned: hidden controls teach that the API is smaller than it is.
  On mobile the panel follows the stage in flow; a "Back to preview"
  anchor link (44px) ends the panel when it exceeds one viewport.

### 5.4 Stage frame

- Frame: padding `--bz-space-7` (20px) desktop, `--bz-space-6`
  (16px) mobile; background is a checker-free flat `--bz-surface`
  with a 1px dashed `--bz-border` inner boundary marking the
  component's container box, so container-query behaviour is visible
  as the boundary the component actually sees. The dashed boundary is
  labelled in the stage toolbar with the current container inline
  size in px (Latin numerals, `caption` role, mono). A component
  wider than the stage scrolls inside the frame; the page itself
  never scrolls sideways. Overflow inside the frame is shown, not
  clipped silently: the frame shows a scroll affordance and the
  toolbar size readout turns `--bz-danger-text` with the word
  "Overflowing" when content exceeds the container. Overflow is a
  finding, not a styling embarrassment to hide.
- Stage toolbar, above the frame, one wrapping row, gap
  `--bz-space-4`: viewport width switcher (section 5.5), Reset
  button (section 5.6), and the size readout. Toolbar controls are
  chrome: ghost buttons per buttons spec, 44px, icon plus text label
  (icon-only chrome buttons are banned on this page except copy-tag,
  whose name is explicit; a documentation page is where labels earn
  their space).
- Desktop sticky: at 1024px and up the stage column (toolbar plus
  frame, not the event log) sticks with top offset equal to shell
  bar height plus `--bz-space-6`, while the control column scrolls.
  If the stage is taller than the viewport (full-height components:
  cart drawer, header plus content), stickiness disables for that
  component via manifest flag and the stage scrolls in flow; a sticky
  stage taller than the screen traps its own bottom.
- Overlay components (drawer, dialog-like, toast stack, media viewer)
  render inside the stage frame as their contained form where the
  component spec defines one; where the component is inherently
  viewport-fixed, the preset's trigger button sits in the stage and
  the overlay opens over the page as it would for a host, with focus
  trap and return per the component spec, and the event log records
  open/close. The stage caption states which form is shown:
  "Contained in stage" or "Opens over page". Faking a contained form
  the component does not have is banned.

### 5.5 Viewport width switcher

- Purpose: prove container-query behaviour honestly. The switcher sets
  the stage container inline size; it does not resize the browser,
  emulate a device, or claim to be a phone. Label above the group:
  "Stage width". Options, as toggle buttons in one group
  (`aria-pressed`, each a tab stop): `320`, `390`, `768`, `Full`.
  320 is the small-mobile floor, 390 the common phone width the
  browser-check matrix uses, 768 the tablet threshold, Full the
  available column width. Numeric labels are Latin numerals with
  "px" in the accessible name ("Stage width 390 pixels").
- Selected option: ring plus weight plus `check` icon, as preset
  chips. Switching animates the frame width only under motion-on
  (240ms, `--bz-ease-standard`, width is a sanctioned exception here
  because the frame is chrome demonstrating size; the component
  inside reflows by its own rules). Under reduced motion the width
  snaps. The component is never scaled with transform to fake a
  width; text stays real size, which is the point.
- On a mobile viewport narrower than a chosen stage width, the frame
  keeps the chosen width and scrolls horizontally inside its wrapper,
  with the size readout showing both numbers ("Stage 768px, screen
  390px, scrolls"). Shrinking the stage to fit while still labelling
  it 768 would be a lie with good intentions.
- Default stage width per component comes from the manifest (a
  product card defaults to 320 or a grid context; a header defaults
  to Full). Changing preset does not reset stage width; width is the
  visitor's instrument, preset is the specimen.

### 5.6 Reset

- Reset button (icon key `refresh`, label "Reset") restores the
  current preset's exact attribute/property/slot assignment, clears
  the modified caption, and clears the event log. It does not change
  stage width, theme, language, or any global toggle. Reset is
  always enabled, including on an unmodified preset, where it acts
  as remount: the component element is replaced with a fresh instance
  so entrance states and internal state replay honestly. Focus stays
  on the Reset button after activation; the stage does not steal it.
  A polite live-region announcement confirms: "Playground reset to
  <preset> preset."
- Remount on preset change likewise replaces the element rather than
  patching attributes one by one, unless the component spec defines
  patch behaviour as part of its contract, in which case one preset
  ("Patched in place") demonstrates patching and the rest remount.
  The distinction is labelled, because entrance animation on every
  preset switch would otherwise teach that patching re-animates.

### 5.7 Event log panel

- Panel under the stage: heading "Events" (`h3` role), caption
  "Real events from the live component, newest first." Clear button
  (icon key `trash` plus text label "Clear log", ghost variant,
  44px) at the heading row's inline end.
- The playground subscribes to exactly the events the manifest
  declares for this component, on the stage element, and logs each
  emission once. An event the component emits that the manifest does
  not declare is logged with a danger-tint row and the words
  "Undeclared event — manifest mismatch"; it is never swallowed,
  because surfacing drift is the log's job. Conversely, a declared
  event that never fires is visible by its absence against the API
  table; the log does not fabricate sample entries. Empty log state:
  one line, "No events yet. Interact with the preview." in
  `--bz-text-muted`. No placeholder sample event is ever shown.
- Entry anatomy, one row per event, block padding `--bz-space-4`,
  hairline `--bz-border` between rows: sequence number (Latin
  numerals, mono, `caption`), event name (mono, `body-sm`, weight
  600, `--bz-text`), elapsed time since playground mount or reset
  (mono, `caption`, `--bz-text-muted`, format seconds with one
  decimal, Latin numerals; wall-clock time is not shown, elapsed is
  what a developer correlating interactions needs), cancelable badge
  where the manifest declares cancelable ("Cancelable" chip,
  `--bz-surface-muted`), and the detail payload as formatted JSON in
  a mono block (`caption` size, `--bz-surface-inset` inset within
  the row, `--bz-radius-sm`, padding `--bz-space-4`), keys in
  manifest schema order, identity key first per event grammar.
- Redaction: detail keys whose manifest sensitivity class is the
  highest class (Class D in the OTP spec's terms: codes, full phone
  numbers, payment identifiers) are rendered as the string
  "redacted" with the key name visible. The log proves the event
  fired and its shape; it never displays a secret-shaped value, even
  a fictional one, because the habit is the lesson. Lower classes
  show real fictional values.
- Cap: 50 entries; the 51st emission drops the oldest and a footer
  line states "Showing latest 50 events. Older events dropped."
  Unbounded growth in a long session is a memory leak wearing a
  documentation costume. Log region maximum block size 320px with
  internal scroll; new entries do not auto-scroll the page, and
  auto-scroll within the log only if the visitor is already at the
  log's top (newest-first means the top is where new entries land).
- The log is not a live region per entry (a chatty component would
  flood a screen reader). It is a labelled region a visitor can
  navigate to; a visually hidden polite summary announces at most
  once per second, "N events logged, latest <event-name>", and only
  while focus is inside the playground. Full entries are readable in
  place with normal navigation.

## 6. Code presentation

### 6.1 Import line and snippet structure

Section heading "Code" (`h2`). The code block shows, in order:

1. The single-file import line, exactly one line:
   a module script element whose `src` is the component file path
   relative to a host page root, using the manifest file name (for
   example `components/product-card.js`). A caption above the block
   states the assumption in plain words: "One file. No build step, no
   dependencies. Adjust the path to where you place the file." The
   caption never claims a CDN, package registry, or versioned URL the
   project does not publish.
2. A blank line.
3. The generated element markup for the current playground state:
   tag, attributes in manifest order (not alphabetical; manifest
   order is the teaching order), boolean attributes bare, enum/string
   values double-quoted and escaped, money and count values as the
   integer the attribute carries, slot content indented two spaces
   per level. Attributes at their absent/default state are omitted,
   so the snippet is the minimal honest markup, not a dump of every
   default. Where a preset sets a structured attribute, the JSON is
   shown formatted across lines with two-space indent, keys in schema
   order, icon fields as icon keys (never emoji, never raw SVG).
4. Where scalar properties are set, a following script block showing
   the property assignments against a queried element, labelled by a
   comment line "Properties (set from script)". Properties are never
   disguised as attributes.

The snippet regenerates on every playground change (preset, control,
slot toggle) within the same frame budget as the stage update; a
snippet that lags the preview teaches distrust. Regeneration does
not move focus, scroll the code block, or announce per keystroke.

### 6.2 Code block geometry and typography

- Fill `--bz-surface-inset`, 1px `--bz-border`, `--bz-radius-md`,
  padding `--bz-space-6` (16px), mono stack at `body-sm` size scaled
  by the mono-in-context factor (seat 5), line height 1.55, colour
  `--bz-text`. Maximum block size 480px with internal scroll;
  horizontal scroll for long lines — code never wraps, because
  wrapped markup misrepresents attribute boundaries. Tab size 2.
- Syntax colouring, if applied, is generated at build time or by a
  hand-rolled tokenizer in the shell (zero dependencies, no external
  highlighter), and uses token names only: tag names
  `--bz-primary-text`, attribute names `--bz-text` weight 600,
  string values `--bz-success-text`, comments `--bz-text-muted`
  italic, punctuation `--bz-text-muted`. Colour is redundant: the
  code is fully legible in forced-colors and in greyscale, and no
  meaning rides on hue. If the tokenizer cannot colour a construct
  correctly, it leaves it plain; wrong colour is worse than none.
- Line numbers are not shown. The snippet is short by design; numbers
  would invite line-referencing a generated artefact that changes
  under the reader.

### 6.3 Copy button

- One copy button per code block, in the block's header row (block
  header: `--bz-surface-muted` strip, block padding `--bz-space-3`,
  inline padding `--bz-space-6`, file name in mono `caption` at
  inline-start, copy button at inline-end). Button: ghost variant,
  44px minimum block size, icon key `copy` at 18px plus text label
  "Copy". Copies the exact block text (import line plus snippet, or
  the property script where separate) with no added attribution, no
  trailing marketing comment.
- Feedback: on success the label becomes "Copied" with icon key
  `check` for 2 seconds, then reverts; a polite live region announces
  "Code copied." On failure (clipboard permission denied), the label
  becomes "Copy failed — select the code manually", the code block
  text is selected programmatically to make manual copy one step,
  and the announcement states the failure. Silent failure is banned.
  Focus remains on the button throughout.
- The same pattern serves copy-tag (section 3.2) with its own
  announcement. No other copy buttons exist on the page; API table
  rows are selectable text, not button farms.

## 7. States gallery

Section heading "States" (`h2`), caption: "Every state in the
component specification, as a live fixture. Demo data is fictional."
The gallery is the states matrix Phase 1 requires: the full fixture
list from the component spec's showcase-fixtures section, not only
the 12 presets.

### 7.1 Cell anatomy and grid

- Grid: columns repeat(auto-fill, minmax(280px, 1fr)) on desktop,
  gap `--bz-space-6` (16px); one column below 560px. Wide components
  (header, footer, checkout section, compare table) use full-width
  rows instead of grid cells, per manifest flag; the flag is about
  the component's minimum honest width, never about importance.
- Each cell: state label row (state name, `label` role, `--bz-text`;
  trigger summary in mono `caption`, `--bz-text-muted`, for example
  the attribute combination that produces it), then the live
  component fixture in a `--bz-surface` cell with 1px `--bz-border`,
  `--bz-radius-md`, padding `--bz-space-6`. The fixture is a real
  mounted instance with fixture data, interactive where the state is
  interactive. Screenshots are banned as state proof: a screenshot
  cannot be tabbed to, resized, or caught lying after a refactor.
- A cell whose fixture is an error/unavailable state is labelled as
  such in words ("Price unavailable — renders empty price area, no
  zero shown"), so the absence reads as the designed behaviour it is.
- Fixtures that need a host response (pending, success echo, failure)
  simulate it on the disclosed fixed timing and label the cell
  "Simulated". Fixtures with deadlines compute from page load and
  show the absolute end. Fixture arithmetic is exact and checkable
  from the visible numbers.
- Performance: gallery fixtures mount lazily as they approach the
  viewport (intersection observation, 200px margin) and the detail
  route budget (35KB gzip shell-side, component file dynamic-imported
  once and shared by stage, gallery, and do/don't) is measured with
  the gallery present. A component with many states does not get to
  blow the budget by mounting 40 instances eagerly; unmounted cells
  reserve their cell box with the state label visible, never a
  skeleton pretending to be the component.
- Gallery instances are not wired to the event log or controls. Their
  events go nowhere (or to a no-op host stub where the contract
  requires acknowledgement), and the caption says interactions here
  are for inspection; the playground is where events are logged.
  Focus order passes through gallery fixtures in DOM order; a gallery
  of interactive components is a long tab sequence, accepted and
  mitigated by the anchor list and section headings, never by
  `tabindex="-1"` on fixtures (hiding states from keyboard users
  hides them from the audit that matters).

### 7.2 Coverage rule

Every state named in the component spec appears as a cell, and every
cell maps to a named state. The validator compares the manifest
states list against the component spec's fixture enumeration as
recorded in the manifest; a state added to the spec without a
manifest entry fails CI. Context states (dark, Bangla, RTL,
forced-colors simulation, reduced motion, 200 percent text zoom) are
not gallery cells: they are global toggles applied to the whole page
(section 9), and duplicating them as cells would freeze one context
inside another. The one exception: a forced-colors **simulation**
cell is permitted where the component spec calls for it, labelled
"Simulation — real forced-colors depends on the visitor's system",
because the page cannot switch the visitor's OS setting. Simulation
is labelled simulation, always.

## 8. API reference tables

Section heading "API reference" (`h2`). Subsections in order:
Attributes, Properties, Events, Slots, Tokens. Each is an `h3` with
its own anchor under `api` (for example `#/components/bz-product-card/api`
lands at the section; subsection anchors append the subsection name).
Tables are generated from the manifest; column sets are fixed per
subsection so a developer's eye learns one shape.

### 8.1 Table geometry (all subsections)

- Full content width. Header row: `--bz-surface-muted` fill,
  `label-sm` role, `--bz-text`, block padding `--bz-space-4` (8px),
  inline padding `--bz-space-5` (12px). Body rows: `body-sm` role,
  block padding `--bz-space-4`, inline padding `--bz-space-5`,
  hairline `--bz-border` between rows, no zebra striping (striping
  is colour doing structure's job; hairlines suffice). First column
  (the name) is mono, weight 600, `--bz-text`, `white-space: nowrap`.
  Description column minimum 240px, wraps normally.
- Below 768px, each table scrolls horizontally inside a labelled
  region (`role="region"`, `aria-label` naming the table, focusable
  with `tabindex="0"` so keyboard users can scroll it) with a visible
  scroll affordance. Columns are never dropped, stacked into
  definition lists, or truncated on mobile: a developer on a phone
  gets the same contract, scrolled. The name column does not stick;
  sticky columns over scrolling code-like text cause more confusion
  than they cure at these widths.
- Every table has a real `caption` element (visually the subsection
  heading serves sighted readers; the caption names the table for
  assistive tech, for example "bz-product-card attributes"). Header
  cells use `scope="col"`; the name cell in each row uses
  `scope="row"`.

### 8.2 Attributes table

Columns: Attribute (mono name), Type (closed type name; enum lists
its values in mono, comma-separated, wrapping), Required (the word
"Required" or "Optional"), Default (the presentational/mechanical
default value in mono, or the words "None — absent renders empty"
where there is no data default; never a blank cell, blank reads as
undocumented), Description (manifest text, including invalid-value
behaviour where the type admits invalid input). Rows in manifest
order. An attribute with a Bangla label override or strings-catalog
entry notes it in the description.

### 8.3 Properties table

Columns: Property (camelCase mono), Type, Access ("Read/write" or
"Read-only"), Description. Structured-data properties summarise
their schema in the description (field names and which are required)
and state the no-data-default rule where it applies: absent or
invalid structured data renders the empty state, empty array is
honoured. Methods, where a component exposes them, appear as rows in
this table with type "Method" and their signature in mono; a separate
methods table is not created for the minority of components that
have them.

### 8.4 Events table

Columns: Event (literal name, mono), Cancelable ("Yes" with the veto
meaning stated in the description, or "No"), Detail (each key on its
own line: key mono, type, sensitivity marker where redacted in the
log), Description (when it fires, ordering against paired events,
no-op suppression where it applies). Bubbles and composed are stated
once in the subsection caption ("All events bubble and are composed")
because the grammar makes them uniform; a component that deviates
would be a validator failure, not a table footnote. Identity-first
payload order is visible in the Detail column's key order.

### 8.5 Slots and tokens tables

- Slots columns: Slot (name mono; the default slot is named
  "(default)"), Required, Fallback (what renders when empty, in
  words; "Nothing" is a valid explicit answer), Description
  (expected content kind, and any keyboard/tab-order consequence of
  slotting interactive content).
- Tokens columns: Token (name mono), Role in this component (for
  example "Selected ring", "Sale fill"). Only tokens the component's
  alias block consumes. No values, no swatches with invented
  appearance: a swatch, if shown, is a live 16px square painted by
  the token itself (`background: var(--bz-...)`) with a 1px
  `--bz-border-strong` edge, so it is correct in both themes by
  construction and honest in forced-colors by disappearing into the
  system palette. Caption states: "Values live in the colour
  foundations; override the token, not the component." A host
  overriding a token the component does not consume changes nothing,
  and the table is how they know.

### 8.6 Empty forms

A subsection with no entries renders its heading and one sentence,
`body` role, `--bz-text-muted`: for example "This component emits no
events." / "This component has no slots; all content comes from
attributes." The sentence is generated from a closed set per
subsection, never free prose, and the subsection is never omitted
(section 1.3). An empty attributes table cannot occur (every
component has at least its identity/state attributes under the API
grammar); if it does, that is a manifest failure surfaced as the
broken-fixture form (section 12), not an empty form.

## 9. Global toggles interplay

The shell's toggles (theme system/light/dark, language English/Bangla,
numerals, RTL test mode, motion preview) apply to the whole detail
page including stage, gallery, and chrome, immediately, without
remounting the component or losing playground state. Specifics:

- **Theme:** toggling re-resolves tokens; the component, chrome, code
  colours, and token swatches follow together. A visitor comparing
  light and dark sees the same preset in both. The stage frame does
  not keep a light island in dark mode or vice versa; an island
  would hide exactly the contrast failures the toggle exists to
  reveal. (Foundations colour pages may show side-by-side themes;
  the detail page may not.)
- **Language:** chrome labels, captions, preset labels, control
  labels and hints, table headers, and guidance localise from the
  strings catalog. Identifiers never localise: tag, attribute,
  property, event, slot, and token names, code block contents, event
  names and detail keys in the log, preset ids. Demo data inside the
  component follows the component's own locale contract (label
  attributes and strings property), and the playground sets the
  component's locale inputs the way a correct host would; where a
  fixture's fictional names are English proper nouns, they stay,
  marked with `lang` where needed, because fictional people do not
  change names when the UI language toggles. Numerals follow the
  typography ruling (Latin for price/OTP/phone/IDs, Bengali for prose
  counts/dates) and the numerals toggle overrides per its own spec;
  the event log sequence numbers and stage size readout stay Latin
  (they are developer instrumentation, in the ID class).
- **RTL test mode:** sets direction on the page; chrome and component
  mirror by logical properties; icon flip registry applies (cart
  flips per ruling R1; search, heart, star, check, payment marks
  never flip). Code block and event-log JSON stay LTR with
  `dir="ltr"` and bidi isolation, because code is LTR text even on an
  RTL page; the copy button and block header mirror around it.
  Prev/next arrows (icon keys `arrow-left`/`arrow-right` or chevrons)
  flip with direction so "next" points toward reading-forward.
- **Motion preview (System/Reduce):** Reduce collapses chrome and
  component motion per the motion spec's dual-trigger reset; stage
  width switching snaps; preset switching does not animate. The
  toggle never forces motion on for a visitor whose system says
  reduce beyond the preview's explicit, labelled override semantics
  in the motion spec.
- Toggle changes are announced politely ("Dark theme", "Bangla
  language") by the shell, persist across routes, and are
  URL-overridable (Phase 1). The detail template adds no toggle of
  its own; stage width and preset are page state, not preferences,
  and do not persist across components (a 320px stage chosen for a
  card must not silently shrink the header page).

## 10. Guidance and accessibility notes

### 10.1 Do / don't

Section heading "Guidance" (`h2`), containing do/don't pairs and the
component's honesty notes. Anatomy per pair: two panels side by side
at 768px and up (gap `--bz-space-6`), stacked below, Do first in DOM
and visual order. Each panel: header row with icon key and word —
`check-disc` plus "Do" in `--bz-success-text`; `error-cross` plus
"Don't" in `--bz-danger-text` — never colour or icon alone, the word
carries it. Panel fill `--bz-surface`, 1px `--bz-border`,
`--bz-radius-md`, 3px inline-start edge in `--bz-success` for Do and
`--bz-danger` for Don't. Body: the live mini-fixture or, where the
misuse is a data shape rather than a rendering, the offending markup
in a small code block; then one to two sentences stating the rule
and the consequence. A Don't panel that renders the component in its
misused state labels the fixture "Misuse example" so the broken
rendering is never mistaken for the component's normal form, and its
demo data obeys the charter (a Don't about fake discounts uses
fictional numbers whose arithmetic exposes the fake, not real-looking
claims).
- Pairs come from the component spec's honesty and misuse rules,
  recorded in the manifest as structured entries (rule, do fixture or
  markup, don't fixture or markup, consequence sentence). Minimum
  one pair, maximum four; a component with no recorded misuse mode
  states that plainly ("No known misuse pattern is recorded for this
  component yet.") rather than inventing a strawman Don't. Invented
  guidance is the documentation form of fabricated defaults.
- Honesty notes follow the pairs as a short list: the claims this
  component refuses to make (for example price-tag: no percent
  without lowest-30-day reference; rating: no average without count),
  each one line, `body` role, with a `shield-check` icon key at 18px
  in `--bz-primary-text` where the note is a refusal guarantee.
  These lines are generated from the manifest's honesty entries,
  which the honesty-copy audit seat reviews; the template does
  not soften them.

### 10.2 Accessibility notes

Section heading "Accessibility" (`h2`). Structured entries from the
manifest, rendered as a definition-style list: term (`label` role)
and description (`body` role), row gap `--bz-space-5`. The closed
term set, rendered only where the component has content for it, in
this order: Keyboard (keys and model, naming the native element or
composite pattern), Focus (tab stops contributed, focus return
behaviour), Names and announcements (accessible-name template,
live-region behaviour), Touch targets (minimum sizes where they
differ from 44px), Motion (what animates, reduced behaviour),
Forced colors (how state survives), Language and direction (Bangla
and RTL notes specific to this component), Known limits (honest
gaps, stated as limits with the workaround or the absence of one).
"Known limits" is mandatory content: a component with none recorded
renders "No known accessibility limits are recorded. This is a
statement about our records, not a guarantee." — the page never
claims full accessibility as a badge. No conformance badge, score,
or checkmark graphic appears in this section; claims are sentences
that can be tested, and section 14 turns them into checks.

## 11. Related components and prev/next

- **Related:** heading "Related components" (`h2`). Cards in manifest
  order, maximum 6, grid as states gallery. Card anatomy: component
  name (`h3` role, link), tag in mono `caption` `--bz-text-muted`,
  one-line purpose (first sentence of the manifest purpose, truncated
  grapheme-safely at two lines), category eyebrow. Whole card is one
  link (stretched-link pattern, one tab stop); no nested interactive
  elements, no live fixture inside the card (a live component inside
  a link is a keyboard trap with good branding). Hover: shadow layer
  per section 2.4 plus name underline; focus: double ring on the
  card. Related means "used with or confused with", curated in the
  manifest; algorithmic same-category filler is banned — if the
  manifest list is short, the section is short.
- **Prev/next:** after Related, a two-cell row (one cell each side,
  gap `--bz-space-6`; stacked full-width below 560px, Next first in
  visual order on mobile but DOM order Previous then Next at every
  width — visual reordering of navigation is banned, so on mobile
  Previous renders above Next; the thumb-reach argument loses to
  tab-order honesty). Each cell is a link card: eyebrow "Previous
  component" / "Next component" (`label-sm`, `--bz-text-muted`),
  name (`h3` role), tag mono `caption`, chevron icon key
  (`chevron-left` / `chevron-right`, flipping in RTL) at the
  reading-start/end edge. Order is the components index order
  (category order, then manifest order within category), so prev/next
  walks the same sequence the index shows. First component's
  Previous cell and last component's Next cell render as a disabled
  form: same box, `--bz-surface-muted` fill, text "Start of list" /
  "End of list", not a link, not focusable. Wrapping around silently
  is banned; the ends are ends.

## 12. Loading, error, and broken-fixture states of the page itself

- **Route loading:** the shell mounts the template skeleton only if
  the component file import exceeds 300ms; before that, the previous
  page or a blank main with the heading present. Skeleton blocks are
  `--bz-surface-inset` boxes matching title block and stage geometry,
  `aria-hidden`, with a polite "Loading <name>" announcement. No
  spinner-only state, no indeterminate progress claim.
- **Import failure** (component file fails to load): the stage and
  gallery cells render the error form — `--bz-danger-tint` fill, 1px
  `--bz-danger-text` edge, `error-cross` icon key, text stating what
  happened, the effect, and the next action ("The component file
  failed to load. The preview and states cannot render. Check your
  connection and reload."), plus a Reload button. Title, purpose, API
  tables, guidance, and accessibility sections still render from the
  manifest: documentation must not die with the demo. The failure is
  never rendered as an empty stage that looks like an empty state.
- **Manifest mismatch at runtime** (undeclared event, control for an
  attribute the element does not observe): surfaced in place per
  sections 5.7 and 8.6, logged to console as an error with the tag
  and field name. The page does not hide drift to look finished;
  in production this state should be unreachable because CI compares
  manifest and code in both directions, and its appearance is a
  release-blocking bug report the page itself files in words.

## 13. Dark, forced-colors, reduced motion, Bangla, RTL (template level)

- **Dark:** every chrome surface, border, and text colour above is a
  semantic token with a dark value in `colour-dark-cvd.md`; the
  template adds no dark-specific rule beyond token resolution and
  the elevation-by-lightness ladder (stage and panels sit on
  `--bz-bg` at their tier; shadow levels follow seat 4's dark
  values). Code string colour `--bz-success-text` and tag colour
  `--bz-primary-text` resolve to their dark text values, which the
  canonical tables guarantee against `--bz-surface-inset`. Token
  swatches paint by token, correct by construction. Selected preset
  ring `--bz-primary` plus check plus weight survives the CVD
  confusable-pair rules because selection is never hue-only.
- **Forced colors:** chrome maps to the closed system-colour
  vocabulary of the focus spec: page and panels `Canvas`, text
  `CanvasText`, links `LinkText`, borders `CanvasText` hairlines
  become visible boundaries (stage dashed boundary `CanvasText`),
  selected preset and active stage width `Highlight` background with
  `HighlightText` label plus the check icon, code block `Canvas`
  with `CanvasText` (syntax colour removed, weight retained), event
  log rows hairlined, do/don't edge colours replaced by the word and
  icon (already redundant) with panel border `CanvasText`, focus
  ring per focus spec. `forced-color-adjust: none` is banned in the
  template except the token swatch, which is on the closed swatch
  allowlist logic: the swatch's whole job is showing the token, and
  it carries a `CanvasText` border plus its token name in text beside
  it, so nothing is lost when the fill is overridden. Charts and
  histogram-like fixtures inside components follow their own specs.
- **Reduced motion:** dual-trigger (system preference or motion
  preview toggle) collapses all template transitions to
  `--bz-duration-0`: stage width snap, copy-feedback label swap
  without fade, anchor indication change instant, related-card hover
  shadow layer instant. Smooth scrolling to anchors is disabled
  under reduce (the Phase 1 defect: unconditional smooth
  `scrollIntoView` in the old showcase). End states are identical
  with motion on or off; nothing is revealed only by animation.
- **Bangla:** chrome strings from the catalog with Bangla line
  heights (typography spec: body 1.65, headings per role table);
  fixed-height rows (preset chips, toolbar buttons, table header)
  use minimum block sizes, never fixed heights, so Bangla labels
  grow instead of clipping. Table column minimums hold; Bangla
  descriptions wrap. Mono identifiers stay Latin with `lang="en"`
  where a screen reader would otherwise apply Bangla pronunciation
  to a tag name. Purpose and guidance Bangla text comes from the
  catalog, speaker-reviewed (Bangla strings/glossary seat); untranslated strings
  fall back to English with `lang="en"` marked, never machine
  translation at runtime.
- **RTL:** logical properties throughout the template; the two-column
  playground mirrors (stage at reading-start, controls after);
  anchor rail moves to the inline-end; do/don't edge moves to the
  inline-start; prev/next chevrons flip; code and JSON stay LTR
  isolated (section 9). Bidi isolation wraps every amount, percent,
  phone, OTP, ID, and fictional name in fixture-adjacent chrome text
  (captions, log summaries). The stage size readout is an isolated
  LTR run.

## 14. Accessibility contract of the template

- Landmarks: shell provides banner and contentinfo; template provides
  the single `main` content with one `h1`, section `h2`s in order,
  subsection `h3`s, no skipped levels. Breadcrumb is a `nav` with an
  accessible name; on-this-page is a `nav` with its own name; event
  log and horizontally scrolling tables are labelled regions.
- Route change moves focus to the `h1` (programmatic, `tabindex="-1"`,
  ring per focus spec) and updates the document title to
  "<Name> — BazaarUI components" (localised name where available).
  Anchor activation moves focus to the target heading, not only
  scroll position. Focus is never lost to `body` by template action:
  preset change, reset, copy, clear log, and stage-width change all
  keep focus on the activated control; remounting the stage component
  does not move focus into it.
- Tab-stop budget for chrome (excluding the component's own stops and
  gallery fixtures): breadcrumb at most 3, copy-tag 1, anchor list 7,
  preset row at most 12, stage toolbar at most 6 (four widths, reset,
  plus overflow scroll region where present), controls one per
  control plus clear-to-absent where present, clear log 1, copy code
  1 (2 with property script), scrolling table regions at most 5,
  related at most 6, prev/next at most 2. No positive `tabindex`
  anywhere; no `tabindex="-1"` except programmatic-focus headings.
- Every control has a visible label; icon-plus-text is the chrome
  norm (section 5.4). Accessible names include context where repeated
  ("Copy code for bz-product-card", "Stage width 390 pixels",
  "Reset playground to Standard preset"). State is exposed with
  `aria-pressed` on preset and width toggles, native checked/selected
  semantics on generated controls, and the modified-from-preset
  caption is text, not only a cleared chip.
- Contrast: chrome text pairs are canonical token pairs already
  proven in the colour specs (text and text-muted on bg, surface,
  surface-muted, surface-inset; primary-text links on those tiers;
  success-text and danger-text on surface). The template introduces
  no new foreground/background pairing; if a future element needs
  one, it is a colour-spec change, not a template choice. Focus ring
  footprint 5px with clearance in scrolling regions per focus spec.
- Zoom and reflow: at 200 percent text zoom and at 320px viewport,
  no horizontal page scroll, no clipped labels, tables scroll inside
  their regions, stage scrolls inside its frame. Touch targets
  44px minimum including chip and anchor hit areas, with at least
  8px (`--bz-space-4`) between adjacent targets in rows.

## 15. Performance and size

- Detail route shell-side payload at most 35KB gzip (Phase 1 budget):
  template code, manifest entry for one component, strings for the
  active language. The component file is dynamic-imported once per
  route and shared by stage, gallery, and guidance fixtures; other
  components' files are not loaded on this route except slotted
  fixture components the preset declares, each dynamic-imported and
  counted. Related cards load no component files.
- Manifest is split per component for the detail route; the full
  manifest belongs to the index and validator, not to every detail
  page. Strings catalog likewise loads the active language only.
- No external subresource of any kind: no font, icon sprite, image,
  or script from another origin; icons are inline SVG from the
  manifest bodies; product art in fixtures is inline `prod-` SVG.
  Data URIs: zero in components, and this template uses none either.
- Interaction budget: preset switch, control edit, and snippet
  regeneration complete within one frame on the low-end reference
  device class the motion spec defines; control text input debounces
  at 150ms for stage application while the field itself never lags.
  Event log rendering batches per animation frame under event bursts.

## 16. Acceptance checks for appliers

Each check is measurable in CI (validator plus browser-check matrix:
mobile and desktop, light, dark, Bangla, RTL, forced-colors,
reduced-motion, small-mobile) or by manifest comparison. A check
that cannot be automated says so and names the manual evidence.

Template generation and honesty:

- A1. For all 32 components, the detail route renders from manifest
  alone: deleting any hand-written per-component page file changes
  nothing; a fixture component added to the manifest with a stub file
  gets a complete page with correct empty forms.
- A2. Every fact in the title block and tables equals the manifest:
  counts computed from arrays, defaults verbatim, enum values exact.
  Mutating a manifest description changes the page and nothing else.
- A3. Controls exist for exactly the declared scalar attributes and
  properties, matched to closed types per section 5.3; structured
  fields show read-only preset rows; no control exists for an
  undeclared name; enum controls include the absent option where
  optional; boolean controls set/remove presence only.
- A4. Snippet correctness: for each preset of each component, the
  generated snippet, mounted in a blank page with only the import
  line, renders a component whose attributes, properties, and slot
  content equal the stage instance's. Copy button copies byte-equal
  text; failure path selects the code and announces.
- A5. Preset honesty: selecting each preset applies its exact
  assignment atomically; any control edit clears selection and shows
  the modified caption; Reset restores byte-equal assignment, clears
  the log, keeps focus, announces. Shared URL with preset id lands
  on that preset before first stage paint; unknown preset shows the
  not-found caption over the default.
- A6. Event log: interacting to fire each declared event logs it once
  with schema-ordered detail; Class D keys render redacted; an
  injected undeclared event renders the mismatch row; 51 events drop
  the oldest with the footer line; empty log shows the empty line and
  no sample entry.
- A7. Stage width: 320/390/768 set the container to exactly that
  inline size (measured), readout matches, component is not
  transform-scaled (computed font size unchanged), overflow shows
  the overflowing readout, mobile viewport narrower than stage
  scrolls inside the frame with both numbers shown.
- A8. States coverage: gallery cells equal manifest states, one to
  one, each a live mounted instance (custom element defined and
  rendered, zero console errors), lazy-mounted with reserved boxes;
  simulated cells labelled; deadline fixtures show absolute ends;
  fixture arithmetic recomputed from visible numbers matches.
- A9. Demo-data charter scan: fictional-data caption present on
  playground and gallery; no real-looking complete identifier
  (phone, order id, address) in any fixture; no emoji in rendered
  page including shadow DOM, snippets, and log; icon fields are
  registry keys; banned-copy scan clean over purpose, guidance, and
  captions in both languages.

Layout, theme, language, direction:

- A10. No horizontal page scroll and no clipped chrome label at
  320px, 390px, 768px, 1024px, 1440px, in English and Bangla, LTR
  and RTL, 100 and 200 percent text zoom. DOM order equals tab order
  equals visual order in the playground at every width.
- A11. Theme toggle light/dark/system re-resolves chrome, stage,
  code colours, and swatches together with playground state intact;
  no light island in dark mode (computed stage background equals
  dark `--bz-surface` resolution). Forced-colors emulation: selected
  preset and width distinguishable without hue, code legible, focus
  ring visible on every chrome control, no `forced-color-adjust:
  none` outside the swatch.
- A12. Language toggle localises chrome and leaves every identifier
  byte-identical; numerals follow the ruling (price Latin, prose
  counts per toggle); untranslated strings carry `lang="en"`. RTL:
  layout mirrors, cart icon flips, search/heart/star/check do not,
  code and JSON remain LTR, prev/next chevrons point
  reading-forward/back.
- A13. Reduced motion (system and preview toggle): stage width snaps,
  anchor jumps are instant, no template transition exceeds
  `--bz-duration-0`, end states identical to motion-on.

Accessibility and navigation:

- A14. Heading outline: one `h1`, section `h2`s in section 1.3 order,
  no skipped levels, on every component page including empty-form
  sections. Route change focuses `h1` and sets title; anchor
  activation focuses the target heading; no template action drops
  focus to `body` (asserted after preset, reset, copy, clear,
  width change).
- A15. Chrome tab stops within section 14 budget; every stop has a
  visible focus ring with 5px footprint not clipped by scrolling
  regions; preset and width toggles expose `aria-pressed`; scrolling
  tables are labelled, focusable regions with captions and scoped
  headers.
- A16. Prev/next walks index order across all 32 components, ends
  render the disabled form, related cards are single links with no
  nested interactives, legacy tag anchor aliases to the detail route
  without a history entry, unknown tag renders not-found with nearest
  matches and no silent redirect.
- A17. Size and network: detail route gzip at most 35KB shell-side
  per component (route manifest sums), component file imported once,
  zero external requests, zero data URIs in template output, gallery
  lazy-mount verified by instance count before and after scroll.
- A18. Import-failure drill: blocking the component file renders the
  error form in stage and gallery while title, API, guidance, and
  accessibility sections render complete; reload recovers.

Manual evidence (owner/design verdict, not CI): visual hierarchy
(component loudest on page), preset curation quality per component,
Bangla chrome copy review by a speaker, do/don't fixture persuasiveness.
CI green is not the design verdict.

## 17. Conflicts flagged, with the side taken

C1. **Curated presets vs generated controls.** Phase 1 showcase IA:
"Curated state presets, not a knob editor." This seat's brief:
playground controls generated from the API manifest. Side taken:
both, ranked — presets primary and shareable, manifest controls
secondary, type-bounded, structured data excluded, modified state
labelled, control edits never URL-serialised (sections 5.1, 3.3).
The Phase 1 ruling's intent (no freeform knob playground teaching
unreachable states) is preserved; its letter is extended for the
developer question presets cannot answer. Ratification owed: audit
seat 97 (consistency) to confirm the ranking, and the API-manifest seat to confirm control-generation metadata lives in the
manifest schema. If seat 97 rules presets-only, sections 5.3 and the
control column of 2.2 are removed and the stage centres; no other
section changes.

C2. **Focus token name.** Canonical colour specs name the inner ring
`--bz-focus-inner`; the focus spec (seat 7) and some component specs
write `--bz-focus-ring-inner`. Side taken: canonical colour name
`--bz-focus-inner` with `--bz-focus-ring`, per the canonical-source
ruling in `design-integration.md`. Ratification owed: seat 85 (token
alias pattern) to settle the single name and alias or rename the
other; appliers must not emit both.

C3. **Token count headroom.** Colour seats leave 8 (seat 1) or
reserve 11 (seat 2) non-colour semantic tokens inside the 52 cap;
this template consumes spacing, radius, shadow, duration, and easing
families as token families. Side taken: families count as the
spacing/radius/motion specs define them; the template introduces no
new token. Ratification owed: seat 85 final count; if families are
counted per step, the cap arithmetic is seat 85's to redo, not a
reason to hard-code values in the template.

C4. **Shell dependencies.** Focus-to-`h1` on route change, toggle
persistence and URL override, search, and index order are shell
behaviour (showcase batch) this template requires but does not own.
Side taken: stated as requirements (sections 1.2, 9, 14) so the
seam is explicit. Ratification owed: the shell/index specs in seats 73-84 to confirm or
counter-propose; audit seat 97 to check the seam closes. Prev/next
order depends on index order being manifest order within category;
if the index sorts differently, prev/next follows the index, not
this spec's assumption.

C5. **Icon keys for chrome.** Delivered keys used here: `copy`,
`check`, `check-disc`, `error-cross`, `refresh`, `close`, `trash`,
`chevron-left`, `chevron-right`, `shield-check`. No delivered key
exists for theme, language, stage-width, code, or external-link
chrome in a form this page needs, and `settings`/`more-vertical`
remain unowned gaps (batch 2 ruling R5). Side taken: text labels
carry those controls (section 5.4 bans icon-only chrome here
anyway); no key is invented and no undelivered key is referenced.
Ratification owed: seat 85 registry reconciliation and audit seat 97
to assign the named gaps or ratify their absence; if keys land, they
join the label, never replace it.

C6. **Registry shape today vs manifest contract.** The current
`showcase/registry.js` carries tag, file, name, category,
description, attributes with descriptions only, events with
descriptions only, and a hand-written snippet — no types, defaults,
slots, tokens, states, presets, related, or guidance, and snippets
today contain emoji icon values the redesign bans. Side taken: this
spec designs against the Phase 1 machine-readable manifest (the systems batch owns its schema); the template cannot be applied to the current
registry shape without inventing the missing facts, which D1
forbids. Ratification owed: the API-manifest and validator seats to confirm every field in section 4 is expressible and
cross-checked; applier sequencing must land the manifest before or
with the template.

C7. **Category taxonomy.** Current registry categories (Navigation &
Layout, Discovery, Product, Cart & Checkout, Feedback & State)
differ from Phase 1's split (Cart and Checkout separated, Forms and
Verification and Trust added). Side taken: template is
taxonomy-agnostic; breadcrumb and prev/next consume whatever
category and order the manifest carries. Ratification owed: the showcase IA/index seat (73-84) to fix the taxonomy; this template needs
no change either way.

C8. **Do/don't and accessibility content ownership.** Component specs
(seats 25-72) record honesty rules and accessibility behaviour in
prose; this template needs them as structured manifest entries
(sections 4, 10). Side taken: structured entries generated from the
specs during apply, reviewed by the accessibility and honesty-copy audit seats (97-100); prose-to-structure conversion must not soften a
refusal or drop a known limit. Ratification owed: the API-manifest and audit seats to
confirm the entry shapes; a component whose spec lacks a misuse mode
renders the explicit none-recorded line, not invented guidance.

## 18. Out of scope and deferred

- Showcase shell, home, components index, search, foundations pages
  (tokens, icon contact sheet, typography, colour, motion,
  accessibility, localisation, honesty), and patterns pages: the other showcase seats (73-84). This spec states only the seams it depends on.
- API manifest schema, event manifest, validator rules, browser-check
  matrix construction, size-tier assignment, migration table: seats
  85-96. Section 4 is the template's requirement list for them, not
  their design.
- Per-component preset curation, fixture data, guidance pairs, and
  accessibility entries: component specs own the content; appliers
  transcribe into the manifest under the charter. This spec caps and
  shapes them, never writes them.
- A token/theme editor, arbitrary HTML or JSON playground, live
  code editing with evaluation, and shareable edited-state URLs:
  rejected by D2/C1, not deferred. Reopening them needs a new ruling
  against the Phase 1 preset law.
- Versioned documentation, changelog per component, and
  framework-integration guides (React/Vue wrappers): no versioned
  release line or wrapper exists to document; adding either is a
  product decision for the owner, after which this template gains a
  section by amendment, not by applier improvisation.
