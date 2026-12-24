# BazaarUI Button System — Design Specification

Seat 8, Phase 2 (designer). Status: spec for Phase 3 appliers. This document
is the single source for every button rendered inside any of the 32
single-file, zero-dependency Web Components. Buttons are a **replicated
pattern**, not a shared component and not a runtime dependency: each file
that renders a button copies the pattern block in section 11 verbatim,
exactly as the form-field pattern is copied. A file may omit size/variant
rules it never renders only if the validator allowlist for that file says so
(section 12, BTN-02); it may never edit the copied rules.

Laws inherited from Phase 1 and non-negotiable here:

- Zero emoji anywhere, including button labels, `aria-label`s, and CSS
  `content`. Icons are custom inline SVG, stroke 1.8, 18px or 20px in
  buttons, always paired with a text label except under the icon-only rules
  of section 7.
- Touch: 44px floor, 48px default, 56px primary sticky. No button, in any
  state or density, is ever smaller than 44px in either dimension.
- Pending buttons preserve label, width, and amount; they lock duplicates
  without dropping focus.
- Disabled-with-reason for options; actions may disable only with focus
  moved deliberately (section 6.5).
- Colour is never the only signal: every variant and state also differs by
  label wording, icon, underline, border weight, or position.
- Only semantic `--bz-*` tokens cross into components. Each component maps
  them once, in one alias block, to private `--_*` names with light literals
  and a dark override. Body CSS uses the aliases with no fallbacks and no
  raw hex.

## 1. Principles

1. **One primary per decision region.** A card, sheet, drawer, section, or
   sticky bar contains at most one `primary` (or one `sale`, which occupies
   the primary slot). Everything else is secondary, ghost, or link-button.
2. **Verb plus object labels.** "Add to cart", "Place order", "Remove item",
   "Apply coupon". Never "OK", "Yes", "Submit", "Click here" alone. The
   label must still make sense read out of context by a screen reader.
3. **Native element first.** Actions are `<button type="button">` (or
   `type="submit"` inside a real form). Navigation is `<a href>`. A
   link-button (section 3.6) is a button that looks like a link; a link
   that looks like a button uses the same classes on an `<a>` and keeps
   link semantics, middle-click, and href allowlisting. `role="button"` on
   a non-button is a validator failure.
4. **No layout shift across states.** Hover, active, focus, pending, and
   success never change the button's outer box. Border width is constant
   per variant; emphasis changes colour and shadow only.
5. **The button never lies.** A pending button shows the amount it was
   tapped with. A disabled button that the user might want to tap explains
   itself nearby. A success echo only appears after host confirmation,
   never optimistically for payment, order, OTP, coupon amount, delivery
   charge, or stock.

## 2. Tokens

Canonical semantic token values for buttons. Light literals are the
standalone defaults; dark values apply under the precedence
theme attribute > host tokens > OS `prefers-color-scheme`. Hosts may
override the `--bz-*` names; components never read primitives (`--bz-p-*`).

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bz-primary` | `#0b6b62` | `#2fbfae` | Primary fill (river teal) |
| `--bz-primary-hover` | `#09554e` | `#5fd4c4` | Primary fill, hover |
| `--bz-primary-active` | `#07443f` | `#8fe3d6` | Primary fill, active |
| `--bz-on-primary` | `#ffffff` | `#06231f` | Label/icon on primary fill |
| `--bz-primary-soft` | `#e6f2ef` | `#12332e` | Ghost/secondary hover tint, selected tint |
| `--bz-primary-text` | `#0b6b62` | `#7ee0d2` | Primary-coloured text on surface |
| `--bz-surface` | `#ffffff` | `#17201e` | Secondary fill, focus-ring gap |
| `--bz-surface-muted` | `#f1efe8` | `#1f2a27` | Ghost hover fill |
| `--bz-text` | `#1a2422` | `#e8efed` | Secondary/ghost label |
| `--bz-text-muted` | `#5c6b68` | `#a7b8b3` | Disabled label, link-button rest (never below AA for enabled text) |
| `--bz-border` | `#d8dedb` | `#33423e` | Secondary border (decorative) |
| `--bz-border-strong` | `#7d8f8a` | `#8fa39d` | Secondary border where it is the only boundary signal; minimum 3:1 against adjacent surface |
| `--bz-danger` | `#b4232a` | `#f28b82` | Danger fill (light) / danger text (dark) |
| `--bz-danger-hover` | `#8f1d22` | `#f6a79f` | Danger fill, hover |
| `--bz-on-danger` | `#ffffff` | `#2b0d0f` | Label/icon on danger fill |
| `--bz-danger-soft` | `#fdecec` | `#3a1719` | Danger ghost hover tint |
| `--bz-danger-text` | `#b4232a` | `#ffb4ab` | Danger-coloured text on surface |
| `--bz-sale` | `#8a2447` | `#f28bb4` | Sale-context fill (brick-wine, distinct from danger red) |
| `--bz-sale-hover` | `#6e1b38` | `#f6aec9` | Sale fill, hover |
| `--bz-on-sale` | `#ffffff` | `#2b0f1a` | Label/icon on sale fill |
| `--bz-sale-soft` | `#fbeef3` | `#381522` | Sale tint behind price/sale module |
| `--bz-sale-text` | `#8a2447` | `#ffc2d4` | Sale-coloured text on surface |
| `--bz-focus-ring` | `#0b6b62` | `#7ee0d2` | Outer ring of the double focus ring |
| `--bz-disabled-fill` | `#e7eae8` | `#242e2b` | Disabled fill |
| `--bz-disabled-text` | `#8a9793` | `#6e7f7a` | Disabled label (exempt from AA, still legible) |
| `--bz-success` | `#177245` | `#6fd598` | Success-echo icon only; never a fill swap |
| `--bz-radius-control` | `10px` | `10px` | Button radius, sm/md |
| `--bz-radius-control-lg` | `12px` | `12px` | Button radius, lg/sticky |

