# BazaarUI redesign — bz-search-bar component design spec

Seat 30 of 100, Phase 2 (designer). Design specification only; no product
code is changed by this document. Slice: search-bar redesign — suggestions
panel, Bangla/Banglish folding display, recent/trending honesty,
voice/camera affordance boundaries, combobox accessibility, clear/submit
states.

Binding inputs read for this seat:

- Phase 1 record: `docs/redesign/research-integration.md` — search-bar
  directive (grouped recent/trending/live suggestions, Bangla/Banglish
  folding, clear/camera/mic ghost buttons, async provider with debounce,
  APG combobox complete), discovery directive (Bangla/Banglish folding,
  zero-results recovery, sponsored labelled), API/event grammar
  (bz-entity-verb, no data defaults, controlled state), honesty law,
  loading-state contract, icon-key contract.
- Phase 2 foundations: `spacing-layout.md` (exact measurements),
  `colour-light.md` / `colour-dark-cvd.md` (canonical colour token names
  and values — this spec cites names only, never literals),
  `inputs.md` (field shell, adornments, states), `buttons.md` (ghost and
  primary variants), `radius-shadow-elevation.md` (pill search field,
  suggestions panel elevation 3), `focus-forced-colors.md` (input focus
  construction, search-bar forced-colors mapping), `motion.md` (popover
  pattern, spinner), `typography.md` (type roles, Bangla line-heights).
- Phase 2 icons: `icons-core-nav.md` (`search`, `close`, chevrons),
  `icons-core-actions.md` (`camera`, `mic`, `qr-scan`), `icons-status.md`
  (`clock`, `error-cross`, `info`), `icons-filled-media.md`
  (`spinner-arc`), `icon-manifest-contact-sheet.md` (key grammar,
  flip registry), plus the coordinator rulings in
  `design-integration.md` (R1–R5, close canonical over x, error-cross
  outline only).
- Current implementation: `components/search-bar.js` (flat string
  suggestions, 15px input text, marigold focus outline, arrow glyph as
  text, no clear/mic/camera, no groups, no loading/error/empty states,
  full list re-render on hover). Every one of those is replaced below.

Laws honoured throughout: zero emoji; custom icons by key only, never raw
SVG strings and never emoji; single-file component, zero dependencies;
only semantic `--bz-*` tokens cross into the component, mapped once in one
alias block; touch targets at least 44px; form text at least 16px; colour
never the only signal; no invented prices, deadlines, stock, popularity,
or history — absent data renders absent, never a demo default; render
once and patch in place, preserving focus, caret, and live regions.

---

## 1. Decisions in one page

1. **One combobox, one listbox, grouped options.** Recent, trending,
   live suggestions, and sponsored suggestions are groups inside a single
   `role="listbox"` popup. There is no second popup, no chip cloud, and
   no separate recent-searches surface inside this component.
2. **Navigation never mutates the typed query.** This is
   `aria-autocomplete="list"`, not `"both"`: arrowing through options
   moves the active descendant only. The input value changes only when
   the user types, clears, or explicitly selects. No inline completion
   ghost text is ever rendered, so a folded Bangla/Banglish match can
   never silently rewrite what the user typed.
3. **Folding is a matching service, not a display rewrite.** Labels
   render verbatim in their original script. Match emphasis is shown
   only where the host supplies exact grapheme ranges, or where the
   typed query is an exact substring of the label. A folded match with
   no mappable range shows no highlight and, optionally, a host-supplied
   match explanation line. The component never transliterates, never
   guesses ranges, and never invents a Bangla or Banglish form.
4. **Recent and trending are host assertions with provenance.**
   The component ships no default recent or trending items. A group
   headed "Trending" must carry a host-supplied source and time window;
   without them the heading degrades to a neutral host label or
   "Suggested searches". "Recent searches" renders only for items the
   host asserts are this user's own history.
5. **Voice and camera are affordances, not capabilities.** The
   component renders ghost buttons and emits request events. It never
   opens a microphone or camera, never shows a permission prompt, never
   records, transcribes, uploads, or analyses an image. The host owns
   permission, capture UI, privacy copy, and the resulting query.
6. **Clear replaces mic/camera while a value exists.** The trailing
   cluster keeps constant width: empty value shows mic and/or camera
   (when enabled); non-empty value shows clear in their place. Nothing
   shifts when the first character is typed.
7. **Submit is always present and always explainable.** The submit
   segment is enabled whenever the component is enabled, including with
   an empty query; an empty submit opens the panel and announces why
   nothing was searched, instead of being a dead disabled button.
8. **Patch in place.** The shell, input, and buttons render once.
   Suggestion updates patch option nodes by stable item id; hover and
   arrow navigation change attributes on existing nodes only. The
   current implementation's re-render-on-hover is a defect this spec
   closes.

---

## 2. Anatomy and exact measurements

All measurements come from `spacing-layout.md`: the 4px-base spacing
scale (`--bz-space-1` 2px through `--bz-space-14` 96px), control heights
clamped at the 44px floor, and the named-container threshold allowlist
(360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200). No off-scale literals
appear except the named exceptions (1px hairlines, control heights,
safe-area insets).

### 2.1 Shell (the field)

```
+------------------------------------------------------------------+
| [search]  typed query text            [clear][mic][cam] | Search |
+------------------------------------------------------------------+
   16px      text starts at 44px          44px each        segment
   inset     (16 + 20 icon + 8 gap)       ghost cluster    full height
```

| Part | Measurement | Source |
| --- | --- | --- |
| Host | `display: block`, inline size 100% of its column | inputs field anatomy |
| Shell block size | `min-block-size: var(--bz-control-h)` = `max(44px, 3rem)` = 48px default | spacing §2.1: search field is a default control |
| Hero kind block size | `min-block-size: var(--bz-control-h-primary)` = `max(44px, 3.5rem)` = 56px | spacing §2.1: hero search |
| Shell radius | `--bz-radius-pill` for `kind="header"` and `kind="hero"`; `--bz-radius-md` (12px) for `kind="inline"` | radius §1.2: search field is the one pill input; inline form contexts take the input radius (see conflict C4) |
| Shell border | 1px solid `--bz-border-strong` at rest (hairline width, strong colour) | radius §2, colour usage rules: a control boundary is never `--bz-border` alone |
| Shell background | `--bz-surface` | colour-light surface tiers |
| Shell shadow | `--bz-shadow-0` (none) at rest and on focus | radius §3: a shadowed input reads as a button |
| Leading inset | `padding-inline-start: var(--bz-space-6)` (16px) before the search glyph | spacing §1.2 inline padding at least step 5; step 6 aligns with panel text (section 2.3) |
| Search glyph | icon key `search`, 20px box, `--bz-text-muted`, `aria-hidden` | inputs §6.3; icon size scale |
| Glyph-to-text gap | `var(--bz-space-4)` (8px); text therefore starts at 44px from the shell edge | spacing §1.2 icon-to-text step 4 |
| Input text | 16px (`1rem`) minimum at every container size and density, weight 400, line-height 1.4 Latin | spacing §2.2 form-text floor; typography input role |
| Input min inline size | `min-inline-size: 0` inside the flex shell, but the shell itself never compresses below the sum of its fixed parts (section 2.4) | — |
| Trailing ghost buttons | 44px by 44px each (`--bz-control-h-min`), joined cluster with `gap: 0` | spacing §2.2 icon buttons square at row token floor; §1.2 joined segmented exception to the 8px separation rule |
| Ghost glyph | 20px box centred in the 44px target, `currentColor` | icon size scale |
| Submit segment | full shell block size, flush to the inline-end edge, pill end radius matching the shell; `min-inline-size: 48px` icon-only, `padding-inline: var(--bz-space-7)` (20px) when labelled | radius §1.2 pill search submit; spacing §1.2 primary inline padding step 7 |
| Submit glyph + label gap | `var(--bz-space-4)` (8px) | spacing §1.2 |

The shell is a flex row: leading glyph (non-interactive), input
(`flex: 1`), trailing ghost cluster, submit segment. DOM order equals
visual order equals tab order: input, clear, mic, camera, submit. The
leading glyph is not a button and is never focusable; submitting is the
submit segment's job and Enter's job, never the adornment's.

