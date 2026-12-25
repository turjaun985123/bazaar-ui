# BazaarUI Typography System

Phase 2 design specification, seat 5 of 100. Status: design spec only.
No product code is changed by this document. Appliers implement it in
Phase 3; where this spec and current component CSS disagree, this spec
wins and the difference is listed in section 15 as migration work.

Source record: `docs/redesign/research-integration.md` — typography
directive (batch 5), Bangla i18n readiness and price presentation
(batch 6/7), bottom-nav label floor, low-end font section, accessible
name rules, and the emoji/text-glyph audit allowlist (taka sign is the
one currency glyph permitted, in currency contexts only).

## 0. Laws (non-negotiable, inherited)

1. Zero emoji anywhere, including specimens and demo copy. Icons are
   custom inline SVG. The taka sign is a currency glyph, not an icon,
   and appears only inside the taka span defined in section 7.3.
2. No external fonts, ever. No `@font-face`, no font CDN, no preload,
   no subset webfont shipped by the library or the showcase. Zero font
   bytes on the wire; zero font-swap layout shift. This is also the
   low-end-device rule: typography must cost nothing on slow 3G.
3. System stacks only, with Bangla faces appended always:
   `Noto Sans Bengali`, then `Hind Siliguri`, placed after `Roboto`.
   Appending is structural (section 1.2), so a host font override
   cannot accidentally drop Bangla coverage.
4. Weights 400–700 only, from the discrete set {400, 500, 600, 700}.
   No 300, no 650, no 800, no 900, no variable-font weight outside
   that set.
5. Form text is at least 16px (1rem) at default root size: every
   input, select, textarea, search field, OTP box, coupon field,
   phone field, and quantity input. This prevents focus auto-zoom on
   mobile Safari and is a legibility floor, not a style choice.
6. Tabular numerals for prices, totals, countdowns, OTP, and
   quantities (section 2).
7. The taka glyph is always wrapped in its own span (section 7.3).
8. Bangla gets its own line-height table (section 4). Latin
   line-heights clip Bangla ascenders, descenders, and conjuncts.
9. No letter-spacing and no uppercase transform ever touches Bangla
   (or Arabic-script) text. Tracking breaks the matra and conjunct
   shaping; Bangla has no case to transform.
10. Truncation is grapheme-safe (section 9). Never slice a string by
    code unit, code point count, or byte count for display.

## 1. Font stacks

### 1.1 Sans stack (the only UI stack)

```css
font-family:
  var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto),
  "Noto Sans Bengali", "Hind Siliguri",
  "Noto Sans", Arial, sans-serif;
```

Rationale per position:

| Position | Face | Why |
|---|---|---|
| 1 | `system-ui` | Native UI face: San Francisco on Apple, Roboto-class on Android, Segoe-class on Windows. Zero bytes, matches the OS. |
| 2 | `-apple-system` | Older Safari that does not resolve `system-ui` in shadow roots. |
| 3 | `"Segoe UI"` | Windows fallback when `system-ui` is unavailable. |
| 4 | `Roboto` | Android/Linux named face; the anchor after which Bangla faces are appended. |
| 5 | `"Noto Sans Bengali"` | First Bangla face. Ships on most Android devices sold in Bangladesh; the reference Bangla face for line-height metrics in section 4. |
| 6 | `"Hind Siliguri"` | Second Bangla face, common on Bangladeshi devices and Linux installs; slightly narrower, still inside the section 4 line-height box. |
| 7 | `"Noto Sans"` | Broad-coverage Latin/other-script fallback on Linux. |
| 8 | `Arial`, `sans-serif` | Last-resort Latin and the generic. The generic is last so it can never shadow the named Bangla faces for Bengali code points. |

Notes:

- There is no serif stack. BazaarUI has no editorial surface that
  needs one; adding one invites inconsistent Bangla serif coverage.
  Legal/long-form text uses the sans stack at `body` size.
- There is no display/brand stack. Brand wordmarks are SVG or set in
  the sans stack at weight 700 with Latin tracking (section 6).
- `font-optical-sizing: auto` is permitted (system-ui variable faces
  use it); it must never be combined with a weight outside 400–700.
- `-webkit-font-smoothing: antialiased` is permitted on the showcase
  shell only, never inside components: it thins Bangla strokes on
  low-DPI Android screens where components actually run.
- `text-size-adjust: 100%` on every component root, so mobile
  browsers do not inflate text unpredictably in landscape.

### 1.2 Host override contract (`--bz-font`)

The construction in 1.1 is deliberate: the Bangla faces sit **outside**
the `var()`. If a host sets `--bz-font: "Inter"` the resolved list is
still `Inter, "Noto Sans Bengali", "Hind Siliguri", ...`, so Bangla
coverage survives any host override. Rules for hosts, stated in the
README and showcase:

- Set `--bz-font` to a family list **without** a trailing generic
  (`sans-serif`); a generic inside the variable would resolve before
  the appended Bangla faces for code points the generic covers, and
  the guarantee weakens to per-glyph fallback.
- A host-supplied webfont is the host's own cost and risk; the library
  never loads one and the showcase never demos one. If a host loads
  one anyway, the documented ceiling is: subset to Latin + Bengali,
  `font-display: swap`, and the section 4 line-height box must still
  hold with the fallback face, because first paint uses the fallback.
- `--bz-font` is one of only three typography host tokens (section
  3.1). Hosts cannot override individual role sizes; that is what
  keeps 32 components looking like one system.

### 1.3 Mono stack (codes and IDs only)

```css
font-family:
  var(--bz-font-mono, ui-monospace, "SF Mono", "Cascadia Mono",
      Consolas, "Roboto Mono", "Noto Sans Mono"),
  "Noto Sans Bengali", "Hind Siliguri", monospace;
```

Mono is permitted for exactly these content types, and nothing else:

- Order IDs, tracking IDs, transaction references.
- Coupon/voucher codes (the code itself, not its description).
- SKUs and variant codes in seller/technical contexts.

Mono is **banned** for prices, totals, OTP digits, phone numbers,
quantities, and countdowns. Those use the sans stack with tabular
numerals (section 2): they are amounts and codes a buyer reads aloud
or compares, and tabular sans matches the surrounding UI. Mono sizing:
`0.875em` relative to context (mono faces run wide), weight 400 or
600, Latin letter-spacing `0.02em`, `word-break: break-all` permitted
here and only here (IDs are not words; section 9.4).

### 1.4 What happens when no Bangla face exists

On a device with neither Noto Sans Bengali nor Hind Siliguri, Bengali
code points fall through to `Noto Sans`, then the generic, then the
platform's last-resort font. Text still renders (possibly in a
mismatched face) — it never renders as boxes if the OS has any
Bengali coverage, and the library never downloads a face to fix it.
The showcase specimen page must state this honestly rather than
masking it with a webfont (section 13).

