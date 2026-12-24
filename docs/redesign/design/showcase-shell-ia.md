# BazaarUI - Showcase information architecture and shell navigation

Phase 2 design specification, designer seat 73 of 100. Design spec only;
no product code is changed by this document. This seat owns the showcase
documentation shell: route grammar, shell layout, navigation model,
deep-linking, lazy-loading boundaries, search entry point placement,
global toggle placement and shell contract, mobile shell behaviour, skip
links, focus management on route change, unknown-route handling, build
marker and version display, and the no-JS fallback.

Sibling seats own what this shell hosts: component detail page content,
states matrices and presets, foundations page content, pattern recipes,
search ranking and results rendering, and the internal behaviour of each
global toggle (theme, language, numerals, RTL test mode, motion). Where
this spec fixes a placement, a URL parameter, a focus destination, or a
byte budget, that is the shell contract those seats build against.

Zero emoji anywhere in this spec or in the shell it describes. Every
glyph is a custom icon from the delivered icon registry, referenced by
key only, or real text. Token names only; colour values live in the
canonical colour specs. No external fonts, images, libraries, or CDNs.

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` - Phase 1 law, in particular
   the showcase IA directive (hash-routed lazily mounted documentation
   shell; Home, Components index, Component detail with states matrix
   and API/accessibility/honesty sub-anchors, Foundations, Patterns;
   legacy tag anchors alias to detail routes; taxonomy splits Cart and
   Checkout and adds Forms and Verification and Trust groups; curated
   state presets, not a knob editor; global toggles theme
   system/light/dark, language English/Bangla, numerals, RTL test mode,
   motion preview, all 44px, persisted, URL-overridable; search covers
   attributes/events and Bangla/Banglish synonyms with the query in the
   URL; shell plus index at most 60KB gzip, detail route at most 35KB,
   dynamic import per component), plus keyboard, motion, privacy,
   performance, and verification directives.
2. `docs/redesign/design-integration.md` - Phase 2 coordinator rulings
   (canonical colour source, icon naming rulings, undelivered
   `settings` and `more-vertical` keys, `close` as the canonical key).
3. Foundation specs: `colour-light.md` and `colour-dark-cvd.md`
   (canonical colour token values and the three-state theme toggle),
   `spacing-layout.md` (gutters, shell max-widths, sticky chrome tokens,
   safe-area rules), `typography.md` (type roles, numeral defaults,
   Bangla line-heights), `motion.md` (duration tokens, instant route
   swap, skip-link reveal, System/Reduce motion toggle),
   `focus-forced-colors.md` (double ring, programmatic-focus ring,
   scroll-padding, forced-colors vocabulary),
   `radius-shadow-elevation.md`, `buttons.md`, `inputs.md`,
   `badges-chips.md`, `cards-surfaces.md`.
4. Icon specs: `icons-core-nav.md` (`menu`, `close`, `search`, `home`,
   `categories`, chevrons), `icons-core-actions.md` (`sliders`,
   `external`, `copy`, `check`, `arrow-left`, `arrow-right`),
   `icon-geometry-logo.md` (logo mark, wordmark lockup, favicon),
   `icon-manifest-contact-sheet.md` (foundations icons route and its
   hash-query state, which this shell must not break).

Conflicts between these sources, the side taken, and what seat 85
(systems reconciliation) or audit seat 97 must ratify are collected in
section 16. Nothing in section 16 is hidden.

## 0. Laws the shell enforces

1. **One static page, hash routing, no server rewrites.** The showcase
   is one HTML document on GitHub Pages. Every route lives after the
   hash. No route requires a server fallback, a build step for routing,
   or a framework. A copied link works from any static mirror, a local
   file server, and `file:` hosting of the repository folder, subject
   only to module CORS rules of the host.
2. **The shell is chrome, not a component demo.** The shell header,
   sidebar, and footer are showcase-owned markup. They are never built
   from `bz-market-header`, `bz-mobile-bottom-nav`, or
   `bz-market-footer`: those components appear inside demo stages,
   contained, where their own behaviour is the subject. Shell chrome
   must stay usable while every component on the page is broken.
3. **Lazy by route, honest about bytes.** The initial payload is the
   shell plus the route index. Component files, foundations data, the
   icon manifest, and pattern recipes load only when a route needs
   them. Budgets are law: shell plus index at most 60KB gzip, any
   detail route at most 35KB gzip of route-owned code and data
   (section 7).
4. **Every view is a link.** Route, section, search query, group
   filter, preset, and every global preference override are expressible
   in the hash. Copying the address bar at any moment yields a link
   that reproduces the view, including theme, language, numerals,
   direction, and motion state when they differ from defaults.
5. **Navigation is links, not a widget.** Sidebar and header navigation
   are native anchors in landmarks. No menu role, no roving tabindex,
   no arrow-key model in navigation. Every link is a tab stop; skip
   links make that affordable (section 10).
6. **Focus never falls to body by the shell's doing.** Every route
   change, drawer close, overlay close, and failed load has a named
   focus destination (section 10). Route swaps are instant
   (`--bz-duration-0`, both motion modes).
7. **No fabricated state.** Counts come from the registry data, never
   typed literals. The build marker shows the real deployed commit or
   says it is a local build. Unknown routes say so. Demo data inside
   hosted pages follows the Phase 1 honest demo-data charter; the
   shell labels simulated surfaces where a sibling spec requires it.
8. **Preferences are the visitor's, stored locally only.** The five
   global toggles persist in `localStorage` on the visitor's device,
   are URL-overridable, and are never sent anywhere. No analytics, no
   tracking, no external request of any kind from the shell.
9. **No-JS still tells the truth.** Without JavaScript the page is a
   readable index of the library with working links to every component
   source file and the repository. It never shows dead controls that
   pretend to work (section 14).
10. **Bangla and RTL are shell states, not afterthoughts.** The whole
    shell, including navigation labels, skip links, the unknown-route
    view, and the footer, renders in English or Bangla, LTR or RTL test
    direction, with logical properties throughout (section 13).

## 1. Route grammar

### 1.1 Grammar

```text
hash        = "#/" path [ "?" query ]
path        = ""                                ; home
            | "components"                      ; components index
            | "components/" slug                ; component detail
            | "foundations"                     ; foundations index
            | "foundations/" fslug              ; foundations page
            | "patterns"                        ; patterns index
            | "patterns/" pslug                 ; pattern recipe
            | "search"                          ; search results
slug        = component file stem, kebab-case   ; "product-card"
fslug       = "tokens" | "colour" | "typography" | "icons"
            | "motion" | "accessibility" | "localisation" | "honesty"
pslug       = pattern slug from the pattern manifest, kebab-case
query       = pair *( "&" pair )
pair        = key "=" value                     ; percent-encoded UTF-8
```

Rules:

- The canonical hash always begins `#/`. A bare `#`, an empty hash,
  and `#/` are the home route. The shell rewrites `#` and the empty
  hash to `#/` with a history-replacing navigation on first load only
  if the visitor arrived with exactly `#`; an empty hash is left
  alone so the address bar stays clean on first visit. Both render
  home identically.
- Slugs are lowercase ASCII kebab-case, `[a-z0-9]+(-[a-z0-9]+)*`, at
  most 48 characters. A component slug is its file stem without the
  `bz-` tag prefix and without `.js`: `components/product-card.js`,
  tag `bz-product-card`, slug `product-card`, route
  `#/components/product-card`. The registry manifest is the only
  source of valid slugs; the router contains no hardcoded slug list.
- One trailing slash is tolerated and canonicalised away
  (`#/components/` becomes `#/components`) by history replacement, so
  Back never lands on the non-canonical form.
- Path matching is case-sensitive. `#/Components` is an unknown route
  (section 11), not a silent redirect, because a wrong-case link is a
  broken link someone published and the unknown-route view teaches the
  correct form. The single exception is legacy aliases (1.4), which
  are matched exactly as historically published.
- Query keys are closed per route (1.3). Unknown keys are ignored for
  rendering, preserved in the address bar (a future shell may read
  them), and never echoed into the DOM unescaped. Duplicate keys: the
  first occurrence wins; later duplicates are ignored.
- Percent-decoding failures (malformed `%` sequences) make the whole
  query unreadable: the route renders with defaults and the malformed
  query is left in place. The shell never throws on a hostile hash.
- Hash length cap: a hash longer than 2048 characters renders the
  unknown-route view with the reason "link too long". This bounds
  search-query abuse and keeps screenshot cells reproducible.

### 1.2 Route table