The input carries no border, background, or outline of its own; the
shell is the field. `overflow: hidden` on the shell clips the submit
segment to the pill radius; because of that clip, ghost-button focus
rings use the inset construction (section 7.3) and the shell's own focus
ring is drawn outside the shell, never clipped by it.

### 2.2 Trailing cluster composition

Exactly one of these compositions renders, in this priority:

| Value | voice | camera | Cluster (inline-start to inline-end) |
| --- | --- | --- | --- |
| empty | off | off | (nothing) then submit |
| empty | on | off | mic, submit |
| empty | off | on | camera, submit |
| empty | on | on | mic, camera, submit |
| non-empty | any | any | clear, submit |

Rules:

- Clear appears the moment the value contains at least one grapheme
  (whitespace-only counts as a value for clear visibility; submit trims
  for its emptiness test, section 6.2). Clear replaces mic/camera
  rather than joining them, so the input's inline size does not change
  when typing starts. Mic/camera return when the value becomes empty.
- Below the 480 container threshold (`@container bz-shell
  (max-width: 479px)`), at most one of mic/camera renders: mic if
  enabled, else camera. The omitted button is absent from the DOM, not
  hidden-but-focusable. Hosts that need camera on narrow screens enable
  camera without voice. This is a width budget rule, not a feature
  removal: at 320px viewport inside 16px gutters the content width is
  288px; leading zone 44 + input minimum usable 96 + two ghost buttons
  88 + icon-only submit 48 = 276px, which fits; three ghost buttons
  would leave the input under 60px and break Bangla composition.
- The submit label ("Search" text beside the glyph) renders at and
  above the 560 container threshold and is omitted below it. The
  button's accessible name is identical in both forms. The label never
  truncates; below 560 it is absent, not ellipsised.

### 2.3 Suggestions panel

```
+------------------------------------------------------------------+
|  RECENT SEARCHES                              [Clear history]    |
|  [clock]  wireless headphones                                    |
|  [clock]  চালের বস্তা                                            |
|  TRENDING IN BANGLADESH · updated <host time>                    |
|  [search] winter jacket                                          |
|  SUGGESTIONS                                                     |
|  [search] wireless mouse            in Electronics  [chevron]    |
|  [search] Sponsored label row        Sponsored                   |
|  --------------------------------------------------------------  |
|  [status / error / empty row, outside the listbox]               |
+------------------------------------------------------------------+
```

| Part | Measurement |
| --- | --- |
| Position | absolute, `inset-inline: 0`, `inset-block-start: calc(100% + var(--bz-space-2))` (4px below the shell) |
| Panel radius | `--bz-radius-lg` (16px) |
| Panel surface | `--bz-surface-overlay`, 1px solid `--bz-border`, `--bz-shadow-3` (elevation 3, floating) |
| Panel padding | `var(--bz-space-2)` (4px) on all sides |
| Panel max block size | `min(70dvh, 30rem)` (480px cap), `overflow-y: auto`, `overscroll-behavior: contain` |
| Panel z-order | popover band, above sticky chrome, below modal (token interface in section 4; see conflict C6) |
| Group header | `label-sm` type role (12px, weight 600), `--bz-text-muted`; padding `var(--bz-space-4)` (8px) block, `var(--bz-space-5)` (12px) inline, so header text starts at 16px from the panel edge (4 panel padding + 12) |
| Option row | `min-block-size: var(--bz-control-h)` (48px); padding block `var(--bz-space-4)` (8px), inline `var(--bz-space-5)` (12px); radius `--bz-radius-sm` (8px); gap `var(--bz-space-4)` (8px) between glyph, text block, and trailing meta |
| Option glyph | 20px box, `--bz-text-muted`; row text therefore starts at 44px from the panel edge (4 + 12 + 20 + 8), aligned with the shell's text start |
| Option primary text | `body` role (15px, weight 400, line-height 1.50 Latin / 1.65 Bangla), `--bz-text`, one line, ellipsis only after the meta column is protected (section 9) |
| Option meta text | `small` role (13px), `--bz-text-muted`, inline-end aligned, never wraps, never ellipsises before the primary text does |
| Two-line option | when a secondary line exists (match explanation, shop name, category path), row grows: primary `body`, secondary `small` muted, block padding stays 8px; no fixed height, Bangla line-height absorbed |
| Group divider | 1px `--bz-border` hairline between groups, inset to the text start (44px) on the inline-start side, full-bleed to the panel padding on the inline-end |
| Panel footer row | status, error-with-retry, empty, and clear-history actions live below the listbox, separated by a full-bleed hairline; padding `var(--bz-space-5)` (12px) inline, `var(--bz-space-4)` (8px) block; footer buttons are ghost variant, 44px min block size |

Option rows are elevation 0 always (radius §1: list items never float).
The active option is marked by background plus a geometry cue
(section 5), never by shadow or radius change.

### 2.4 Width behaviour and kinds

- `kind="header"` (default): pill shell, 48px, submit labelled at 560
  and up. This is the market-header search row form.
- `kind="hero"`: pill shell, 56px (`--bz-control-h-primary`), input
  text stays 16px (the floor is a floor, not a scale), ghost buttons
  stay 44px centred in the taller shell, submit labelled at 480 and up
  (hero surfaces are wide by construction). Panel geometry unchanged.
- `kind="inline"`: `--bz-radius-md` shell, 48px, for search inside a
  form, filter panel, or account page where a pill would read as
  chrome. Panel radius stays `--bz-radius-lg`; option geometry
  unchanged.
- The component never sets its own inline size; the host column does.
  Minimum supported shell inline size is 240px (leading 44 + input 96
  + one ghost 44 + submit 48 + borders). Below that the host must use a
  search trigger that expands, which is the header's pattern, not this
  component's; the component does not collapse itself into an icon.
- Panel inline size always equals shell inline size. It never extends
  beyond the shell, never becomes a multi-column mega-menu, and never
  repositions to the other side; if the shell is near the viewport
  bottom the host's sticky chrome owns placement (section 8).

---

## 3. Icon keys

