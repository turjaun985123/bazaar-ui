# BazaarUI Motion System — Design Spec

Seat 6 of 100, Phase 2 (designer). Status: design spec only; no product code
changes are made by this document. It implements the Phase 1 reduced-motion
per-pattern contract in `docs/redesign/research-integration.md`, which is law:
this spec designs the full-motion side, the tokens, and the enforcement
machinery. Where this spec and the Phase 1 contract disagree, Phase 1 wins and
this file is wrong.

## 1. Laws restated (binding on every pattern below)

1. **Zero emoji** in any motion-adjacent surface, label, or demo.
2. **Transform and opacity only.** Narrow sanctioned exceptions are listed in
   section 4 and nowhere else. Layout, filter, box-shadow, and
   background-position animation are banned.
3. **Hard bans in all modes:** flying add-to-cart, confetti, shake, parallax,
   autoplay motion, auto-rotating carousel/360, marquee, background video,
   bounce/overshoot easings, large-surface scale, zoom-on-scroll, ken-burns,
   animated gradients on large surfaces, any flashing, FLIP reordering,
   animated scroll-to-top, timeline pulse.
4. **Badge pops once, on increase only** (section 6.4).
5. **Reduced means replace, not speed up.** No same-slide-faster; no duration
   shrink as the only mechanism for spatial patterns. Reduced-motion end
   states are identical to full-motion end states: same geometry, focus,
   inertness, labels, timing windows, and available actions.
6. **`motion` attribute is `auto` / `reduce` only.** There is deliberately no
   `full` value; nothing countermands an OS reduce setting. Precedence:
   explicit `reduce` > OS `prefers-reduced-motion: reduce` > full motion.
7. **Quantitative guardrails:** large-surface translation at most 300ms, once
   per user action; small-element translation at most 12px; UI scale within
   0.95–1.2; infinite animations only from the allowlist (skeleton sweep,
   spinner rotation), paused offscreen and on hidden document.
8. WCAG 2.3.3 is library policy; 2.2.2 and 2.3.1 are hard floors.

## 2. Duration tokens

The scale collapses to exactly five steps. No component may use a duration
outside this scale except the two infinite-loop periods in section 2.2.

### 2.1 Transition/one-shot durations

| Token | Full motion | Reduced motion | Use |
|---|---|---|---|
| `--bz-duration-0` | `0ms` | `0ms` | Instant swaps that are instant in both modes (header compaction, route swap, panel geometry) |
| `--bz-duration-1` | `120ms` | `0ms` | Micro feedback: press, hover, paint feedback ceiling is separate (section 4), menu exit |
| `--bz-duration-2` | `180ms` | `0ms` | Small state change: switch/radio, chevron, toast exit, digit swap, popover enter |
| `--bz-duration-3` | `240ms` | `0ms` | Medium: toast enter, badge pop, gallery settle/zoom step, drawer exit, scrim |
| `--bz-duration-4` | `300ms` | `0ms` | Large-surface ceiling: drawer/sheet enter, rail programmatic scroll |

Rules:

- Every duration in component CSS is written as a token, never a literal.
  The validator rejects literal `ms`/`s` values in `transition`/`animation`
  shorthands and longhands outside the token definitions and section 2.2.
- Under either reduce trigger (OS media query or `motion="reduce"`), all five
  tokens compute to `0ms`. This is the first line of defence; the canonical
  reset block (section 9) is the second, because a 0ms slide is still a
  slide if any property is left interpolating — spatial patterns must also
  have their transforms removed, not merely accelerated.
- Delay tokens: `--bz-delay-0: 0ms` is the only delay. Stagger delays are
  banned (they are concurrency and vestibular cost with no information).
  The single exception is the negative `animation-delay` used to phase-lock
  the skeleton sweep (section 6.5), which is computed, not authored.
- Exit is always one step faster than the matching enter (enter 240 -> exit
  180; enter 300 -> exit 240; enter 180 -> exit 120). Leaving should never
  feel slower than arriving.

### 2.2 Infinite-loop periods (allowlist of two)

| Token | Value | Reduced motion | Use |
|---|---|---|---|
| `--bz-period-spinner` | `900ms` | animation removed; static arc | Spinner rotation, linear |
| `--bz-period-shimmer` | `1400ms` | animation removed; flat blocks | Skeleton sweep, linear |

These are periods, not durations; they do not collapse to 0 (a 0ms infinite
loop is a flashing hazard). Under reduce the animations are removed entirely
by the reset block. No other infinite animation may exist in the library;
the validator enforces the allowlist by keyframe name (section 9.3).

## 3. Easing tokens

No overshoot, no bounce, no elastic, no `steps()` except where a pattern
explicitly says so (none currently do). Four tokens, exact values:

| Token | Value | Character | Use |
|---|---|---|---|
| `--bz-ease-enter` | `cubic-bezier(0.2, 0, 0, 1)` | Decelerate: fast start, soft landing | Anything entering or settling: drawer/sheet enter, toast enter, popover enter, gallery settle, zoom step |
| `--bz-ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Accelerate: gentle start, fast departure | Anything leaving: drawer exit, toast exit, menu exit, campaign dismiss fade |
| `--bz-ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Symmetric ease-in-out | In-place state change with no arrival/departure: switch knob, radio dot, chevron, progress fill, digit swap, badge pop return |
| `--bz-ease-linear` | `linear` | Constant rate | Spinner rotation, skeleton sweep, direct-manipulation tracking (no easing at all in practice; see section 8) |