## 2. Numerals: tabular handling

### 2.1 The rule

```css
font-variant-numeric: tabular-nums;
```

applied to every element that shows: a price, a reference price, a
total/subtotal/fee row, a percent chip, a countdown, an OTP digit, a
quantity, a rating numeral, a stock count, a badge count, a page
number, a phone number, and any column of figures. In practice this
is almost every number in the library, so appliers set it once on the
component root and opt out only for numbers inside prose sentences
(for example a review body), where proportional figures read better:

```css
:host { font-variant-numeric: tabular-nums; }
.prose { font-variant-numeric: normal; }
```

`font-feature-settings: "tnum" 1` is not used alongside it; the
variant property is the single mechanism, so the two cannot drift.

### 2.2 Slashed zero

`font-variant-numeric: tabular-nums slashed-zero` for OTP digits and
mono codes/IDs only, where 0/O confusion costs a failed verification.
Never for prices or quantities; a slashed zero in money reads as an
error state.

### 2.3 Bengali digits and the limits of tabular

Numeral system is decoupled from language (Phase 1 ruling, ratified
here): default is Latin digits for price, OTP, phone, and order IDs;
Bengali digits for prose counts and dates when the host selects
`numerals=beng`. Either system may be selected for either surface by
the host, so layout must survive both.

- Noto Sans Bengali and Hind Siliguri do not guarantee tabular
  Bengali digits. Therefore tabular alignment is never the only
  alignment mechanism: amount columns also use `text-align: end`,
  reserved sign space (section 7.4), and `min-width` in `ch` on
  fixed-slot numerals (OTP boxes, countdown segments, quantity
  value, badge count).
- Digit-width change when toggling numerals must not move adjacent
  controls. Countdown segments, OTP boxes, and the quantity value
  reserve their box by `min-width`/`ch`, not by content width.
- Lakh grouping (1,23,456) applies in both numeral systems; grouping
  separators are part of the formatted string, never CSS.

### 2.4 Lining figures

Default lining figures everywhere. Old-style figures are banned:
they sit badly next to the taka sign and in amount columns.

## 3. Type scale

### 3.1 Tokens

Host-themable typography tokens (semantic tier, three only, inside
the Phase 1 semantic-token cap):

| Token | Default | Meaning |
|---|---|---|
| `--bz-font` | unset (stack in 1.1) | Sans family list override, Bangla faces still appended. |
| `--bz-font-mono` | unset (stack in 1.3) | Mono family list override. |
| `--bz-type-scale` | `1` | Host density multiplier, clamped by components to `0.875`–`1.25`. Multiplies role sizes via the private aliases below. Never multiplies the 1rem form-text floor or the 0.6875rem label floor downward (section 3.3). |

Role sizes are **spec constants**, not host tokens. Each component
declares private aliases in its alias block for the roles it uses,
for example:

```css
:host {
  --_text-body: calc(0.9375rem * var(--bz-type-scale, 1));
  --_text-price-card: calc(1.125rem * var(--bz-type-scale, 1));
}
```

All sizes are in `rem`. Pixel values below assume the default 16px
root and are given for design review only; appliers write `rem`.
No component sets `font-size` in `px`, `pt`, or viewport units, and
no component sets the root font size. `em` is permitted only for the
taka span (0.82em), mono-in-context (0.875em), and superscript-style
unit labels, where relative-to-parent is the point.

### 3.2 The scale

Line-height columns: Latin default, and Bangla (`:lang(bn)`) from
section 4. Weight is the default for the role; section 5 governs
deviation.

| Role token | Size | px | LH Latin | LH Bangla | Weight | Used for |
|---|---|---|---|---|---|---|
| `display` | 2rem | 32 | 1.15 | 1.30 | 700 | Campaign hero headline, empty-state headline on wide containers. One per view. |
| `display-sm` | 1.75rem | 28 | 1.18 | 1.32 | 700 | Hero headline in narrow container, price-detail amount is separate (section 7). |
| `h1` | 1.5rem | 24 | 1.25 | 1.40 | 700 | Page/product title on detail, drawer/sheet title on wide containers. |
| `h2` | 1.25rem | 20 | 1.30 | 1.45 | 700 | Section heading, drawer/sheet title default, summary heading. |
| `h3` | 1.125rem | 18 | 1.35 | 1.50 | 600 | Card-group heading, seller name on seller card, dialog title small. |
| `title` | 1rem | 16 | 1.40 | 1.55 | 600 | Product name on detail-adjacent lists, cart line name, list row primary text. |
| `body` | 0.9375rem | 15 | 1.50 | 1.65 | 400 | Default UI text: descriptions, review body, delivery promise, form help that is primary. |
| `body-strong` | 0.9375rem | 15 | 1.50 | 1.65 | 600 | Emphasis inside body, summary row labels that carry the row. |
| `body-sm` | 0.875rem | 14 | 1.50 | 1.65 | 400 | Secondary prose, variant text, seller meta, footer links. |
| `small` | 0.8125rem | 13 | 1.45 | 1.60 | 400 | Meta lines: rating meta, stock note, timestamp, unit price. |
| `caption` | 0.75rem | 12 | 1.40 | 1.55 | 400 | Disclosure lines, legal microcopy, image captions. Smallest prose size. |
| `label` | 0.875rem | 14 | 1.40 | 1.55 | 600 | Form labels, field group headings, tab labels. |
| `label-sm` | 0.75rem | 12 | 1.35 | 1.50 | 600 | Overline/eyebrow (Latin uppercase rules, section 6), table column heads. |
| `button` | 0.9375rem | 15 | 1.25 | 1.45 | 600 | Default button and chip-action text. |
| `button-lg` | 1rem | 16 | 1.25 | 1.45 | 600 | Primary CTA: add to cart, place order, pay. |
| `button-sm` | 0.875rem | 14 | 1.30 | 1.50 | 600 | Compact buttons inside cards/toolbars. Still a 44px target; only the text shrinks. |
| `input` | 1rem | 16 | 1.40 | 1.55 | 400 | Every form control's entered text and placeholder. Floor, see 3.3. |
| `badge` | 0.6875rem | 11 | 1.30 | 1.45 | 700 | Count badges, sponsored label, status pill text. Floor, see 3.3. |
| `nav-label` | 0.6875rem | 11 | 1.30 | 1.45 | 600 | Bottom-nav and header-action labels. Floor, see 4.3. |
| `countdown` | 1rem | 16 | 1.20 | 1.20 | 700 | Flash-sale countdown digits (tabular, section 2). Digits only, so one LH. |
| `otp-digit` | 1.25rem | 20 | 1.20 | 1.20 | 600 | OTP box digit (tabular + slashed zero). |
| `qty` | 0.9375rem | 15 | 1.30 | 1.30 | 600 | Quantity stepper value (tabular). |

