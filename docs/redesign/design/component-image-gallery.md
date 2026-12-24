# BazaarUI — Image gallery (`bz-image-gallery`)

Phase 2 design specification, seat 40 of 100. Design only; no product
code is changed by this document. Component: `bz-image-gallery`
(existing, reworked). Its inspection partner `bz-media-viewer` is a
separate component owned by a sibling seat; this file fixes only the
contract between them.

Grounding: `docs/redesign/research-integration.md` (gallery zoom and
media inspection, custom SVG product imagery, variant image switching,
API and event grammar, performance, Bangla i18n, RTL, keyboard,
screen-reader sections), `docs/redesign/design-integration.md` batches
1-3 (canonical colour tokens, coordinator rulings R1-R5, close-key
ruling), and the sibling specs `product-art.md` (`prod-` views,
precedence, disclosure), `icons-filled-media.md` (media keys),
`spacing-layout.md` (gallery geometry, section 5.6), plus
`focus-forced-colors.md` section 6.6, `motion.md` section 6.8,
`radius-shadow-elevation.md` section 8, `badges-chips.md` media-chip
geometry, and `typography.md` caption rules. Colour is referenced by
semantic token name only; canonical values live in `colour-light.md`
and `colour-dark-cvd.md` and nowhere else. Icons are referenced by
registry key only, never raw SVG and never emoji. Zero emoji anywhere
in this spec, including demo data, labels and state markers.

## 0. Decisions this slice ratifies

1. **The gallery browses; it does not inspect.** `bz-image-gallery`
   owns the inline stage, swipe, thumbnail rail, source separation,
   honest captions and disclosure. Pinch/pan zoom, keyboard zoom,
   fullscreen, full video playback controls and spin inspection belong
   to `bz-media-viewer`. The gallery never grows a lightbox of its own.
2. **No dead tap.** Activating the stage emits an open intent. When no
   viewer is wired, a bounded inline fallback (section 9.4) still lets
   the shopper look closer. A tap that does nothing is a defect.
3. **Honesty law is structural.** Source, relation, editing and
   AI involvement are structured fields that render as visible words.
   AI-generated and AI-enhanced disclosure cannot be suppressed by any
   attribute, slot, string override, theme or host CSS (section 6).
   There are no data defaults: absent media renders the no-photo
   state, never invented placeholder photos.
4. **Buyer and seller media never blend silently.** Items are grouped,
   labelled, counted per scope, and filterable with exact counts.
   Buyer media is never the default hero while seller media exists.
5. **Video costs no bytes before play.** Poster only, `preload="none"`,
   and the video URL is not assigned to any element until the shopper
   explicitly presses play (section 8). No autoplay, no muted loop,
   no hover preview.
6. **A broken photo falls through, and says so.** Photo error resolves
   to illustration art if a key exists, else `prod-no-photo`; the item
   stays in sequence and in the count, with a visible caption naming
   what happened (section 10). The count never lies.
7. **Contain, never crop.** Stage and thumbnails are 1:1 with
   `object-fit: contain` on the inset media well. `cover` is banned on
   product media; letterboxing is honest, cropping is a claim about
   edges the shopper cannot see.
8. **Controlled state.** The host owns media data, selection, source
   filter, variant association and reporting outcomes. The component
   renders what it is given, emits intents, and never fetches, ranks,
   reorders, hides or invents.

## 1. Component boundary and composition

| Piece | Owner | Notes |
|---|---|---|
| Media data, ordering, source/relation/edit facts | Host | Structured fields, section 3; component renders, never derives |
| Stage, swipe, arrows, counter, caption, disclosure | `bz-image-gallery` | This spec |
| Thumbnail rail, grouping, source filter | `bz-image-gallery` | Sections 5 and 7 |
| Zoom, pan, fullscreen, spin inspection, viewer video | `bz-media-viewer` | Sibling spec; contract in section 9 |
| Bounded inline zoom fallback | `bz-image-gallery` | Only when no viewer is wired, section 9.4 |
| Illustration scenes and views | `bz-product-art` | `product-art.md`; gallery embeds, never copies scene markup |
| Report handling, moderation, hiding media | Host | Gallery emits `bz-media-report`; it never hides an item itself |
| Variant selection, price, stock | Host / variant picker | Gallery only captions a photo-shows mismatch, section 6.5 |
| Wishlist, share, buy actions | Host composition | Never inside the gallery; stage corners are disclosure space |

Composition on a product detail surface, in DOM order:

```text
bz-image-gallery        stage, caption block, source filter, thumb rail
  (host title, price, variant picker, buy actions follow)
bz-media-viewer         sibling, opened by host on bz-media-open
```

Rules:

- One gallery per product surface. A second gallery for buyer photos
  beside the first is banned: separation happens inside the component
  (section 7) so counters and disclosure stay scoped and comparable.
- The gallery contains no price, rating, badge-soup or promotional
  overlay. The only overlays on the stage are navigation, the scoped
  counter, the zoom affordance, and disclosure chips. Sale or campaign
  chips belong to the host layout outside the stage frame.
- Render once, patch in place. Selection, filter and load-state
  changes update nodes; the stage element, thumb buttons and live
  region are never wholesale replaced, so focus, scroll position in
  the rail and announcements survive (Phase 1 render discipline).

## 2. Anatomy and exact measurements

All spacing from the `--bz-space-*` scale; all sizes at default font
settings. The host column geometry is fixed by `spacing-layout.md`
section 5.6 (stack below shell 768; gallery column capped at 480px at
shell 1024 and up). The component queries its own named container
`bz-gallery`; it contains no viewport width query.

### 2.1 Stage

| Property | Value |
|---|---|
| Aspect ratio | 1 / 1, reserved before any byte loads |
| Max block size | `min(560px, 70dvh)`; when the cap binds, media letterboxes, never crops |
| Radius | `--bz-radius-lg` (16px), wrapper owns the clip |
| Border | `--bz-border-width-hairline` (1px) `--bz-border` |
| Media well | `--bz-surface-inset` behind contain-fitted media |
| Elevation | Level 0 in flow; level 1 (`--bz-shadow-1`) only as a standalone hero, host-chosen |
| Media fit | `object-fit: contain`, centred both axes |

- The stage is a `role="group"` labelled per section 12.1. It is not
  itself a tab stop; its controls are (section 12.2). Clicking or
  tapping media that is not a control activates the open intent
  (section 9), except on video poster, where the play button is the
  only activator and the rest of the poster is inert, so a stray tap
  never starts a download.
- Hover magnification lens is banned. Hover on a fine pointer may
  scale stage media to at most 1.04 (`radius-shadow-elevation.md`
  section 8.4) only when the item is a photo and motion is full; the
  scale carries no information and never reveals detail the fit view
  hides. Under reduced motion, no hover scale.

### 2.2 Stage controls

| Control | Geometry | Placement | Icon key |
|---|---|---|---|
| Previous | 44x44px, 48x48px at container 1024 and up; `--bz-radius-round` | Inline-start edge, `--bz-space-4` (8px) inset, vertically centred | `chevron-left` |
| Next | Same | Inline-end edge, same inset | `chevron-right` |
| Zoom / open | 44px min block size pill, icon plus visible word | Block-end inline-end corner, `--bz-space-4` inset | `zoom-in` |
| Counter | 28px visual pill, non-interactive | Block-end inline-start corner, `--bz-space-4` inset | none, text only |
| Play (video) | 56x56px round, centred | Stage centre | `play-fill` |
| Spin hint (spin) | 44px pill, icon plus visible words | Block-end inline-end corner, replaces zoom pill | `rotate` |

- Every stage control sits on a solid backing: `--bz-surface` fill,
  1px `--bz-border`, `--bz-shadow-2`. Icon contrast never depends on
  photo content. Text on controls is `--bz-text`.
- The zoom pill always carries its word ("Zoom" by default template);
  icon-only zoom is banned because the affordance must survive at
  320px beside a busy photo. The pill is present whenever the active
  item can be inspected (photo, illustration, spin). It is absent for
  no-photo and error tiles: there is nothing to zoom, and a disabled
  zoom pill would imply there is.
- Previous/next render only when the current scope holds more than one
  item. At the ends they render disabled with reason (section 11),
  never wrap around, and never disappear, so the control layout does
  not jump between first and middle items. With exactly one item in
  scope, both arrows and the counter are omitted entirely.
