# BazaarUI redesign — market header (`bz-market-header`)

Phase 2 design specification, designer seat 25 of 100. Design spec only;
no product code is changed by this document. Slice: header shell,
slotted panels, logo lockup, search / account / cart / wishlist actions,
badge grammar, sticky behaviour, mobile and desktop anatomy, states, and
the proposed category-menu trigger integration.

Zero emoji anywhere in this spec or in the component it describes. Every
glyph is a custom icon from the delivered icon registry, referenced by
key only, or real text. No raw SVG, no text-glyph icons, no invented
prices, deadlines, counts, delivery claims, or popularity claims.

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` — Phase 1 law (header and
   navigation IA, mobile bottom navigation depth, badge grammar, API and
   event grammar, touch floors, keyboard budgets, honesty, overlay
   stack, no data defaults, controlled state).
2. `docs/redesign/design-integration.md` — Phase 2 coordinator rulings
   (canonical colour source, cart RTL flip R1, `categories` naming R2,
   `close` canonical, filled-silhouette ownership).
3. Foundation specs: `spacing-layout.md` (exact geometry),
   `colour-light.md` and `colour-dark-cvd.md` (canonical colour token
   values — this spec cites token names only, never hex),
   `typography.md`, `motion.md`, `focus-forced-colors.md`,
   `radius-shadow-elevation.md`, `badges-chips.md`, `buttons.md`,
   `inputs.md`.
4. Icon specs: `icons-core-nav.md` (`cart`, `heart`, `user`, `bell`,
   `pin`, `menu`, `chevron-down`, filled variants),
   `icons-core-actions.md` (`help`), `icons-status.md`
   (`warning-triangle`, `error-cross`), `icons-filled-media.md`
   (`spinner-arc`), `icon-geometry-logo.md` (logo mark, lockup, flip
   registry, generic fallback).
5. Sibling component specs: `component-mobile-bottom-nav.md` (badge
   grammar, tablet conflict C11 — answered in section 9.2 of this spec)
   and `component-search-bar.md` (slotted search contract, `kind="header"`
   shell, minimum shell width).
6. Current implementation: `components/market-header.js` (sticky inner
   header, brand text with accent dot, logo and search slots, wishlist /
   cart / account buttons, marigold count badges, full re-render on every
   attribute change, labels hidden below 640px). Section 10.6 maps every
   shipped behaviour to its redesigned replacement.

Conflicts between these sources, and the interim ruling this spec
applies, are collected in section 14. Nothing there is hidden: each item
names the seats involved and what the audit seats must settle.

## 0. Decisions in one page

1. **Layout-and-triggers shell.** `bz-market-header` owns the sticky
   host, the rows, the logo lockup region, the action triggers, the
   badges, and the disclosure behaviour. It does not own the search
   field, the category mega-menu, the account panel, the notification
   list, or the location picker internals; those are standalone
   components composed into named slots (Phase 1 header IA).
2. **Tablet completeness confirmed (bottom-nav C11).** At shell
   container 768 to 1023 the header main row carries category trigger,
   logo, search, wishlist, notifications, account, and cart. Wishlist
   and account are present at tablet widths, so the fixed bottom nav
   hides from 768 up when this header is the page chrome (section 9.2).
3. **Mobile division of labour.** Below container 768 the header keeps
   logo, location chip (only when set or pricing-dependent), bell, cart,
   and a full-row search. Wishlist and account live in the bottom nav.
   Cart appears in both header and bottom nav on mobile, fed by one host
   value under one badge grammar; the two badges must never disagree
   (conflict C6).
4. **Search is never collapsed to an icon.** The slotted
   `bz-search-bar kind="header"` is full-row on mobile, inline from
   tablet up, and retained in the compact sticky state at every size
   where compaction is enabled. Icon-only collapsed search is rejected.
5. **No data defaults.** No default brand, no default labels, no default
   counts, no default account state. An action renders only when the
   host configures it; absent count means unknown, never zero.
6. **Controlled state.** Counts, account state, location state, current
   destination, and (when the host takes control) the open panel are
   host-owned. The component emits cancelable intent events and never
   moves its own active state, badge, or panel against a host veto.
7. **Compact-on-scroll, instant swap.** Compaction is a one-frame class
   swap with 24px hysteresis, never hide-on-scroll, deferred while focus
   or an open panel sits in a collapsing row. Search survives compaction.
8. **One panel at a time.** Category, account, notifications, and
   location panels are non-modal disclosures on the shared overlay
   stack: Escape closes the topmost layer and returns focus to its
   trigger; opening one panel closes the others and the search popup.
9. **Render once, patch in place.** Count, label, and state updates patch
   existing nodes; a focused trigger survives every update. The shipped
   full `innerHTML` re-render on attribute change is a defect this spec
   closes.

## 1. Anatomy and exact geometry

All measurements are from `spacing-layout.md` unless a conflict ruling
in section 14 says otherwise. Spacing values come from the
`--bz-space-*` scale (step 1 = 2px, 2 = 4px, 3 = 6px, 4 = 8px,
5 = 12px, 6 = 16px, 7 = 20px, 8 = 24px, 9 = 32px, 10 = 40px at
default root size). The only literals permitted are the named exceptions
(1px hairlines, control heights, safe-area insets, badge geometry from
`badges-chips.md`, logo geometry from `icon-geometry-logo.md`).

### 1.1 Rows and heights

The header is a stack of rows inside one sticky host. Row presence is
host-composed; heights are exact so the shell can publish
`--bz-header-h` and `--bz-header-h-compact` (section 6.4).

| Row | Present when | Block size |
| --- | --- | --- |
| Utility strip | container 1024 and up, `utility` slot assigned | 44px (conflict C5) |
| Main row, mobile expanded | container below 768 | 52px logo/actions row + 56px search row |
| Main row, mobile compact | container 400 to 767, compact state | 60px single row |
| Main row, tablet | container 768 to 1023 | 64px |
| Main row, desktop expanded | container 1024 and up | 72px |
| Main row, desktop compact | container 1024 and up, compact state | 64px |
| Category row | container 1024 and up, category configured, expanded state | 48px |
| Error row | `error` attribute present and non-empty | min 44px |
| Bottom border | always | 1px |

Published sticky heights for the full anatomy (utility excluded, it
scrolls away per section 6.1):

| Variant | Sticky height |
| --- | --- |
| Mobile expanded (below 768) | 109px (52 + 56 + 1 border) |
| Mobile compact (400 to 767) | 61px (60 + 1) |
| Tablet (768 to 1023) | 65px (64 + 1) |
| Desktop expanded (1024 and up) | 121px (72 + 48 + 1) |
| Desktop compact | 65px (64 + 1) |
| Checkout kind, all widths | 65px (64 + 1) |

Omitted rows subtract exactly: no category row on desktop expanded
gives 73px; no error row is the table above; an error row adds its
measured height (44px minimum, more if host copy wraps to two lines at
200 percent text scale, in which case the shell token follows the
measured height — the component reflects `data-state` and the shell
recipe in section 6.4 reads the host box, never a hardcoded copy).

Mobile search row: 56px = 48px search shell (`--bz-control-h`) plus
4px block padding each side (`--bz-space-2`). Mobile compact row: 60px
= 48px search shell centred with 6px block padding each side; logo
target and cart target are 44px (`--bz-control-h-min`) centred in the
same row.

### 1.2 Inline geometry and gutters

- Row content is capped at `--bz-shell-max` (1200px), centred with
  `margin-inline: auto`. The bar background and bottom border are
  full-bleed; only the content column is capped. On listing surfaces
  the shell may set `--bz-shell-wide` (1440px) and the header content
  follows the same token as the page column — header and content edges
  always align.
- Inline padding equals the shell gutter `--bz-gutter`: 16px below
  viewport 560, 20px at 560 to 767, 24px at 768 to 1023, 32px at 1024
  to 1439, 40px at 1440 and up, applied symmetrically with safe-area
  insets: `padding-inline: max(var(--bz-gutter),
  env(safe-area-inset-left), env(safe-area-inset-right))`. The header
  never re-applies a second gutter inside the row.
- Layout thresholds are container queries on the named `bz-shell`
  container at the allowlisted thresholds 400 / 768 / 1024 only. The
  component contains no viewport width query (spacing validator V2;
  conflict C13 gives the shell recipe that makes container width track
  the viewport for chrome). With no host container, the narrow mobile
  layout renders; absence of a container is never a broken layout.
- Gaps: logo to location `--bz-space-6` (16px); location to search
  `--bz-space-6`; search to action group `--bz-space-6`; between
  actions `--bz-space-2` (4px) with each action at least 52px wide, so
  hit areas never overlap and the 8px target-separation law is met by
  the in-target padding (icon column centred in a 56px box leaves at
  least 12px of non-interactive space between glyphs; the boxes
  themselves are the targets and they abut with a 4px gap).
- Search column flexes (`flex: 1 1 auto`, `min-inline-size: 240px` per
  the search-bar minimum shell). It is the only flexible column in the
  main row; logo, location, and actions are content-sized with the caps
  in section 3.

### 1.3 Width budgets (proof the anatomy fits)

Content width = container width minus two gutters. Budgets use maximum
caps from section 3; search takes the remainder and must stay at or
above its 240px minimum.

Mobile expanded, container 320 (content 288px): logo lockup max 120px,
bell 52px, cart 52px, gaps 2 x 4px = 232px in the logo row; search row
is the full 288px. With a location chip present the logo collapses to
mark-only 44px and the chip caps at 96px: 44 + 8 + 96 + 4 + 52 + 4 + 52
= 260px, inside 288px.

Mobile compact, container 400 (content 368px): logo-compact target
44px, search flex, cart 52px, gaps 2 x 8px = 112px fixed, search
256px, above the 240px minimum. Below container 400 compaction is
disabled and the expanded 109px form stays sticky (conflict C8).

Tablet, container 768 (content 720px): category trigger 52px, logo max
120px, search flex, four actions at 56px plus 3 x 4px gaps = 236px,
group gaps 40px (8 + 16 + 16); fixed total 448px, search 272px. Location
is omitted at tablet by default; when the host asserts
`location-required`, the bell leaves the header (notifications remain
reachable from the account panel), the logo goes mark-only 44px, and a
location chip capped at 96px joins: fixed total 52 + 44 + 96 + 176 +
56 = 424px, search 296px (section 9.2).

Desktop, container 1024 (content 960px): logo max 160px, location max
144px, search flex, actions 236px, group gaps 48px; fixed total 588px,
search 372px. At the 1200px shell cap the search column reaches about
548px and stops growing with the column.

Checkout kind, container 320 (content 288px): logo max 120px, step slot
flexes with truncation, help target 52px; no search, no actions, no
category row at any width.

### 1.4 ASCII anatomy

Desktop expanded (container 1024 and up):

```text
+------------------------------------------------------------------+
| utility slot: host links / language control          44px        |
+------------------------------------------------------------------+
| [logo]  [pin location v]  [ search........... ]  W  B  A  C 72px |
+------------------------------------------------------------------+
| [menu All categories v]  category links slot >>>           48px  |
+------------------------------------------------------------------+ 1px
   W wishlist   B bell   A account   C cart (icon + label, badges)
