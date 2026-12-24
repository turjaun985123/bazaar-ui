# BazaarUI — `bz-breadcrumb-trail` redesign specification

Phase 2 design, seat 27 of 100. Design specification only; no product
code is defined or changed by this document. Appliers implement from
this file plus the foundation specs it cites.

Authority, in order: `docs/redesign/research-integration.md` (Phase 1
breadcrumb directive, API grammar, event grammar, honesty law),
`docs/redesign/design-integration.md` (coordinator rulings),
`spacing-layout.md`, `typography.md`, `colour-light.md` and
`colour-dark-cvd.md` (canonical colour values; this file names tokens
only and invents no hex), `focus-forced-colors.md`, `motion.md`,
`radius-shadow-elevation.md`, `buttons.md`, and the delivered icon
specs `icons-core-nav.md` / `icons-core-actions.md` (icon keys only in
this file; path data is copied from the manifest, never re-authored).

Standing law inherited unchanged: zero emoji anywhere (including
labels, accessible names, and CSS content), custom inline SVG icons by
key only (never raw SVG strings from hosts, never icon fonts, never
text-glyph separators), single-file zero-dependency Web Component,
semantic `--bz-*` tokens through one private alias block, render once
and patch in place preserving focus, no data defaults, honesty (no
invented labels, URLs, counts, prices, deadlines, or claims).

## 0. Decisions this slice makes

1. **One line, collapse the middle, current crumb last to shrink.**
   The trail never wraps as a whole and never scrolls horizontally.
   When space runs out, middle crumbs move into an overflow disclosure
   before any visible label is truncated below its floor. The single
   exception is the current crumb wrapping to two lines at very narrow
   widths (section 3.4), reconciling `spacing-layout.md` (single line)
   with `typography.md` (current may take two lines).
2. **Overflow is a disclosure of links, not an ARIA menu.** The hidden
   crumbs are navigation links, so the trigger is a button with
   `aria-expanded` / `aria-controls` and the panel is a plain list of
   real anchors. `role="menu"` / `menuitem` is banned here: it would
   promise application-menu keyboard semantics and strip link
   semantics (open-in-new-tab, visited state) from real navigation.
   Visually it is a menu panel (elevation 3); semantically it is a
   disclosure. Arrow-key movement is an enhancement on top of normal
   Tab order, never a replacement for it.
3. **The overflow trigger shows an exact count.** A pill with the
   `list` icon key and the number of hidden levels (for example the
   count 3), named "Show 3 hidden breadcrumb levels" by template. An
   unlabelled ellipsis button hides how much of the path is missing;
   the count is information the component already knows exactly, so
   honesty favours showing it. The `more-horizontal` key is reserved
   in the provisional manifest but no delivered icon spec contains its
   body (see Conflicts); `list` is delivered, flips in RTL, and reads
   as "the rest of the path as a list".
4. **Ancestor links follow the nav-link colour law.** Ancestors are
   `--bz-primary-text`, underline on hover and focus-visible only
   (colour-light section 4 nav exception; focus-forced-colors 6.7).
   Hierarchy comes from the current crumb being `--bz-text` at weight
   600 with no underline and no link, not from muting ancestors below
   link colour. Non-link ancestors (no `href`) are `--bz-text-muted`
   plain text.
5. **The component emits no structured data.** No JSON-LD, no
   microdata, no RDFa from inside shadow DOM. Structured data is
   host-owned and must match the visible trail exactly (section 10).
   A component that silently published a `BreadcrumbList` from
   possibly-relative hrefs would be inventing canonical URLs.
6. **No demo defaults, ever.** Absent, empty, or invalid `items`
   renders the empty or error state of section 5, never a fabricated
   Home / Category / Product trail. The current file's `DEFAULTS`
   array is deleted in the redesign, not renamed.

## 1. Anatomy and exact measurements

All spacing from `spacing-layout.md` steps; all sizes at default root
font size. Logical properties only; no physical `left/right/top/
bottom` in component CSS except inside the documented menu-clamp
calculation, which is expressed with logical insets.

```
[home icon] Home  >  Electronics  >  [list icon 3]  >  Audio  >  Wireless Headphones
|___________|    |_____________|    |_____________|    |_____|    |__________________|
  first crumb      ancestor link     overflow trigger   parent     current (aria-current)
        separator = chevron-right key, 16px, aria-hidden, between every pair
```

(The `>` marks above are diagram shorthand only. The rendered
separator is the `chevron-right` SVG key, never a text character.)

### 1.1 Row