Contrast contract (WCAG 2.2 AA, checked in CI as token pairs, both themes):
every enabled label/fill pair is at least 4.5:1 (light primary 6.4:1,
danger 6.5:1, sale 8.7:1; dark equivalents 7.2:1, 7.5:1, 7.7:1);
`--bz-border-strong` and `--bz-focus-ring` are at least 3:1 against both
`--bz-surface` and `--bz-surface-muted`. White text is never placed on the
dark-theme fills; dark fills are light and take dark `--bz-on-*` text. This
is deliberate: the known failure "white-on-fill" from Phase 1 is designed
out, not patched per component.

## 3. Variants

Six variants, closed set. No component invents a seventh; a new variant is
a spec change here first.

### 3.1 Primary

The single most important action in the region: place order, buy now,
continue, apply, save address.

- Fill `--bz-primary`, label/icon `--bz-on-primary`, no border (border
  declared `1px solid transparent` so the box matches secondary exactly).
- Hover `--bz-primary-hover`; active `--bz-primary-active`.
- Shadow: `0 1px 2px rgb(11 107 98 / .25)` light; none in dark (elevation
  is by lightness tier, not shadow).

### 3.2 Secondary

The alternative action: add to cart (when buy now is primary), continue
shopping, edit, cancel in a non-destructive dialog.

- Fill `--bz-surface`, label `--bz-text`, border `1px solid
  --bz-border-strong`. The strong border is mandatory: on a white card a
  secondary button whose boundary is only `--bz-border` disappears for
  low-vision and CVD users.
- Hover: fill `--bz-primary-soft`, border `--bz-primary`, label
  `--bz-primary-text`. Active: fill `--bz-primary-soft` darkened one step
  via `color-mix(in srgb, var(--_primary-soft) 82%, var(--_primary))` with
  the soft literal as the `@supports` fallback.

### 3.3 Ghost

Low-emphasis actions inside dense surfaces: clear filters, remove coupon,
"show all", toolbar actions, dialog dismiss where a labelled close also
exists.

- Fill transparent, label `--bz-primary-text` (or `--bz-text` when the
  action is neutral, e.g. "Cancel" beside a primary — pick one per
  component and keep it consistent), no visible border
  (`1px solid transparent`).
- Hover fill `--bz-surface-muted`; active fill `--bz-primary-soft`.
- Ghost still obeys the 44px floor: padding, not font size, creates the
  target. A ghost button that looks like bare text but measures 44px tall
  is correct; one that measures 24px is a defect.

### 3.4 Danger

Destructive or hard-to-reverse actions only: delete address, remove saved
payment method, cancel order, clear cart. Never for ordinary removal from
cart (that is ghost/secondary with an undo), never as a generic "attention"
colour, never beside a primary of equal weight without a confirmation step
whose own primary is the safe choice.

- Filled form (confirmation dialogs): fill `--bz-danger`, label
  `--bz-on-danger`, hover `--bz-danger-hover`.
- Quiet form (lists, settings rows): ghost geometry, label
  `--bz-danger-text`, hover fill `--bz-danger-soft`. This is the default;
  the filled form appears only in the confirmation itself.
- Colour is never the only signal: the label carries the destructive verb
  ("Delete address", not "Delete"), and confirmation copy states the
  consequence and what cannot be undone.

### 3.5 Sale-context

Occupies the primary slot **only** inside a genuine sale context: a sale
module, a product card or PDP where a real discount is stated adjacent to
the button, a flash-sale rail. Brick-wine `--bz-sale` is deliberately
separate from danger red so "cheap" never reads as "dangerous", and from
river teal so a sale CTA is recognisable at a glance.

- Fill `--bz-sale`, label `--bz-on-sale`, hover `--bz-sale-hover`.
- The discount must be stated in text in or immediately beside the button
  ("Buy now — 30% off", or the was/now price pair directly above). A
  sale-coloured button with no stated saving is a validator failure: the
  colour would be the only signal, and an unqualified claim.
- Sale occupies under 5% of the viewport. Never on place-order, payment,
  OTP, or any checkout-commit button: money commitment is always calm
  primary teal, even if the order contains sale items.
- If the sale ends while the page is open, the button reverts to primary
  and the discount text is removed in the same patch; it never keeps the
  sale fill with a stale claim.

### 3.6 Link-button

A `<button>` that reads as a link, for in-context actions that are not
navigation: "Change" beside an address, "Details" disclosure triggers,
"Resend code", "Use a different number".

- Label `--bz-primary-text`, underline `1px` with `text-underline-offset:
  3px` at rest — underline always, never colour alone. Hover: underline
  thickness 2px and label `--bz-primary-hover` (light) / `--bz-primary`
  (dark). Active: `--bz-primary-active`.