Price roles are specified with the price hierarchy in section 7.2
and are part of this scale; they are not free sizes.

Rules of use:

- A component uses the nearest role; inventing an intermediate size
  (0.9rem, 15.5px, 13.5px — all present in current code) is a
  validator failure (section 14).
- Heading role is chosen by visual hierarchy, heading **level**
  (`h1`–`h6`) by document outline. They are independent: a visually
  `h3`-sized heading may be an `h2` element. Never pick the element
  for its size, and never rely on UA heading sizes — every heading
  gets an explicit role.
- `display` and `display-sm` are for campaign/hero surfaces only,
  never for prices, product names, or prices dressed as headlines.
- Body text never goes below `caption` (0.75rem). If copy does not
  fit at caption, the copy or the layout is wrong, not the size.

### 3.3 Floors that `--bz-type-scale` and zoom cannot break downward

- Form text: `max(1rem, calc(1rem * var(--bz-type-scale, 1)))`.
  A host density scale below 1 must not reintroduce focus auto-zoom.
- Label floor: `badge` and `nav-label` are
  `max(0.6875rem, calc(0.6875rem * var(--bz-type-scale, 1)))`.
  0.6875rem is 11px at default root — the Phase 1 bottom-nav floor,
  expressed in rem so user text scaling still grows it.
- Caption prose floor: 0.75rem, same `max()` treatment.
- The scale clamp (0.875–1.25) is applied where the alias is
  computed, using `clamp()` around the host value, so an out-of-range
  host value degrades to the nearest bound instead of breaking
  layout.

## 4. Bangla line-height and minimum sizes

### 4.1 Why Bangla needs more line-height

Bengali script stacks marks above the matra (headline stroke) and
below the baseline, and conjuncts stack vertically. At Latin
line-heights (1.2–1.35 for headings), adjacent lines collide or clip
in fixed-height boxes, and Hind Siliguri's taller ascenders clip
first. The Bangla column in section 3.2 adds roughly +0.15 to every
prose/heading role. These values are the contract; appliers do not
tune per component.

### 4.2 How the Bangla column is selected

- The resolved locale sets `lang` on the component root container
  (Phase 1 i18n contract). Components select Bangla metrics with
  `:lang(bn)` on their internal elements, which matches through the
  shadow boundary from the root container's `lang`.
- Mixed content: a Bangla product name inside an English UI still
  needs Bangla line-height. Host-supplied strings that are known
  Bangla carry `lang="bn"` on their element where the component
  knows the field's language; where it does not know, the reserved
  box rule (4.4) protects fixed-height chrome, and prose containers
  use the larger of the two line-heights when the container can hold
  either language (product name, review body, seller name). In
  practice: name/title containers always reserve the Bangla
  line-height box; pure-UI chrome (buttons, tabs) follows `:lang`.
- `lang` is also what stops letter-spacing/uppercase (section 6) and
  enables correct hyphenation behaviour (section 9.4), so setting it
  is never optional decoration.

### 4.3 Bangla minimum sizes

Bangla glyphs are denser than Latin at the same nominal size;
conjuncts become illegible sooner as size drops.

| Surface | Latin | Bangla | Rule |
|---|---|---|---|
| Bottom-nav label | 0.6875rem (11px) | 0.75rem (12px) | Floor is 0.6875rem for both; Bangla default is one step up. Canonical short Bangla labels are designed against a 320px viewport at 0.75rem; if a label does not fit, shorten the label, never the size below 0.6875rem. |
| Badge / status pill | 0.6875rem | 0.75rem | Same reasoning; count-only badges (digits) may stay 0.6875rem in either language. |
| Caption prose | 0.75rem | 0.8125rem (`small`) | Bangla disclosure/legal text is set at `small`, not `caption`. Disclosure minimum from Phase 1 (12px, full text colour) is a floor, not a target. |
| Button text | per role | per role, LH 1.45–1.50 | Size unchanged; the taller line-height box is reserved in both languages (4.4). |
| Form label | 0.875rem | 0.875rem | Unchanged; LH 1.55. |
| Input text | 1rem | 1rem | Unchanged; the 16px floor already serves Bangla. |

### 4.4 Reserved Bangla box in fixed chrome

Any element with a fixed or minimum height whose label can be Bangla
— bottom-nav item, button, chip, tab, segmented control, badge —
reserves the Bangla line-height box **in both languages**:
`min-height` is computed from the Bangla LH (for example a button:
`calc(1rem * 1.45)` of text box plus padding), so switching language
never changes chrome height, moves content, or clips. The bar grows
with text scaling (section 10); it is never a fixed pixel height.

### 4.5 Weight interaction

Many Bangla system faces ship only 400 and 700. Requesting 500 or
600 may resolve to 700 or to a synthesized intermediate, depending on
platform. Therefore:

- Bangla headings and prices use 700 where Latin uses 600, if the
  distinction carries hierarchy (price vs reference, active vs
  inactive nav). Hierarchy must not depend on a 500-vs-600 difference
  in Bangla.
- Active bottom-nav state is pill + filled icon + weight (Phase 1);
  in Bangla the weight step is 400 to 700 so it survives face
  substitution.
- `font-synthesis: weight` stays at its default (allowed) so a
  missing 600 does not silently render as 400; synthesized oblique is
  never used for Bangla emphasis (section 5.3).

## 5. Weight usage

### 5.1 The set and what each weight means

| Weight | Meaning | Typical use |
|---|---|---|
| 400 | Reading text | Body, input text, summary rows, reference price, meta. |
| 500 | Latin-only soft emphasis | Secondary heading in Latin UI where 600 is too loud. Never load-bearing for hierarchy; never required in Bangla. |
| 600 | Interactive / structural emphasis | Buttons, labels, titles, active states, quantity, OTP. |
| 700 | Maximum emphasis | Headings h1/h2/display, prices, badges, countdown. Nothing is bolder than a price or a heading. |

### 5.2 Rules

- No weight above 700 anywhere, including brand wordmark and hero.
  Current code's 800 (product-card price, market-header brand) is
  migration work: emphasis comes from size and position, not from
  extra-black weights that Bangla faces cannot match.
- No weight below 400. Light weights fail on low-end screens and in
  Bangla faces that do not ship them.
- One weight step per hierarchy level. Do not stack size + weight +
  colour all at maximum for the same element (the price rules in
  section 7 are the worked example).