- The counter is scoped text, for example "3 of 8" in All scope,
  "2 of 5 seller photos" phrasing carried by the caption block when a
  filter is active (section 7.3). The pill itself shows numerals only
  (`3 / 8`), tabular, `label-sm` role, `--bz-text` on `--bz-surface`.
  It is `aria-hidden`; the accessible position lives in announcements
  and thumb names, not in a pill screen readers would re-read.

### 2.3 Disclosure chips on stage

- Chip geometry per `badges-chips.md`: 28px visual height pill,
  `--bz-radius-pill`, inline padding `--bz-space-5` (12px), icon 14px
  where an icon is used, `label-sm` text, never truncated.
- Disclosure chips stack from the block-start inline-start corner,
  inset `--bz-space-4` (8px), vertical gap `--bz-space-3` (6px),
  maximum three chips; further disclosure facts move to the caption
  block, which always carries the full sentence (section 6.4). Chip
  order is fixed: AI/editing first, source second, relation third.
  Nothing may overlay, cover or outrank this stack; host content has
  no slot inside the stage.
- Chips are non-interactive text. They are not buttons, not tooltips,
  not hover-revealed. A disclosure that needs interaction to be read
  is not a disclosure.

### 2.4 Caption block

Directly below the stage, gap `--bz-space-4` (8px), full gallery
inline size. Reserved minimum block size: two `caption` lines at
Bangla line-height (2 x 18.6px, reserved as 40px) so item changes do
not shift the buy box. Content, in order, each on its own line when
present:

1. Caption line: host caption, `caption` role (12px Latin; Bangla set
   at `small`, 13px, per typography disclosure rule), `--bz-text`,
   maximum two lines, grapheme-safe clamp with the full text in the
   accessible name.
2. Disclosure sentence: the full structured disclosure in words
   (section 6.4), same role, `--bz-text`. Never `--bz-text-muted`:
   disclosure is primary information.
3. Quality line: host facts only (section 6.6), `caption` role,
   `--bz-text-muted`.
4. Action row: report button and, when applicable, retry button,
   each 44px min block size ghost buttons with icon plus word
   (`flag`, `refresh`), gap `--bz-space-4`. The row renders only when
   at least one action applies; report applies to every real media
   item, never to no-photo or illustration views.

When no caption, disclosure or quality fact exists for an item, the
caption block still reserves its 40px minimum; an empty-looking gap
is preferable to layout shift between items.

### 2.5 Source filter row

Rendered only when both seller-side and buyer media exist
(section 7.2). Three chips in one row above the thumbnail rail, gap
below stage `--bz-space-5` (12px): All, Seller, Buyer, each with its
exact count in the label, for example "Seller (5)". Chip geometry:
44px min block size hit area with 32px visual pill
(`--bz-chip-h-m`), inline padding `--bz-space-5`, `label` role text,
selected state is `--bz-primary` fill plus `check` icon plus weight
600 plus `aria-pressed`, never colour alone. The row wraps to two
lines at narrow widths rather than truncating a count.

### 2.6 Thumbnail rail

| Property | Value |
|---|---|
| Thumb size | 64x64px; 72x72px at container 1024 and up |
| Gap | `--bz-space-4` (8px) |
| Rail placement | Below caption block and filter row, at every size |
| Rail padding | Block `--bz-space-3` (6px) for focus-ring clearance; inline `--bz-space-2` (4px) |
| Scroll | Inline scroll, scroll-snap proximity, `scroll-padding-inline: var(--bz-space-4)` |
| Thumb radius | `--bz-radius-sm` (8px) |
| Thumb border | 1px `--bz-border`; current thumb 2px `--bz-primary` (border plus inset shadow) |
| Thumb media | 1:1 contain on `--bz-surface-inset`, full opacity always |

- Thumbnails are buttons, not a listbox (Phase 1 directive). One
  roving tab stop for the rail; arrow keys move within it
  (section 12.2). Unselected thumbs are never dimmed: opacity dimming
  hides exactly the disclosure markers section 6 requires on thumbs.
- Selected cue is triple: 2px `--bz-primary` border, a 4px
  `--bz-primary` bar along the block-end edge inside the thumb, and
  `aria-current="true"`. Greyscale and forced-colors keep at least
  two of the three (section 13.2).
- No plus-N truncation tile. Every item in scope has a thumb; the rail
  scrolls. A plus-N tile would hide buyer media and AI markers behind
  an aggregate the shopper cannot audit.
- Group divider: in All scope, a labelled divider separates
  seller-side thumbs from buyer thumbs (section 7.1): 1px
  `--bz-border-strong` rule across the rail block size with a vertical
  `label-sm` group word ("Buyer photos") rotated only in Latin;
  Bangla and RTL render the word horizontally above the first buyer
  thumb instead, because rotated Bangla conjuncts are illegible.
  Divider inline size 28px including gaps; it is not focusable and
  carries no count the filter row does not already state.
- Thumb markers, bottom inline-start corner inset 4px, 20px visual
  height, `label-sm` text at 12px floor, `--bz-surface` backing,
  1px `--bz-border`: "AI" for AI-generated or AI-enhanced, "Edited"
  for other editing, `play-fill` glyph 14px for video, `rotate`
  glyph 14px for spin, `image` glyph for illustration views. Markers
  never stack more than two; AI outranks kind, kind outranks edited.
  Duration text for video sits at the bottom inline-end corner in
  the same marker style when the host supplies duration.

### 2.7 Tokens and icons used (names and keys only)

Colour: `--bz-surface`, `--bz-surface-inset`, `--bz-surface-muted`,
`--bz-surface-overlay`, `--bz-text`, `--bz-text-muted`,
`--bz-text-disabled`, `--bz-border`, `--bz-border-strong`,
`--bz-primary`, `--bz-on-primary`, `--bz-primary-soft`,
`--bz-primary-text`, `--bz-warning`, `--bz-warning-text`,
`--bz-warning-tint`, `--bz-danger-text`, `--bz-danger-tint`,
`--bz-success-text`, `--bz-focus-ring`, `--bz-focus-inner`,
`--bz-scrim`. Category tints `--bz-cat-1` to `--bz-cat-6` reach the
gallery only inside `bz-product-art`; the gallery itself paints no
category tint. Marigold `--bz-accent` is never used here: it is
reserved for star and histogram fill.

Non-colour: `--bz-space-2` to `--bz-space-6`, `--bz-control-h-min`,
`--bz-radius-sm`, `--bz-radius-lg`, `--bz-radius-pill`,
`--bz-radius-round`, `--bz-border-width-hairline`,
`--bz-border-width-emphasis`, `--bz-shadow-1`, `--bz-shadow-2`,
`--bz-duration-1`, `--bz-duration-2`, `--bz-duration-3`,
`--bz-ease-enter`, `--bz-ease-exit`, `--bz-ease-standard`,
`--bz-font`, `--bz-type-scale`, `--bz-dir-sign`.

Icons: `chevron-left`, `chevron-right`, `zoom-in`, `zoom-out`,
`expand`, `play`, `play-fill`, `pause`, `rotate`, `image`, `video`,
`flag`, `refresh`, `check`, `info-circle`, `warning-triangle`,
`error-cross`, `spinner-arc`, `close`. Product art keys: the closed
`prod-` vocabulary of `product-art.md`, including `prod-generic`,
`prod-no-photo` and the four `prod-view-*` compositions. No other
icon or art key may appear; unknown keys fall back per section 3.4.

## 3. Media model

The `images` attribute and its placeholder defaults are deleted.
Media is one structured list. This is the breaking-release model from
Phase 1; there are no alias shims inside the component.

### 3.1 Item schema