Rules:

- Easings are tokens, never literals. The validator rejects literal
  `cubic-bezier(...)` outside token definitions, and rejects any curve whose
  y control points leave `[0, 1]` (that is how overshoot sneaks back in).
- `ease`, `ease-in`, `ease-out`, `ease-in-out` keywords are banned in
  component CSS; the tokens above are the only curves, so the whole library
  moves with one hand.
- Badge pop is the one two-phase curve: scale up on `--bz-ease-standard`
  for the first 40% and back on `--bz-ease-standard` for the remaining 60%,
  expressed as keyframe stops, not a custom bezier.

## 4. Property allowlist and sanctioned exceptions

Animated properties, complete list:

- `transform` (translate, scale, rotate — within section 1 guardrails)
- `opacity`

Sanctioned exceptions, exhaustive:

1. **Paint feedback on small surfaces:** `color`, `background-color`, and
   `border-color` may transition at most 150ms (use `--bz-duration-1`,
   120ms), only on elements no larger than a control (button, chip, tab,
   input border, switch track). Never on cards, sheets, page regions, or
   any surface larger than roughly 320×320 CSS px. Under reduce these become
   instant (duration token collapse handles it; no extra rule needed).
2. **Programmatic scroll position** for rails and gallery paging
   (`scrollTo({behavior:"smooth"})` or CSS `scroll-behavior: smooth` on the
   scroll container only), capped at the 300ms step in perceived duration
   and replaced by instant scroll under reduce. This is the browser's own
   compositor path, not a layout animation. `scroll-behavior: smooth` is
   banned on the root scroller and banned for anchor jumps / scroll-to-top
   in all modes.
3. **Instant (non-animated) layout change** at the end of a fade: campaign
   dismiss and accordion open/close change height in a single frame. The
   height itself never interpolates. This is not an animation exception; it
   is recorded here so nobody "fixes" it with `max-height` or
   `grid-template-rows` animation, both banned.

Everything else is banned, explicitly including: `width`, `height`,
`max-height`, `top/left/right/bottom`, `margin`, `padding`, `font-size`,
`box-shadow`, `filter`, `backdrop-filter`, `background-position`,
`background-size`, `clip-path`, `border-radius`, `outline-offset`,
`grid-template-*`, `flex-grow`. Hover elevation is therefore expressed as
`translateY` plus an instant (non-transitioned) shadow swap, or shadow
alone with no transition.

## 5. Three-class law (how to classify a new pattern)

Every pattern is one of:

- **Essential information** — the state change itself. Identical in both
  modes; movement is never the only signal (countdown text, progress value,
  selection state). Reduced mode changes nothing except removing any
  decorative interpolation layered on top.
- **Essential feedback, decorative interpolation** — the user must perceive
  that something arrived/left/changed, but the path is decoration. Full
  motion interpolates; reduced mode presents the end state instantly
  (drawer, toast, menus, accordion).
- **Decorative** — removed entirely under reduce, including displaced end
  states: hover lift does not become an instant jump; under reduce the
  element simply never lifts. Badge pop, shimmer, spinner rotation, digit
  swap interpolation live here.

## 6. Per-pattern specs

Each pattern states: duration, easing, properties, reduced behaviour, and
end-state parity. "Parity" always means identical geometry, focus, inert
state, labels, and action availability at rest.

### 6.1 Drawer / sheet slide

- **Enter:** `--bz-duration-4` (300ms), `--bz-ease-enter`,
  `transform: translateX(100%) -> translateX(0)` (drawer, inline-end edge;
  mirrored under RTL via logical direction) or `translateY(100%) ->
  translateY(0)` (bottom sheet). Scrim: `opacity 0 -> 1` at
  `--bz-duration-3` (240ms), `--bz-ease-enter`, starting in the same frame.
- **Exit:** `--bz-duration-3` (240ms), `--bz-ease-exit`, reverse transform;
  scrim fades at `--bz-duration-2` (180ms), `--bz-ease-exit`.
- **Properties:** transform, opacity only. The panel is laid out at final
  geometry from the first frame; only the transform moves it.
- **Reduced:** instant appear/disappear. No transform at any frame; scrim
  appears at full opacity in the same frame as the panel.
- **Parity:** identical final geometry, focus trap, inert background,
  Escape/backdrop dismissal, and swipe-to-dismiss availability in both
  modes. Focus moves into the panel on open in both modes — in full motion
  focus moves immediately, not after the slide completes, so keyboard users
  never wait on animation.
- Swipe-to-dismiss is direct manipulation (section 8): the panel tracks the
  finger 1:1 in both modes; on release it either completes the exit
  (full motion: remaining distance at `--bz-duration-3`/`--bz-ease-exit`;
  reduced: instant cut) or returns (full motion: `--bz-duration-2`/
  `--bz-ease-enter`; reduced: instant cut back). No momentum, no spring.

### 6.2 Toast entry / exit