- `b`/`strong` inside prose map to 600 (body) — the UA default 700
  inside 15px body text shouts; components set
  `strong { font-weight: 600 }` in prose containers. In headings and
  prices, `strong` inherits (already 700).
- Disabled text keeps its weight; disability is shown by colour role
  and state, never by thinning.

### 5.3 Italic

- Italic is permitted only for Latin prose emphasis (a quoted review
  excerpt, a book title in a product name is host content and passes
  through untouched).
- Bangla emphasis is weight 600/700, never oblique: system Bangla
  faces have no true italic and synthesized oblique shears conjuncts.
  Components set `:lang(bn) em, :lang(bn) i { font-style: normal;
  font-weight: 600; }` in prose containers.
- Prices, labels, buttons, and chrome are never italic in any
  language.

## 6. Letter-spacing and case

### 6.1 Latin tracking table

| Role | Letter-spacing |
|---|---|
| `display`, `display-sm` | `-0.02em` |
| `h1` | `-0.015em` |
| `h2` | `-0.01em` |
| `h3`, `title` | `-0.005em` |
| `body`, `body-sm`, `small`, `caption`, `input` | `0` |
| `label` | `0` |
| `label-sm` overline (Latin only) | `+0.06em` with uppercase, see 6.2 |
| `button`, `button-lg`, `button-sm` | `+0.01em` |
| `badge`, `nav-label` | `+0.02em` |
| Prices, totals, countdown, OTP, quantity | `0` (tabular figures already carry their spacing) |
| Mono codes/IDs | `+0.02em` |

Negative tracking is a Latin display device; it tightens large Latin
headlines. It is never applied at body sizes.

### 6.2 Bangla and mixed content: tracking and case are off

```css
:lang(bn), :lang(ar), :lang(ur) {
  letter-spacing: 0;
  text-transform: none;
}
```

- This reset is mandatory in every component that sets any
  letter-spacing or text-transform, and it must win over the Latin
  rule (order and specificity are the applier's responsibility;
  validator checks presence, section 14).
- Uppercase transform is permitted only on pure-Latin `label-sm`
  overlines and Latin badge text whose string comes from the
  component's own catalog with `lang="en"` semantics. It is banned
  on: host/user content (product names, seller names, review text),
  any string that can contain Bangla, prices, and button labels
  (sentence case buttons read faster and survive translation).
- A Latin fragment inside a Bangla label (a brand name in a Bangla
  sentence) inherits tracking 0 and no transform. The label is
  Bangla; the fragment does not get Latin display treatment.
- All-caps Latin overlines keep their accessible name in normal case:
  the catalog string is stored sentence-case and transformed by CSS
  only, so screen readers do not spell it letter by letter.

## 7. Price typography

Price grammar, reference-kind rules, percent flooring, and honesty
rules are Phase 1 price-presentation law; this section is only how
prices are **set in type**. One grammar, replicated identically on
every surface.

### 7.1 Colour and weight law

- Price is always `--bz-text` (full text colour), weight at most
  700. Never primary/teal, never sale colour, never muted. Current
  product-card price in `--bz-primary` at weight 800 is migration
  work. Hierarchy is size and position.
- Exactly one sale-coloured element per card (Phase 1): the percent
  chip **or** the save line, never both, and never the price itself.
- Reference price is `--bz-text-muted`, weight 400, with its label
  (was / MRP / lowest-30d wording per reference-kind) at `small` or
  `caption` in the same muted role. Strikethrough is used only where
  Phase 1 permits (MRP struck and labelled; lowest-30d reference is
  not struck into a fake was-price).

### 7.2 Price size hierarchy by surface

| Surface | Price role | Size | Weight | Reference | Percent chip / save |
|---|---|---|---|---|---|
| Product card (grid) | `price-card` | 1.125rem (18px) | 700 | 0.875rem, muted, struck only if MRP | Chip only: 0.75rem, 700, sale fill/on-sale text. No save-amount line on card. |
| Product card (list/rail wide) | `price-card-lg` | 1.25rem (20px) | 700 | 0.9375rem | Chip 0.75rem. |
| Product detail (buy box) | `price-detail` | 1.75rem (28px) | 700 | 1rem, muted, with kind label at 0.8125rem | Save line leads: amount at 0.9375rem 600 sale-text, percent in same line; chip not repeated. |
| Sticky buy bar | `price-bar` | 1.125rem (18px) | 700 | 0.8125rem muted, single line | Percent text 0.8125rem 600 sale-text, no chip (space). |
| Cart line item | `price-line` | 1rem (16px) | 700 | Unit price 0.8125rem muted above/below | No chip, no percent. Amount rows only. |
| Cart drawer subtotal | `price-subtotal` | 1.125rem (18px) | 700 | n/a | Label `body` 400, "before delivery" qualifier `small` muted. |
| Price summary rows | `price-row` | 0.9375rem (15px) | 400 (600 for discount row amount) | n/a | Row label `body`; discount amount sale-text only if it is the one sale element in the summary block. |
| Price summary total | `price-total` | 1.25rem (20px) | 700 | n/a | Label `body-strong`. Tax-state line `caption` muted under total. |
| Order confirmation / tracking total | `price-total` | 1.25rem (20px) | 700 | n/a | Same as summary total; consistency is trust. |
| EMI line (detail only) | `price-emi` | 0.9375rem (15px) | 600 | Total payable and extra cost at `small` in same block | Never larger than `price-detail`; never on card. |
| Unit price (grocery) | `price-unit` | 0.8125rem (13px) | 400, muted | n/a | Canonical denominator always shown; variable-weight estimate inverts per Phase 1 (range becomes the large figure at `price-card`). |

Line-heights: price roles use LH 1.20 Latin / 1.35 Bangla-label
context (digits themselves are Latin or Bengali figures; the Bangla
value applies when the surrounding label is Bangla so the row box
matches section 4.4). Reference and chip: LH 1.30 / 1.45.

### 7.3 The taka span

```html
<span class="bz-amount"><span class="bz-taka" aria-hidden="true">৳</span>1,23,456</span>
```

- The glyph lives in its own span, always. Never a bare text node,
  never part of the formatted number string, never an icon.
- Span styling: `font-size: 0.82em; font-weight: inherit;
  color: inherit; margin-inline-end: 0.06em;` Baseline-aligned,
  never superscript, never raised. The 0.82em keeps the glyph from
  overpowering the figures (it is a tall glyph in Noto Sans
  Bengali); the effective size must never fall below 0.6875rem, so
  in `badge`-sized contexts the span is `1em`.
- No literal space between symbol and figures (Phase 1: symbol
  prefix, no space). The 0.06em margin is optical, not a space
  character, and does not appear in copied text or accessible names.