| Route | View | Owns content | Lazy payload |
| --- | --- | --- | --- |
| `#/` | Home | sibling seat (showcase home) | shell only; hero demo components per 7.3 |
| `#/components` | Components index | sibling seat (index) | registry index data (in shell budget) |
| `#/components/<slug>` | Component detail | sibling seats (detail) | route module + that component file |
| `#/foundations` | Foundations index | this shell renders the index list from the foundations manifest | shell only |
| `#/foundations/<fslug>` | Foundations page | sibling seats (foundations) | route module; icons route also imports the icon manifest |
| `#/patterns` | Patterns index | this shell renders the index list from the pattern manifest | shell only |
| `#/patterns/<pslug>` | Pattern recipe | sibling seats (patterns) | route module + composed component files |
| `#/search?q=<query>` | Search results | sibling seat (search) | search index module |

The foundations index and patterns index are shell-rendered lists
(title, one-line description, link per entry) so they cost no extra
payload and cannot drift from their manifests. The components index is
richer (search field, group filter, cards) and is a sibling seat's
page; the shell provides its route, its sidebar entry, and its query
contract.

### 1.3 Query parameters

Global preference overrides, valid on every route, owned by the toggle
seats for behaviour and by this shell for placement and parsing:

| Key | Values | Default when absent |
| --- | --- | --- |
| `theme` | `system`, `light`, `dark` | persisted choice, else `system` |
| `lang` | `en`, `bn` | persisted choice, else `en` |
| `numerals` | `latn`, `beng` | persisted choice, else per-surface default from `typography.md` |
| `dir` | `ltr`, `rtl` | persisted choice, else `ltr` |
| `motion` | `system`, `reduce` | persisted choice, else `system` |

Route-local keys:

| Route | Key | Values | Meaning |
| --- | --- | --- | --- |
| components index | `q` | free text, max 80 chars | index filter text |
| components index | `group` | group slug from section 3.2 | index group filter |
| component detail | `section` | `overview`, `examples`, `states`, `api`, `accessibility`, `honesty` | sub-anchor scroll target |
| component detail | `preset` | preset slug from the detail manifest | curated state preset |
| foundations icons | `q`, `ns`, `size`, `mode`, plus sibling keys | per `icon-manifest-contact-sheet.md` | contact-sheet state |
| search | `q` | free text, max 80 chars | search query |

Rules:

- Precedence for global preferences: URL parameter, then persisted
  choice, then operating-system signal where one exists (theme,
  motion), then the documented default. A URL parameter never writes
  to `localStorage` by itself; only an explicit toggle interaction
  persists. Sharing a link therefore never rewrites the recipient's
  saved preferences.
- When a toggle interaction changes a preference, the shell updates
  the hash query to match, using history replacement (no new history
  entry per toggle flip), and drops the parameter entirely when the
  new value equals the visitor's persisted-or-default value, keeping
  shared links as short as the state allows. The one exception: while
  a parameter arrived from the URL and the visitor has not touched
  that toggle, it stays in the URL across route changes, so a shared
  Bangla RTL link stays Bangla RTL as the recipient navigates.
- Invalid global values (for example `theme=blue`) are ignored and
  removed from the hash by history replacement on load. The view
  renders with the next precedence level. No error view for a bad
  preference value; the preference is decoration, the page is not.
- `section` on a detail route is the sub-anchor mechanism (Phase 1).
  It scrolls to the named section heading inside the already-mounted
  detail page. Changing only `section` is not a route change: no
  remount, no focus move to the page heading, focus moves to the
  section heading only when the change came from activating a
  section link (section 10.3).
- `preset` names a curated state preset from the detail manifest.
  Unknown preset slugs render the default preset and show the
  detail page's own notice; the shell does not treat them as unknown
  routes, because the component page itself is valid.
- Free-text values (`q`) are rendered as text, never as markup, in
  every surface including the document title and the unknown-route
  suggestions.

### 1.4 Legacy aliases

The pre-redesign showcase was one long page with fragment anchors.
Published links to those anchors must keep working. The shell resolves
these exact hashes before route matching, by history-replacing
navigation to the canonical route, so Back returns to wherever the
visitor came from, not to the alias:

| Legacy hash | Canonical route |
| --- | --- |
| `#top` | `#/` |
| `#components` | `#/components` |
| `#bz-<slug>` for any registered component | `#/components/<slug>` |
| `#icons` | `#/foundations/icons` |

- `#bz-<slug>` for an unregistered slug is an unknown route, with the
  slug offered as a search suggestion (section 11).
- Demo-internal anchors that the old page used inside component demos
  (for example footer demo links pointing at component anchors) are
  demo data, not shell routes. Sibling seats rewrite demo data to
  canonical routes or to inert example destinations; the shell does
  not alias arbitrary demo fragments.
- Alias resolution preserves any query string already present after
  the legacy fragment only if it parses as valid global parameters;
  in practice legacy links carry none.

### 1.5 Deep-linking contract

- Cold load on any canonical route renders that route directly: shell
  chrome paints first, the route module loads, the view mounts, and
  `section` scrolling applies after mount. No intermediate home flash,
  no redirect through the index.
- Cold load does not move focus. The browser's initial focus position
  stands; the first Tab reaches the first skip link. Scroll position
  on cold load is the top of the view, or the `section` target.
- Every in-shell link is a real anchor with the canonical hash as its
  `href`, so open-in-new-tab, copy-link, and middle-click behave
  natively. The router listens to `hashchange`; it never intercepts
  clicks to fake navigation. Modified clicks (Ctrl, Cmd, Shift,
  middle button) are left entirely to the browser.
- Back and Forward restore route, query state, scroll position, and
  focus per section 10.4. The shell stores scroll and focus identity
  per history entry in memory only; nothing about navigation history
  is persisted.
- The document title follows the route: `<View> - BazaarUI` in
  English, with the Bangla view name when `lang=bn`. Home is
  `BazaarUI - Single-file Web Components for ecommerce marketplaces`
  (Bangla equivalent from the strings seat). Unknown route title is
  `Page not found - BazaarUI`. Titles are set on mount, before focus
  moves, so screen readers announce the new view name from the
  heading focus, not from a title race.

## 2. Shell layout

### 2.1 Regions and landmarks

DOM order is reading order is tab order:

1. Skip links (section 10.1).
2. `header` (banner landmark, exactly one): logo lockup link, primary
   navigation, search entry, preferences button, repository link.
3. Mobile navigation drawer (only below 1024px; a `dialog`-model
   overlay containing the same navigation model as the sidebar,
   section 9).
4. Layout row: `nav` sidebar (navigation landmark, labelled) and
   `main` (exactly one) containing the mounted route view.
5. `footer` (contentinfo landmark, exactly one): licence line,
   repository link, build marker and version (section 12), and a
   short navigation repeat (Home, Components, Foundations, Patterns).
6. Search overlay and preferences panel (overlay layer, section 5
   and 6), present in DOM after the footer so they never precede
   content in tab order when closed; when open they trap focus per
   the overlay rules.
7. One polite live region for shell announcements (route loaded after
   a slow load, preference applied confirmations where a sibling spec
   requires them, copy confirmations). Visually hidden, never a
   toast, never focusable.

The mounted route view owns exactly one `h1`. Shell chrome contains no
headings except the visually hidden sidebar group headings pattern of
section 3.3 and the footer navigation label; heading outline checks
run per route with the shell included.

### 2.2 Geometry

Viewport width decides shell chrome; container queries decide hosted
component layout inside demo stages, per `spacing-layout.md`. The
shell establishes the named `bz-shell` container on the layout row so
hosted demos query the same container names as production hosts.

| Token or measure | Value |
| --- | --- |
| Shell max inline size | `--bz-shell-wide` (1440px) for the layout row; header and footer inner rows match it |
| Page gutter | per `spacing-layout.md` 3.3: 16px below 560, 20px from 560, 24px from 768, 32px from 1024, 40px from 1440, each raised by safe-area insets symmetrically |
| Header block size | 64px at 768 and up; 56px below 768; plus 1px `--bz-border` block-end hairline |
| Header sticky offset | `inset-block-start: 0`, sticky, `--bz-surface` fill, no shadow at rest; scrolled state adds `--bz-shadow-1` equivalent per radius/shadow spec and keeps the hairline |
| Sidebar inline size | 264px at 1024 and up; absent below 1024 (drawer instead) |
| Sidebar to content gap | `--bz-space-8` (24px) at 1024 to 1439; `--bz-space-10` (40px) at 1440 and up |
| Content column | `minmax(0, 1fr)`; prose measure capped at `--bz-shell-reading` (720px) inside the column by the hosted page; demo stages may use the full column |
| Main block padding | `--bz-space-8` (24px) block-start at 768 and up, `--bz-space-6` (16px) below; block-end `--bz-space-11` (48px), `--bz-space-9` (32px) below 768 |
| Footer block padding | `--bz-space-8` (24px) block, plus safe-area block-end |

At 1024px viewport with 32px gutters, the content column is
1024 - 64 - 264 - 24 = 672px, wide enough for the 720px reading cap
to be the binding constraint only from about 1080px up, and for demo
stages to host two-column component layouts via their own container
queries. At 1440px the column is 1440 - 80 - 264 - 40 = 1056px.
Content never stretches past the 1440px shell; beyond it is
`--bz-bg` page background.