- Geometry: inline-flex, min-height 44px, padding-inline 4px,
  padding-block 10px, radius 6px (focus ring hugs text, not a big box).
  Negative inline margin of -4px is permitted where optical alignment with
  surrounding text matters; the hit area stays 44px.
- Inside a sentence of body prose, do not use a link-button; use a real
  link if it navigates, or restructure so the action sits on its own line.
  A 44px target inside a 24px line-height paragraph breaks the paragraph.

## 4. Sizes

Heights are `min-block-size`, never fixed `height`: a wrapped two-line
Bangla label grows the button (section 10) instead of clipping.

| Size | Min height | Padding-inline | Radius | Icon | Icon–label gap | Label type | Use |
|---|---|---|---|---|---|---|---|
| `sm` | 44px | 14px | 10px | 18px | 6px | 14px / 20px, weight 600 | Dense rows only: cart line actions, filter sheet footer secondary, table-like lists. Never the sole CTA of a view. |
| `md` | 48px | 18px | 10px | 20px | 8px | 15px / 22px, weight 600 | Default everywhere. If unsure, md. |
| `lg` | 52px | 22px | 12px | 20px | 8px | 16px / 24px, weight 700 | PDP buy block, auth submit, empty-state primary, dialog primary. |
| `sticky-primary` | 56px | 20px | 12px | 20px | 8px | 16px / 24px, weight 700 | The one sticky bottom bar action: place order, checkout, apply filters, add-to-cart bar on PDP. |

Rules:

- Padding-block is `0` with content centred; min-height plus line-height
  defines the box, so single-line buttons measure exactly the table height
  and two-line labels grow symmetrically.
- Icon-only buttons are square: 44×44 (sm/md context), 48×48 beside an md
  primary, 56×56 only inside the sticky bar. Section 7.
- Label typography: system stack with Bangla faces appended always
  (`--bz-font`); weights 600/700 only; `letter-spacing: 0` (never tracked
  out — tracking breaks Bangla conjuncts and Arabic-script readiness);
  no `text-transform: uppercase` on any label, ever (Bangla has no case;
  uppercase English beside Bangla reads as shouting and breaks the 1:1
  label-length budget).
- Amounts inside labels use tabular numerals
  (`font-variant-numeric: tabular-nums`) and bidi isolation (section 9.3).

## 5. Anatomy

```
[ icon 18/20px ]  Label text  [ trailing icon, chevron only ]
```

- Leading icon optional; trailing icon only for disclosure chevron or
  external-link mark on link-styled anchors. Never both a leading icon and
  a chevron. Never an icon that merely repeats the label's first word
  decoratively in a way that adds width without meaning — if the icon does
  not help scanning (cart, heart, trash, check, arrow), omit it.
- Icon slot is a fixed 20px (md/lg/sticky) or 18px (sm) square, `flex:
  none`, so pending spinner, success check, and rest icon occupy identical
  geometry. Buttons without an icon reserve no slot — except buttons that
  can enter pending, which reserve the slot from first render so the label
  does not jump when the spinner appears (section 6.4).
- Label is one text node (plus an optional amount span). No nested spans
  for styling individual words; the amount span is the single exception,
  for tabular numerals and bidi isolation.
- SVG: inline, `aria-hidden="true"`, `focusable="false"`, stroke 1.8,
  `currentColor`. Data-URI icons are banned (cannot theme). Directional
  icons (arrow, chevron) flip in RTL via the direction sign token;
  cart/heart/star/check/payment marks never flip.

## 6. States

### 6.1 Default / hover / active

- Hover styles apply only under `@media (hover: hover) and (pointer:
  fine)`. Touch devices never get a stuck hover fill after tap.
- Active: fill steps one shade darker (per variant) plus
  `transform: scale(.98)` on filled variants only. Transform/opacity only;
  no width, padding, or font-size animation. Under
  `prefers-reduced-motion: reduce`, the scale is removed and colour change
  is instant; the end state is identical.
- Transition: `background-color .15s ease, border-color .15s ease, color
  .15s ease, transform .1s ease`. Nothing longer; a button that takes
  300ms to acknowledge a tap feels broken on low-end Android.

### 6.2 Focus-visible

Double ring, identical on every variant and size, visible on every
background including sale-soft and primary-soft tints:

```css
box-shadow: 0 0 0 2px var(--_surface), 0 0 0 4px var(--_focus-ring);
outline: none;
```

The inner surface-coloured gap separates the ring from the button fill, so
the ring reads on teal, wine, red, and white alike. `:focus-visible` only;
mouse/touch focus shows no ring. Under `forced-colors: active`, replace
with `outline: 2px solid Highlight; outline-offset: 2px` and
`forced-color-adjust: none` is forbidden on buttons. Focus is never
removed without this replacement; `outline: none` outside the pattern
block is a validator failure.

### 6.3 Disabled (actions)

- Native `disabled` attribute. Fill `--bz-disabled-fill`, label
  `--bz-disabled-text`, border transparent, no shadow, `cursor:
  not-allowed` on fine pointers. Icon inherits the disabled label colour.
- An action may disable only when (a) the reason is stated in adjacent
  visible text ("Add an address to continue"), or (b) the button becomes
  enabled by an obvious in-view action (form completion). A disabled
  primary with no stated reason is a defect.
