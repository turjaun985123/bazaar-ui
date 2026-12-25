# BazaarUI redesign — bz-media-viewer specification

Seat 41, Phase 2. Status: proposed design specification for Phase 3
appliers. This file specifies one new component, `bz-media-viewer`: the
modal inspection surface split out of `bz-image-gallery` by the Phase 1
gallery-zoom research (research-integration.md, batch 8). The gallery
owns browsing; this viewer owns inspection. No product code is defined
here beyond interface contracts, formulas, and measurable behaviour.

Binding inputs, in precedence order where they speak:

1. research-integration.md — gallery zoom and media inspection split,
   media model, honesty rules, modal discipline, API grammar, Bangla
   and RTL readiness, token architecture.
2. design-integration.md — canonical colour tokens, badge fill ruling,
   pop scale 1.2, icon rulings R1–R5, `close` canonical (no `x` key).
3. design/icons-filled-media.md (seat 22) — media/viewer icon keys:
   `play`, `play-fill`, `pause`, `rotate`, `zoom-in`, `zoom-out`,
   `expand`, `compress`, `image`, `video`. All keep (never flip) in
   RTL. `expand`/`compress` must be labelled; no `-fill` variant exists
   for any viewer toolbar key except `play`.
4. design/motion.md (seat 6) — duration tokens `--bz-duration-0` to
   `--bz-duration-4`, easing tokens, pattern 6.8 gallery settle and
   zoom step, section 8 direct-manipulation rules, reduced-motion
   canonical reset.
5. design/focus-forced-colors.md (seat 7) — double focus ring (2px
   inner plus 3px outer, 5px footprint), inset construction for
   clipped/media contexts, programmatic-focus ring mechanism,
   forced-colors closed system-colour vocabulary, overlay rule.

Token rule for this file: token names only, never values. Colour values
are canonical in colour-light.md and colour-dark-cvd.md. Icon rule:
icon keys only, never path data, never raw SVG strings from hosts.
Copy rule: every user-facing string is a catalog key (section 13);
English text below is the built-in default for that key, not a literal
to scatter through code.

## 0. The honesty law for this component

The viewer exists so a buyer can inspect what a seller claims to sell.
Every design decision below is subordinate to five rules. A viewer that
breaks any of them is worse than no viewer, because it manufactures
confidence.

H1. **Zoom never invents detail.** The maximum zoom is bounded by the
pixels actually delivered to the device. The viewer never upscales a
raster image past 1:1 device pixels (one source pixel per device
pixel), by any input path: buttons, double-tap, pinch, wheel, or
keyboard. Section 4 defines the arithmetic exactly. Upscale-into-blur
zoom, hover magnification lenses, and "enhance" sharpening filters are
banned.

H2. **The readout states the true scale.** The zoom percentage is the
percentage of full resolution actually on screen (100% means one
source pixel per device pixel), never a percentage of the fit size
dressed up as resolution. When the viewer cap (section 4.4) stops
short of full resolution, the disabled reason says so; it never claims
"full resolution" falsely. Vector illustration, which has no pixels,
is read out as a view multiplier, never as a percentage of a
resolution it does not have.

H3. **Disclosure travels with the image.** Source (seller, buyer,
brand, stock, render, illustration), relation (exact, sample,
representative), edited flags including AI-generated and AI-enhanced,
variant mismatch ("photo shows …"), and spin coverage are rendered
inside the viewer, persistently, for as long as the item is on stage.
Disclosure never auto-hides, never fades with chrome, and cannot be
suppressed by any attribute, property, slot, or theme. An illustration
is labelled as an illustration of the product, not a photograph, in
the viewer exactly as in the gallery.

H4. **No fabricated media, counts, or capability.** Absent or invalid
media renders nothing and the viewer refuses to open; it never invents
a placeholder item, a counter, a duration, a frame count, or a zoom
range. A failed item stays in sequence as an error tile so the counter
never lies. Fullscreen controls are hidden where unsupported, never
shown dead. Spin earns the "360" label only at full coverage.

H5. **No motion or gesture traps.** No autoplay video, no muted loop,
no auto-rotating spin, no auto-advance between items, no zoom on
scroll, no hover zoom. Every gesture has a button or keyboard
equivalent. The buyer is never stranded zoomed-in, panned-away, or
inside a modal they cannot leave: Escape, a visible close button, and
focus return to the exact invoking node are always available.

## 1. Component and responsibilities

### 1.1 Split of ownership (Phase 1 ruling, restated)

| Concern | `bz-image-gallery` | `bz-media-viewer` |
| --- | --- | --- |
| Inline stage, thumbnail rail, swipe browsing | Owns | Never renders |
| Source separation, grouped counters, filter | Owns | Receives one ordered item list |
| Tap on stage | Emits open intent | Opens on host wiring |
| Pinch/pan zoom, keyboard zoom | Bounded inline fallback only | Owns |
| Fullscreen, rotate | No | Owns |
| Video playback, spin inspection | Poster and badge only | Owns |
| Captions and disclosure, inline | Owns | Re-renders inside modal (H3) |

The gallery alone still works if the viewer is absent: tap emits the
open intent and falls back to bounded inline zoom, never a dead tap.
That fallback is specified by the gallery seat; this file only
requires that the intent payload (section 11.4) carries enough identity
for the host to wire the two components in either order.

### 1.2 What the viewer is

- One native `<dialog>` element in shadow DOM, opened with
  `showModal()`, participating in the shared overlay stack (section 7).
- A single-item stage with previous/next navigation over the item list
  it was given. It does not filter, group, reorder, or fetch.
- An inspection tool for three media kinds: `image`, `video`, `spin`.
  Illustration is an image whose `source` is `illustration` (or whose
  artwork is a `prod-` key); it is not a fourth kind.

### 1.3 What the viewer never does

- Never uploads, edits, enhances, recolours, or crops media. Rotate
  and zoom are view transforms only; the source bytes are untouched
  and no "edited" implication is created by viewing.
- Never hides media. A report action emits an event; the host decides.
- Never persists zoom, rotation, or item position across open/close.
  Each open starts at fit scale, rotation 0, on the requested item.
- Never writes to the URL, history, or storage. Deep-linking an open
  viewer is host composition.
- Never shows price, stock, rating, or buy actions. Inspection is not
  a sales surface; commerce chrome inside the modal would compete with
  disclosure for the same pixels.

## 2. Media model (input contract)

The viewer consumes the Phase 1 media model unchanged. It defines no
parallel shape. One item:

| Field | Type | Required | Viewer use |
| --- | --- | --- | --- |
| `id` | string, stable, unlocalised | Yes | Identity in `value` and every event |
| `kind` | enum `image` / `video` / `spin` | Yes | Stage renderer selection |
| `src` | URL (allowlisted schemes) | Image/video | Display source |
| `srcset` | string | No | Responsive candidates for image |
| `thumb` | URL | No | Gallery only; ignored here |
| `zoomSrc` | URL | No | Higher-resolution source for zoom (4.6) |
| `alt` | string | Image/spin | Accessible name of stage media |
| `caption` | string | No | Caption line (section 3.4) |
| `source` | enum `seller` / `buyer` / `brand` / `stock` / `render` / `illustration` / `unknown` | Yes after normalisation | Disclosure chip |
| `relation` | enum `exact` / `sample` / `representative` | No | Disclosure chip when not `exact` |
| `edited` | array of enum `cropped` / `colour-adjusted` / `background-removed` / `ai-enhanced` / `ai-generated` | No | Disclosure line; AI entries unsuppressible |
| `width`, `height` | positive integers (source pixels) | No | Pre-load geometry; never trusted for zoom cap (4.2) |
| `variantLabel` | string | No | "Photo shows {variantLabel}" when it differs from the selected variant |
| `poster` | URL | Video: yes | Video poster; no poster, no play affordance |
| `durationSeconds` | number | No | Stated only when host-supplied; never probed-and-claimed before metadata |
| `captions` | array of `{src, srclang, label}` | No | Native `<track kind="captions">` |
| `frames` | array of URLs | Spin: yes | Spin frame sequence |
| `coverageDegrees` | number 0–360 | Spin: yes | "360" label gate and coverage line |
| `syntheticFrames` | boolean | Spin | Disclosure when true |

Normalisation and invalid data (API grammar: invalid renders
unavailable, never a default):

- Legacy gallery items without `source` normalise to `unknown` and
  render no source chip. `unknown` is the only source that renders no
  chip, and it is never upgraded by guessing from the URL.
- An item missing `id` or `kind`, or with a `kind` outside the enum,
  is dropped from the sequence and counted nowhere. If every item is
  dropped, the viewer refuses to open (section 9.8).
- Duplicate `id` values: the first wins; later duplicates are dropped.
  The counter reflects the deduplicated sequence.
- A video without `poster` renders the error tile (9.7) with reason
  copy, not a black rectangle with a play glyph. Phase 1: video
  requires poster.
- A spin item with fewer than 2 frames or missing `coverageDegrees`
  renders the error tile. Frame count is stated from `frames.length`,
  never from a host claim field.
- URL scheme allowlist per the API grammar (`https:`, `http:`,
  `blob:`, `data:image/` for image sources only). A disallowed scheme
  makes that source fail as if the network failed: error tile, item
  retained in sequence.

## 3. Anatomy and layout

### 3.1 Regions, in DOM order

1. **Top bar** — counter (inline-start), disclosure source chip
   (beside counter, may wrap under it on narrow widths), close button
   (inline-end). Height 56px plus safe-area inset at the top.
2. **Stage** — the media viewport. Fills all space between top bar and
   caption bar. Contains exactly one of: image element, video element,
   spin frame element, error tile, loading placeholder.
3. **Previous / next buttons** — overlaid on the stage inline edges,
   vertically centred, only when the sequence has more than one item.
4. **Caption bar** — disclosure line(s), caption text, quality info
   line. Height auto, minimum 0 (collapses fully when empty; see
   3.4), maximum 40% of dialog height with internal scroll.