Keys only. The component embeds the delivered bodies for exactly these
keys plus `generic`; hosts never pass raw SVG or emoji, and no attribute
accepts an icon key in this component (the glyphs are fixed by meaning,
so there is nothing for a host to choose — the one exception is a
suggestion item's optional category key, section 10.3).

| Key | Where | Size | Colour token | RTL |
| --- | --- | --- | --- | --- |
| `search` | leading adornment; live and trending option rows; submit segment | 20px | `--bz-text-muted` adornment and rows; `currentColor` on submit (`--bz-on-primary`) | keep — handle stays bottom-right |
| `close` | clear button | 20px | `currentColor`, ghost-neutral | keep |
| `mic` | voice ghost button | 20px | `currentColor`, ghost-neutral | keep |
| `camera` | camera ghost button | 20px | `currentColor`, ghost-neutral | keep |
| `clock` | recent option rows | 20px | `--bz-text-muted` | keep — hands never mirror |
| `chevron-right` | category/shop option trailing hint | 16px | `--bz-text-muted` | flip |
| `error-cross` | provider-error row, field-error message | 16px | `--bz-danger-text` | keep |
| `info` | empty-suggestions row, trending provenance line | 16px | `--bz-primary-text` | keep |
| `spinner-arc` | loading row, pending submit, voice/camera processing | 18px | `currentColor` | keep |
| `generic` | unknown category key fallback only | 20px | `--bz-text-muted` | keep |

Notes and boundaries:

- `close` is canonical; the `x` key is removed from the registry per
  the batch 2 coordinator ruling. Appliers migrate any `x` usage to
  `close`. The clear glyph is the same cross as sheet/drawer close;
  its accessible name ("Clear search") carries the difference.
- There is no delivered trending or history glyph. Recent rows use
  `clock`; trending rows use `search`, identical to live rows, because
  the group header text — not a flame or arrow glyph — carries the
  trending claim, and a popularity glyph would be an unlabelled claim.
  `bolt` is banned here: it is the flash-sale mark and would import
  urgency semantics into a suggestion list. See conflict C2.
- `qr-scan` is delivered for search-bar use but is **not** rendered by
  this component: scanning is a camera-mode choice the host makes
  inside its own camera flow after `bz-search-camera-request`. A third
  ghost button would break the width budget in section 2.2.
- Filled variants are never used in this component. Active option,
  listening state, and selected suggestion are not fill-variant
  semantics; they are background, ring, weight, and text (section 5).
- Every glyph is `aria-hidden="true"`; meaning is always paired with
  visible text or an accessible name on the owning control.

---

## 4. Token usage

Colour names below are the canonical semantic names from
`colour-light.md` / `colour-dark-cvd.md`. Values are taken from those
tables by the alias block; this spec invents no hex and no token.
Non-colour tokens are from the foundation specs named in the header.
Body CSS uses private `--_*` aliases with no fallbacks; the alias block
is the one place literals may appear, and they must equal the canonical
tables (fallback drift is a validator failure).

| Element / state | Tokens |
| --- | --- |
| Shell rest | background `--bz-surface`; border `--bz-border-strong`; text `--bz-text`; placeholder `--bz-text-muted` |
| Shell hover (fine pointer) | border darkens one step toward `--bz-text` via the alias-block literal hover value; no background change, no shadow |
| Shell focus (input focused) | border `--bz-focus-ring`; double ring `--bz-focus-inner` 2px + `--bz-focus-ring` outer band (section 7.3) |
| Shell disabled | background `--bz-surface-muted`; border `--bz-border`; text `--bz-text-muted` held at 3:1 minimum; glyphs muted |
| Shell field-error | border `--bz-danger` with inset emphasis line; message icon and text `--bz-danger-text`; no tint fill inside the shell |
| Leading glyph | `--bz-text-muted`; on focus-within it takes `--bz-primary-text` (the one permitted adornment colour change; it is decoration, never the focus signal) |
| Ghost buttons rest | transparent background; glyph `--bz-text-muted` |
| Ghost hover | background `--bz-surface-muted`; glyph `--bz-text` |
| Ghost active/pressed | background `--bz-primary-soft`; glyph `--bz-primary-text`; press transform per motion §6.11 |
| Ghost focus-visible | inset double ring (section 7.3) |
| Submit rest | background `--bz-primary`; glyph and label `--bz-on-primary` |
| Submit hover | background `--bz-primary-hover` |
| Submit active | background `--bz-primary-hover` plus press transform; no inset shadow |
| Submit pending | rest colours held; label and width preserved; spinner replaces glyph after the loading threshold (section 6.3) |
| Submit disabled | background `--bz-surface-muted`; glyph and label `--bz-text-muted`; native disabled semantics via the component `disabled` state |
| Panel | background `--bz-surface-overlay`; border `--bz-border`; shadow `--bz-shadow-3`; radius `--bz-radius-lg` |
| Group header | text `--bz-text-muted`; provenance line `--bz-text-muted` with `info` glyph `--bz-primary-text` |
| Option rest | transparent; primary `--bz-text`; meta and glyph `--bz-text-muted` |
| Option hover (pointer) | background `--bz-surface-muted` |
| Option active (keyboard or pointer) | background `--bz-primary-soft`; primary text weight 600; inset start bar 3px `--bz-primary` at the row's inline-start edge (geometry cue, section 5) |
| Match emphasis | background `--bz-primary-soft`; weight 600; underline 1px offset 2px in `--bz-primary-text` |
| Sponsored label | text `--bz-text-muted` at `badge` role (11px, weight 700) with visible word "Sponsored"; no fill, no sale colour, no marigold |
| Loading row | text `--bz-text-muted`; `spinner-arc` `currentColor` |
| Error row | background `--bz-danger-tint`; icon and heading `--bz-danger-text`; body `--bz-text`; retry is ghost variant |
| Empty row | text `--bz-text-muted`; `info` glyph `--bz-primary-text`; no tint |
| Footer actions | ghost variant: label `--bz-primary-text`, hover background `--bz-surface-muted` |
| Voice listening (host-asserted) | mic button background `--bz-primary-soft`, glyph `--bz-primary-text`, plus visible status text (section 6.4); never danger colour, never pulsing |
| Voice/camera error (host-asserted) | button glyph `--bz-danger-text` plus status text; shell border unchanged (the field is not invalid) |

Spacing, radius, motion, and type tokens consumed: `--bz-space-2/4/5/6/7`,
`--bz-control-h`, `--bz-control-h-min`, `--bz-control-h-primary`,
`--bz-radius-pill`, `--bz-radius-md`, `--bz-radius-lg`, `--bz-radius-sm`,
`--bz-radius-round` (ghost hover disc is the full 44px target, so the
round radius applies to the button box), `--bz-shadow-0`, `--bz-shadow-3`,
`--bz-duration-1`, `--bz-duration-2`, `--bz-ease-enter`, `--bz-ease-exit`,
`--bz-period-spinner`, and the typography roles `body`, `body-sm`,
`small`, `label-sm`, `badge`, and the input role. The panel z-order uses
the popover-band z token from the token architecture; its final name is
settled by seat 85 (conflict C6) and appliers must not invent a numeric
z-index.

Banned in this component: `--bz-accent` (marigold is star/histogram
only), `--bz-sale` and `--bz-on-sale` (a suggestion is not a sale
surface; a percent in a suggestion label is host text in `--bz-text`),
`--bz-saved`, category tints `--bz-cat-*` as row backgrounds (a category
glyph may sit on its tint disc only if the host supplies the key, and
the tint is decorative), coloured shadows, and any `-soft`/`-tint`
name not in the canonical tables (conflict C1).

---

## 5. States

State is the cross of shell state, panel state, and per-option state.
Every state below is reachable and testable; no state is colour-only.

### 5.1 Shell and controls

| State | Rendering | Behaviour |
| --- | --- | --- |
| Default (empty) | placeholder in `--bz-text-muted`; mic/camera per section 2.2; submit primary | panel closed until focus or typing (section 5.2) |
| Default (value) | value in `--bz-text`; clear replaces mic/camera | — |
| Hover | shell border one step darker (fine pointers only, `@media (hover: hover) and (pointer: fine)`); ghost and submit hovers per section 4 | hover never opens the panel |
| Active/pressed | ghost and submit press transform (motion §6.11), colours per section 4 | transform removed under reduced motion; colour end-state identical |
| Focus (input) | shell border `--bz-focus-ring` plus double ring; leading glyph `--bz-primary-text` | panel opens if any group has items or a provider is set |
| Focus (ghost/submit) | inset double ring on that button; shell ring suppressed — exactly one ring at a time | panel state unchanged by button focus alone |
| Disabled | section 4 colours; input and all buttons natively disabled; panel forced closed | no events; value remains readable and selectable by assistive tech as text, not as an editable field; a disabled search that the user might expect to use carries a host-supplied reason via `hint` (silent dead fields are banned) |
| Loading (suggestions) | shell unchanged; panel loading row (section 5.2); `aria-busy="true"` on the listbox | typing, clear, and submit remain live; stale options remain visible (section 6.1) |
| Loading (submit pending) | submit label and width preserved, glyph swapped for `spinner-arc` after 400ms, `aria-disabled="true"` on submit | duplicate submits suppressed; input stays editable; focus never dropped |
| Field error | danger border geometry plus message row below the shell: `error-cross` 16px + text 14px weight 500 `--bz-danger-text`, gap `--bz-space-3` (6px) from shell, icon-to-text 6px | reserved for host-asserted invalidity (for example over `max-length`); provider failure is not a field error (section 5.2) |
| Readonly | not supported: a search field that cannot be typed in is a disabled field or a link-styled trigger owned by the header; `readonly` attribute is ignored and flagged by the validator if present in showcase fixtures | — |

### 5.2 Panel states

| State | When | Rendering |
| --- | --- | --- |
| Closed | initial; after selection, submit, Esc, Tab away, or pointer down outside | `hidden`; `aria-expanded="false"`; no active descendant |
| Open: recent/trending | focus or empty-submit with empty query and host groups present | groups in order recent, trending, sponsored; no live group |
| Open: live | query non-empty and suggestions present | live group first, then category/shop groups if host-typed, then sponsored; recent/trending hidden while typing (they answer a different question) |
| Open: loading | provider request in flight past the acknowledgement threshold | previous options kept, active descendant reset, loading row at panel top: `spinner-arc` 18px + "Searching for suggestions" text; after 1s the text names the query; the row is outside the listbox |
| Open: empty (no matches) | provider or host returned zero live items for a non-empty query | empty row outside the listbox: `info` glyph + "No suggestions for <query>" + footer action "Search for <query>" that submits the typed text verbatim. Never a dead end, never invented alternatives |
| Open: empty (no history) | focus with empty query, no recent, no trending, no provider | panel does not open. An empty panel is never rendered to look busy |
| Open: provider error | provider rejected or host set `suggestions-error` | error row outside the listbox: `error-cross` + specific host message + Retry ghost button; typed query preserved; submit still works; previous options are removed rather than presented as current |
| Open: stale | query changed while previous results still shown during loading | previous options remain but the loading row states they are being replaced; Enter submits the typed query, never a stale active option, because the active descendant resets on every query change |

Panel open/close motion: enter `--bz-duration-2` (180ms)
`--bz-ease-enter`, opacity 0 to 1, translateY 4px to 0, scale 0.98 to 1
with transform-origin at the shell's inline-start top corner of the
panel; exit `--bz-duration-1` (120ms) `--bz-ease-exit`, opacity only.
Reduced motion: instant, final geometry from frame one, keyboard and
pointer available immediately in both modes (motion §6.7). Option rows
never animate individually; there is no stagger.

### 5.3 Option states

| State | Rendering |
| --- | --- |
| Rest | transparent, weight 400 |
| Hover | `--bz-surface-muted` background; hover also makes the row the active descendant so pointer and keyboard never disagree |
| Active descendant | `--bz-primary-soft` background, weight 600, 3px `--bz-primary` bar at inline-start; `aria-selected="true"` (all other options `aria-selected="false"`) |
| Sponsored | rest/active rendering plus visible "Sponsored" word at inline-end; sponsored rows live in their own group after organic groups and are never the first row of the panel |
| Disabled option | not supported: a suggestion that cannot be chosen is not rendered. Hosts omit unavailable items instead of greying them, because a listbox option the user cannot select is a trap for arrow-key navigation. (This differs from choice groups, where disabled-with-reason is the law; suggestions are offers, not choices.) |

---

## 6. Behaviour

### 6.1 Typing, debounce, and the provider boundary

- Every keystroke updates the input immediately (no render lag, no
  caret movement), resets the active descendant to none, and emits
  `bz-search-change`. The component never rewrites the typed text: no
  auto-capitalisation, no digit folding, no script conversion.
  Bengali digits typed into search stay Bengali digits in the value;
  folding them for matching is the host/provider's job. (Digit folding
  on input is the phone/OTP law; search is free text and is exempt.)