| Property | Value |
|---|---|
| Host | `display: block`; no external margin (host owns spacing; shell recipe puts `margin-block-end` step 4, 8px, before the page title) |
| Row min-block-size | `--bz-control-h-min` = `max(44px, 2.75rem)` |
| List | `ol`, flex, `flex-wrap: nowrap`, `align-items: center`, gap 0, list-style none, margin/padding 0 |
| Item | `li`, inline-flex, `align-items: center`, `min-inline-size: 0` |
| Separator box | 16x16px icon, `margin-inline: --bz-space-2` (4px each side); total space between adjacent crumb boxes = 4 + 16 + 4 = 24px |
| Crumb target | min-block-size 44px (`--bz-control-h-min`), `padding-inline: --bz-space-4` (8px), `padding-block: --bz-space-2` (4px), radius `--bz-radius-sm` (8px) |
| Icon-to-label gap | `--bz-space-4` (8px), per spacing proximity table |
| Crumb max-inline-size | 220px ancestors, 280px current, inclusive of padding and icon |
| Type | `body-sm` role: 0.875rem (14px), line-height 1.50 Latin / 1.65 Bangla; ancestors weight 400, current weight 600 |
| Underline | ancestors: none at rest; hover and focus-visible: 1px underline, `text-underline-offset: 3px` (buttons link geometry) |

Height is `min-block-size`, never fixed: Bangla line box and 200
percent text zoom grow the row; nothing clips. The 44px floor is the
touch law and is density-proof; there is no compact variant below it.

### 1.2 Overflow trigger

| Property | Value |
|---|---|
| Element | native `button type="button"` |
| Min size | 44x44px; grows inline with the count |
| Padding | `padding-inline: --bz-space-4` (8px); icon-to-count gap `--bz-space-3` (6px) |
| Icon | `list` key at 16px, decorative |
| Count | `body-sm`, weight 600, tabular numerals, exact hidden count |
| Shape | radius `--bz-radius-pill`; hairline border `--bz-border-strong`; fill `--bz-surface` |
| Label colour | `--bz-primary-text` |
| Hover | fill `--bz-primary-soft`; border unchanged (no layout shift) |
| Expanded | fill `--bz-primary-soft`, `aria-expanded="true"`; shape plus state attribute, never colour alone |

The pill shape plus border distinguishes the trigger from ancestor
links (borderless text) and from the current crumb (plain bold text),
so the three kinds of item differ by geometry before colour.

### 1.3 Overflow panel

| Property | Value |
|---|---|
| Surface | `--bz-surface-overlay`, hairline border `--bz-border`, radius `--bz-radius-lg` (16px), shadow `--bz-shadow-3` (elevation 3, floating) |
| Inline size | min 240px, max `min(320px, host inline size)`; panel never wider than the trail's container |
| Block size | content height, capped at `min(60dvh, 384px)`, then internal scroll with `overscroll-behavior: contain` |
| Padding | `--bz-space-2` (4px) on all sides (menu rule, radius spec) |
| Item row | real anchor, min-block-size 44px, `padding-inline: --bz-space-5` (12px), radius `--bz-radius-sm`, `body-sm` |
| Item hover / focus | fill `--bz-primary-soft`, underline 1px offset 3px |
| Anchor position | block-start edge 4px (`--bz-space-2`) below the trigger row; inline-start edge aligned to the trigger, clamped so the panel stays at least 16px (`--bz-space-6`) from either viewport inline edge |
| Stacking | popover band of the overlay stack (above sticky chrome, below modal); native top-layer popover preferred so an `overflow: hidden` card ancestor cannot clip it; absolute-position fallback must still pass the clipping acceptance check or the host placement is documented as unsupported |

Panel items show the full, untruncated label (wrapping to two lines
inside the 44px-minimum row if needed). The panel is where truncated
and collapsed labels become fully readable on touch, since `title`
tooltips are unreachable there.

## 2. Icon keys

Exactly four keys may appear in this component. All are decorative
(`aria-hidden="true"`, `focusable="false"`, `currentColor`); the
accessible name always comes from text.

| Key | Size | Where | RTL | Colour token |
|---|---|---|---|---|
| `chevron-right` | 16 | separator between crumbs | flip (registry) | `--bz-text-muted` |
| `home` | 16 | first crumb, only when the item declares `icon: "home"` | keep | inherits crumb colour |
| `list` | 16 | overflow trigger | flip (bullets at reading-start) | `--bz-primary-text` |
| `error-cross` | 16 | error state only | keep | `--bz-danger-text` |

Rules:

- The separator key is always `chevron-right`, in both directions.
  The flip registry mirrors it in RTL so it points reading-forward.
  Hosts and appliers never swap in `chevron-left` for RTL; that would
  double-flip. `chevron-left` does not appear in this component.
- The home icon is host-declared per item, never assumed. The first
  crumb is not always Home (account, seller centre, checkout), and an
  icon asserting "home" over a non-home label is a false claim. When
  declared, the label text still renders beside it; icon-only crumbs
  are banned (a 16px glyph cannot carry a destination name in Bangla
  or English).
- Per-item `icon` accepts only keys from the canonical manifest;
  unknown keys fall back to no icon plus a console warning in
  development builds, never to a generic glyph that implies a meaning
  the host did not state. (Phase 1 generic fallback applies to
  icon-only controls; here the label carries the meaning, so dropping
  the decoration is the honest fallback.)
- No filled variants: `home-fill` is bottom-nav/header active state
  only. The current crumb is not a nav destination and takes no icon
  unless the host declared one, in which case it stays outline.
- Separator colour is `--bz-text-muted` at full token value. Opacity
  dimming of the separator (current file uses 0.65) is banned:
  opacity as a state or hierarchy signal is prohibited by the colour
  spec, and a dimmed chevron fails the 3:1 non-text floor on muted
  surfaces.