- **Enter:** `--bz-duration-3` (240ms), `--bz-ease-enter`,
  `opacity 0 -> 1` and `translateY(12px) -> translateY(0)` (from the edge
  nearest its anchor; sign flips for top-anchored stacks). 12px is the
  small-element ceiling; do not exceed it.
- **Exit:** `--bz-duration-2` (180ms), `--bz-ease-exit`,
  `opacity 1 -> 0`, `translateY(0) -> translateY(8px)` toward its anchor edge.
- **Stacking:** when a toast enters or leaves, siblings reposition in a
  single frame (no FLIP, no animated reflow). Only the arriving/leaving
  toast moves.
- **Reduced:** instant insert/remove. Auto-dismiss timing and the undo
  window are identical; the clock starts at insertion in both modes, never
  after an enter animation.
- **Parity:** same position, same lifetime, same actions (undo/close), same
  live-region announcement. Pause-on-hover/focus behaviour identical.

### 6.3 Scrim / backdrop (standalone)

Covered in 6.1; any other modal surface (dialog, sheet) reuses exactly
those values. No blur animation; backdrop-filter is static or absent.

### 6.4 Badge pop

- **Trigger:** count increase only. Never on decrease, never on first
  render, never on re-render with the same value, never when the badge
  becomes visible after being hidden. One pop per increase; rapid increases
  within one pop do not restart or queue it — the count text patches
  immediately and the single in-flight pop finishes.
- **Motion:** `--bz-duration-3` (240ms) total, keyframes
  `scale(1) -> scale(1.2)` at 40% -> `scale(1)` at 100%, both phases
  `--bz-ease-standard`. 1.2 is the scale ceiling. Transform origin: centre.
- **Properties:** transform only. The count text itself swaps instantly at
  pop start; the number is never interpolated or rolled.
- **Reduced:** no pop. Count patches in place. The badge does not change
  size, colour, or position as a substitute signal.
- **Parity:** identical final size, position, and count text. The pop
  conveys "increased" redundantly; the count change itself (and its
  accessible label) is the information, so nothing is lost under reduce.
- No flying add-to-cart, no dot travelling to the badge, in any mode.

### 6.5 Skeleton shimmer

- **Construction:** flat skeleton blocks at the real component's geometry,
  plus one overlay layer per skeleton region containing a soft highlight
  band. The band moves by `transform: translateX(-100%) -> translateX(100%)`
  across the region (mirrored under RTL), period `--bz-period-shimmer`
  (1400ms), `--bz-ease-linear`, infinite. `background-position` animation
  is banned; the gradient is static paint on the moving overlay.
- **Synchronisation:** all skeleton regions on the page share one phase.
  Each region computes a negative `animation-delay` from a shared epoch
  (`-(performance.now() mod 1400)ms`) at mount, so bands sweep in unison
  across cards instead of each card shimmering on its own clock. One epoch
  per document; components read it from a shared module-level value, not
  from per-instance mount time.
- **Offscreen pause:** an `IntersectionObserver` per region toggles
  `animation-play-state: paused` when the region leaves the viewport, and
  `visibilitychange` pauses all sweeps on hidden document. Pausing must
  not reset phase: on resume, recompute the negative delay from the epoch
  so the region rejoins the shared phase rather than restarting at -100%.
- **Appearance timing:** per the loading contract, skeletons appear only
  after 300–400ms of pending state; the shimmer starts when the skeleton
  appears. Skeleton-to-content swap is an instant cut in both modes — no
  crossfade, no content fade-in (content arriving is information, not
  decoration).
- **Reduced:** static flat blocks, no overlay band, no gradient stripe.
  Same geometry, same `aria-busy` container, skeletons `aria-hidden`.
- **Parity:** identical layout reservation (no shift when content lands),
  identical busy semantics. Shimmer is pure decoration; its absence loses
  nothing.

### 6.6 Accordion

- **Panel:** height animation is banned in both modes. Opening inserts the
  panel at full height in one frame; content fades `opacity 0 -> 1` at
  `--bz-duration-2` (180ms), `--bz-ease-enter`, with no translation.
  Closing removes the panel in one frame (no fade-out; a fading panel that
  still occupies layout reads as lag).
- **Chevron:** `rotate(0deg) -> rotate(180deg)` at `--bz-duration-2`,
  `--bz-ease-standard`, transform only.
- **Reduced:** panel instant (already instant), no content fade, chevron
  swaps instantly to its end rotation — it does not rotate faster, it is
  simply already there.
- **Parity:** identical expanded geometry, `aria-expanded`, focus position.
  Focus never moves on toggle in either mode.

### 6.7 Menus / popovers

- **Enter:** `--bz-duration-2` (180ms), `--bz-ease-enter`,
  `opacity 0 -> 1`, `translateY(4px) -> translateY(0)` (sign toward anchor),
  `scale(0.98) -> scale(1)` with `transform-origin` at the anchor corner.
- **Exit:** `--bz-duration-1` (120ms), `--bz-ease-exit`, `opacity 1 -> 0`
  only; no reverse translation (menus leave by vanishing, not by retreating
  into their trigger).
- **Reduced:** instant appear/disappear, final geometry from frame one.
- **Parity:** identical placement, focus behaviour (focus to first item or
  stays on trigger per component contract — same in both modes), Escape
  and outside-click dismissal, arrow-key navigation available immediately,
  not gated on animation end.