- The whole amount is bidi-isolated (`<bdi>` or
  `unicode-bidi: isolate` on `.bz-amount`) and `white-space: nowrap`.
  An amount never breaks across lines; if it does not fit, the
  layout wraps around it (section 9.3).
- `aria-hidden="true"` on the glyph span; the accessible name spells
  the currency word (section 11). Copy-paste of a price yields the
  glyph plus figures, which is correct.
- The glyph inherits the stack, so it renders from Noto Sans Bengali
  or Hind Siliguri when present. It is never replaced by the letters
  "Tk" or "BDT" in visual text; those belong to accessible names and
  to contexts the host explicitly labels as code/currency-code.

### 7.4 Amount columns

- Tabular numerals (section 2), `text-align: end` in summary/cart
  columns, decimal consistency per column (whole taka no decimals;
  if any row in the column has poisha, every row shows two decimals).
- Sign column reserved: discount/negative rows reserve the width of
  the minus sign in every row of the column (a fixed `1ch` sign slot
  or equivalent padding), so figures do not shift between rows.
  The minus is U+2212, not a hyphen.
- Percent chip text is tabular too: `-23%` with the minus sign, the
  floored integer percent, no decimal, no space before `%`. In
  Bangla-numeral mode the digits and percent sign follow the
  selected numeral system; the chip's accessible name spells
  "percent" (section 11).

## 8. Text colour roles (interface)

Colour values belong to the colour seat; typography defines which
role each text element takes and the contrast each pairing must meet.
Components consume semantic tokens only; no raw hex in type rules.

| Role token | Applied to | Must meet |
|---|---|---|
| `--bz-text` | Body, headings, prices, input text, labels, button text on surface. | 4.5:1 on `--bz-surface` and `--bz-surface-muted`. |
| `--bz-text-muted` | Secondary prose, meta, reference price, placeholder, timestamps, captions. | 4.5:1 on both surfaces. Muted means quieter, not unreadable; muted-on-muted-surface is a known Phase 1 failure pair and is in the CI matrix. |
| `--bz-text-disabled` | Disabled control labels only. | Exempt from 4.5:1 by WCAG, but never used for information a buyer needs (a disabled reason is shown in `--bz-text-muted` beside the control). |
| `--bz-on-primary` | Text on primary fill (primary CTA). | 4.5:1 on `--bz-primary` fill. |
| `--bz-on-sale` | Percent chip text on sale fill. | 4.5:1 on sale fill at 0.75rem bold — small text, no large-text allowance. |
| `--bz-sale-text` | Save line, discount amount, percent text where no chip. | 4.5:1 on surface; distinct from danger (Phase 1 colour law). |
| `--bz-danger-text` / `--bz-success-text` / `--bz-warning-text` | Error, success, warning **text** (form errors, stock states). Text variants are darker than their fills; fill tokens are never used as text colour. | 4.5:1 on surface and on their own soft tint. |
| `--bz-link` | Inline links in prose. | 4.5:1 on surface, plus underline in prose (colour is never the only cue). Standalone nav/action links may omit underline where position and label make the affordance clear. |
| `--bz-placeholder` | Input placeholder. | Same value class as `--bz-text-muted`, 4.5:1. Placeholder is never the label; every field has a visible `label`-role label. |

Rules:

- Opacity is banned as a muting mechanism for text. `opacity: 0.6`
  on text breaks contrast unpredictably over tints and images; use
  the muted token. Sole exception: the disabled state of a whole
  control may use opacity on the control **in addition to** the
  disabled text token, never instead of it.
- Text over imagery (campaign hero) sits on a scrim/solid panel from
  the colour system, never directly on a photo with a text-shadow
  doing the contrast work. `text-shadow` for legibility is banned.
- Forced-colors mode: text roles map to system colours (`CanvasText`,
  `GrayText` for disabled, `LinkText`, `ButtonText`/`ButtonFace`);
  price/reference distinction must survive without colour — it does,
  by size, weight, label, and strikethrough where permitted.
- Selection colour, caret colour: caret inherits text colour;
  `::selection` uses primary-soft with `--bz-text`, checked in the
  contrast matrix like any other pair.

## 9. Truncation and wrapping

### 9.1 Grapheme safety

- CSS ellipsis (`text-overflow: ellipsis`, `-webkit-line-clamp`) is
  grapheme-safe in browsers and is the preferred truncation
  mechanism: the browser will not split a conjunct or a ZWJ sequence
  to place the ellipsis.
- JavaScript truncation, where unavoidable (for example composing a
  visually-hidden string), uses `Intl.Segmenter` with
  `granularity: "grapheme"` and cuts on segment boundaries only.
  Fallback when `Intl.Segmenter` is unavailable: do not truncate in
  JS at all; let CSS do it. `String.slice`, `.substring`, and
  length-based cuts on display strings are validator failures.
- The ellipsis character is U+2026, supplied by CSS, never appended
  to the underlying string. The full string remains in the DOM and
  in the accessible name (9.2).
- Truncation never removes the distinguishing part of a name by
  design: where a catalog is known to share long prefixes (size or
  variant at the end), the variant is a separate element, not part
  of the truncated name string.

### 9.2 Per-surface rules

| Surface | Rule |
|---|---|
| Product name, card | 2-line clamp (`line-clamp: 2`), reserved height = 2 × Bangla LH box so cards in a row align in either language. `title` role on wide cards, `body-strong` size (0.9375rem) on narrow 2-column cards. Full name is the link's accessible name. |
| Product name, detail | No clamp. Wraps fully at `h1`. A buyer deciding must see the whole name. |
| Product name, cart line | 2-line clamp at `title` size, reserved 2-line box. |
| Seller name, card | 1-line ellipsis at `body-sm`, `min-width: 0` in its flex row, verified badge (SVG) never truncated away — the name shrinks, the badge does not. Full name in accessible name. |
| Seller name, seller card/header | No clamp up to 2 lines, then clamp 2. |
| Breadcrumb | Middle crumbs ellipsis at max-width; first and current crumb wrap or shrink last. Current crumb never truncated below recognisability: it may take 2 lines. |
| Button label | Never ellipsis. Wraps to 2 lines maximum by copy design; the button grows (min-height, section 4.4). Primary CTA copy is short enough in both languages by catalog design. |
| Chip / tab / category label | `white-space: nowrap` inside the chip; the chip row wraps or scrolls. A chip label is never cut. |
| Badge count | Visual cap `99+`, tabular, accessible name exact (Phase 1). |
| Toast / banner text | Wraps fully; duration scales with grapheme count (Phase 1), so long Bangla text is not truncated to fit a timer. |
| Address / order summary lines | Wrap fully. Addresses are never truncated anywhere in checkout or confirmation. |
| Review body | Clamp only behind an explicit expand control, with the full text in the DOM; clamp 4 lines at `body`. |