- With a `suggestionProvider` property set, the component debounces
  180ms after the last keystroke, then calls
  `provider(query, { signal })`. A new call aborts the previous via
  `AbortSignal`; a monotonically increasing sequence token also guards
  hosts that ignore the signal, so a stale response can never replace
  newer results. The component itself performs no network request,
  holds no endpoint, and knows no catalogue.
- Without a provider, the host controls `groups`/`suggestions` and the
  `loading` / `suggestions-error` attributes directly. Both modes
  render identically.
- Loading acknowledgement follows the Phase 1 loading contract:
  immediate acknowledgement is the panel staying open with the typed
  query; the spinner row appears only if the request is still in
  flight at 400ms; specific text ("Still searching for <query>") by
  1s; at 3s the row adds the escape "Press Enter to search anyway";
  there is no indefinite loader — the host/provider owns timeout, and
  on timeout it must resolve to the error state or empty state.
- Minimum query length for live suggestions is a host/provider policy.
  If the host sets `min-query-length` (integer, mechanical default 1),
  below it the panel shows recent/trending groups instead of firing
  the provider, and no "type more" nag is rendered.

### 6.2 Clear and submit

Clear:

- Activating clear (pointer, Enter/Space on the button, or Esc as the
  second stage in section 7.2) empties the value, keeps focus in the
  input with caret at position 0, restores mic/camera, emits
  `bz-search-clear` with the previous value, and reopens the panel to
  recent/trending if those groups exist. It announces "Search cleared"
  politely. Clear never submits, never navigates, and never deletes
  recent history (that is the separate clear-history action).

Submit:

- Submit fires on Enter with no active option, on the submit segment,
  and on the empty-state footer action. The submitted query is the
  typed value trimmed of leading/trailing whitespace; interior spacing
  and script are preserved verbatim. The event is cancelable
  (`bz-search-submit`); the component performs no navigation and no
  native form submission itself — the host routes to the results
  surface, whose URL state is host composition.