- Submenu open/close reuses these values. No hover-intent slide; hover
  opens after the component's existing intent delay, then this spec.

### 6.8 Gallery swipe settle and zoom step

- **Swipe tracking:** direct manipulation, section 8. The slide track
  follows the finger 1:1 in both modes, zero lag-smoothing.
- **Settle (full motion):** on release past threshold, the track animates
  the remaining distance to the target slide at `--bz-duration-3` (240ms),
  `--bz-ease-enter`, transform only. Below threshold it returns the same
  way. No inertia, no fling velocity carry-over, no overshoot past the
  target slide, no rubber-band beyond first/last slide (edge resistance is
  a hard stop, not an elastic stretch).
- **Settle (reduced):** cut to the target slide (or back) in the release
  frame. No settle interpolation.
- **Zoom step:** discrete steps (e.g. 1× -> 2× -> 3×) animate
  `transform: scale()` at `--bz-duration-3` (240ms), `--bz-ease-enter`,
  with `transform-origin` anchored at the tap point / image centre so the
  inspected detail stays under the finger or cursor. Pinch zoom is direct
  manipulation: 1:1 tracking both modes, cut on release under reduce,
  settle to nearest step at 240ms/`--bz-ease-enter` under full motion.
- **Parity:** same final slide, same zoom level, same anchor point, same
  thumbnail-strip selection state, same announced slide position. No
  auto-advance, ever, in any mode.

### 6.9 Rail scroll (category rail, product rail)

- **User scroll:** native scrolling with scroll-snap; the browser owns it.
  Snap settling is the platform's, identical in both modes (this is direct
  manipulation, not library animation).
- **Programmatic scroll** (prev/next arrows, "scroll to selected"):
  smooth scroll one page-width, perceived duration at most
  `--bz-duration-4` (300ms). Where the platform's smooth-scroll duration
  cannot be capped, scroll by transform-free `scrollTo` with
  `behavior: "smooth"` for at most one viewport width per activation —
  never smooth-scroll across many pages.
- **Reduced:** programmatic scroll is instant (`behavior: "auto"`).
  User scrolling and snap are unchanged.
- **Parity:** same final scroll position and selected item visibility.
  Arrow disabled states at rail ends update identically.

### 6.10 Hover lifts

- **Motion:** `translateY(0) -> translateY(-2px)` at `--bz-duration-1`
  (120ms), `--bz-ease-standard`, transform only, plus an instant
  (non-transitioned) shadow swap. Applies to cards and other liftable
  surfaces on hover-capable pointers only (`@media (hover: hover)`).
  Image zoom-on-hover inside cards is banned (large-surface scale); a
  thumbnail may not scale past 1.05 and only where the component spec
  explicitly allows it — default is no image scale.
- **Exit:** same duration/easing back to rest.
- **Reduced:** hover transforms absent entirely. No instant -2px jump —
  the displaced end state is deleted with the animation (decorative
  class). Shadow swap and border/paint feedback may remain, instant.
- **Parity:** rest geometry identical; hover is never the only signal of
  interactivity (cursor, border, and focus ring carry it). Focus-visible
  state does not lift in either mode; the focus ring is the signal.

### 6.11 Press feedback

- **Motion:** `:active` scale `1 -> 0.97` at `--bz-duration-1` (120ms),
  `--bz-ease-standard`, transform only, on buttons, chips, and tappable
  cards. Release returns at the same values. If the press is shorter than
  the transition, it reverses from its current value — never queues.
- **Paint:** background/border colour change under the section 4 exception
  (120ms, small surfaces), simultaneous with the scale.
- **Reduced:** no scale. Paint feedback becomes instant. The pressed state
  is still visibly distinct (colour/border), because press acknowledgement
  is essential feedback; only the interpolation is decorative.
- **Parity:** identical hit area at all times (scale is visual only),
  identical activation timing — activation fires on the platform's click
  semantics, never delayed to animation end.

### 6.12 Radio / switch / checkbox

- **Switch:** knob `translateX` between its two rests at
  `--bz-duration-2` (180ms), `--bz-ease-standard`; track colour under the
  paint exception at the same 180ms is not permitted (paint ceiling is
  150ms) — track colour transitions at `--bz-duration-1` (120ms) or swaps
  instantly; knob and track need not share a duration. RTL: knob travel
  mirrors via logical direction.
- **Radio:** inner dot `scale(0) -> scale(1)` at `--bz-duration-2`,
  `--bz-ease-standard`; deselecting dot `scale(1) -> scale(0)` at
  `--bz-duration-1`, `--bz-ease-exit`. Only the two affected radios move.
- **Checkbox:** check mark appears by `opacity 0 -> 1` plus
  `scale(0.8) -> scale(1)` at `--bz-duration-2`, `--bz-ease-standard`.
  Stroke-draw (dashoffset) animation is banned — it is neither transform
  nor opacity and reads as flourish on a form control.
- **Reduced:** all three swap instantly to end state. Checked state is
  carried by shape/fill/position, identical in both modes.
- **Parity:** identical final knob/dot/check geometry and identical
  `aria-checked` timing (state flips on activation, not animation end).