`title` attribute is never the sole carrier of a truncated string:
it is unreachable on touch and unreliable for screen readers. The
full string is in the accessible name; `title` may be added as a
pointer-user nicety with the identical string.

### 9.3 Wrapping rules

- Amounts, percent chips, countdown, OTP group, quantity stepper
  value, and phone numbers: `nowrap` as units. The layout wraps
  around them; they never break internally.
- Price block on card: price, reference, and chip are separate
  inline units in a wrapping flex row (`flex-wrap: wrap`,
  `align-items: baseline`, gap `0.375rem` column / `0.125rem` row).
  At narrow widths the reference wraps below the price; the price
  itself never shrinks below its role size to fit.
- Summary rows: label wraps, amount does not; row is
  `display: flex; justify-content: space-between; gap: 1rem` with
  `min-width: 0` on the label. At 200% text (section 10) the amount
  may wrap to its own line, end-aligned, rather than crushing the
  label to one word per line.
- Headings: `text-wrap: balance` permitted in both languages.
  Prose: `text-wrap: pretty` permitted. Neither may be combined
  with a fixed height that clips the balanced result.

### 9.4 Word breaking and hyphenation

- `overflow-wrap: anywhere` only for: mono IDs/codes, URLs, email
  addresses, and unbroken Latin strings in host content (a model
  number). Never on Bangla prose, never on product/seller names as
  the default (names wrap at spaces; a single over-long word may
  use `overflow-wrap: break-word` as last resort).
- `word-break: break-all` only for mono IDs (section 1.3). Banned
  elsewhere; it destroys Bangla conjuncts visually.
- `hyphens: auto` only on Latin prose with correct `lang="en"`, and
  only in narrow prose columns (footer, legal). `hyphens: manual`
  for Bangla always; browsers have no reliable Bengali hyphenation
  dictionary and a wrong break inside a conjunct is a spelling error.
- Zero-width joiner/non-joiner in host Bangla content pass through
  untouched. Components never strip, insert, or normalise them in
  display strings (normalisation is for search/input, Phase 1).

## 10. Text scaling: 130% and 200%

All sizes in rem (section 3.1) means user root-size settings and
browser zoom scale the whole system proportionally. Behaviour is
specified, not hoped for:

| Scale | Root equivalent | Required behaviour |
|---|---|---|
| 100% | 16px | Reference layout. Card name 2-line box, price row inline, bottom nav 0.6875/0.75rem labels. |
| 130% | 20.8px | Body text 19.5px. Product grid drops a column via container queries before cards crush (responsive seat owns thresholds; typography requires: card name still 2 lines, price never below role size, seller line still 1 line ellipsis). Bottom nav bar grows in height; labels do not shrink, wrap, or drop. Buttons grow; primary CTA label may take 2 lines. Summary amounts stay on the label row. No horizontal page scroll. |
| 200% | 32px | WCAG text-resize target. Body 30px, input 32px. Single-column product list is acceptable; checkout summary stacks label above amount where needed. Bottom nav remains 5 items with visible labels (bar taller, safe-area respected); hiding labels at large text is banned — the users who scale text are the users who need labels. Sticky buy bar price and CTA stack if needed; CTA remains full-width and tappable. Countdown wraps as a unit below its heading. OTP boxes scale with rem and remain in one row of 4–6 at 320px CSS width, or wrap as a group with the label — never shrink below `otp-digit` role. |
| 400% zoom / 320px reflow | — | WCAG reflow: no two-dimensional scrolling for reading or checkout. Horizontal scroll survives only inside rails, chip rows, and data tables that are genuinely two-dimensional, each with visible affordance. |

Supporting rules:

- No fixed pixel heights on any text container. `min-height` in rem
  (or calc from role LH) plus padding; content may always grow the
  box. `overflow: hidden` on text only where section 9.2 clamps.
- Icon sizes are in rem too, so icons scale with adjacent text
  (icon seat owns the size scale; typography requires rem, not px).
- Touch targets: 44px floor is in px and does not shrink, but at
  200% text the text box exceeds it and the target grows with the
  text. Target size never caps text size.
- `--bz-type-scale` (host density) composes with user scaling; the
  floors in 3.3 are in rem, so they scale with the user and only
  resist the host.
- Test matrix for appliers: 100/130/200% at 320px, 390px, and
  desktop container widths, in English and Bangla, on card, detail
  buy box, cart drawer, summary, bottom nav, and OTP. Screenshots
  are CI artifacts; clipping or overlap at 130/200% is a failure,
  not a cosmetic note.

## 11. Accessible-name numeral templates (interface)

Typography owns how numbers are **spoken** as well as how they are
set, because the two must agree. This section is the interface;
string catalogs and locale files implement it, and Bangla strings
require review by a Bangla speaker before shipping (Phase 1 rule —
the Bangla examples below are drafts for that review, never
machine-final).

### 11.1 Principles

- The accessible name spells what the glyphs abbreviate: currency
  word, percent, rating scale, count noun. No screen reader should
  have to guess what the taka sign or `%` means.
- Numeral system in the name matches the visible text (latn/beng
  selection applies to both). Grouping in the name matches the
  visible lakh grouping.
- Values are exact: badge cap `99+` speaks the true count; percent
  speaks the same floored integer that is displayed; price speaks
  poisha when non-zero.
- Templates are whole strings with named placeholders. No fragment
  concatenation, so word order can differ between English and
  Bangla.
- Static text gets its name from its content plus visually-hidden
  spans where needed; `aria-label` is reserved for controls and
  composite widgets per the accessibility seat's contract. The taka
  glyph span is `aria-hidden` and the currency word is supplied by
  the template, so the glyph is never announced as a symbol name.
- Every amount/percent/range/phone/ID inside a template is
  bidi-isolated in the rendered name string composition.

### 11.2 Template table

Placeholders: `{amount}` lakh-grouped figure without symbol,
`{poisha}` two-digit poisha, `{n}` count, `{pct}` floored integer
percent, `{rating}` one-decimal average.