```

Tablet (768 to 1023):

```text
+------------------------------------------------------------------+
| [menu] [logo]  [ search.......... ]  W  B  A  C            64px  |
+------------------------------------------------------------------+ 1px
```

Mobile expanded (below 768):

```text
+------------------------------------------------------------------+
| [logo]  [pin chip]                    [bell] [cart]        52px  |
| [ search............................................ ]     56px  |
+------------------------------------------------------------------+ 1px
```

Mobile compact (400 to 767, scrolled):

```text
+------------------------------------------------------------------+
| [mark]  [ search...................... ]  [cart]           60px  |
+------------------------------------------------------------------+ 1px
```

Checkout kind (all widths):

```text
+------------------------------------------------------------------+
| [logo]        step slot (host progress)        [help]      64px  |
+------------------------------------------------------------------+ 1px
```

## 2. Logo lockup

- The lockup is one home link. With `home-href` present and allowlisted
  it is a real anchor; without it, a real button emitting
  `bz-header-select` with `id: "home"`. It is never a div with a click
  handler, and it contains no interactive descendants.
- Identity comes from the host, in this precedence: `logo` slot
  content, else `brand-name` text, else the empty state (section 8.5).
  The BazaarUI arch-and-wave lockup belongs to the showcase and library
  attribution; host shops render their own mark under the same geometry
  rules (`icon-geometry-logo.md` section 10.8). The component invents
  no mark and no brand name.
- `brand-name` fallback renders real text, never outlined paths:
  weight 700, letter-spacing -0.01em, size 20px at container 768 and
  up, 18px below, colour `--bz-text`. There is no accent dot, no
  two-colour split, and no marigold anywhere in the lockup (marigold is
  rationed to stars and the showcase lamp dot).
- Slotted mark geometry: max block size 32px, max inline size 160px at
  container 1024 and up, 120px at 768 to 1023 and on mobile expanded,
  `object-fit: contain` for host images, aspect locked. Clear space on
  all sides is 1/8 of mark width; no badge, border, or neighbouring
  glyph enters it. The mark is never mirrored in RTL, never rotated,
  never animated.
- The link target is at least 44px block size at every width
  (`min-block-size: var(--bz-control-h-min)`), inline padding
  `--bz-space-4` (8px), radius `--bz-radius-md`. The visible wordmark
  or host mark is the accessible name (name from content); there is no
  `aria-label` override. Mark-only forms (mobile with location chip,
  compact row, tablet with `location-required`) carry a visually hidden
  span with the host `brand-name` plus the host home phrase from the
  strings catalog, so the name survives when the wordmark does not
  render.
- Compact row logo: `logo-compact` slot when assigned (44px target,
  mark max 28px block), else the `logo` slot constrained to a 44px
  square wrapper with `object-fit: contain`, else `brand-name`
  truncated to 72px. A host whose lockup cannot survive the square
  wrapper must supply `logo-compact`; the validator fixture checks the
  compact form at container 400 (check MH-04).
- Hover (fine pointer only): `--bz-surface-muted` wash. Pressed:
  `--bz-surface-inset` wash. No underline animation, no logo motion.

## 3. Actions

### 3.1 Shared action construction

Wishlist, bell, account, and cart share one construction, the
ghost-neutral button pattern from `buttons.md`:

| Property | Value |
| --- | --- |
| Target | min block size `--bz-control-h-nav` (52px); min inline size 56px when labelled, 52px icon-only |
| Layout | column: icon wrapper 24px, gap `--bz-space-1` (2px), label |
| Icon | 24px box, stroke 1.8, `currentColor`, `aria-hidden`, `focusable="false"` |
| Label | `nav-label` role: 11px, weight 600, Latin line-height 1.30, Bangla 12px / 1.45; one line, ellipsis after the cap below |
| Label cap | max inline size 72px; truncation is visual only, full text stays in the accessible name |
| Padding | inline `--bz-space-4` (8px); block padding centres the column in 52px |
| Radius | `--bz-radius-md` |
| Rest | transparent background, icon and label `--bz-text` |
| Hover (fine pointer) | `--bz-surface-muted` wash; no colour change |
| Pressed | `--bz-surface-inset` wash; no transform on stacked actions |
| Current destination | filled icon variant, label weight 700, `--bz-primary-text`, 2px underline bar in `--bz-primary` inset `--bz-space-4` from both edges at the block-end of the target; `aria-current="page"` |
| Panel open | `--bz-primary-soft` wash, filled icon where the key has one, `aria-expanded="true"` |

Labels are always visible at container 768 and up. Below 768 the bell
and cart are icon-only (wishlist and account are in the bottom nav);
their accessible names come from the host label attributes, rendered in
a visually hidden span so name-from-content and voice control still
work. Icon-only here is a width decision with a named control, not a
label-hiding variant: at 320px the logo row cannot carry four labelled
actions, and the destinations that lose their header label keep a
labelled bottom-nav slot.

Each action is exactly one of, in precedence order:

1. A disclosure trigger, when its panel slot is assigned (account,
   notifications, location, category only). Real `<button>`,
   `aria-expanded`, `aria-controls` naming the internal panel wrapper.
2. A link, when its `*-href` attribute is present and allowlisted.
   Real anchor; modified clicks are never intercepted.
3. A button emitting cancelable `bz-header-select` with the action id,
   for hosts that route in script (for example opening a cart drawer
   owned by the page).

An action renders only when configured: its label attribute present
(wishlist, cart, notifications, account, location, category, help).
Unconfigured actions leave no gap, no placeholder, and no tab stop.

### 3.2 Search slot

- `slot="search"` hosts `bz-search-bar kind="header"` (48px pill shell)
  or a host equivalent honouring the same contract. The header owns the
  column geometry only; combobox behaviour, suggestions, clear, voice,
  and camera belong to the search component and its spec.
- The search column is present in `kind="default"` at every width and
  in the compact state. If the slot is unassigned, the column renders
  empty at the same geometry (mobile search row stays 56px) and the
  validator fails the fixture: a commerce header without search is a
  host defect, never repaired by inventing a field or collapsing to an
  icon button.
- Coordination: opening a header panel closes the search popup, and the
  search popup opening closes any header panel. The header sets the
  assigned search element's `open` property to `false` when a panel
  opens if that property exists; the host closes the panel
  (`open-panel="none"`) on `bz-search-open-change` with `open: true`.
  Exactly one popover surface is visible at a time (check MH-20).

### 3.3 Location trigger

- Icon key `pin` (filled `pin-fill` when a location is set or the panel
  is open), 20px glyph, gap `--bz-space-4` (8px), chevron-down 16px at
  the inline end when a panel is slotted.
- Desktop form: two lines inside a 52px target — host prefix string
  (`locationPrefix`, `caption` role, `--bz-text-muted`) over the
  locality label (`label` role 14px weight 600, `--bz-text`), max
  inline size 144px, locality truncated with ellipsis, full text in
  the accessible name, bidi-isolated.
- Tablet: omitted by default; with `location-required`, a single-line
  chip form capped at 96px (pin 20px + truncated label), and the bell
  leaves the header (section 1.3 budget).
- Mobile: chip form in the logo row, only when `location-state` is
  `set` or `unserviceable`, or `location-required` is asserted
  (pricing-dependent surfaces). Unknown and not required renders
  nothing on mobile. The chip target is 44px block size, radius
  `--bz-radius-pill`, 1px `--bz-border-strong` border, inline padding
  `--bz-space-5` (12px).
- States: `unknown` shows the host prompt label (never an IP guess
  presented as chosen; the component cannot verify copy semantics, so
  the validator flags prompt labels that read as a place name only by
  host review, check MH-52); `set` shows the host locality verbatim;
  `pending` shows `spinner-arc` 18px in place of the pin, label held,
  `aria-busy="true"`, trigger `aria-disabled`; `unserviceable` adds
  `warning-triangle` 16px in `--bz-warning-text` beside the label —
  shape plus words, never colour alone. Current-location capture is
  the slotted picker's job, on explicit tap only, with its own privacy
  copy; the header never requests geolocation.

### 3.4 Wishlist action

- Icon key `heart`, active/current `heart-fill`. There is no
  `wishlist` icon key.
- Present at container 768 and up; below 768 the destination is the
  bottom-nav Wishlist slot. The header never renders a second wishlist
  trigger on mobile.
- Badge: count of distinct wishlist entries (`wishlist-count`), or a
  dot (`wishlist-dot`) when the host knows only that new activity
  exists. Count and dot never co-render; count wins (section 4).
- The filled heart here means current destination or open panel only.
  It never means "has saved items" — that meaning belongs to
  product-card wishlist toggles. Saved colour `--bz-saved` is not used
  in the header (conflict C12 in the bottom-nav spec, same ruling).

### 3.5 Notifications (bell) action

- Icon key `bell`, active/open `bell-fill`. Present only when
  configured with `notifications-label`; hosts render it for signed-in
  users by default and omit it for guests. The component does not infer
  auth state from the bell's presence.
- Present on mobile expanded (icon-only), tablet, and desktop. Hidden
  in the mobile compact row, where search width wins; the badge fact
  remains available in the account surface and the host announcement
  that caused it. Compaction is deferred while the bell holds focus
  (section 6.2), so a keyboard user never loses the focused control.
- Badge: exact unread count (`notifications-count`) when known, dot
  (`notifications-dot`) when only unread existence is known. A host
  must not downgrade a known count to a dot or upgrade a dot to an
  invented count.

### 3.6 Account action

- Icon key `user`, active/open `user-fill`. There is no `account` icon
  key. Present at container 768 and up; below 768 the destination is
  the bottom-nav Account slot.
- `account-state` is host-asserted and required for the action to
  render: `guest`, `signed-in`, `pending`, or `error`. Absent or
  invalid renders no account action (never a guessed guest state).
  - `guest`: label is the host sign-in label. Phone-first sign-in with
    no competing register action is the slotted panel's or destination
    page's contract; the header renders one trigger only.
  - `signed-in`: label is the host display name, truncated at 72px,
    full name in the accessible name with the host account phrase.
    Display-name minimisation is host policy; the header renders what
    it is given and never derives a name from an email or phone.
  - `pending`: the action reserves its full 56px labelled geometry from
    first paint, icon muted, label replaced by a skeleton bar (block
    size 11px, inline size 40px, `--bz-surface-muted`, radius
    `--bz-radius-xs`), trigger `aria-disabled="true"` and
    `aria-busy="true"`, accessible name is the host pending phrase.
    Pending never flashes sign-in then name: hosts that do not yet know
    the auth state assert `pending`, not `guest`.
  - `error`: label is the host unavailable label, `error-cross` 16px in
    `--bz-danger-text` beside the icon column, trigger still activates
    (retry or account page is the host's destination); the header never
    silently demotes an errored account to guest.
- Badge: dot only (`account-dot`), meaning action needed; the account
  panel or page states what the action is. No account count badge
  exists.

### 3.7 Cart action

- Icon key `cart`, current `cart-fill`. Cart flips in RTL
  (coordinator ruling R1) via the shared icon helper flip set.
- Present at every width in `kind="default"`: labelled at 768 and up,
  icon-only on mobile expanded, icon-only 44px target in mobile
  compact. Absent in checkout kind.
- Badge: count of total units (`cart-count`), never distinct lines,
  never a dot. The same host value feeds the bottom-nav cart badge;
  disagreement between the two is a host defect the composed fixture
  checks (MH-18).

### 3.8 Category-menu trigger (proposed integration)

The category mega-menu is a new standalone component,
`bz-category-menu`, designed by its own seat and slotted into
`slot="category-panel"`. This spec designs only the trigger and the
integration contract:

- Desktop: the trigger leads the category row. Target min block size
  44px inside the 48px row (2px block padding), inline padding
  `--bz-space-6` (16px), `menu` icon 20px, gap `--bz-space-4` (8px),
  host category label (`label` role, weight 600), gap `--bz-space-2`
  (4px), `chevron-down` 16px. Radius `--bz-radius-md`. Rest background
  `--bz-primary-soft` with `--bz-primary-text` label and icon, so the
  browse entry reads as the row's primary control without a solid fill
  competing with search submit. Hover (fine pointer): label underline 2px in
  `--bz-primary-text`, background unchanged; pressed previews the open
  treatment. Open: solid `--bz-primary` background,
  `--bz-on-primary` icon and label, chevron rotated 180 degrees
  (transform, `--bz-duration-1`), `aria-expanded="true"`.
- Tablet: icon-only 52px trigger at the inline start of the main row,
  `menu` icon 24px, accessible name from `category-label` in a visually
  hidden span, same open treatment without the label.
- Mobile: no header category trigger; Categories is the bottom-nav
  destination. The category panel slot is not rendered below 768.
- The trigger renders only when `category-panel` is assigned and
  `category-label` is present. A label without a panel renders no
  trigger (there is no category select event); category links may
  still render in the desktop row without a trigger.
- The trigger is a disclosure button, never a menu button: no
  `role="menu"`, no `aria-haspopup="menu"` anywhere in the integration.
  The panel is disclosure navigation (section 5.2).
- Category links beside the desktop trigger come from
  `slot="category-links"`: host anchors, each min block size 44px,
  inline padding `--bz-space-5` (12px), gap `--bz-space-2` (4px),
  `label` role weight 600, `--bz-text`, hover wash
  `--bz-surface-muted`, current link weight 700 plus underline bar as
  in section 3.1 with `aria-current="page"` set by the host. The links
  region scrolls horizontally when the host supplies more links than
  fit: `overflow-x: auto`, `scroll-padding-inline: var(--bz-space-6)`,
  no wrap, no edge fade, scrollbar hidden only where focus scrolling
  still reveals every link (check MH-29). The trigger never scrolls
  away inside the row.

### 3.9 Utility strip

- Desktop only, `slot="utility"` content: host links (seller centre,
  help, track order, language segmented control with own-script labels
  and no flags, numerals setting separate from language). The header
  provides the row geometry only: 44px block size, content capped at
  the shell column, inline padding equals gutter, background
  `--bz-surface-muted`, bottom hairline `--bz-border`, text `small`
  role (13px) `--bz-text-muted`, links `--bz-text` weight 600.
- Every interactive element in the strip is at least 44px block size
  (conflict C5). The strip carries no badge, no count, and no claim
  copy the host cannot substantiate; delivery or COD promises belong to
  structured claim surfaces, not header microcopy.
- The strip is first in DOM order. When the page is scrolled and the
  strip has scrolled away (section 6.1), tabbing into it scrolls the
  page back to reveal it; compaction defers while focus is inside it.

### 3.10 Checkout kind

`kind="checkout"` renders logo, `slot="step"` (host progress text or
stepper, non-interactive or host-owned), and a help action
(`help` icon 24px, host `help-label`, `help-href` or select event with
`id: "help"`). No search, no wishlist, bell, account, cart, location,
category row, or utility strip renders in checkout kind even if
configured; the validator flags checkout fixtures that configure them.
The row is 64px at every width, sticky, and never compacts. Checkout is
stripped of navigation and promotion; the header enforces that by
construction, not by host discipline.

## 4. Badge grammar

One grammar shared by header, bottom nav, and compare tray, from
`badges-chips.md` sections 4.1, 4.2, 6.1, 8, and 9, with the fill
ruling of conflict C1.

### 4.1 Which action may carry which badge

| Action | Count | Dot | Meaning of the number |
| --- | --- | --- | --- |
| Cart | yes | banned | total units in cart |
| Wishlist (header, 768 and up) | yes | yes, xor | distinct wishlist entries |
| Notifications | yes | yes, xor | unread notifications |
| Account | banned | yes | action needed, stated in account surface |
| Location, category, logo, help | banned | banned | no quantity, no inbox |

A badge violating this table is suppressed at render and flagged by the
validator in fixtures. Count and dot arriving together: count wins, dot
suppressed, fixture flagged. The bottom-nav wishlist dot (new activity)
is a separate host assertion from the header wishlist count: a non-zero
count does not by itself light the bottom-nav dot, and the host must
not derive one from the other.

### 4.2 Count states

| Host value | Visual | Accessible name |
| --- | --- | --- |
| Attribute absent / property `null` | nothing | plain label; count unknown, name claims nothing |
| `0` | nothing | label plus host empty phrase; confirmed empty |
| `1` to `99` | exact number | label plus host exact-count phrase |
| `100` and above | `99+` | label plus exact-count phrase with the true number, never "99 plus" |
| Negative, non-integer, non-numeric | nothing | plain label; invalid never clamps to zero |

Counts are exact host data. The component never computes, estimates, or
reconciles a count against another surface.

### 4.3 Dot states

Dot present means something needs attention with no quantity claim. Dot
absent means no signal; there is no unknown-dot state. The dot never
pulses, blinks, or pops. Appearance and removal are instant paint
changes.

### 4.4 Geometry and anchoring

| Property | Count badge | Dot badge |
| --- | --- | --- |
| Size | min block 20px, min inline 20px, padding `0 5px` | 10px circle |
| Radius | `--bz-radius-pill` | `--bz-radius-round` |
| Ring | 2px solid `--bz-surface-raised` (the bar surface) | same |
| Fill / text | `--bz-primary` / `--bz-on-primary` | `--bz-primary`, no text |
| Type | `badge` role: 11px, weight 700, tabular numerals, Latin digits always | n/a |
| Anchor | absolute in the 24px icon wrapper, `inset-block-start: -6px`, `inset-inline-end: -8px` | `inset-block-start: -2px`, `inset-inline-end: -2px`, centre on the icon top-inline-end corner |
| Growth | two digits and `99+` (about 34px widest) grow toward inline-start, never past the target inline-end edge | n/a |
| Pointer | `pointer-events: none`; the action owns the target | same |
| Stacking | above icon and wash, below any panel; never above a sheet or dialog | same |

The badge anchors to the icon wrapper, never to the button, because
button width changes with labels and the icon does not move (conflict
C2). Logical properties only; RTL mirrors the anchor with no
direction override. The header has `overflow: visible` on every row so
badges and focus rings are never clipped.

### 4.5 Accessible names and announcements

- The badge element is `aria-hidden="true"`. Its fact lives in the
  action's accessible name exactly once: visible label text first, then
  a visually hidden span carrying the host phrase. No `aria-label`
  override on any action, so the visible label starts the name and
  voice control keeps working.
- Phrases are whole host templates from the strings catalog with one
  `{n}` placeholder for the exact count (section 10.4); singular and
  plural are separate templates chosen by the host catalog, never
  string surgery in the component. `{n}` substitution inserts the exact
  integer, lakh-grouped where the locale requires, never compacted,
  never the capped `99+` form.
- The header owns no live region and announces nothing. The surface that
  caused a change announces once through its own polite region (for
  example the add-to-cart confirmation naming the new cart count).
  Badge updates patch the badge text and the hidden phrase in place.

### 4.6 Pop-once motion

- Trigger: rendered count increases versus the previously rendered
  value, the document is visible, and the increase is not the initial
  render. Decrease, same value, first paint, dot appearance, and
  becoming visible after being hidden by compaction never pop.
- Motion: transform scale 1 to 1.2 at 40 percent to 1, total
  `--bz-duration-3` (240ms), `--bz-ease-standard`, origin centre
  (conflict C3). Count text swaps instantly at pop start; digits never
  roll. Rapid increases coalesce: a second increase during the pop
  patches the number without restarting the animation.
- Reduced motion (`prefers-reduced-motion` or `motion="reduce"`): no
  pop; the count patches in place with identical end state. No flying
  add-to-cart, no travelling dot, in any mode.

## 5. Slotted panels and disclosure behaviour

### 5.1 Panel inventory and geometry

| Panel | Slot | Trigger | Wrapper geometry |
| --- | --- | --- | --- |
| Category | `category-panel` | category trigger (768 and up) | full shell-column width, top at header bottom edge |
| Account | `account-panel` | account action | inline size `min(320px, calc(100vw - 2 * gutter))`, anchored to the action inline-end edge |
| Notifications | `notifications-panel` | bell action | `min(380px, calc(100vw - 2 * gutter))`, anchored inline-end; full column width below 768 |
| Location | `location-panel` | location trigger / chip | `min(420px, calc(100vw - 2 * gutter))`, anchored inline-start; full column width below 768 |

- The header owns wrapper position, size caps, stacking band, and
  visibility. The slotted component owns its surface, radius, shadow,
  internal layout, and content semantics. The wrapper paints no
  background of its own, so surfaces never double.
- Wrapper position: absolute against the host (sticky in sticky mode,
  `position: relative` in contained mode),
  `inset-block-start: calc(100% + var(--bz-space-2))` (4px below the
  host bottom edge) for account, notifications, and location; category
  panel flush at `inset-block-start: 100%` so the mega panel reads as
  attached to the category row. Inline anchoring aligns to the shell
  column, not the viewport edge: inline-end panels take
  `inset-inline-end: max(var(--bz-gutter), calc((100% -
  var(--bz-shell-max)) / 2 + var(--bz-gutter)))`, location mirrors it
  on inline-start, and the category panel takes both insets so it
  spans the column exactly. Below container 768 the bell and location
  panels take both insets at the gutter (full column width). Logical
  properties only; in RTL the account panel anchors to the physical
  left edge automatically.
- Max block size `calc(100dvh - var(--bz-header-h-compact) -
  var(--bz-space-6))`, internal scroll owned by the slotted component
  with `overscroll-behavior: contain`. Panels never extend past the
  viewport inline edges; the gutter margin is always preserved.
- Stacking: popover band, above sticky chrome, below modal dialogs and
  toasts that carry undo (conflict C17 for the token name). A panel
  never renders above a sheet or dialog opened from inside it; the
  overlay stack orders those above.
- Each panel wrapper sits immediately after its trigger in DOM order,
  so flattened tab order is trigger, panel content, next action. The
  wrapper carries the internal `id` that the trigger's `aria-controls`
  names; IDREFs never cross the shadow boundary (conflict C24).

### 5.2 Disclosure semantics

- Panels are non-modal disclosures. Category panel content is
  navigation: the slotted `bz-category-menu` renders its own nav
  landmark with a host label; links are plain anchors in lists, never
  `role="menu"` or `menuitem`. Account, notifications, and location
  wrappers carry `role="region"` with the host panel label from the
  strings catalog.
- Trigger: `aria-expanded` mirrors panel visibility at all times,
  including host-controlled changes. No `aria-haspopup` is set; these
  are disclosures, not menus or dialogs.
- Opening a panel does not move focus. Tab moves from the trigger into
  the panel; Shift+Tab from the first panel control returns to the
  trigger. Focus leaving both trigger and panel closes the panel.
- Escape closes the topmost layer on the shared overlay stack and
  returns focus to that panel's trigger. If focus was inside the
  panel, it lands on the trigger, never on `body`. A dialog or sheet
  opened from inside a panel consumes Escape first.
- Pointer down outside trigger and panel closes the panel without
  moving focus. Activating the trigger toggles. Activating a link
  inside a panel closes the panel before navigation proceeds, unless
  the host cancels the panel-change event.
- One panel at a time, and the search popup counts as a panel for this
  rule (section 3.2). Opening any panel closes the others in the same
  frame; there is no crossfade between panels.

### 5.3 Category hover intent

- Fine pointer only (`hover: hover` and `pointer: fine`), desktop and
  tablet triggers: pointer entering the trigger or the open panel
  starts a 180ms (`--bz-duration-2`) open timer; leaving both starts a
  240ms (`--bz-duration-3`) close timer. Re-entering cancels the close.
  Hover never moves focus and never opens when a different panel is
  open by click or keyboard — hover intent yields to explicit state.
- Click or tap toggles immediately and cancels pending hover timers.
  Touch first tap opens, second tap on the trigger closes; there is no
  hover state on touch. Keyboard activation (Enter or Space, native
  button timing) toggles immediately.
- Account, notifications, and location panels never open on hover:
  personal surfaces open on explicit activation only.

### 5.4 Panel content honesty

The header imposes no content, but the integration contract binds the
slotted panels: account panel states the dot's reason in words;
notification items carry real timestamps from host data; location
picker offers manual selection with equal status beside any
current-location action and never presents an IP guess as chosen;
category menu shows real category names and, only with real totals,
counts. Absent data renders the panel's own empty state, never demo
content. These are the panels' specs to enforce; the header acceptance
fixture composes them and checks the seams (MH-19 to MH-29).

## 6. Sticky behaviour and compaction

### 6.1 Sticky host

- `mode="sticky"` (default): the host element itself is
  `position: sticky`, `inset-block-start: 0`, except at container 1024
  and up with a utility strip assigned, where
  `inset-block-start: calc(-1 * 44px)` lets the utility strip scroll
  away while main and category rows stick. The offset equals the
  utility row height exactly; with no utility slot the offset is 0.
- The bar is solid `--bz-surface-raised` at all times. No
  `backdrop-filter`, no translucency, in any mode or theme. Separation
  from scrolling content: 1px `--bz-border` bottom hairline plus
  `--bz-shadow-sticky-bottom` (elevation level 2, content-facing edge
  only). Radius 0 on every edge; the header is viewport-flush chrome.
- `mode="contained"`: normal block in flow, no sticky positioning, no
  compaction, no safe-area padding. This is the showcase, embedded, and
  standalone-fixture form. Panels still disclose. Contained mode never
  self-hides at any width.
- The host parent must not create a scroll container or `overflow:
  hidden` ancestor between the header and the page scroller; the shell
  recipe (section 6.4) states this as a host obligation, and the
  composed fixture proves sticking on a real scrolling page (MH-30).

### 6.2 Compaction

- Enabled only in sticky mode, `kind="default"`, and container 400 and
  up on mobile widths; tablet (768 to 1023) has one row height and
  compaction is a no-op there (state stays expanded, geometry never
  changes); desktop compaction collapses the category row and shrinks
  the main row 72px to 64px; mobile compaction (400 to 767) swaps the
  two-row expanded form for the 60px single row, hiding bell, location
  chip, and the wordmark form of the logo.
- Thresholds with hysteresis: compact engages when scroll offset
  reaches 120px, releases when it falls to 96px or below — 24px of
  travel between thresholds so the header cannot flicker at the
  boundary. The swap is instant in both directions
  (`--bz-duration-0`), in full and reduced motion alike; no height,
  padding, or opacity interpolation (conflict C4).
- Never hide-on-scroll: the compact bar is always visible while
  scrolled. There is no attribute to enable hiding.
- Deferral: compaction does not engage or release while focus is inside
  a collapsing region (utility strip, category row, bell, location
  chip, mobile search row) or while any panel is open. The pending
  state applies on the next scroll event after focus leaves or the
  panel closes, if the threshold still holds. Focus in retained
  controls (logo, desktop search, wishlist, account, cart) does not
  defer.
- `compact-state="auto"` (default) is the scroll-driven behaviour
  above. `compact-state="compact"` and `"expanded"` force the state
  regardless of scroll (host control for surfaces like embedded
  webviews with their own scroller). The actual state always reflects
  as `data-state="expanded"` or `data-state="compact"` on the host and
  fires `bz-header-compact-change` on change.
- Content jump: compaction shrinks the host's flow height (48px mobile,
  56px desktop). The swap must not move the reading position: browser
  scroll anchoring is the first mechanism, and the acceptance check
  measures the viewport offset of a marked content element across the
  swap (MH-35, tolerance 2px). If anchoring is unavailable in a target
  browser, the applier compensates scroll offset by the height delta
  in the same frame; it never animates the delta away.

### 6.3 Safe area

- Inline insets use the symmetric gutter rule of section 1.2 in both
  modes that touch viewport edges. No interactive element sits inside
  a safe-area inset zone; insets are padding, never target space.
- Top inset: in standalone PWA mode the shell adds
  `padding-block-start: env(safe-area-inset-top)` to the header host
  wrapper and grows `--bz-header-h` by the same amount via `calc()`.
  In browser mode the inset is 0 and nothing changes. The component
  itself reads no top inset, so contained fixtures are unaffected.

### 6.4 Published tokens and shell contract

Shadow DOM cannot write to the host's parent, so publication is a shell
contract. The shell sets, per breakpoint and from the header
`data-state`:

| Token | Value |
| --- | --- |
| `--bz-header-h` | current sticky height from section 1.1 (109 / 61 / 65 / 121 / 65px), plus error-row and PWA top-inset additions |
| `--bz-header-h-compact` | 61px mobile, 65px tablet and desktop, 65px checkout |
| `--bz-scroll-pad-top` | `calc(var(--bz-header-h-compact) + 16px)` |

Shell recipe: `scroll-padding-block-start: var(--bz-scroll-pad-top)` on
the scroller; anchored sections carry
`scroll-margin-block-start: var(--bz-scroll-pad-top)`; sticky elements
inside components (summary column, filter sidebar, buy box) offset from
`calc(var(--bz-header-h-compact) + 16px)` and never hardcode a header
height. Scroll padding uses the compact height because any scroll that
brings an anchor into view also triggers compaction. The token updates
at the start of the compaction swap so offsets are correct throughout.
The header wrapper for container queries is a full-inline-size
`bz-shell` container around the header only, distinct from the capped
content shell (conflict C13):

```text
<div class="bz-shell">          full inline size, header chrome
  <bz-market-header>...</bz-market-header>