### 6.13 Progress fill

- **Motion:** fill is a full-width bar scaled by
  `transform: scaleX(fraction)`, `transform-origin` at the inline-start
  edge (left in LTR, right in RTL). Value changes transition at
  `--bz-duration-3` (240ms), `--bz-ease-standard`. Width is never
  animated.
- **Determinate only:** real numerator/denominator, per the loading
  contract. No indeterminate sliding bar (that is a second infinite
  animation and is not on the allowlist); unknown duration uses the
  spinner or skeleton instead.
- **Reduced:** fill jumps instantly to the exact value.
- **Parity:** the bar's resting length always equals the true fraction in
  both modes; during full-motion transition it passes through intermediate
  values but the accompanying text/`aria-valuenow` always states the true
  current value immediately. Text is the information; the bar is redundant.

### 6.14 Spinner rotation

- **Motion:** custom SVG arc rotating `rotate(0deg) -> rotate(360deg)`,
  period `--bz-period-spinner` (900ms), `--bz-ease-linear`, infinite.
  Transform only; the arc itself does not pulse, grow, or change colour.
- **Appearance:** per the loading contract, spinner appears after
  400–500ms of pending state; acknowledgement before that is the pending
  button/label state. Disappearance is an instant cut when content or
  error arrives.
- **Offscreen pause:** same IntersectionObserver + `visibilitychange`
  pause discipline as the shimmer (6.5). A spinner nobody can see does not
  burn frames.
- **Reduced:** static arc (no rotation) plus status text. The arc is
  present at a fixed angle; the text carries the "working" information.
  Never a pulsing opacity substitute — pulse is banned in both modes.
- **Parity:** identical placement, size, label, and busy semantics. The
  long-wait escalation (specific text by 1s, still-working at 3s, escape
  at 8–10s) is time-based, identical in both modes.

### 6.15 Countdown digit swap

- **Text first:** the countdown value is text, ticking identically in both
  modes (per-second text update, milestone announcements only). The swap
  animation is decoration layered on the text change, never a substitute
  for it.
- **Motion (full):** only digits that changed animate: outgoing digit
  `opacity 1 -> 0`, `translateY(0) -> translateY(-8px)`; incoming digit
  `opacity 0 -> 1`, `translateY(8px) -> translateY(0)`; both at
  `--bz-duration-2` (180ms), `--bz-ease-standard`. 8px stays under the
  12px ceiling. Digits are tabular-width so neighbours never shift.
  Separators and unit labels never move. If the value changes by more than
  one second (tab was hidden, clock correction), skip the swap and patch
  text instantly — animating a jump is misleading.
- **Reduced:** text patches in place, no digit movement.
- **Parity:** identical displayed value at every second boundary, identical
  ended state (text-labelled, never filter/colour-only). No pulse, flash,
  or colour throb in the final seconds in either mode; urgency is words.

### 6.16 Header compaction

- **Motion:** none, in either mode. Compact-on-scroll is an instant class
  swap at the scroll threshold (`--bz-duration-0`). Height, padding, and
  logo size change in one frame; no interpolation of any property,
  including opacity crossfades between logo variants.
- **Hysteresis:** compact and expand thresholds differ by at least 24px of
  scroll so the header cannot flicker at the boundary; the swap itself is
  still instant in both directions.
- **Reduced:** identical — this pattern is already at its reduced form.
- **Parity:** trivially identical. This is the model for any future
  scroll-driven state change: state swaps, never scroll-linked
  interpolation (which is parallax by another name).

### 6.17 Bottom-bar swap

- **Show/hide on scroll** (hide on scroll down, reveal on scroll up):
  `translateY(0) <-> translateY(100%)` at `--bz-duration-3` (240ms),
  `--bz-ease-enter` when revealing, `--bz-ease-exit` when hiding,
  transform only. Triggered by scroll direction thresholds with
  hysteresis, never scrubbed 1:1 to scroll position.
- **Content swap** (e.g. nav bar replaced by cart/checkout bar, or badge
  changes): instant cut, `--bz-duration-0`, in both modes. The bar does
  not slide out and back in to announce new content.
- **Reduced:** show/hide is an instant appear/disappear at the same
  thresholds; content swap already instant.
- **Parity:** identical final position and content; safe-area padding
  identical; the bar never overlaps focused content in either mode —
  reveal-on-focus-within applies in both.

### 6.18 Campaign dismiss collapse

- **Motion:** on dismiss, banner content fades `opacity 1 -> 0` and shifts
  `translateY(0) -> translateY(-8px)` at `--bz-duration-2` (180ms),
  `--bz-ease-exit`. At fade end the banner is removed and surrounding
  content reflows upward in a single frame. Height never interpolates
  (section 4, exception 3); there is no animated collapse, no FLIP of the
  content below.
- **Focus:** if focus was on the dismiss button, it moves to the next
  logical element (the element after the banner, or the banner's
  replacement) at removal, identically in both modes.
- **Reduced:** banner removed instantly on dismiss; reflow in the same
  frame.
- **Parity:** identical final layout and focus destination. Dismissal is
  persisted identically; the banner never re-animates in on later visits
  (entry animation for campaign banners is banned — they are simply
  present).

### 6.19 Route / view transitions