| Key | English template | Bangla draft (review required) | Notes |
|---|---|---|---|
| `price` | `{amount} taka` | `{amount} টাকা` | Whole taka only. |
| `price.poisha` | `{amount} taka {poisha} poisha` | `{amount} টাকা {poisha} পয়সা` | Used whenever poisha is non-zero; never speak decimals. |
| `price.range` | `{low} to {high} taka` | `{low} থেকে {high} টাকা` | Currency word once, at the end, matching visual symbol-both-ends. |
| `price.from` | `From {amount} taka` | `{amount} টাকা থেকে শুরু` | Only where visual "from" is permitted (cheapest variant purchasable). |
| `price.reference.mrp` | `MRP {amount} taka` | `এমআরপি {amount} টাকা` | Reference-kind wording is part of the name. |
| `price.reference.was` | `Was {amount} taka` | `আগে ছিল {amount} টাকা` | |
| `price.reference.lowest30d` | `Lowest price in 30 days: {amount} taka` | `গত ৩০ দিনে সর্বনিম্ন দাম: {amount} টাকা` | Digits follow numeral selection. |
| `price.save` | `Save {amount} taka, {pct} percent off` | `{amount} টাকা ছাড়, {pct} শতাংশ কম` | Amount leads on detail, matching visual hierarchy. |
| `price.percentOnly` | `{pct} percent off` | `{pct} শতাংশ ছাড়` | Card chip name; chip glyph text is aria-hidden. |
| `price.delivery.free` | `Free delivery` plus reason template | `ডেলিভারি ফ্রি` plus reason | Free always carries its reason (Phase 1). |
| `price.delivery.amount` | `Delivery {amount} taka` | `ডেলিভারি {amount} টাকা` | Pending/range states have their own templates; pending never speaks as free. |
| `rating` | `Rated {rating} out of 5` | `৫-এর মধ্যে {rating} রেটিং` | Plus review-count template appended by composition of whole templates. |
| `count.reviews` | `{n} reviews` (plural via `Intl.PluralRules`) | `{n}টি রিভিউ` | Exact count, never compacted. |
| `count.stock` | `Only {n} left` / `{n} in stock` | `মাত্র {n}টি বাকি` / `স্টকে {n}টি আছে` | Only where exact count is host-supplied. |
| `count.badge` | `{n} items in cart` (per destination) | `কার্টে {n}টি পণ্য` | Exact even when visual caps at 99+. |
| `qty.value` | `Quantity {n}` | `পরিমাণ {n}` | Stepper buttons: `Increase quantity` / `Decrease quantity` with Bangla equivalents in catalog. |
| `countdown.remaining` | `{h} hours {m} minutes remaining` | `{h} ঘণ্টা {m} মিনিট বাকি` | Announced coarsely (on focus / polite at minute boundaries), never every second. Seconds join the template only under 1 minute. |
| `otp.digit` | `Digit {i} of {total}` | `{total}টির মধ্যে {i} নম্বর সংখ্যা` | Per-box label; the code itself is never announced as a whole. |
| `page.current` | `Page {n} of {total}` | `{total} পৃষ্ঠার মধ্যে {n} নম্বর পৃষ্ঠা` | |
| `phone.masked` | Spoken digit groups as displayed | Same grouping | Masked digits speak as "hidden" wording in catalog, not as asterisks. |

### 11.3 Composition rules

- A card's price block name composes whole templates in visual
  order: price, then reference, then save/percent. Example:
  "1,250 taka. Was 1,600 taka. 21 percent off." Bangla composition
  follows Bangla template order, which may differ.
- The same value is never spoken twice (visible text plus an
  aria-label repeating it). Where a visually-hidden span carries
  the template, the visual glyphs are `aria-hidden`.
- Countdown and badge updates do not use assertive live regions;
  announcement policy belongs to the accessibility seat, the
  wording belongs here.

## 12. Component application map (summary)

Where each role lands, so appliers do not re-decide per component.
(Components not listed use `body`/`body-sm`/`label` defaults.)

| Component area | Roles |
|---|---|
| market-header | Brand: `h2` size, 700, Latin tracking `-0.01em` (wordmark may be SVG). Action labels `nav-label`. Search input `input`. |
| mobile-bottom-nav | Labels `nav-label` (Bangla 0.75rem), active weight 700, badge `badge`. Reserved Bangla box, bar grows with scale. |
| category-rail, filter chips, variant picker | Chip text `button-sm`; selected state weight 600 to 700 step plus non-colour cue. |
| product-card | Name clamp 2 (9.2), rating numeral `small` tabular, price block section 7.2, seller `body-sm` ellipsis, stock `small` 600 in success/danger text role. |
| price-tag | The section 7 grammar at card/detail/bar sizes via its size attribute mapped to roles, not free sizes. |
| flash-sale-countdown | Digits `countdown`, unit labels `caption` (Latin uppercase permitted, Bangla tracking 0), heading `h3`. |
| quantity-stepper | Value `qty`, buttons icon-only with template names. |
| otp-input | Digits `otp-digit`, label `label`, help/error `body-sm`/`small` in muted/danger-text. |
| coupon-box | Code `input` size; applied code shown in mono 0.875em; percent always paired with cap and realised amount at `body-sm`. |
| cart-line-item, cart-drawer, price-summary | Section 7.2 rows; labels `body`, qualifiers `small` muted, disclosure `caption` (Bangla `small`). |
| review-card, qa-item | Body `body`, author `body-strong`, meta `small` muted, rating numeral tabular. |
| seller-card | Name `h3`, metrics numerals `body-strong` tabular, metric labels `small` muted. |
| order-timeline | Step label `body-sm` 600 (current) / 400 muted (upcoming), timestamp `small` muted tabular. |
| toast-stack, promo-banner | Toast text `body-sm`; banner heading `h3`/`display-sm` by container, disclosure `caption`/`small` full text colour, countdown per above. |
| empty-state, skeleton-card | Headline `h2` (wide: `display-sm`), body `body` muted, action `button`. Skeleton bars sized in rem from role line-heights so loading-to-loaded does not shift text geometry. |
| breadcrumb-trail, pagination-bar | `body-sm`; current page/crumb 600; page numerals tabular. |
| forms (address, payment, delivery, sort, search) | Labels `label`, inputs `input`, help `small` muted, errors `small` danger-text 600, option primary `body`, option meta `small` muted. |

## 13. Showcase type specimen spec

Route: Foundations -> Typography (Phase 1 showcase IA). The specimen
is documentation that must itself obey every law in section 0 — no
webfont to make Bangla look better than a buyer's phone, no emoji,
system stack only.

Required sections, in order:

1. **Stacks.** The sans and mono stacks rendered as live text with
   the resolved construction shown as copyable CSS. A line of
   English, a line of Bangla, and a mixed line (Bangla sentence with
   a Latin brand name and a price) at `body` and `h2`, so fallback
   behaviour is visible on the viewer's own device. A plain note:
   if Bangla renders in a mismatched face on this device, that is
   the device's font coverage, shown honestly; the library ships no
   font.