```text
media: [
  {
    id: "m1",                    required, stable, unlocalised
    kind: "image",               image | video | spin | illustration
    src: "https://...",          stage source (image, video)
    srcset: "...",               optional responsive candidates
    thumb: "https://...",        optional thumb source
    zoomSrc: "https://...",      optional viewer-resolution source
    poster: "https://...",       required for video and spin
    art: "prod-phone",           illustration key, or fallback key
    view: "detail",              front | detail | packaging | scale
    alt: "...",                  host description, section 6.7
    caption: "...",              host caption line
    source: "seller",            seller | buyer | brand | stock |
                                 render | illustration | unknown
    relation: "exact",           exact | sample | representative
    edited: ["retouched"],       closed editing vocabulary, 3.3
    ai: "enhanced",              none | generated | enhanced
    variantId: "red-m",          optional variant association
    variantLabel: "Red, M",      words for the photo-shows caption
    width: 1600, height: 1600,   host facts, quality line
    durationSec: 42,             video only, host fact
    captions: [ { src, srclang, label, kind } ],   video tracks
    frames: [ "https://..." ],   spin only, ordered frame sources
    coverageDeg: 360,            spin only, host fact
    syntheticFrames: false,      spin only, disclosure fact
    verified: "delivered"        buyer only: delivered | none
  }
]
```

- `id` is identity. Duplicate ids make the whole list invalid
  (section 11, invalid state): selection by id would be ambiguous,
  and guessing is worse than refusing.
- Ordering is host order within each source group (section 7.1). The
  component never reorders, promotes or interleaves. Illustration
  views supplied as items sort after photos only because the host
  lists them there; the showcase recipe does, and
  `product-art.md` section 8.2 requires it of hosts.
- URLs pass the Phase 1 allowlist (`https:`, same-origin relative).
  A disallowed scheme makes that item an error tile (section 10),
  never a silently dropped item.

### 3.2 Kinds

- `image`: a photograph or raster. Stage source `src`, optional
  `srcset`, `thumb`, `zoomSrc`.
- `video`: requires `poster` and `src`. Missing poster is invalid
  data for that item: it renders as an error tile with the caption
  naming the missing poster, because a video without a poster would
  force either a blank stage or pre-play bytes, both banned.
- `spin`: requires `poster`, `frames` (at least 8) and
  `coverageDeg`. Fewer frames or missing coverage renders an error
  tile; a turntable that cannot state its coverage cannot be
  labelled honestly.
- `illustration`: requires `art` (a category `prod-` key) and
  optional `view`. Renders `bz-product-art` with disclosure
  `visible`, always. An illustration item with a `src` is invalid
  data and renders as an error tile: one item, one truth about what
  it is.

### 3.3 Closed vocabularies

- `source`: `seller`, `buyer`, `brand`, `stock`, `render`,
  `illustration`, `unknown`. Absent or unrecognised values normalise
  to `unknown`, which renders no source chip and no source claim.
  Legacy string items normalise to `unknown` (section 15).
- `relation`: `exact` (this unit or this exact variant), `sample`
  (a sample of the same product), `representative` (similar item,
  colour or finish may differ). Absent means unstated: no relation
  chip, and the caption sentence omits relation rather than implying
  exactness.
- `edited`: array drawn from `cropped`, `colour-adjusted`,
  `background-removed`, `background-replaced`, `retouched`,
  `composited`. Unknown entries are ignored for rendering but counted
  as editing present: an unrecognised edit flag still forces the
  Edited disclosure, because the host asserted editing happened.
- `ai`: `none`, `generated`, `enhanced`. Absent means unstated, not
  none: no AI chip renders, but the component also never renders a
  "real photo" or "not AI" claim. Absence of evidence is not
  marketed as evidence of absence.
- `verified` (buyer items): `delivered` only when the host can stand
  behind a delivered order behind the photo. Anything else renders
  no verification words.

### 3.4 Invalid items stay visible

An item that fails schema or URL validation renders in sequence as an
error tile: `prod-no-photo` art, `error-cross` marker on its thumb,
caption naming the failure in host words or the catalog template,
counted in every counter and filter count. Dropping it would make
"3 of 8" a lie about what the host supplied. The single exception is
duplicate ids, which invalidates the whole list because identity
itself is broken (section 11).

## 4. Browsing behaviour

### 4.1 Selection

- Selection is by item `id` through the `value` attribute/property
  (Phase 1 grammar: selection always `value`). When `value` names an
  item, the host controls selection; user browsing emits
  `bz-media-change` and the stage moves only when the host echoes the
  new value, except that the component applies an optimistic move and
  reverts if the host re-asserts the old value in the same task, so
  swipe never feels stuck behind a slow host. When `value` is absent,
  selection is internal, initialised per section 7.4.
- A `value` naming no item renders the invalid state for selection:
  stage shows `prod-no-photo`, caption states the selected photo is
  unavailable, thumbs remain operable so the shopper can recover.
  It never silently selects the first item.
- Changing selection patches the stage media node, counter, caption
  block, disclosure stack and thumb states in place. Focus never
  moves as a side effect of a selection change the user did not make
  with the keyboard inside the rail.

### 4.2 Swipe

- Horizontal swipe on the stage moves between items in the current
  scope. Axis-locked: movement is claimed as swipe only after 10px
  horizontal travel with horizontal dominance (at least 1.5x vertical
  travel); before lock, vertical page scroll wins. `touch-action:
  pan-y` on the stage so the browser owns vertical scrolling.
- The track follows the finger 1:1, zero lag smoothing
  (`motion.md` section 6.8). Release past 25 percent of stage inline
  size, or a flick faster than 0.5px per ms ending past 10 percent,
  commits to the adjacent item; otherwise it returns. Settle is
  `--bz-duration-3` (240ms) `--bz-ease-enter`, transform only. No
  inertia carry-over, no overshoot, no wrap-around.
- Ends are hard stops: at the first or last item in scope, drag
  resistance is a stop, not an elastic stretch, and release returns
  to the same item with no announcement (nothing changed). Rubber-
  banding past the end is banned by the motion spec and is not
  reintroduced here.
- Swipe is disabled while inline fallback zoom is active (drag pans
  instead, section 9.4), while a video is playing inline (native
  controls own the surface), and on error tiles with a retry button
  under the finger. Swipe direction follows reading direction:
  in RTL, swipe toward inline-end advances (section 14.2).
- Pinch on the stage does not zoom inline. A two-finger gesture is
  treated as an open intent for the viewer, or, without a viewer,
  enters bounded inline zoom at the pinch midpoint. The page itself
  must never be pinch-zoomed by a gesture that started on the stage
  controls.

### 4.3 Arrows, thumbs, keyboard

- Previous/next buttons move one item in scope, disabled at the ends
  with reason words available to assistive tech and as visible
  caption-adjacent text on focus or hover (section 11). They are in
  the tab order. Removing them from tab order to save stops is
  rejected: they are the discoverable browsing control for keyboard
  users who do not know the rail roves.
- Thumb activation selects that item. The rail is one roving tab
  stop landing on the current thumb; Left/Right (direction-aware)
  move focus and selection together, Home/End jump to scope ends,
  and focus scrolls the thumb into view with
  `scroll-padding-inline` clearance so the focus ring is never
  clipped by the rail edge.
- When focus is on a stage control or a thumb, Left/Right arrows also
  browse, except when focus is in the source filter row or on the
  report/retry buttons, where arrows keep their native meaning.
  Arrow browsing never wraps.
- Keyboard hints are discoverable: the stage group label names the
  arrow keys (section 12.1), and the zoom pill word states the
  inspection action. No keyboard-only behaviour exists without a
  visible or labelled equivalent.

### 4.4 Preloading discipline

- The active item loads eagerly. The immediate neighbours in scope
  may preload their stage source after the active item has loaded,
  one at a time, inline-next first. Thumbs load lazily as the rail
  scrolls, with `loading="lazy"` and async decoding.
- Under `Save-Data` or an effective connection type of `slow-2g` or
  `2g` (host-signalled via `data-saver` attribute, section 16, or the
  platform signal where available), neighbour preload is off and
  thumbs still load: saving bytes must never remove information
  access, only anticipation.
- `srcset` candidates and `sizes` are host-supplied or derived
  mechanically from the stage box; the component never upscales a
  source beyond its intrinsic size to fill the stage. A small photo
  renders small, centred on the well, and the quality line states
  its real dimensions. Blurry upscale is a false claim about detail.

## 5. Thumbnails in detail

- Thumb source precedence: `thumb`, else `poster` (video, spin),
  else `src`, else art. A thumb that fails to load falls through to
  the item art key or `prod-no-photo` with the `error-cross` marker,
  independently of stage state (section 10.3).