Instant swap, `--bz-duration-0`, both modes. No crossfade, no shared-element
morph, no slide between views. Scroll restoration and focus-to-heading
behaviour are identical across modes because there is no motion to differ.

### 6.20 Skip link

Revealed by `transform: translateY(-100%) -> translateY(0)` at
`--bz-duration-1` (120ms), `--bz-ease-enter`, on focus; never by animating
`top`. Reduced: instant reveal. Parity: identical final position and
activation behaviour.

## 7. Concurrency budget

Motion is a shared resource; the page, not the component, owns the budget.

1. **One large-surface animation at a time.** Drawer, sheet, gallery settle,
   and bottom-bar show/hide are large-surface. If one is running, another
   large-surface request either waits for it (user-initiated sequences,
   e.g. drawer closes then sheet opens: exit completes, then enter starts)
   or replaces it instantly (system-initiated). Two scrims never fade
   simultaneously.
2. **At most three small-element animations concurrently** (toast, badge,
   menu, switch, digit swap, press, hover). A fourth trigger patches its
   end state instantly instead of animating. Hover and press on the same
   element count as one slot and compose (lift + press scale multiply via
   nested transforms or a single composed transform — never two competing
   transitions on the same property).
3. **Infinite animations:** at most one shimmer phase group (all regions
   count as one) plus visible spinners; offscreen ones are paused and do
   not count. If skeletons and a spinner would both show for the same
   region, the loading contract picks one — never both.
4. **No animation starts during another's first 2 frames** if it would
   contend for the same surface (e.g. toast entering while drawer exits
   over the same corner: toast waits for drawer exit or appears instantly
   if it carries an undo window — undo timing is never delayed by motion).
5. **Interruption always wins.** A new user action on an animating element
   reverses or cuts the current animation from its current value; nothing
   queues behind an animation, and no input is ever blocked waiting for
   motion to finish.
6. Enforcement is by convention plus the showcase matrix (section 10);
   components expose no API to raise the budget. A component that cannot
   animate within budget degrades to instant end state — which is always
   a correct state, by the parity law.

## 8. Direct-manipulation rules

Finger-tracked drag, pinch, and native scrolling are permitted in both
modes, including reduced, under these rules:

1. **1:1 tracking, zero lag-smoothing.** The surface follows the pointer
   exactly; no lerp, no spring, no "weighted" follow, no smoothing filter
   on pointer coordinates.
2. **Cut on release under reduce.** The surface jumps to its end state
   (dismissed/returned, target slide, nearest zoom step) in the release
   frame. No momentum, fling, spring, or settle interpolation.
3. **Bounded settle under full motion.** Release settles only the
   remaining distance to the nearest end state, at the pattern's settle
   values (6.1, 6.8). Release velocity never carries the surface past the
   nearest end state; there is no inertia model.
4. **Thresholds are spatial, not velocity-based,** so behaviour is
   identical for slow and fast gestures and predictable under reduce:
   drawer/sheet dismiss past 40% of panel size; gallery page past 25% of
   slide width; below threshold, return.
5. **Not exceptions:** hover, auto-advance, parallax, animated
   scroll-to-top, FLIP reordering, scroll-scrubbed transforms of any kind.
   Scroll position may trigger instant state swaps (6.16) or thresholded
   show/hide (6.17); it may never drive a transform continuously.
6. Drag handles and swipe surfaces remain fully operable without the
   gesture (buttons, Escape, keyboard) in both modes; the gesture is a
   shortcut, never the only path.

## 9. Reduced-motion canonical reset block and validator rules

### 9.1 Detection

- Primary: `@media (prefers-reduced-motion: reduce)` inside each component's
  shadow DOM styles.
- Host override: `motion="reduce"` attribute on the component host forces
  reduction. `motion="auto"` (default) defers to the OS. There is no
  `full` value; an unrecognised value behaves as `auto`.
- The showcase toggle (section 10) works by setting `motion="reduce"` on
  the preview root and letting it inherit/forward to components; it can
  only add reduction, never remove OS reduction.

### 9.2 Canonical reset block

Every component that contains any transition or animation replicates this
block verbatim (selector list adapted only by the component's own animated
class names). Replication is deliberate: single-file components share no
stylesheet, so the block is the contract and the validator checks it.

```css
/* Canonical reduced-motion reset — replicate verbatim, adapt selectors only.
   Trigger parity: OS reduce and motion="reduce" must behave identically. */
@media (prefers-reduced-motion: reduce) {
  :host {
    --bz-duration-1: 0ms;
    --bz-duration-2: 0ms;
    --bz-duration-3: 0ms;
    --bz-duration-4: 0ms;
  }
  .bz-anim, .bz-anim * {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  .bz-hover-lift:hover { transform: none; }
}
:host([motion="reduce"]) {
  --bz-duration-1: 0ms;
  --bz-duration-2: 0ms;
  --bz-duration-3: 0ms;
  --bz-duration-4: 0ms;
}
:host([motion="reduce"]) .bz-anim,
:host([motion="reduce"]) .bz-anim * {
  animation: none !important;
  transition: none !important;
  scroll-behavior: auto !important;
}
:host([motion="reduce"]) .bz-hover-lift:hover { transform: none; }
```