2. **Scale table.** Every role in section 3.2 as a live specimen row:
   role name, size in rem and px, LH Latin/Bangla, weight, and the
   same sample sentence in English and Bangla side by side (stacked
   on narrow). Sample sentence includes a conjunct-heavy Bangla word
   set and a lakh-grouped price, so line-height and tabular
   behaviour are visible, not just claimed.
3. **Weight ladder.** 400/500/600/700 in English and Bangla at `h3`
   size, with the note that Bangla 500/600 may resolve to 700 on
   some devices and hierarchy must not depend on it (section 4.5).
4. **Numerals.** Tabular vs proportional comparison column of
   lakh-grouped amounts; the same column in Bengali digits;
   countdown, OTP, quantity, and badge specimens; slashed-zero
   specimen labelled OTP/codes only.
5. **Price hierarchy.** Live specimens of every row of section 7.2
   (card, card-lg, detail, bar, line, subtotal, summary rows and
   total, EMI, unit price) with reference and chip/save variants,
   plus the taka-span anatomy: glyph at 0.82em, no space, baseline,
   accessible name shown as text under each specimen.
6. **Bangla rules.** Line-height comparison (Latin LH vs Bangla LH
   on the same Bangla paragraph, showing the collision the table
   prevents), tracking/uppercase do-and-do-not pair, minimum-size
   specimens (bottom-nav labels in both languages at 320px width),
   reserved-box demo: language toggle on a button/nav specimen with
   no height change.
7. **Truncation and wrapping.** Card name 2-line clamp in English
   and Bangla with reserved box, seller ellipsis with badge intact,
   price block wrapping at narrow width, summary row at 200%.
8. **Scaling.** A 100% / 130% / 200% toggle that sets the specimen
   container's root-equivalent font size (16px / 20.8px / 32px) for
   the specimen area only, clearly labelled as a simulation of user
   text scaling, applied to a composed mini-layout (card + summary +
   bottom nav), not to isolated letters.
9. **Accessible names.** The section 11.2 template table rendered
   with one worked example per row in both languages, noting which
   Bangla strings are pending speaker review.
10. **Token reference.** The three host tokens with defaults and the
    clamp/floor behaviour, copyable. Role constants listed as
    spec values, explicitly not host-themable.

Global showcase toggles (theme, language, numerals, RTL test mode)
apply to the specimen like any other route; the specimen must remain
correct in dark mode and under the numerals toggle, since both
change what the type does. Specimen copy follows the honest
demo-data charter: fictional prices are exact and labelled as demo
data where the charter requires.

## 14. Validator and CI checks (for the applier phase)

Static checks over component and showcase source:

- No `@font-face`, no font file references, no external stylesheet
  or font URLs. (Extends the Phase 1 external-resource scan.)
- Every `font-family` declaration matches the section 1.1 or 1.3
  construction (host variable first, Bangla faces appended outside
  it). A bare `font-family: var(--bz-font)` fails.
- `font-weight` values only in {400, 500, 600, 700} plus `inherit`.
  `font-weight: bold`/`normal` fail (numeric only, so the set is
  auditable).
- `font-size` values only from the role table (rem), the taka/mono
  `em` exceptions, `inherit`, or `max()`/`calc()`/`clamp()`
  expressions built from role values and `--bz-type-scale`. Any
  `px` font-size fails.
- Form controls: computed `input` role present; no selector sets a
  smaller size on `input`, `select`, `textarea`, or `[contenteditable]`.
- Any component setting `letter-spacing` or `text-transform` also
  contains the `:lang(bn)` reset (section 6.2).
- `font-variant-numeric: tabular-nums` present on component roots
  that render amounts/counts (manifest-flagged), and slashed-zero
  only in OTP/mono contexts.
- Taka glyph occurs only inside the taka-span markup pattern;
  elsewhere it fails the text-glyph audit outside currency context.
- No `opacity` on text-bearing selectors except the disabled-control
  exception; no `text-shadow` for legibility.
- No JS display truncation via `slice`/`substring`/length checks on
  name/title strings; `Intl.Segmenter` or CSS clamp only.

Rendered checks (browser-check): specimen and component matrix at
100/130/200% text, English and Bangla, light and dark; assert no
clipped text (scrollHeight vs clientHeight on clamped/reserved
boxes), no horizontal page scroll at 320px, bottom-nav labels
visible at 200%, price amounts never wrap internally. Aria snapshots
include the section 11 names in both languages.

## 15. Migration notes (current code vs this spec)

Measured from the current 32 components; appliers fix these as part
of the redesign, not as separate drive-by edits:

- Font stack everywhere lacks the Bangla faces and puts the generic
  inside the host variable. Replace with section 1.1 construction.
- Weight 800 on product-card price and market-header brand; weight
  650 in cart-line-item and breadcrumb. Map to 700/600 per section 5.
- Product-card price coloured `--bz-primary`; price-tag chip on
  danger fill. Price becomes `--bz-text`; chip becomes sale fill /
  on-sale text (section 7.1).
- Pixel font sizes throughout (11px–28px literals) and off-scale
  values (13.5px, 15.5px, 0.98rem, 1.18rem). Map every size to the
  nearest role in rem.
- Uppercase micro-labels (cart-line-item total label) without a
  Bangla reset. Apply section 6.2 or drop the transform.
- Header/badge labels at fixed 11px with line-height 1. Become
  `nav-label`/`badge` roles with reserved Bangla box (4.4).
- No tabular numerals anywhere; prices, countdown, OTP, quantities
  currently proportional. Apply section 2.
- Taka glyph currently part of formatted strings. Move to the span
  pattern (7.3) with spelled accessible names (section 11).

## 16. Decisions ratified here, and open items

Ratified for Phase 3 (Phase 1 left these to Phase 2):

- Numeral default: Latin digits for price/OTP/phone/order IDs,
  Bengali digits for prose counts/dates under `numerals=beng`;
  host may select either per surface (section 2.3).
- Bangla bottom-nav label default 0.75rem with 0.6875rem absolute
  floor (section 4.3).
- Weight set {400, 500, 600, 700} with 500 Latin-only and never
  load-bearing (sections 4.5, 5.1).
- Taka span at 0.82em with 0.06em optical margin, no space
  character (section 7.3).
- Three host typography tokens; role sizes are constants
  (section 3.1).

Open, owned elsewhere:

- Colour token values and the contrast matrix: colour seat. This
  spec fixes only which role text takes (section 8).
- Container-query thresholds where grids drop columns at 130/200%:
  responsive seat, within the typography constraints of section 10.
- Bangla catalog strings, including every draft in section 11.2:
  require Bangla-speaker review before shipping; templates and
  placeholders are fixed here, wording is not final until reviewed.
- Icon rem size scale: icon seat, with the rem requirement from
  section 10.