- Thumb accessible name is a whole template: "Show photo 3 of 8,
  seller photo, AI-enhanced" — position in scope, kind word, source
  word and disclosure words, in that order, omitting unstated facts.
  Illustration thumbs name the view: "Show illustration 6 of 8,
  packaging view". Error thumbs name the failure. Names never use
  the file name, URL or host id.
- The current thumb scrolls into view on selection change only when
  the change came from swipe, arrows or keyboard; host-driven value
  changes scroll the rail only if the rail is already visible in the
  viewport, so a background update never yanks page scroll.
- At container widths where all thumbs fit, the rail does not scroll
  and shows no edge fade. When it scrolls, a 24px edge fade in
  `--bz-surface` at the scrollable end signals more content; the fade
  never covers a thumb marker or the focus ring, and disappears at
  the scroll end. Fades are decoration and are removed in
  forced-colors.

## 6. Disclosure: source, relation, editing, AI

This section is the honesty core of the component. Every rule here
is a validator or acceptance check in section 17, not a suggestion.

### 6.1 What renders, per fact

| Fact | Stage chip | Caption sentence | Thumb marker |
|---|---|---|---|
| `ai: generated` | "AI-generated image", `info-circle` | "This image was generated with AI. It is not a photograph of the product." | "AI" |
| `ai: enhanced` | "AI-enhanced photo", `info-circle` | "This photo was enhanced with AI. Details may differ from the product." | "AI" |
| `edited` non-empty | "Edited photo" | Names each edit in words, e.g. "Edited: background replaced, colour adjusted." | "Edited" |
| `source: buyer` | "Buyer photo" | "Photo from a buyer." plus verification words when `verified: delivered`: "From a delivered order." | none; grouping carries it |
| `source: brand` | "Brand image" | "Image supplied by the brand." | none |
| `source: stock` | "Stock photo" | "Stock photo. The item you receive may differ." | none |
| `source: render` | "Product render" | "Computer render, not a photograph." | none |
| `source: illustration` or kind `illustration` | "Illustration" (scale view: "Illustration — not to scale") | "Illustration of {label}." per `product-art.md` section 10.2 | `image` glyph |
| `relation: sample` | "Sample shown" | "A sample of this product is shown." | none |
| `relation: representative` | "Representative image" | "Representative image. Colour or finish may differ." | none |
| `source: seller`, `relation: exact`, no edits, `ai: none` | no chip | no sentence | none |

- Chip colours: AI and editing chips use `--bz-warning-tint` fill,
  `--bz-warning-text` text, 1px `--bz-warning` border, so they read
  as caution without borrowing danger. Source and relation chips use
  `--bz-primary-soft` fill and `--bz-primary-text` text. Colour is
  redundant encoding only; the words carry the meaning in greyscale,
  CVD and forced-colors.
- A seller photo of the exact item with no edits earns no chip.
  Disclosure marks deviation from the plain expectation; decorating
  the normal case would train shoppers to ignore chips.

### 6.2 Non-suppression law

- There is no attribute, property, slot, CSS part, custom property or
  string key that hides, shrinks, recolours into invisibility, or
  moves AI or editing disclosure off the stage and caption. The
  component exposes no `::part` for chips or caption. Host CSS
  targeting shadow internals is unsupported and a validator failure
  in showcase code.
- String overrides localise words; they cannot empty them. An empty,
  whitespace-only or missing disclosure template falls back to the
  built-in catalog string. A template that drops the AI fact (for
  example rendering "Enhanced photo" for `ai: generated`) fails
  showcase validation; the catalog keys are separate per fact so a
  host cannot merge them into softer words.
- Disclosure survives every state: loading (chips render from data
  before bytes arrive), error fallthrough (section 10), filter
  changes, dark mode, forced-colors, 200 percent text zoom, RTL and
  reduced motion. If the stage is too narrow for chip text at large
  text scale, chips wrap to full stage width and the caption sentence
  remains; text never truncates.
- The viewer inherits the same disclosure for the item it shows; the
  open intent carries the item id and the host must pass the same
  media list to the viewer. A viewer that drops disclosure is a
  host defect the Patterns recipe calls out by name.

### 6.3 Edited versus AI

Editing and AI are separate facts and render separately when both
are present: an AI-enhanced, background-replaced photo shows the AI
chip and the Edited chip and both sentences. Collapsing them into
one "modified" chip is banned; the shopper is owed the distinction
between a retouched photograph and a synthesised one.

### 6.4 Caption sentence construction

The disclosure sentence is assembled from whole catalog templates,
one per fact, joined with spaces, in chip order (AI, editing,
source, relation, variant mismatch). Templates take named
placeholders only (`{label}`, `{edits}`, `{variant}`). The sentence
is real text in the DOM, never `aria-hidden`, and is part of the
stage group's description so assistive tech receives it without
hunting (section 12.1).

### 6.5 Variant mismatch: the photo-shows caption

When the host sets `selected-variant-id` and the active item carries
a different `variantId`, the caption block adds: "Photo shows
{variantLabel}. You selected {selectedVariantLabel}." and the stage
gains a relation-style chip "Different variant shown" if no relation
chip already occupies that slot. CSS recolouring a photo to match a
variant is banned outright (Phase 1). When the item has no
`variantId`, no claim is made either way. Preload of the matching
variant image on variant hover or focus is host behaviour; the
gallery accepts the resulting `value` change without resetting
filter or rail scroll.

### 6.6 Quality line: host facts only

One line, assembled only from supplied facts, each omitted when
absent: dimensions ("1600 x 1600"), video duration ("0:42"), spin
frame count and coverage ("24 frames, full 360 degree turn" only at
360 coverage; otherwise "16 frames, 270 degree partial turn"),
caption track availability ("Captions: Bangla, English"). The
component never measures the loaded image to invent a quality claim,
never states a file size it did not receive, and never uses the
words HD, high quality or similar as decoration.

### 6.7 Alt text honesty

- `alt` is the host description of what the image shows. The
  component renders it verbatim on the stage image. It never derives
  alt from file names, URLs, product titles or captions.
- Absent `alt` on a photo renders the accessible name "Photo {n} of
  {total}. Description not provided." and fails showcase validation
  as a host data bug. Empty-string `alt` is honoured only with
  `decorative: true` on the item, which the host asserts when the
  adjacent title already names the product; decorative stage media
  is then hidden from assistive tech and the group label carries
  position and disclosure.
- Illustration alt follows `product-art.md` section 10.2 exactly:
  informative in the gallery, "Illustration of {label}" plus view
  words, the word Illustration mandatory in the name.
- Buyer photo alt is the buyer's or host's words; the component does
  not append source words into alt, because source is already in the
  group description and thumb name. Duplication is noise; omission
  would be dishonesty; the split above avoids both.

## 7. Buyer and seller separation

### 7.1 Grouping

- Seller-side group: `seller`, `brand`, `stock`, `render`,
  `illustration` kinds and sources, plus `unknown`. Buyer group:
  `source: buyer` only. Unknown never joins the buyer group: an
  unattributed photo must not borrow buyer trust.
- In All scope the rail shows seller-side thumbs in host order, then
  the labelled divider, then buyer thumbs in host order. The stage
  sequence follows the same order, so swipe crosses the divider
  exactly where the rail shows it, and crossing announces the group
  change (section 12.3).
- Items are never interleaved to pad a thin seller gallery with buyer
  photos, and buyer photos are never promoted into the seller group
  by quality, recency or host flag. There is no `featured` field.

### 7.2 Source filter

- The filter row (section 2.5) renders only when both groups are
  non-empty. With one group only, no filter renders and no empty
  group is implied: a product with no buyer photos shows no Buyer
  chip with a zero, because a zero chip invites the reading that
  buyers were asked and none came.
- Filter values: `all`, `seller`, `buyer`, through
  `source-filter` attribute/property, controlled like `value`.
  Counts in chip labels are exact counts of items in each group,
  including error tiles. Counts are derived from the supplied list,
  never from loaded images.
- Selecting a filter scopes stage, arrows, counter, swipe and rail
  to that group. If the active item is outside the new scope,
  selection moves to the first item of the scope and
  `bz-media-change` fires with origin `filter`, after
  `bz-media-filter-change`. The empty-buyer state therefore cannot
  occur through the filter; it occurs only when the host forces
  `source-filter="buyer"` with no buyer media, which renders the
  empty-scope state (section 11) with words and a way back, never
  seller photos substituted under a Buyer label.