Sticky behaviour:

- Header is sticky at every width. It never hides on scroll and never
  compacts; the docs shell has no compaction state, so
  `--bz-header-h` for the shell is constant per breakpoint (65px or
  57px including the hairline) and `--bz-scroll-pad-top` is that value
  plus 16px, per the published-token contract in
  `spacing-layout.md` 6.4. Hosted demos that publish their own sticky
  tokens do so inside their contained stage and never write shell
  tokens.
- Sidebar is sticky at `inset-block-start: calc(header + 24px)` with
  `max-block-size: calc(100dvh - header - 48px)` and its own scroll
  (`overscroll-behavior: contain`). Sidebar scroll never chains to
  the page. The active link is scrolled into the sidebar viewport on
  route change without moving page scroll.
- No bottom bar in the shell at any width. Hosted
  `bz-mobile-bottom-nav` demos render contained inside their stage.
  `--bz-bottom-bar-h` and `--bz-sticky-bar-h` are 0 for the shell, so
  scroll-padding-block-end is the plain 16px clearance.

### 2.3 Header anatomy

Inline-start to inline-end, one row, vertically centred, gap
`--bz-space-4` (8px) between control groups, `--bz-space-6` (16px)
between logo and primary navigation:

1. **Menu button** (below 1024 only): 44x44px, `menu` icon at 20px,
   visible text label "Menu" beside the icon at 480px and up,
   icon-only with accessible name "Menu" below 480. Opens the
   navigation drawer. `aria-expanded` reflects drawer state,
   `aria-controls` names the drawer.
2. **Logo lockup link** to `#/`: logo mark at 28px (never below the
   24px lockup minimum from `icon-geometry-logo.md`), wordmark as
   real text "BazaarUI" in the `h3` type role, weight 700. Accessible
   name from content: "BazaarUI home" via visually hidden suffix, not
   an `aria-label` override. Minimum target height 44px; inline
   padding `--bz-space-3` (6px). The mark never flips in RTL; the
   lockup mirrors as a row.
3. **Primary navigation** (768 and up): three text links -
   Components, Foundations, Patterns - each min-block-size 44px,
   inline padding `--bz-space-5` (12px), `body` type role weight 600.
   Active section state per section 4. Below 768 these live in the
   drawer only.
4. **Search entry** (section 5): flexible field-styled button from
   1024 up, icon button below.
5. **Preferences button**: 44px min height, `sliders` icon at 20px
   plus visible text "Preferences" at 1024 and up; icon-only with
   accessible name "Preferences" below 1024. Opens the preferences
   panel (section 6). `aria-haspopup="dialog"`, `aria-expanded`.
6. **Repository link**: text "GitHub" plus `external` icon at 16px,
   min-block-size 44px, opens the repository in a new tab with
   `rel="noopener"`. Hidden below 768 (present in drawer and footer
   instead) so the mobile header keeps exactly four targets: menu,
   logo, search, preferences.

Header tab-stop budget: at most 7 stops at desktop (logo, three
primary links, search, preferences, repository), at most 4 below 768
(menu, logo, search, preferences). Skip links precede them.

### 2.4 Sidebar anatomy

The sidebar is the full navigation model (section 3) rendered as
grouped link lists:

- Group heading: `caption` type role, weight 700, letter-spacing per
  typography spec for Latin, reset for Bangla, colour
  `--bz-text-muted`, block padding `--bz-space-6` (16px) above
  (except first group, `--bz-space-2`), `--bz-space-3` (6px) below,
  inline padding `--bz-space-5` (12px). Group headings are real
  headings (`h2`) so landmark and heading navigation both work; they
  are not links and not disclosures at desktop. All groups are always
  expanded in the sidebar: the full model is about 45 links, which
  scrolls inside the sticky sidebar, and hiding groups behind
  disclosures would cost more tabs and state than it saves.
- Link row: min-block-size 44px, inline padding `--bz-space-5`,
  `body-sm` type role, colour `--bz-text`, radius `--bz-radius-sm`
  (8px), full sidebar width. Component links show the display name;
  the tag name appears as a second line in `caption` mono only on the
  components index cards, not in the sidebar, keeping rows single-line
  at 264px in both languages. Bangla labels wrap to two lines inside
  the 44px minimum; rows grow, never truncate navigation labels.
- Count badges: the Components group heading row carries the total
  component count from the registry as plain text in
  `--bz-text-muted` (for example "32"), tabular numerals, following
  the active numeral system. No pill badge in navigation; counts are
  information, not state. Group counts are not shown per group.
- Sidebar footer block: build marker short form (section 12) and the
  repository link, separated by a hairline, `caption` type. This is
  the always-visible version display at desktop; the page footer
  repeats it for mobile.

### 2.5 Footer anatomy

- One row at 768 and up, stacked below: licence and identity line
  ("BazaarUI - single-file Web Components for ecommerce marketplaces.
  MIT licensed."), footer navigation (Home, Components, Foundations,
  Patterns, GitHub), build marker block (section 12).
- Footer links min-block-size 44px, `body-sm`, colour
  `--bz-primary-text` with persistent underline per the colour law
  for links; navigation-repeat links may drop the underline only
  because they are in a labelled navigation landmark with list
  structure, and regain it on hover and focus.
- Footer fill `--bz-surface-muted`, block-start hairline
  `--bz-border`. No trust claims, no payment marks, no newsletter
  form in the shell footer; those are component demos, not shell
  furniture.

## 3. Navigation model

### 3.1 Top level

Four destinations, fixed order everywhere they appear (header,
drawer, footer): Home, Components, Foundations, Patterns. Search and
Preferences are actions in the header, not destinations, and never
appear as navigation links. There is no account, cart, or wishlist in
the shell; commerce chrome belongs to demos.

### 3.2 Components taxonomy

The sidebar and the components index share one taxonomy, from the
registry manifest. Phase 1 splits Cart and Checkout and adds Forms
and Verification and Trust groups. Applied to the 32 shipped
components:

| Group slug | English label | Members (slugs) |
| --- | --- | --- |
| `navigation` | Navigation and layout | market-header, category-rail, breadcrumb-trail, mobile-bottom-nav, market-footer |
| `discovery` | Discovery | search-bar, filter-panel, sort-select, pagination-bar, flash-sale-countdown, promo-banner |
| `product` | Product | product-card, price-tag, rating-stars, image-gallery, variant-picker, quantity-stepper, seller-card, review-card, qa-item |
| `cart` | Cart | cart-line-item, cart-drawer, coupon-box |
| `checkout` | Checkout | price-summary, delivery-options, payment-picker |
| `forms` | Forms and verification | address-form, otp-input |
| `feedback` | Feedback, trust and orders | toast-stack, skeleton-card, empty-state, order-timeline |

Rules:

- Group order is fixed as tabled; within a group, registry order.
  The router, sidebar, index filter, and search facets all read the
  same manifest fields (`slug`, `tag`, `name`, `group`); no surface
  keeps its own list.