5. **Toolbar** — zoom-out button, zoom readout, zoom-in button,
   reset-view button, rotate button, fullscreen toggle. Height 64px
   plus safe-area inset at the bottom. One row; never wraps.
6. **Live region** — visually hidden `aria-live="polite"` status node
   for mode and scale announcements (section 8.4). One node, patched
   in place, never re-created.

DOM order is reading order and tab order: close, stage, previous,
next, caption-bar links if any (none by default), toolbar controls in
visual order. The counter and disclosure chip are not focusable.

### 3.2 Dialog geometry

- The dialog is full-viewport: `100dvw` by `100dvh`, margin 0,
  padding 0, border 0, radius 0. A media viewer is an inspection
  room, not a card; inset dialog margins would waste the pixels the
  buyer came to inspect and complicate the zoom arithmetic.
- Safe areas: top bar padding-top includes
  `env(safe-area-inset-top)`; toolbar padding-bottom includes
  `env(safe-area-inset-bottom)`; inline padding includes
  `env(safe-area-inset-left/right)` mapped through logical properties
  so RTL notches are honoured.
- `overscroll-behavior: contain` on the dialog; body scroll is locked
  by the overlay stack while open (section 7.3), not by this
  component reaching outside its shadow root.
- Stage minimum size: if the viewport is so short that top bar (56) +
  toolbar (64) + caption minimum (0) leaves under 160px of stage
  height (landscape phones), the caption bar collapses to one line
  with internal scroll and the top bar and toolbar keep their heights.
  Controls never shrink below 44px to buy stage space.

### 3.3 Exact measurements

| Element | Measurement |
| --- | --- |
| Top bar block size | 56px + safe-area top |
| Top bar inline padding | `--bz-space-4` (16px) each side, plus safe-area |
| Toolbar block size | 64px + safe-area bottom |
| Toolbar inline padding | `--bz-space-3` (12px) each side, plus safe-area |
| Toolbar gap between controls | `--bz-space-2` (8px) |
| Every button hit area | 44px by 44px minimum, all viewports |
| Toolbar/top-bar icon glyph | 20px (keys at 18px minimum per seat 22; 20 chosen) |
| Previous/next button | 48px by 48px, inset 12px from stage inline edge |
| Previous/next icon glyph | 24px |
| Zoom readout | min-inline-size 76px, centred text, tabular numerals |
| Counter text | type role label-large (section 6.3) |
| Disclosure chip | height 28px, inline padding 10px, radius `--bz-radius-pill` |
| Caption bar inline padding | `--bz-space-4` (16px) |
| Caption bar block padding | `--bz-space-3` (12px) when non-empty |
| Stage media at fit | contain, centred, never cropped (section 4.1) |
| Error tile | max-inline-size 320px, centred in stage |
| Loading placeholder | exact fit box of the incoming item when dimensions known; else 1:1 box at min(stage width, stage height) |

Desktop (container at least 1024px wide) differences, exhaustive:

- Previous/next inset grows to 24px; size stays 48px.
- Toolbar controls stay 44px; the toolbar row is centred with a
  maximum inline size of 560px so controls do not drift to opposite
  screen edges on ultrawide displays. Top bar counter and close stay
  at the inline edges.
- Caption bar text measure caps at `--bz-shell-reading` and centres;
  the bar background still spans full width.
- Hover states apply (section 9.2). Nothing else changes: same DOM,
  same order, same zoom arithmetic. There is no separate desktop
  viewer.

Mobile (below 768px) differences, exhaustive:

- Previous/next buttons remain visible at 48px. They are not replaced
  by swipe-only navigation; swipe is a shortcut, never the only path
  (motion section 8, rule 6).
- The disclosure source chip moves to its own line under the counter
  if the two would collide; top bar grows to 84px in that case rather
  than truncating the chip. Disclosure is never truncated (H3).
- Toolbar: reset-view button keeps its slot even when disabled, so
  the row geometry never shifts between states.

### 3.4 Caption bar composition

Lines render in this fixed order, each only when its data exists:

1. **Disclosure line** (mandatory when any disclosure field exists):
   source word, relation word when not `exact`, edited flags, AI
   flags, variant-mismatch sentence, spin coverage/synthetic line.
   Rendered as one sentence built from a whole template (13.2), never
   fragment concatenation.
2. **Caption** — host `caption` verbatim, bidi-isolated.
3. **Quality info line** — host facts only: source pixel dimensions
   once known (`{width} × {height}`), video duration once metadata
   loads or when host-supplied, spin frame count. Absent facts render
   nothing. The viewer never estimates file size or bitrate.

If all three lines are empty (possible only for `source: unknown`,
no caption, dimensions not yet known), the caption bar collapses to
zero height and the stage grows. The moment dimensions load, the
quality line may appear and the stage shrinks by that line's height;
fit scale recomputes in the same frame, and if the buyer is zoomed,
scale percentage is preserved (section 4.7) so the inspected detail
does not jump.

### 3.5 Chrome never auto-hides

Top bar, toolbar, caption bar, and previous/next buttons are visible
for the entire open session. There is no tap-to-hide-chrome, no
fade-after-idle, no immersive mode outside fullscreen. Rationale:
auto-hiding chrome hides disclosure (H3), hides the close button from
the buyers who most need it, and makes the stage size — hence the fit
scale and the honest maximum — a moving target. Fullscreen (5.5)
changes the viewport, not the chrome.

## 4. Honest zoom: the arithmetic

This section is the contract. Appliers implement these formulas;
acceptance checks (section 15) test them with fixed vectors.

### 4.1 Definitions

- `stageW`, `stageH`: stage content box in CSS pixels, measured after
  layout, excluding top bar, caption bar, and toolbar.
- `natW`, `natH`: natural pixel dimensions of the image actually
  loaded and displayed (section 4.2), after applying the current
  quarter-turn rotation (5.4): at 90/270 degrees, width and height
  swap.
- `dpr`: `window.devicePixelRatio` at the moment of computation,
  re-read on resize and on `matchMedia` resolution change. Never
  cached across a monitor move.
- Fit scale (CSS): `fitCss = min(stageW / natW, stageH / natH)`.
  This is the contain fit. The image is never cropped at fit.
- **Honest fit cap:** the displayed fit size never exceeds 1:1 device
  pixels. Displayed fit width in CSS pixels is
  `min(natW * fitCss, natW / dpr)`, and height follows the aspect
  ratio. A small image in a large stage is shown at its true pixel
  size, letterboxed by the stage surface, not stretched to fill.
- `scale`: the current zoom multiplier relative to the displayed fit
  size. `scale = 1` is fit. All gestures and buttons manipulate
  `scale`; the transform is `translate(panX, panY) scale(scale)`
  about the stage centre, with rotation composed per 5.4.
- **Full-resolution percentage:**
  `percent = 100 * (displayedFitCssW * scale * dpr) / natW`.
  At `percent = 100`, one source pixel occupies one device pixel.
  The readout (3.3) shows this number, rounded to the nearest integer,
  minimum displayed 1. It is the only percentage the viewer shows.

### 4.2 Which pixels count

- The cap is computed from the natural dimensions of the resource
  actually loaded (`naturalWidth`/`naturalHeight` of the displayed
  image element), never from host-declared `width`/`height`, never
  from the largest `srcset` candidate, and never from `zoomSrc`
  before it has loaded. Declared dimensions are used only to reserve
  the loading placeholder box.
- Until the image loads, zoom controls are disabled with the loading
  reason (9.6). The viewer never guesses a zoom range.
- If `srcset` delivers a larger candidate after a resize or DPR
  change, `natW`/`natH` update, the honest maximum recomputes, and
  the readout updates. If the buyer is zoomed past the new maximum
  (possible when moving to a higher-DPR display), scale clamps down
  to the new maximum in the same frame and the change is announced
  (8.4). The viewer never sits in an upscaled state waiting for the
  next gesture.
- EXIF orientation is applied by the platform image pipeline
  (`image-orientation: from-image`, the default). `natW`/`natH` are
  the oriented dimensions. The viewer adds no orientation logic of
  its own and never double-rotates.

### 4.3 The honest maximum

`maxScale = natW / (displayedFitCssW * dpr)`, equivalently the scale
at which `percent = 100`. No input path may set `scale` above
`maxScale`. This is a hard clamp applied in the single scale-setting
function every path funnels through; per-gesture clamps that could
drift apart are banned.

- If `maxScale <= 1.02`, the image is already effectively at full
  resolution at fit. Zoom-in is disabled with the full-resolution
  reason; double-tap and pinch are no-ops that announce the same
  reason once per open session (not once per attempt).
- The 1.02 tolerance exists so a 102%-of-fit image does not offer a
  meaningless 2% zoom step. It never permits upscaling: when
  `1 < maxScale <= 1.02`, fit already shows at most 100% and zoom
  simply does not engage.

### 4.4 The viewer cap

`effectiveMax = min(maxScale, 4)`. The 4x viewer cap bounds pan
disorientation on very large sources. When `maxScale > 4`, zoom-in
disables at `scale = 4` with the viewer-maximum reason, and the
readout shows the true percentage (below 100). The two disabled
reasons are distinct strings (13.1) and must never be conflated (H2).

### 4.5 Discrete steps

Button and keyboard zoom move through a ladder:
`[1, 1.5, 2, 3]`, filtered to values below `effectiveMax`, with
`effectiveMax` appended as the final step when it exceeds 1.02.
Examples: `effectiveMax = 2.4` gives `[1, 1.5, 2, 2.4]`;
`effectiveMax = 1.2` gives `[1, 1.2]`; `effectiveMax = 3.33` gives
`[1, 1.5, 2, 3, 3.33]`. Zoom-in moves to the next ladder value above
the current scale (tolerance 0.001); zoom-out to the next below.
Pinch and wheel are continuous between 1 and `effectiveMax` and do
not snap to the ladder on release (conflict C2, section 16).