## 3. Collapse and truncation algorithm

Collapse is measurement-driven, not breakpoint-driven: label lengths
in English and Bangla vary too much for container thresholds alone.
The component measures with `ResizeObserver` on the host, coalesced
through `requestAnimationFrame`, and patches the existing DOM in
place. Container queries still own any host-level placement; the
component itself contains no viewport query (validator V2).

### 3.1 Priority order

Space is allocated in this order; later items yield first:

1. Current crumb (last item), up to 280px.
2. First crumb, up to 220px.
3. Parent crumb (penultimate item), up to 220px.
4. Overflow trigger, if any crumb is collapsed (its measured width).
5. Remaining middle crumbs, nearest-to-current first, up to 220px
   each.

Separators (24px between boxes) are reserved for every visible pair,
including around the trigger.

### 3.2 Yield sequence

When the natural capped width exceeds the host content-box inline
size, apply steps in order until it fits:

1. Truncate middle crumbs (ellipsis) down to a floor of 88px each,
   starting with the middle crumb nearest the first crumb.
2. Collapse middle crumbs into the overflow panel one at a time,
   nearest-to-first first, so the ancestors closest to the current
   page stay visible longest. The trigger appears when the first
   crumb collapses and its count updates as more collapse.
3. Truncate the parent crumb to its 88px floor, then collapse the
   parent into the panel (it becomes the panel's last item, keeping
   path order inside the panel).