Notes on the block:

- Token collapse plus `transition: none` is belt and braces: tokens make
  any missed selector instant; `transition: none` guarantees no property
  interpolates even if a future token is added. Spatial end states are
  reached because components set final geometry by class/attribute and
  only animate the path — removing the transition lands on the end state.
  Any component whose resting state depends on an animation fill mode is
  defective by construction and must be restructured.
- `animation: none` removes the two allowlisted infinite loops; spinner
  and skeleton must therefore have a correct static presentation with no
  animation applied (static arc, flat blocks) — the animation is layered
  on, never load-bearing.
- Hover-lift reset is explicit because `transition: none` alone would
  leave the displaced hover end state as an instant jump, which the
  decorative class forbids.
- No-op reduced blocks (a media query that changes nothing, or duplicates
  the full-motion values) are deleted on sight; the validator flags them.

### 9.3 Validator rules (CI, static)

The motion validator fails the build on any of:

1. **Trigger parity:** a component with any `transition`/`animation`
   declaration lacks either the media-query trigger or the
   `:host([motion="reduce"])` trigger, or the two triggers' declaration
   sets differ.
2. **Property allowlist:** a transitioned/animated property outside
   {`transform`, `opacity`} plus the paint exception {`color`,
   `background-color`, `border-color`} at <=150ms on small surfaces.
   `all` is banned outright.
3. **Token discipline:** literal durations or literal `cubic-bezier(...)`
   outside token definitions; durations outside the 0/120/180/240/300
   scale; bezier y-values outside `[0, 1]`; easing keywords.
4. **Infinite allowlist:** `animation-iteration-count: infinite` (or
   `infinite` in shorthand) on any keyframe name other than the skeleton
   sweep and spinner rotation; missing offscreen-pause wiring for either.
5. **Hover resets:** a `:hover` rule setting `transform` without a matching
   reduced-motion reset and without `@media (hover: hover)` gating.
6. **Banned patterns:** keyframes or transitions implementing shake,
   confetti, flying elements, parallax, marquee, pulse, flashing
   (opacity keyframes with more than one direction change on a loop),
   height/width animation, `scroll-behavior: smooth` outside a rail/
   gallery scroll container, smooth `scrollIntoView` in showcase code.
7. **Scale/translation guardrails:** `scale()` outside 0.95–1.2 (badge 1.2
   and press 0.97 are the extremes; gallery zoom steps are content scale,
   exempt, and must be marked as such), small-element `translate` beyond
   12px in enter/exit keyframes (drawer/sheet/bottom-bar full-size
   translations exempt by pattern class).
8. **No-op blocks:** reduced-motion blocks that change no computed value.
9. **Emoji:** any emoji codepoint in component or showcase source (shared
   with the library-wide zero-emoji rule).

### 9.4 Browser matrix assertions

Beyond static checks, the CI browser matrix (motion × scheme × viewport)
asserts under reduce: all duration tokens compute to `0ms`; no element has
a running animation (`document.getAnimations()` empty after settle, and
empty for infinite loops specifically); and end-state parity — geometry,
focus target, and accessible labels of drawer, toast, menu, accordion,
badge, and gallery match the full-motion run after its animations complete.

## 10. Showcase System/Reduce toggle spec

- **Control:** a two-option segmented control in the showcase chrome,
  labelled **System** / **Reduce** (Bangla label alongside, per showcase
  localisation). There is no Full option; the toggle can only add
  reduction.
- **Semantics:** System = components run with `motion="auto"` (OS decides).
  Reduce = `motion="reduce"` set on the preview root and forwarded to every
  component instance. If the OS already requests reduce, System and Reduce
  are visually identical and the control says so (a note under the control:
  system already reduces motion) rather than pretending a difference.
- **Persistence:** choice persists across showcase visits (localStorage)
  and is URL-overridable (`?motion=reduce` / `?motion=system`); URL wins
  over stored value for that visit. Precedence overall: explicit Reduce
  (toggle or URL) > OS reduce > full motion.
- **Live switching:** flipping the toggle applies immediately without
  reload; any in-flight animation cuts to its end state (the reset block
  removing transitions does this naturally). Open drawers/toasts stay open
  with identical geometry.
- **Motion preview:** the showcase includes a motion preview surface that
  exercises each pattern in section 6 (drawer, toast, badge pop, skeleton,
  spinner, accordion, menu, gallery settle, digit swap) so the toggle's
  effect is directly observable and the parity assertions have a target.
- **Showcase's own motion** obeys this spec: no smooth `scrollIntoView`
  (known defect, to fix), no animated anchor jumps, instant route swaps.

## 11. Low-end frame budget interface

The audience includes low-end Android devices; motion must degrade before
it janks.

### 11.1 Budget numbers

- Frame budget 16.7ms (60Hz). Library animation may consume at most ~2ms
  of main-thread time per frame; everything else is compositor work
  (transform/opacity only, section 4, is what makes this achievable).
- At most the concurrency of section 7; at most 2 composited layers
  promoted per animating surface. `will-change` is applied only during an
  active large-surface animation and removed on completion — never as a
  standing declaration, never on lists of cards.
- No animation may trigger layout or paint of a large surface per frame.
  If a pattern cannot meet this on a Moto G-class device, it degrades to
  its reduced form for that session (see 11.2) rather than shipping jank.