- Empty or whitespace-only submit emits nothing. It opens the panel
  (recent/trending if present) and announces the hint text ("Type a
  product, brand or shop to search", host-overridable). The submit
  button is never disabled for emptiness, so this explanation is
  always reachable by keyboard and touch.
- Selecting an option emits `bz-search-suggestion-select` first, then
  `bz-search-submit` with the selected label as the query, unless the
  host cancels the select event (for example to route a shop suggestion
  to the shop page instead of a search). Paired-emission order is
  fixed: select, then submit. The input value becomes the selected
  label before either event fires, so hosts reading `value` in a
  handler see the selection.
- While `loading` submit-pending is asserted by the host, further
  submit intents are suppressed (no event, no queue). The pending
  state ends when the host clears it; the component sets no timer and
  claims no progress.

### 6.3 Recent and trending honesty

- No defaults: absent `groups` renders no recent and no trending
  section, in the showcase as in production. Showcase fixtures use
  visibly fictional data under the demo-data charter and label it.
- Recent group: heading from the strings catalog ("Recent searches").
  Items are host-asserted user history, most recent first, host order
  preserved, capped by the host (recommended at most 6; the component
  renders what it is given and truncates nothing silently — if the
  host passes more than 10 recent items the validator warns, the
  component still renders them in the scrollable panel).
- Clear history: a footer ghost button "Clear recent searches",
  rendered only when the recent group is non-empty. It emits the
  cancelable `bz-search-recent-clear`; the host deletes history and
  updates `groups`. The component stores no history itself — no
  localStorage, no cookies, no in-memory shadow copy that survives the
  host removing the items. Per-item delete buttons are deliberately
  absent: interactive elements cannot nest inside a listbox option,
  and a fake remove affordance that is not focusable would be a
  pointer-only trap. Hosts needing per-item management provide it on
  an account/history surface.
- Trending group: the host supplies `sourceLabel` and `updatedAt`
  (offset-bearing datetime) with the group. The header renders the
  heading plus a provenance line: "Trending" heading, then
  `<sourceLabel> · updated <relative or absolute time>` at `small`
  role. If either field is absent, the heading must not say
  "Trending": it renders the host's neutral `label` if given, else
  "Suggested searches", with no provenance line. Popularity is a
  claim; an unprovenanced claim does not render.
- Trending items carry no counts, ranks, arrows, or "hot" markers
  unless the host supplies an exact count with its window in the item
  meta text, in which case it renders verbatim as meta. The component
  computes no rank and formats no count of its own.
- Sponsored suggestions are a separate group headed "Sponsored" or
  rows carrying the visible "Sponsored" word; they never interleave
  with organic rows, never appear in the recent group, and are never
  the panel's first row.

### 6.4 Voice and camera boundaries

- Opt-in only: `voice` and `camera` are boolean presence attributes.
  Absent means the button does not render. There is no disabled teaser
  state for an unsupported capability; a host that cannot fulfil voice
  search does not set `voice`.
- Activation emits `bz-search-voice-request` or
  `bz-search-camera-request`, cancelable, with no payload beyond
  identity. The component requests no permission, opens no stream,
  shows no recording indicator of its own, and inserts no transcript.
  Permission copy, capture UI, upload, analysis, and privacy notices
  are entirely the host's, presented in the host's surface.
- Host-asserted state display: `voice-state` and `camera-state` enums
  (`idle` default, `listening`/`processing` for voice,
  `processing` for camera, `error` for both) let the host reflect an
  in-progress capture on the button while its own UI is elsewhere.
  Listening renders the primary-soft treatment from section 4 plus a
  visually hidden status and a polite announcement ("Listening… speak
  now" is host copy via strings; the component claims nothing about
  audio). Processing swaps the glyph for `spinner-arc`. Error renders
  the danger-text glyph plus announcement of the host message. No
  pulsing, waveform, or level meter is ever rendered — the component
  has no audio signal to visualise and must not fake one.
- A transcript or image result returns through the normal controlled
  `value` property. The component does not auto-submit it; the host
  decides, and if it submits, the submit event detail carries
  `source: "voice"` or `"camera"` so analytics never misattribute the
  query's origin.
- While `voice-state="listening"`, typing in the input is not blocked
  by the component; the host resolves the conflict (typically by
  ending capture). The component never fights the user for the value.

### 6.5 Bangla/Banglish folding display

Matching (host/provider responsibility, specified here as the contract
the display relies on): queries and labels are folded across Bangla
script, Banglish transliteration, and English, with Bengali digit
folding, so that a Banglish query can match a Bangla label and vice
versa. The component's display duties are:

- Labels render verbatim, in the script the host supplied, wrapped in
  bidi isolation (`<bdi>` or `unicode-bidi: isolate`) so a Bangla label
  inside a Latin panel, or a Latin brand inside a Bangla label, never
  reorders surrounding text.
- Match emphasis (`<mark>` styled per section 4) renders only from
  host-supplied grapheme ranges (`matchRanges: [[start, end], …]` in
  grapheme indices over the label) or from an exact substring match of
  the typed query inside the label, computed grapheme-safely. Ranges
  that split a conjunct or combining sequence are widened to grapheme
  boundaries, never rendered mid-cluster.
- A folded match with no exact substring and no host ranges renders
  with no emphasis. If the host supplies `matchLabel` (for example an
  explanation naming the matched form), it renders as the option's
  secondary line verbatim. The component never generates a
  transliteration to display, because a generated form presented as
  the catalogue's words would be an invented claim.
- The typed query is never rewritten to the matched form. Selecting
  the option is the only path by which the label enters the input.
- Placeholder, headings, and announcements come from the strings
  catalog (section 10.4); a Bangla placeholder must not break the
  shell at 320px — it ellipsises, the ghost cluster and submit do not
  shrink.

---

## 7. Accessibility: combobox contract

This component implements the WAI-ARIA Authoring Practices combobox
pattern with list autocomplete and manual selection. The contract below
is complete; appliers implement exactly this, not a subset.

### 7.1 Roles and properties

| Element | Role / attributes |
| --- | --- |
| Form wrapper | `role="search"` on the `<form>` element; the form has no `action` (host routes) |
| Input | native `<input type="search">` with `role="combobox"`, `aria-expanded` reflecting panel state, `aria-controls` naming the listbox id, `aria-autocomplete="list"`, `aria-activedescendant` present only when an option is active, `aria-describedby` naming hint/error text when present |
| Input name | visible label where the surface provides one, associated by `for`/`id`; in header chrome, visually hidden label text from `label` attribute / strings catalog ("Search products, brands and shops" default). Placeholder is never the label |
| Panel listbox | `role="listbox"`, `aria-label` from strings ("Search suggestions"), `aria-busy` during loading |
| Group | `role="group"` with `aria-label` equal to the visible group heading text (the heading element itself is presentational inside the group so it is not double-announced) |
| Option | `role="option"`, stable id derived from item id, `aria-selected` true only for the active descendant; `aria-setsize`/`aria-posinset` set when the host truncates a group |
| Footer/status rows | outside the listbox; status text in a polite live region, error text in an assertive-free polite region with the retry button as a normal tab stop after submit |
| Ghost and submit buttons | native `<button type="button">` (submit segment `type="submit"` inside the form, with native submission prevented by the component); accessible names from strings: "Clear search", "Search by voice", "Search by image", "Search". Icon-only forms keep the full name |
| Live region | one visually hidden `role="status"` polite region per component instance, outside the listbox, patched in place |

Native `type="search"` brings a UA clear button in some engines; it is
suppressed (`::-webkit-search-cancel-button { display: none }`) so
there is exactly one clear affordance, the spec'd 44px button with a
real name. `autocomplete` defaults to `off` (the panel is the
completion UI; browser history suggestions would compete and leak
across sites); the host may set `autocomplete="on"` only where the
panel is disabled by having no groups and no provider.

### 7.2 Keyboard

Focus stays in the input for all panel navigation. Options are never
focusable; there is no roving tabindex inside the panel.

| Key | Behaviour |
| --- | --- |
| ArrowDown | Opens the panel if closed and content exists; moves active descendant to the next option, wrapping from last to first; from none, activates the first option |
| ArrowUp | Opens the panel if closed; moves to the previous option, wrapping from first to last; from none, activates the last option |
| Home / End | With panel open and an active descendant: first / last option. With no active descendant, native caret behaviour is preserved |
| PageDown / PageUp | Moves active descendant by 5 options, clamped at the ends, when the panel is open |
| Enter | Active option: select it (section 6.2). No active option: submit the typed query. Empty query: explain, do not emit |
| Esc (panel open) | Closes the panel, clears the active descendant, keeps the typed query and focus |
| Esc (panel closed, value non-empty) | Clears the value exactly as the clear button does, including announcement |
| Tab / Shift+Tab | Closes the panel; focus moves naturally to the next/previous tab stop (clear, mic, camera, submit, then page). Panel never traps focus |
| Typing / Backspace / Delete | Native editing; active descendant resets; provider debounce restarts. Delete never deletes a recent item |
| Alt+ArrowDown | Opens the panel without moving the active descendant (APG optional; implemented for parity) |

Pointer: option `pointerdown` selects (before blur can close the
panel); hover sets the active descendant by patching attributes on
existing nodes; pointer down outside the component closes the panel
without changing the value; the panel does not close on scroll of the
page, but closes if the shell leaves the viewport entirely (host
sticky chrome normally prevents this).

### 7.3 Focus rendering

Per `focus-forced-colors.md` §6.2, the wrapper carries the input
treatment: on input `:focus`, shell border becomes `--bz-focus-ring`,
an inset 1px shadow thickens the border to a visual 2px without layout
shift, and the double ring (2px `--bz-focus-inner` band, then the
`--bz-focus-ring` outer band, 5px total footprint) draws outside the
shell. Ghost and submit buttons ring themselves with the inset
construction on `:focus-visible` because they are flush inside the
clipped shell; while a button is the focus target the shell ring is
suppressed (`:has(> input:focus)` with a `:focus-within` fallback that
still shows exactly one ring). Field-error plus focus keeps the danger
border and inset line with the unchanged double ring: focus never
recolours an error away, error never recolours focus away. Text-entry
focus shows on any `:focus`; button focus on `:focus-visible` only.

### 7.4 Announcements

One polite live region, patched in place, debounced so announcements
never queue per keystroke:

- Results arrive: "<N> suggestions available" (exact count of rendered
  options; Bangla template with correct plural via the strings
  catalog). Announced at most once per provider response, 300ms after
  the panel settles.
- No results: "No suggestions for <query>".
- Loading past 1s: "Still searching for <query>".
- Provider error: the host's specific error message.
- Cleared: "Search cleared".
- Empty submit: the hint text.
- Voice/camera state changes asserted by the host: host strings.
- Active descendant changes are **not** announced through the live
  region; `aria-activedescendant` is the announcement mechanism, and
  double-announcing is a defect.

Counts are exact or absent: if the host truncates suggestions it
supplies the true total for `aria-setsize`, or the announcement counts
only rendered options and says so ("8 suggestions shown"). Approximate
counts are never announced as exact.

---

## 8. Responsive, dark, forced-colors, reduced motion, RTL

### 8.1 Mobile and desktop

- Container queries only, named `bz-shell`, thresholds from the
  allowlist: 480 (mic/camera pair), 560 (submit label). No viewport
  queries inside the component; absence of a host container renders
  the narrow form (icon-only submit, one ghost button), which is the
  standalone-fixture contract.
- Mobile: shell is full-row in the header (header spec owns the row);
  panel max block size `min(70dvh, 30rem)` keeps footer actions above
  the on-screen keyboard in typical header placement; the component
  does not scroll the page, resize itself for the keyboard, or use
  `100vh`. Safe-area insets are the shell chrome's responsibility; the
  panel adds no inset of its own because it never touches a viewport
  edge.
- Desktop: identical anatomy; hover states activate under
  `(hover: hover) and (pointer: fine)`; the panel remains one column
  at shell width even when the shell is wide. There is no desktop-only
  category column, image tile, or price in a suggestion row — a
  suggestion is a query offer, not a product card, and rendering price
  or stock in it would import price/stock honesty obligations this
  surface cannot keep fresh.
- 200 percent text zoom: shell grows via `min-block-size` and rem
  sizing; ghost targets stay at least 44px; submit label may wrap to
  two lines and the shell grows; option rows grow with Bangla
  line-height; no horizontal page scroll; panel scrolls internally.

### 8.2 Dark mode

All colours resolve through the alias block: host theme attribute,
then host tokens, then OS `prefers-color-scheme`, with the dark media
query carried in the alias block so a standalone component renders
dark correctly. Dark specifics: shell background is the raised tier
against the page, `--bz-border-strong` lightens to hold 3:1, panel is
`--bz-surface-overlay` with mandatory hairline border plus
`--bz-shadow-3` (tier alone never separates a floating panel), active
option `--bz-primary-soft` dark value with weight and bar cues
unchanged, match emphasis underline carries the signal where the tint
step is small. `color-scheme` is set on the host in both themes so
native scrollbars and autofill match. No component CSS branches on
theme beyond the alias block.

### 8.3 Forced colors

Per `focus-forced-colors.md` §9.2 search-bar mapping, verbatim in
effect: shell follows the field rule (background `Field`, text
`FieldText`, border 1.5px `FieldText`, placeholder `GrayText`); focus
adds `outline: 2px solid Highlight; outline-offset: 2px` because
shadows are stripped; panel is `Canvas` with `2px solid CanvasText`
border; active option is `Highlight` background with `HighlightText`
text; match emphasis is bold plus underline, never `Mark` alone;
clear, mic, and camera ghost buttons gain a `ButtonBorder` border so
they remain discoverable without hover fills; submit is
`ButtonFace`/`ButtonText`/`ButtonBorder`; sponsored word, provenance
line, and error text render in `CanvasText` (evidence is never
`GrayText`); disabled text and borders are `GrayText`.
`forced-color-adjust: none` is banned in this component.

### 8.4 Reduced motion

Under `prefers-reduced-motion: reduce` or the host motion toggle, all
duration tokens compute to 0ms and spatial transforms are removed, not
merely accelerated: panel appears at final geometry, press feedback is
colour-only, `spinner-arc` is a static arc plus status text (never a
pulsing substitute). End states, focus behaviour, Esc/outside-click
dismissal, and arrow navigation are identical in both modes, and
navigation is never gated on animation end.

### 8.5 Bangla and RTL

- Logical properties everywhere: `padding-inline`, `inset-inline`,
  `margin-inline-start`, `text-align: start`. Physical
  `left`/`right` in spacing or positioning fails validation.
- Input is `dir="auto"` with `text-align: start`, so Bangla, Banglish,
  and English queries align to their own direction inside either page
  direction. Option labels are bidi-isolated (section 6.5). Group
  headers, footer actions, and the submit label follow page direction.
- Icon flip registry: `chevron-right` flips in RTL; `search`, `close`,
  `mic`, `camera`, `clock`, `error-cross`, `info`, `spinner-arc`
  never flip. Hosts never swap keys for RTL; the helper applies the
  registry.
- The trailing cluster and submit segment sit at the inline-end, so in
  RTL the whole shell mirrors: glyph at the right, submit at the left,
  panel text aligned right, active-option bar at the inline-start
  (right) edge. Arrow-key navigation is vertical and unaffected;
  Home/End caret behaviour follows the input's own direction.
- Bangla typography: option primary line-height 1.65, secondary and
  header lines per typography Bangla column; letter-spacing is never
  applied to Bangla text; `label-sm` uppercase transform applies to
  pure-Latin headers only and is disabled when the resolved locale is
  Bangla. Numerals in counts and provenance times follow the ratified
  default (Bengali digits for prose counts/dates) via the strings
  catalog; the typed query's digits are never converted.
- Truncation is grapheme-safe: ellipsis never splits a conjunct,
  combining mark, or ZWJ sequence, and the full label is always the
  option's accessible name even when visually truncated.

---

## 9. Overflow and truncation

- Option primary text: one line, ellipsis, `min-inline-size: 0` in its
  flex cell. Meta text never truncates before primary text; if both
  cannot fit at 320px, meta moves to the secondary line rather than
  ellipsising a category or shop name into ambiguity.
- Secondary line: one line, ellipsis, same grapheme rule.
- Group header and provenance line: wrap to at most two lines, never
  ellipsis (provenance is evidence).
- Placeholder: ellipsis; it is a hint, not content.
- Submit label: never ellipsis; absent below threshold, wraps at 200
  percent zoom.
- Panel: vertical scroll only; horizontal scroll is a defect at every
  width and zoom.
- Long unbroken tokens (URLs, model numbers) break with
  `overflow-wrap: anywhere` inside option text only, never in the
  input, where native horizontal caret scrolling applies.

---

## 10. API

Phase 1 grammar: closed attribute types, one parser per type, invalid
values render unavailable/empty (never zero, never a default choice),
no data defaults, selection is `value`, identity is echoed in events,
state attributes are `disabled`/`loading`/`error`, kind enums use
`kind`, every attribute has a camelCase property, pre-upgrade property
capture, controlled state, named slots only, private internals.
Events follow bz-entity-verb with literal names, identity first,
`value`/`previousValue` on change, cancelable only where the host may
veto, no-op suppression, bubbles and composed.

### 10.1 Attributes

| Attribute | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | string | empty | Initial query. Live value is the `value` property; attribute changes after upgrade set the input without emitting change |
| `placeholder` | string | strings catalog | Presentational hint only; never the label, never a data claim |
| `label` | string | strings catalog | Accessible name when no visible label is associated |
| `hint` | string | absent | Hint text under the shell, wired via `aria-describedby`; also the disabled-reason carrier |
| `kind` | enum `header` \| `hero` \| `inline` | `header` (presentational default) | Shell geometry per section 2.4. Invalid value renders `header` geometry and warns in showcase validation; it never renders broken |
| `name` | string | absent | Form field name; component is form-associated where supported, value submits as typed |
| `disabled` | boolean presence | off | Section 5.1 disabled state; panel forced closed |
| `loading` | boolean presence | off | Host-asserted suggestions loading (controlled mode) |
| `submit-pending` | boolean presence | off | Host-asserted submit pending (section 6.2) |
| `error` | string | absent | Field error message (host-asserted invalidity); presence renders the error state, empty string renders nothing |
| `suggestions-error` | string | absent | Provider failure message for the panel error row; distinct from field `error` |
| `voice` | boolean presence | off | Render mic ghost button |
| `camera` | boolean presence | off | Render camera ghost button |
| `voice-state` | enum `idle` \| `listening` \| `processing` \| `error` | `idle` | Host-asserted voice display state; invalid renders `idle` |
| `camera-state` | enum `idle` \| `processing` \| `error` | `idle` | Host-asserted camera display state; invalid renders `idle` |
| `min-query-length` | int | 1 (mechanical) | Below this grapheme count, provider is not called and recent/trending show |
| `max-length` | int | absent | Host query cap; exceeding it is the host's `error` to assert — the component never silently truncates typed text |
| `suggestions` | JSON array of strings | absent | Legacy flat list; normalised to one live group of query items. Invalid JSON renders no suggestions, never a demo list |
| `locale` | string | resolved per i18n law | Locale resolution: attribute, ancestor `lang`, document `lang`, English |
| `numerals` | enum `latn` \| `beng` | ratified default | Prose numeral system for counts/times; never converts the typed query |
| `motion` | enum `system` \| `reduce` | `system` | Reduced-motion interface per motion spec |

There are deliberately no attributes for recent items, trending items,
endpoint URLs, debounce timing, or icon keys: structured data goes
through properties (section 10.2), timing is spec'd, and glyphs are
fixed by meaning.

### 10.2 Properties

| Property | Type | Contract |
| --- | --- | --- |
| `value` | string | Get: live input value. Set: updates input, clear visibility, and panel group selection without emitting `bz-search-change` (host-originated). Caret moves to end only if the input is not focused; a focused input keeps caret position clamped to the new length |
| `groups` | array of group objects (10.3) | Host-controlled panel data. Setting patches options by item id; empty array is honoured and renders the empty/closed states honestly |
| `suggestions` | array of strings | Legacy convenience; equivalent to one live group. Setting `groups` clears the legacy form and vice versa; last write wins, documented |
| `suggestionProvider` | function or null | `(query, { signal }) => Promise<groups>`. Setting it enables provider mode; setting null returns to controlled mode and aborts any in-flight call |
| `open` | boolean | Get: panel state. Set: requests open/close. If the host sets it, the component treats open as controlled and emits `bz-search-open-change` with the requested state instead of self-toggling on focus/typing; Esc and selection still emit the request and the host must honour or explicitly refuse by re-setting |
| `strings` | object | String catalog overrides (10.4); partial objects merge over built-in English defaults |
| `disabled`, `loading`, `voice`, `camera`, `kind`, `voiceState`, `cameraState` | mirrored | CamelCase mirrors of the attributes, with pre-upgrade capture |

Controlled-state summary: typing is uncontrolled at the keystroke level
(the input always shows what was typed), `value` is host-overridable at
any time, `groups`/`loading`/`suggestions-error` are fully
host-controlled in controlled mode, and `open` is internal unless the
host takes control by setting it. The component never holds a private
copy of history, results, or transcripts beyond the current render.

### 10.3 Group and item schema

```
Group {
  id: string              // stable, unlocalised, echoed in events
  kind: "recent" | "trending" | "live" | "category" | "shop"
      | "sponsored" | "suggested"
  label?: string          // visible heading; defaults from strings by kind
  sourceLabel?: string    // required for kind "trending" heading claim
  updatedAt?: string      // offset-bearing datetime; required with sourceLabel
  totalCount?: int        // true total when items are truncated
  items: Item[]
}
Item {
  id: string              // stable, unlocalised, echoed in events
  label: string           // rendered verbatim, bidi-isolated
  meta?: string           // inline-end secondary text, verbatim
  secondary?: string      // second line, verbatim
  iconKey?: string        // cat-* keys only; unknown renders generic
  matchRanges?: [[int, int]]  // grapheme ranges into label
  matchLabel?: string     // folded-match explanation, verbatim
  sponsored?: boolean     // renders the Sponsored word on the row
}
```

Validation: a group with a missing/duplicate id, an unknown kind, or a
trending claim without provenance renders per section 6.3 degradation
(heading) or is dropped (malformed group) — never repaired by
invention. Duplicate item ids within a panel: first wins, later
duplicates dropped, validator warns. Items with empty labels are
dropped. `iconKey` outside the `cat-` namespace renders `generic`;
raw SVG or emoji in any field renders as escaped text, never markup —
all host strings are data, escaped on render.

Group order is fixed by kind regardless of host array order: recent,
trending, suggested (empty query) or live, category, shop (typing),
sponsored last. Host order is preserved within a group. This prevents a
host accidentally (or deliberately) placing sponsored rows first.

### 10.4 Strings

Every user-facing string is overridable via the `strings` property
catalog, with label attributes as the second tier and built-in English
defaults as the third. Keys: `label`, `placeholder`, `submit`,
`clear`, `voice`, `camera`, `listboxLabel`, `recentHeading`,
`trendingHeading`, `suggestedHeading`, `liveHeading`,
`categoryHeading`, `shopHeading`, `sponsoredHeading`, `sponsoredWord`,
`clearHistory`, `emptySubmitHint`, `cleared`, `loading`,
`stillSearching` (template with `{query}`), `searchAnyway` (template),
`noSuggestions` (template with `{query}`), `suggestionsAvailable`
(template with `{count}`, plural-aware), `suggestionsShown` (template),
`retry`, `provenance` (template with `{source}` and `{time}`),
`voiceListening`, `voiceProcessing`, `cameraProcessing`. Templates are
whole strings with named placeholders, never concatenated fragments;
mixed-direction values inside templates are bidi-isolated. No literal
user-facing string exists outside the defaults table.

### 10.5 Events

All events bubble and are composed. Identity (`groupId`, `itemId`)
comes first in every payload and is unlocalised. No event carries a
price, stock, or popularity value. Sensitive-payload note: query text
is user data; hosts must not log event detail wholesale.

| Event | Cancelable | Detail | Fires |
| --- | --- | --- | --- |
| `bz-search-change` | no | `{ value, previousValue }` | On every user edit of the input (typing, paste, clear via button/Esc with `value: ""`). Suppressed when value is unchanged; never fires for host-set `value` |
| `bz-search-submit` | yes | `{ query, source }` where source is `typed` \| `suggestion` \| `voice` \| `camera` \| `empty-state` | Submit intent (section 6.2). Host cancellation vetoes routing; the component never navigates |
| `bz-search-suggestion-select` | yes | `{ itemId, groupId, groupKind, label, query }` | Option chosen, before `bz-search-submit`. Cancellation suppresses the paired submit so the host can route category/shop items itself |
| `bz-search-clear` | no | `{ previousValue }` | Clear button or second-stage Esc |
| `bz-search-recent-clear` | yes | `{}` | Clear-history footer action; host deletes and updates `groups` |
| `bz-search-voice-request` | yes | `{}` | Mic button activation |
| `bz-search-camera-request` | yes | `{}` | Camera button activation |
| `bz-search-open-change` | no | `{ open, reason }` reason: `focus` \| `typing` \| `escape` \| `select` \| `submit` \| `outside` \| `tab` \| `host` | Panel opened or closed; in controlled-open mode this is the request the host must answer |
| `bz-search-retry` | no | `{ query }` | Retry button in the provider-error row; in provider mode the component also re-calls the provider |

Migration from the current implementation (breaking release, no dual
emission of side-effecting intents): `bz-search` becomes
`bz-search-submit` with `query` preserved; `bz-suggestion-select`
becomes `bz-search-suggestion-select` with identity added;
`bz-search-input` becomes `bz-search-change` with `value`/
`previousValue` replacing `query`. Legacy names are removed, not
aliased.

### 10.6 Slots

One named slot: `slot="label"` for a host-provided visible label
element, associated by the host. No other slots: panel content, footer
actions, and adornments are component-owned so the combobox contract
cannot be broken by slotted interactive content. Slotted label content
is never focus-trapped or reordered.

---

## 11. Acceptance checks for appliers

Each check is measurable in CI (static validator, browser test, or
screenshot matrix). "Exact" means pixel or string equality at default
root font size unless stated.

Geometry and tokens:

- SB-01: Shell block size is exactly 48px (`header`/`inline`) and 56px
  (`hero`) at default root size; with root font shrunk, neither goes
  below 44px (token clamp).
- SB-02: Input computed font size is at least 16px at container widths
  320, 480, 768, 1200 and in both themes.
- SB-03: Clear, mic, camera targets measure exactly 44x44px; submit
  min inline size 48px icon-only; no two targets overlap; cluster
  width is identical before and after typing the first character.
- SB-04: Shell text starts 44px from the shell inline-start edge;
  option text starts 44px from the panel inline-start edge; panel
  inset-inline equals shell inset-inline; panel top gap is exactly
  4px.
- SB-05: Option row min block size 48px; group header text starts
  16px from panel edge; panel radius 16px, option radius 8px, shell
  radius pill (`header`/`hero`) or 12px (`inline`).
- SB-06: Static scan: no hex literal, no `--bz-p-*` reference, no
  fallback in body CSS, no physical `left`/`right` spacing, no
  off-scale spacing literal, no `--bz-accent`/`--bz-sale`/`--bz-saved`
  reference, no emoji codepoint, no raw SVG string accepted from any
  attribute or property in the component file.
- SB-07: Icon keys embedded are exactly the section 3 set plus
  `generic`; `close` is used, `x` appears nowhere; every glyph is
  `aria-hidden`.

States and behaviour:

- SB-08: With no groups, no suggestions, and no provider, focus opens
  no panel and `aria-expanded` stays `false`; the component renders
  no demo items in any fixture without explicit fixture data.
- SB-09: Typing shows clear and hides mic/camera in the same frame;
  clearing restores them, keeps focus in the input, caret at 0, and
  emits `bz-search-clear` then `bz-search-change` with
  `previousValue` set.
- SB-10: Empty submit emits no event, opens recent/trending if
  present, and announces the hint exactly once.
- SB-11: Provider mode: three keystrokes inside 180ms produce exactly
  one provider call with the final query; a slower first response
  arriving after a faster second never replaces the second's results
  (sequence token), and the first call's signal is aborted.
- SB-12: Spinner row absent before 400ms of loading, present at
  400ms, specific text by 1s, escape text by 3s; error resolution
  replaces the row with the error state and preserves the typed query.
- SB-13: Selecting an option emits `bz-search-suggestion-select`
  before `bz-search-submit`, input value equals the label inside both
  handlers; cancelling select suppresses submit.
- SB-14: Trending group without `sourceLabel`/`updatedAt` renders no
  "Trending" heading and no provenance line; with both, heading and
  provenance render with the host source verbatim.
- SB-15: Sponsored rows never render before an organic row regardless
  of host group order, and every sponsored row shows the visible
  Sponsored word.
- SB-16: Voice/camera buttons absent without their attributes;
  activation emits only the request event — no `getUserMedia` call, no
  permission prompt, no transcript insertion occurs in component code
  (static scan plus browser test with media APIs instrumented).
- SB-17: `voice-state="listening"` renders no pulsing or waveform
  animation in either motion mode; announcement fires once per state
  change.
- SB-18: Disabled: input and buttons natively disabled, panel closed,
  zero events on attempted interaction, value still readable.

Combobox and keyboard:

- SB-19: Input carries `role="combobox"`, `aria-expanded`,
  `aria-controls`, `aria-autocomplete="list"`; listbox/group/option
  roles and `aria-selected` exclusivity hold in every panel state.
- SB-20: ArrowDown/Up cycle with wrap, Home/End and PageUp/PageDown
  (+/-5 clamped) behave per section 7.2; the input value is byte-
  identical before and after any amount of arrow navigation.
- SB-21: Esc closes an open panel keeping the query; second Esc
  clears; Tab closes and moves focus to the next tab stop in DOM
  order; focus is never inside the panel.
- SB-22: Hovering options patches attributes only: option node
  identity is preserved across hover and arrow navigation (asserted
  by node reference), input focus and caret are untouched.
- SB-23: Exactly one focus ring is visible for each focus target
  (input, clear, mic, camera, submit) in light, dark, and
  forced-colors; ring footprint matches focus spec geometry.
- SB-24: Announcements: one results announcement per provider
  response with the exact rendered count; no announcement on active-
  descendant change; cleared and empty-submit announcements fire once.

Bangla, RTL, themes, motion:

- SB-25: A Banglish query matching a Bangla label with no host ranges
  renders the label verbatim with no `mark` element; with host ranges,
  emphasis covers whole grapheme clusters only (conjunct test string).
- SB-26: Typed Bengali digits remain Bengali digits in `value` and in
  the submit payload; the component performs no digit or script
  conversion (byte comparison).
- SB-27: `dir="rtl"` screenshot pair: shell mirrors, `chevron-right`
  flips, `search`/`clock`/`mic`/`camera`/`close` do not; panel and
  active bar sit at inline-start; no horizontal scroll at 320px.
- SB-28: Bangla locale: option rows absorb 1.65 line-height without
  clipping at 48px min block size; group header has no uppercase
  transform and no letter-spacing; placeholder ellipsises without
  shrinking the ghost cluster.
- SB-29: Dark standalone (no host tokens, OS dark): shell, panel,
  active option, and error row render from the alias-block dark
  values; contrast pairs used are within the canonical matrix.
- SB-30: Forced-colors: panel border 2px `CanvasText`, active option
  `Highlight`/`HighlightText`, match emphasis bold plus underline,
  ghost buttons bordered, focus outline present with shadows removed.
- SB-31: Reduced motion: panel at final geometry on first frame,
  spinner static with status text, all keyboard/pointer behaviour
  identical to full motion; no literal duration outside tokens.
- SB-32: 200 percent text zoom at 320px: no horizontal page scroll,
  submit label wraps or is absent per threshold, ghost targets remain
  at least 44px, panel scrolls internally only.

API and honesty:

- SB-33: Invalid `kind`, `voice-state`, or `camera-state` renders the
  documented fallback geometry/state; invalid `suggestions` JSON
  renders no suggestions; malformed groups are dropped or degraded
  per section 10.3, never repaired with invented data.
- SB-34: Legacy event names `bz-search`, `bz-suggestion-select`,
  `bz-search-input` are emitted nowhere; new events match section
  10.5 payloads, order, and cancelability exactly.
- SB-35: Host strings containing markup render as escaped text in
  labels, meta, headings, and error messages (XSS fixture).
- SB-36: No price, percent, stock, deadline, count, or popularity
  claim is generated by the component: with host data removed, the
  panel contains no numbers except those in the typed query echo.

---

## 12. Conflicts flagged

- C1 — Token naming drift in foundation specs. `inputs.md` and
  `buttons.md` cite `--bz-danger-soft`, `--bz-warning-soft`,
  `--bz-focus-ring-outer`, `--bz-control-height`, and a 10px control
  radius; the canonical colour tables name `--bz-danger-tint`,
  `--bz-warning-tint`, and `--bz-focus-inner`, `spacing-layout.md`
  names `--bz-control-h`, and `radius-shadow-elevation.md` sets the
  input radius to `--bz-radius-md` (12px) with the search field as the
  pill exception. This spec follows the canonical colour tables and
  the spacing/radius specs. Seat 85 (token alias pattern) and audit
  seat 97 own the reconciliation; appliers must not copy token names
  from the inputs/buttons interface illustrations.
- C2 — No trending/history icon key exists in the delivered set, and
  the provisional manifest registry (seat 23) does not list `camera`,
  `mic`, `qr-scan`, or `spinner-arc` even though seats 14 and 22
  delivered them and seat 14 assigns camera/mic to search-bar. This
  spec uses `clock` for recent and `search` for trending, and depends
  on camera/mic/spinner-arc entering the canonical registry. Seat 85 /
  audit seat 97 must either register those keys or this component
  loses its voice/camera/spinner glyphs; inventing local glyphs is
  not an option.
- C3 — `error-disc` versus `error-cross`: the manifest and focus spec
  still name `error-disc`; the batch 2 coordinator ruling R3 makes
  `error-cross` (octagon, outline only) canonical and removes the
  filled error variant. This spec uses `error-cross`. The focus
  spec's forced-colors table also says "clear and camera ghost
  buttons"; mic is added here by the same rule.
- C4 — Search radius: `inputs.md` §3 allows pill only as a header
  variant with 10px form search fields; `radius-shadow-elevation.md`
  §1.2 makes the search field pill unconditionally. This spec splits
  the difference by kind (pill header/hero, `--bz-radius-md` inline)
  and flags it for the audit seats to ratify or collapse to pill-only.
- C5 — Focus ring geometry: `colour-light.md` describes the double
  ring as 2px inner plus 2px outer via box-shadow; `inputs.md` §4.3
  uses 2px separator plus 2px ring; `focus-forced-colors.md` §6.2
  (the per-element construction for search-bar) uses border colour
  change plus inset 1px line plus 2px inner band plus 3px outline at
  2px offset. This spec follows the focus spec's per-element
  construction as the most specific. Appliers implement that one
  construction; the audit seats should harmonise the three
  descriptions.
- C6 — Z-order token name for the popover band is not yet fixed in the
  delivered foundation specs (Phase 1 token architecture reserves z
  tokens; seat 85 settles names and the semantic cap). This spec
  references the popover band by role only. Appliers must take the
  name from seat 85's alias pattern and must not hardcode a numeric
  z-index; if seat 85 lands after this component is applied, the
  component ships with a private alias whose literal is the band
  value seat 85 publishes.
- C7 — Current implementation behaviours intentionally broken by this
  spec (breaking release, migration in section 10.5): flat string
  suggestions become grouped items; 15px input text becomes 16px;
  marigold focus outline becomes the double ring; text arrow glyph in
  rows becomes keyed icons; hover re-render becomes patch-in-place;
  `bz-search`/`bz-suggestion-select`/`bz-search-input` are renamed
  with no aliases. Hosts depending on any of these need the migration
  table, not shims inside the component.
