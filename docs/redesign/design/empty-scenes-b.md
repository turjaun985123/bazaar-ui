# BazaarUI — Empty-State Scenes B

Seat 20, Phase 2 design. Design spec only; appliers copy the exact SVG
bodies below. Slice: `empty-reviews`, `empty-address`, `empty-payment`,
`empty-offline`, `empty-generic` (5 of the 11 closed `empty-` kinds).
Grounding: `research-integration.md` empty-states directive (11 kinds x
6 reasons; error never renders as confirmed emptiness; 120 viewBox
scenes from core-icon geometry; river teal on rice-paper tints; marigold
only as reviews star; dashed means missing thing or add-new affordance)
and `icon-geometry-logo.md` (stroke language, generic dashed-square
fallback section 8, star section 9.5, manifest/hash section 6.2).

## 0. Law for this slice

1. Zero emoji. Custom inline SVG only. No `<text>`, no letterforms, no
   taka glyph, no brand marks, no gradients, no filters, no shadows,
   no `<image>`, no `<use>`, no `<defs>`, no external assets.
2. Every scene is `viewBox="0 0 120 120"`. The bodies in section 3 are
   exact and canonical: appliers copy bytes, never redraw, never
   re-space coordinates. Any change is a manifest change (section 8).
3. **Dashed means missing.** A dashed stroke is the thing that is not
   there yet (no reviews, no saved address, no saved payment method,
   no connection, unknown thing). Solid strokes are present facts:
   the stage, the ground wave, the add affordance, the offline slash.
   Never dash a present fact; never solidify the missing thing to make
   the scene look "finished".
4. **Marigold appears in exactly one place in this slice:** the centre
   star fill of `empty-reviews` (`--bz-accent`). No marigold in
   address, payment, offline, generic, the error overlay, badges, or
   stage tints. The two flanking reviews stars are dashed outlines
   with no fill — they are the missing reviews.
5. Colour comes only from the token classes in section 2. No hex, no
   `rgb()`, no opacity below 1, no second tone faked by transparency
   inside a scene body.
6. Scenes are decorative. Meaning lives in the heading, cause sentence,
   and CTAs (four-slot copy formula). Aria rules: section 7.

## 1. Shared stage geometry

All scenes except `empty-generic` share one stage so the five read as
one family beside scenes A:

- **Tint disc:** `cx 60, cy 58, r 42`, fill `--bz-primary-soft`. It is
  the rice-paper/river tint field, never a meaning carrier: deleting
  it must not change what the scene says (greyscale/CVD law).
- **Ground wave:** the logo river wave, one solid stroke at y 102,
  amplitude 5, period 32 (`q8-5 16 0t16 0...`). It sits below the disc
  edge (disc bottom y 100) so the subject stands over the river, as in
  the logo mark. Wave length varies per scene only to clear badges.
- **Stroke:** `3.6` units everywhere (twice the 1.8 icon stroke on a
  5x canvas, so scenes read lighter than icons at the same rendered
  size), round caps, round joins. No other stroke width in a body.
- **Dash:** `stroke-dasharray: 7 6` for missing things. At the small
  size variant (72px, scale 0.6) a dash paints 4.2px with a 3.6px gap —
  still unmistakably dashed. `empty-generic` is the one exception
  (section 4).
- **Live area:** painted extent stays inside x 18..102, y 16..106.
  Nothing touches the 120 edge; padding is part of the scene and
  appliers add no compensating CSS padding.
- **Silhouette first:** each scene is nameable in pure black on white
  at 72px with the tint disc removed — three stars, a pin, a card, a
  slashed fan, a dashed square. No two share a silhouette class.

## 2. Token classes (exact CSS appliers ship)

Bodies carry classes only; this block is the single place tokens bind.
It lives once in `bz-empty-state`, not per scene.