### 7.3 Scoped counters

Counter and announcements always name their scope when a filter is
active: pill "2 / 5", caption-adjacent scope words "Seller photo 2
of 5" in the group description, thumb names scoped likewise. In All
scope the scope word is omitted. A counter that silently changes
denominator between scopes is a defect.

### 7.4 Default hero

Initial selection, when `value` is absent, is the first seller-side
item. Buyer media is never the default hero while seller-side media
exists, even if the host lists a buyer photo first: host order is
respected within groups, group order is not negotiable. When only
buyer media exists, the first buyer item is the hero and its Buyer
chip and caption render from first paint; the exception is visible,
not silent. A host deep link may set `value` to a buyer item; that
is the shopper's or sharer's explicit choice and is honoured with
disclosure intact.

## 8. Video and spin in the gallery

### 8.1 Video: no bytes before play

- At rest the stage shows the poster image (contain fit), the centred
  56px play button (`play-fill`, `--bz-primary` fill,
  `--bz-on-primary` glyph, `--bz-shadow-2`), a duration marker when
  supplied, and full disclosure chips. The video element does not
  exist in the DOM, or exists with no `src` and `preload="none"`;
  the URL lives only in component state. No network request for
  video bytes, metadata or range probes may fire before activation.
  Poster bytes are image bytes and are allowed; they are the price
  of an honest preview.
- Play button accessible name: "Play video, {duration}, {source
  words}" with duration omitted when unstated. The poster image alt
  follows section 6.7; a poster is a frame of the video or a host
  still, and if it is not from the video the caption must say so via
  host caption words. A poster that misrepresents the video content
  is a host honesty defect the showcase recipe names.
- Activation behaviour depends on `viewer` mode (section 9.2): with
  an external viewer, play emits `bz-media-open` with intent `play`
  and the viewer owns playback; inline, the component assigns `src`,
  swaps poster for a native-controls video element in the same 1:1
  box, and calls play. Native controls are mandatory inline:
  custom transport chrome in the browsing surface is banned.
  Caption tracks from `captions` attach as `track` elements;
  absence of tracks is stated in the quality line only when the host
  asserts `captions: []` explicitly, rendering "No captions
  provided." Unstated captions render no claim.
- While inline video plays, swipe and arrows are disabled with
  reason, the zoom pill is replaced by an `expand` pill that emits
  the open intent, and selection cannot change until pause or end.
  Leaving the item pauses and unloads the video (`src` removed), so
  returning to it costs a fresh explicit play. Autoplay on revisit,
  muted-loop preview and hover play are banned in every mode.
- Video load failure after play renders the error tile treatment
  (section 10) with retry; the poster returns. Failure is never a
  frozen black box.

### 8.2 Spin: labelled by coverage

- At rest: poster, `rotate` pill with words ("Drag to turn" when
  interactive inline, "Open turntable" when the viewer owns it),
  frame and coverage facts in the quality line. The label "360" or
  the degree symbol claim appears only when `coverageDeg` is 360.
  Partial coverage is labelled partial with its degrees. Synthetic
  or interpolated frames (`syntheticFrames: true`) add the caption
  sentence "Some frames are computer-generated." and the Edited
  marker on the thumb; synthetic frames are an editing fact.
- Inline drag rotates through frames at one frame per 8px of
  horizontal travel, direction-aware, clamped at the coverage ends
  for partial spins and wrapping only at full 360 coverage. Frame
  images load on first drag or keyboard turn, never before; until
  then only the poster has cost bytes. Keyboard: when the spin pill
  is focused, Left/Right turn one frame and announce frame position
  at most every fifth frame. No auto-rotation, ever, in any mode,
  including reduced motion and showcase demos.
- Spin inspection (pinch, fullscreen) is viewer territory; the
  gallery pill emits the open intent when `viewer` is external.

## 9. Inspection contract and inline fallback

### 9.1 Open intent

Stage activation (tap or click on media, Enter or Space on the zoom
pill, pinch) emits `bz-media-open` with detail
`{ value, index, scope, intent }` where intent is `inspect`,
`play` or `spin`. The event is not cancelable (Phase 1 reserves
cancelable for toggle, vote, dismiss, drawer-close and submit); the
host veto is the `viewer` mode declaration, made in advance, not a
race at tap time.

### 9.2 Viewer modes

`viewer` attribute, enum `inline` / `external`, mechanical default
`inline`. `external` is the host declaring "a `bz-media-viewer` is
wired to `bz-media-open` and will open with the same media list and
disclosure." In external mode the gallery performs no zoom itself.
In inline mode the gallery performs bounded fallback zoom
(section 9.4) and inline video/spin per section 8. The default is
inline so a gallery dropped on a page alone still works; a host
that sets `external` and wires nothing has built a dead tap and
fails acceptance check A9.

### 9.3 What the viewer must receive

The Patterns host recipe passes the identical media array, the
active `value`, the active scope and the strings catalog to the
viewer, and returns focus to the exact invoking node (zoom pill,
play button or thumb) on close. Selection changes inside the viewer
echo back through `value`, so closing the viewer lands on the item
the shopper last inspected. Disclosure, grouping and counters in
the viewer follow this spec's sections 6 and 7 unchanged.

### 9.4 Bounded inline zoom fallback

- Entered by stage activation in inline mode on photo or
  illustration items. Scale steps 1, 1.5, 2, 3, anchored at the
  activation point; double-tap or double-click toggles between fit
  and 2x at the tap point. Honest maximum: scale never upscales
  past 1:1 device pixels of the loaded source; at that ceiling the
  zoom-in control disables with reason "Full resolution reached."
  Upscale-into-blur zoom is rejected (Phase 1).
- While zoomed: drag pans, clamped so the media edge never passes
  the stage centre (the product cannot be lost); swipe-to-next is
  off; arrows and thumbs remain visible but changing item first
  exits zoom. `zoom-in` and `zoom-out` pill buttons (44px) and an
  `expand`-free exit: Esc, or the zoom pill now reading "Fit" with
  `zoom-out` icon, returns to fit and restores focus to the pill.
- Keyboard in fallback zoom: plus/minus step scale, arrow keys pan
  by 48px, 0 returns to fit, Esc exits. Mode changes announce
  (section 12.3). This is a fallback, not a viewer: no fullscreen,
  no pinch tracking beyond the entry gesture, no rotation.
- Illustration items zoom by scaling the SVG; detail layer forced
  visible in zoom, matching `prod-view-detail` behaviour. The
  Illustration chip remains pinned to the stage corner, unscaled.

## 10. Broken photo fallthrough

### 10.1 Stage fallthrough chain

Per `product-art.md` section 10.1, adapted to items: photo source,
then illustration art key if the item carries one, then
`prod-no-photo`. A stage image error, a disallowed URL scheme, or a
decode failure moves the item to its fallthrough rendering in the
same 1:1 box, with no layout shift and no broken-image glyph or
alt-text box ever painted.

- The item stays in sequence, in counters, in filter counts and in
  the rail. Its caption gains the sentence "This photo failed to
  load." plus, when art is shown, "Illustration shown instead." The
  Illustration chip renders whenever art stands in, even if the
  item's source is seller: what is on screen is an illustration and
  is labelled as one.
- Disclosure facts of the original item (AI, edited, source) remain
  rendered. A failed AI-generated image still discloses that it was
  AI-generated; failure does not launder provenance.
- A retry button (`refresh` icon plus "Retry photo" words, 44px)
  appears in the caption action row. Retry re-requests the original
  source once per activation; success restores the photo and removes
  the failure sentence; repeated failure keeps the fallthrough and
  announces the failure again. Retry never loops automatically.
- `bz-media-error` fires once per item per failure with
  `{ value, reason }`, reason one of `load-failed`,
  `invalid-url`, `missing-poster`, `invalid-item`. Hosts log or
  repair; the component does not hide the item while waiting.

### 10.2 What fallthrough is not

Fallthrough art never implies the specific product beyond its
category scene, and `prod-no-photo` never implies a product at all.
The gallery never substitutes another item's photo, a stock photo,
or a neighbouring variant's photo for a failed one. Substitution
would be a silent claim; fallthrough with words is an honest one.