- **Focus rule:** if disabling would drop focus from the currently focused
  button (e.g. it disables itself after activation), focus moves
  deliberately in the same patch: to the status/confirmation region
  (`tabindex="-1"`), to the next logical control, or the button uses the
  pending pattern (6.4) instead of disabling. Focus is never silently
  dropped to `<body>`.
- Options are different: a selectable option that is unavailable (size out
  of stock, delivery slot full, payment method ineligible) is **not**
  natively disabled. It stays focusable with `aria-disabled="true"`, keeps
  its label, and carries the reason in text ("XL — out of stock") wired
  via `aria-describedby`. Users must be able to discover why. This is the
  disabled-with-reason law; buttons that *choose* follow it, buttons that
  *commit* follow the paragraph above.

### 6.4 Loading / pending

The Phase 1 loading contract applied to buttons: acknowledgement is
immediate; the button is the acknowledgement.

- On activation: label, width, and amount are preserved exactly. The icon
  slot swaps to the custom SVG arc spinner (20px, stroke 1.8, rotating
  0.8s linear; static arc plus "still working" text under reduced motion).
  If the button had no icon, the reserved slot (section 5) receives the
  spinner and the label does not move. Label text does not change to
  "Loading…" — the user must keep seeing what they committed to, including
  the amount ("Place order · ৳1,250" stays "Place order · ৳1,250").
  A host may append a pending suffix only after 3s ("Place order ·
  ৳1,250 — still working"), and only by widening, never by replacing the
  amount.
- Width lock: before entering pending, the component sets inline
  `min-inline-size` to the button's current `offsetWidth` px; cleared on
  resolve. Combined with the reserved icon slot this guarantees zero
  layout shift in the bar or group.
- Duplicate lock without focus loss: the button does **not** take the
  native `disabled` attribute while focused (that drops focus). It takes
  `aria-disabled="true"` and `data-state="pending"`, the click handler
  ignores activation, and `aria-busy="true"` is set on the button (or its
  busy container, one per region). Sibling buttons that would conflict
  (the other half of a split action, the secondary in the same bar) lock
  the same way. Unrelated navigation stays live.
- Cursor `progress` on fine pointers. No opacity dimming of the label:
  dimmed text plus spinner reads as disabled, and the amount must stay
  legible.
- Timing: spinner appears immediately on tap for commit actions (order,
  payment, OTP) because acknowledgement must be instant; for low-risk
  actions (apply coupon, load more) it may wait 400ms to avoid flicker on
  fast responses, but the duplicate lock and `aria-busy` apply from tap.
- Resolution: success goes to 6.5 or navigates; failure restores the exact
  pre-pending button (same label, same width), keeps focus on it, and the
  error appears per the error-state spec with money state stated for
  payment/order ("not charged" / "charged, refund path" / "unknown — do
  not pay again", with check-status as primary). Timeout on payment/order
  never re-enables a blind retry of the same button; it routes to
  check-status.

### 6.5 Success echo

- After host-confirmed success, the icon slot swaps to the check icon in
  `--bz-success` and the label may change to the confirmed past tense if
  the host supplies one ("Added to cart", "Saved", "Applied"). Width lock
  from pending carries through the echo so the group does not reflow.
- Duration 1600ms, then the button returns to its rest state (or stays in
  its new state if the action toggled something, e.g. wishlist
  `aria-pressed`). The echo is announced once via the region's polite
  status (`role="status"` outside the busy container); the button label
  change alone is not relied on for announcement.
- No success echo for actions that navigate away (place order goes to
  confirmation; the echo would never be seen and must not delay
  navigation). No optimistic echo for payment, order, OTP, coupon amount,
  delivery charge, or stock — echo means confirmed.

## 7. Icon-only buttons

Permitted only where the icon is unambiguous and repeated across the
product: close (X), back arrow, search, cart, wishlist heart, share,
overflow (three dots), quantity plus/minus, remove (trash) in a cart line,
password visibility eye. Anything else gets a text label.

- Size 44×44 minimum, 48×48 when adjacent to an md/lg primary or in a
  header. Icon 20px (24px in headers, still inside the 44/48 box). Radius
  10px, or 999px only for floating circular controls over imagery
  (gallery close/zoom chip), which also get a surface fill and border so
  they read on any photo.
- Accessible name template, mandatory, no exceptions:

  ```
  {Verb} {object} [— {context}]
  ```

  Examples: "Close filters", "Remove Cotton Panjabi from cart", "Add
  Cotton Panjabi to wishlist" / "Remove Cotton Panjabi from wishlist"
  (name flips with `aria-pressed`), "Decrease quantity of Cotton
  Panjabi", "Show password" / "Hide password", "More actions for order
  12345". A bare "Close", "Remove", or "More" fails validation. The name
  is localised with the UI language; the template structure is not.
- Toggle icon-buttons use `aria-pressed` and differ by more than colour:
  wishlist filled heart plus name flip plus `--bz-danger`-independent
  saved token treatment (filled shape is the signal, colour is support);
  a pressed state that is only a colour change fails CVD review.
- Tooltip on hover/focus (fine pointers) repeating the accessible name is
  recommended in headers/toolbars, never a substitute for the name, never
  the only place the label exists.

## 8. Groups and split actions

### 8.1 Button groups

- Gap 8px (sm), 12px (md/lg). DOM order equals visual order equals tab
  order, always; CSS `order` and `row-reverse` on button groups are
  validator failures.
- Row layout: primary first at inline-start, then secondary, then ghost.
  Stacked layout (container under 560px, or any full-width mobile group):
  primary on top, secondary below, ghost last as a centred link-button.
  Because primary is first in DOM, both layouts are the same DOM — no
  reordering trick is needed or allowed.
- At most three buttons in a group; a fourth action becomes an overflow
  menu or a link-button below the group.
- Equal-width pairs (buy now / add to cart) use `flex: 1 1 0` each with
  `min-inline-size: 0` and the Bangla rules of section 10. Unequal pairs
  (primary + ghost cancel) size to content, primary never narrower than
  160px on md/lg.

### 8.2 Buy now + add to cart hierarchy

The canonical commerce pair, PDP and quick-view:

- **Buy now = primary** (or sale-context inside a stated sale), lg 52px,
  first in DOM. It commits toward checkout, so it takes the filled slot.
- **Add to cart = secondary**, same height, cart icon + label. It is
  reversible and repeatable, so it never takes the filled slot when buy
  now is present. On a product card where buy now is absent, add to cart
  becomes the card's single primary (md, full card width) — hierarchy is
  per region, not per verb.
- Pending on one locks the other (6.4): tapping buy now must not leave add
  to cart live to fire a second, conflicting intent. Success echo on add
  to cart ("Added") does not move focus and does not open the drawer
  unless the host's flow says so; the cart badge pop is the ambient signal.
- Out of stock: both buttons are replaced, not disabled — a single
  secondary "Notify me" (bell icon) plus the out-of-stock reason in text.
  Two greyed commit buttons teach nothing.

### 8.3 Split actions

A main segment plus a chevron segment opening a menu of variants of the
same action ("Add to cart" + chevron: "Add to wishlist", "Buy as gift").
Use sparingly; if the menu items are unrelated actions, it is an overflow
menu, not a split.

- Main segment: primary or secondary geometry, radius 10px on inline-start
  corners, 0 on inline-end. Chevron segment: same variant fill, 44px wide
  minimum, radius mirrored, separated by a 1px divider in
  `color-mix(in srgb, currentColor 35%, transparent)`.
- Chevron segment is an icon-only button: name template "{Action} options"
  ("Add to cart options"), `aria-haspopup="menu"`, `aria-expanded`
  maintained. Menu items are 48px rows.
- Pending locks both segments; the spinner appears in the main segment's
  icon slot. Focus ring wraps the focused segment only.

### 8.4 Place-order bar (amount in label)

The sticky checkout bar is the highest-stakes button in the product.

- One sticky bar at a time; it replaces the bottom nav, never stacks above
  it. Bar padding 12px inline, 10px block, plus `env(safe-area-inset-
  bottom)`. Surface fill, top border `--bz-border`, no shadow in dark.
- Button: `sticky-primary` 56px, full bar width (or flex 1 beside a
  non-focusable total summary; never beside another button of equal
  weight). Label format:

  ```
  Place order · ৳{amount}
  ```

  Amount is the exact payable total including delivery, tabular numerals,
  bidi-isolated, in the user's numeral system. If any fee is still
  pending, the label is "Place order · total pending" and the button is
  disabled-with-reason stated above the bar — a pending fee is never
  rendered as free, zero, or omitted from a shown total. If the total
  changes while the bar is visible (coupon applied, zone changed), the
  amount updates in place and the change is announced once; the button
  does not pulse or resize.
- Pending: amount retained, duplicates locked, focus kept (6.4). The bar
  itself does not move, shrink, or swap content during pending.
- COD calm: place order is always primary teal, including during sales
  (3.5). The amount, not colour, is the emphasis.

## 9. Full-width and mobile rules

- Full-width (`inline-size: 100%`) is the default for: sticky-primary,
  dialog primary on containers under 560px, auth submit, empty-state
  primary, product-card add to cart, drawer checkout. Full-width buttons
  centre their label; icon stays attached to the label (centred as a
  group), never pinned to the edge.
- Inline (content-width) buttons keep a minimum inline size: sm 88px, md
  120px, lg 160px, so short labels ("Save", "সেভ") do not produce
  near-square targets that read as icon buttons.
- One-hand test: the primary commit action of any mobile view is reachable
  by the thumb of the holding hand — bottom sticky bar or bottom of the
  sheet — and nothing destructive sits in the same thumb arc without a
  confirmation. Destructive actions live at the end of lists and in
  overflow menus, not in sticky bars.
- Tap feedback is the active state (6.1) plus, for commit actions, the
  immediate pending state. No ripple, no flying add-to-cart animation.
- Buttons never shrink below 44px to fit a row. If a row cannot fit at
  44px targets with 8px gaps, it wraps or stacks per 8.1; it does not
  compress. Container queries own this decision (thresholds from the
  360–1200 allowlist), not viewport width.

## 10. Bangla labels, wrapping, minimum widths

Bangla is a first-class label language, not a translation afterthought.
Bangla labels run longer than English equivalents and have taller glyph
stacks; the system absorbs that instead of truncating.

- Line-height: Bangla label text gets `line-height: 1.55` minimum (the
  size table's Latin line-heights are floors, not ceilings). Because
  heights are `min-block-size`, a Bangla md button measures 48px
  single-line and grows cleanly when wrapped.
- Wrapping: labels may wrap to **two lines maximum**. `text-wrap: balance`
  where supported. A label needing three lines at its container width is a
  copy defect: shorten the Bangla label (verb-first short forms are
  preferred: "কার্টে যোগ করুন" over a full sentence) rather than shrinking
  type. Font size never drops below the size table to fit a label.
- No truncation: `text-overflow: ellipsis` on a button label is a
  validator failure. The amount in a place-order label never wraps away
  from its verb; verb and amount wrap as one unit or the bar layout
  changes (summary moves above the button).
- Minimum widths assume Bangla: the section 9 minima (88/120/160px) are
  set from Bangla short labels, not English. Equal-width pairs (8.2) hold
  until the container is under 320px; below that they stack full-width,
  buy now on top. A 360px container with 16px page padding fits the pair
  at 156px each — enough for "এখনই কিনুন" / "কার্টে যোগ করুন" at 15px
  two-line wrap; this is the design point, tested in the showcase with
  Bangla on.
- Mixed script: English brand/product names inside Bangla labels and
  amounts/percentages/IDs are bidi-isolated (`<bdi>` or `unicode-bidi:
  isolate` on the amount span). Numerals follow the user's numeral
  setting consistently within a label; never mix Bengali and Latin digits
  in one amount.
- Icon gap and padding are script-independent; do not add optical
  adjustments per language. The one exception: no letter-spacing in any
  language (section 4), which protects Bangla conjuncts.

## 11. Replicated pattern block (copy verbatim)

Appliers copy this block into each component file that renders buttons,
inside the component's existing `<style>`, after the alias block. The alias
block itself is per-component (it maps the semantic tokens the file uses);
the button rules below it are byte-identical across files. Private names
are prefixed `--_` and never leak outside the shadow root.

```css
/* bz-button pattern v1 — copy verbatim, do not edit per component */
.bz-btn{--_h:48px;--_px:18px;--_r:10px;--_fs:15px;--_lh:22px;--_fw:600;
  --_icon:20px;--_gap:8px;appearance:none;-webkit-appearance:none;
  display:inline-flex;align-items:center;justify-content:center;gap:var(--_gap);
  min-block-size:var(--_h);min-inline-size:120px;padding-block:6px;
  padding-inline:var(--_px);border:1px solid transparent;border-radius:var(--_r);
  font:inherit;font-size:var(--_fs);line-height:var(--_lh);font-weight:var(--_fw);
  letter-spacing:0;text-align:center;text-decoration:none;cursor:pointer;
  user-select:none;-webkit-tap-highlight-color:transparent;
  transition:background-color .15s ease,border-color .15s ease,color .15s ease,transform .1s ease}
.bz-btn:lang(bn){line-height:1.55}
.bz-btn--sm{--_h:44px;--_px:14px;--_fs:14px;--_lh:20px;--_icon:18px;--_gap:6px;min-inline-size:88px}
.bz-btn--lg{--_h:52px;--_px:22px;--_r:12px;--_fs:16px;--_lh:24px;--_fw:700;min-inline-size:160px}
.bz-btn--sticky{--_h:56px;--_px:20px;--_r:12px;--_fs:16px;--_lh:24px;--_fw:700;inline-size:100%}
.bz-btn--block{inline-size:100%}
.bz-btn__icon{flex:none;inline-size:var(--_icon);block-size:var(--_icon);display:grid;place-items:center}
.bz-btn__icon svg{inline-size:100%;block-size:100%;display:block}
.bz-btn__amount{font-variant-numeric:tabular-nums;unicode-bidi:isolate;white-space:nowrap}
.bz-btn--primary{background:var(--_primary);color:var(--_on-primary);box-shadow:var(--_btn-shadow,none)}
.bz-btn--secondary{background:var(--_surface);color:var(--_text);border-color:var(--_border-strong)}
.bz-btn--ghost{background:transparent;color:var(--_primary-text)}
.bz-btn--ghost-neutral{background:transparent;color:var(--_text)}
.bz-btn--danger{background:var(--_danger);color:var(--_on-danger)}
.bz-btn--danger-quiet{background:transparent;color:var(--_danger-text)}
.bz-btn--sale{background:var(--_sale);color:var(--_on-sale)}
.bz-btn--link{--_h:44px;--_px:4px;--_r:6px;min-inline-size:0;background:transparent;
  color:var(--_primary-text);text-decoration:underline;text-decoration-thickness:1px;
  text-underline-offset:3px}
.bz-btn--icon{--_h:44px;min-inline-size:44px;inline-size:44px;padding-inline:0}
.bz-btn--icon-lg{--_h:48px;min-inline-size:48px;inline-size:48px}
@media (hover:hover) and (pointer:fine){
  .bz-btn--primary:hover:not(:disabled,[aria-disabled="true"]){background:var(--_primary-hover)}
  .bz-btn--secondary:hover:not(:disabled,[aria-disabled="true"]){background:var(--_primary-soft);border-color:var(--_primary);color:var(--_primary-text)}
  .bz-btn--ghost:hover:not(:disabled,[aria-disabled="true"]),
  .bz-btn--ghost-neutral:hover:not(:disabled,[aria-disabled="true"]){background:var(--_surface-muted)}
  .bz-btn--danger:hover:not(:disabled,[aria-disabled="true"]){background:var(--_danger-hover)}
  .bz-btn--danger-quiet:hover:not(:disabled,[aria-disabled="true"]){background:var(--_danger-soft)}
  .bz-btn--sale:hover:not(:disabled,[aria-disabled="true"]){background:var(--_sale-hover)}
  .bz-btn--link:hover:not(:disabled,[aria-disabled="true"]){text-decoration-thickness:2px}
}
.bz-btn:active:not(:disabled,[aria-disabled="true"]){transform:scale(.98)}
.bz-btn--link:active,.bz-btn--ghost:active,.bz-btn--ghost-neutral:active{transform:none}
.bz-btn:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_surface),0 0 0 4px var(--_focus-ring)}
.bz-btn:disabled{background:var(--_disabled-fill);color:var(--_disabled-text);
  border-color:transparent;box-shadow:none;cursor:not-allowed;transform:none}
.bz-btn[data-state="pending"]{cursor:progress;transform:none}
.bz-btn__spinner{animation:bz-btn-spin .8s linear infinite}
@keyframes bz-btn-spin{to{transform:rotate(360deg)}}
.bz-btn[data-state="success"] .bz-btn__icon{color:var(--_success)}
.bz-btn-group{display:flex;gap:12px;align-items:stretch}
.bz-btn-group--equal>*{flex:1 1 0;min-inline-size:0}
@container (max-width:559px){.bz-btn-group--stack{flex-direction:column}}
@media (prefers-reduced-motion:reduce){
  .bz-btn{transition:none}
  .bz-btn:active:not(:disabled,[aria-disabled="true"]){transform:none}
  .bz-btn__spinner{animation:none}
}
@media (forced-colors:active){
  .bz-btn{border-color:ButtonText}
  .bz-btn:focus-visible{outline:2px solid Highlight;outline-offset:2px;box-shadow:none}
  .bz-btn:disabled{color:GrayText;border-color:GrayText}
}
```

Alias block example (per component; include only tokens the file uses,
values from section 2, dark under both the theme attribute and the OS
media query per the standalone-dark precedence):

```css
:host{--_primary:var(--bz-primary,#0b6b62);--_primary-hover:var(--bz-primary-hover,#09554e);
  --_on-primary:var(--bz-on-primary,#ffffff);--_primary-soft:var(--bz-primary-soft,#e6f2ef);
  --_primary-text:var(--bz-primary-text,#0b6b62);--_surface:var(--bz-surface,#ffffff);
  --_surface-muted:var(--bz-surface-muted,#f1efe8);--_text:var(--bz-text,#1a2422);
  --_border-strong:var(--bz-border-strong,#7d8f8a);--_danger:var(--bz-danger,#b4232a);
  --_danger-hover:var(--bz-danger-hover,#8f1d22);--_on-danger:var(--bz-on-danger,#ffffff);
  --_danger-soft:var(--bz-danger-soft,#fdecec);--_danger-text:var(--bz-danger-text,#b4232a);
  --_sale:var(--bz-sale,#8a2447);--_sale-hover:var(--bz-sale-hover,#6e1b38);
  --_on-sale:var(--bz-on-sale,#ffffff);--_focus-ring:var(--bz-focus-ring,#0b6b62);
  --_disabled-fill:var(--bz-disabled-fill,#e7eae8);--_disabled-text:var(--bz-disabled-text,#8a9793);
  --_success:var(--bz-success,#177245);--_btn-shadow:0 1px 2px rgb(11 107 98/.25)}
@media (prefers-color-scheme:dark){
  :host{--_primary:var(--bz-primary,#2fbfae);--_primary-hover:var(--bz-primary-hover,#5fd4c4);
    --_on-primary:var(--bz-on-primary,#06231f);--_primary-soft:var(--bz-primary-soft,#12332e);
    --_primary-text:var(--bz-primary-text,#7ee0d2);--_surface:var(--bz-surface,#17201e);
    --_surface-muted:var(--bz-surface-muted,#1f2a27);--_text:var(--bz-text,#e8efed);
    --_border-strong:var(--bz-border-strong,#8fa39d);--_danger:var(--bz-danger,#f28b82);
    --_danger-hover:var(--bz-danger-hover,#f6a79f);--_on-danger:var(--bz-on-danger,#2b0d0f);
    --_danger-soft:var(--bz-danger-soft,#3a1719);--_danger-text:var(--bz-danger-text,#ffb4ab);
    --_sale:var(--bz-sale,#f28bb4);--_sale-hover:var(--bz-sale-hover,#f6aec9);
    --_on-sale:var(--bz-on-sale,#2b0f1a);--_focus-ring:var(--bz-focus-ring,#7ee0d2);
    --_disabled-fill:var(--bz-disabled-fill,#242e2b);--_disabled-text:var(--bz-disabled-text,#6e7f7a);
    --_success:var(--bz-success,#6fd598);--_btn-shadow:none}
}
```

Markup contract:

```html
<button type="button" class="bz-btn bz-btn--primary bz-btn--lg">
  <span class="bz-btn__icon" aria-hidden="true"><!-- inline SVG, stroke 1.8 --></span>
  <span>Buy now</span>
</button>

<button type="button" class="bz-btn bz-btn--sticky bz-btn--primary"
        data-state="pending" aria-disabled="true" aria-busy="true"
        style="min-inline-size:328px">
  <span class="bz-btn__icon" aria-hidden="true"><!-- spinner SVG, class bz-btn__spinner --></span>
  <span>Place order · <span class="bz-btn__amount">৳1,250</span></span>
</button>

<button type="button" class="bz-btn bz-btn--ghost bz-btn--icon"
        aria-label="Remove Cotton Panjabi from cart">
  <span class="bz-btn__icon" aria-hidden="true"><!-- trash SVG --></span>
</button>
```

Pending behaviour contract (JS, replicated with the pattern): on
activation, if `data-state="pending"` already, ignore. Otherwise set
inline `min-inline-size` from `offsetWidth`, set `data-state="pending"`,
`aria-disabled="true"`, `aria-busy="true"`, swap the icon slot content to
the spinner, lock conflicting siblings the same way, and keep focus where
it is. On resolve, restore icon, remove the three attributes and the
inline width in one patch; on success optionally set
`data-state="success"` with the check icon for 1600ms. The label node is
never touched by pending.

## 12. Validator rules

CI fails the build on any of these. Rules are grep/AST-checkable unless
marked (review), which are showcase/manual gates.

- **BTN-01** No emoji or pictographic glyph in any button label,
  `aria-label`, or CSS `content`. Icons are inline SVG only; data-URI
  icons banned.
- **BTN-02** The section 11 pattern block is byte-identical in every file
  that contains `bz-btn` (hash check, same mechanism as the icon manifest
  drift check). Omitting unused variant/size rules requires a per-file
  allowlist entry; editing a rule is never allowed.
- **BTN-03** No raw hex, `rgb()`, or `hsl()` in button CSS outside the
  alias block; no `--bz-p-*` primitive references; no `var()` fallbacks
  outside the alias block.
- **BTN-04** No button rule sets a height, min-height, width, or padding
  that can produce a target under 44px in either dimension. Fixed
  `height:` on `.bz-btn` selectors is banned (min-block-size only).
- **BTN-05** `outline: none` / `outline: 0` appears only inside the
  pattern block's `:focus-visible` rule. Every interactive element has a
  `:focus-visible` style.
- **BTN-06** `role="button"` on non-button elements is banned. Click
  handlers on `div`/`span` are banned.
- **BTN-07** Every icon-only button (no visible text node) has an
  `aria-label` matching the section 7 template: at least two words, verb
  first, not in the bare-word denylist ("close", "remove", "more",
  "menu", "search" alone). Toggle icon-buttons carry `aria-pressed` and
  the label flips with state (review).
- **BTN-08** At most one `bz-btn--primary` or `bz-btn--sale` per decision
  region (component template, sheet, drawer, sticky bar). `bz-btn--sale`
  requires adjacent discount text in the same template and is banned in
  checkout/payment/OTP components entirely.
- **BTN-09** Pending implementation: `data-state="pending"` is never
  combined with the native `disabled` attribute on the same element;
  pending code never assigns the label's `textContent`. (AST check on the
  replicated pending helper.)
- **BTN-10** No `text-overflow: ellipsis`, `white-space: nowrap` (except
  `.bz-btn__amount`), `text-transform: uppercase`, or non-zero
  `letter-spacing` on button selectors.
- **BTN-11** No `order`, `row-reverse`, or `column-reverse` on
  `.bz-btn-group` or its children. DOM order is visual order.
- **BTN-12** Hover rules for buttons exist only inside
  `@media (hover:hover) and (pointer:fine)`. Transitions animate only
  `background-color`, `border-color`, `color`, `transform`, `opacity`;
  durations at most 200ms. A `prefers-reduced-motion` block covers every
  button animation.
- **BTN-13** Token-pair contrast matrix (section 2) passes AA in light,
  dark, and host-fallback themes; `--bz-border-strong` and
  `--bz-focus-ring` pass 3:1 against surface and surface-muted.
- **BTN-14** Showcase states matrix renders every variant × size × state
  (default, hover, active, focus-visible, disabled, pending, success) in
  light/dark, English/Bangla, at 360px and 1440px containers, with zero
  console errors and no label truncation or three-line wrap (review +
  screenshot diff).
- **BTN-15** Keyboard journey: every button reachable and operable by
  keyboard alone, focus ring visible at every stop, pending never drops
  focus to body, disabled-with-reason options remain focusable with the
  reason announced (review, part of the browse-to-checkout keyboard
  acceptance).
- **BTN-16** CVD pass: variant and state distinctions survive deuteranopia
  and protanopia simulation — primary vs sale vs danger separable by
  position/label/icon, pressed and success states not colour-only
  (review, screenshot set in showcase).

## 13. Acceptance summary for appliers

A component's buttons are done when: variants come only from section 3;
sizes only from section 4 with 44px floor intact at 360px Bangla; pending
preserves label/width/amount and focus; disabled actions state their
reason and options use disabled-with-reason; icon-only buttons carry
templated names; one primary per region; the pattern block hashes
identical to section 11; and BTN-01…BTN-16 pass. Anything else is a spec
change proposed against this file, not a local improvisation.