```css
.bz-e-tint       { fill: var(--bz-primary-soft); }
.bz-e-line       { fill: none; stroke: var(--bz-primary-text);
                   stroke-width: 3.6; stroke-linecap: round;
                   stroke-linejoin: round; }
.bz-e-miss       { fill: none; stroke: var(--bz-border-strong);
                   stroke-width: 3.6; stroke-linecap: round;
                   stroke-linejoin: round; stroke-dasharray: 7 6; }
.bz-e-paper-line { fill: var(--bz-surface); stroke: var(--bz-primary-text);
                   stroke-width: 3.6; stroke-linecap: round;
                   stroke-linejoin: round; }
.bz-e-dot        { fill: var(--bz-primary-text); }
.bz-e-dot-miss   { fill: var(--bz-border-strong); }
.bz-e-star       { fill: var(--bz-accent); stroke: var(--bz-star-stroke);
                   stroke-width: 3.6; stroke-linecap: round;
                   stroke-linejoin: round; }
.bz-e-generic    { fill: none; stroke: var(--bz-border-strong);
                   stroke-width: 3.6; stroke-linecap: round;
                   stroke-linejoin: round; stroke-dasharray: 12 9; }
.bz-e-danger     { fill: var(--bz-danger); }
.bz-e-cross      { fill: none; stroke: var(--bz-on-danger);
                   stroke-width: 3.6; stroke-linecap: round; }
@media (forced-colors: active) {
  .bz-e-tint { fill: Canvas; }
  .bz-e-line, .bz-e-paper-line { stroke: CanvasText; }
  .bz-e-paper-line { fill: Canvas; }
  .bz-e-miss, .bz-e-generic { stroke: GrayText; }
  .bz-e-dot { fill: CanvasText; }
  .bz-e-dot-miss { fill: GrayText; }
  .bz-e-star { fill: Highlight; stroke: CanvasText; }
  .bz-e-danger { fill: CanvasText; }
  .bz-e-cross { stroke: Canvas; }
}
```