### 10.3 Thumb fallthrough

Thumb failure is independent: a thumb may fall through while the
stage photo is fine (different source), and vice versa. The thumb
shows art or no-photo plus the `error-cross` marker, and its
accessible name gains "thumbnail failed to load". Selecting the item
still works and the stage loads its own source on its own merits.

## 11. States

Every state renders in the same stage box and caption reserve;
states differ in words and controls, never in geometry that shifts
the buy box.

| State | Stage | Controls | Caption |
|---|---|---|---|
| Ready | Active item media | Per sections 2.2, 7, 8 | Per sections 2.4, 6 |
| Loading (host `loading`) | Skeleton: `--bz-surface-inset` block, arch-free, shimmer only after 300ms, paused offscreen | Arrows, filter and thumbs disabled with reason; counter shows host-known scope counts only if media already supplied, else omitted | "Loading photos." |
| Item pending | Previous item stays until new source decodes, then swaps; spinner-arc 24px centred only after 300ms pending | Browsing stays operable; rapid browsing cancels stale loads | Previous caption until swap, then new |
| Empty media (absent or empty array) | `prod-no-photo`, decorative | No arrows, no counter, no zoom, no filter, no rail | "No photo available." plus host words if supplied |
| Empty scope (forced filter, no items) | `prod-no-photo` | Filter row stays, so the shopper can return; no arrows or counter | "No buyer photos yet." (scope word varies) |
| Invalid list (duplicate ids, unparseable JSON) | `prod-no-photo` | No browsing controls | "Photos unavailable." Error code in `error` attribute |
| Invalid selection (`value` unknown) | `prod-no-photo` | Rail and filter operable for recovery | "The selected photo is unavailable." |
| Error tile (single item) | Fallthrough art or no-photo | Browsing operable; retry in caption row | Failure sentence, section 10 |
| Single item | Item media | No arrows, no counter, no rail; zoom pill if inspectable; filter omitted | Full caption and disclosure |
| Disabled (host `disabled`) | Active item media, no dimming of disclosure | All controls disabled with `disabled-reason` words rendered in caption block | Reason sentence first |
| End of scope | Item media | End arrow disabled with reason "First photo" / "Last photo" in its accessible name | Unchanged |

- Skeleton honesty: shimmer appears after 300ms, long-wait words
  after 8s are host responsibility via `loading` plus host copy;
  the component never shows a progress percentage it cannot know.
- Disabled never greys disclosure text below `--bz-text`; a disabled
  gallery still owes the shopper its provenance words at full
  contrast. Controls take `--bz-text-disabled` and lose shadow.
- `error` attribute carries a structured code (`invalid-media`,
  `duplicate-id`, `invalid-value`); rendered words come from the
  strings catalog. Codes are locale-independent.

## 12. Accessibility contract

### 12.1 Roles and names

- Host element: `role="region"` with accessible name from `label`
  attribute or catalog default "Product photos". The label names the
  product when the host supplies it, for example "Photos of {name}".
- Stage group: `role="group"`, name template "Photo {n} of {total}
  in {scope}. {kind and source words}. Use arrow keys to browse."
  with scope words omitted in All scope and kind words varying
  (photo, video, turntable, illustration). Description: disclosure
  sentence plus caption, via `aria-describedby` to the caption
  block lines.
- Thumbs: buttons with `aria-current="true"` on the active thumb
  only; no `aria-selected`, no listbox or option roles anywhere.
- Filter chips: buttons with `aria-pressed`. Arrows, zoom, play,
  report and retry: buttons with whole-template names including
  reason words when disabled.
- Counter pill, edge fades, divider rule and thumb markers are
  `aria-hidden`; their facts live in names and announcements.

### 12.2 Keyboard and focus

Tab order: source filter chips (one stop each, they are few and
labelled), previous, next, zoom or play or spin pill, report,
retry, thumbnail rail (one roving stop). Disabled controls leave
the tab order but keep reason words in the caption block or group
description, so the reason is reachable without focus.

- Focus ring: double ring per `focus-forced-colors.md` section 6.6.
  Stage controls use the external construction on their solid
  backing where the 5px footprint fits inside the stage, inset
  otherwise. Thumbs use the external ring with rail padding
  clearance. The zoom pill ring never relies on photo content.
- Focus is never moved by swipe, host value changes, filter echoes
  or load completion. The only focus moves are user keyboard
  browsing within the rail and viewer return (section 9.3).
- Arrow-key browsing (section 4.3), Home/End in the rail, Esc exits
  inline zoom, plus/minus/0 in inline zoom. Every keyboard action
  has a visible control equivalent; no hidden gestures.

### 12.3 Announcements

One polite live region inside the component, visually hidden,
outside the stage group. It announces, once per committed change:
selection ("Seller photo 2 of 5. AI-enhanced photo."), group
crossing, filter change with counts, zoom mode entry and exit with
scale, video play and pause, spin frame position throttled per
section 8.2, load failure and retry outcome. It never announces
hover, preload, thumb focus without selection, or host-driven
changes that did not alter the visible item. Announcements use the
same templates as visible words; a screen-reader-only softer
wording for AI disclosure is a defect.

### 12.4 Touch and pointer

All targets at least 44px; play is 56px; thumbs 64px. Swipe,
pinch-to-open and drag-to-turn have button equivalents. No
hover-only information: disclosure, duration, counts and reasons
are visible or in names without hover.

## 13. Dark, forced-colors, reduced motion

### 13.1 Dark mode

Token-driven only; the alias block carries light literals and the
dark media-query override per Phase 1 token architecture, with
`theme` attribute precedence system/light/dark as in sibling specs.
Media well, backing discs and chips take dark semantic tokens;
photos themselves are never filtered, dimmed or colour-shifted in
dark mode. A white-background product photo stays white; the well
and border frame it. Disclosure chip token pairs are the dark
warning and primary-soft pairs from the canonical tables.

### 13.2 Forced-colors

A forced-colors block ships in the component. Stage and thumb
borders become 1px `CanvasText`; current thumb border becomes 2px
`Highlight` with the position bar in `Highlight`; chips become
`Canvas` fill, `CanvasText` text, 1px `CanvasText` border, words
unchanged; control backings become `ButtonFace` with `ButtonText`
glyphs and 1px `ButtonBorder`; disabled controls take `GrayText`
text but disclosure text stays `CanvasText`. Edge fades and shadows
are removed. Product art follows `product-art.md`: exempt from
colour forcing only with its border and name present.
`forced-color-adjust: none` appears nowhere else in the component.

### 13.3 Reduced motion

Dual trigger: `prefers-reduced-motion` and `motion="reduce"`.
Durations collapse via tokens; swipe tracking still follows the
finger 1:1 (direct manipulation), but settle cuts instantly;
inline zoom steps cut; hover scale is removed; skeleton shimmer is
replaced by a static inset block with the loading words; spinner
uses the static reduced form of `spinner-arc`. End states,
announcements and disclosure are identical in both modes. No
auto-advance exists to disable.

## 14. Bangla, numerals and RTL

### 14.1 Bangla

- Every user-facing string is a whole catalog template with named
  placeholders; hosts supply Bangla templates through the `strings`
  property. The component never concatenates fragments, so Bangla
  word order is the translator's, not the code's.
- Caption and disclosure text: Bangla at `small` role (13px) with
  Bangla line-height; the caption reserve is sized for Bangla first
  (section 2.4). Chips grow in block size for Bangla line-height;
  chip text never truncates and never drops below the 12px floor.
- Numerals: counter and thumb position use tabular numerals in the
  `numerals` setting (`latn` default for counts in controls,
  `beng` when host locale selects it), applied consistently to
  counter, filter counts, duration and quality line. Mixed numeral
  systems inside one gallery are banned.
- Alt and caption host text renders in its own language; the
  component sets `lang` from item `lang` when supplied so screen
  readers switch voice. Bidi isolation wraps every count, duration
  and dimension run.

### 14.2 RTL

- Logical properties everywhere; no physical inset, margin or radius
  in component CSS. Previous sits at inline-start, next at
  inline-end; `chevron-left` and `chevron-right` flip per the icon
  registry so they point toward inline-start and inline-end.