4. Truncate the first crumb to its 72px floor (icon plus a recognisable
   label start; the first crumb never collapses — losing the path
   origin loses the trail's anchor).
5. Truncate the current crumb from 280px down to a floor of 120px.
6. If still overflowing (host below roughly 280px, or 200 percent
   text zoom), the current crumb wraps to two lines (3.4) instead of
   truncating below 120px. The first crumb and trigger keep their
   floors; the row grows in block size.

Hysteresis: a collapsed crumb is restored only when at least 8px of
slack beyond its required width exists, so dragging a window edge
across a threshold does not oscillate the layout or the trigger count
every frame. Collapse itself is instant in both motion modes; there
is no FLIP or width animation on resize, ever.

### 3.3 Truncation rendering

- CSS `text-overflow: ellipsis` on a single-line label span with
  `min-inline-size: 0` in its flex item. The full label string stays
  in the DOM and in the accessible name; the ellipsis glyph is
  supplied by CSS, never appended to the string, and never typed as
  three dots in copy.
- `title` attribute: set to the full label only while the label is
  actually truncated (measured `scrollWidth > clientWidth`), removed
  when it fits again. It is a pointer nicety, never the sole carrier:
  the accessible name and the overflow panel both carry the full text
  (typography 9.2).
- Tapping or clicking a truncated link navigates. There is no
  first-tap-shows-tooltip behaviour; that would make the same target
  do two different things.
- JavaScript never slices a label for display. Grapheme safety is
  CSS's job; any JS-side string work (accessible-name templates)
  uses whole strings with named placeholders.

### 3.4 Current-crumb two-line exception

Only when step 6 of 3.2 is reached: the current label wraps with
`line-clamp: 2`, row `align-items: flex-start` for the current item,
separators and trigger stay centred on the first line's 44px box.
Beyond two lines it ellipsises. This is the reconciliation of the
spacing single-line rule with the typography two-line allowance: the
trail is single-line at every width where the floors fit, and the
current page name — the one label the user most needs to recognise —
is the only thing allowed to grow the row.

### 3.5 Focus preservation during collapse

Render-once/patch-in-place is a Phase 1 requirement for this
component. On any collapse or restore:

- If the focused crumb collapses, focus moves to the overflow
  trigger (never to `body`).
- If the trigger disappears while focused or while its panel is open,
  the panel closes and focus moves to the first restored crumb.
- If a panel link is focused and a resize restores that crumb to the
  row, focus moves to the restored row link (same destination, same
  item identity).
- Resize-driven changes are not announced in a live region; the
  trigger's accessible name always states the current hidden count
  when the user reaches it. Announcing layout churn would be noise.

## 4. Overflow panel behaviour

- Open: click, Enter, or Space on the trigger toggles. `aria-expanded`
  mirrors state; `aria-controls` points at the panel list id.
- Close: trigger toggle, Escape (focus returns to trigger), pointer
  down outside the component, focus leaving the component entirely,
  activating a panel link (navigation proceeds; the panel does not
  delay it), or the trail re-rendering with new items.
- No focus trap and no inert background: this is a disclosure, not a
  modal. Tab moves trigger, then panel links in path order, then the
  parent crumb, matching visual and reading order. Shift+Tab reverses.
- ArrowDown / ArrowUp inside the panel move between panel links
  (wrapping at the ends); Home / End jump to first / last panel link.
  Arrow keys are inert on row crumbs (they are ordinary links in a
  list, not a toolbar; no roving tabindex anywhere in this component).
- Type-ahead is not implemented; the panel holds at most the middle
  crumbs of one path, and inventing menu type-ahead would imply menu
  semantics this component deliberately does not claim.
- Hover does not open the panel. Opening on hover would fire during
  pointer travel across the trail and has no touch equivalent.
- Motion: enter `--bz-duration-2` (180ms) `--bz-ease-enter`,
  `opacity 0 to 1`, `translateY(4px) to 0` toward the anchor,
  `scale(0.98) to 1`, transform-origin at the trigger corner; exit
  `--bz-duration-1` (120ms) `--bz-ease-exit`, opacity only. This is
  the motion spec menu/popover pattern unchanged. Link and trigger
  paint changes use `--bz-duration-1` at most; the focus ring is never
  transitioned.

## 5. States

Every state below is reachable and specified; "not applicable" is not
an answer for any of them.

| State | Rendering | Semantics |
|---|---|---|
| Default | Ancestor links `--bz-primary-text` weight 400; current `--bz-text` weight 600; separators `--bz-text-muted` | `nav` + `ol`; current `aria-current="page"` |
| Hover (link) | `--bz-primary-soft` fill, 1px underline offset 3px | native link |
| Hover (trigger) | `--bz-primary-soft` fill, border unchanged | native button |
| Active / pressed | fill `--bz-surface-inset`, underline retained; no scale transform on text links (press scale is for button surfaces; a shrinking label harms legibility) | native `:active` |
| Focus-visible | double ring external construction: 2px inner `--bz-focus-ring-inner`, 3px outer `--bz-focus-ring`, 5px footprint, radius inherited from the crumb box; underline also shown on links | ring plus underline, never colour alone |
| Current | `--bz-text`, weight 600, no underline, no hover fill, not a link even if the item carries `href` (the href is data for the host, section 10) | `span` with `aria-current="page"`; exactly one per trail |
| Non-link ancestor | `--bz-text-muted`, weight 400, no hover, no pointer cursor | plain `span` in its `li`; still separated by chevrons |
| Disabled crumb | `--bz-text-muted` on `--bz-surface-muted` fill, no underline, `cursor: not-allowed`; reason available per section 8 | `span`, `aria-disabled="true"`, `tabindex="0"` so the reason is discoverable; activation is a no-op |
| Loading, no items | three skeleton bars 64 / 88 / 112px inline, 14px block, radius `--bz-radius-xs`, fill `--bz-surface-inset`, separated by chevron-sized 24px gaps; row keeps 44px min-block-size so loaded content does not shift the title below | `nav` present with `aria-busy="true"`; bars `aria-hidden="true"`; no fake labels, no shimmer text |
| Loading, items present | existing trail stays fully rendered and operable; no dimming, no spinner over links | `aria-busy="true"` on the `nav` until the host clears `loading` |
| Error, no valid items | single row, min-block-size 44px: `error-cross` icon 16px in `--bz-danger-text`, message text `--bz-text` `body-sm`, optional retry button (ghost variant, 44px) only when the host sets `retryable` | `nav` with the breadcrumb label; message in a `role="status"` region; no fabricated trail |
| Error, items present | trail renders normally; the error is the host's to surface elsewhere (a stale error attribute must not hide a valid path) | as default |
| Empty (absent, `[]`, or whitespace) | renders nothing: no `nav` landmark, no row, no reserved height, host collapses to zero block size | no landmark noise for assistive technology |
| Single item | that item as current (or as a plain link if the host explicitly marks it non-current); no separator, no trigger | `aria-current="page"` when current |
| Two items | first plus current; collapse algorithm still applies (parent step is skipped; first truncates before current) | as default |

Skeleton shimmer, if used, follows the motion spec skeleton pattern
(transform only, paused offscreen, removed under reduced motion);
the bars themselves are geometry, and a static bar is always an
acceptable rendering. The skeleton never implies a specific path:
bar widths are fixed geometry, not derived from expected labels.

Disabled crumbs require a reason (section 8). A disabled crumb
without `disabledReason` is invalid data and renders as a non-link
ancestor with a development console warning, because a greyed item
with no explanation is exactly the dead end the honesty law bans.

## 6. Responsive behaviour

- The component is width-driven by measurement (section 3), so the
  same behaviour serves a narrow phone, a narrow desktop window, a
  sidebar placement, and a dialog. There are no mobile/desktop
  variants to keep in sync and no viewport queries in the file.
- Expected shapes (illustrative, label-length dependent): at host
  widths around 1200px a five-level trail fits whole; around 768px
  middle crumbs truncate then collapse; around 360px the shape is
  first, trigger, parent, current; around 280px first, trigger,
  current, with the current wrapping to two lines before it
  truncates below recognisability.
- No horizontal page scroll is introduced at any host width from
  280px up, LTR or RTL, English or Bangla, at 200 percent text zoom.
  The panel is clamped inside the viewport inline edges (1.3) and
  scrolls internally in block direction only.
- The trail does not stick, does not gain a background band, and does
  not re-apply page gutter; the shell owns gutter and the 8px gap
  before the page title.

## 7. Colour, dark mode, forced colours, reduced motion

Token usage by name only; values come from `colour-light.md` /
`colour-dark-cvd.md` through the alias block. No raw hex, no
primitive (`--bz-p-*`) references, no fallback literals outside the
alias block.

| Element | Tokens |
|---|---|
| Ancestor link | `--bz-primary-text`; hover fill `--bz-primary-soft`; active fill `--bz-surface-inset` |
| Current | `--bz-text` |
| Non-link ancestor, separator | `--bz-text-muted` |
| Trigger | fill `--bz-surface`, border `--bz-border-strong`, label/icon `--bz-primary-text`; hover/expanded fill `--bz-primary-soft` |
| Panel | fill `--bz-surface-overlay`, border `--bz-border`, shadow `--bz-shadow-3` |
| Panel item | label `--bz-primary-text`; hover/focus fill `--bz-primary-soft` |
| Disabled | label `--bz-text-muted`, fill `--bz-surface-muted` |
| Skeleton | `--bz-surface-inset` |
| Error | icon `--bz-danger-text`, message `--bz-text` |
| Focus | `--bz-focus-ring` outer, `--bz-focus-ring-inner` inner |

Dark mode: same token names, dark values from the canonical dark
table; precedence theme attribute, then host tokens, then OS
`prefers-color-scheme`, per the dark spec. The panel is the overlay
tier with hairline border plus shadow in both themes (mandatory in
dark, where shadow alone is invisible). No component-level dark
hexes; standalone use without host tokens still resolves through the
alias block's dark override.

Forced colours (`@media (forced-colors: active)`), extending the
focus spec's breadcrumb row to the new trigger and panel:

- Links `LinkText`, underlined always (including at rest).
- Current crumb `CanvasText`, bold, `aria-current` unchanged; no
  Highlight fill (it is not a selected control).
- Chevrons and home/list icons `CanvasText` via `currentColor`.
- Trigger `ButtonFace` fill, `ButtonText` label, 1px `ButtonBorder`
  border; expanded state adds a 2px `Highlight` outline so open/closed
  survives without the soft fill.
- Panel `Canvas` fill, 2px solid `CanvasText` border (overlay rule);
  panel item hover/focus `Highlight` fill with `HighlightText` label.
- Disabled crumb `GrayText`; its reason text `CanvasText`.
- Skeleton bars `Canvas` with 1px dashed `GrayText` border, animation
  none. Error icon and message `CanvasText` with the error word
  carrying the meaning.
- Focus outline `Highlight` per focus spec 7.3. No
  `forced-color-adjust: none` anywhere in this component.

Reduced motion (`prefers-reduced-motion: reduce`, plus the library
System/Reduce toggle contract): every duration token collapses to
0ms; panel appears/disappears instantly at final geometry; hover and
active paint swaps are instant; skeleton shimmer is removed, bars
static. End-state parity: identical layout, `aria-expanded`, focus
position, and keyboard behaviour in both modes. Collapse on resize
is instant in both modes already.

## 8. Bangla and RTL behaviour

Bangla:

- Labels are host strings; the component ships English defaults only
  for its own chrome (nav label, overflow template, error message)
  and every one is overridable (section 9). Bangla faces are appended
  by the typography stack outside the host font variable; the
  component never sets a bare `font-family`.
- Line-height 1.65 at `body-sm`; the 44px min-block-size absorbs the
  taller line box. `letter-spacing: 0` always (tracking tokens are
  Latin-uppercase only; this component has no uppercase text).
- Truncation is CSS ellipsis, which does not split conjuncts or
  vowel signs. Floors in section 3 are pixel floors, so a Bangla
  label truncates at the same box size as an English one; the full
  label remains in the accessible name and the panel.
- The overflow count is a prose count: when the host locale is Bangla
  and numerals resolve to Bengali, the visible count and the count in
  the accessible name use Bengali digits; price/OTP/phone Latin-digit
  rules do not apply to a level count. Formatting goes through
  `Intl.NumberFormat` with the resolved locale and numbering system,
  never string concatenation of digit characters.
- Example trail that must fit the acceptance fixtures without
  clipping: হোম, ইলেকট্রনিক্স, অডিও, ওয়্যারলেস হেডফোন.

RTL:

- `dir` is inherited; the `ol` flex row follows direction, so the
  first crumb sits at inline-start (right in RTL) and the current
  crumb at inline-end. DOM order never changes; only layout mirrors.
- `chevron-right` and `list` flip via the registry `data-flip`
  mirror; `home` and `error-cross` keep. The chevron therefore
  points left in RTL, reading-forward. No mirrored path data is
  authored and no key is swapped.
- Panel aligns to the trigger's inline-start edge and clamps to the
  viewport with logical insets; panel text is `text-align: start`.
- Each label is bidi-isolated (`<bdi>` or `unicode-bidi: isolate`)
  with `dir="auto"` per label, so a Latin model number inside a
  Bangla trail, or a Bangla category inside an Arabic trail, cannot
  reorder neighbouring crumbs or the count.
- The count-plus-icon trigger order follows direction (icon at
  inline-start of the pill in both directions).

## 9. Accessibility contract

Structure:

- One `nav` landmark with an accessible name (default "Breadcrumb",
  host-overridable via `label`), containing one `ol`. If a page hosts
  two trails, the host must give distinct labels; the component
  cannot know.
- Each crumb is an `li`. Ancestors with `href` are real anchors;
  the current crumb is a `span` with `aria-current="page"`; exactly
  one `aria-current` exists in the component at any time.
- Separators and icons are `aria-hidden`; list position is conveyed
  by the `ol`, not by reading chevrons aloud.
- The overflow `li` contains the trigger button and, when open, the
  panel list. Collapsed crumbs exist once in the DOM, inside the
  panel, in path order; they are not duplicated in a hidden row.
  When the panel is closed its links are removed from tab order and
  from the accessibility tree (not merely visually hidden), and the
  trigger name states how many levels are hidden.
- Truncated labels keep their full text as the link's accessible
  name. No `aria-label` overrides a crumb label; the visible text is
  the name, so voice-control users can speak what they see.

Keyboard:

| Key | On row link / trigger | In open panel |
|---|---|---|
| Tab / Shift+Tab | move through visible crumbs and trigger in DOM order | move through panel links, then onward to parent crumb |
| Enter | activate link; toggle trigger | activate link |
| Space | toggle trigger (links keep native scroll behaviour) | native link behaviour |
| Escape | close panel if open, focus to trigger | close panel, focus to trigger |
| ArrowDown / ArrowUp | no-op (ordinary links) | previous / next panel link, wrapping |
| Home / End | no-op | first / last panel link |

- Every interactive element is a Tab stop; there is no roving
  tabindex and no `tabindex` above 0. The disabled crumb's
  `tabindex="0"` exists solely so its reason is reachable; its
  accessible name is the label plus the reason template, for example
  "Seller centre, unavailable: seller account required" — wording
  host-supplied, structure fixed.
- Focus ring: external double ring (section 5) on links, trigger,
  panel items, retry button, and the disabled crumb. The row carries
  at least 4px clearance around crumb boxes in block direction
  inside the 44px row so the 5px footprint is not clipped by the
  shell; if a host clips it anyway, that is a host defect the
  acceptance checks name, not a reason to shrink the ring.
- Touch targets are the full 44px crumb boxes, not the text glyphs;
  adjacent targets are separated by the 24px separator zone, so hit
  areas never overlap.

## 10. Structured-data honesty

- The component renders no `BreadcrumbList` JSON-LD, microdata, or
  RDFa. Shadow-DOM markup is not a reliable structured-data surface,
  and the component cannot know canonical absolute URLs.
- If the host publishes structured data, it is generated host-side
  from the same source array passed to `items`, and it must match
  the visible trail exactly: same labels, same order, same count,
  including crumbs currently collapsed into the overflow panel
  (collapsed is a layout state, not absence). Adding keyword crumbs
  that are not in the UI, or omitting middle levels to look shorter,
  is a honesty-law violation the showcase must not demonstrate.
- Positions are 1-based in path order. An `item` URL is included
  only where the host knows the real canonical absolute URL; the
  current page may carry its canonical URL or omit `item`, but the
  component's `href` on the current item is never promoted into a
  claim by the component itself.
- No copy anywhere promises rich results, ranking, or search-engine
  treatment. The trail is navigation first; any search presentation
  is the search engine's decision.

## 11. API

Grammar per Phase 1: closed attribute types, one parser per type,
camelCase property for every attribute, pre-upgrade property capture,
no data defaults, invalid structured data renders the error state
rather than a partial or invented trail, identity echoed in events,
state attributes named `disabled` / `loading` / `error`.

### 11.1 Attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `items` | `items` | JSON array (schema below) | none | the path; absent/empty renders empty state |
| `label` | `label` | string | "Breadcrumb" | nav accessible name; presentational default, overridable |
| `loading` | `loading` | boolean presence-only | false | section 5 loading states |
| `error` | `error` | string | none | host error message; renders error state only when no valid items |
| `retryable` | `retryable` | boolean presence-only | false | show retry button in error state |
| `overflow-expanded` | `overflowExpanded` | boolean presence-only | false | controlled panel state (11.3) |
| `locale` | `locale` | string (BCP 47) | resolved: attribute, ancestor `lang`, document `lang`, English | count formatting and template selection |
| `numerals` | `numerals` | enum `latn` / `beng` | from locale per typography ratification | count digit system |

There is no component-level `disabled` attribute: disabling a whole
trail is removing it or marking crumbs disabled with reasons. There
are no slots; a slotted crumb could not participate in measurement,
collapse, or the one-`aria-current` invariant. There is no `icon`
attribute on the host; icons are per item.

### 11.2 Item schema

```json
[
  { "id": "home", "label": "Home", "href": "/", "icon": "home" },
  { "id": "electronics", "label": "Electronics", "href": "/electronics" },
  { "id": "audio", "label": "Audio", "href": "/electronics/audio" },
  { "id": "headphones", "label": "Wireless Headphones", "href": "/p/123", "current": true }
]
```

| Field | Type | Required | Rule |
|---|---|---|---|
| `id` | string | no | stable unlocalised identity, echoed in events; duplicates make the array invalid |
| `label` | string | yes | non-empty after trim; rendered as text, always escaped |
| `href` | string | no | allowlisted URL (below); absent renders a non-link ancestor, or the current span on the last item |
| `icon` | string | no | manifest icon key; decorative beside the label |
| `current` | boolean | no | true only on the last item, at most once; if absent everywhere, the last item is current |
| `disabled` | boolean | no | requires `disabledReason`; never on the current item |
| `disabledReason` | string | with `disabled` | host wording, shown in the accessible name and in the panel |

Validation and failure behaviour:

- Not an array, an item without a usable label, duplicate `id`s,
  `current` on a non-last item, more than one `current`, or
  `disabled` on the current item: the whole trail is invalid and
  renders the error state (host `error` message if supplied, else
  the default template). A partially rendered path would assert a
  hierarchy the host did not state.
- `href` allowlist: relative URLs, `https:`, and `http:` only.
  Anything else (`javascript:`, `data:`, protocol-relative to an
  unlisted host is host policy, mail/telephone schemes) is dropped:
  the crumb renders as non-link text, the rest of the trail stands,
  and a development console warning names the item id. A dangerous
  href is a security defect, not a data-shape defect, so it does not
  take down the whole trail.
- Unknown fields are ignored. Labels are data, never markup: a label
  containing angle brackets renders as literal text.
- Setting `items` to a new array patches in place: surviving item
  ids keep their DOM nodes and focus; the panel closes; collapse is
  recomputed. Setting it to `[]` or `null` renders the empty state.

### 11.3 Controlled overflow state

The panel is uncontrolled by default: the component toggles it and
reflects `overflow-expanded`. A host that sets the attribute or
property takes control: user toggles then emit the change event as a
request and the panel follows the host's value on the next render.
Either way `aria-expanded` always matches the rendered panel, and a
host forcing `overflow-expanded` when nothing is collapsed renders
no trigger and no panel (there is nothing to expand; the attribute
is inert, not an error).

### 11.4 Strings

Whole templates with named placeholders; no fragment concatenation.
Supplied via a `strings` property catalog, falling back to label
attributes, then built-in English defaults.

| Key | Default | Placeholders |
|---|---|---|
| `navLabel` | "Breadcrumb" | none |
| `overflowLabel` | "Show {count} hidden breadcrumb levels" | `{count}` formatted per locale/numerals |
| `overflowLabelOne` | "Show 1 hidden breadcrumb level" | plural selection via `Intl.PluralRules` |
| `errorLabel` | "Breadcrumb unavailable" | none |
| `retryLabel` | "Try again" | none |
| `disabledLabel` | "{label}, unavailable: {reason}" | `{label}`, `{reason}` |

### 11.5 Events

Grammar `bz-entity-verb`, literal names, `bubbles` and `composed`,
identity first and unlocalised, no-op suppression.

| Event | Cancelable | Detail | Fires |
|---|---|---|---|
| `bz-breadcrumb-select` | no | `{ id, label, href, index }` | a crumb link is activated, row or panel; native navigation is not prevented (SPA hosts intercept at the router, not by vetoing this event) |
| `bz-breadcrumb-overflow-change` | no | `{ expanded, hiddenCount, hiddenIds }` | panel opens or closes by user action; not fired for resize-driven collapse changes or host-forced state |
| `bz-breadcrumb-retry` | no | `{}` | retry button activated in the error state; the host owns refetching and clearing `error` |

No event fires for truncation, collapse, hover, or focus. The
disabled crumb fires nothing; its reason is the feedback.

## 12. Migration from the current file

The applier replaces, in `components/breadcrumb-trail.js`:

- The fabricated `DEFAULTS` trail: deleted. Absent items render
  empty (section 5).
- The text-glyph separator: replaced by the `chevron-right` key at
  16px in `--bz-text-muted`, no opacity.
- Wrap layout (`flex-wrap: wrap`, 480px viewport query): replaced by
  single-line measurement collapse; no viewport query remains.
- Sub-44px targets (3px block padding, 13.5px font): replaced by the
  44px row, `body-sm` role, current weight 600 (the current 650 maps
  to 600 per typography).
- Single 2px primary focus outline: replaced by the double ring.
- Full `innerHTML` re-render on every change: replaced by
  render-once patch-in-place with focus preservation (3.5).
- Missing states: loading, error, empty, disabled-with-reason, and
  the overflow disclosure are new; `items` JSON of `{label, href}`
  remains valid input, so existing hosts keep working, with the last
  item still current by default.

## 13. Acceptance checks for appliers

Each check is measurable in the showcase or CI browser matrix; a
check that cannot be run is reported as unverified, not assumed.

Layout and collapse:

1. Fixtures of 0, 1, 2, 5, and 9 items at host widths 280, 320, 360,
   480, 768, and 1200px: no horizontal page scroll, row block size
   44px except the two-line current exception, every target at least
   44x44px, separator boxes exactly 16px with 4px margins.
2. Nine-item trail at 360px: first, trigger with exact hidden count,
   parent, and current visible; panel lists the hidden crumbs in
   path order with full labels; count in the trigger equals panel
   item count.
3. Long-label fixture: no ancestor box exceeds 220px, current never
   exceeds 280px, truncated labels carry `title` equal to the full
   label, untruncated labels carry no `title`.
4. Resize sweep 1200px down to 280px and back in 8px steps: collapse
   order follows 3.2, no oscillation at any fixed width (trigger
   count stable across 10 animation frames), focus survives per 3.5
   in both directions.
5. 200 percent text zoom at 320px: first, trigger, and two-line
   current visible; nothing clipped; panel still inside the viewport.

States and honesty:

6. No `items`, `items="[]"`, and invalid JSON each render zero-height
   empty or the error row respectively; no Home/Category/Product
   text appears in any default rendering.
7. `loading` without items shows three skeleton bars and
   `aria-busy="true"`; with items, links remain operable.
8. `error` with `retryable` shows icon, message, and retry button;
   activating retry fires exactly one `bz-breadcrumb-retry`.
9. A `javascript:` href renders as non-link text; the rest of the
   trail renders; no anchor in the shadow tree carries the scheme.
10. Disabled crumb without a reason renders as a non-link ancestor;
    with a reason it is focusable, named with the reason, and
    activation fires no event and navigates nowhere.

Keyboard and assistive technology:

11. Tab order at collapsed width: first, trigger, panel links (when
    open), parent, then page content; current crumb is never a Tab
    stop; exactly one `aria-current="page"` in the tree.
12. Escape closes the panel and returns focus to the trigger;
    outside pointer down closes without moving focus; ArrowDown/Up
    wrap inside the panel; Home/End reach panel ends.
13. Screen-reader pass (one desktop, one mobile): landmark named,
    list count announced, trigger announces exact hidden count,
    collapsed crumbs absent from the tree while closed and present
    in path order while open, separators not announced.

Colour, motion, direction:

14. Light and dark: ancestor links resolve to `--bz-primary-text`,
    current to `--bz-text`, panel to `--bz-surface-overlay` with
    border and `--bz-shadow-3`; no raw hex in the component outside
    the alias block; no primitive token references.
15. Forced colours: links underlined `LinkText`, current bold
    `CanvasText`, panel bordered 2px `CanvasText`, expanded trigger
    outlined `Highlight`, focus outline visible on every stop.
16. Reduced motion: panel opens/closes with zero-duration tokens at
    final geometry; keyboard behaviour identical to full motion.
17. RTL fixture (`dir="rtl"`): first crumb at the right, chevrons
    point left, trigger icon at pill inline-start, panel clamped
    inside the viewport, DOM order unchanged.
18. Bangla fixture (section 8 trail, `lang="bn"`): no clipped
    conjuncts at 44px row height, letter-spacing 0, overflow count
    in Bengali digits when numerals resolve to `beng`, full labels in
    accessible names while truncated.

API and events:

19. Setting `items` by attribute and by property renders identically;
    pre-upgrade property assignment is honoured; replacing items
    preserves focus on a surviving id and closes the panel.
20. Activating a panel link fires one `bz-breadcrumb-select` with
    that item's id and index and navigates natively; toggling the
    trigger fires `bz-breadcrumb-overflow-change` with the exact
    hidden ids; resize collapse fires no event.
21. Controlled mode: host-set `overflow-expanded` drives the panel;
    user toggle emits the request event without desynchronising
    `aria-expanded` from the rendered panel.
22. Structured data: the component's shadow tree contains no
    JSON-LD, microdata, or RDFa attributes in any state.

## 14. Conflicts and gaps flagged

1. **Single line vs two-line current.** `spacing-layout.md` 10.3
   says crumbs are one-line ellipsis; `typography.md` 9.2 allows the
   current crumb two lines. Reconciled in 3.4 as a narrow-width
   exception. Audit seats should ratify or strike the exception.
2. **`more-horizontal` body undelivered.** The provisional manifest
   (seat 23) lists `more-horizontal` under seat 15, but
   `icons-status.md` delivers 25 keys without it. This spec therefore
   uses the delivered `list` key for the trigger. If seat 85/97
   delivers `more-horizontal`, swapping the trigger glyph is a
   one-key change; the count text stays either way.
3. **Focus inner token name.** `colour-light.md` names it
   `--bz-focus-inner`; `focus-forced-colors.md` names it
   `--bz-focus-ring-inner`. This spec follows the focus spec (it owns
   the geometry). Seat 85 token reconciliation must pick one name;
   appliers alias whichever survives.
4. **Link colour at rest.** Colour-light section 1.7 says links are
   primary-text with persistent underline; section 4 and
   focus-forced-colors 6.7 carve out nav links (underline on hover
   and focus). Breadcrumb ancestors are treated as nav links here.
   If the audit reads 1.7 as absolute, ancestors gain a resting
   underline and nothing else changes.
5. **Panel surface tier.** `colour-light.md` puts popovers on
   `--bz-surface-raised`; `radius-shadow-elevation.md` puts
   dropdown/menu panels on `--bz-surface-overlay`. This spec follows
   the elevation spec for a menu panel. Seat 85/97 to ratify one tier
   for all floating panels.
6. **No overlay-stack token names yet.** Section 1.3 references the
   popover z-band by role because no delivered foundation spec names
   the z tokens. Appliers take the names from the token seat when
   they land; inventing a local z-index literal is a validator
   failure.