Reset-view returns to `scale = 1`, pan (0, 0), preserving rotation.
It is enabled exactly when `scale != 1` or pan is non-zero, and
disabled with no reason text otherwise (its name states its action;
a disabled reset needs no explanation beyond state).

### 4.6 The zoom source

When `zoomSrc` is present and differs from the displayed source, the
viewer may load it once the buyer first zooms past fit (never on
open, never speculatively: data-saver and slow-network buyers pay for
bytes only when they ask to inspect). While it loads, zoom is capped
by the currently displayed resource; the readout percentage is the
true percentage of that resource. When `zoomSrc` arrives, the swap
preserves `percent` if the new `maxScale` permits, else preserves
`scale`; the readout and disabled states recompute and the arrival is
announced politely ("Higher-resolution image loaded. Zoom up to
{percent}."). If `zoomSrc` fails, nothing changes visually, zoom
stays capped by the displayed resource, and no error is shown: the
buyer still has the image they were inspecting. The failure is
reported in the `bz-media-viewer-zoom` event payload field
`zoomSourceFailed: true` on the next zoom event, for host telemetry,
never as buyer-facing alarm copy.

### 4.7 Resize, rotation of device, fullscreen change

On any stage size change: recompute fit; preserve `percent` (clamped
to the new `effectiveMax` and floored at the new fit percentage);
re-clamp pan (5.2). If the buyer was at fit, they stay at fit. The
inspected point stays centred as closely as clamping allows.

### 4.8 Vector illustration zoom

Illustration artwork (`prod-` key or inline SVG supplied by the
gallery composition) has no natural pixels. Rules:

- `effectiveMax = 3`. Ladder `[1, 1.5, 2, 3]`.
- The readout shows the multiplier (`1x`, `1.5x`, `2x`, `3x`; continuous
  pinch values to one decimal), never a percentage.
- Zoom-in disables at 3 with the illustration reason: "Illustration
  shown at maximum view size. It is a drawing, not a photograph, so
  zooming further shows no more detail." The disclosure does double
  duty here (H2, H3).
- No sharpening, no detail-layer reveal tricks at high zoom: the
  artwork at 3x is the same artwork, larger. The detail layer that
  product art hides at thumbnail size is already visible at viewer
  fit size.

### 4.9 Worked vectors (normative)

| Case | Source | Stage CSS | DPR | Fit display CSS | Fit % | effectiveMax | Ladder |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 2400 × 2400 | 360 × 360 | 2 | 360 × 360 | 30% | 3.33 | 1, 1.5, 2, 3, 3.33 |
| B | 1200 × 900 | 800 × 600 | 1 | 800 × 600 | 67% | 1.5 | 1, 1.5 |
| C | 600 × 600 | 360 × 360 | 3 | 200 × 200 | 100% | 1 (no zoom) | 1 |
| D | 1000 × 1500 | 390 × 520 | 2 | 346 × 520 | 69% | 1.44 | 1, 1.44 |
| E | 8000 × 8000 | 360 × 360 | 2 | 360 × 360 | 9% | 4 (viewer cap) | 1, 1.5, 2, 3, 4 |
| F | illustration | any | any | contain | readout `1x` | 3 | 1, 1.5, 2, 3 |

Case C is the honesty showcase: a 600px image on a DPR-3 phone is
shown at 200 CSS pixels, not stretched to the 360px stage, and
zoom-in is disabled at fit with the full-resolution reason. Any
implementation that fills the stage in case C fails acceptance.

## 5. Interaction model

### 5.1 Gesture state machine

States: `idle`, `swipe` (item change, fit scale only), `pan` (zoomed),
`pinch`, `dismiss` (downward drag, fit scale only), `spin-drag`
(spin kind). Transitions are decided by pointer count and the scale
at gesture start, never re-decided mid-gesture except pinch entry:

- One pointer, `scale = 1`, image kind: horizontal movement past
  10px axis-locks to `swipe`; vertical movement past 10px with
  downward dominance axis-locks to `dismiss`; upward vertical
  movement does nothing (no upward dismiss; the close button and
  Escape are the upward exits).
- One pointer, `scale > 1`: `pan` after 4px movement.
- Two pointers at any scale: `pinch`, cancelling `swipe`/`dismiss`
  without side effects. Pinch is the only mid-gesture transition.
- Spin kind, one pointer: `spin-drag` horizontal; vertical movement
  past 24px with downward dominance converts to `dismiss` only if no
  frame change has occurred yet in this gesture.
- Video kind: pointers interact with native controls only. No swipe,
  no dismiss drag over the video surface (controls must stay
  reachable); item change is by buttons and keyboard. Dismiss drag
  remains available on the caption bar and top bar background.
- Pointer capture is set on the stage for the active pointer(s);
  `pointercancel` ends the gesture as a below-threshold release.
- `touch-action: none` on the stage; the browser must not steal
  pinch for page zoom inside the modal. Page zoom outside the modal
  is unaffected.

### 5.2 Pan clamping

The product can never be lost off-stage. For each axis: if the scaled
display size is at most the stage size, pan on that axis is 0
(centred). Otherwise pan is clamped to
`+/-(scaledSize - stageSize) / 2`, so the image edge never moves inside
the stage edge: no gap of stage surface ever appears beside a zoomed
image on an axis where the image overflows. No rubber-banding beyond
the clamp, no momentum, no fling: on release the image stays exactly
where the finger left it (motion section 8).

### 5.3 Pinch, double-tap, wheel

- **Pinch:** scale follows the ratio of current to initial pointer
  distance, anchored at the pointers' midpoint: the image point under
  the initial midpoint stays under the current midpoint (within 1 CSS
  pixel, acceptance 15.3). Pan follows midpoint movement through the
  same anchor equation, then clamps per 5.2. Hard clamp at
  `effectiveMax` and at 1: pinching in past fit does not shrink below
  fit and does not convert to dismiss.
- **Double-tap / double-click:** at fit, zooms to
  `min(2, effectiveMax)` anchored at the tap point; when zoomed,
  returns to fit. If `effectiveMax <= 1.02`, no-op plus the
  once-per-session full-resolution announcement (4.3). Double-tap
  detection window 300ms, maximum 24px between taps; single-tap on
  the stage does nothing (chrome never hides, 3.5), so no
  tap-delay disambiguation is needed for other actions.
- **Wheel:** `ctrl`/`meta` + wheel zooms continuously, anchored at
  the cursor, factor `exp(-deltaY * 0.002)` per event, clamped to
  `[1, effectiveMax]`. Plain wheel when zoomed pans by
  `(deltaX, deltaY)` through the clamp. Plain wheel at fit does
  nothing: it must not change items (scroll is not navigation) and
  must not leak to the page behind the modal.
- All continuous paths funnel through the single scale setter (4.3).

### 5.4 Rotate

- The rotate button (`rotate` key) turns the view 90 degrees
  clockwise per activation: 0, 90, 180, 270, 0. Clockwise only; the
  icon is a clockwise arc and counter-clockwise would need the future
  `rotate-ccw` key (seat 22). Four activations return to the original
  orientation; there is no separate reset-rotation control, and
  reset-view (4.5) does not reset rotation.
- Rotation is view-only. The caption bar gains no "edited" claim, the
  source is untouched, and closing and reopening starts at 0.
- On rotate: effective `natW`/`natH` swap at 90/270; fit, honest
  maximum, and ladder recompute; `percent` is preserved where the new
  geometry permits, else clamped; pan re-clamps, resetting to centre
  on any axis that no longer overflows. The inspected detail may move
  because the geometry genuinely changed; the announcement states the
  new orientation and percentage so the change is never silent.
- Rotate applies to image kind including illustration. For video and
  spin it is disabled with the kind reason ("Rotation is not
  available for video." / "…for spin views."). Disabled-with-reason,
  never hidden: the toolbar geometry is constant across kinds (3.3).
- Transform composition order: `translate(pan) rotate(deg)
  scale(scale)`, origin at stage centre. Appliers must not reorder;
  pan clamping math assumes this order.
- Motion: rotation animates `transform` at `--bz-duration-3` with
  `--bz-ease-enter` in full motion; instant under reduced motion
  (section 10). The quarter-turn is a state change, not a spin
  flourish; no easing overshoot.

### 5.5 Expand / compress (fullscreen)

- The toggle uses `expand` to enter fullscreen and `compress` to
  exit, per seat 22. Its accessible name states the action and the
  object: "View fullscreen" / "Exit fullscreen". The icon alone is
  never the name.
- Fullscreen is requested on the dialog element. On entry and exit,
  stage geometry recomputes per 4.7; `percent` is preserved.
- Where the Fullscreen API is unsupported (including iframe contexts
  without permission), the button is hidden entirely (Phase 1:
  fullscreen hidden where unsupported) and the toolbar row closes the
  gap. This is the one toolbar control allowed to be absent, because
  a dead fullscreen button is a false capability claim (H4). Rotate
  and zoom, by contrast, are capabilities that exist but are
  momentarily bounded, so they disable with reasons.
- If a fullscreen request is rejected at runtime (permission change,
  platform refusal), the viewer stays windowed, the icon stays
  `expand`, and the failure is announced once: "Fullscreen is not
  available here." No retry loop, no error tile.
- Escape inside fullscreen exits fullscreen first and does not close
  the viewer; a second Escape closes. Where the platform consumes
  the first Escape itself, the viewer must not also treat it as a
  close request. The close button always closes outright, fullscreen
  or not, exiting fullscreen as part of close.
- Fullscreen never hides chrome (3.5) and never changes disclosure.

### 5.6 Item navigation

- Previous/next buttons (`chevron-left` / `chevron-right`, flipped in
  RTL per the flip registry) and swipe at fit move one item. No
  wrap-around: at the first item, previous is disabled with the
  reason "First item"; at the last, next is disabled with "Last
  item". Disabled ends are visible, never hidden, when the sequence
  has more than one item. A single-item sequence renders no
  previous/next buttons and no counter.
- **No item change while zoomed.** When `scale > 1`, previous/next
  disable with the reason "Reset zoom to change item", swipe is
  pan, and arrow keys pan (8.2). This prevents the classic failure of
  landing zoomed into a stranger's corner of the next photo.
- Item change resets scale to fit, pan to centre, rotation to 0, and
  pauses any playing video. The incoming item's disclosure replaces
  the outgoing one in the same frame as the media swap; there is no
  frame where item B is shown under item A's disclosure.
- Swipe settle: past 25% of stage width, settle to the adjacent item
  at `--bz-duration-3` / `--bz-ease-enter`; below threshold, return.
  Hard stop at sequence ends with no rubber-band overshoot beyond
  24px of resistance travel, which returns on release. Reduced
  motion: cut in the release frame (section 10).
- The counter reads "{current} of {total}" over the exact sequence
  given, including error tiles. Scoped counters (seller versus buyer)
  are the gallery's composition; the viewer counts what it was given
  and the host passes the scoped list it wants counted.

### 5.7 Dismiss drag

- Downward drag at fit scale only (5.1). The dialog content
  translates with the finger 1:1; the scrim fades proportionally to
  drag distance over 40% of stage height. Past 40% of stage height
  on release, the viewer closes with reason `dismiss-drag`; below,
  it returns. Thresholds are spatial, not velocity-based (motion
  section 8, rule 4). No upward dismiss, no horizontal dismiss.
- Reduced motion: the drag still tracks 1:1 (direct manipulation is
  permitted in both modes); release past threshold cuts closed in the
  release frame, below threshold cuts back. No settle interpolation.
- Dismiss drag is a shortcut. Close button and Escape are always
  present (motion section 8, rule 6).

### 5.8 Video and spin inside the viewer

Video:

- `preload="none"`, poster shown, zero media bytes before explicit
  play. The play affordance is a 56px circular button centred on the
  poster using `play-fill` on a solid chip, with the name "Play
  video" plus duration when known. After play begins, native
  controls take over (`controls` attribute, caption tracks from
  `captions`); the viewer adds no custom transport bar. `pause`
  appears only inside native controls or a host-labelled control,
  never as a bare viewer toolbar button.
- No autoplay, no muted loop, no picture-in-picture promotion. The
  viewer sets `disablepictureinpicture` only if the host asks via
  attribute (11.2); default leaves platform behaviour alone.
- Zoom, rotate: disabled with kind reasons. The video surface is
  contain-fit and letterboxed exactly like an image at fit; the
  viewer cap and honest maximum do not apply to video, and the
  readout shows the duration or nothing, never a fake percentage.
  Toolbar readout slot for video shows `{duration}` when known, else
  an em dash placeholder is banned (it implies data); the slot shows
  the kind word "Video".
- Closing, item change, or opening another overlay pauses playback.
  Playback position is not preserved across close.

Spin:

- Frames are images; the stage shows one frame, contain-fit, with
  the same honest-fit cap as images (4.1) using that frame's natural
  dimensions. Zoom applies to spin frames under the full section 4
  arithmetic; pan while zoomed; frame change only at fit scale,
  mirroring the item-change rule.
- Drag horizontally to step frames: one frame per
  `stageW / frames.length` pixels of travel, clamped at both ends,
  no wrap unless `coverageDegrees` is 360, in which case wrap is
  honest (the sequence genuinely cycles) and permitted.
- Keyboard: `[` and `]` step one frame; the announcement states
  "Frame {n} of {total}". Arrow keys keep their item/pan meanings.
- The caption disclosure line states coverage and frame count:
  "Spin view, {degrees} degrees, {count} frames" and, when
  `syntheticFrames` is true, "Some frames are computer-generated."
  The word "360" appears only when `coverageDegrees` is 360.
- No auto-rotation, ever, including on open. A still first frame with
  a visible drag hint line in the caption bar ("Drag to rotate the
  view") is the entire invitation. The hint is text, not an animated
  nudge.

## 6. Colour, typography, and icon usage

### 6.1 Colour tokens (names only)

| Surface | Token |
| --- | --- |
| Dialog background / stage letterbox | `--bz-surface-inset` |
| Top bar, toolbar, caption bar background | `--bz-surface-overlay` |
| Bar separation from stage | 1px `--bz-border` on the stage-facing edge |
| Primary text (counter, caption, readout) | `--bz-text` |
| Secondary text (quality line, reasons) | `--bz-text-muted` |
| Disclosure chip background | `--bz-primary-soft` |
| Disclosure chip text | `--bz-primary-text` |
| AI/edited disclosure emphasis | `--bz-warning-tint` background, `--bz-warning-text` text |
| Button icon and label colour | `--bz-text` |
| Button hover background | `--bz-surface-muted` |
| Button active background | `--bz-primary-soft` |
| Disabled button icon/text | `--bz-text-disabled` |
| Previous/next button background | `--bz-surface-overlay` at full opacity (never translucent over photo) |
| Previous/next border | 1px `--bz-border-strong` |
| Scrim behind dialog | `--bz-scrim` |
| Error tile background / border | `--bz-surface-overlay` / 1px `--bz-border-strong` |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring` (seat 7 pair) |

Rules:

- No new colour tokens. The stage uses `--bz-surface-inset` in both
  themes; the conventional near-black photo stage is not available
  inside the 52-token semantic cap, and inventing a stage token here
  would spend budget owned by seat 85 (conflict C4).
- No translucency over the photo. Previous/next buttons, chips, and
  bars are opaque token surfaces. A translucent control over an
  arbitrary product photo cannot guarantee contrast, and a translucent
  disclosure chip would let the image argue with its own label.
- Colour is never the only signal: disclosure is words, disabled
  state is words plus dimming, zoom bounds are readout plus reason.
- Dark theme: the same token names resolve to dark values; the
  elevation ladder (seat 2) makes bars lighter than the stage inset.
  No component-level dark overrides beyond the standard alias block.
- The sale, saved, success, and danger families do not appear in
  this component. Nothing in inspection is a price, a save, a
  success, or a danger; borrowing those hues for disclosure would
  teach buyers to misread them elsewhere. Warning tint is reserved
  for AI/edited disclosure because that is the one place the buyer
  must slow down.

### 6.2 Separation and elevation

Bars separate from the stage by surface tier plus a 1px
`--bz-border` hairline, elevation 0, no shadow: the dialog is the
topmost surface and shadows inside it would imply layers that do not
exist. Previous/next buttons carry `--bz-shadow-2` because they float
over arbitrary photo content and need separation the border alone may
not give on a busy image; in forced-colors the shadow drops and the
border carries separation (section 12). Radius: buttons
`--bz-radius-md`, chip `--bz-radius-pill`, error tile
`--bz-radius-lg`, dialog and stage 0. The media itself is never
rounded: rounding a product photo's corners crops evidence.

### 6.3 Typography

| Element | Role |
| --- | --- |
| Counter | label-large, tabular numerals |
| Disclosure chip | label-medium, weight 600 |
| Disclosure line | body-medium |
| Caption | body-medium |
| Quality line, disabled reasons | body-small, `--bz-text-muted` |
| Zoom readout | label-large, tabular numerals |
| Button accessible names | (not rendered; name templates in section 13) |
| Error tile heading / body | title-medium / body-medium |

Bangla line-heights and weight resets follow seat 5; no uppercase
transform, no letter-spacing on Bangla or Arabic-script text. The
readout reserves its 76px minimum so `9%` to `100%` never shifts the
toolbar. Numerals: counter, percentage, dimensions, and frame counts
are prose counts and follow the numerals setting (Bengali digits by
default in Bangla locale, Latin when `numerals="latn"`); they are
never price/OTP-style Latin-locked (seat 5 ruling).

### 6.4 Icon keys (complete list for this component)

| Key | Control | RTL |
| --- | --- | --- |
| `close` | Close button | keep |
| `chevron-left` / `chevron-right` | Previous / next | flip |
| `zoom-in` / `zoom-out` | Zoom buttons | keep |
| `expand` / `compress` | Fullscreen toggle | keep |
| `rotate` | Rotate button | keep (clockwise is physical) |
| `play-fill` | Video poster play button | keep |
| `image` | Error tile, image kind | keep |
| `video` | Error tile and readout kind word accompaniment | keep |

Reset-view uses no icon: it is a text button ("Reset view", catalog
key) because no registered key means reset-view and inventing one
here would break the manifest. Text also survives the 14px squint
test that an improvised glyph would fail. No other keys may appear;
unknown keys from hosts are not accepted anywhere in this API (there
is no host icon input at all).

## 7. Modal discipline

### 7.1 Dialog and overlay stack

- Native `<dialog>` with `showModal()`. The platform provides the
  top layer, inert background, and Escape handling; the component
  layers the overlay-stack contract on top: opening registers with
  the stack, closing unregisters, and only the topmost overlay
  responds to Escape and backdrop interaction.
- `aria-modal="true"` is implicit with `showModal()` and is not
  duplicated. The dialog is labelled by the counter-plus-title
  heading: a visually hidden heading "{productName}, media viewer"
  when the host supplies `product-name`, else "Media viewer". The
  heading is the dialog's accessible name via `aria-labelledby`.
- Backdrop: `::backdrop` painted with `--bz-scrim`. Because the
  dialog is full-viewport, the backdrop is visible only during
  dismiss-drag translation and dialog enter/exit. Backdrop click
  therefore has almost no target; it is not a dismissal path and no
  copy promises it. Dismissal paths are close button, Escape, and
  dismiss drag, in that order of discoverability.

### 7.2 Focus management

- **Initial focus:** the stage region (`tabindex="-1"`, role
  `application` is banned; role is `group` with an accessible name
  stating item, kind, and the keyboard hint summary). Initial focus
  on the stage makes keyboard zoom and pan available immediately,
  which is the point of the component. The programmatic-focus ring
  mechanism (seat 7, `data-bz-focus-ring`) shows the inset double
  ring on the stage frame so the focus location is visible, not
  implied.
- **Trap:** native modal inertness traps Tab within the dialog,
  including slotted host actions (11.3). Tab order follows DOM order
  (3.1) and wraps. There is no custom keydown trap to drift from
  platform behaviour.
- **Return:** on close, focus returns to the exact invoking node the
  host passed to `open()` (11.5), or to `document.activeElement` at
  open time when no invoker was passed. If that node has been removed
  from the document while the viewer was open, focus falls back to
  the gallery stage element if the host provided one via
  `return-focus-to`, else to the dialog's host element with
  `tabindex="-1"` applied temporarily. Focus never falls to `<body>`
  silently when a fallback exists.
- **Item change** never moves focus. If focus was on next and next
  becomes disabled at the last item, focus stays on the disabled
  button (disabled buttons here remain focusable, 9.5) so the reason
  is discoverable and Tab order does not jump.
- **Zoom state changes** never move focus. A zoom-in button that
  disables at the maximum keeps focus; its reason is announced.

### 7.3 Background and scroll

The overlay stack locks body scroll and marks background inert.
The viewer itself sets `overscroll-behavior: contain` and prevents
wheel leakage at fit (5.3). Pinch gestures inside the viewer never
zoom the page; page zoom after close is exactly as before open.

### 7.4 Escape layering

Escape resolves in this order, one layer per press: exit fullscreen
(5.5), else close the viewer. Escape never resets zoom as a
pre-step: a buyer pressing Escape wants out, not a smaller image.
Zoom reset has its own button and the `0` key (8.2).

## 8. Keyboard and accessibility

### 8.1 Focus visibility

All buttons use `:focus-visible` with the seat 7 double ring. Toolbar
and top-bar buttons have 6px clearance inside their bars, so the
external construction applies. Previous/next buttons float over the
photo: external construction, the 5px footprint fits inside the stage
because of the 12px/24px inset. The stage region uses the inset
construction (flush with the dialog edges, clipped context) with the
programmatic-focus attribute on open. Selected-plus-focused and
disabled-plus-focused combinations follow seat 7 sections 6–7
without local variation.

### 8.2 Keyboard model (stage focused, or anywhere in dialog unless noted)

| Key | At fit | Zoomed |
| --- | --- | --- |
| `+` / `=` | Zoom in one ladder step | Zoom in one ladder step |
| `-` / `_` | Zoom out (disabled state announced) | Zoom out one ladder step |
| `0` | No-op | Reset view to fit |
| Arrow keys | Previous/next item (inline arrows); block arrows no-op | Pan by 64px in the arrow's physical direction |
| `Home` / `End` | First / last item | No-op with announcement |
| `r` | Rotate 90 degrees clockwise | Rotate, preserving percent |
| `f` | Toggle fullscreen where supported | Toggle fullscreen |
| `[` / `]` | Spin: previous/next frame; other kinds no-op | Spin at fit only; zoomed no-op |
| `Escape` | Exit fullscreen, else close | Exit fullscreen, else close |
| `Tab` / `Shift+Tab` | Native trap order | Native trap order |

Rules:

- Single-character shortcuts (`+`, `-`, `0`, `r`, `f`, `[`, `]`) are
  active only when focus is on the stage or a viewer button, never
  when focus is in a slotted host input. They require no modifier;
  with `ctrl`/`meta`/`alt` they are left to the platform (browser
  zoom remains the buyer's).
- Inline arrows follow direction: in LTR, `ArrowRight` is next; in
  RTL, `ArrowLeft` is next. Pan arrows are physical in both
  directions: `ArrowLeft` always moves the view left (image content
  shifts right), because panning is spatial, not reading order.
- Pan step 64px, `Shift`+arrow 256px. Pan keys repeat on key repeat;
  each repeat is one clamp-checked step, no acceleration curve.
- Every keyboard action has a visible-button equivalent except pan
  (drag) and frame step (drag); both have button-free equivalents
  documented in the hint line, and zoom/reset/rotate/fullscreen/item
  change are all buttons. Nothing is keyboard-only or gesture-only.

### 8.3 Names, roles, and structure

- Stage media: the `<img>` carries the item `alt`. In the viewer the
  alt is informative (Phase 1 alt rules): for illustration items the
  accessible name is the disclosure template "Illustration of {alt}.
  Not a photograph." generated by the component, so a screen-reader
  buyer hears the same honesty a sighted buyer reads. Hosts supply
  `alt` as the product description; the component owns the
  illustration framing and hosts cannot strip it.
- Counter is plain text, not a live region; item changes announce via
  the status node (8.4) to avoid double announcement.
- Zoom readout is plain text with `aria-hidden="false"`; scale
  changes announce via the status node. The readout itself is not a
  slider: there is no `role="slider"` zoom control, because discrete
  buttons plus continuous gestures already cover the range and a
  slider would promise a precision the honest maximum may not have.
- Disabled-with-reason buttons use `aria-disabled="true"` and remain
  focusable (buttons spec, seat 8); the reason is in the accessible
  name suffix and in a visible reason line under the toolbar when the
  button is focused or was just activated. Native `disabled` is used
  only where the control is inert for the whole session (never in
  this component's toolbar).
- Video native controls keep their platform names; the poster play
  button name is "Play video" plus ", {duration}" when known.
- The dialog heading, stage group name, and every button name come
  from the catalog (section 13) with whole-template placeholders.

### 8.4 Announcements (polite status node, patched in place)

Announce, debounced 150ms so pinch does not chatter:

- Open: "{productName}. Item {current} of {total}. {disclosure
  sentence} Press plus to zoom, arrow keys to move between items."
  (Single item: counter clause omitted.)
- Item change: "Item {current} of {total}. {disclosure sentence}"
- Zoom settle (button, keyboard, double-tap, pinch release, wheel
  idle 300ms): "Zoom {percent} of full size." or for illustration
  "View size {multiplier}x." At the bound: append the bound reason.
- Mode change on first zoom past fit per item: "Zoomed. Arrow keys
  pan. Press 0 to reset." On return to fit: "Fit to screen. Arrow
  keys change item." Mode announcements exist because arrow keys
  change meaning with scale (Phase 1 keyboard model).
- Rotate: "Rotated {degrees} degrees. Zoom {percent} of full size."
- Fullscreen enter/exit and failure (5.5).
- Higher-resolution source arrival (4.6), scale clamp on DPR change
  (4.2), fullscreen failure, dismiss-drag close is not announced
  (focus return is the signal).
- Never announce: pan position, pinch intermediates, swipe
  intermediates, counter alone, or anything on a timer.

### 8.5 Touch and pointer accessibility

All targets at least 44px (previous/next 48px, play 56px). Gestures
require no precision: pinch anchor tolerance, double-tap window, and
dismiss threshold are in 5.3/5.7. Switch and voice control users get
named buttons for every action; the stage group name includes the
shortcut summary for voice users who dictate keys.

## 9. States

Every state below is reachable and specified; there is no unspecified
visual state. "Reason" means the catalog string shown per 8.3.

### 9.1 Default (open, fit, loaded)

Stage shows contain-fit media, letterboxed on `--bz-surface-inset`.
Toolbar: zoom-out disabled (reason: already at fit size), readout at
fit percent, zoom-in enabled unless 4.3 applies, reset disabled,
rotate enabled (image/spin frames; disabled-with-reason for video),
fullscreen per 5.5. Previous/next per position. Disclosure visible.

### 9.2 Hover (fine pointers only)

Buttons: background `--bz-surface-muted`, icon colour unchanged,
transition paint only at `--bz-duration-1`. Previous/next: background
`--bz-surface-muted`, border stays `--bz-border-strong`. Stage media
does not scale, shift, or magnify on hover, ever (hover zoom banned,
Phase 1). Cursor: `zoom-in` over the stage at fit when zoom is
available, `grab` when zoomed, `grabbing` while panning, default
otherwise. Cursor is a hint, never the only signal.

### 9.3 Active / pressed

Buttons: background `--bz-primary-soft` while pressed; no scale
transform on toolbar buttons (press scale is for small standalone
surfaces; inside a modal toolbar it reads as instability). Stage
dragging shows the media following the pointer 1:1 with no shadow,
lift, or outline change.

### 9.4 Focus

Per 8.1. Focus ring is never removed for aesthetics, including after
pointer activation that lands focus on a button: `:focus-visible`
heuristics decide, the component does not suppress.

### 9.5 Disabled (with reason)

Zoom-in at bound, zoom-out at fit, reset at fit, rotate for
video/spin, previous/next at ends or while zoomed, all zoom controls
during load. Construction: `aria-disabled="true"`, focusable, icon
and text `--bz-text-disabled`, background unchanged, reason in name
suffix and visible reason line on focus/activation. Activating an
aria-disabled button announces the reason and does nothing else; it
never emits events. Disabled is never colour-only: the reason text
carries the meaning.

### 9.6 Loading

- On open or item change, if the item is not yet loaded: stage shows
  the placeholder box (3.3) in `--bz-surface-muted` with a static
  `image`/`video` icon at 24px in `--bz-text-muted` and the loading
  text under it. No shimmer sweep over the inspection stage: shimmer
  implies content shape the viewer does not know. A spinner arc is
  permitted only after 1000ms, per motion pattern rules, and stops
  the frame the image arrives.
- Disclosure, counter, caption, and navigation render immediately
  from data; only zoom/rotate wait for pixels. The buyer can read
  that this is a stock sample while it loads, and can navigate away.
- Zoom controls disabled with the loading reason. Readout shows the
  loading word, not a guessed percentage.
- Loading timeout: after 15000ms without load or error, the item
  becomes the error tile with the timeout reason. A viewer that spins
  forever is a false promise of imminent detail.

### 9.7 Error (item failed)

The item stays in sequence. Stage shows the error tile: kind icon
(`image` or `video`), heading "This {kind} could not be loaded",
body naming the consequence ("The seller's other photos are still
available." when the sequence has more items; omitted for single
item), and a retry button when the failure was a network load (retry
re-requests the same source once per activation; no auto-retry).
Disclosure for the failed item still renders: a broken AI-generated
image is still disclosed as AI-generated. Zoom/rotate disabled with
the error reason. Counter unchanged. The error tile is not
dismissible and does not auto-skip to the next item; skipping would
rewrite the sequence the counter promised.

### 9.8 Empty / refuses to open

No items, all items invalid, or `media` absent: `open()` returns
`false`, emits no event, and renders nothing. There is no empty-state
illustration inside the viewer; an inspection modal with nothing to
inspect must not exist. The gallery's no-photo art has no zoom
affordance and never invokes the viewer (Phase 1).

### 9.9 Zoomed

Readout above fit percent; reset enabled; previous/next disabled
with the reset-zoom reason; pan clamped per 5.2; disclosure and
caption unchanged and still visible; cursor `grab`. Zoomed is not a
mode the buyer can be trapped in: reset button, `0`, double-tap,
pinch-out, and zoom-out all return to fit, and Escape/close exit
entirely.

### 9.10 Fullscreen

Same layout, larger stage, `compress` icon, name "Exit fullscreen".
Entering or leaving fullscreen is not a state change for zoom,
rotation, item, or disclosure beyond geometry recomputation (4.7).

### 9.11 Playing video

Native controls visible per platform behaviour; toolbar zoom/rotate
disabled with kind reasons; item navigation by button/keyboard
pauses before changing. Ending playback returns to poster-plus-play
affordance only if the platform does; the viewer adds no replay
overlay of its own and never auto-advances to the next item on end.

### 9.12 State matrix (summary)

| State | Zoom-in | Zoom-out | Reset | Rotate | Prev/Next | Disclosure |
| --- | --- | --- | --- | --- | --- | --- |
| Fit, loaded | Enabled or bound-disabled | Disabled (fit) | Disabled | Enabled (image) | Per position | Visible |
| Zoomed | Enabled or bound-disabled | Enabled | Enabled | Enabled (image) | Disabled (zoomed) | Visible |
| Loading | Disabled (loading) | Disabled (loading) | Disabled | Disabled (loading) | Per position | Visible |
| Error item | Disabled (error) | Disabled (error) | Disabled | Disabled (error) | Per position | Visible |
| Video | Disabled (kind) | Disabled (kind) | Disabled | Disabled (kind) | Per position | Visible |
| Spin at fit | Per frame arithmetic | Disabled (fit) | Disabled | Disabled (kind) | Per position | Visible |
| Fullscreen | As underlying state | As underlying | As underlying | As underlying | As underlying | Visible |

## 10. Motion

All durations and easings are tokens; literals are validator failures.

| Pattern | Full motion | Reduced motion |
| --- | --- | --- |
| Dialog enter | Opacity 0 to 1 at `--bz-duration-3`, `--bz-ease-enter`; no scale, no slide | Instant, full opacity first frame |
| Dialog exit | Opacity 1 to 0 at `--bz-duration-2`, `--bz-ease-exit` | Instant |
| Zoom step (button/keyboard/double-tap) | Transform at `--bz-duration-3`, `--bz-ease-enter`, anchored | Instant cut to end scale |
| Pinch / pan / swipe / dismiss drag | 1:1 tracking, no easing | 1:1 tracking, cut on release |
| Swipe settle | `--bz-duration-3`, `--bz-ease-enter` | Cut in release frame |
| Dismiss return | `--bz-duration-2`, `--bz-ease-enter` | Cut back |
| Rotate quarter-turn | Transform at `--bz-duration-3`, `--bz-ease-enter` | Instant |
| Item change (button/keyboard) | Instant cut, `--bz-duration-0` | Instant cut |
| Button hover/press paint | `--bz-duration-1` | Instant (token collapse) |
| Spinner (after 1000ms load) | Motion-spec arc period, paused offscreen/hidden | Static arc plus loading text |

Rules:

- Dialog enter is opacity only. A full-viewport surface scaling or
  sliding in is large-surface motion the motion spec bans; the
  drawer/sheet pattern (6.1) does not apply to a full-screen dialog
  (conflict C3).
- No shared-element transition from gallery thumbnail to viewer stage
  (motion 6.19: instant swap). The gallery stage and viewer stage are
  different geometries with different disclosure; morphing between
  them would imply continuity of scale that does not exist.
- End-state parity: reduced motion reaches identical scale, pan,
  item, rotation, focus, and announcement as full motion, in the
  release frame. Reduced means replace, not speed up.
- The canonical reduced-motion reset block (motion 9.2) is replicated
  verbatim; the host `motion="reduce"` attribute and OS preference
  resolve per motion section 1 precedence.
- Concurrency: at most one transform animation at a time. A zoom step
  interrupted by pinch cancels to the pinch's current scale with no
  jump; a rotate during a zoom step queues after it or cancels it to
  its end state first. Animations never stack transforms.

## 11. API (Phase 1 grammar)

Grammar recap applied: closed attribute types, boolean presence-only,
enum attributes validated, invalid renders unavailable, no data
defaults ever, selection is `value`, identity is entity id echoed in
events, state attributes `disabled`/`loading`/`error` where they
apply, camelCase property for every attribute, pre-upgrade property
capture, named slots only, literal event names, `bubbles` and
`composed` on every event.

### 11.1 Attributes

| Attribute | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | string (item id) | None | Currently displayed item id; absent means first item on open |
| `open` | boolean presence | Absent (closed) | Reflects open state; setting it opens/closes |
| `product-name` | string | None | Dialog heading and open announcement |
| `locale` | enum string | Resolved per i18n chain | Catalog language |
| `numerals` | enum `latn` / `beng` | Locale-derived | Digit system for prose counts |
| `motion` | enum `auto` / `reduce` / `full` | `auto` | Motion precedence input |
| `disable-picture-in-picture` | boolean presence | Absent | Passed to video element |
| `label-close`, `label-zoom-in`, `label-zoom-out`, `label-reset-view`, `label-rotate`, `label-fullscreen-enter`, `label-fullscreen-exit`, `label-previous`, `label-next`, `label-play` | string | Catalog | Per-string overrides (13.3) |

There are no attributes for media data, zoom limits, disclosure
visibility, chrome visibility, or autoplay. Their absence is the
specification: hosts cannot configure honesty away.

### 11.2 Properties

| Property | Type | Meaning |
| --- | --- | --- |
| `media` | array of media items (section 2) | The sequence; setting while open revalidates and preserves current id if it survives |
| `value` | string or null | Mirror of attribute; setting while open navigates (respecting the zoomed rule by resetting zoom first, announced) |
| `open` | boolean | Mirror of attribute |
| `strings` | object | Catalog overrides by key (13.3) |
| `returnFocusTo` | Element or null | Fallback focus target (7.2) |

Structured data travels by property, not JSON attribute: media items
carry arrays and nested caption tracks, and a JSON attribute would
invite truncation and escaping bugs for zero host benefit. This
follows the grammar's json-with-schema type being available, not
mandatory (conflict C5).

### 11.3 Slots

One named slot: `actions`, rendered in the top bar between the
disclosure chip and the close button, for host actions such as share
or report. Constraints: slotted content must be buttons or links of
at least 44px; the viewer does not style slotted content beyond
layout; slotted actions never replace close, never overlap disclosure,
and are hidden (not removed) below 360px width if they would collide
with the chip — disclosure wins the pixels. Report behaviour: the
host's button emits its own event; the viewer neither hides media nor
closes on report unless the host closes it.

### 11.4 Events

Literal names, `bubbles: true`, `composed: true`. Identity first in
every payload. Cancelable only where the host may veto.

| Event | Cancelable | Payload |
| --- | --- | --- |
| `bz-media-viewer-open` | No | `{ id, index, total, origin }` |
| `bz-media-viewer-dismiss` | Yes | `{ id, reason }` — host may veto close |
| `bz-media-viewer-close` | No | `{ id, reason }` — fact, after close |
| `bz-media-viewer-change` | No | `{ id, previousId, index, total, origin }` |
| `bz-media-viewer-zoom` | No | `{ id, scale, percent, bound, zoomSourceFailed }` |
| `bz-media-viewer-rotate` | No | `{ id, degrees }` |
| `bz-media-viewer-fullscreen` | No | `{ id, fullscreen }` |

- `reason` is a closed enum: `close-button`, `escape`,
  `dismiss-drag`, `programmatic`, `host`. `origin` is a closed enum:
  `gallery`, `button`, `keyboard`, `swipe`, `programmatic`.
- `bound` in the zoom payload is `null`, `full-resolution`,
  `viewer-maximum`, or `illustration-maximum`, so hosts can measure
  how often buyers hit the honest ceiling without scraping the DOM.
- Zoom events fire on settle (same debounce as announcements), not
  per pinch frame. No-op suppression: opening when open, closing when
  closed, zooming at a bound, and navigating to the current item emit
  nothing.
- A vetoed dismiss leaves the viewer fully open and functional; the
  host that vetoes owns telling the buyer why. Veto is for flows like
  unsaved report drafts, never for trapping buyers in inspection.
- Payloads carry no URLs, no alt text, no caption text. Telemetry
  gets identity and geometry, not seller content.

### 11.5 Methods

| Method | Contract |
| --- | --- |
| `open(id?, invoker?)` | Opens at item `id` (default `value`, else first). Returns `true` if opened, `false` if refused (9.8) or already open. `invoker` is the focus-return node. |
| `close(reason?)` | Requests close through the dismiss-veto path. Returns whether close proceeded. |
| `zoomIn()`, `zoomOut()`, `resetView()` | Same ladder and clamps as buttons; no-ops at bounds; announce as button origin. |
| `rotate()` | Same as rotate button; no-op with announcement for video/spin. |
| `next()`, `previous()` | Same rules as buttons, including the zoomed refusal. |

Methods never bypass honesty rules: there is no `setScale(n)` that
could exceed the honest maximum, by design.

### 11.6 Controlled state

The viewer is uncontrolled for zoom, pan, rotation, and fullscreen
(view state, reset per open). Item selection is host-controllable via
`value`: a host that sets `value` in response to
`bz-media-viewer-change` gets identical behaviour to internal
navigation; a host that ignores the event still sees the viewer
navigate, because inspection must not freeze waiting for host state.
`media` replacement while open preserves the current item by id; if
the current id vanishes, the viewer moves to the item now at the same
index (clamped) and announces the change, or closes with reason
`host` if the sequence becomes empty.

## 12. Forced-colors and contrast

Under `@media (forced-colors: active)`, per seat 7 closed vocabulary:

- Dialog, bars, caption bar: `background: Canvas`; bar separation
  borders `1px solid CanvasText`; dialog edge `2px solid CanvasText`
  where exposed during dismiss drag. Scrim transparent; the border
  separates overlay from page.
- Text: `CanvasText`; secondary text also `CanvasText` (muted has no
  forced equivalent that preserves meaning; hierarchy comes from size
  and weight, which survive).
- Disclosure chip: `Canvas` background, `1px solid CanvasText`
  border, `CanvasText` text. AI/edited emphasis: `2px solid
  CanvasText` border plus the words; warning tint does not survive
  and must not be simulated with `forced-color-adjust: none`.
- Buttons: `ButtonFace` background, `ButtonText` icon/text,
  `1px solid ButtonBorder`. Previous/next shadow removed, border
  carries separation. Disabled: `GrayText` plus reason text.
- Focus: external `outline: 3px solid Highlight; outline-offset:
  2px`; stage inset `outline: 3px solid Highlight; outline-offset:
  -3px`; selected-plus-focused per seat 7.
- Media images and video are not recoloured by the platform and the
  component must not attempt it. `forced-color-adjust: none` appears
  nowhere in this component; it is not on the swatch allowlist and
  the validator fails it here.
- The loading placeholder is `Canvas` with a `1px solid ButtonBorder`
  box and `CanvasText` icon/text; no shimmer in any mode (9.6).

Contrast in normal modes is inherited from canonical token pairs;
this component introduces no new foreground/background pairing except
disclosure chip text on `--bz-primary-soft` and AI text on
`--bz-warning-tint`, both existing semantic pairs from the colour
specs. Icon glyphs are non-text at 20px/24px and inherit `--bz-text`
on bar surfaces, comfortably above the 3:1 non-text floor in both
themes per the canonical matrix.

## 13. Copy catalog, Bangla, and RTL

### 13.1 Catalog keys (English defaults)

| Key | Default |
| --- | --- |
| `viewer.title` | "Media viewer" |
| `viewer.titleNamed` | "{productName}, media viewer" |
| `viewer.counter` | "{current} of {total}" |
| `viewer.close` | "Close viewer" |
| `viewer.previous` | "Previous item" |
| `viewer.next` | "Next item" |
| `viewer.zoomIn` | "Zoom in" |
| `viewer.zoomOut` | "Zoom out" |
| `viewer.resetView` | "Reset view" |
| `viewer.rotate` | "Rotate view 90 degrees clockwise" |
| `viewer.fullscreenEnter` | "View fullscreen" |
| `viewer.fullscreenExit` | "Exit fullscreen" |
| `viewer.play` | "Play video" |
| `viewer.readoutPercent` | "{percent}%" |
| `viewer.readoutMultiplier` | "{multiplier}x" |
| `viewer.boundFullResolution` | "Already at full resolution. This image has no more detail to show." |
| `viewer.boundViewerMaximum` | "Maximum zoom for this viewer. The image has more detail than this view can show." |
| `viewer.boundIllustration` | "Illustration shown at maximum view size. It is a drawing, not a photograph, so zooming further shows no more detail." |
| `viewer.atFit` | "Already showing the whole image." |
| `viewer.zoomedNavBlocked` | "Reset zoom to change item." |
| `viewer.firstItem` | "First item." |
| `viewer.lastItem` | "Last item." |
| `viewer.loading` | "Loading image" / "Loading video" by kind |
| `viewer.errorHeading` | "This photo could not be loaded." (kind variants) |
| `viewer.retry` | "Try again" |
| `viewer.fullscreenUnavailable` | "Fullscreen is not available here." |
| `viewer.rotateUnavailableVideo` | "Rotation is not available for video." |
| `viewer.rotateUnavailableSpin` | "Rotation is not available for spin views." |
| `viewer.higherResolution` | "Higher-resolution image loaded. Zoom up to {percent}% of full size." |
| `viewer.spinHint` | "Drag to rotate the view." |

Announcement templates (8.4) are separate keys with the same
whole-template rule. No string is built by concatenating fragments;
every template carries named placeholders and is translated as a
unit.

### 13.2 Disclosure templates

Source words: `seller` "Seller photo", `buyer` "Buyer photo",
`brand` "Brand photo", `stock` "Stock photo", `render` "Product
render", `illustration` "Illustration", `unknown` (no chip). Kind
adjusts the noun for video/spin ("Seller video"). Relation suffixes:
`sample` "of a sample unit", `representative` "representative image,
not the exact unit". Edited flags join the disclosure sentence:
"Edited: background removed." AI flags are their own sentence and
never abbreviated: "This image was generated with AI." / "This image
was enhanced with AI." Variant mismatch: "Photo shows {variantLabel}."
Illustration sentence: "Illustration of {productName}. Not a
photograph." Spin: "Spin view, {degrees} degrees, {count} frames."
plus synthetic sentence when applicable.

The chip shows the short source word; the caption-bar disclosure line
shows the full sentence set. Both render; the chip is the glanceable
signal, the line is the complete one. Neither is dismissible.

### 13.3 Override tiers

Per Phase 1 i18n: `strings` property catalog wins over `label-*`
attributes, which win over built-in defaults. Overrides cannot remove
disclosure: there is no key whose empty value suppresses the chip or
the disclosure line, and an override that resolves to an empty string
for a disclosure template falls back to the built-in default. Hosts
may reword honesty; they may not delete it.

### 13.4 Bangla

- Built-in Bangla catalog ships with the component; completeness is
  CI-checked against the English key set. Representative defaults:
  close "ভিউয়ার বন্ধ করুন", zoom in "বড় করে দেখুন", zoom out "ছোট করে
  দেখুন", reset view "পুরো ছবি দেখুন", rotate "৯০ ডিগ্রি ঘোরান",
  fullscreen enter "পূর্ণ পর্দায় দেখুন", counter "{current} / {total}"
  with Bengali digits under default numerals.
- Disclosure Bangla must keep the same force as English: illustration
  "এটি একটি আঁকা ছবি, আসল ছবি নয়।" (this is a drawn image, not a real
  photo); AI-generated "এই ছবিটি AI দিয়ে তৈরি।" — the AI term stays
  Latin-script inside the Bangla sentence, bidi-isolated, because a
  transliteration buyers do not recognise would weaken disclosure.
- Layout: Bangla labels at label-large/body-medium with Bangla
  line-heights (seat 5); toolbar buttons are icon-plus-name (name not
  rendered) except reset-view, whose Bangla text at 44px height must
  not truncate: the toolbar row allows reset-view to grow inline and
  the readout minimum (76px) is the only fixed slot. Chip text never
  truncates; the top bar grows instead (3.3).
- Numerals per 6.3. Percent sign follows the number in both locales;
  the readout template owns placement.
- Grapheme-safe truncation applies to caption text only, never to
  disclosure, counter, or reasons.

### 13.5 RTL

- Logical properties everywhere; the only physical values are pan
  translation and pinch anchor math, which are spatial.
- Chevron previous/next flip; every other icon keeps (6.4). Swipe
  direction for next mirrors: in RTL, swipe toward inline-end
  advances. Dismiss drag is downward in both directions.
- Arrow-key item navigation follows inline direction; pan arrows are
  physical (8.2). Rotate remains clockwise; fullscreen, zoom, and
  play are direction-neutral.
- Product names, variant labels, captions, and the AI term are
  bidi-isolated (`unicode-bidi: isolate`) wherever interpolated.
- The counter template is whole-string translated; digit order inside
  numbers is never manually reversed.

## 14. Performance and loading discipline

- The viewer file is one self-contained component file, zero
  dependencies, per library architecture. It embeds only the icon
  keys in 6.4, drawn from the manifest with hash drift check.
- Opening the viewer loads at most the current item's display source.
  Adjacent items prefetch only after the current item loads, only
  their display source (never `zoomSrc`), and never under
  `Save-Data` or effective connection type `2g`/`slow-2g`. Prefetch
  is a courtesy; navigation correctness never depends on it.
- `zoomSrc` loads only on first zoom past fit (4.6). Video bytes load
  only on play (5.8). Spin frames load frame 1 first, then the rest
  in order; drag before all frames arrive steps through loaded frames
  and the frame counter states loaded/total honestly ("Frame {n} of
  {total}, {loaded} loaded") until complete.
- Render once, patch in place: item change swaps media node
  attributes and text nodes; the dialog, bars, toolbar, and live
  region are never re-created while open. Focus and scroll state
  survive every patch.
- Transform updates during pinch/pan write `transform` only, in a
  `requestAnimationFrame` coalesced setter. No layout reads inside
  pointermove handlers; stage geometry is cached on resize.
- Image decoding: `decoding="async"`; the fit box is reserved from
  declared dimensions so arrival causes no layout shift beyond the
  caption-bar case in 3.4.

## 15. Acceptance checks (measurable)

An implementation passes only if every check passes. Checks are
written to be automated in the showcase browser matrix (Chromium,
Firefox, WebKit; 390×844 and 1440×900; light, dark, forced-colors;
LTR, RTL; English, Bangla) unless marked manual.

### 15.1 Honest zoom arithmetic

1. Vector A (4.9): readout at fit is 30% (+/-1). Zoom-in steps land at
   scales 1.5, 2, 3, 3.33 (+/-0.01) with readouts 45%, 60%, 90%, 100%
   (+/-1). A fifth zoom-in activation changes nothing and announces
   the full-resolution bound.
2. Vector C: fit display width is 200 CSS px (+/-1) in a 360px stage;
   zoom-in is aria-disabled with the full-resolution reason at fit;
   pinch outward changes scale by 0.
3. Vector E: maximum scale is 4.00 (+/-0.01); readout at maximum is
   36% (+/-1); disabled reason is the viewer-maximum string, not the
   full-resolution string.
4. Vector F: readout shows multipliers, never a percent sign, at
   every scale; maximum 3.00.
5. Pinch, wheel, double-tap, keyboard, and button paths each clamp
   at the same `effectiveMax` within 0.001 on vectors A, D, E.
6. With `zoomSrc` unloaded, maximum reflects the display source;
   after arrival, maximum reflects `zoomSrc` and percent is
   preserved within 1 point.
7. DPR change from 2 to 3 while zoomed at 100%: scale clamps so
   readout returns to at most 100% in the same frame as the resize
   handling; no frame renders above 100%.

### 15.2 Pan and gestures

8. At any scale, pan never exposes stage surface on an overflowing
   axis: image edge offset from stage edge is at most 0px inward,
   checked at all four extremes on vectors A and D.
9. Pinch anchor: image point under initial midpoint is within 1 CSS
   px of the final midpoint after a scripted two-pointer gesture.
10. Item change is impossible while zoomed by button, swipe, and
    arrow key; each attempt leaves item, scale, and pan unchanged
    and announces the reset-zoom reason.
11. Dismiss drag: release at 39% of stage height returns; at 41%
    closes with reason `dismiss-drag`. At zoomed scale, downward
    drag pans and never dismisses.
12. Swipe at fit past 25% of stage width changes exactly one item;
    at sequence ends, 100px outward swipe changes nothing and
    settles back with at most 24px overshoot travel.

### 15.3 Modal discipline

13. Open moves focus to the stage; Tab cycles through close, stage,
    previous, next, toolbar controls, and slotted actions without
    reaching background content; background is inert to click and
    keyboard.
14. Close by button, Escape, and dismiss drag each return focus to
    the exact invoking node; with the invoker removed mid-session,
    focus lands on the documented fallback, never `<body>` when a
    fallback exists.
15. Escape in fullscreen exits fullscreen and leaves the viewer open;
    second Escape closes. Close button in fullscreen closes fully.
16. A vetoed `bz-media-viewer-dismiss` leaves the viewer open,
    focused, and functional; a subsequent unvetoed close succeeds.

### 15.4 Disclosure and honesty

17. For each source value except `unknown`, the chip and disclosure
    line render inside the viewer at fit, zoomed, fullscreen, and
    after item change, with no frame showing the previous item's
    disclosure. `unknown` renders no chip and no invented source.
18. AI-generated and AI-enhanced items show their sentences in
    English and Bangla, light, dark, and forced-colors; no attribute
    or strings override can remove them (empty override falls back).
19. Illustration items: chip, "Not a photograph" sentence, multiplier
    readout, and stage accessible name containing the illustration
    framing are all present.
20. A failed item keeps its counter position and disclosure; the
    counter total is unchanged by failures, retries, and navigation.
21. Spin below 360 degrees never renders the string "360"; synthetic
    frames always carry their sentence. Video with no poster renders
    the error tile, and zero video bytes load before play (network
    log assertion).
22. Empty or all-invalid media: `open()` returns `false`, no dialog
    appears, no event fires.

### 15.5 Accessibility, i18n, motion

23. Every button has a catalog name; disabled-with-reason buttons are
    focusable, expose the reason in their name, and announce it on
    activation without emitting events.
24. Keyboard-only script completes: open, zoom to bound, pan to all
    extremes, reset, rotate four times to 0, change item, fullscreen
    toggle, close, with focus visible at every step (screenshot
    artifacts) and announcements matching 8.4.
25. Bangla locale: no truncated disclosure, chip, or reset-view
    label at 390px width; counter and readout use Bengali digits by
    default and Latin digits with `numerals="latn"`; layout heights
    match 3.3 within 1px except the documented chip-wrap growth.
26. RTL: chevrons mirror, swipe-to-next mirrors, arrow-key item
    navigation mirrors, pan arrows stay physical, rotate/zoom/
    expand/play icons do not mirror (screenshot diff against LTR).
27. Reduced motion: zoom step, rotate, swipe settle, dismiss, and
    dialog enter/exit all reach end state in one frame with no
    intermediate transform values; pinch and pan still track 1:1;
    final scale/item/focus/announcements identical to full motion.
28. Forced-colors: bars, chip, buttons, and focus outlines use only
    the closed system-colour vocabulary; `forced-color-adjust: none`
    is absent; disclosure text is present and legible in emulation
    screenshots at both viewports.
29. Dark theme: no literal colours outside the alias block; stage,
    bars, and chip resolve through the tokens in 6.1 (computed-style
    assertion against canonical token values).

### 15.6 Performance

30. Open-to-first-frame with a cached image: dialog visible within
    one frame of `open()`; no layout shift of bars or toolbar after
    image arrival beyond the 3.4 caption case.
31. Pinch/pan pointermove handlers perform no layout reads
    (instrumented) and sustain 60fps transform updates on the
    reference low-end profile.
32. Under `Save-Data`, opening loads exactly one display source and
    no `zoomSrc`, no adjacent prefetch, no video bytes.

## 16. Conflicts and the side taken

C1. **Fit upscaling versus stage-filling.** Conventional viewers
stretch small images to fill the stage. Phase 1 bans upscale-into-
blur zoom but does not explicitly cap the fit size. Side taken: fit
is capped at 1:1 device pixels (4.1, vector C). A stretched fit is
upscaling by another name, and the readout would start above 100%,
destroying the meaning of the percentage. Cost accepted: small
seller photos look small, which is the truth about them, and the
quality line explains why.

C2. **Pinch snap-to-ladder versus continuous rest.** Motion 6.8 says
pinch settles to the nearest zoom step under full motion. Phase 1
says pinch and wheel are continuous. Side taken: continuous rest, no
snap (4.5). Snapping moves the inspected detail away from where the
buyer pinched it to, and a snap upward could cross the honest maximum
if implemented carelessly. Motion 6.8's parity requirement (same
final scale in both modes) is preserved trivially when neither mode
snaps. Flagged for the motion audit seat to amend 6.8.

C3. **Dialog enter pattern.** Motion 6.1 (drawer/sheet) slides and
fades; 6.7 (popover) scales from 0.98. A full-viewport dialog is
neither. Side taken: opacity-only enter/exit (section 10), citing
the large-surface scale ban. The overlay-stack timing values are
reused so stacked surfaces still feel related.

C4. **Stage colour.** Photo viewers conventionally use a near-black
stage in both themes. The token cap (52 semantic) and canonical-
source ruling leave no stage token, and `--bz-scrim` is a translucent
overlay colour, wrong for a letterbox. Side taken:
`--bz-surface-inset` in both themes (6.1). If seat 85 finds budget
for a dedicated media-stage token, this component adopts it without
layout change; until then it invents nothing.

C5. **Media input shape.** The API grammar permits JSON attributes
with schema; other components accept structured attributes. Side
taken: property-only `media` (11.2). Media items are the largest,
most nested structure in the library; attribute JSON would be
truncated, escaped, and stale. Hosts already set gallery data
programmatically in any real catalogue.

C6. **Initial focus target.** Focus spec 5.2 allows heading or first
control; overlay convention often focuses close. Side taken: the
stage (7.2), because keyboard zoom is the component's purpose and
close-first would make every keyboard inspection start with a Tab
hunt. The visible inset ring and the open announcement mitigate the
discoverability cost. Close remains first in Tab order after the
stage wrap.

C7. **Rotate direction.** Buyers with sideways photos may need
counter-clockwise. Seat 22 registers only clockwise `rotate` and
reserves `rotate-ccw` as future. Side taken: clockwise only, four
presses cycle fully (5.4). Shipping an unregistered glyph or
mirroring `rotate` with CSS (which would flip a keep-registered icon)
both break the manifest contract for a convenience the cycle already
provides.

C8. **Viewer cap versus full resolution.** H1 bans upscaling; it does
not promise reaching 100% on huge sources. The 4x cap (4.4) means a
8000px image tops out at 36% in vector E. Side taken: keep the cap,
label it honestly with its own reason string. Uncapped 11x zoom
loses buyers in pan space, and the bound payload field lets hosts
measure whether the cap bites in practice before anyone raises it.

C9. **Previous/next visibility on mobile.** Many mobile viewers hide
arrows and rely on swipe. Motion section 8 rule 6 and the 44px law
say gestures are shortcuts, never the only path. Side taken: arrows
always visible when the sequence has more than one item (3.3),
accepting the stage occlusion of two 48px buttons as the price of a
discoverable, switch-accessible path.

## 17. Out of scope

- Gallery browsing, thumbnails, grouping, and the inline fallback
  zoom (gallery seat).
- Image editing, cropping UI, annotation, comparison of two items
  side by side (compare components own comparison).
- Download/save-to-device actions; hosts may add them via the
  `actions` slot with their own rights and honesty obligations.
- 3D model viewing, augmented reality, and live camera input.
- Any server contract for media delivery; `zoomSrc` is a URL the host
  provides, and image weight caps live in the performance budget
  research, not here.