- A component appears in exactly one group. Cross-references ("see
  also") are detail-page content, not duplicate navigation entries.
- New components from the Phase 2 scope audit join the group their
  manifest entry names. The Trust group becomes a standalone group
  only when a trust component ships; until then trust surfaces live
  in `feedback` and the label says so honestly (section 16, C3).
- Group labels are strings-catalog entries with Bangla translations;
  group slugs are stable identifiers and never localised.

### 3.3 Foundations and patterns in navigation

Sidebar order: Home link, Components index link, the seven component
groups, Foundations group (index link plus eight pages: Tokens,
Colour, Typography, Icons, Motion, Accessibility, Localisation,
Honesty), Patterns group (index link plus pattern entries from the
pattern manifest). Foundations and pattern entries are plain links
with the same row geometry as component links. The sidebar is one
`nav` landmark labelled "Documentation" (Bangla equivalent); group
headings inside it provide the sub-structure. A second landmark for
the sidebar is banned; header primary navigation is labelled
"Primary" and footer navigation "Footer", so the three navigation
landmarks are distinguishable by name.

### 3.4 Active state

- The link for the current route carries `aria-current="page"`.
  Exactly one link in the whole shell carries it at any time, in the
  sidebar or drawer instance that is rendered; the hidden instance
  (drawer at desktop, sidebar below 1024) is not in the accessibility
  tree at all (section 9.3).
- Visual active state is never colour-only: `--bz-primary-soft` fill,
  `--bz-primary-text` label at weight 700, and a 3px inline-start
  bar in `--bz-primary` inside the row radius. In forced-colors the
  fill becomes `Highlight`, the label `HighlightText`, and the bar
  `HighlightText` (section 13.2).
- Header primary links show section-active state (any component route
  activates Components) with the same fill and weight but
  `aria-current` only when the exact index route is current;
  section-active without `aria-current` uses a visually hidden
  "(current section)" suffix only if user testing shows confusion -
  default is no suffix, because the sidebar or drawer carries the
  exact current page and the `h1` names the view.
- Detail routes also mark their group heading row with weight 700
  label colour `--bz-text` (from `--bz-text-muted`) so the current
  group is findable while scanning. This is decoration; no ARIA.
- Hover: `--bz-surface-muted` fill, label unchanged. Active row hover
  keeps the primary-soft fill. Pressed state is the hover fill plus
  no transform; navigation rows never scale.
- Focus: the double ring from `focus-forced-colors.md`, external
  variant, with 6px clearance provided by sidebar inline padding so
  the ring never clips against the sidebar scroll container edge.
  Sidebar scroll-padding-block is 6px for the same reason.

## 4. Home route shell contract

Home content is a sibling seat's page. The shell guarantees: the hero
may use the full content column (no sidebar suppression - the sidebar
stays, so Home is one view among peers, not a landing page that hides
the documentation); the live mini-storefront demo mounts contained
with its own labelled region; demo components on Home count against
the home route payload rule in section 7.3, not the shell budget.
The shell provides no hero, no marketing band, and no carousel.

## 5. Search entry point placement

Search behaviour, ranking, synonyms, and results rendering belong to
the search sibling seat. The shell owns where the entry point sits,
what it opens, and the URL contract.

- **Desktop (1024 and up):** a field-styled button in the header
  between primary navigation and the preferences button. Inline size
  280px at 1024 to 1279, 320px at 1280 and up; block size 44px;
  radius `--bz-radius-pill`; fill `--bz-surface-inset`; border 1px
  `--bz-border-strong`; `search` icon 20px at inline-start, label
  text "Search components, attributes, events" in `--bz-text-muted`
  `body-sm`, and a keyboard hint chip at inline-end showing the
  slash key as text in a bordered `caption` mono box. It is a
  `button`, not an input: activating it opens the search overlay.
  Accessible name: "Search documentation". The visible label is part
  of the name (label-in-name).
- **Tablet and mobile (below 1024):** a 44x44px icon button,
  `search` icon 20px, accessible name "Search documentation",
  positioned immediately before the preferences button. No visible
  label; the icon-plus-position convention plus the drawer search row
  (below) carry discoverability.
- **Drawer:** the first row of the mobile navigation drawer is a
  full-width search row (44px minimum, `search` icon, text "Search
  documentation") that closes the drawer and opens the search
  overlay. Focus moves to the overlay input; closing the overlay
  returns focus to the header search button, not into the closed
  drawer.
- **Keyboard shortcut:** pressing `/` when focus is not in a text
  field, textarea, select, or contenteditable opens the search
  overlay. No Ctrl or Cmd chord is claimed; browser and operating
  system chords are never intercepted. The shortcut is documented in
  the overlay footer and on the accessibility foundations page.
- **Overlay contract:** a modal dialog (native `dialog` model per
  Phase 1) with its own input, results list, and close button
  (`close` icon, 44x44, accessible name "Close search"). Geometry:
  inline size `min(640px, calc(100vw - 32px))`, block-start offset
  96px at 768 and up, full-height sheet below 768 with safe-area
  padding. Radius `--bz-radius-lg` (16px), sheet radius below 768.
  Scrim `--bz-scrim`. Enter with no highlighted result, or activating
  a "See all results" row, navigates to `#/search?q=<query>` and
  closes the overlay. Selecting a result navigates to that result's
  route. Escape closes and returns focus to the invoking entry point.
  The overlay never writes the query to the URL while typing; the
  URL changes only on navigation, so Back never steps through
  keystrokes.
- **Results route:** `#/search?q=<query>` renders the same results as
  a page (shareable, screenshot-reproducible). Empty `q` renders the
  search page's own empty state with the input focused only when
  arrived via the overlay submit, never on cold load.
- The shell search entry is visually and semantically distinct from
  the `bz-search-bar` component demo: different label ("Search
  documentation" against product search copy), different landmark
  context, and the demo never appears in shell chrome.

## 6. Global toggles placement and shell contract

Toggle internals belong to sibling seats (theme per
`colour-dark-cvd.md` 10.2, language and numerals per the localisation
seats, RTL test mode per the RTL seat, motion per `motion.md`). The
shell owns placement, grouping, order, sizing floor, URL parameters,
persistence keys, and application timing.

### 6.1 Placement

All five toggles live in one preferences panel opened from the header
preferences button. No toggle is scattered in the header, sidebar, or
footer; one place, one panel, identical at every width. Rationale:
five segmented controls cannot fit a 360px header beside search and
menu, and a single labelled panel keeps the header tab budget at
section 2.3 while keeping every toggle one activation away.

- Panel geometry: popover anchored to the preferences button at 768
  and up, inline size 360px, radius `--bz-radius-lg`, fill
  `--bz-surface-overlay`, border 1px `--bz-border`, shadow level 3
  per the elevation spec, padding `--bz-space-6` (16px), gap between
  toggle groups `--bz-space-6`. Below 768: bottom sheet, full inline
  size, top corners `--bz-radius-sheet`, max block size
  `calc(100dvh - env(safe-area-inset-top) - 24px)`, own scroll,
  safe-area block-end padding.
- Panel header row: heading "Preferences" (`h2` inside the dialog,
  `h3` type role), close button (`close` icon, 44x44, "Close
  preferences"). The panel is a modal dialog at every width for one
  consistent focus model; it traps focus, Escape closes, focus
  returns to the preferences button.
- Toggle group order, fixed: Theme, Language, Numerals, Direction
  (RTL test), Motion. Each group: visible group label (`body-sm`,
  weight 600) above a segmented radio group; each option min-block-
  size 48px, min-inline-size 44px, text label always visible,
  selected state per the owning seat's spec with at least two
  non-colour cues. Options wrap to two rows inside 360px rather than
  shrinking below the floor; Bangla labels set the wrap point.
- Direction group label is "Direction (RTL test)" with options
  "Left to right" and "Right to left", so the test-mode nature is
  explicit and nobody mistakes it for a language setting. Language
  and direction are independent: Bangla LTR and English RTL are both
  valid, reachable states.
- Motion group options are "System" and "Reduce" only. There is no
  "Full" option that countermands an operating-system reduce setting,
  per `motion.md`. The Phase 1 phrase "motion preview" is satisfied
  by Reduce previewing the reduced end states on demand.
- A footer line in the panel, `caption` `--bz-text-muted`, states
  that preferences are stored on this device only and can be shared
  by copying the address bar link. No reset button; each toggle's
  default option is its reset.

### 6.2 Shell contract per toggle

| Toggle | Options | URL key | Persisted key | Shell applies |
| --- | --- | --- | --- | --- |
| Theme | System, Light, Dark | `theme` | `bazaar-ui-theme` | `data-bz-theme` on the root element; `color-scheme` follows resolved scheme; instant flip with transition suppression for one frame |
| Language | English, Bangla (own-script label) | `lang` | `bazaar-ui-lang` | `lang` attribute on the root (`en` or `bn`); shell strings re-render; document title re-renders |
| Numerals | Latin digits, Bengali digits (own-script examples) | `numerals` | `bazaar-ui-numerals` | `data-bz-numerals` on the root; counts and hosted surfaces follow |
| Direction | Left to right, Right to left | `dir` | `bazaar-ui-dir` | `dir` attribute on the root; shell mirrors via logical properties |
| Motion | System, Reduce | `motion` | `bazaar-ui-motion` | `data-bz-motion` on the root (`reduce` forces reduction; absent follows the OS) |

Rules:

- **Before first paint:** a small inline script in the document head
  reads persisted values and URL parameters and sets root attributes
  before CSS paints, so there is no flash of wrong theme, language
  direction, or motion state. This script is part of the shell
  budget, contains no external reference, and is the only inline
  script the shell permits itself. It must tolerate `localStorage`
  throwing (private mode) and malformed hashes.
- **Patch, never remount:** changing any toggle patches attributes
  and shell strings in place. Route view, scroll position, focus,
  open overlay state, and demo state survive every toggle flip. A
  theme flip that loses focus or scroll is a defect.
- **Language flip** re-renders shell strings from the strings catalog
  and sets `lang` so hosted components resolve their locale from the
  ancestor. The current route, query, and preset are untouched.
  Accessible names in the shell switch with visible labels; no
  English `aria-label` survives a Bangla render.
- **Direction flip** mirrors the shell: sidebar moves to the
  inline-start side (physically right in RTL), drawer slides from
  inline-start, header row mirrors, chevrons and directional icons
  flip per the registry flip flags, `search`, `sliders`, `close`,
  and the logo mark do not flip. Code blocks, tag names, URLs, and
  the build marker stay LTR inside `dir="ltr"` islands with bidi
  isolation.
- **Persistence failure** (storage unavailable) degrades to
  session-only preferences with no error message; URL parameters
  still work. The panel footer line remains accurate because it
  promises device storage, not permanence.
- **Legacy key migration:** the pre-redesign shell stored
  `bazaar-ui-theme` as `dark` or `light`. The new shell reads the
  same key, treats a stored `dark` or `light` as that explicit
  choice, and writes `system`, `light`, or `dark` thereafter. No
  other legacy keys exist.

## 7. Lazy loading boundaries and budgets

### 7.1 Boundaries

| Boundary | Loads when | Contains |
| --- | --- | --- |
| Shell bundle | initial document | shell markup, shell CSS, router, navigation model rendering, preferences panel, search overlay frame, registry index data (slug, tag, name, group, one-line description per component), foundations and pattern index data |
| Route module | route first mounts | that view's rendering code and copy |
| Component file | a view first mounts that component | the single self-contained `components/<slug>.js`, imported exactly as a consumer imports it |
| Search index | search overlay first opens or search route mounts | attribute, event, and synonym index |
| Icon manifest | foundations icons route mounts | manifest data for the contact sheet |

Rules:

- Component files are imported by dynamic `import()` of their
  same-origin relative path, one file per component, never bundled
  together. The showcase proves the single-file claim by consuming
  the files exactly as shipped. A component already defined is never
  re-imported or redefined; revisiting a route reuses the definition.
- Route modules are same-origin files under the showcase folder,
  imported on first mount and cached by the browser thereafter.
  Unmounting a view removes its DOM and listeners; it never unloads
  code or undefines custom elements.
- The registry index data in the shell bundle is the minimum for
  navigation, the components index, and unknown-route suggestions.
  Full attribute and event tables live in detail route modules, not
  in the shell. This split is what makes the 60KB budget reachable
  as documentation grows.
- Prefetch: hovering or focusing a sidebar or index link for 120ms,
  or `pointerdown` on it, prefetches that route module and its
  component file. Prefetch is suppressed when the visitor has data
  saver on, when the connection reports 2G or slow-2G, and for
  routes never yet visited from the drawer on touch (no hover
  exists; `pointerdown` prefetch still applies). Prefetch never
  executes route code, only fetches it; a prefetched module that is
  never visited costs bytes the budget counts in section 15 checks
  as prefetch, reported separately from initial payload.
- No speculative prefetch of all routes, no idle-time crawl of the
  library. The library total is far beyond a slow-connection budget
  and Phase 1 performance law forbids spending the visitor's data
  on unvisited pages.

### 7.2 Budgets

Deterministic gzip, measured in CI per the Phase 1 verification
directive:

| Payload | Budget |
| --- | --- |
| Shell plus index (HTML, shell CSS, shell JS, registry index data) | at most 60KB gzip |
| Any single detail, foundations, or pattern route module plus its route-owned data | at most 35KB gzip |
| Component files a route imports | counted in the route readout, budgeted by their own per-file tiers, not double-counted into the 35KB |
| Search index module | at most 35KB gzip, same rule as a route |
| Icon manifest | counted in the icons route readout; if it alone exceeds 35KB, section 16 C8 applies |

The shell displays a per-route byte readout in the sidebar footer
block at desktop and the page footer at mobile: "This page: NN KB"
computed from the route manifest data CI generates, in tabular
numerals following the numeral setting, labelled as gzip. It is
information, not a claim badge; if manifest data is absent (local
build), the readout is omitted rather than estimated.

### 7.3 Home and index payload discipline

Home and the components index mount live demos, which import real
component files. Those imports are route payload, fetched after
shell paint, and the views render labelled skeleton stages with
reserved geometry until each demo defines, so first paint is never
blocked on component code and layout never shifts when a demo
upgrades. Skeleton stages follow the skeleton spec: static blocks,
no shimmer under reduced motion, `aria-hidden`, with a visually
hidden "Loading demo" status that resolves to silence on success.

### 7.4 Loading, error, and race behaviour

- Route mount shows the view skeleton (heading bar, paragraph bars,
  stage block) only if loading exceeds 150ms; faster loads swap
  directly with no skeleton flash. The heading text is present from
  the first frame (the shell knows the view name from the manifest),
  so the `h1` and title are correct during loading and focus can
  move to the heading immediately on navigation.
- A failed route or component import renders the route error view:
  heading "This page could not load", one sentence naming what
  failed (page code or component file, by slug), a Retry button
  (44px, primary) that re-attempts the import, and links to
  Components index and Home. Focus moves to the error heading.
  The shell chrome, navigation, and preferences keep working; one
  broken component never bricks the documentation. Error copy never
  claims the component is missing from the library; it claims the
  load failed, which is what is known.
- Rapid navigation races resolve by token: each navigation increments
  a mount token; a stale import resolving later mounts nothing,
  moves no focus, and writes no title. The last requested route
  always wins, regardless of resolution order.
- Offline after first load: already-visited routes keep working from
  browser cache; an unvisited route shows the route error view with
  offline wording when the browser reports offline. The shell
  registers no service worker in this phase; offline is cache luck,
  not a promise, and no copy claims otherwise.

## 8. Component detail route shell contract

Detail content belongs to sibling seats. The shell guarantees the
frame: breadcrumb row (Components, group label, component name;
44px rows, `aria-label="Breadcrumb"`, current page as text with
`aria-current="page"`), the `h1` (display name, with tag name as a
mono `caption` line beneath), section sub-navigation, and prev/next
component links at the page foot in taxonomy order.

- Section sub-navigation: a sticky in-page list (Overview, Examples,
  States, API, Accessibility, Honesty) rendered by the shell from
  the detail manifest's declared sections. At 1280 and up it sits in
  a 200px rail at the inline-end of the content column, sticky below
  the header; below 1280 it is a horizontal chip row under the `h1`,
  44px chips, wrapping. Activating a section link sets `section` in
  the query by history replacement and moves focus to the section
  heading (section 10.3). The section whose heading most recently
  passed the scroll-pad line carries `aria-current="location"` and
  the active row treatment; scroll tracking never moves focus and
  never rewrites the URL on scroll.
- Prev/next links: full-width rows at the foot, 56px minimum,
  `arrow-left` and `arrow-right` icons (flipping in RTL), labels
  "Previous: <name>" and "Next: <name>". At taxonomy ends the missing
  direction renders as an empty cell, never a wrap-around link.
- Preset selection UI is detail-page content; the shell only carries
  the `preset` query parameter through navigation and toggle flips.

## 9. Mobile shell behaviour

### 9.1 Breakpoint summary

| Viewport | Header | Navigation | Search entry | Preferences |
| --- | --- | --- | --- | --- |
| Below 768 | 56px, menu, logo, search icon, preferences icon | drawer | icon button | bottom sheet |
| 768 to 1023 | 64px, menu, logo, primary links, search icon, preferences icon, GitHub | drawer for full model | icon button | popover |
| 1024 and up | 64px, logo, primary links, search field button, preferences labelled, GitHub | sidebar | field-styled button | popover |

The 1024 sidebar threshold matches the filter-sidebar threshold in
`spacing-layout.md`, so the shell and hosted listing demos change
posture at the same width. Between 768 and 1023 the primary links
cover top-level movement and the drawer covers the full model; a
squeezed 200px sidebar at tablet widths is rejected because Bangla
component names would wrap to three lines and the content column
would fall under 480px.

### 9.2 Navigation drawer

- Geometry: inline size `min(320px, 88vw)`, full block size, anchored
  inline-start, leading corners `--bz-radius-sheet`, fill
  `--bz-surface-overlay`, scrim `--bz-scrim`. Header row inside:
  logo lockup small (mark 24px plus wordmark), close button 44x44
  (`close` icon, "Close menu"). Search row first (section 5), then
  the full navigation model with the same group headings and 44px
  rows as the sidebar, then a footer block with GitHub link and
  build marker.
- Motion: enter `translateX` from inline-start at
  `--bz-duration-3` with the enter easing; exit at
  `--bz-duration-3` exit easing; scrim fades at `--bz-duration-2`.
  Reduced motion: instant appear and disappear, identical geometry,
  focus, and inert behaviour. No swipe-to-close requirement; swipe
  from the inline-start edge may open it only if the applier proves
  it never hijacks hosted demo gestures - default is no edge swipe.
- Focus: opening moves focus to the close button. Focus is trapped
  inside while open; the page behind is inert. Escape, scrim
  activation, close button, or activating any navigation link closes
  it. Closing returns focus to the menu button, except when a
  navigation link was activated, where focus follows the route-change
  rule (section 10.2) to the new view heading.
- The drawer never contains the toggles. Preferences stay in their
  own panel so there is one home for them at every width.

### 9.3 One navigation instance in the tree

Sidebar and drawer render the same model, but only one is present in
the accessibility tree and tab order at any width: below 1024 the
sidebar is `display: none`; at 1024 and up the drawer is removed from
the DOM entirely (not merely hidden), and the menu button with it.
Resizing across the threshold with the drawer open closes the drawer,
releases inert, and moves focus to the sidebar's current-page link if
focus was inside the drawer, else leaves focus untouched.

### 9.4 Small-width and zoom behaviour

- At 320px viewport the header holds menu (44), logo lockup
  (mark 28 plus wordmark, truncating never - the wordmark is short
  enough in both scripts), search (44), preferences (44), with 16px
  gutters and 8px gaps: 44 + 44 + 44 + 32 + 24 = 188px of fixed
  chrome, leaving 132px for the lockup, which fits. No header target
  shrinks below 44px at any width or text scale.
- 200 percent zoom and 400 percent reflow follow the same breakpoint
  rules by effective width; the shell has no zoom-specific mode.
  Horizontal scrolling of the shell itself is a defect at every
  width; wide hosted tables scroll inside their stage.
- Landscape phones use the width rules as written; the drawer max
  block size is the dynamic viewport height with its own scroll.

## 10. Skip links and focus management

### 10.1 Skip links

Two skip links, first in DOM, first tab stops:

1. "Skip to main content" - target the route view `h1` container.
2. "Skip to documentation navigation" - target the sidebar current
   group heading at desktop, the menu button below 1024 (the drawer
   is closed and cannot be a skip target).

Mechanics, because the hash belongs to the router:

- Skip links are anchors whose `href` is the current canonical route
  (so copy-link and no-JS behaviour stay sane), and whose activation
  is handled by the shell: prevent default, move focus to the target
  (`tabindex="-1"`), scroll it into view instantly (never smooth,
  in either motion mode, per the Phase 1 defect closure on
  unconditional smooth scrolling). The hash does not change; Back is
  unaffected.
- Without JavaScript the same anchors point at `#main` and
  `#sidebar-nav` fragment identifiers in the static fallback
  document, where plain fragment behaviour is correct because no
  router is running. The shell rewrites the `href` values on boot.
- Reveal: visually hidden until focus, then fixed at inline-start
  16px, block-start 16px, above header, min-block-size 44px, padding
  inline `--bz-space-6`, fill `--bz-primary`, label
  `--bz-on-primary` weight 600, radius `--bz-radius-md`, double ring
  outside. Reveal by transform from `translateY(-100%)` offset at
  `--bz-duration-1`; reduced motion reveals instantly. Identical
  final position and behaviour in both modes.
- Bangla labels from the strings catalog; RTL places the revealed
  link at the inline-start (right) edge.

### 10.2 Focus on route change

| Trigger | Focus destination | Scroll |
| --- | --- | --- |
| Activating an in-shell link (sidebar, drawer, header, footer, index card, prev/next, breadcrumb) | New view `h1`, `tabindex="-1"`, programmatic ring shown | Top of view, or `section` target |
| Back or Forward | The link that originally invoked the restored view if it still exists in the shell; else the view `h1` | Restored position for that history entry |
| Cold load / deep link | Untouched (browser default) | Top, or `section` target |
| Search result selection | Destination view `h1` | Top, or section if the result named one |
| Unknown route via link activation | Unknown-route `h1` | Top |
| Route load failure | Error view `h1` | Top |
| Retry success after error | Recovered view `h1` | Top |

- The programmatic-focus ring uses the mechanism from
  `focus-forced-colors.md` (attribute-driven ring on the heading), so
  keyboard users see where they landed and pointer users are not
  shown a ring for a click they made. Heading focus never scrolls
  twice: focus with `preventScroll`, then one explicit instant
  scroll to the target position.
- Focus moves only after the new view's heading exists in the DOM.
  During a slow load (skeleton showing), focus stays on the
  activated link until the heading mounts, then moves once. If the
  visitor tabs away during loading, the shell does not yank focus
  back when the view arrives; it announces "Loaded: <view name>"
  through the polite live region instead.
- Route change closes any open drawer, search overlay, or
  preferences panel before focus moves, releasing inert first.

### 10.3 Focus on section change

Activating a section sub-navigation link or an in-page anchor inside
a hosted page moves focus to that section heading (`tabindex="-1"`,
programmatic ring) and scrolls instantly with scroll-padding
clearance. Changing `section` by editing the URL and pressing Enter
is a cold-load equivalent: scroll applies, focus does not move.

### 10.4 Scroll restoration

The shell records scroll position per history entry in memory.
Back/Forward restores it after mount, before focus moves, with
instant scrolling in both motion modes. Fresh link activation always
starts at the top (or section target) even when revisiting a route
seen earlier in the session; restoration is a history behaviour, not
a route behaviour. Browser native restoration is disabled for the
shell document (`history.scrollRestoration = "manual"`) so the two
systems never fight.

## 11. Unknown route (404) view

Hash routing has no server 404; the shell renders the unknown-route
view for: unknown path, unknown component slug, unknown foundations
or pattern slug, unregistered legacy alias, over-long hash, and
malformed path structure (empty segment, double slash beyond the
leading one).

- The bad hash stays in the address bar. No redirect to home, no
  silent correction: the visitor sees what they followed, can copy
  it, and can report it. Title: "Page not found - BazaarUI".
- Anatomy: `h1` "Page not found"; one sentence naming the problem in
  plain words ("There is no page at this address in the BazaarUI
  documentation."); the attempted path shown as mono text inside a
  `dir="ltr"` island, truncated at 80 characters with the full value
  available to copy via a copy button (`copy` icon plus "Copy
  address" text, 44px); recovery actions as real links: Search
  documentation (opens overlay with the last path segment prefilled
  as the query when it looks like a slug), Components index, Home.
- Suggestions: up to three nearest matches from the registry and
  foundations/pattern manifests by slug edit distance and prefix
  match, rendered as links with display names. Suggestions are
  computed from manifest data, never hardcoded. Zero suggestions is
  a valid outcome; the recovery links still render.
- The unknown-route view does not use `bz-empty-state`: its closed
  kind set has no not-found kind, and error is never rendered as
  confirmed emptiness. The shell view is plain text and links with
  the `search` icon at 32px as decoration (`aria-hidden`). No scene
  artwork is invented for it in this phase (section 16, C7).
- `aria-current` is absent everywhere in navigation on this view.
  Header section-active state is also absent: an unknown route
  belongs to no section.
- Bangla rendering covers heading, sentence, actions, and suggestion
  heading; the attempted path and slugs stay Latin mono.

## 12. Build marker and version display

Phase 1 verification law: the Pages build injects a build marker meta
with the commit SHA; verify-live asserts the live marker equals the
deployed SHA and hash-compares served files. The shell surfaces that
marker honestly:

- Source of truth: `<meta name="bazaar-build" content="<full SHA>">`
  injected by the Pages workflow at deploy time. The repository copy
  of the document carries `content="local"`.
- Display: sidebar footer block and page footer show
  "BazaarUI 0.1.0 - build <short SHA>" where the version is the
  package version from the registry manifest data (not typed into
  markup) and the short SHA is the first 7 characters of the marker.
  Mono `caption` type, tabular numerals, `dir="ltr"` island. A copy
  button (`copy` icon, 44x44 target with visually hidden label
  "Copy build identifier") copies the full SHA; success announces
  "Copied build identifier" politely and shows a transient `check`
  state on the button for 2 seconds. The short SHA links to the
  commit on the repository host with the `external` icon treatment
  and accessible name spelling out "View build commit <short SHA> on
  GitHub".
- Local or uninjected builds display "BazaarUI 0.1.0 - local build",
  no commit link, copy button copies the word "local" is pointless
  and therefore the button is omitted. The shell never fabricates a
  SHA, a date, or a version.
- No release or tag exists in this phase (Phase 1 close ruling), so
  no "latest release" language appears anywhere in the shell. When a
  release process exists, version display changes by a new design
  decision, not by applier improvisation.
- The marker is also the cache-busting identity for route modules:
  module URLs may carry the short SHA as a query suffix so a new
  deploy never mixes old shell with new route code. Component file
  URLs carry no suffix; they are consumed exactly as a consumer
  would load them, and their freshness is the host's cache policy.

## 13. Dark, forced-colors, reduced motion, Bangla, RTL

### 13.1 Dark

- Shell surfaces: page `--bz-bg`, header and sidebar `--bz-surface`,
  footer `--bz-surface-muted`, panels and drawer
  `--bz-surface-overlay`, search field `--bz-surface-inset`. Text
  `--bz-text`, secondary `--bz-text-muted`, links
  `--bz-primary-text`, active navigation per section 3.4. All values
  resolve through semantic tokens; the shell defines no colour of
  its own and no dark-specific override beyond token resolution.
- Scheme flip is instant with the one-frame transition suppression
  guard; hosted demos flip by their own alias blocks. The shell
  never re-renders the route view on a scheme flip.
- `meta name="theme-color"` is set per resolved scheme by the
  pre-paint script and updated on toggle, using token values read
  from computed style, never literals typed into markup.

### 13.2 Forced-colors

- Shell chrome maps through the closed system-colour vocabulary of
  `focus-forced-colors.md`: surfaces `Canvas`, text `CanvasText`,
  hairlines `ButtonBorder`, active navigation `Highlight` with
  `HighlightText`, focus ring `Highlight` outline, scrim transparent
  with the overlay gaining a `CanvasText` border, search field border
  `ButtonBorder` with `Field` fill where the platform provides it.
- `forced-color-adjust: none` is banned in shell chrome with no
  exceptions; the logo mark renders in `CanvasText` monochrome in
  forced-colors, which its silhouette-first construction supports.
- Selected toggle options keep their non-colour cues (weight, check
  or filled treatment, border) so state survives with all colour
  removed. The theme toggle still records preference; system colours
  win visually.

### 13.3 Reduced motion

- Route swap instant in both modes (`--bz-duration-0`). Drawer,
  sheet, and panel enter/exit collapse to instant cuts with
  identical end geometry, focus, and inert behaviour. Skip-link
  reveal instant. Scrolling is instant everywhere in the shell in
  both modes; the shell contains no smooth-scroll call at all, which
  closes the Phase 1 defect of unconditional smooth `scrollIntoView`
  in the old showcase.
- Hover states are paint-only (fill change) in both modes; no
  transform on any shell element except the drawer and skip-link
  translations, which are the sanctioned patterns from `motion.md`.
- The Motion toggle (System/Reduce) and the operating-system setting
  compose exactly as `motion.md` specifies: explicit Reduce wins,
  OS reduce wins over System, nothing countermands OS reduce.

### 13.4 Bangla

- Every shell string is a strings-catalog entry: navigation labels,
  group labels, skip links, search and preferences labels, panel
  headings, unknown-route copy, footer lines, loading and error
  copy, live-region announcements, and accessible names. Bangla
  strings are real Bengali script, reviewed by a Bangla speaker
  before ship; draft strings in sibling specs are not copied into
  the shell unreviewed.
- Component display names in navigation are proper names and stay in
  Latin script in both languages (they name code artefacts), with
  the group labels and all surrounding chrome in Bangla. Tag names,
  slugs, code, and the build marker stay Latin mono in `dir="ltr"`
  islands.
- Line-height reserves follow the Bangla table in `typography.md`
  in both languages for navigation rows and header labels, so
  flipping language never changes header height or row rhythm.
  Letter-spacing resets to normal for Bangla; uppercase transforms
  never apply to Bangla text.
- Counts (component total, byte readout, suggestion counts) follow
  the numerals setting, decoupled from language: Bangla chrome with
  Latin digits and English chrome with Bengali digits are both
  supported and tested.

### 13.5 RTL test mode

- `dir="rtl"` on the root mirrors the shell through logical
  properties only. Physical properties (`left`, `right`, physical
  margins and paddings) are banned in shell CSS; the validator grep
  from Phase 1 covers shell files.
- Icon flip behaviour follows registry flags: chevrons and
  prev/next arrows flip; `menu`, `close`, `search`, `sliders`,
  `copy`, `check`, `external` per its registry flag, and the logo
  mark never flip. The drawer anchors inline-start, which is the
  physical right in RTL; its slide direction follows.
- Bidi isolation wraps every amount, count with unit, slug, tag
  name, URL, and the build marker. The attempted-path display on
  the unknown-route view is an LTR island.
- RTL is a test mode for readiness, labelled as such in the
  preferences panel; no copy claims Arabic or Urdu language support.

## 14. No-JS and failed-boot fallback

The static document is the fallback. It contains, in order: skip
links to static fragments, header with logo lockup (mark as inline
SVG from the logo spec, wordmark text) and repository link, a
`noscript` notice, the full navigation model as plain links, a short
library summary with quick-start code as text, the component index
as a table or list linking each component name to its source file in
the repository (relative path, same origin), foundations and
patterns summaries as text, and the footer with build marker.

Rules:

- The static navigation list is generated from the same registry
  manifest data at authoring time and checked by the validator
  against the manifest in CI; drift fails the build. Appliers do not
  hand-maintain two lists without that check.
- No dead controls: search entry, preferences button, menu button,
  and toggle controls are rendered by JavaScript on boot, not present
  in static markup. A no-JS visitor sees no button that does nothing.
  The `noscript` notice says, in English with a Bangla line beneath:
  interactive demos and preferences need JavaScript; every component
  source file is linked below and works standalone.
- Static links to component files point at the files themselves
  (`components/<slug>.js`), so a no-JS visitor can read or save the
  exact artefact. Links to documentation routes (`#/components/...`)
  are not used in static markup, because without the router they
  would be dead fragments.
- Failed boot (shell module throws or 404s) leaves the static
  document readable and shows a boot-failure notice inserted by a
  tiny inline watchdog: if the shell has not marked itself booted
  within 5 seconds, the notice appears with a reload link. The
  watchdog is part of the pre-paint inline script budget and does
  nothing else. The static content is never hidden before boot
  succeeds; the shell replaces it only when the first route mounts,
  so a slow connection shows readable content, not a blank page.
- Print: printing any route prints the mounted view with header,
  sidebar, drawer, overlays, and footer navigation suppressed, black
  on white through forced print colours, links showing their hash
  route as text after the label only in the footer build line. Demo
  stages print as their current state; the shell does not attempt
  print-specific demo rendering.

## 15. Acceptance checks for appliers

Every check is measurable in CI (validator plus browser-check matrix)
or by a named manual pass. "Looks right" is not a check.

### 15.1 Routing

1. Route table test: every canonical route in section 1.2, every
   registered component slug, every foundations slug, and every
   pattern slug in the manifests renders its view with the correct
   `h1` and document title, cold-loaded and via in-shell navigation.
2. Legacy aliases: `#top`, `#components`, `#icons`, and
   `#bz-<slug>` for three sampled components land on canonical
   routes with history replacement (Back does not return to the
   alias). `#bz-not-a-component` renders the unknown-route view.
3. Unknown routes: unknown path, unknown slug, wrong-case path,
   double-slash path, and a 2049-character hash each render the
   unknown-route view with the bad hash preserved, no
   `aria-current` anywhere, and at most three suggestions.
4. Query handling: each global parameter with each valid value
   applies on cold load; an invalid value is ignored and stripped;
   duplicate keys take the first; a malformed percent sequence
   renders defaults without a console error. A shared link carrying
   `lang=bn`, `dir=rtl`, `theme=dark` keeps all three across two
   subsequent in-shell navigations and writes nothing to
   `localStorage`.
5. Section deep link: cold load of a detail route with
   `section=api` scrolls the API heading below the header clearance
   (heading top at or below scroll-pad line, within 2px) and does
   not move focus from the document body.

### 15.2 Shell geometry and navigation

6. Header height measures 64px plus hairline at 768 and 1440
   viewports, 56px plus hairline at 360. Sidebar measures 264px at
   1024 and 1440; content column measures 672px at 1024 and 1056px
   at 1440, each within 1px.
7. No horizontal shell overflow at 320, 360, 390, 768, 1024, and
   1440 widths, in English LTR, Bangla LTR, and English RTL, on
   home, one detail route, and the unknown-route view.
8. Exactly one banner, one main, one contentinfo, and three labelled
   navigation landmarks (Primary, Documentation, Footer) at desktop;
   below 1024 the Documentation landmark is inside the closed drawer
   and absent from the accessibility tree until opened.
9. Active state: on a detail route exactly one `aria-current="page"`
   exists in the shell; active row shows fill, weight 700, and the
   3px bar (computed style assertions), and remains identifiable in
   a greyscale screenshot cell and a forced-colors cell.
10. Header tab stops count at most 7 at 1440 and at most 4 at 360,
    skip links excluded. Every shell target measures at least 44px
    in both dimensions where it is a standalone control, at 320px
    width and at 200 percent zoom.

### 15.3 Focus and keyboard

11. Skip links are the first two tab stops on every route; activating
    the first moves focus to the view heading container and scrolls
    instantly (scroll behaviour computed as auto, position settled
    within one frame); the hash is unchanged after activation.
12. Route change by keyboard: focus lands on the new `h1` with the
    programmatic ring visible; by pointer: focus lands on the `h1`
    with no ring painted. Back restores scroll within 4px and focus
    to the invoking link. Cold load leaves focus on body.
13. Drawer: opens to close-button focus, traps Tab within the
    drawer, Escape closes and returns focus to the menu button,
    activating a link closes the drawer and lands focus on the new
    heading. Resizing across 1024 with the drawer open releases
    inert and leaves no focus inside a removed node.
14. Search overlay and preferences panel: each traps focus, Escape
    closes, focus returns to its invoking button. The slash shortcut
    opens search when focus is on body and does not open it while
    typing in any text field on a demo stage.
15. Slow route load (network throttled in the test): skeleton
    appears only after 150ms; tabbing away during load prevents
    focus theft on arrival and produces the polite loaded
    announcement instead.

### 15.4 Lazy loading and budgets

16. Initial load of home and of a cold detail deep link fetches no
    component file outside that route's declared set; network log
    assertion, same-origin only, zero external requests.
17. Deterministic gzip sizes: shell plus index at most 60KB; each
    route module plus route data at most 35KB; per-route readout in
    the footer matches the CI-generated manifest figure within 1KB.
18. Prefetch: hovering a sidebar link 120ms fetches its route module
    exactly once; with data saver emulated, no prefetch fetch
    occurs. Rapid A-B-A navigation mounts only the final route;
    console clean; title and heading match the final route.
19. Failed import (route module blocked in the test) renders the
    route error view with working Retry; shell navigation still
    functions; focus on the error heading.

### 15.5 Preferences, themes, languages

20. Each toggle flips without remounting the route view (DOM node
    identity assertion on the `h1` and one demo element), without
    scroll change (within 1px), and without focus loss when operated
    by keyboard. URL parameter updates by history replacement;
    history length unchanged across five flips.
21. Cold load with persisted dark theme and `theme=light` in the URL
    paints light with no dark flash frame (screenshot at first
    paint) and leaves the persisted value untouched.
22. Bangla render: shell chrome contains no English accessible name
    (aria snapshot assertion), header height unchanged within 1px
    from English, navigation rows wrap without truncation at 264px
    sidebar and 320px drawer. Numerals flip changes counts and the
    byte readout digits and nothing else's layout (row heights
    within 1px).
23. RTL render: sidebar on the physical right, drawer opens from
    the right, chevrons mirrored, `search` and logo mark unmirrored
    (transform assertions), code and build marker remain LTR.
24. Forced-colors cell: active navigation, focus ring, selected
    toggle option, and drawer boundary are all identifiable by
    system colours plus non-colour cues; no
    `forced-color-adjust: none` in shell CSS (validator grep).
25. Reduced-motion cell: drawer, panel, and skip-link transitions
    compute to 0ms durations; route swap instant; end-state geometry
    identical to the full-motion cell within 1px.

### 15.6 Fallback, marker, honesty

26. JavaScript disabled: static document shows the notice, the full
    component list with working source-file links (link check, zero
    dead), no search, preferences, or menu buttons, and the build
    marker line.
27. Build marker: with an injected SHA, footer shows version, short
    SHA, working commit link, and copy copies the full SHA; with
    `local`, it shows the local-build line with no commit link and
    no copy button. No release or latest language anywhere in shell
    strings (validator grep).
28. Rendered-text scan of the shell on home, detail, and
    unknown-route views in English and Bangla: zero emoji, zero
    external subresources, all icon references are delivered
    registry keys, counts in navigation equal manifest counts.
29. Manual pass recorded per release: screen-reader route-change
    announcement on one desktop and one mobile reader, Bangla
    shell-string review sign-off, and owner design verdict on the
    shell at 390 and 1440. Snapshot passes are never reported as
    screen-reader verification.

## 16. Conflicts flagged for seat 85 and audit seat 97

C1. **Theme toggle icons undelivered.** `colour-dark-cvd.md` 10.2
specifies sun, moon, and monitor icons for the theme segmented
control. No delivered icon spec contains those keys, and the
coordinator rulings name `settings` and `more-vertical` as unowned
gaps without mentioning sun, moon, or monitor. Side taken: the
preferences panel uses text-labelled segmented options with no icons
for theme (and no icons for any toggle group), which the colour spec
already requires as the surviving cue. Seat 85 or 97 must either
assign sun/moon/monitor bodies to an applier or ratify text-only
toggle options. The shell must not invent glyphs.

C2. **Preferences button icon.** The natural glyph is a settings
gear, which is undelivered and explicitly unowned. Side taken:
`sliders` from `icons-core-actions.md`, whose spec names it the
settings/adjust glyph for the library, plus a visible text label at
desktop. Seat 97 ratifies or assigns a `settings` key; if assigned,
the shell swaps key only, geometry unchanged.

C3. **Trust group has no members yet.** Phase 1 adds a Trust group;
the 32 shipped components contain no trust component (trust-badge is
a Phase 2 design awaiting the scope audit). Side taken: no empty
group in navigation; `feedback` is labelled "Feedback, trust and
orders" until a trust component ships, when Trust splits out as its
own group between Forms and Feedback. Seat 97 (scope ratification)
confirms the split trigger.

C4. **Header height: docs shell against market header.**
`spacing-layout.md` publishes exact sticky header heights for
`bz-market-header` (109/65/121px). The docs shell header is a
different surface at 56/64px. Side taken: shell heights are its own
constants feeding the same published-token names
(`--bz-header-h`, `--bz-scroll-pad-top`) with shell values, because
hosted demos read those tokens for clearance inside stages. Seat 85
must ratify that token names are shared but values are
surface-owned, or assign shell-specific token names.

C5. **Theme attribute name.** The shipped showcase uses
`data-theme` on the root; `colour-dark-cvd.md` specifies
`data-bz-theme` with `:host-context` as the ancestor mechanism, and
flags `:host-context` support for seat 85. Side taken: the shell
sets `data-bz-theme` per the design spec and migrates the persisted
key value format (section 6.2). Seat 85 ratifies the ancestor
mechanism; if `:host-context` is rejected, the shell sets `theme` on
each demo mount point instead, with no route or layout change.

C6. **Motion toggle naming.** Phase 1 says "motion preview";
`motion.md` specifies a System/Reduce toggle that can only add
reduction. Side taken: `motion.md` wins; options are System and
Reduce, URL values `system` and `reduce`. Seat 97 ratifies that
"preview" is satisfied by on-demand Reduce.

C7. **No not-found empty-state kind.** The unknown-route view cannot
use `bz-empty-state` (closed kinds, error never rendered as
emptiness) and no empty-scene spec delivers a not-found scene. Side
taken: plain shell view with text, links, and the `search` icon.
Seat 97 either ratifies the plain view or commissions a not-found
scene through the empty-state kind process; appliers must not misuse
an existing kind to fill the space.

C8. **Icon manifest size against the route budget.** The contact
sheet spec loads the full icon manifest on the icons route. If the
manifest alone exceeds 35KB gzip, the route budget and the contact
sheet design conflict. Side taken: the manifest counts in the route
readout and the budget stands; the remedy is manifest compression
or namespace-split lazy loading owned by the manifest seat, not a
silent budget raise. Seat 85 (route manifests and size tiers)
measures and rules.

C9. **Icons route query keys against global keys.** The contact
sheet uses `mode=dark` for its surface preview while the shell
global key is `theme`. Side taken: both stand, with distinct
meanings - `theme` is the visitor preference, `mode` is the contact
sheet's specimen surface - and the icons page must label its control
so the two are never confused. Seat 85 ratifies the key registry so
no future route reuses a global key name with local meaning.

C10. **Sidebar threshold.** `spacing-layout.md` account layout puts
a sidebar at container 768; this shell keeps the drawer until 1024.
Side taken: 1024, for Bangla label width and content-column
minimums (section 9.1). Seat 97 ratifies the docs shell as an
exception to the account pattern, or directs a 768 sidebar with
measured Bangla row evidence.

C11. **Search overlay against search route.** Phase 1 requires the
query in the URL and search coverage of attributes and events; it
does not name an overlay. Side taken: overlay for speed, `#/search`
route for shareability, one results implementation behind both,
owned by the search seat. If the search seat designs page-only
search, the header entry becomes a link to `#/search` and sections
5 and 15.3 item 14 shrink accordingly; placement and geometry in
section 5 stand either way. Seat 97 reconciles the two specs.

C12. **Version display without a release.** The package version is
0.1.0 and Phase 1 forbids creating a release or tag in this phase,
while visitors reasonably read a version number as a release claim.
Side taken: version plus build SHA shown together, always, with no
release language, because the SHA is the honest identity and hiding
the version would break the verify-live story. Seat 97 ratifies the
pairing or directs SHA-only display.

## 17. Non-goals

- No server-side rendering, static generation of per-route HTML, or
  history-API routing in this phase; hash routing on one static
  document is the design.
- No service worker, offline promise, or install prompt.
- No analytics, telemetry, error reporting beacon, or any external
  request from the shell, including fonts and icons.
- No knob editor, theme builder, or live token playground in the
  shell; curated presets and the five toggles are the whole
  customisation surface.
- No comments, accounts, favourites, or recently-viewed list in the
  shell. Navigation history is the browser's.
- No redesign of hosted page content: detail, foundations, pattern,
  index, home, and search interiors belong to their seats. This spec
  is the frame they mount in, the URLs they answer to, and the
  budgets and focus rules they inherit.