- Swipe advance direction mirrors: swipe toward inline-end
  advances. Arrow keys follow visual direction: the key pointing
  toward inline-end advances. Rail scroll, divider position and
  group order follow inline direction; seller group still precedes
  buyer group in reading order.
- Never flipped: `play`, `play-fill`, `pause`, `rotate`, `zoom-in`,
  `zoom-out`, `image`, `video`, `spinner-arc`, product art scenes,
  the scale-view ruler, photos themselves. Disclosure chip stack
  anchors to block-start inline-start in both directions.
- Duration and counter runs stay LTR-isolated inside RTL text;
  the counter pill order is position then total in reading order
  of the surrounding language, numerals isolated as one run.

## 15. Migration from the legacy gallery

Breaking release; no shims. The migration table ships in the
release notes and the showcase:

| Legacy | Replacement |
|---|---|
| `images` JSON of URL strings | `media` items with `id`, `kind: "image"`, `src`, `source: "unknown"` |
| `images` objects `{src, alt}` | `media` items carrying `alt` verbatim |
| Three built-in placeholder images | Deleted. Absent media renders no-photo state |
| `label` default "Product images" | `label` template, catalog default "Product photos" |
| `index` property | `value` (item id); read-only derived `index` and `count` remain for host convenience |
| `bz-image-change` `{index}` | `bz-media-change` `{value, previousValue, index, scope, origin}` |
| Click-to-zoom 1.8x transform | Open intent plus bounded inline fallback, section 9 |
| `object-fit: cover`, 4:3 stage | Contain fit, 1:1 stage |
| Listbox thumbs, dimmed unselected | Button thumbs, full opacity, triple selected cue |
| Wrap-around arrows | Hard ends, disabled with reason |

Showcase demo media uses `prod-` illustration items with visible
disclosure on every item, or clearly fictional labelled demo photos
under the honest demo-data charter. Demo data never presents
illustration as photography, and demo buyer photos are labelled
fictional in the fixture caption.

## 16. API

Grammar per Phase 1: closed attribute types with one copied parser
per type, boolean presence-only, selection always `value`, identity
always entity id echoed in events, state attributes `disabled` /
`loading` / `error`, `kind` for kind enums, every attribute has a
camelCase property with pre-upgrade capture, controlled state,
named slots only, private internals. Invalid data renders
unavailable or error, never zero and never a default choice. Only
presentational and mechanical defaults exist; there are no data
defaults anywhere in this API. Events are `bz-entity-verb`, literal
names only, `bubbles` and `composed`, identity first and
unlocalised in every payload, change events carry `value` and
`previousValue`, no-op suppression everywhere, cancelable only
where Phase 1 permits (nowhere in this component). No event detail
contains localised strings, URLs or user data beyond item ids.