Token rationale: subject strokes `--bz-primary-text` (river teal, the
icon-on-light token, never `--bz-primary` as a stroke); missing things
`--bz-border-strong` (the empty-star stroke token — same "not filled
yet" meaning, and it holds 3:1+ on surface, muted, and tint); stage
`--bz-primary-soft`; badge discs `--bz-surface` so they knock out the
tint behind them; star fill `--bz-accent` with `--bz-star-stroke`
retained so the star edge carries the shape, per star law. Dark mode
needs no scene overrides: every token above is semantic and already
has a dark value. `forced-color-adjust: none` on a scene is banned.

Wrapper (generated by the component, identical for all five):

```html
<svg class="bz-empty-scene" viewBox="0 0 120 120" width="120" height="120"
     aria-hidden="true" focusable="false"><!-- exact body --></svg>
```

## 3. Exact SVG bodies

### 3.1 `empty-reviews` — no reviews yet

Three stars on one baseline: centre star solid marigold (the rating
the shopper is invited to give), flanking stars dashed and unfilled
(the reviews that do not exist). Two dashed lines below are the
missing review text. Star geometry is the section 9.5 icon star scaled
(outer:inner radius ratio preserved, top point up, round joins).

```svg
<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M35 41l2.6 7.4 7.9.2-6.2 4.8 2.2 7.5L35 56.5l-6.5 4.4 2.2-7.5-6.2-4.8 7.9-.2Z"/><path class="bz-e-miss" d="M85 41l2.6 7.4 7.9.2-6.2 4.8 2.2 7.5L85 56.5l-6.5 4.4 2.2-7.5-6.2-4.8 7.9-.2Z"/><path class="bz-e-star" d="M60 33l4.1 11.3 12.1.4-9.5 7.5 3.3 11.6L60 57l-10 6.8 3.3-11.6-9.5-7.5 12.1-.4Z"/><path class="bz-e-miss" d="M42 78h36M50 88h20"/><path class="bz-e-line" d="M28 102q8-5 16 0t16 0 16 0 16 0"/>
```

### 3.2 `empty-address` — no saved address

A dashed map pin (the missing saved place) with a dashed counter,
over the ground wave. The solid plus badge bottom-right is the
add-new affordance: solid because the action exists even though the
address does not. The badge is decoration, not a button; the real
"Add address" CTA sits below the copy.

```svg
<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M60 26c14 0 24 10 24 23 0 16-24 38-24 38S36 65 36 49c0-13 10-23 24-23Z"/><circle class="bz-e-miss" cx="60" cy="49" r="8"/><circle class="bz-e-paper-line" cx="88" cy="86" r="12"/><path class="bz-e-line" d="M88 79v14M81 86h14M24 102q8-5 16 0t16 0 16 0"/>
```

### 3.3 `empty-payment` — no saved payment method

A dashed landscape card (missing saved method): dashed stripe, dashed
chip, dashed number line — no digits, no letters, no brand imitation,
per payment-mark law. The overlapping coin disc is solid-rimmed paper
with a dashed inner ring: money exists, the saved method does not.
Chip sits at the physical card position; the scene never flips in RTL
(section 8).

```svg
<circle class="bz-e-tint" cx="60" cy="58" r="42"/><rect class="bz-e-miss" x="28" y="38" width="62" height="44" rx="10"/><path class="bz-e-miss" d="M28 53h62"/><rect class="bz-e-miss" x="39" y="63" width="15" height="11" rx="3"/><path class="bz-e-miss" d="M62 68.5h17"/><circle class="bz-e-paper-line" cx="86" cy="84" r="14"/><circle class="bz-e-miss" cx="86" cy="84" r="7"/><path class="bz-e-line" d="M24 102q8-5 16 0t16 0 16 0"/>
```

### 3.4 `empty-offline` — no connection

Three dashed broadcast arcs and a muted dot (the connection that is
not there), cut by one solid slash (the present fact of disconnection).
No danger colour: known-offline is a state, not an error. The danger
treatment is reserved for reason `error` (section 5).

```svg
<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M36 50a34 34 0 0 1 48 0M45 63a21 21 0 0 1 30 0M53 75a10 10 0 0 1 14 0"/><circle class="bz-e-dot-miss" cx="60" cy="85" r="4"/><path class="bz-e-line" d="M34 32L88 90M28 104q8-5 16 0t16 0 16 0 16 0"/>
```

### 3.5 `empty-generic` — unknown / unspecified emptiness

The section 8 generic fallback, enlarged: dashed rounded square with
a centre dot, and nothing else. No tint disc, no wave — see section 4
for the alignment contract.

```svg
<path class="bz-e-generic" d="M46 32h28a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14H46a14 14 0 0 1-14-14V46a14 14 0 0 1 14-14Z"/><circle class="bz-e-dot" cx="60" cy="60" r="5"/>
```

## 4. Generic fallback alignment

`empty-generic` is not a new drawing; it is the icon-geometry section 8
fallback (`generic`, 24 viewBox) scaled into the 120 canvas so an
unknown kind looks like the same "something belongs here" signal at
every size:

| Property        | Icon fallback (24)     | `empty-generic` (120)   |
|-----------------|------------------------|-------------------------|
| Square bounds   | 3.9..20.1 (16.2 wide)  | 32..88 (56 wide)        |
| Corner radius   | 3.6                    | 14 (ratio preserved)    |
| Centre          | (12, 12)               | (60, 60), exact canvas centre |
| Dot             | r 1.5, filled          | r 5, filled, same centre |
| Stroke          | 1.8                    | 3.6 (scene stroke, section 1) |
| Dash            | 3.4 / 2.6              | 12 / 9 (scaled, dash centred on each corner arc) |

Rules:

- The square is centred on (60, 60), not on the stage centre (60, 58)
  the other scenes use: it aligns with the icon fallback's optical
  centre, so swapping a 24px `generic` icon for the scene (or back)
  does not shift the glyph.
- No tint disc and no ground wave. The fallback must stay visually
  poorer than every real kind — its appearance in a showcase or a
  production surface is a bug signal (unknown kind key), never a
  deliberate design choice, exactly as for the icon fallback.
- Unknown, empty, or malformed `kind` on `bz-empty-state` renders
  `empty-generic`, never nothing and never a broken box. A known kind
  with reason `error` never renders plain `empty-generic` (section 5).

## 5. Error-reason treatment

The 6 reasons (first-run, cleared, no-match, unavailable, gated,
error) drive copy and recovery; the kind drives the scene. Reason
`error` means the system does not know whether the thing is empty —
so it must never render as confirmed emptiness. The scene alone cannot
carry that distinction (dashed already means "missing"), so error adds
a mandatory, shape-first overlay plus host framing:

**Exact overlay body** (appended after the scene body, same `<svg>`):

```svg
<circle class="bz-e-danger" cx="92" cy="28" r="14"/><path class="bz-e-cross" d="M87 23l10 10M97 23L87 33"/>
```

For `empty-generic` the badge centres on the square's top-right corner
instead: same two elements with `cx="88" cy="32"` and cross
`d="M83 27l10 10M93 27L83 37"`. No other positions exist.

Visual distinction, all four required together:

1. **Solid danger disc with a cross** (semantic shape law: danger =
   cross in disc), overlapping the scene's top-right. It is the only
   filled disc and the only danger colour in any empty scene, and it
   survives greyscale: filled disc + cross vs dashed outline.
2. **Solid host frame:** the empty-state container gains a
   `--bz-danger-tint` background and a 1px `--bz-danger-text` border
   (section/error surface treatment). Confirmed-empty states sit on
   the plain surface with no frame. Frame + badge together mean the
   distinction never rests on colour alone.
3. **Copy never claims emptiness:** heading states the failure ("We
   could not load your addresses"), never "No addresses yet"; cause
   sentence states effect and reference where one exists. The dashed
   subject now reads as "unknown", which is the truth.
4. **Recovery is retry-first:** primary CTA is Retry (or Check status
   where money/order state is unknown — never blind retry, never
   Add/Create as primary, since creating on top of an unknown state
   can duplicate). Secondary is the escape hatch. Never a dead end.

Further rules:

- `empty-offline` + reason `error` (load failed, cause unknown) gets
  the badge and frame. Known device-offline (reason unavailable, copy
  says so) gets neither: slash alone, retry on reconnect.
- The badge is never used for warnings, gated, or unavailable
  reasons; those keep the plain scene and carry their state in copy
  and CTA. Diluting the badge destroys the error signal.
- Marigold is still banned under error: `empty-reviews` + error keeps
  its one centre star (it is the kind marker) but gains badge + frame
  and retry copy; no extra marigold anywhere.
- Announcement follows error law, not empty law: the host uses its
  error summary/alert behaviour (assertive where the level demands,
  focus to summary at page level); the scene itself stays
  `aria-hidden` (section 7). A toast never carries this state.

## 6. Size variants

`size` on `bz-empty-state` is a closed set; the scene box is square
and the 120 viewBox scales uniformly. No fractional sizes, no
host-supplied pixel numbers, no `vector-effect` (stroke scales with
the scene — that is what keeps dash proportions honest).

| Size | Scene box | Use |
|------|-----------|-----|
| `sm` | 72 x 72   | sheet, drawer, card-section emptiness; beside-copy layouts |
| `md` | 120 x 120 | default; full-section and page emptiness |
| `lg` | 168 x 168 | hero/page-level first-run only, one per view |

- Below 72 the scene is banned: compact rows and inline states use the
  24px core icon companion (icon-geometry section 4), not a shrunk
  scene. At 72 the 3.6 stroke paints 2.16px and the 7/6 dash paints
  4.2/3.6px — both survive; at 48 they would not read as dashed.
- `lg` adds no detail. One body, all sizes; a detail that cannot
  survive `sm` is deleted from the master body, never swapped.
- Layout: scene centred above copy at `md`/`lg`; at `sm` it may sit
  inline-start of the copy in wide containers. Clear space around the
  scene box is at least 16px on all sides; CTAs never overlap the box.
- The error badge scales with the scene (it is inside the viewBox);
  the host frame does not.

## 7. Aria rules

- The `<svg>` is always `aria-hidden="true" focusable="false"`. No
  `<title>`, no `<desc>`, no `role="img"`, no `aria-label` on the
  scene, in every kind, reason, and size — including error. The
  heading (configurable level), cause sentence, and CTAs carry the
  full meaning; a screen reader must lose nothing by skipping the art.
- The scene is never focusable, never a link or button, and contains
  no interactive descendants. The address plus badge and payment coin
  are pictures of affordances, not controls.
- Live announcement is opt-in on the host (`bz-empty-state` contract):
  when emptiness appears after an action (cleared, no-match), the host
  announces heading + cause via its polite status region; first-run
  render on page load announces nothing. Reason `error` follows
  section 5 announcement law instead. The scene never carries
  `role="status"` or `aria-live` itself.
- Decorative does not mean optional to render: hiding the scene with
  CSS while keeping copy is a host layout choice only at `sm` in
  dense lists; the DOM contract (kind, reason, heading level) is
  unchanged.

## 8. Manifest

Entries follow icon-geometry section 6.2: `markup` is the inner body
only, normalised (trim, collapse whitespace) and SHA-256 hashed for
the CI drift check; the wrapper and token CSS are generated/shipped
once, so they cannot drift per scene. All five are `rtl: "keep"`
(symmetric subjects; payment chip is a physical card position, the
address badge and error badge stay physical top/bottom-right — badges
never mirror). No `-fill` variants exist for `empty-` keys.

| Key | viewBox | Elements | Body bytes | Budget | Marigold | RTL |
|-----|---------|----------|-----------:|-------:|----------|-----|
| `empty-reviews` | 0 0 120 120 | 6 | 482 | 520 | centre star only | keep |
| `empty-address` | 0 0 120 120 | 5 | 329 | 380 | no | keep |
| `empty-payment` | 0 0 120 120 | 8 | 430 | 470 | no | keep |
| `empty-offline` | 0 0 120 120 | 4 | 275 | 320 | no | keep |
| `empty-generic` | 0 0 120 120 | 2 | 172 | 220 | no | keep |
| error overlay (not a key) | — | 2 | 107 | 140 | no | keep |

Byte budgets: raw UTF-8 bytes of the exact body string as written in
section 3 (single line, no wrapper). Slice total 1,688 bytes against a
1,800 cap; with the overlay, 1,795 against 1,950. Budgets are ceilings
for manifest edits, not targets: a body that grows past budget needs a
design decision recorded here, and the hash change is the review
signal. Scenes embed only in `bz-empty-state` (all 11 kinds) — no
other component copies a scene body; other components link to an
empty state, they do not illustrate one.

## 9. Applier checklist

1. Copy the five bodies and the overlay byte-for-byte into the
   manifest/`bz-empty-state`; ship the section 2 CSS once.
2. Grep gate on scene markup: no emoji codepoints, no `<text>`, no
   `gradient`, no `filter`, no hex colours, no `stroke-width` other
   than the 3.6 in section 2, `--bz-accent` only in `.bz-e-star`.
3. Unknown kind renders `empty-generic`; test with a bogus kind.
4. Reason `error` renders badge + frame + retry copy for every kind,
   including generic (corner badge) and offline; screenshot the
   greyscale pair (confirmed vs error) — disc + cross + frame must
   read without colour.
5. Render all five at 72/120/168, light and dark, tint disc removed:
   silhouette naming test (section 1) passes at 72.
6. Screen reader pass: scene skipped entirely, heading/cause/CTA
   announce the state; error follows error announcement law.