### 11.2 Degrade interface

Components do not sniff devices. The host page (or showcase) sets one
attribute on a root element, and components read it the same way they read
`motion`:

- `data-bz-perf="full"` (default/absent): this spec as written.
- `data-bz-perf="low"`: decorative class removed (hover lift, badge pop,
  digit swap, shimmer band, spinner rotation become their reduced forms);
  essential-feedback interpolation shortened one duration step (300->240,
  240->180, 180->120) but never removed, because arrival/departure feedback
  aids comprehension on exactly the devices where repaints are costly to
  misread. Concurrency budget halves: one large-surface, at most one
  small-element animation.
- `data-bz-perf="low"` never overrides reduced motion in the other
  direction: reduce still wins over everything. Perf degradation and
  motion reduction compose by taking the more reduced behaviour per
  pattern.
- How the host decides is the host's business (device memory, hardware
  concurrency, measured frame times, save-data signal); the library
  defines only the attribute contract and the per-pattern behaviour above.
  The library itself performs no fingerprinting and no runtime frame
  monitoring in v1 of this spec; if a future version adds measured
  auto-degrade, it may only move `full -> low`, never back up mid-session,
  and never touch the motion setting.
- Save-data / slow-connection tiers from the Phase 1 record compose the
  same way: shimmer and pulse are already static at those tiers, which
  this spec satisfies by treating data-saver as `data-bz-perf="low"` for
  decorative patterns.

### 11.3 What components must expose

- Honour `motion` (`auto`/`reduce`) and inherit `data-bz-perf` from the
  nearest ancestor that sets it.
- Use only the tokens of sections 2–3, so host-level token overrides (a
  host may set all duration tokens to `0ms` as a blunt instrument) work
  without component cooperation.
- Fire state-change events on state change, never on animation end, so
  hosts never wait on motion (animation-end is not part of any component
  contract).

## 12. Known defects this spec closes (from Phase 1)

- Showcase unconditional smooth `scrollIntoView` calls -> banned (9.3.6,
  section 10); instant jumps.
- Wishlist hover scale not reset under reduced -> hover-reset rule (9.2,
  9.3.5); image scale on hover additionally capped/banned by default (6.10).
- Drawer reduced coverage gaps -> trigger-parity validator (9.3.1) plus
  matrix parity assertions (9.4).
- No-op reduced blocks -> deleted; validator flags (9.3.8).
- Shimmer via background-position -> transform overlay, phase-locked,
  offscreen-paused (6.5).
- Skip-link animating `top` -> transform reveal (6.20).
- Timeline pulse -> deleted in both modes (section 1 bans); progress and
  spinner specs (6.13, 6.14) contain no pulse substitute.

## 13. Summary table

| Pattern | Enter | Exit | Properties | Reduced |
|---|---|---|---|---|
| Drawer/sheet | 300 enter-ease | 240 exit-ease | translate, scrim opacity | instant, same geometry/focus |
| Toast | 240 enter-ease, 12px | 180 exit-ease, 8px | translateY, opacity | instant, same lifetime/undo |
| Badge pop | 240 standard, scale 1.2 peak | (returns in same keyframes) | scale | no pop, count patches |
| Skeleton | 1400 linear loop, phase-locked | instant cut to content | overlay translateX | flat static blocks |
| Accordion | panel instant, content fade 180, chevron 180 | panel instant out | opacity, rotate | instant, chevron swapped |
| Menu/popover | 180 enter-ease, 4px, scale .98 | 120 exit-ease fade | translateY, scale, opacity | instant |
| Gallery settle | 240 enter-ease | — | track translateX | cut on release |
| Gallery zoom step | 240 enter-ease, anchored | 240 enter-ease | scale, origin anchor | instant step, anchor kept |
| Rail programmatic scroll | <=300 smooth | — | scroll position | instant scroll |
| Hover lift | 120 standard, -2px | 120 standard | translateY (+ instant shadow) | absent entirely |
| Press | 120 standard, scale .97 | 120 standard | scale, paint <=150 | paint instant, no scale |
| Switch/radio/checkbox | 180 standard | 120 exit-ease (radio) | translateX / scale / opacity | instant swap |
| Progress fill | 240 standard | — | scaleX, inline-start origin | instant exact value |
| Spinner | 900 linear loop | instant cut | rotate | static arc + status text |
| Countdown digit | 180 standard, 8px | same keyframes | translateY, opacity | text patches in place |
| Header compaction | 0 (instant) | 0 | class swap only | identical |
| Bottom-bar show/hide | 240 enter-ease | 240 exit-ease | translateY 100% | instant at same thresholds |
| Bottom-bar content swap | 0 (instant) | 0 | none | identical |
| Campaign dismiss | — | 180 exit-ease fade, then 1-frame reflow | opacity, translateY -8px | instant removal |
| Route transition | 0 (instant) | 0 | none | identical |
| Skip link | 120 enter-ease | instant | translateY | instant reveal |

All durations are token steps (0/120/180/240/300) collapsing to 0 under
reduce; all easings are the four tokens of section 3; all properties are
transform/opacity plus the section 4 exceptions. End states match across
modes for every row.