### 16.1 Attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `media` | `media` | JSON array / array of item objects | none | Media list, section 3. Absent or empty renders empty state |
| `value` | `value` | item id string | none | Controlled selection. Absent means internal selection per section 7.4 |
| `source-filter` | `sourceFilter` | enum `all` / `seller` / `buyer` | `all` | Scope. Mechanical default; counts still derive from data |
| `viewer` | `viewer` | enum `inline` / `external` | `inline` | Inspection wiring declaration, section 9.2 |
| `label` | `label` | string template | catalog | Region name, may carry `{name}` |
| `product-name` | `productName` | string | none | Fills `{name}` in label and illustration alt |
| `selected-variant-id` | `selectedVariantId` | string | none | Enables photo-shows caption, section 6.5 |
| `selected-variant-label` | `selectedVariantLabel` | string | none | Words for the selected variant |
| `art` | `art` | `prod-` key | none | Fallback art key for failed or absent media; unknown key renders `prod-generic` |
| `data-saver` | `dataSaver` | boolean presence | absent | Host asserts save-data; disables neighbour preload |
| `disabled` | `disabled` | boolean presence | absent | Whole-gallery disabled, section 11 |
| `disabled-reason` | `disabledReason` | string | none | Visible reason words; required with `disabled` |
| `loading` | `loading` | boolean presence | absent | Media list in flight; skeleton state |
| `error` | `error` | string code | none | Host-asserted error state code, section 11 |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Numerals in counter, counts, duration |
| `motion` | `motion` | enum `system` / `reduce` | `system` | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system` | Standalone theme precedence |
| `entity-id` | `entityId` | string | none | Product identity echoed first in every event detail |

Read-only derived properties: `index` (position of `value` in
current scope, or -1), `count` (items in current scope),
`counts` (`{all, seller, buyer}` exact group counts),
`activeItem` (the item object or `null`). Methods: `focus()`
delegates to the current thumb; `next()` and `previous()` browse
one item in scope and return whether selection changed;
`retry()` re-requests a failed active item. No method opens the
viewer; opening is the host's response to `bz-media-open`.

Slots: none. Host media, badges and actions have no slot inside the
gallery, because a slot inside the stage could cover disclosure.
A host that needs custom media composition uses the viewer or its
own surface, not this component.

### 16.2 Strings catalog

Whole templates, named placeholders, tiers per Phase 1: `strings`
property, then label attributes, then built-in English defaults.
Disclosure keys reject empty values (section 6.2). Keys:

- Region and stage: `label-region`, `label-stage` (`{n}`, `{total}`,
  `{scope}`), `label-stage-browse-hint`, `label-counter` (`{n}`,
  `{total}`), `label-scope-seller`, `label-scope-buyer`.
- Controls: `label-previous`, `label-next`, `label-first`,
  `label-last`, `label-zoom`, `label-fit`, `label-zoom-in`,
  `label-zoom-out`, `label-full-resolution`, `label-play`
  (`{duration}`), `label-expand`, `label-spin-drag`,
  `label-spin-open`, `label-report`, `label-retry`.
- Thumbs and filter: `label-thumb` (`{n}`, `{total}`, `{kind}`,
  `{source}`, `{disclosure}`), `label-filter-all` (`{n}`),
  `label-filter-seller` (`{n}`), `label-filter-buyer` (`{n}`),
  `label-group-buyer`, `label-current`.
- Disclosure chips: `chip-ai-generated`, `chip-ai-enhanced`,
  `chip-edited`, `chip-buyer`, `chip-brand`, `chip-stock`,
  `chip-render`, `chip-illustration`, `chip-illustration-scale`,
  `chip-sample`, `chip-representative`, `chip-variant-mismatch`,
  `marker-ai`, `marker-edited`.
- Disclosure sentences: `sentence-ai-generated`,
  `sentence-ai-enhanced`, `sentence-edited` (`{edits}`),
  `sentence-buyer`, `sentence-buyer-verified`, `sentence-brand`,
  `sentence-stock`, `sentence-render`, `sentence-illustration`
  (`{label}`), `sentence-sample`, `sentence-representative`,
  `sentence-photo-shows` (`{shown}`, `{selected}`),
  `sentence-synthetic-frames`, `sentence-no-captions`.
- Edit words: `edit-cropped`, `edit-colour-adjusted`,
  `edit-background-removed`, `edit-background-replaced`,
  `edit-retouched`, `edit-composited`, `edit-other`.
- States and quality: `label-loading`, `label-no-photo`,
  `label-empty-buyer`, `label-empty-seller`, `label-unavailable`,
  `label-selected-unavailable`, `sentence-load-failed`,
  `sentence-illustration-instead`, `label-description-missing`
  (`{n}`, `{total}`), `quality-dimensions` (`{w}`, `{h}`),
  `quality-frames-full` (`{frames}`), `quality-frames-partial`
  (`{frames}`, `{degrees}`), `quality-captions` (`{languages}`).
- Announcements: `announce-selection` (`{scope}`, `{n}`, `{total}`,
  `{disclosure}`), `announce-filter` (`{scope}`, `{n}`),
  `announce-zoom` (`{scale}`), `announce-fit`,
  `announce-video-play`, `announce-video-pause`,
  `announce-load-failed`, `announce-retry-ok`.

### 16.3 Events

| Event | Cancelable | Detail |
|---|---|---|
| `bz-media-change` | no | `{ entityId, value, previousValue, index, scope, origin }`, origin `swipe` / `arrow` / `thumb` / `keyboard` / `filter` / `api` |
| `bz-media-filter-change` | no | `{ entityId, value, previousValue, counts }` |
| `bz-media-open` | no | `{ entityId, value, index, scope, intent }`, intent `inspect` / `play` / `spin` |
| `bz-media-report` | no | `{ entityId, value, source, kind }` |
| `bz-media-error` | no | `{ entityId, value, reason }`, section 10.1 |
| `bz-media-play` | no | `{ entityId, value }`, inline playback actually started |
| `bz-media-pause` | no | `{ entityId, value, reason }`, reason `user` / `ended` / `left-item` / `error` |

- No-op suppression: re-selecting the current item, re-choosing the
  current filter, and host echoes of `value` fire nothing.
- Paired ordering: filter-change before the resulting media-change;
  media-error after the fallthrough has rendered; play after the
  first frame is presented, not on click; announcements after the
  state they describe.
- Report never hides, dims or reorders the item. The host may
  respond by replacing `media`; until it does, the item stands with
  disclosure intact. A "reported" acknowledgement is host copy
  outside the gallery.

## 17. Acceptance checks for appliers

Each check is measurable in CI or the browser exercise; "looks
right" is not a check. Fixtures cover every state in section 11,
both source groups, every disclosure fact, video, spin,
illustration views, broken sources and the legacy migration table.

- A1 Geometry: stage aspect ratio 1:1 within 1px at container widths
  320, 480, 768 and 1200; thumbs 64px below container 1024 and 72px
  at and above; every interactive target at least 44px in both axes;
  caption reserve at least 40px; selection change moves the buy-box
  sentinel by 0px.
- A2 No data defaults: absent `media`, empty array and unparseable
  JSON render the specified empty or invalid states with zero
  placeholder photos, zero arrows, zero counter; grep finds no
  default image URL, no data URI and no emoji in the component.
- A3 Disclosure presence: for each fact in the section 6.1 table, a
  fixture renders chip, sentence and thumb marker as specified;
  AI fixtures still disclose with empty string overrides, with
  `theme="dark"`, in forced-colors emulation, at 200 percent text
  zoom and in RTL; no attribute or slot in the API can remove them,
  verified against the API manifest.
- A4 Separation: mixed fixture renders seller group, divider, buyer
  group in that order in rail and swipe sequence; filter counts
  equal exact group counts including an error tile; initial hero is
  seller-side even when a buyer item is listed first; forced buyer
  scope with no buyer media renders empty-scope words and zero
  seller photos.
- A5 Video bytes: network log shows zero video requests before play
  activation, poster only; after activation exactly one video
  source loads; leaving the item unloads it; no autoplay attribute
  exists in any fixture.
- A6 Spin honesty: 270-degree fixture never renders a 360 claim;
  frame requests number zero before first drag or key turn;
  synthetic-frames fixture renders its sentence and Edited marker.
- A7 Broken fallthrough: stage 404 with art key renders art plus
  Illustration chip plus failure sentence, item still counted;
  without art key renders `prod-no-photo`; thumb 404 falls through
  independently; retry success restores the photo; no broken-image
  glyph appears in any screenshot.
- A8 Browsing: swipe commits past threshold and returns below it;
  ends hard-stop with disabled arrows and reason names; keyboard
  arrows, Home and End browse without wrap; rail is one tab stop;
  focus survives selection, filter and load changes; announcements
  fire once per committed change with scope and disclosure words.
- A9 Inspection contract: inline mode stage activation enters
  bounded zoom, ceiling disables zoom-in with reason, Esc exits and
  restores focus; external mode emits `bz-media-open` with correct
  intent and performs no zoom; showcase wires a viewer so no dead
  tap exists in the demo.
- A10 Product art: illustration items render through
  `bz-product-art` with view compositions front, detail, packaging
  and scale; scale view chip reads the not-to-scale words; detail
  layer hidden at thumb size, visible on stage; no scene markup is
  embedded in the gallery file.
- A11 Modes: dark, forced-colors and reduced-motion screenshots for
  ready, disclosure-heavy, error and empty states; disclosure words
  present and legible in all; reduced settle and zoom cut with
  identical end state and announcements.
- A12 Bangla and RTL: Bangla catalog fixture at 320px shows no
  truncated chip, count or caption; numerals consistent per
  `numerals` setting; RTL fixture mirrors arrows, swipe, rail and
  divider while play, rotate, zoom icons and art stay unflipped;
  keyboard advance follows visual direction.
- A13 API manifest: attributes, properties, events, string keys and
  error codes match section 16 exactly; invalid values render
  specified states; duplicate ids render invalid state; unknown
  source normalises to no chip; unknown edit flag still forces
  Edited disclosure.
- A14 Performance: neighbour preload at most one stage source, zero
  under `data-saver`; thumbs lazy; no layout shift from media load
  (stage box reserved); component file inside the library byte
  budget with art catalogue counted only in `bz-product-art`.

## 18. Conflicts flagged for integration and audit seats

Side taken is binding for appliers until integration rules
otherwise.

1. **Thumbnail rail placement.** Research integration says vertical
   rail at wide containers; `spacing-layout.md` section 5.6 says rail
   below stage at every size, thumbs 64px and 72px at container 1024
   and up. Side taken: spacing-layout. The PDP gallery column is
   capped at 480px, so a vertical rail would shrink the stage it
   serves; one placement also keeps swipe, divider and focus
   behaviour identical across sizes. Research thumb size 56-64px is
   superseded by the exact 64/72 geometry.
2. **Arrows in tab order.** `focus-forced-colors.md` section 6.6
   allows prev/next removed from tab order where Phase 1 says so.
   Side taken: arrows stay focusable (section 4.3). They are the
   discoverable keyboard browsing control; the rail roving stop is
   the optimisation, not the only path.
3. **Hover scale on stage media.** `radius-shadow-elevation.md`
   permits 1.04 hover scale; research rejects hover magnification.
   Side taken: both, split by meaning. Decorative 1.04 scale that
   reveals nothing is allowed on fine pointers; any hover behaviour
   that reveals detail, follows the cursor or substitutes for zoom
   is banned (section 2.1).
4. **Illustration disclosure ownership.** `product-art.md` allows
   `disclosure="host"` and narrow `none` cases. Side taken: inside
   the gallery, disclosure is always `visible` and rendered by the
   gallery/art pair; host and none modes are for card and cart
   surfaces only. The gallery is where shoppers judge the product;
   disclosure there is not delegable.
5. **Counter scope words.** A numerals-only pill is cleaner; scoped
   counters demand scope words. Side taken: pill stays numerals,
   scope words live in caption-adjacent description, thumb names
   and announcements (section 7.3). The denominator never changes
   silently because every non-pill surface names the scope.
6. **Video playback location.** Research assigns video to the
   viewer; a gallery alone must still work. Side taken: `viewer`
   mode declaration (section 9.2). External viewer owns playback
   when wired; inline native-controls playback is the fallback, and
   the no-bytes-before-play law holds in both.
7. **Focus token name.** Sibling specs drift between
   `--bz-focus-inner` and `--bz-focus-ring-inner`. Side taken:
   canonical colour tables win per design-integration; this spec
   writes `--bz-focus-inner` and seat 85 settles the alias.
8. **Chip height on stage.** Badges-chips media chips are 28px
   visual; interactive chips are 32px visual in a 44px hit area.
   Side taken: disclosure chips are non-interactive, so 28px visual
   with no hit area; filter chips are interactive and take the
   32-in-44 construction. The two chip families must not be merged.
9. **Spin drag in a browsing surface.** Inspection belongs to the
   viewer, but a spin item that cannot turn inline is a poster with
   a promise. Side taken: bounded inline turn (section 8.2) as
   browsing, pinch and fullscreen as inspection. Frame loading
   still waits for first interaction.

## 19. Out of scope and deferred

- `bz-media-viewer` internals: pinch/pan model, fullscreen, viewer
  toolbar, viewer video and spin inspection. Sibling seat; contract
  fixed in section 9.
- Upload, editing or moderation tooling for seller and buyer media.
- Image search, visual similarity and AI detection of undisclosed
  AI media. The component renders host-asserted facts; detecting
  unasserted ones is a platform problem, and the component never
  guesses provenance.
- 3D model viewing beyond spin frames.
- Host recipes beyond the contract points named here; the Patterns
  seat owns the full PDP composition.