</div>
<div class="bz-shell">          capped content column
  <main>...</main>
</div>
```

## 7. Tokens, icons, typography

### 7.1 Colour tokens (names only; values from the canonical tables)

| Element / state | Tokens |
| --- | --- |
| Bar background | `--bz-surface-raised` |
| Bar bottom border | `--bz-border` |
| Utility strip | background `--bz-surface-muted`, border `--bz-border`, text `--bz-text-muted`, links `--bz-text` |
| Logo wordmark | `--bz-text`; mark inherits `currentColor` |
| Action rest | transparent, icon and label `--bz-text` |
| Action hover | `--bz-surface-muted` wash |
| Action pressed | `--bz-surface-inset` wash |
| Action current | icon and label `--bz-primary-text`, underline `--bz-primary` |
| Panel-open trigger | `--bz-primary-soft` wash, icon and label `--bz-primary-text` |
| Category trigger rest | `--bz-primary-soft` background, `--bz-primary-text` icon and label |
| Category trigger open | `--bz-primary` background, `--bz-on-primary` icon and label |
| Location prefix / prompt | `--bz-text-muted`; locality `--bz-text` |
| Location unserviceable mark | `--bz-warning-text` |
| Account error mark | `--bz-danger-text` |
| Count badge | `--bz-primary` fill, `--bz-on-primary` text, ring `--bz-surface-raised` |
| Dot badge | `--bz-primary` fill, ring `--bz-surface-raised` |
| Error row | `--bz-danger-tint` background, `--bz-danger-text` icon and heading text, `--bz-text` body |
| Skeleton bars | `--bz-surface-muted` |
| Disabled action | icon and label `--bz-text-muted`, wash none |
| Focus ring | `--bz-focus-inner` 2px inner band, `--bz-focus-ring` 3px outer band |
| Sticky shadow | `--bz-shadow-sticky-bottom` |

Banned in this component: `--bz-accent` (marigold, stars only),
`--bz-sale` and `--bz-on-sale` (a header badge is not a sale surface),
`--bz-saved` (section 3.4), category tints `--bz-cat-*` as row or
trigger backgrounds, primitive `--bz-p-*` references, and any raw hex
outside the one alias block. Body CSS uses private `--_*` aliases with
no fallbacks; alias literals equal the canonical colour tables
(fallback drift is a validator failure).

Non-colour tokens consumed: `--bz-space-1/2/3/4/5/6`, `--bz-gutter`,
`--bz-shell-max`, `--bz-shell-wide`, `--bz-control-h`,
`--bz-control-h-min`, `--bz-control-h-nav`, `--bz-radius-xs`,
`--bz-radius-md`, `--bz-radius-pill`, `--bz-radius-round`,
`--bz-shadow-sticky-bottom`, `--bz-duration-0/1/2/3`,
`--bz-ease-standard`, `--bz-header-h`, `--bz-header-h-compact`,
`--bz-scroll-pad-top`, and the popover-band z token by role (conflict
C17). No numeric z-index is invented in the component.

### 7.2 Icon keys

Keys only. The component embeds the delivered bodies for exactly these
keys plus `generic`; hosts never pass raw SVG or emoji, and no
attribute accepts an icon key — glyphs are fixed by meaning.

| Key | Where | Size | RTL |
| --- | --- | --- | --- |
| `heart` / `heart-fill` | wishlist action / current or open | 24px | keep |
| `bell` / `bell-fill` | notifications action / current or open | 24px | keep |
| `user` / `user-fill` | account action / current or open | 24px | keep |
| `cart` / `cart-fill` | cart action / current | 24px | flip (R1) |
| `pin` / `pin-fill` | location trigger / set or open | 20px | keep |
| `menu` | category trigger | 20px desktop, 24px tablet | keep |
| `chevron-down` | category and location disclosure affordance | 16px | keep |
| `help` | checkout help action | 24px | keep |
| `warning-triangle` | location unserviceable | 16px | keep |
| `error-cross` | account error, error row | 16px | keep |
| `close` | error row dismiss | 20px | keep |
| `spinner-arc` | location pending | 18px | keep |
| `generic` | unknown-key fallback only; never rendered by design | 24px | keep |

Filled variants mean current destination or open panel in this
component, nothing else. `close` is canonical; the removed `x` key is
never used. Every glyph is `aria-hidden="true"`, `focusable="false"`,
no title, no role; meaning is paired with visible text or the control's
accessible name. The search glyph belongs to the slotted search
component, not the header.

### 7.3 Typography

| Element | Role |
| --- | --- |
| Brand wordmark | 20px / 18px, weight 700, tracking -0.01em Latin, reset in Bangla |
| Action label | `nav-label`: 11px weight 600 Latin, 12px Bangla, line-height 1.30 / 1.45 |
| Location prefix | `caption`: 12px weight 400 Latin, `small` 13px Bangla |
| Location locality, category label, category links | `label`: 14px weight 600 |
| Utility text | `small`: 13px; links weight 600 |
| Badge number | `badge`: 11px weight 700, tabular, Latin digits |
| Error row text | `small`: 13px, weight 600 for the host heading phrase |
| Step slot | host-owned; header sets no type inside the slot |

Weights are 400 / 600 / 700 only; the shipped brand weight 800 is
deleted. System stacks with Bangla faces structurally appended outside
the host font variable, per `typography.md`. Reserved row heights are
sized for Bangla line-height first; toggling language causes no layout
shift. No uppercase transform on any string that can contain Bangla;
the utility strip never uppercases host copy.

## 8. States

State is the cross of whole-header state, per-action state, panel
state, and sticky state. Every state below is reachable and testable;
no state is colour-only. Paint transitions use `--bz-duration-1`
(120ms) for background colour only; geometry never animates between
states except the chevron rotation and badge pop specified earlier.

### 8.1 Per-action states

| State | Rendering | Behaviour |
| --- | --- | --- |
| Default | section 3.1 rest | activates per precedence (panel, link, event) |
| Hover | wash, fine pointer only | hover never opens account, bell, or location panels; category hover per section 5.3 |
| Active / pressed | inset wash | native activation timing; no hand-written Enter/Space handler |
| Focus-visible | double ring, section 11.3 | ring instant, never transitioned |
| Current | filled icon, weight 700, underline bar, `aria-current` | re-activating the current link action emits nothing and prevents reload; panel triggers still toggle |
| Panel open | soft wash or solid category trigger, `aria-expanded="true"` | section 5 |
| Disabled (per action via whole-header `disabled`, or pending location/account) | muted icon and label, no wash | `aria-disabled="true"`, tab stop retained, activation suppressed, no event |
| Loading (account pending, location pending) | section 3.6 / 3.3 | trigger inert, geometry reserved, `aria-busy` |
| Error (account error, location unserviceable) | status glyph plus host words | trigger still activates unless host disables the whole header |

### 8.2 Whole-header `disabled`

Boolean presence attribute. Every header-owned trigger and the logo
link become non-activating with `aria-disabled="true"` (anchors render
without `href` behaviour, buttons keep their tab position; native
`disabled` is never used, so tab order never changes with state).
Badges and labels remain readable; the bar takes a
`--bz-surface-muted` wash over `--bz-surface-raised` rows. The search
and panel wrappers receive `inert`, so slotted controls cannot be
focused or activated while the header is disabled; hosts that need a
live search inside a disabled header do not disable the header. Panels
close on entering disabled, focus returning to the trigger. No events
fire while disabled. A disabled header that a user might expect to use
carries a host reason in the error row or adjacent page copy; silent
dead chrome is banned.

### 8.3 Whole-header `loading`

Boolean presence attribute for initial identity resolution. Rows keep
exact geometry; logo region, action icon columns, and labels render as
skeleton bars (`--bz-surface-muted`, radius `--bz-radius-xs`, label bar
40px by 11px, icon bar 24px square); the search slot shows the host's
own skeleton or stays empty at reserved geometry. The header element
carries `aria-busy="true"`; skeleton content is `aria-hidden`;
triggers are `aria-disabled` and inert as in section 8.2. No spinner
spins in the bar, no shimmer animation runs in chrome, and no label or
count is guessed. Loading ends when the host removes the attribute;
content patches in without geometry change. There is no internal
timeout and no progress claim.

### 8.4 `error` row

`error` string attribute, host copy, rendered as a row below the
category row (or main row where no category row exists): min block size
44px, inline padding equals gutter, `error-cross` 16px in
`--bz-danger-text`, gap `--bz-space-4`, text `small` role, background
`--bz-danger-tint`, top hairline `--bz-border`. The row is
`role="alert"` only when the error appears after initial render; on
initial render it is plain content in reading order (no announcement
storm on page load). With `error-dismissible`, a 44px dismiss button
(`close` icon 20px, host dismiss label from strings) sits at the inline
end; activating it emits cancelable `bz-header-error-dismiss` and the
host clears `error`. The component never dismisses its own error,
never auto-expires it, and never invents the message. Empty-string
`error` renders nothing.

### 8.5 Empty and unconfigured

- No logo slot and no `brand-name`: logo region renders empty at
  reserved target geometry, `data-state` gains no special value, and
  the validator fails production fixtures. The header never substitutes
  the BazaarUI lockup or a demo brand for a host shop.
- No search slot in `kind="default"`: empty reserved column (section
  3.2), validator failure.
- No actions configured: the action group renders nothing; search
  flexes into the space. A header of logo plus search is legal for
  narrow campaign surfaces.
- Nothing configured at all: the bar renders at mobile expanded
  geometry with empty regions. This is the empty fixture state, shown
  in the showcase labelled as unconfigured; it is never a demo header
  with invented destinations.

### 8.6 Invalid data

Invalid enum values (`kind`, `mode`, `account-state`,
`location-state`, `open-panel`, `value`, `compact-state`) render the
safe member named in section 10.1 and warn in showcase validation;
they never render broken geometry. Invalid counts render as unknown
(section 4.2). Rejected hrefs degrade the action to a button emitting
the select event with `href: null`; the rejected value never reaches
the DOM. Duplicate or unknown slot assignments follow native slot
behaviour; extra assigned nodes beyond the first panel component are
host error, flagged by the fixture, never reordered by the header.

## 9. Responsive behaviour

### 9.1 Summary by container

| Aspect | Below 400 | 400 to 767 | 768 to 1023 | 1024 and up |
| --- | --- | --- | --- | --- |
| Rows | logo row + search row | same, compact single row when scrolled | main row | utility + main + category |
| Logo | lockup max 120px, mark-only with location chip | same; mark-only compact | lockup max 120px | lockup max 160px |
| Location | chip when set / required | chip; hidden compact | omitted, chip when required | two-line trigger |
| Search | full row | full row; inline compact | inline flex | inline flex |
| Wishlist, account | bottom nav | bottom nav | header, labelled | header, labelled |
| Bell, cart | header icon-only | header; cart only compact | header, labelled | header, labelled |
| Category | bottom nav | bottom nav | menu trigger + panel | labelled trigger + links + panel |
| Bottom nav (shell) | visible fixed | visible fixed | hidden | hidden |
| Sticky height | 109px | 109 / 61px | 65px | 121 / 65px |

Density: the header is never compact-density. `data-density="compact"`
on an ancestor does not shrink header targets, labels, or rows; chrome
is a purchase-path surface at every width.

Text scaling: at 200 percent text scale rows grow by `min-block-size`
semantics — action labels truncate before rows clip, the search shell
keeps its 16px input floor, and the shell height tokens follow measured
geometry. No label is ever hidden to make room; truncation with full
accessible name is the only relief.

### 9.2 Tablet ruling (bottom-nav C11 answered)

Confirmed: at container 768 to 1023 this header carries wishlist and
account as labelled actions, plus bell, cart, category trigger, logo,
and search (section 1.3 budget). Therefore the shell hides the fixed
bottom nav from 768 up whenever this header is the page chrome, and
sets the bottom clearance token to 0 in the same rule. A host whose
tablet header omits wishlist or account labels has an incomplete
header: the shell must keep the bottom nav in that case and owns the
badge-source agreement. The one tablet omission by design is location,
which returns as a chip under `location-required` at the cost of the
bell (notifications stay reachable through the account panel); hosts
for whom both location and bell are mandatory at tablet widths must
accept a wider shell or the bottom nav — the header does not shrink
targets or search below their floors to fit both.

### 9.3 Landscape and foldables

No orientation-specific header form exists. A wide phone in landscape
crosses the 768 container threshold and receives the tablet anatomy;
a narrow desktop window receives the mobile anatomy. Container width,
not device class, decides. The bottom nav's landscape compact row is
that component's contract and does not change header geometry.

## 10. API

Phase 1 grammar: closed attribute types, one parser per type, invalid
values render unavailable or the safe enum member (never zero, never a
default choice), no data defaults, selection is `value`, identity is
echoed in events, state attributes are `disabled` / `loading` /
`error`, kind enums use `kind`, every attribute has a camelCase
property, pre-upgrade property capture, controlled state, named slots
only, private internals. Events follow `bz-entity-verb` with literal
names, identity first, cancelable only where the host may veto, no-op
suppression, bubbles and composed. One breaking release; no alias
shims inside the component.

### 10.1 Attributes

| Attribute | Type | Default | Meaning |
| --- | --- | --- | --- |
| `kind` | enum `default` / `checkout` | `default` (presentational) | Anatomy per section 3.10. Invalid renders `default` |
| `mode` | enum `sticky` / `contained` | `sticky` (presentational) | Section 6.1. Invalid renders `contained` |
| `compact-state` | enum `auto` / `compact` / `expanded` | `auto` | Section 6.2. Invalid renders `auto` |
| `value` | enum `home` / `wishlist` / `notifications` / `account` / `cart` / `none` | absent = none | Current destination id, host-controlled. Unknown renders none, never home |
| `open-panel` | enum `none` / `category` / `account` / `notifications` / `location` | absent = uncontrolled | Host-controlled open panel when present (section 10.3) |
| `brand-name` | string | absent | Wordmark fallback text and mark-only name source |
| `home-href` | url, allowlisted | absent | Logo link target; absent renders button form |
| `wishlist-label`, `cart-label`, `notifications-label`, `category-label`, `help-label` | string | absent | Visible label; presence configures the action |
| `account-label` | string | absent | Guest / pending / error visible label, by state |
| `account-name` | string | absent | Signed-in display name label |
| `account-state` | enum `guest` / `signed-in` / `pending` / `error` | absent = no account action | Section 3.6 |
| `location-label` | string | absent | Prompt (unknown) or locality (set / unserviceable) |
| `location-state` | enum `unknown` / `set` / `pending` / `unserviceable` | absent = no location trigger | Section 3.3 |
| `location-required` | boolean presence | absent | Pricing-dependent: show chip on mobile, chip at tablet |
| `wishlist-href`, `cart-href`, `notifications-href`, `account-href`, `location-href`, `help-href` | url, allowlisted | absent | Link form when no panel slot is assigned |
| `cart-count`, `wishlist-count`, `notifications-count` | count | absent = unknown | Section 4.2 |
| `wishlist-dot`, `notifications-dot`, `account-dot` | boolean presence | absent | Section 4.3 |
| `disabled` | boolean presence | absent | Section 8.2 |
| `loading` | boolean presence | absent | Section 8.3 |
| `error` | string | absent | Section 8.4; empty string renders nothing |
| `error-dismissible` | boolean presence | absent | Shows the error-row dismiss button |
| `theme` | enum per library theme contract | inherit | Theme precedence section 12.1 |
| `motion` | enum `auto` / `reduce` | `auto` | There is no `full` value; nothing countermands an OS reduce setting |
| `locale` | string | resolved per i18n law | Attribute, ancestor `lang`, document `lang`, English |
| `numerals` | enum `latn` / `beng` | ratified default | Prose numerals in phrases; badge digits stay Latin tabular |

Boolean attributes are presence-only: `disabled="false"` is still
disabled, and the validator flags the fixture. Count attributes parse
with the shared count parser; the property form accepts an integer or
`null` for unknown. String attributes are never reflected back from
property sets except `value`, `open-panel`, and `compact-state`, which
the host may read for routing and shell tokens; reflection never
triggers a re-render loop. `data-state` on the host is component-owned
output (expanded / compact), never host input.

### 10.2 Properties

| Property | Type | Contract |
| --- | --- | --- |
| `strings` | object | String catalog overrides (section 10.4); partial objects merge over built-in English defaults |
| `compact` | boolean, read-only | Actual compact state, mirroring `data-state` |
| All attributes above | mirrored | CamelCase mirrors (`brandName`, `homeHref`, `cartCount`, `accountState`, `openPanel`, `compactState`, and so on) with pre-upgrade capture |

Setting a count, label, or state property patches the existing action
node in place: badge text, hidden phrase, label text, and icon variant
update without replacing the trigger element, so focus, hover, and
panel state survive. Adding a label inserts one action; removing it
removes that action and, if it held focus, moves focus to the next
action, else the previous, else the logo link — never to `body`.

### 10.3 Controlled panel state

Without `open-panel`, panel state is internal: triggers toggle,
Escape and outside pointer close, and `bz-header-panel-change` reports
each change. When the host sets `open-panel` (attribute or property),
the panel becomes controlled: trigger activation, Escape, and outside
pointer emit `bz-header-panel-change` as a request with the requested
panel, and the visible panel changes only when the host writes the new
value. A host that ignores the request keeps the panel as it was; the
trigger's `aria-expanded` always mirrors the visible panel, never the
request. This mirrors the search component's controlled `open`
contract.

### 10.4 Strings catalog

Every user-facing string the component itself renders is overridable
via the `strings` property; visible labels arrive as attributes
(section 10.1) and are host copy, not catalog entries. Keys:
`actionsNavLabel`, `categoryNavLabel`, `homePhrase` (template with
`{brand}`), `locationPrefix`, `accountPhrase` (template with
`{name}`), `accountPendingPhrase`, `cartBadgeOne`, `cartBadgeOther`,
`cartBadgeEmpty`, `wishlistBadgeOne`, `wishlistBadgeOther`,
`wishlistBadgeEmpty`, `wishlistDotPhrase`, `notificationsBadgeOne`,
`notificationsBadgeOther`, `notificationsBadgeEmpty`,
`notificationsDotPhrase`, `accountDotPhrase`, `categoryPanelLabel`,
`accountPanelLabel`, `notificationsPanelLabel`, `locationPanelLabel`,
`errorDismissLabel`. Templates are whole strings with named
placeholders, never concatenated fragments; mixed-direction values
inside templates are bidi-isolated. Bangla templates are supplied whole
by the host copy table in real Bengali script, reviewed by a Bangla
speaker, never Banglish. No literal user-facing string exists outside
the defaults table, and the defaults contain no claim, count, or place
name.

### 10.5 Slots

| Slot | Content | Rules |
| --- | --- | --- |
| `logo` | host mark or lockup | no interactive descendants; geometry caps section 2 |
| `logo-compact` | mark-only form | optional; 44px wrapper |
| `search` | `bz-search-bar kind="header"` | required in default kind; section 3.2 |
| `utility` | host links / language control | desktop only; section 3.9 |
| `category-links` | host category anchors | desktop row; section 3.8 |
| `category-panel` | `bz-category-menu` | disclosure navigation; section 5 |
| `account-panel` | account menu / sign-in panel | host-owned internals |
| `notifications-panel` | notification list | host-owned internals |
| `location-panel` | location picker | host-owned internals |
| `step` | checkout progress | checkout kind only |

Named slots only; no default slot. Slotted content keeps light-DOM
semantics and is never reordered, cloned, or given header-owned roles.
Assigning a panel slot converts its trigger to disclosure form
(section 3.1 precedence); unassigning reverts it in the same frame and
closes the panel.

### 10.6 Events and migration

All events bubble and are composed. Identity (`id`, `panel`) comes
first in every payload and is unlocalised. No event carries a price,
count value beyond what the host already set, location beyond a
locality id the panel itself emits, or any personal data.

| Event | Cancelable | Detail | Fires |
| --- | --- | --- | --- |
| `bz-header-select` | yes | `{ id, href }` where id is `home` / `wishlist` / `notifications` / `account` / `cart` / `location` / `help`, href is the allowlisted href or `null` | Primary unmodified activation of a link-form or button-form action that is not the current destination. `preventDefault()` vetoes navigation so the host router can take over |
| `bz-header-panel-change` | yes | `{ panel, previousPanel, reason }`, reason `trigger` / `hover` / `escape` / `outside` / `focus-leave` / `host` / `search` | Panel opened, closed, or (controlled mode) requested. Veto keeps the current panel |
| `bz-header-compact-change` | no | `{ compact, previousCompact, reason }`, reason `scroll` / `host` | Actual compact state changed; the shell updates height tokens from `data-state` |
| `bz-header-error-dismiss` | yes | `{}` | Error-row dismiss activated; host clears `error` |

Modified clicks (ctrl, cmd, shift, alt, middle button) on anchors are
not intercepted and emit nothing. Re-activating the current destination
emits nothing. Disabled, loading, and pending triggers emit nothing.
No badge-change, count-change, or visibility events exist; those are
host-owned state the host already knows.

Migration from the shipped component (breaking release, no dual
emission):

| Shipped | Redesigned |
| --- | --- |
| `brand` default `"Bazaar"`, accent dot | `brand-name`, no default, no dot; `logo` slot precedence |
| `account-label` default `"Account"` | host label per account state; absent state renders no action |
| `cart-count` / `wishlist-count`, hidden at 0, clamped parse | count grammar section 4.2; absent unknown, invalid unknown, never clamped |
| Marigold badges | `--bz-primary` fill, `--bz-on-primary` text |
| `bz-logo-click`, `bz-wishlist-click`, `bz-cart-click`, `bz-account-click` with empty detail | one cancelable `bz-header-select` with `{ id, href }`; panel triggers emit `bz-header-panel-change` |
| Labels hidden below 640px viewport query | container anatomy section 9; wishlist/account move to bottom nav below 768, bell/cart icon-only with named controls |
| Sticky inner header, 1280px cap, wrap layout | sticky host, shell column cap, exact row geometry, compaction |
| Full re-render per attribute change | render once, patch in place, focus survives |

Href allowlist (all `*-href`): relative references and absolute
`http:` / `https:` URLs allowed; `javascript:`, `data:`, `vbscript:`,
any other scheme, protocol-relative references, and values with
embedded whitespace or control characters rejected. No `target`
support; external destinations navigate in place unless the host router
intercepts the cancelable event.

## 11. Accessibility

### 11.1 Landmarks and structure

- One internal `<header>` element, no explicit role; the host page
  contains exactly one `bz-market-header` in default or checkout kind,
  so the banner landmark is unique. Contained showcase instances are
  labelled specimens in documentation pages, not page chrome.
- The action group is a `<nav>` with the host `actionsNavLabel`; the
  category row is a separate `<nav>` with `categoryNavLabel`; the two
  labels must differ, and both must differ from the bottom-nav label
  and any breadcrumb label on the page. Utility links are a plain list
  inside the header, not a third nav landmark.
- Actions are list items in reading order. DOM order equals visual
  order equals tab order at every container width: utility, logo,
  location, search, wishlist, bell, account, cart, category trigger,
  category links on desktop; logo, location chip, bell, cart, search on
  mobile; category trigger, logo, search, wishlist, bell, account,
  cart on tablet. Panel wrappers follow their triggers (section 5.1).
  Visual reordering that diverges from DOM order is banned; responsive
  hiding removes the node from tab order entirely (`display: none` on
  the wrapper), never `visibility` tricks that leave ghost stops.
- Skip links are a host pattern placed before the header; the header
  renders none and never traps the first tab stop.

### 11.2 Keyboard

- Native elements only: anchors navigate, buttons activate on native
  Enter/Space timing. No roving tabindex in the header; navigation
  landmarks are not composite widgets and every link and trigger is a
  tab stop. No positive `tabindex` anywhere; the host element carries
  no `tabindex`, role, or `aria-label`.
- Tab-stop budget: the desktop main row is eight stops (logo, location,
  search input, search submit, wishlist, bell, account, cart).
  Utility links, category trigger and links, and search adornments
  (clear, mic, camera) are additional stops the host counts in its
  surface budget (conflict C12). Hosts keep utility links to four or
  fewer and category links to what fits the row without scrolling
  where possible.
- Escape closes exactly one topmost layer via the overlay stack
  (section 5.2). Arrow keys are never intercepted by the header;
  category panel arrow behaviour, if any, belongs to
  `bz-category-menu` under the disclosure-navigation model, and the
  search combobox owns its arrows. Home and End are not header keys.
- Focus is never lost to `body` by the header's own doing: patch,
  removal, disable, compaction, and panel close each have the named
  destination in sections 5.2, 6.2, 8.2, and 10.2. Initial focus is
  never moved on page load; no autofocus anywhere in chrome.

### 11.3 Focus indicator

Double ring from `focus-forced-colors.md`: 2px inner band
`--bz-focus-inner`, 3px outer band `--bz-focus-ring`, 5px total
footprint, instant appearance, never shadow-only, never marigold or a
semantic colour.

- External construction where row padding gives at least 6px clearance:
  tablet and desktop actions (52px target in 64px / 72px rows), tablet
  and desktop logo and location, checkout help.
- Inset construction where clearance is under 6px: mobile logo-row
  targets (52px row), mobile compact cart, category trigger and links
  (44px target in a 48px row), utility links (44px target in a 44px
  row), location chip, and any target whose external ring would cross
  the bar's bottom hairline. The inset ring is drawn inside the target box with the
  same two bands; the badge paints above the ring and the ring stays
  visible on all four sides (check MH-44).
- Exactly one ring at a time: when the slotted search shell shows its
  focus ring, header triggers show none, and vice versa. Focus ring
  geometry never changes layout; outline and shadow only.

### 11.4 Names, announcements, touch

- Names come from content: visible label, then visually hidden badge
  or state phrase (sections 4.5, 3.6). Label-in-name holds for every
  action, so voice control ("click Cart") matches. Icon-only mobile
  actions carry the host label in a visually hidden span, not an
  `aria-label`, keeping one name source.
- The header owns no live region (section 4.5). The error row's
  conditional `role="alert"` (section 8.4) is the only announcement
  surface, and it carries host copy.
- Every target is at least 44px in both dimensions; header actions are
  52px block size. Adjacent targets never overlap. The category links
  region and utility strip meet the same floor (section 3.9).

## 12. Dark, forced-colors, reduced motion, Bangla, RTL

### 12.1 Dark mode

Theme precedence per component: `theme` attribute, then host `--bz-*`
tokens, then OS `prefers-color-scheme`. The alias block carries light
literals and a dark media-query override from the canonical dark
table, so a standalone header with no host theme is correct in both
modes. Dark elevation is by lightness: the bar sits on
`--bz-surface-raised` above the page background, the search shell
(surface tier, owned by the search component) stays distinguishable
inside it, panels sit on `--bz-surface-overlay`. Badge fill and text
take the dark `--bz-primary` / `--bz-on-primary` pair; the badge ring
matches the dark bar surface. Family lightness rank is identical in
light and dark, so current, open, and hover states keep their relative
order. No state inverts meaning between themes.

### 12.2 Forced-colors

A forced-colors block ships unconditionally; `forced-color-adjust:
none` appears nowhere in the component, including the logo.

| Element | Mapping |
| --- | --- |
| Bar | `Canvas` background, `1px solid ButtonBorder` bottom border; sticky shadow removed, border carries separation |
| Utility strip | `Canvas`, bottom border `ButtonBorder`, text `CanvasText`, links `LinkText` underlined |
| Logo | `CanvasText`; mark recolours via `currentColor` |
| Actions | `ButtonText` on `Canvas`; hover and pressed washes removed, underline on hover for link-form actions |
| Current action | filled icon retained, weight 700, underline bar `Highlight` |
| Open trigger | `Highlight` background, `HighlightText` icon and label; category trigger same |
| Count badge | `Highlight` background, `HighlightText` text, `1px solid Highlight` border |
| Dot badge | `CanvasText` fill, `2px solid Canvas` ring; the name phrase carries the fact |
| Location chip | `Canvas`, `1px solid ButtonBorder`, text `CanvasText` |
| Error row | `Canvas`, top border `ButtonBorder`, icon and text `CanvasText` |
| Skeleton bars | `Canvas` with `1px solid ButtonBorder` outline so loading geometry stays visible |
| Focus | `Highlight` outline construction per focus spec section 7.3; `HighlightText` outline when the focused trigger is the open or current one |
| Disabled | `GrayText` icon and label |

### 12.3 Reduced motion

Compaction is already instant in both modes (section 6.2). Badge pop is
removed (section 4.6). Chevron rotation becomes an instant swap.
Background paint transitions collapse to `--bz-duration-0`. Panel
enter and exit are instant with final geometry from frame one;
keyboard and pointer are available immediately in both modes. End
states are identical between full and reduced motion for every state
in section 8; the browser matrix checks parity cell by cell.

### 12.4 Bangla

- Labels, phrases, and panel copy are host-supplied in real Bengali
  script. The component never transliterates, never guesses a Bangla
  form, and never renders Banglish as a label.
- Reserved geometry is Bangla-first: `nav-label` at 12px with 1.45
  line-height fits the 52px action column without row growth; the
  location prefix steps up to `small`; truncation is grapheme-safe and
  never splits a conjunct or combining mark.
- Badge digits stay Latin tabular in both languages (ratified numeral
  default for counts in chrome); the exact count inside the accessible
  phrase follows the host numeral setting. Prices do not appear in the
  header; no taka formatting exists in this component.
- Language toggle causes no layout shift: row heights, action widths,
  and search position are identical in English and Bangla fixtures
  (check MH-49). Canonical short Bangla action labels are host copy;
  fit at container 768 with the section 1.3 budget is the acceptance
  test, and a label that truncates at 768 is shortened in copy, never
  shrunk below the 11px floor (conflict C18).

### 12.5 RTL

- Logical properties throughout: row order, panel anchoring, badge
  anchor, underline insets, and scroll padding mirror automatically.
  DOM order is unchanged; reading order follows direction.
- Icon flips come only from the shared flip registry: `cart` and
  `cart-fill` flip; `heart`, `user`, `bell`, `pin`, `menu`,
  `chevron-down`, `help`, and status glyphs keep. The logo mark never
  mirrors. No per-component `[dir="rtl"]` transform is written here.
- Host strings with mixed direction (locality names, display names,
  brand names) are bidi-isolated at render; truncation respects the
  isolated run. The search field's internal bidi behaviour belongs to
  the search component.

## 13. Acceptance checks for appliers

Each check is measurable in CI (static validator, browser test, or
screenshot matrix). Exact means pixel or string equality at default
root font size unless stated. Fixtures use fictional, labelled demo
identity and counts; no real-looking shop, person, or order data.

Geometry and tokens:

- MH-01. Sticky heights measure exactly 109 / 61 / 65 / 121 / 65px for
  mobile expanded, mobile compact, tablet, desktop expanded, desktop
  compact, and 65px for checkout at containers 320, 480, 768, 1024,
  and 1440, full anatomy, no error row.
- MH-02. Row content caps at 1200px (1440px with `--bz-shell-wide`)
  and aligns with the page column edges at container 1440; gutters
  measure 16 / 20 / 24 / 32 / 40px at the section 1.2 viewports.
- MH-03. Search column inline size is at least 240px at containers
  320 (full row), 400 (compact), 768, and 1024 with maximum-cap logo,
  location, and labels; no horizontal page overflow at 320.
- MH-04. Logo lockup: mark max 32px block, wordmark 20px / 18px weight
  700, compact form inside a 44px target at container 400, clear space
  unobstructed, no accent dot, no weight 800 anywhere in the file.
- MH-05. Every interactive target measures at least 44px in both
  dimensions; actions 52px block; utility links 44px block; no two
  target boxes overlap, checked by bounding-box intersection over all
  focusable elements in each fixture.
- MH-06. Static scan: no hex outside the alias block; no `--bz-p-*`,
  `--bz-accent`, `--bz-sale`, `--bz-saved`, or `--bz-cat-*` reference;
  no physical properties; no viewport width query; no literal spacing
  outside named exceptions; no emoji in source or rendered output,
  including aria-labels and pseudo-element content.

Actions and badges:

- MH-07. With no labels configured, no action renders and no tab stop
  exists for it; with each label configured, exactly that action
  renders. No default brand, label, or count appears in any fixture.
- MH-08. Wishlist and account are present and labelled at container
  768 and 1023, absent from the header at 767, and present in the
  composed bottom nav at 767 (C11 proof, composed fixture).
- MH-09. Account states: absent renders nothing; guest, signed-in,
  pending, and error render per section 3.6; pending reserves 56px
  geometry from first paint and a guest-to-signed-in swap with pending
  asserted shows no intermediate sign-in label (frame capture).
- MH-10. Location states render per section 3.3; unknown without
  `location-required` renders nothing below 1024; chip present on
  mobile only when set, unserviceable, or required.
- MH-11. Checkout kind renders logo, step slot, and help only, even
  with every other attribute and slot configured.
- MH-12. Count grammar matrix per action: absent, 0, 1, 99, 100, 250,
  -1, 1.5, and non-numeric values render visual badge and accessible
  phrase exactly per section 4.2, including exact 250 in the name with
  `99+` visual.
- MH-13. Dot and count together render count only; banned badge kinds
  per section 4.1 render nothing; dot never animates over a 2s
  observation window.
- MH-14. Badge geometry: count badge 20px min block, anchored -6px /
  -8px from the icon wrapper; `99+` stays inside the target inline-end
  edge at containers 320, 768, 1024, LTR and RTL.
- MH-15. Pop fires once on increase while visible, never on decrease,
  first paint, dot appearance, or reveal from compaction; coalesces
  under rapid increases; absent under reduced motion with identical
  end state.
- MH-16. Badge updates patch in place: the trigger node identity and
  focus survive 20 rapid count changes; no live region exists in the
  shadow tree.
- MH-17. Accessible names equal visible label plus host phrase exactly
  (aria snapshot) for every action, badge state, and account state, in
  English and Bangla fixtures.
- MH-18. Composed fixture: header cart badge and bottom-nav cart badge
  show the same value from one host source at container 390; wishlist
  count in the header does not light the bottom-nav dot.

Panels and category integration:

- MH-19. Each panel slot assignment converts its trigger to disclosure
  form with `aria-expanded` and `aria-controls` resolving inside the
  shadow root; unassignment reverts it and closes the panel.
- MH-20. One panel at a time: opening each panel closes the previous in
  the same frame; opening a panel closes the search popup and the
  search popup opening closes the panel (composed with
  `bz-search-bar`).
- MH-21. Escape closes the topmost layer only and returns focus to its
  trigger from inside the panel, from the trigger, and with a dialog
  opened inside the panel consuming the first Escape.
- MH-22. Outside pointer down closes without moving focus; focus
  leaving trigger plus panel closes; Tab from trigger enters the panel
  before the next action (flattened order assertion).
- MH-23. Category hover intent: 180ms open, 240ms close, cancelled by
  re-entry, fine pointer only; no hover open for account, bell, or
  location; touch first tap opens, second closes; click during a
  pending hover timer toggles immediately.
- MH-24. No `role="menu"`, `menuitem`, or `aria-haspopup` exists in
  the header or the composed category panel; category panel exposes a
  labelled nav landmark with anchor list semantics.
- MH-25. Panel geometry: widths cap per section 5.1, gutter margin
  preserved at container 320, max block size respects the compact
  header token, panel never covers its own trigger.
- MH-26. Controlled `open-panel`: trigger, Escape, and outside pointer
  emit requests without changing the visible panel until the host
  writes; `aria-expanded` mirrors visibility throughout. Uncontrolled
  mode toggles internally and reports each change once.
- MH-27. Canceling `bz-header-panel-change` vetoes open and close;
  canceling `bz-header-select` vetoes navigation; modified clicks emit
  nothing and keep native behaviour.
- MH-28. Category trigger forms: labelled 44px target in the 48px
  desktop row, icon-only 52px at tablet, absent below 768; open state
  solid primary with chevron rotated, closed state primary-soft.
- MH-29. Category links overflow scrolls horizontally with every link
  reachable by keyboard and focus ring fully visible; trigger stays
  fixed in the row.

Sticky and compaction:

- MH-30. Sticky mode: header sticks at the viewport top on a real
  scrolling page; utility strip scrolls away at desktop while main and
  category rows remain; contained mode never sticks.
- MH-31. Compaction engages at scroll offset 120px, releases at 96px,
  with no flicker across 20 boundary crossings; swap completes in one
  frame with no interpolated height (frame capture).
- MH-32. Compaction defers while focus is in utility, category row,
  bell, location chip, or mobile search, and while any panel is open;
  applies after focus leaves if the threshold still holds.
- MH-33. No compaction below container 400, at tablet widths, or in
  checkout kind; `compact-state` forcing works in both directions and
  reflects `data-state` plus one change event per actual change.
- MH-34. Shell tokens: `--bz-scroll-pad-top` equals compact height
  plus 16px; a focused element below the header is never obscured,
  ring included, after keyboard scroll at containers 390 and 1024.
- MH-35. Reading-position stability: a marked content element's
  viewport offset changes by at most 2px across compaction engage and
  release at containers 480 and 1024.
- MH-36. Safe-area: with emulated inline insets, gutter padding equals
  the symmetric max rule and no target intersects an inset zone; PWA
  top inset grows the published header height by the inset amount.

States:

- MH-37. Disabled: all triggers `aria-disabled`, tab order unchanged,
  activation and events suppressed, search and panel wrappers inert,
  open panel closes with focus on its trigger.
- MH-38. Loading: exact row geometry with skeleton bars, `aria-busy`
  on the header, no guessed label or count, content patches in with
  zero geometry delta on completion.
- MH-39. Error row renders host copy at min 44px, adds exactly its
  measured height to the sticky token, dismiss emits the cancelable
  event and only the host clears it; empty-string error renders
  nothing; initial-render error does not announce, later error does.
- MH-40. Empty fixture renders reserved geometry with no invented
  brand, search field, or destination; invalid enums and hrefs degrade
  per section 8.6 with rejected hrefs absent from the DOM.

Accessibility, themes, i18n:

- MH-41. Landmarks: one banner, two distinctly labelled header navs,
  labels distinct from bottom-nav and breadcrumb labels in the composed
  page; axe clean with the documented rule set; aria snapshots match
  per state including Bangla.
- MH-42. Keyboard-only journey: skip link, logo, location, search,
  actions, category trigger and panel, and back, with visible focus at
  every stop and no focus loss to `body` across patch, disable,
  compaction, and panel close.
- MH-43. Main-row tab stops count eight on desktop with search
  adornments off; utility and category stops counted and reported in
  the fixture, not hidden.
- MH-44. Focus ring: 2px inner plus 3px outer bands measured on
  external and inset constructions; badge paints above the ring; ring
  visible on all four sides at containers 320, 768, 1024.
- MH-45. Dark mode: standalone header with no host theme matches the
  canonical dark table via alias literals; bar, search shell, and panel
  tiers distinguishable; badge pair from the dark table.
- MH-46. Forced-colors: every row of the section 12.2 table verified by
  computed style under emulation; no `forced-color-adjust: none` in
  the file; current and open states distinguishable without colour.
- MH-47. Reduced motion: compaction, panel, chevron, and badge end
  states pixel-identical to full motion; no animation runs except none
  at all in chrome.
- MH-48. RTL: row order, panel anchoring, and badge anchor mirror;
  cart glyph flips, heart, user, bell, pin, menu, and logo do not;
  mixed-direction locality and display names truncate without
  reordering neighbouring text.
- MH-49. Bangla fixture at containers 390, 768, 1024: no row growth,
  no label below 11px, no conjunct split in truncation, geometry equal
  to the English fixture within 1px.
- MH-50. 200 percent text scale: no clipped label, no overlapping
  target, search input at least 16px, header still sticky with correct
  published height.

API and static:

- MH-51. API manifest entry matches section 10 exactly: attributes,
  types, properties, slots, event names and payload schemas; literal
  event names only, no dynamic construction; every attribute has a
  camelCase property with pre-upgrade capture proven by test.
- MH-52. Copy review gate: utility strip, location prompt, and strings
  defaults contain no unqualified claim, invented deadline, place name
  presented as chosen, or delivery promise; fixture demo identity is
  labelled fictional.
- MH-53. File budget: the component with its embedded icon bodies stays
  inside its Phase 1 per-file gzip tier; the applier reports the
  measured size against the tier rather than asserting it here.
- MH-54. Standalone proof: the file copied alone outside the repo
  renders minimal and rich fixtures with zero console errors, zero
  network requests beyond the one file, and a clean rendered emoji
  scan.

## 14. Conflicts flagged

Interim rulings applied above are marked; each item needs a settling
ruling from the named seat so Phase 3 does not re-litigate it per file.

- **C1. Badge fill: sale vs primary.** `badges-chips.md` sections 3,
  4.1, 4.2 and its replicated CSS use `--bz-sale` / `--bz-on-sale` for
  count and dot badges; `colour-light.md` section 3 and
  `colour-dark-cvd.md` assign count and dot badges to `--bz-primary` /
  `--bz-on-primary`, and design-integration makes the colour specs
  canonical. Interim ruling: primary fill everywhere in the header,
  matching the bottom-nav spec C3 ruling. Seat 10's replicated badge
  block needs the same correction, or a coordinator ruling that
  badges-chips owns badge fill against the canonical-source ruling.
- **C2. Badge anchor reference box.** `spacing-layout.md` section 6.1
  places the badge 2px from the block-start and 6px from the inline-end
  of the action box; `badges-chips.md` section 6.1 anchors to the icon
  wrapper at -6px / -8px. With a labelled column the two disagree by
  several pixels and the action-box anchor detaches the badge from the
  glyph. Interim ruling: icon-wrapper anchoring, shared with bottom
  nav and compare tray. Seat 3 to restate section 6.1 in wrapper terms.
- **C3. Badge pop scale 1.18 vs 1.2.** `badges-chips.md` section 8
  says 1.18; `motion.md` section 6.4 says 1.2 at 40 percent. Interim
  ruling: motion owns motion, 1.2, matching bottom-nav C4. One spec to
  be corrected so the shared pop is byte-identical across header, nav,
  and tray.
- **C4. Compaction transition.** `spacing-layout.md` section 6.1
  animates the collapsing row block size over 200ms; `motion.md`
  section 6.16 and Phase 1 require an instant class swap at
  `--bz-duration-0`. Interim ruling: instant swap. Seat 3 to remove
  the 200ms height transition from the header table.
- **C5. Utility strip height 36px vs touch floor.** `spacing-layout.md`
  section 6.1 gives a 36px utility strip; the same spec's touch law
  floors every interactive target at 44px, and utility links are
  targets. Interim ruling: 44px utility row, sticky offset -44px,
  sticky visible heights unchanged. Seat 3 to correct the table or
  declare utility links non-interactive text, which this spec rejects.
- **C6. Mobile cart in header vs single badge surface.** Phase 1 header
  IA and `spacing-layout.md` section 6.1 put cart in the mobile header
  (expanded row and compact row); Phase 1 bottom-navigation depth and
  the bottom-nav spec section 5 keep logo, search, and bell only, so
  the bottom nav is the single visible cart badge surface. Interim
  ruling: cart present in the mobile header, one host value feeding
  both badges, disagreement checked by MH-18. Audit to ratify the
  duplication or remove cart from the mobile header and restate the
  compact row.
- **C7. Tablet bottom-nav visibility (bottom-nav C11).**
  `spacing-layout.md` section 4.3 shows the bottom nav on tablet "in
  portrait contained mode only; hidden when header nav complete".
  Ruling from this seat: the tablet header is complete for wishlist,
  account, bell, cart, and categories (sections 1.3, 9.2), so the
  fixed bottom nav hides from 768 up with this header. Location is the
  named exception, returning as a chip under `location-required` at
  the cost of the bell. Coordinator to record the shell rule.
- **C8. Search minimum width vs mobile compact row.**
  `component-search-bar.md` section 2.4 sets a 240px minimum shell and
  assigns narrower contexts to a header expanding trigger;
  `spacing-layout.md` section 6.1 compact row fits that minimum only
  from container 400 with a mark-only logo. Interim ruling: compaction
  disabled below container 400, `logo-compact` contract required for
  the compact form. Audit either ratifies the 400 gate or commissions
  a narrow-compact search variant; an icon-only search trigger is not
  an acceptable resolution.
- **C9. Focus token name.** `focus-forced-colors.md` names
  `--bz-focus-ring-inner`; both canonical colour specs name
  `--bz-focus-inner`. Interim ruling: canonical colour name wins,
  geometry from the focus spec. Seat 85 to settle the single name
  library-wide (same item as bottom-nav C5 and search-bar C1).
- **C10. Scroll-padding tokens.** `focus-forced-colors.md` section 5.3
  publishes `--bz-sticky-top` / `--bz-sticky-bottom` with an 8px
  clearance; `spacing-layout.md` section 6.4 publishes
  `--bz-header-h-compact` and `--bz-scroll-pad-top` with 16px.
  Interim ruling: spacing tokens and 16px clearance. Focus spec to
  adopt the spacing names.
- **C11. Wordmark as SVG vs real text.** `typography.md` section on
  market-header allows the wordmark to be SVG; `icon-geometry-logo.md`
  section 10.8 and Phase 1 require real text with name from content.
  Interim ruling: real text for `brand-name`; host logo slot content is
  host identity under geometry caps. Typography seat to drop the SVG
  allowance for header use.
- **C12. Header tab-stop budget.** Phase 1 budgets eight header stops;
  the full anatomy (utility links, category trigger and links, search
  clear / mic / camera) exceeds eight before page content. Interim
  ruling: eight is the desktop main-row budget, other stops counted
  and reported per surface (MH-43), hosts cap utility links at four.
  Audit to restate the budget as main-row or cut anatomy.
- **C13. Container vs viewport chrome.** `spacing-layout.md` rule 1
  assigns header row arrangement to viewport queries yet bans viewport
  width queries in component files (V2), and establishes `bz-shell` on
  the page main wrapper, whose capped width would offset header
  thresholds from the viewport. Interim ruling: container queries on a
  full-inline-size `bz-shell` header wrapper (section 6.4), no viewport
  query in the component. Seat 3 to add the header wrapper to the
  shell recipe.
- **C14. Tablet category access.** `spacing-layout.md` tablet anatomy
  is a single 64px main row with no category row, and the bottom nav
  hides at tablet widths, leaving Categories without a header entry.
  Interim ruling: icon-only category trigger in the tablet main row,
  panel disclosure as on desktop, no height change. Audit to confirm
  Categories belongs in tablet chrome.
- **C15. Current shipped defaults.** The shipped component defaults
  brand and account label, clamps invalid counts, hides labels by
  viewport query, and re-renders fully per attribute change. All are
  deleted under Phase 1 no-data-defaults, badge grammar, container, and
  patch-in-place law; migration in section 10.6. No shim is provided.
- **C16. Marigold in chrome.** Shipped badges and the brand accent dot
  use the accent token; colour law rations marigold to stars and the
  showcase lamp dot. Interim ruling: no marigold anywhere in the
  header. Showcase fixtures showing the old header are replaced, not
  kept as a variant.
- **C17. Z-index token missing.** Radius and focus specs assign panels
  to the popover band and the bar to sticky chrome, but no `--bz-z-*`
  token name is delivered and the semantic token budget is contested
  between colour seats 1 and 2. Interim ruling: band roles only, no
  component-invented numeric z-index. Seat 85 to name the band tokens
  inside the cap (same item as bottom-nav C10, search-bar C6).
- **C18. Canonical Bangla labels not delivered.** Phase 1 and
  typography assume canonical short Bangla labels designed against
  narrow widths; no foundation file lists them for header actions.
  Interim ruling: host copy owns them, fit is acceptance check MH-49.
  A copy seat should publish the action labels and badge phrases so
  fixtures stop inventing them (same item as bottom-nav C9).
- **C19. Header surface tier.** `radius-shadow-elevation.md` assigns
  sticky chrome `--bz-surface-raised`; the shipped header and parts of
  the colour usage text read as plain `--bz-surface`. Interim ruling:
  `--bz-surface-raised` bar with badge ring to match, search shell on
  its own surface tier inside it. Colour seats to confirm the light
  raised value keeps the search shell boundary at 3:1 against the bar.
- **C20. Wishlist badge semantics across surfaces.** Header wishlist
  count (distinct entries), bottom-nav wishlist dot (new activity),
  and product-card saved state are three facts that hosts will be
  tempted to derive from one another. Interim ruling: three separate
  host assertions, derivation banned, composed check MH-18. Audit to
  state the same in the product-card spec.
- **C21. Panel `aria-controls` across shadow boundary.** Phase 1 bans
  IDREFs crossing shadow boundaries, while disclosure triggers live in
  the header shadow root and panel content is slotted light DOM.
  Interim ruling: `aria-controls` names the internal panel wrapper
  that contains the slot, resolving intra-root. Audit to confirm
  assistive technology exposes the wrapper relationship usefully, or
  commission the mirrored-name pattern for disclosures.
- **C22. Compaction content jump.** Instant compaction shrinks flow
  height by 48px mobile and 56px desktop; neither spacing nor motion
  specs name the reading-position mechanism. Interim ruling: scroll
  anchoring first, same-frame scroll compensation as fallback, 2px
  tolerance check MH-35. Audit to record the mechanism in the motion
  or spacing spec so every sticky component behaves alike.

- **C23. Action gap 4px vs target separation 8px.**
  `spacing-layout.md` section 1.2 requires at least 8px of
  non-interactive space between adjacent targets or a joined segmented
  control; section 6.1 of the same spec sets header action gap to
  step 2 (4px), and category links in this spec follow the same 4px
  rhythm. Interim ruling: header actions and category links are a
  joined group under the segmented exception — boxes abut with a 4px
  gap, glyphs and labels keep at least 12px separation, and hit areas
  never overlap. Seat 3 to name the header group as a segmented
  exception or widen the gap and restate the section 1.3 budgets.

## 15. Non-goals

- No mega-menu, account panel, notification list, location picker, or
  search field internals; those are slotted standalone components.
- No routing, history, analytics, badge fetching, geolocation, or
  auth logic. The host owns data, navigation, and announcements; the
  header renders chrome and reports intent.
- No promotional strip, campaign slot, countdown, or claim copy in the
  header. Campaign surfaces compose above or below the header under
  their own arbitration; they never slot into the utility strip.
- No hide-on-scroll, no floating or pill-shaped header variant, no
  translucent or blurred bar, no animated logo.
- No second header instance, no sidebar or rail variant, no
  icon-only search collapse, no overflow "more" action. Actions that
  do not fit are omitted by host composition at the widths this spec
  defines, never hidden behind a menu the header invents.
- No price, discount, stock, or delivery-promise signal in the bar.
  The header carries identity, search, location, and destinations;
  commerce facts live on commerce surfaces.
