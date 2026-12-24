# BazaarUI redesign — migration table: legacy (shipped) to redesign

Designer seat 93 of 100. Design specification only: no product code is
changed by this document, and no release or tag is ordered or created
by it. The version recommendation in section 9 is input to a decision
the user owns.

Sources integrated: the shipped library on disk (`components/*.js`,
32 files, `showcase/registry.js`, `README.md`, `package.json` version
`0.1.0`), Phase 1 `docs/redesign/research-integration.md`, Phase 2
`docs/redesign/design-integration.md`, the component specs under
`docs/redesign/design/component-*.md` (their migration sections and API
tables), `system-event-manifest.md` (legacy names, section 5.3),
`system-api-manifest.md` (`legacyNames`, registry migration section
18), `system-token-icon-reconciliation.md` (seat 85 token and icon
tables), `system-validator.md`, and the showcase specs
(`showcase-shell-ia.md` legacy aliases, `showcase-component-detail.md`
routes). Where those sources conflict, section 14 records the conflict,
the side this table takes, and the ratification audit seat 97 owes.
Until audit 97 ratifies otherwise, appliers build to the side taken
here, because a migration table with two answers per row migrates
nobody.

Zero emoji in this file, and zero external anything: every icon named
below is a custom-built key from the seat 85 registry, every example
is self-contained markup, and legacy emoji values are described in
words ("an emoji string") rather than reproduced, so this file itself
passes the zero-emoji scan it prescribes.

## 0. The one-paragraph ruling

The redesign is **one breaking release with no alias shims inside
components and no dual event emission**. Every legacy attribute,
property, event, slot, token, icon value, and registry shape either
survives byte-for-byte with a stated payload/behaviour delta, or is
renamed, retyped, or deleted exactly once, in the tables below.
Consumers migrate by editing markup, data, listeners, and theme CSS —
in that order (section 10) — and the validator (section 11) is
specified so that the dangerous half of the migration fails loudly in
CI instead of silently in production. There is no compatibility mode,
no `legacy` attribute, and no deprecation window inside the
components: the library is at version `0.1.0`, private, copy-a-file
distributed, and this is the cheapest moment in its life to break
cleanly. A consumer who cannot migrate yet keeps the old files; the
single-file model makes pinning trivial and is the entire rollback
story.

## 1. The legacy surface, measured

Counts below are from grep over the shipped tree at spec time, not
estimates. The acceptance checks in section 13 regenerate them.

| Surface | Measured legacy count | How counted |
|---|---:|---|
| Components (tags, files) | 32 | `components/*.js`; registry `tag:` entries |
| Observed attributes | 126 instances, 78 distinct names | `observedAttributes` lists across the 32 files (toast-stack observes none) |
| Event names | 41 distinct, 43 registry entries | registry `events:` names; `bz-quantity-change` and `bz-helpful-vote` each have two emitters |
| Theme tokens read by components | 16 | distinct `--bz-*` names in `components/*.js` |
| Slots | 7 (5 unnamed default, 2 named) | template `<slot>` elements: default in cart-drawer, empty-state, market-footer, promo-banner, review-card; `logo` and `search` in market-header |
| Public methods | 9 | `validate` (address), `show`/`close`/`toggle` (drawer), `clear` (otp), `push`/`show`/`dismiss`/`clear` (toast) |
| Registry categories | 5 strings | `CATEGORIES` in `showcase/registry.js` |
| Money attributes (float taka) | 13 instances | subtotal/threshold (drawer), price/old-price (line item, price-tag, product-card), options[].price (delivery), min/max-price (filter), subtotal/delivery/discount (summary) |
| `currency` symbol attributes | 7 instances | drawer, line item, delivery, filter, summary, price-tag, product-card |
| Emoji-bearing API fields | 3 | empty-state `icon`, category-rail `items[].icon`, mobile-bottom-nav `items[].icon` (plus emoji in registry snippets and demo defaults) |
| Fabricated data defaults | 26 components | 13 files with a `DEFAULT*` constant (demo districts, trails, categories, options, steps, images, columns, sizes) plus 13 more with a documented data default (brand, heading, quantity, length, page, stock, helpful count, author, variant, and kin); section 4 names each one. Presentational defaults (placeholder, label, size) are not counted here |
| Showcase fragment anchors | 35 published forms | `#top`, `#components`, `#icons`, and `#bz-<slug>` for each of 32 tags |

Two consequences follow from the measurements. First, the breaking
surface is not a handful of renames: 24 of 41 event names change
(section 5), and every one of the 32 components has at least one
breaking row in section 4. Second, the legacy library's deepest
contract was not any single name but a behaviour — *absent data
renders invented data* — and deleting that behaviour is the migration
item most likely to surprise consumers, because pages that "worked"
with half their attributes missing will render honest empty and
unavailable states until the host supplies real data. Sections 3 and
11 treat that class separately for exactly this reason.

### 1.1 Counting rule for the breaking-change inventory

One inventory unit is one row of the per-component tables in
section 4 (a row may group instances that share one consumer action,
for example four deleted prefill attributes), plus the global rows in
sections 6–8 that are not already a component row (tokens, refused
icon aliases, registry/category shapes). Consolidated restatements
(section 5 events, section 11 failure modes) are not double-counted.
The total is stated in section 9.1 after the tables it counts, and
check MIG-01 recounts it mechanically.

## 2. Global migration laws

These apply to every row in section 4; a row that seems to contradict
one is a defect in this table, to be raised against section 14.

1. **No shims, no dual emission.** A renamed attribute is not
   observed under its old name; a renamed event is never dispatched
   under its old name, not even once, not even for side-effect-free
   facts. Side-effecting intents (cart add, coupon submit, order
   submit) dual-emitted would double-apply in any host listening to
   both names during transition, which is why the ban is absolute
   rather than per-event. `legacyNames` in the API manifest records
   the old names for this table and for validator absence checks; the
   component must not read them.
2. **No data defaults.** Absent or invalid data renders the
   component's empty, unavailable, or degraded state — never a demo
   product, price, heading, count, deadline, district list, or
   preselected option. Presentational defaults survive (geometry
   kind, heading level, locale resolution, mechanical `currency`
   where section 14 C4 keeps it) because they claim nothing about
   the world.
3. **Controlled state.** Selection, open state, counts, votes, and
   follow/wishlist state are host-owned. The component emits a
   cancelable intent, paints optimistically only where its spec
   allows, and reverts if the host does not echo the new value.
   Legacy self-toggling (wishlist heart, follow button, helpful
   vote, bottom-nav active, promo self-hide, drawer self-close on
   Escape without a request event) is deleted behaviour, listed per
   component.
4. **Integer poisha money.** Every money attribute, property, JSON
   field, and event detail key is an integer count of poisha named
   with the `-poisha` / `*Poisha` suffix, matching
   `^(0|[1-9][0-9]*)$` as an attribute string. Float taka, decimal
   points, grouping separators, signs, and currency symbols in money
   values are invalid and render as absent. Conversion happens once,
   server-side or in the host data layer, where the exact decimal is
   known: `poisha = round(taka * 100)` on the decimal string, never
   on a binary float that has already lost the paisa. A migrated
   `0` is not automatically "free": zero becomes a declared free
   state with a reason, or a pending state, or it does not render.
   The migration table says so in those words wherever it applies.
5. **Reference prices are gated claims.** A legacy `old-price`
   becomes a reference amount plus a declared `reference-kind`
   (`lowest-30d`, `mrp`, `previous`; see conflict C7 on the `was`
   spelling). Percent and save figures derive only from
   `lowest-30d`. A host that cannot attest a kind drops the
   reference; there is no unlabelled struck price after migration.
6. **Class D data is never reflected.** OTP codes, typed coupon
   codes, phone numbers, and addresses never appear in attributes,
   URLs, logs, or per-keystroke events. Legacy reflected `value`
   attributes on otp-input and coupon-box, and prefill attributes on
   address-form, are deleted for this reason, not renamed.
7. **Named slots only.** The five legacy default slots are renamed
   to named slots or deleted (section 4 per component). Slotted
   content keeps host responsibility for its own targets and labels.
8. **Icon keys, never glyphs.** Emoji strings, text glyphs (stars,
   hearts, chevrons, crosses, letter badges), and raw SVG in host
   API are deleted. Hosts pass closed-registry keys (section 7);
   an unknown key renders the `generic` fallback and fails
   validation in fixtures.
9. **Identity first, unlocalised.** Event payloads lead with entity
   identity (`entityId`, `productId`, `parcelId`, `campaignId`),
   change events carry `value`/`previousValue`, money keys are
   integer poisha with a sibling `currency: "BDT"` where the event
   manifest declares one, and no payload carries a display name the
   host already knows, a localised string, or an array index as
   identity. Legacy `{id, name}`, `{label, index}`, and
   `{helpfulCount, voted}` shapes are deleted even where the event
   name survives.
10. **Invalid renders unavailable, never corrected.** Legacy silent
    clamping (quantity to min/max, rating to 0–5, counts to
    non-negative, unknown payment value to the first option, unknown
    toast type to info) is deleted. Out-of-grammar values degrade
    visibly and are validator findings in fixtures.
11. **Tags and files mostly survive.** All 32 legacy tags keep their
    names and file names; the redesign adds new components beside
    them. This is deliberate: a consumer's script tags and element
    names are the one surface that does not break, so every break is
    visible in attributes, data, listeners, and CSS rather than in
    missing elements. The exceptions are none. (`bz-sort-select`
    keeps its tag inside the new toolbar composition;
    `bz-coupon-box`, `bz-skeleton-card`, `bz-otp-input`, and
    `bz-rating-stars` keep theirs beside their new siblings.)

## 3. Change classes

Every section 4 row carries one class code. The class predicts how
the break presents to a consumer and whether a codemod can do it;
section 11 expands the silent/loud analysis and section 12 the
codemod feasibility.

| Class | Meaning | Typical presentation |
|---|---|---|
| `R` | Rename: same concept, new name (attribute, event, slot, token, field) | Silent: old name ignored / listener never fires |
| `D` | Delete: concept removed, no successor or successor is host data | Silent: markup ignored, feature absent |
| `T` | Type change: same slot in the API, new type or grammar (float taka to integer poisha, display string to structured record, index to id) | Loud if validated, silent-wrong if not (a price 100x off) |
| `B` | Behaviour change: same names, new contract (controlled state, no defaults, no clamp, cancelable intent) | Silent: page renders, interaction semantics differ |
| `P` | Payload change: event name kept, detail shape breaks | Silent: handler reads `undefined` fields |
| `V` | Value/role change: token or enum kept, meaning or value changes | Silent: visual or semantic drift |


## 4. Per-component migration tables

Order follows the legacy registry groups so a consumer can walk
their pages top to bottom. "Consumer action" is the edit the host
makes; where the action is "supply real data", no rename substitutes
for it. Before/after examples are minimal: they show the breaking
surface, not the full redesigned API (each component spec owns that).

### 4.1 bz-market-header (market-header.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `brand` (default "Bazaar", accent dot) | `brand-name`, no default, no dot; `logo` slot wins | Rename; supply the real brand or slot a mark |
| `B` | `cart-count` / `wishlist-count` hidden at 0, clamped parse | Count grammar: absent or invalid is unknown (dot or nothing per spec), never clamped, zero is a stated zero | Feed exact counts; stop relying on 0-as-hidden |
| `B` | `account-label` default "Account", always rendered | `account-state` (`guest`/`signed-in`/`pending`/`error`) plus `account-label`/`account-name`; absent state renders no account action | Declare account state from session data |
| `R` | `bz-logo-click`, `bz-wishlist-click`, `bz-cart-click`, `bz-account-click`, empty detail | One cancelable `bz-header-select` `{id, href}`; panel triggers emit `bz-header-panel-change` | Replace four listeners with one routed by `id`; `preventDefault()` to take over navigation |
| `B` | Labels hidden below a 640px viewport query; sticky inner header | Container anatomy; wishlist/account move to bottom nav below 768; sticky host with published height tokens | Remove page CSS that compensated for the old header height; read `--bz-header-h` |
| `B` | Full re-render per attribute change | Render once, patch in place, focus survives | None; host code that re-created the header to update badges can set attributes instead |

Slots `logo` and `search` survive by name (search now expects
`bz-search-bar kind="header"`).

```html
<!-- Before -->
<bz-market-header brand="Bazaar" cart-count="3" wishlist-count="1"
  account-label="Sign in">
  <bz-search-bar slot="search"></bz-search-bar>
</bz-market-header>
<script>addEventListener('bz-cart-click', openCart);</script>

<!-- After -->
<bz-market-header brand-name="Bazaar" cart-count="3" wishlist-count="1"
  account-state="guest" account-label="Sign in" cart-href="/cart">
  <bz-search-bar slot="search" kind="header"></bz-search-bar>
</bz-market-header>
<script>
  addEventListener('bz-header-select', (e) => {
    if (e.detail.id === 'cart') { e.preventDefault(); openCart(); }
  });
</script>
```

### 4.2 bz-category-rail (category-rail.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `items` entries `{label, icon, href, active}`, icon an emoji string | Entries `{id, label, iconKey, href}`; `iconKey` is a closed `cat-*` key, an emoji value is invalid and renders the generic fallback | Add stable ids; map each category to its `cat-*` key (section 7) |
| `D` | Six demo default categories | Deleted; no items renders the empty state | Supply real categories or do not render the rail |
| `B` | `active: true` on an item; first item selected by default | Selection is the single controlled `value` (item id); absent selects nothing | Host owns selection; echo `value` on `bz-category-select` in filter mode |
| `B` | Buttons navigating by script, `aria-pressed` | Anchors in navigation mode (`aria-current`); radio semantics in filter mode | Give real `href`s; remove click-navigation glue |
| `P` | `bz-category-select` `{label, index}` | `{id, previousValue}`, filter mode only | Route by id, never by index or label |
| `V` | Solid primary fill on the selected chip | Ring plus label weight plus `check` icon; category tint recipes, never a filled icon | Remove theme overrides that recoloured the selected chip |

```html
<!-- Before: icon values were emoji strings -->
<bz-category-rail items='[{"label":"Electronics","icon":"<emoji>","active":true}]'></bz-category-rail>

<!-- After -->
<bz-category-rail value="electronics" items='[
  {"id":"electronics","label":"Electronics","iconKey":"cat-electronics","href":"/c/electronics"}
]'></bz-category-rail>
```

### 4.3 bz-breadcrumb-trail (breadcrumb-trail.js)

The least-breaking component: `items` JSON of `{label, href}` remains
valid input and the last item is still current by default.

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Fabricated default trail (Home / Category / Product) | Deleted; absent items render empty | Supply the real trail or omit the element |
| `B` | Wrapping layout, 480px viewport query, sub-44px targets | Single-line measurement collapse with overflow disclosure, 44px row, no viewport query | Remove page CSS reserving two-line breadcrumb height |
| `V` | Text-glyph separator, single 2px focus outline, weight 650 | `chevron-right` key at 16px, double focus ring, weight 600 | None, unless theme CSS targeted the separator |
| `B` | Full re-render per change | Patch in place with focus preservation; loading/error/empty/disabled-with-reason states are new | None required; hosts may now declare those states |

```html
<!-- Before and after: same markup, but it is now required data -->
<bz-breadcrumb-trail items='[{"label":"Home","href":"/"},
  {"label":"Electronics","href":"/electronics"},
  {"label":"Wireless Headphones"}]'></bz-breadcrumb-trail>
<!-- Before, omitting items invented the trail above. After, it renders empty. -->
```

### 4.4 bz-mobile-bottom-nav (mobile-bottom-nav.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Built-in default items with text-glyph icons | Deleted; absent items render the empty state; icons by key only | Supply real destinations |
| `R` | `active` as index or label, defaults to first | `value` as item id; absent or `none` is no current item; unknown id is none | Rename; stop passing labels/indexes as identity |
| `T` | `items` of `{label, icon, badge}` with numeric badge | Item schema with `id`, `iconKey`, `href`, and badge as a kind object with a host phrase | Restructure item data; badge counts become stated kinds (exact/unknown/dot) |
| `B` | Click sets own active state | Controlled: cancelable `bz-nav-select` `{id, href, previousId}`; re-tapping the current item emits nothing; host echoes `value` | Host router owns current destination |
| `B` | Buttons only, no href; marigold badge | Real anchors when `href` is present; primary badge fill; contained/fixed modes with safe-area claim protocol | Give hrefs; remove fixed-position compensation CSS |

```html
<!-- Before: icon values were emoji strings -->
<bz-mobile-bottom-nav active="Home" items='[{"label":"Home","icon":"<emoji>"},
  {"label":"Cart","icon":"<emoji>","badge":2}]'></bz-mobile-bottom-nav>

<!-- After -->
<bz-mobile-bottom-nav value="home" items='[
  {"id":"home","label":"Home","iconKey":"home","href":"/"},
  {"id":"cart","label":"Cart","iconKey":"cart","href":"/cart",
   "badge":{"kind":"exact","count":2}}]'></bz-mobile-bottom-nav>
```

### 4.5 bz-market-footer (market-footer.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `brand` attribute | `identity` object with `brandName`; no default brand, blurb, or copyright line | Supply structured identity, contact, credentials |
| `T` | `note` free-text bottom line | Scoped fields: `copyright`, `region-note`, `tax-note`; the legacy "Secure payments / Easy returns" line is banned vocabulary with no successor field | Split the note into scoped claims or delete it |
| `D` | Default link columns; plain-text links without href | Deleted; `columns` schema requires hrefs, a missing or rejected href omits the link | Supply real columns with real destinations |
| `R` | Unnamed default slot for arbitrary content | Named slots only: `logo`, `newsletter`; campaign bands go in `bz-campaign-slot` above the footer | Move slotted content; arbitrary claim content has no home here by design |
| `B` | No events | `bz-footer-link-activate`, `bz-footer-column-toggle`, `bz-footer-retry` with identity-first payloads | Optional: wire analytics to the new events |
| `V` | Accent full-stop in the wordmark, weight 800 | Deleted; weights 400–700; trust claims use the shared claim schema with glyph gating | Remove wordmark CSS overrides |

```html
<!-- Before -->
<bz-market-footer brand="Bazaar" note="Copyright 2026 Bazaar. Cash on delivery across Bangladesh."
  columns='[{"title":"Shop","links":[{"label":"Flash sale","href":"/flash-sale"}]}]'>
</bz-market-footer>

<!-- After -->
<bz-market-footer
  identity='{"brandName":"Bazaar"}'
  copyright='{"holder":"Bazaar","year":2026}'
  columns='[{"id":"shop","title":"Shop","links":[
    {"id":"flash","label":"Flash sale","href":"/flash-sale"}]}]'>
  <bz-newsletter-signup slot="newsletter"></bz-newsletter-signup>
</bz-market-footer>
```

### 4.6 bz-search-bar (search-bar.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `bz-search` `{query}` on submit | `bz-search-submit`, query preserved, Class D handling | Rename listener |
| `R` | `bz-suggestion-select` `{query}` | `bz-search-suggestion-select` `{itemId, groupId, groupKind, label, query}`, cancelable | Rename; route category/shop items by identity |
| `R` | `bz-search-input` `{query}` per keystroke | `bz-search-change` `{value, previousValue}` (conflict C2) | Rename; read `value`, not `query` |
| `T` | `suggestions` flat JSON array of strings | `groups` property: grouped items with ids and kinds; the flat form is deleted at the breaking release (conflict C8) | Restructure suggestion data server-side |
| `B` | `placeholder` default claim text; no visible label story | Catalog placeholder, presentational only; `label` attribute or `label` slot required for the accessible name | Supply a label; placeholder is never the label |
| `B` | Self-owned dropdown state | Controlled `open` option with `bz-search-open-change` requests; provider mode via `suggestionProvider` | Decide controlled vs provider; honour or explicitly refuse open requests |

```html
<!-- Before -->
<bz-search-bar suggestions='["wireless headphones","wireless mouse"]'></bz-search-bar>
<script>addEventListener('bz-search', (e) => go(e.detail.query));</script>

<!-- After -->
<bz-search-bar kind="header" label="Search Bazaar"></bz-search-bar>
<script>
  const bar = document.querySelector('bz-search-bar');
  bar.groups = [{ id: 'queries', kind: 'query', items: [
    { id: 'q1', label: 'wireless headphones' },
    { id: 'q2', label: 'wireless mouse' } ] }];
  addEventListener('bz-search-submit', (e) => go(e.detail.query));
</script>
```

### 4.7 bz-filter-panel (filter-panel.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `categories` JSON names plus built-in defaults | `facets` schema (groups, options, counts); no defaults, absent renders the empty/unavailable state | Author the facet schema from catalogue data |
| `T` | `min-price` / `max-price` taka floats | Price group inside the schema; integer poisha inside the controlled `value` object | Convert bounds to poisha; move them into `value` |
| `T` | `currency` symbol string | `currency` ISO code, mechanical default `BDT`; any other value is invalid in v1 (conflict C4) | Replace the symbol with `BDT` or omit |
| `P` | `bz-filter-change` `{categories, minPrice, maxPrice, minRating, inStockOnly}` | `{value, previousValue, origin, currency}`; draft/discard/remove/open/close/retry events are new | Rewrite the handler around the whole value object |
| `B` | Always-inline sidebar, applies immediately, star-character labels, `type=number` inputs | `presentation` inline/sheet declared by host; sheet is draft-and-apply; number-as-text inputs; `star`/`star-fill` keys | Choose presentation per breakpoint in host code; handle draft state |
| `B` | Panel owns filter state | Applied `value` is controlled; result count is host-fed with a sequence token | Host echoes value and counts; stale counts are suppressed by `result-count-seq` |

```html
<!-- Before -->
<bz-filter-panel currency="BDT-symbol" max-price="50000"
  categories='["Electronics","Fashion"]'></bz-filter-panel>

<!-- After -->
<bz-filter-panel presentation="inline" currency="BDT"></bz-filter-panel>
<script>
  const panel = document.querySelector('bz-filter-panel');
  panel.facets = [ /* group schema incl. price group in poisha */ ];
  panel.value = { price: { maxPoisha: 5000000 } };
  addEventListener('bz-filter-change', (e) => applyFilters(e.detail.value));
</script>
```

### 4.8 bz-sort-select (sort-select.js)

Tag and file survive; `bz-results-toolbar` is a new composition
around it, not a replacement.

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Built-in default options; `value` defaults to `relevance` | Host-supplied `options` and `value`; absent renders unavailable or error, never an invented sort | Supply the real sort menu and current value |
| `T` | `options` `{value, label}` free-form | Closed canonical menu values (`relevance`, `price-asc`, `price-desc`, `rating`, `newest`, plus declared custom sorts with descriptions); best-selling requires metric and window | Map legacy values onto the closed set; substantiate or drop custom sorts |
| `P` | `bz-sort-change` `{value}` | `{value, previousValue, origin}` — name kept, payload grows | Additive for readers of `value`; update strict payload schemas |
| `B` | No form association; full re-render drops focus | Form-associated native select; patch in place, focus delegated; `label` survives via the template catalog | None required; form submission now includes the sort value |
| `V` | Pill radius, text chevron glyph | `--bz-radius-md`, `sort` and `chevron-down` keys | Remove pill overrides |

```html
<!-- Before: defaults invented the menu and the selection -->
<bz-sort-select value="price-asc"></bz-sort-select>

<!-- After -->
<bz-sort-select value="price-asc" options='[
  {"value":"relevance","label":"Relevance"},
  {"value":"price-asc","label":"Price: low to high"},
  {"value":"price-desc","label":"Price: high to low"}]'></bz-sort-select>
```


### 4.9 bz-pagination-bar (pagination-bar.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `B` | `page` default 1, `total-pages` default 1; component writes its own page | No data defaults: absent `page` renders nothing; activation never writes `page` — the host navigates or echoes after fetch | Always supply page and totals (or `has-next` for prev/next-only form); answer `bz-page-change` |
| `P` | `bz-page-change` `{page}` | `{page, previousPage, totalPages, href}`, cancelable; name and `page` field retained | Additive; `preventDefault()` to intercept navigation |
| `B` | Buttons only | `href-template` with one `{page}` placeholder makes cells real anchors; `bz-load-more` is a separate new component with `bz-load-more-request` | Prefer hrefs so pagination is crawlable and middle-click works |
| `V` | Legacy `--bz-radius` / `--bz-shadow` read directly | Radius/shadow scale steps via the alias block (section 6) | Theme through scale tokens, not the legacy names |

```html
<!-- Before -->
<bz-pagination-bar page="3" total-pages="24"></bz-pagination-bar>

<!-- After -->
<bz-pagination-bar page="3" total-pages="24" total-items="571"
  page-size="24" href-template="/c/electronics?page={page}">
</bz-pagination-bar>
```

### 4.10 bz-flash-sale-countdown (flash-sale-countdown.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `seconds` duration attribute; five-hour invented default when neither attribute given | Deleted. Offset-bearing `ends-at` is required; there is no evergreen timer | Supply the real campaign deadline from the server; a page that cannot state one does not render a countdown |
| `D` | `heading` default sale claim | No default; absent heading renders state and the absolute end line only | Supply host copy or omit |
| `R` | `bz-countdown-end` `{}` | `bz-countdown-complete` `{campaignId, campaignVersion, endsAt, reason}` (conflict C1); phase changes emit `bz-countdown-change` | Rename listener; identity now distinguishes campaigns |
| `B` | Ticks and announces every second; desaturated frozen timer after end | Milestone-only polite announcements; at end, tiles and progress are removed and a past-tense absolute line (Asia/Dhaka) remains | Remove host code that hid the banner on end; expiry is now rendered honestly |
| `V` | Emoji bolt, danger-to-accent gradient, white text, coloured shadow | `flash` key, gated and removed at end/sold-out; neutral surface, text-colour digits, shadow level 1, zero sale area | Remove gradient overrides |

```html
<!-- Before -->
<bz-flash-sale-countdown heading="Flash Sale ends in" seconds="18000">
</bz-flash-sale-countdown>

<!-- After -->
<bz-flash-sale-countdown campaign-id="eid-2026" campaign-version="3"
  ends-at="2026-12-31T23:59:59+06:00"></bz-flash-sale-countdown>
<script>
  addEventListener('bz-countdown-complete', (e) => refreshPrices(e.detail.campaignId));
</script>
```

### 4.11 bz-promo-banner (promo-banner.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Default heading inventing a savings claim; default `cta-label` | No defaults; absent heading renders nothing, absent label renders no CTA | Supply structured campaign data |
| `T` | Free-text `heading` / `subheading` claims | Structured claim fields; claim and disclosure are generated; `subheading` deleted | Decompose marketing copy into claim kind, amount/percent, qualifiers, expiry |
| `D` | Default slot replacing the heading area | Deleted; named `countdown` and `voucher` slots only | Move custom content into the named slots or out of the banner |
| `R` | `bz-promo-cta` `{}` | `bz-promo-activate` with campaign identity payload; `bz-promo-dismiss` name kept, payload gains identity and is cancelable | Rename listener; host owns dismissal persistence and frequency |
| `B` | `dismissible` self-hides, 32px target | 44px target, cancelable identity event, slot persistence, focus move; campaign id, version, tier, and expiry are required and expire together; `href` survives as the allowlisted CTA destination | Host records dismissal; supply campaign identity |
| `V` | Primary-to-accent gradient, white text, decorative circles, text arrow/cross glyphs | Neutral surface, text-colour claim and disclosure, `arrow-right` and `close` keys | Remove gradient overrides |

```html
<!-- Before -->
<bz-promo-banner heading="Winter Sale" subheading="Up to 60% off"
  cta-label="Shop the sale" href="/sale" dismissible></bz-promo-banner>

<!-- After: claim fields are structured; copy is generated with disclosure -->
<bz-promo-banner campaign-id="winter-2026" campaign-version="1"
  claim-kind="percent-cap" claim-percent="60" href="/sale" dismissible>
</bz-promo-banner>
<script>
  addEventListener('bz-promo-activate', (e) => track(e.detail.campaignId));
</script>
```

### 4.12 bz-product-card (product-card.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `price`, `old-price` taka numbers; discount percent computed from any old price | `price-poisha`, `reference-price-poisha` plus `reference-kind`; percent/save only from `lowest-30d` | Convert to poisha; attest the reference kind or drop the reference |
| `T` | `currency` symbol string with taka default | `currency="BDT"` mechanical default; any other value renders price unavailable, never converted (conflict C4) | Replace symbol with `BDT` or omit |
| `T` | `rating`, `reviews` with zero defaults | `rating-average` plus `rating-count` as a validated pair; absent renders the no-ratings row, never zero stars | Supply both or neither; scope is verified-delivered |
| `D` | `badge` free-text label | Closed kinds only: new from `listed-at`, fulfilment enum, sponsored with `sponsor-name`; free text deleted | Map badges to kinds; a percent badge is generated, never typed |
| `T` | `stock` `in`/`low`/`out`, default `in`, vague low copy | `stock-state` plus exact `stock-count`; low derives from count and threshold; unknown is the default | Supply exact counts and freshness, or accept unknown |
| `R` | `seller` display name only | `seller-name` plus `seller-id` (and `variant-id`) identity, echoed in events | Rename; add ids |
| `B` | `wishlisted` self-toggling attribute; name defaulting to an untitled placeholder | Cancelable wishlist intent with optimistic patch and host confirm/rollback; absent `name` renders the unavailable card | Host owns wishlist state; always supply name and `product-id` |
| `R` | `bz-add-to-cart` `{id, name, price}` float; `bz-product-click` `{id, name}` | `bz-cart-add` with integer poisha and currency; `bz-product-open` identity-first; `bz-wishlist-toggle` name kept, cancelable, payload breaks | Rename two listeners; rewrite payload reads |
| `V` | Price in primary colour at weight 800; hover lift and shadow; heart/star text glyphs; cover-fit image with placeholder glyph | Price in `--bz-text` weight 700, discount tag is the one sale element; border/underline only in lists; `heart`/`heart-fill`, `star`/`star-fill` keys; `image` enters a media precedence chain, contain fit, disclosed `prod-` art or `prod-no-photo` | Remove price-colour and hover-lift overrides |

```html
<!-- Before -->
<bz-product-card product-id="p1" name="Wireless Earbuds" price="2499"
  old-price="3999" rating="4.6" reviews="1284" seller="TechBazaar"
  badge="Flash Sale" stock="low"></bz-product-card>
<script>addEventListener('bz-add-to-cart', (e) => add(e.detail.id, e.detail.price));</script>

<!-- After -->
<bz-product-card product-id="p1" seller-id="s9" name="Wireless Earbuds"
  price-poisha="249900" reference-price-poisha="399900"
  reference-kind="lowest-30d" rating-average="4.6" rating-count="1284"
  seller-name="TechBazaar" stock-state="in-stock" stock-count="7"
  href="/p/p1"></bz-product-card>
<script>
  addEventListener('bz-cart-add', (e) => add(e.detail.productId, e.detail.pricePoisha));
</script>
```

### 4.13 bz-price-tag (price-tag.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `price` float taka | `amount-poisha` integer poisha | Rename and multiply by 100 once, server-side |
| `R` | `old-price` struck whenever greater | `reference-poisha` plus `reference-kind` (plus `reference-at` for `previous`); without a valid kind the reference renders nothing | Attest kind or drop the reference |
| `D` | `currency` free-text symbol, taka default | Deleted on this component; taka grammar is fixed, glyph from the type system (conflict C4) | Delete the attribute |
| `T` | `size` `sm`/`md`/`lg` | `context` enum (`card`, `detail`, `sticky-bar`, `cart-line`, `summary-row`, and kin); geometry follows context | Map size intent to the surface context |
| `B` | Invalid or absent price renders a formatted zero or default | Invalid is absent: the field does not render, a missing price renders the unavailable state, zero renders only as a declared free state with `free-reason` | Supply `state` explicitly for pending/free/unavailable |

```html
<!-- Before -->
<bz-price-tag price="2499" old-price="3999" size="lg"></bz-price-tag>

<!-- After -->
<bz-price-tag context="detail" amount-poisha="249900"
  reference-poisha="399900" reference-kind="lowest-30d"></bz-price-tag>
```

### 4.14 bz-rating-stars (rating-stars.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `max` attribute, default 5 | Deleted; the scale is five, closed. A `max` other than 5 was always a different product | Delete the attribute; rescale non-5 data host-side |
| `R` | `interactive` boolean | `kind="input"` (display is the other kind); input is a form-associated radio group | Rename; supply `name` and `label` for input use |
| `B` | `value` clamped to 0–max; demo defaults | No clamp and no data default: absent value is no-ratings (display) or unrated (input); invalid renders unavailable; 4.9 numeral cap unless `unanimous` is attested | Supply exact average with `count` and `scope`, or omit |
| `T` | `count` host-formatted string | Exact count, lakh grouping in-component | Pass the integer |
| `P` | `bz-rating-change` `{value}` | Name kept; payload gains `entityId` and `previousValue`; commit is a request the host echoes | Add identity; echo value to commit |
| `V` | Text-glyph stars with per-star width-overlay spans | SVG `star`/`star-fill` construction, numeral mandatory, marigold confined to star/histogram fill | Remove glyph font overrides |

```html
<!-- Before -->
<bz-rating-stars value="4.5" count="1284"></bz-rating-stars>
<bz-rating-stars interactive label="Rate this product"></bz-rating-stars>

<!-- After -->
<bz-rating-stars value="4.5" count="1284" scope="verified-delivered"
  entity-id="p1"></bz-rating-stars>
<bz-rating-stars kind="input" name="rating" label="Rate this product"
  entity-id="p1"></bz-rating-stars>
```

### 4.15 bz-image-gallery (image-gallery.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `images` JSON of URL strings or `{src, alt}` | `media` items with `id`, `kind`, `src`, `alt`, and `source` disclosure (`seller`/`buyer`/`unknown`, AI/edited unsuppressible); legacy items normalise to `source: "unknown"` only as a data-migration step, not a runtime shim | Restructure media data; declare source honestly |
| `D` | Three built-in placeholder images | Deleted; absent media renders the no-photo state (`prod-no-photo`) | Supply media or accept the honest empty state |
| `R` | `index` property as selection identity | `value` (item id) is the controlled selection; read-only derived `index`/`count` remain for host convenience | Select by id |
| `R` | `bz-image-change` `{index}` | `bz-media-change` `{value, previousValue, index, scope, origin}`; open intent goes to the media viewer | Rename listener; route by item id |
| `B` | Click-to-zoom 1.8x transform; wrap-around arrows; listbox thumbs, dimmed unselected | Open intent plus bounded inline fallback with honest 1:1 ceiling; hard ends disabled with reason; button thumbs at full opacity with triple selected cue; contain fit, 1:1 stage | Remove zoom glue; the viewer component owns inspection. `label` survives as a catalog template ("Product photos") filled by `product-name` |

```html
<!-- Before -->
<bz-image-gallery images='["a.jpg", {"src":"b.jpg","alt":"Side view"}]'>
</bz-image-gallery>

<!-- After -->
<bz-image-gallery entity-id="p1" value="m1" media='[
  {"id":"m1","kind":"image","src":"a.jpg","alt":"Front view","source":"seller"},
  {"id":"m2","kind":"image","src":"b.jpg","alt":"Side view","source":"seller"}]'>
</bz-image-gallery>
```

### 4.16 bz-variant-picker (variant-picker.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Default options S/M/L/XL; first or `value` preselected | No data defaults and no default selection (three stated exceptions in the spec); absent value is a real unselected state | Supply the real axis; let the buyer choose |
| `T` | `options` `{value, label, disabled, swatch}` | Option records with id, availability state (available, sold-out, not-made, and kin), structured size systems, swatch honesty rules; not-made stays selectable so the matrix can explain itself | Restructure option data from the variant matrix |
| `B` | `label` default "Variant"; disabled options are dead ends | `label` has no default (absent renders no legend and is a showcase defect); `kind` (`size`/`colour`/`capacity`/`pack`/`text`) drives rendering; sold-out and not-made are distinct states with reasons | Supply label and kind per axis |
| `P` | `bz-variant-change` `{value}` | Name kept; payload carries `selection`, `previousSelection`, `cleared`, and the resolution `snapshot`; host echoes selection to commit; `bz-variant-invalid` and `bz-variant-resolve` are new | Rewrite handler around the snapshot; echo to commit |
| `B` | Single picker only | `bz-variant-selector` composes axes with invalidation cascade and price/stock resolution (range honesty when incomplete) | Adopt the selector where axes interact; do not fake matrix behaviour with picker wiring |

```html
<!-- Before: defaults invented the sizes -->
<bz-variant-picker label="Size" value="M"
  options='[{"value":"S"},{"value":"M"},{"value":"L","disabled":true}]'>
</bz-variant-picker>

<!-- After -->
<bz-variant-picker label="Size" kind="size" required options='[
  {"id":"s","label":"S","state":"available"},
  {"id":"m","label":"M","state":"available"},
  {"id":"l","label":"L","state":"sold-out"}]'></bz-variant-picker>
```


### 4.17 bz-quantity-stepper (quantity-stepper.js)

Attribute names `value`/`min`/`max`/`label` and the
`bz-quantity-change` name survive; almost everything about their
contract breaks.

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Defaults value 1 / min 1 / max 99 | Deleted; absent or invalid value/min renders unavailable. A surface that cannot state its minimum does not get a stepper | Supply explicit `value`, `min`, context `label`, and `entity-id` everywhere |
| `B` | Silent clamping in the setter and on entry; native `disabled` at limits | No silent clamp: limit hits emit `bz-quantity-limit` with the binding reason (stock, per-order, pack grid); invalid entry emits `bz-quantity-invalid`; limit buttons stay focusable with reasons | Handle limit/invalid events; supply bound reasons |
| `T` | `type="number"` input, text-glyph plus/minus | Number-as-text input, `minus`/`plus` keys, 44px targets | None in markup; remove number-input CSS assumptions |
| `P` | `bz-quantity-change` `{value}` | Name kept; payload gains identity, `previousValue`, and `source`; pending host confirmation with coalescing and rollback | Echo value to commit; handle rejection |
| `B` | Zero is just below-min | `zero-action` per surface (`none` on detail, `remove` in cart/card) and `confirm` policy are host choices | Choose per surface |

```html
<!-- Before: defaults invented the bounds -->
<bz-quantity-stepper value="2" min="1" max="10"></bz-quantity-stepper>

<!-- After -->
<bz-quantity-stepper entity-id="line-7" label="Quantity for Cotton Panjabi"
  value="2" min="1" max="10" max-reason="stock" zero-action="remove">
</bz-quantity-stepper>
```

### 4.18 bz-seller-card (seller-card.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `B` | `name` with "Seller" fallback | `name` plus required `entity-id`; absent name renders nothing | Supply identity; no fallback identity exists |
| `T` | `avatar` URL or data URI, cover fit, initial fallback | `seller.logoSrc` allowlisted https/relative, contain fit; initials or `store` well; data-URI avatars deleted | Serve logo files; delete data URIs |
| `T` | `rating` float clamped 0–5, `reviews` count | `seller.rating` structured with exact count and closed scope; adversarial rounding, 4.9 cap, no composite score | Restructure seller data; declare scope |
| `T` | `response-rate` display string ("98%"), `followers` display string ("12.4k") | `record.response` counts with derived percent under sample gates; `follower-count` exact count, compact forms deleted | Send counts, never pre-formatted strings |
| `T` | `verified` boolean with checkmark disc | `seller.identity` attestation tiers; boolean deleted and does not auto-migrate (it never said which tier it meant) | Re-tier from verification records |
| `B` | `following` component-owned toggle; always-rendered buttons | Host-echoed `following`; actions are host data with enabled/disabled/pending states | Host owns follow state and action availability |
| `R` | `bz-follow-toggle`, `bz-chat-click`, `bz-shop-click` with `{name}` | `bz-seller-follow`, `bz-seller-chat`, `bz-seller-visit` with `{entityId, ...}` | Rename three listeners; route by id |

```html
<!-- Before -->
<bz-seller-card name="TechBazaar" rating="4.8" reviews="9320"
  response-rate="98%" followers="12.4k" verified></bz-seller-card>

<!-- After -->
<bz-seller-card entity-id="s9" name="TechBazaar" follower-count="12400">
</bz-seller-card>
<script>
  const card = document.querySelector('bz-seller-card');
  card.seller = { rating: { average: 4.8, count: 9320, scope: 'verified-delivered' },
                  record: { response: { answered: 490, received: 500 } },
                  identity: { tier: 'trade-licence' } };
</script>
```

### 4.19 bz-review-card (review-card.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `verified` boolean, "Verified purchase" text with text check glyph | `verification` tier enum (`delivered`/`ordered`/`none`); chip reads "Verified delivery" with the `check` key; boolean true does not auto-migrate | Re-tier from order data |
| `D` | `author` default "Anonymous" | Required display name or explicit anonymised flag; missing renders unavailable | Supply name or the flag |
| `T` | `date` display string; `rating` 0–5 fractional, clamped | `reviewed-at` offset datetime rendered absolute in Asia/Dhaka; rating is an integer 1–5, invalid renders unavailable, never clamped | Send datetimes and integer ratings |
| `B` | `helpful-count` default 0; local toggle plus local increment | Exact host counts including the viewer's own vote; controlled `vote`; no local arithmetic | Host owns counts and vote state |
| `R` | `bz-helpful-vote` `{helpfulCount, voted}` | `bz-review-helpful-vote` `{entityId, vote, previousVote}`, cancelable | Rename listener (shared legacy name with qa-item; see 4.20) |
| `D` | Default slot as review body; `body` attribute | `body` data field, escaped plain text; slots reserved for actions; structured fields for `title`, `avatar`, photos, incentive, affiliation, moderation | Move body text into data; declare incentive/affiliation |

```html
<!-- Before -->
<bz-review-card author="Ayesha R." rating="5" date="12 Dec 2026"
  title="Great sound" helpful-count="42" verified>
  Battery easily lasts the whole day.
</bz-review-card>

<!-- After -->
<bz-review-card entity-id="r31" rating="5" verification="delivered"
  reviewed-at="2026-12-12T10:24:00+06:00" helpful-count="42"
  not-helpful-count="3" vote="none"></bz-review-card>
<script>
  document.querySelector('bz-review-card').review =
    { authorName: 'Ayesha R.', title: 'Great sound',
      body: 'Battery easily lasts the whole day.' };
</script>
```

### 4.20 bz-qa-item (qa-item.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | Single `answer` / `answerer` attributes; "No answer yet" dead end when absent | `answers` array (empty array is unanswered, absent is unavailable) with per-answer identity, role, verification scope, dates, and applicability; unanswered state has ask/notify affordances | Send a one-element array for single-answer hosts |
| `R` | `asker` name only; `question` text kept as required escaped text | `asker-name` plus `asker-id`, `asked-at` required, `entity-id` required and echoed in every event | Rename; add ids and timestamps |
| `D` | `helpful-count` default 0 with silent local +1 | Exact per-answer counts, controlled vote, separated identity/experience/correctness claims | Host owns counts |
| `R` | `bz-helpful-vote` `{helpfulCount, voted}` (same legacy name as review-card) | `bz-qa-vote` with answer identity; ask/answer/report/notify/appeal events are new | Rename listener; the shared legacy name splits by entity |
| `V` | Latin "Q"/"A" letter badges | Icon plus eyebrow labelling per the spec | Remove badge CSS |

```html
<!-- Before -->
<bz-qa-item question="Is it waterproof?" asker="Rahim"
  answer="Yes, IPX5 splash resistant." answerer="TechBazaar"
  helpful-count="18"></bz-qa-item>

<!-- After -->
<bz-qa-item entity-id="q8" question="Is it waterproof?"
  asker-name="Rahim" asked-at="2026-12-10T09:00:00+06:00"></bz-qa-item>
<script>
  document.querySelector('bz-qa-item').answers = [
    { id: 'a8', body: 'Yes, IPX5 splash resistant.',
      answererId: 's9', answererName: 'TechBazaar', role: 'seller',
      helpfulCount: 18, notHelpfulCount: 1 } ];
</script>
```

### 4.21 bz-cart-line-item (cart-line-item.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `product-id` as the only identity | `entity-id` (line identity) plus `product-id`; variant/seller/parcel scope in payloads | Add line ids; product id alone cannot key a line |
| `R` | `name` default "Product"; `variant` label | `title` with no default (absent renders title-unavailable); `variant-label` (absent is a variant-missing exception) | Rename; supply real titles |
| `T` | `price` float taka default 0; `old-price` | `unit-poisha` integer (absent is price-unavailable, never zero); `reference-poisha` plus `reference-kind` | Convert to poisha; attest or drop the reference |
| `B` | `quantity` default 1, silent clamp; `max-quantity` bare cap | `quantity` with `quantity-min`, `quantity-max`, and binding reasons; no default, no clamp; cap without reason is a validator flag | Supply bounds with reasons |
| `D` | `currency` symbol | Deleted; taka grammar, spelled in accessible names | Delete the attribute |
| `P` | `bz-quantity-change` `{id, quantity}` | Name kept; identity-first payload with `value`/`previousValue`/`source`; inner stepper remove is intercepted and re-emitted as `bz-cart-remove` | Rewrite payload reads |
| `R` | `bz-remove-item` `{id, name}` | `bz-cart-remove`, cancelable, source distinguished; save-for-later and undo are new | Rename listener; host confirms removal |
| `V` | 34px stepper buttons, text glyphs, initial-letter image fallback | 44px targets, `minus`/`plus`/`trash` keys, `prod-no-photo` fallback, allowlisted `image` | Remove glyph CSS |

```html
<!-- Before -->
<bz-cart-line-item product-id="p1" name="Cotton Panjabi" variant="Size L"
  price="1290" old-price="1590" quantity="2"></bz-cart-line-item>
<script>addEventListener('bz-remove-item', (e) => remove(e.detail.id));</script>

<!-- After -->
<bz-cart-line-item entity-id="line-7" product-id="p1" title="Cotton Panjabi"
  variant-label="Size L" unit-poisha="129000" quantity="2"
  quantity-min="1" quantity-max="5" quantity-max-reason="stock">
</bz-cart-line-item>
<script>
  addEventListener('bz-cart-remove', (e) => remove(e.detail.entityId));
</script>
```

### 4.22 bz-cart-drawer (cart-drawer.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `subtotal` float taka (`subtotal="2580"`) | `subtotal-poisha="258000"` integer poisha | Rename and convert |
| `D` | `currency` attribute | Deleted; BDT fixed by the taka grammar | Delete the attribute |
| `D` | `free-shipping-threshold` plus built-in progress bar | Host-computed `bz-free-delivery-progress` in the `free-delivery` slot | Compose the progress component with host figures |
| `R` | `heading` attribute, default "Your Cart" | `headingLabel` label attribute or `strings` catalog; count in heading from host data | Rename; supply count |
| `R` | Default slot for line items | `items` slot (ungrouped) or `items-{parcelId}` slots with `parcels` for per-parcel grouping | Add `slot="items"` to children |
| `R` | `bz-drawer-open` / `bz-drawer-close` `{}` | `bz-cart-open` / `bz-cart-close` facts plus cancelable `bz-cart-close-request`; `open` is host-controlled, Escape and backdrop emit the request | Rename listeners; echo `open` to close |
| `R` | `bz-checkout-click` `{subtotal}` float; `bz-continue-shopping` `{}` | `bz-cart-checkout` with integer poisha payload; `bz-cart-continue` | Rename listeners; rewrite payload reads |
| `V` | Emoji close and empty-cart glyphs | `close` key; `empty-cart` scene from the manifest | Remove glyph CSS |

Methods `show()`/`close()`/`toggle()` survive as host conveniences
that set `open`; they are the one method surface in this component
that does not break.

```html
<!-- Before -->
<bz-cart-drawer subtotal="2580" free-shipping-threshold="3000">
  <bz-cart-line-item name="Cotton Panjabi" price="1290" quantity="2">
  </bz-cart-line-item>
</bz-cart-drawer>
<script>addEventListener('bz-checkout-click', (e) => go(e.detail.subtotal));</script>

<!-- After -->
<bz-cart-drawer subtotal-poisha="258000">
  <bz-free-delivery-progress slot="free-delivery"
    subtotal-poisha="258000" threshold-poisha="300000">
  </bz-free-delivery-progress>
  <bz-cart-line-item slot="items" entity-id="line-7" title="Cotton Panjabi"
    unit-poisha="129000" quantity="2" quantity-min="1"></bz-cart-line-item>
</bz-cart-drawer>
<script>
  addEventListener('bz-cart-checkout', (e) => go(e.detail.subtotalPoisha));
  addEventListener('bz-cart-close-request', () =>
    document.querySelector('bz-cart-drawer').open = false);
</script>
```

### 4.23 bz-coupon-box (coupon-box.js)

Replaced, not extended; the tag survives beside `bz-voucher-card`
and `bz-voucher-wallet`.

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `placeholder` default "Enter coupon code" and "Have a coupon?" label | Copy from the catalog; a placeholder is never the label | Supply label copy through the catalog |
| `T` | `status` idle/success/error plus free-text `message` | Structured `code-state` and `code-reason` templates; free-text host messages were the enumeration leak and are deleted | Map outcomes onto the closed reason enum |
| `D` | `value` attribute reflecting the typed/applied code | Class D: never reflected. Property-only `codeValue`; applied state names the entitlement, saving, funder, and terms | Stop reading/writing the code through attributes; never log it |
| `B` | Silent `toUpperCase()` and trim-only normalisation | Host-declared case and format policy (`code-case`, `code-format`) | Declare the policy that matches issued codes |
| `R` | `bz-coupon-apply` `{code}`, `bz-coupon-remove` `{}` | `bz-coupon-code-submit` (Class D, never-log) for typed codes; applied-voucher removal is `bz-voucher-remove` with identity (conflict C3) | Rename listeners; treat the code as a secret in logs and analytics |
| `V` | Dashed field border, accent-coloured ticket, 14.5px input | Dashed means entitlement on the card only; solid input shell; marigold banned outside stars; 16px input | Remove dashed/accent overrides |

```html
<!-- Before -->
<bz-coupon-box placeholder="Enter coupon code"></bz-coupon-box>
<script>
  addEventListener('bz-coupon-apply', (e) => {
    check(e.detail.code).then(() => {
      const box = document.querySelector('bz-coupon-box');
      box.setAttribute('status', 'success');
      box.setAttribute('message', 'EID10 applied');
    });
  });
</script>

<!-- After -->
<bz-coupon-box cart-context-id="cart-42" code-case="insensitive">
</bz-coupon-box>
<script>
  addEventListener('bz-coupon-code-submit', (e) => {
    check(e.detail.code).then((result) => {
      const box = document.querySelector('bz-coupon-box');
      box.codeState = result.ok ? 'applied' : 'error';
      if (!result.ok) box.codeReason = result.reason; // closed enum
    });
  });
</script>
```

### 4.24 bz-price-summary (price-summary.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `T` | `subtotal`, `delivery`, `discount` float taka, single parcel, silent defaults, component-computed total | Integer poisha throughout; per-parcel `parcels` array with declared delivery state; host total verified to the poisha, figures suppressed on mismatch; incomplete total is never labelled Total | Convert to poisha; restructure into parcels; supply the authoritative total |
| `T` | `delivery="0"` shows "Free" | A migrated zero must become `free` with a reason or `pending` — never Free by arithmetic | Declare delivery state per parcel |
| `T` | `cod` boolean shows "Cash on Delivery available" | `payment-kind` plus split amounts (`pay-now-poisha`, `due-on-delivery-poisha`); COD split leads with due-on-delivery | Supply the split; a boolean claim is unrepresentable |
| `D` | `currency` symbol | Deleted (conflict C4) | Delete the attribute |
| `B` | No events; discount row hidden at 0 | `bz-price-summary-toggle` and `bz-price-summary-acknowledge` (was/now change gate); pending discount is a stated state, not a hidden row | Wire acknowledgement where totals can change under the buyer |
| `V` | `variant` naming in the spec for cart/checkout/confirmation | Renamed to the `kind` grammar at apply time (conflict C9); `open` survives with the controlled contract | Use the ratified attribute name from the manifest |

```html
<!-- Before -->
<bz-price-summary subtotal="2580" delivery="60" discount="200" cod>
</bz-price-summary>

<!-- After -->
<bz-price-summary total-poisha="244000" payment-kind="cod"
  due-on-delivery-poisha="244000"></bz-price-summary>
<script>
  document.querySelector('bz-price-summary').parcels = [
    { id: 'parcel-1', subtotalPoisha: 258000,
      delivery: { state: 'exact', poisha: 6000 },
      discounts: [ { kind: 'coupon', poisha: 20000 } ] } ];
</script>
```


### 4.25 bz-delivery-options (delivery-options.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Demo default options (Standard 60, Express 150, Pickup Free) | Deleted; absent methods render unavailable. Supply real options or do not render | Feed options from the delivery service |
| `T` | `options` JSON `{value, label, eta, price}` float taka, free-text eta | Option records with integer poisha fee states (`exact`/`free` with reason/`pending`), structured absolute ETA dates, zone declaration, per-option COD; a migrated price of 0 must become `free` with a reason or `pending` | Restructure option data; free-text eta ("2-4 days", "Tomorrow") has no automatic conversion — hosts that cannot produce dates supply `eta.state: "pending"` |
| `D` | `currency` symbol | Deleted; taka only in v1 | Delete the attribute |
| `B` | `value` self-selected, unknown value falls back | `value` survives with the controlled contract, gains required companions `parcel-id` and zone declaration; disabled options are visible with reasons and emit `bz-delivery-disabled-attempt` | Host owns selection per parcel; declare the zone |
| `P` | `bz-delivery-change` `{value, price}` float | Name kept; enriched payload with parcel identity and integer poisha; legacy float payload never dual-emitted | Rewrite payload reads |

```html
<!-- Before: defaults invented the methods and prices -->
<bz-delivery-options value="standard"></bz-delivery-options>

<!-- After -->
<bz-delivery-options parcel-id="parcel-1" zone-state="known"
  zone-tier="inside-dhaka" zone-label="Dhaka" value="standard">
</bz-delivery-options>
<script>
  document.querySelector('bz-delivery-options').options = [
    { value: 'standard', label: 'Standard Delivery',
      fee: { state: 'exact', poisha: 6000 },
      eta: { state: 'exact', date: '2026-12-28' } },
    { value: 'pickup', label: 'Pickup Point',
      fee: { state: 'free', reason: 'Collect from the pickup point' },
      eta: { state: 'pending' } } ];
</script>
```

### 4.26 bz-address-form (address-form.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | Prefill attributes `name`, `phone`, `district`, `address` | Deleted (Class D reflection ban); prefill through the property-only `value` address model | Move prefill into JS; never render personal data into attributes |
| `D` | `districts` name-string JSON; ten demo district defaults | Embedded 64-district dataset with division/district/upazila hierarchy; host supplies upazila/union/area lists or a `localityProvider` | Delete the attribute; wire the provider for sub-district levels |
| `T` | Single-textarea address, landmark optional only | Structured model: recipient, phone, locality branch (city-area, pourashava, rural-union landmark-first, unknown), postal code, address-type chips | Restructure address data; saved name-string districts migrate through alias resolution with re-select for the unresolvable |
| `P` | `bz-address-submit` `{name, phone, district, address, landmark}` | Name kept; payload is the section 3 model (`district` name string becomes `districtId` plus snapshot); the only phone/address carrier in the library, never-log | Rewrite the handler; treat the payload as Class D |
| `B` | `validate()` shows errors, returns boolean | `validate()` survives (renders errors, does not move focus); `requestSubmit()`, `focusFirstError()`, `applyValue()`, `dirty`, and `validity` are new; phone validation is the corrected +880 normaliser with regression vectors | Keep calling `validate()`; adopt the new methods for host-driven submit |

```html
<!-- Before -->
<bz-address-form name="Arif Rahman" district="Dhaka"></bz-address-form>

<!-- After -->
<bz-address-form mode="create"></bz-address-form>
<script>
  const form = document.querySelector('bz-address-form');
  form.value = { recipientName: 'Arif Rahman', districtId: 'dhaka' };
  addEventListener('bz-address-submit', (e) => saveAddress(e.detail));
</script>
```

### 4.27 bz-payment-picker (payment-picker.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `value` default `cod` (preselection steering) | No default; absent is unselected | Let the buyer choose, or preselect from host policy explicitly |
| `D` | `DEFAULT_OPTIONS` cod/bkash/nagad/card invented methods | Deleted; absent methods render the empty state | Supply the methods the merchant actually accepts |
| `R` | `options` JSON `{value, label, description, badge}` | `methods` schema with kind, fee/total poisha, and reason sentences; `options` name retired | Rename and restructure |
| `D` | `badge` pill (unreasoned recommendation) | Deleted; a recommendation is a reason sentence or it does not render | Replace badges with reasons |
| `V` | Letter glyphs for providers; unknown value falls back to first option or wallet icon | `pay-*` generic marks only (no brand letters or colours); unknown kind renders generic glyph plus unavailable; unknown `value` is unselected plus invalid path | Remove brand-glyph CSS |
| `B` | Button `role="radio"` cards | Native radio plus label cards in fieldset/legend, form-associated; PIN entry on the merchant page is structurally banned; pending-unknown offers check-status only, never pay-again | Host handles handoff; never collect a PIN |
| `P` | `bz-payment-change` `{value}` | Name kept; payload gains identity, kind, and fee/total poisha; cancel/retry/status-check events are new | Rewrite payload reads |

```html
<!-- Before: defaults invented methods and preselected COD -->
<bz-payment-picker value="cod"></bz-payment-picker>

<!-- After -->
<bz-payment-picker name="payment"></bz-payment-picker>
<script>
  document.querySelector('bz-payment-picker').methods = [
    { value: 'cod', kind: 'cod', label: 'Cash on delivery',
      feePoisha: 0, totalPoisha: 244000 },
    { value: 'mobile-banking', kind: 'mobile-banking',
      label: 'Mobile banking', feePoisha: 0, totalPoisha: 244000 } ];
</script>
```

### 4.28 bz-otp-input (otp-input.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `B` | `length` defaults to 6 | Required, 4 to 8; absent renders unavailable | Always declare the issued code length |
| `D` | `value` attribute reflected on typing; `value` property getter/setter | Removed; the code is never reflected and is delivered once in the complete/submit detail | Stop reading the code from the element |
| `P` | `bz-otp-change` `{code, complete}` per keystroke | `{filledLength, length, complete}` — length only, digits never | Rewrite handler; per-keystroke code logging becomes impossible |
| `P` | `bz-otp-complete` `{code}` | Shape unchanged; once per completion transition; never-log. This is the one payload that does not break | Keep the handler; add never-log discipline |
| `B` | Every box a tab stop; `maxlength="1"` per box; no label/hint/error/disabled | One roving tab stop entering at the first empty box; distribution handler owns length (autofill-safe); full field shell; `bz-verification-panel` composes resend/destination/trust-device | Supply label and error copy; adopt the panel for the full journey |
| `B` | `clear()` empties and focuses the first box | Kept; focus moves only when the group had focus | None required |

```html
<!-- Before -->
<bz-otp-input length="6"></bz-otp-input>
<script>
  addEventListener('bz-otp-change', (e) => log(e.detail.code)); // deleted pattern
</script>

<!-- After -->
<bz-otp-input length="6" label="Verification code"></bz-otp-input>
<script>
  addEventListener('bz-otp-complete', (e) => verify(e.detail.code));
</script>
```

### 4.29 bz-toast-stack (toast-stack.js)

No attributes before or after; the break is entirely in `push()`.

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `push({type})`, unknown type coerced to info | `push({kind})`; unknown kind returns `null` and renders nothing | Rename the field; handle the null return |
| `D` | `show()` alias of `push()` | Deleted | Call `push()` |
| `T` | `actionLabel` string | `action: {label, actionKind, href?}` | Restructure the action |
| `B` | `duration` default 4000, any value honoured; `duration: 0` persistent for any kind, unlimited | Duration computed from content with floors and cap; out-of-bounds rejects; persistent only for warning/error-echo/rollback, one visible; undo is fixed at 10s | Stop passing durations; audit push sites — actionable errors move to alert/inline, durable events to the notification inbox, toast keeps echo and undo only |
| `B` | Unbounded stack, no queue, no dedupe; hover/focus restarts the full duration; toasts above modal with clocks running | Visible 3/2/1 with queue 5 and dedupe by key; pause and resume the remainder; inert behind modal with clocks and announcements held | None in markup; expect back-pressure instead of a tower of toasts |
| `P` | `bz-toast-action` / `bz-toast-dismiss` `{id}` only | Names kept; full identity, reason, and count; dismiss cancelable for close/swipe; `bz-toast-update` is new | Rewrite payload reads |
| `V` | Text glyphs for icons and close; physical right/bottom; z-index near the 32-bit ceiling; 28px close | Keyed custom SVG (`check-disc-fill`, `info-circle`, `warning-triangle-fill`, `error-cross`, `close`, `undo`); logical inline-end/block-end; toast z band below scrim; 44px targets | Remove positioning and z-index overrides |

```html
<!-- Before -->
<bz-toast-stack id="toasts"></bz-toast-stack>
<script>
  document.querySelector('#toasts').push(
    { type: 'success', title: 'Added to cart', message: 'Wireless earbuds' });
</script>

<!-- After -->
<bz-toast-stack id="toasts"></bz-toast-stack>
<script>
  document.querySelector('#toasts').push(
    { kind: 'success', title: 'Added to cart', message: 'Wireless earbuds',
      action: { label: 'Undo', actionKind: 'undo' } });
</script>
```

### 4.30 bz-skeleton-card (skeleton-card.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `R` | `variant="product"` default; `variant="line"`/`"text"` | `kind` required, no default (`variant` is banned library-wide as an attribute name); line/text kinds require `lines` | Rename; always declare the shape being reserved |
| `B` | `lines` clamped 1–8 with variant-dependent default | Integer 1–8; invalid renders nothing, never a corrected value | Pass exact line counts from the layout being reserved |
| `B` | Per-card `role="status"` and "Loading" label; background-position shimmer per block | Card is `aria-hidden`; one busy container plus status region on `bz-loading-region`; one transform overlay, phase-locked, offscreen-paused; loading escalates on a fixed clock | Wrap skeletons in the loading region; remove per-card status text |
| `V` | 4:3 media, `--bz-surface-muted` blocks, `--bz-border` sheen | 1:1 flush media, box-for-box with the real card (body 204px); `--bz-surface-inset` blocks, `--bz-surface-muted` band | Remove skeleton sizing CSS; geometry now matches the loaded card |

```html
<!-- Before -->
<bz-skeleton-card variant="product"></bz-skeleton-card>
<bz-skeleton-card variant="text" lines="4"></bz-skeleton-card>

<!-- After -->
<bz-loading-region label="Loading products">
  <bz-skeleton-card kind="product"></bz-skeleton-card>
  <bz-skeleton-card kind="text" lines="4"></bz-skeleton-card>
</bz-loading-region>
```

### 4.31 bz-empty-state (empty-state.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `icon` emoji glyph, default a cart emoji | Deleted; `kind` selects a custom empty-scene key (`empty-cart`, `empty-search`, and kin); unknown kind renders `empty-generic`; error is never rendered as confirmed emptiness | Choose the kind that matches the cause |
| `D` | `dashed` boolean border | Deleted; dashed means "missing thing" inside the scene only | Delete the attribute |
| `R` | `message` supporting text | `cause` (one sentence, four-slot naming with heading/reason/action) | Rename |
| `T` | `cta-label` alone renders a button that only emits | `primary-label` plus `primary-href` or `primary-action`; a label alone no longer renders a dead button | Supply a destination or an action id |
| `D` | Default heading "Nothing here yet" | Deleted; heading comes from the kind/reason template or the host | Supply heading or accept the template |
| `R` | Default slot above the CTA | Named `detail` slot | Add `slot="detail"` |
| `R` | `bz-empty-cta` `{}` | `bz-empty-action` with identity detail | Rename listener |
| `B` | Fixed `h3` | `heading-level` 2/3/4 for outline honesty | Set the level that fits the page outline |

```html
<!-- Before: icon value was an emoji string -->
<bz-empty-state heading="Your cart is empty"
  message="Add something you love and it will show up here."
  cta-label="Start shopping" dashed></bz-empty-state>

<!-- After -->
<bz-empty-state kind="cart" heading="Your cart is empty"
  cause="Items you add will show up here."
  primary-label="Start shopping" primary-href="/"></bz-empty-state>
```

### 4.32 bz-order-timeline (order-timeline.js)

| Class | Legacy | Redesign | Consumer action |
|---|---|---|---|
| `D` | `step` attribute, 0-based index or `placed`/`packed`/`shipped`/`delivered`, default `placed` | Deleted; closed `status` plus `status-at`, one parcel one journey, aggregate status derived never host-supplied | Supply parcel status from order records |
| `D` | `steps` JSON of free-text `{label, detail}`; `DEFAULT_STEPS` | Deleted; `events` array with kinds, absolute Asia/Dhaka timestamps, and sources; exception-first rendering, no countdown or percent | Restructure tracking data; map legacy `shipped` to `handed-to-courier` only where a courier acceptance scan substantiates it, otherwise `packed` plus `label-created` |
| `B` | No identity, no events; fixed English aria-label | `entity-id` and `journey` required; `bz-parcel-action` and tracking-copy events are new | Add parcel identity; wire copy/action handlers if used |
| `V` | Checkmark text-glyph marker, pulsing current dot, horizontal desktop mode | Keyed markers, no pulse, single vertical journey | Remove timeline CSS overrides |

```html
<!-- Before -->
<bz-order-timeline step="shipped"></bz-order-timeline>

<!-- After -->
<bz-order-timeline entity-id="parcel-1" journey="delivery"
  status="handed-to-courier" status-at="2026-12-24T15:40:00+06:00">
</bz-order-timeline>
<script>
  document.querySelector('bz-order-timeline').events = [
    { kind: 'placed', at: '2026-12-23T10:24:00+06:00', source: 'order' },
    { kind: 'packed', at: '2026-12-24T09:10:00+06:00', source: 'warehouse' },
    { kind: 'handed-to-courier', at: '2026-12-24T15:40:00+06:00',
      source: 'courier-scan' } ];
</script>
```

### 4.33 What does not break, stated once

So consumers do not re-audit surfaces that survive: all 32 tag names
and file names; the copy-one-file, zero-dependency, no-build
distribution; `bubbles: true, composed: true` on every event;
header `logo`/`search` slot names; drawer `show()`/`close()`/
`toggle()`; address `validate()`; otp `clear()` and the
`bz-otp-complete` payload shape; breadcrumb `items` input shape;
quantity-stepper attribute names; and the showcase base URL
(section 8). Everything else in section 4 breaks exactly as tabled.


## 5. Event renames, consolidated

Of the 41 distinct legacy event names, **24 are renamed or deleted**
and **17 keep their name with a breaking payload or contract
change**. No name is dual-emitted (law 1). The 24 below reconcile
`system-event-manifest.md` section 5.3 with the component specs;
where they disagreed, conflicts C1–C3 record the side taken, and the
arithmetic closes exactly: 24 renamed plus 17 kept equals the 41
measured in section 1. Names the event manifest lists as legacy but
that never shipped (`bz-rating`, `bz-sort-select` as an event,
`bz-load-more`, `bz-restock-alert`) are spec-era synonyms, deleted
from the vocabulary; they are not consumer migration rows and are
not counted in the 24.

### 5.1 The 24 renamed or deleted legacy events

| Legacy event | Emitter | Redesign | Notes |
|---|---|---|---|
| `bz-logo-click` | market-header | `bz-header-select` `{id: "home", href}` | Four click events collapse into one routed intent |
| `bz-wishlist-click` | market-header | `bz-header-select` `{id: "wishlist", href}` | Panel form emits `bz-header-panel-change` |
| `bz-cart-click` | market-header | `bz-header-select` `{id: "cart", href}` | Cancelable; host router may veto |
| `bz-account-click` | market-header | `bz-header-select` `{id: "account", href}` | Account state is host data now |
| `bz-chat-click` | seller-card | `bz-seller-chat` `{entityId, ...}` | Intent, not input device |
| `bz-shop-click` | seller-card | `bz-seller-visit` `{entityId, ...}` | |
| `bz-follow-toggle` | seller-card | `bz-seller-follow` with boolean `value`/`previousValue` | Host echoes `following` |
| `bz-product-click` | product-card | `bz-product-open` identity-first | Modified clicks on anchors are not intercepted |
| `bz-add-to-cart` | product-card | `bz-cart-add` integer poisha plus currency | Side-effecting: dual emission would double-add |
| `bz-remove-item` | cart-line-item | `bz-cart-remove` cancelable | Inner stepper remove is intercepted and re-emitted under this name only |
| `bz-drawer-open` | cart-drawer | `bz-cart-open` fact | Host echo of `open` produces the fact |
| `bz-drawer-close` | cart-drawer | `bz-cart-close` fact, preceded by cancelable `bz-cart-close-request` on gesture | Request/fact split is the controlled-state model |
| `bz-checkout-click` | cart-drawer | `bz-cart-checkout` integer poisha payload | Float subtotal deleted |
| `bz-continue-shopping` | cart-drawer | `bz-cart-continue` | |
| `bz-empty-cta` | empty-state | `bz-empty-action` with `actionId` identity | `cta` is not a verb |
| `bz-promo-cta` | promo-banner | `bz-promo-activate` with campaign identity | |
| `bz-search` | search-bar | `bz-search-submit` | Bare legacy name; query preserved, Class D |
| `bz-suggestion-select` | search-bar | `bz-search-suggestion-select` with item/group identity | Cancelable |
| `bz-search-input` | search-bar | `bz-search-change` `{value, previousValue}` | Conflict C2 |
| `bz-helpful-vote` | review-card and qa-item (one name, two emitters) | `bz-review-helpful-vote` and `bz-qa-vote` respectively | The shared name splits by entity; both payloads gain identity and previous value |
| `bz-image-change` | image-gallery | `bz-media-change` `{value, previousValue, index, scope, origin}` | Media includes video/spin; identity is the item id |
| `bz-countdown-end` | flash-sale-countdown | `bz-countdown-complete` with campaign identity | Conflict C1 |
| `bz-coupon-apply` | coupon-box | `bz-coupon-code-submit` (typed code, Class D, never-log) | Conflict C3; wallet application is `bz-voucher-apply`, a different intent |
| `bz-coupon-remove` | coupon-box | `bz-voucher-remove` with voucher identity and previous saving | Conflict C3 |

### 5.2 The 17 kept names whose payloads or contracts break

Keeping the name is not keeping the contract. Every handler below
needs a payload audit even though a rename search finds nothing.

| Kept event | What breaks |
|---|---|
| `bz-address-submit` | Payload becomes the structured address model; `district` string becomes `districtId` plus snapshot; never-log |
| `bz-category-select` | `{label, index}` becomes `{id, previousValue}`; filter mode only, navigation mode emits nothing |
| `bz-delivery-change` | `{value, price}` float becomes parcel identity plus integer poisha fee state |
| `bz-filter-change` | Flat fields become `{value, previousValue, origin, currency}` with poisha inside value |
| `bz-nav-select` | `{label, index}` becomes cancelable `{id, href, previousId}`; re-tap emits nothing |
| `bz-otp-change` | `{code, complete}` becomes length-only `{filledLength, length, complete}` |
| `bz-otp-complete` | Shape unchanged `{code}`; once per transition; never-log discipline is new |
| `bz-page-change` | `{page}` gains `previousPage`, `totalPages`, `href`; cancelable; component no longer writes `page` |
| `bz-payment-change` | `{value}` gains identity, kind, fee/total poisha |
| `bz-promo-dismiss` | Empty detail gains campaign identity; cancelable; host owns persistence |
| `bz-quantity-change` | `{id, quantity}` / `{value}` unify into identity-first `{value, previousValue, source}` across stepper and line item |
| `bz-rating-change` | `{value}` gains `entityId`, `previousValue`; commit requires host echo |
| `bz-sort-change` | `{value}` gains `previousValue`, `origin` |
| `bz-toast-action` | `{id}` gains full identity and `actionKind` |
| `bz-toast-dismiss` | `{id}` gains reason and count; cancelable for close/swipe |
| `bz-variant-change` | `{value}` becomes selection/previousSelection/cleared/snapshot; host echoes to commit |
| `bz-wishlist-toggle` | Self-toggle becomes cancelable intent with optimistic patch and host confirm/rollback; payload gains identity and previous value |

Listener migration rule for hosts: rename by the table in 5.1, then
audit every kept-name handler in 5.2 for field reads. A handler that
reads a deleted field (`detail.price`, `detail.index`,
`detail.query` on change, `detail.code` on otp-change) fails
silently with `undefined`; section 11 lists the validator and
runtime checks that catch each one.

## 6. Token migration (seat 85 table, consumer side)

The legacy library read 16 `--bz-*` tokens with built-in fallbacks.
All 16 names survive in the seat 85 inventory, which is precisely
why token migration is dangerous: a host theme keeps "working" while
every value and several roles change underneath it. Light values
below are seat 1 canonical via seat 85; dark values are seat 2
canonical. Hosts that set none of these tokens get the new palette
for free. Hosts that set any of them must re-audit contrast pairs,
because the declared pairs (seat 1 section 5, seat 2 section 7) are
the only legal combinations.

| Class | Legacy token (legacy default) | Redesign role and light value | Consumer action |
|---|---|---|---|
| `V` | `--bz-primary` `#0f766e` | River teal solid fill `#09555B`; text duty moves to `--bz-primary-text` | Re-audit every place primary was used as text |
| `V` | `--bz-primary-hover` `#115e59` | Hover/active fill `#074A50` | Update value; there is no separate active token |
| `V` | `--bz-on-primary` `#fff` | `#FFFFFF` light, `#04262B` dark (dark ink on the lighter dark primary) | A host forcing white breaks dark contrast; delete the override |
| `V` | `--bz-accent` `#f59e0b` | Marigold `#F0A202`, narrowed to star/histogram fill only | Every non-star accent use (badges, ticket, bolt, selected states) is deleted; re-theme those surfaces to their semantic tokens |
| `V` | `--bz-bg` `#fff` | Warm rice-paper page background `#F6F0E2` | Page CSS assuming a white page ground must be re-checked |
| `V` | `--bz-surface` `#fff` | Card/panel fill `#FFFDF7`, one of six surface tiers (inset, muted, surface, raised, overlay, bg) | Choose the tier per surface; do not flatten tiers back to one white |
| `V` | `--bz-surface-muted` `#f1f5f9` | Quiet bands, neutral chips, disabled fill `#F0E7D3` | Update value |
| `V` | `--bz-text` `#0f172a` | Primary text and money `#1D2A23` | Update value; prices are text-coloured by law |
| `V` | `--bz-text-muted` `#64748b` | Secondary text, meta, was-price `#4C5A50` | Update value |
| `V` | `--bz-border` `#e2e8f0` | Decorative hairlines only `#D9CFB8`; control boundaries move to `--bz-border-strong` | Any border that identifies a control must move to border-strong (3:1) |
| `V` | `--bz-success` `#16a34a` | Paddy green solid fill `#3F822C`; text duty moves to `--bz-success-text`, banner surface to `--bz-success-tint` | Split fill/text/tint uses |
| `V` | `--bz-warning` `#d97706` | Burnt amber fill `#B87D0E` with dark ink `--bz-on-warning`; text/tint split as success | White text on warning is now a contrast failure; delete it |
| `V` | `--bz-danger` `#dc2626` | Clear red fill `#B3261E`; text/tint split; `--bz-on-danger` is non-text/large only, destructive buttons are tint plus text | Split uses; re-audit destructive buttons |
| `V` | `--bz-radius` `12px` | Legacy alias equal to `--bz-radius-md`, host-facing only; components read the scale (`xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 20, `sheet` 24, `pill`, `round`) | Setting `--bz-radius` no longer re-radii the library; theme the scale steps deliberately |
| `V` | `--bz-shadow` one elevation | Legacy alias equal to `--bz-shadow-2`, host-facing only; components read levels 0–4 plus sticky shadows | Setting `--bz-shadow` no longer re-elevates the library |
| `V` | `--bz-font` system stack | Kept as one of three host type tokens (`--bz-font`, `--bz-font-mono`, `--bz-type-scale`); Bangla faces are appended structurally outside the host variable | A host font stack can no longer accidentally drop Bangla coverage; verify the stack still leads with the intended Latin face |

New semantic families with no legacy counterpart (sale, saved,
info pair, focus ring pair, scrim, spacing scale, control heights,
motion durations/easings, shell geometry, z bands) are additions,
not migration rows; hosts theme them only if they override the
canonical values, under the same declared-pair law.

### 6.1 Spec-era token names appliers rename (not consumer rows)

These names appeared in Phase 2 specs, never shipped, and are
retired by seat 85. They are listed so appliers and the validator
agree; consumers never saw them.

| Retired spec name | Canonical |
|---|---|
| `--bz-star-edge` | `--bz-star-stroke` |
| `--bz-focus-ring-inner` / `--bz-focus-ring-outer`, `--bz-focus` | `--bz-focus-inner` / `--bz-focus-ring` |
| `--bz-radius-control` / `-control-lg` / `-small` | `--bz-radius-md` / `-lg` / `-sm` |
| `--bz-shadow-raised` / `-overlay` / `-none` / `-inset-selected` | `--bz-shadow-2` / `-4` / `-0` / selected inset-ring recipe |
| `--bz-control-height` / `-height-compact` | `--bz-control-h` / `--bz-control-h-min` |
| `--bz-motion-fast` / `-motion-ease` / `-motion-duration-fast` / `-delay-0` | `--bz-duration-1` / `--bz-ease-standard` / `--bz-duration-1` / `--bz-duration-0` |
| `--bz-sponsored-bg`/`-text` | No tokens: surface-muted fill, text-muted label, border-strong edge, visible word |
| `--bz-new-bg`/`-text`; `--bz-neutral-soft`/`-text`; `--bz-voucher-soft`/`-text` | primary-soft/text; surface-muted/text; warning-tint/text only beside ticket icon and expiry word |
| `--bz-danger-soft` / `-success-soft` / `-warning-soft` | `-tint` suffix for semantic families (`-soft` is primary/sale/saved only) |
| `--bz-disabled-fill`/`-text`, `--bz-text-disabled`, `--bz-placeholder`, `--bz-link`, `--bz-skeleton`, `--bz-skeleton-sheen`, `--bz-badge-ring`, `--bz-chip-border`, `--bz-primary-soft-text`, `--bz-sale-soft-text`, `--bz-primary-active`, `--bz-sale-hover`, `--bz-danger-hover`, `--bz-marigold`, `--bz-info`, `--bz-on-info`, `--bz-cat-*`, `--bz-toolbar-h`, `--bz-sticky-top`/`-bottom`, `--bz-compare-sticky-top`, `--bz-dir`, `--bz-dir-sign`, `--bz-border-width-*`, `--bz-lh-*`, `--bz-space-*-gap` as semantics | Mappings and private-alias demotions exactly as seat 85 sections 2.3, 3.1, 3.2, 3.3 rule; validator rejects each name in component source |

## 7. Icon migration

The legacy library had no icon API: hosts passed emoji strings
(three fields, section 1), and components rendered text glyphs
(stars, hearts, chevrons, crosses, letter badges, Q/A badges,
checkmark discs, provider letters) from font glyphs. All of it is
deleted. The redesign accepts closed-registry keys only — custom
drawn, 24 viewBox, currentColor, meaning paired with text — and an
unknown key renders the `generic` fallback while failing fixture
validation. There is no emoji-to-key automatic mapping a codemod can
trust, because the same legacy emoji meant different categories on
different pages; section 12 classifies this as human mapping with a
mechanical checklist.

| Class | Legacy icon surface | Redesign keys | Consumer action |
|---|---|---|---|
| `T` | category-rail `items[].icon` emoji; mobile-bottom-nav `items[].icon` emoji | 21 `cat-*` keys for categories (All uses core `categories`; there is no `cat-all`); core keys (`home`, `categories`, `cart`, `user`, `bell`, `heart`, `search`, and kin) for navigation | Map each destination/category to its key by meaning; selected state is ring plus weight plus `check`, never a filled category icon |
| `D` | empty-state `icon` emoji with cart-emoji default | `kind` selects one of 11 `empty-*` scene keys; error uses the error overlay plus danger frame, not a scene | Choose kind by cause |
| `V` | Text glyphs inside components: star, heart, chevron, cross, plus/minus, trash, check, bolt, arrow, ticket, provider letters, Q/A letters | `star`/`star-fill`, `heart`/`heart-fill`, `chevron-*`, `close`, `plus`, `minus`, `trash`, `check`/`check-disc`, `flash`, `arrow-right`, `ticket`, `pay-*` generic marks; Q/A letters have no successor (icon plus eyebrow) | Delete glyph font CSS; brand letters do not migrate |
| `D` | Refused alias keys: `x`, `coupon`, `info`, `bolt` | `close`, `ticket`, `info-circle`, `flash` respectively; the `x` body is copied nowhere | Rename any spec-era or host-invented key use |
| `D` | Refused keys: `categories-grid`, `share-forward`, `error-disc`, `more-horizontal`, `package`, `pay-cash`, `pay-bank`, `empty-notifications`, `empty-coupon`, `empty-connection`, `empty-category`, `cat-jewelry`, `social-*` | `categories` (grid-view is a distinct action key), tray `share`, `error-cross` outline only, `more-vertical`, `box`/`package-check`, `pay-cod`, `pay-bank-transfer`, `empty-inbox`, `empty-generic` with coupon copy, `empty-offline`, `empty-filter`/`empty-generic`, `cat-jewellery`, text links with network name plus `external` | Use the named fallback; social brand marks are never added |
| `B` | Direction assumed left-to-right; cart never flipped (Phase 1) | Flip registry is binding: `cart`/`cart-fill`, `chat`, `chevron-left/right`, `arrow-left/right`, `external`, `flag`, `truck`, `return-arrow`, `tag`, `sort`, `sliders`, `list` flip in RTL; media transport never flips | Remove host RTL icon transforms; the components own flipping |

Fill variants are a closed 12-key allowlist (`home-fill`,
`categories-fill`, `cart-fill`, `heart-fill`, `bookmark-fill`,
`bell-fill`, `pin-fill`, `user-fill`, `star-fill`,
`check-disc-fill`, `warning-triangle-fill`, `play-fill`); fill means
selected/active/saved and always carries a second cue. A host
inventing a `-fill` key gets the generic fallback and a validator
finding.

## 8. Registry, manifest, and showcase URL migration

### 8.1 showcase/registry.js to the API manifest

| Class | Legacy shape | Redesign | Consumer action |
|---|---|---|---|
| `T` | `COMPONENTS`: 32 entries of tag/file/name/category, attribute and event name/description pairs, free-form snippets (several carrying emoji icon values) | Authored manifest entries (`manifest/` JSON, schema version 1) with closed types, defaults with kinds, properties, slots, event detail schemas with sensitivity, tokens, icons, states, presets, examples, and `legacyNames` recording every renamed attribute/event/category from this table | Internal to the repo; external consumers who imported `registry.js` migrate to the generated projections and must not parse snippets as API |
| `T` | `CATEGORIES`: 5 strings (Navigation & Layout, Discovery, Product, Cart & Checkout, Feedback & State) | Nine manifest groups (`navigation`, `discovery`, `product`, `cart`, `checkout`, `forms`, `orders`, `feedback`, `trust`) with shell (7) and home (6) rollups derived by fixed mapping | Update any host-side grouping, filter, or analytics keyed by the five strings |
| `D` | `showcase.js` rendering sections, chips, counts, and tables from the registry; `tools/validate.mjs` string-matching tag/file/count | Generated projections (`showcase/manifest-index.js`, `showcase/manifest/<slug>.js` detail chunks minus `legacyNames`, `showcase/search-index.js`), regenerate-and-diff in CI; validator extracts facts from component source and compares against entries | Appliers never hand-edit a generated projection; fix the entry |
| `B` | Hand-maintained registry as the single source | Sequenced cutover (API manifest section 18): draft generation, authoring to full schema with the breaking release, projections plus consumer cutover in one commit with a generated deprecated compatibility module, deletion of that module in the next release. Exactly one source is authoritative at every step | Consumers of the compatibility module have one release to move to projections |

Category mapping per tag (old category does not map cleanly, so the
mapping is per tag and recorded in `legacyNames.category`):
Navigation & Layout (5) to `navigation`; Discovery (6) to
`discovery`; Product (9) to `product`; Cart & Checkout splits into
`cart` (cart-line-item, cart-drawer, coupon-box, price-summary),
`checkout` (delivery-options, payment-picker), and `forms`
(address-form, otp-input); Feedback & State splits into `feedback`
(toast-stack, skeleton-card, empty-state) and `orders`
(order-timeline). The generated migration record
(`docs/migration-api.md`, from `legacyNames`) is the permanent
machine-checked counterpart of this table; this document is the
human-readable design record, and check MIG-09 keeps them in sync.

### 8.2 Showcase URLs and legacy hash aliases

The showcase base URL does not change:
`https://turjaun985123.github.io/bazaar-ui/` remains the published
address, and the repository and Pages deployment are untouched by
the migration. Inside it, the one-long-page fragment anchors become
hash routes, with history-replacing aliases so published links keep
working and Back returns to wherever the visitor came from, not to
the alias.

| Legacy hash | Canonical route | Notes |
|---|---|---|
| `#top` | `#/` | Home |
| `#components` | `#/components` | Components index |
| `#bz-<slug>` for any registered component | `#/components/bz-<slug>` | Tag form is canonical (conflict C5); the slug-only form `#/components/<slug>` history-replaces to the tag form |
| `#icons` | `#/foundations/icons` | Foundations icons |
| `#colour` | `#/foundations/colour` | Per foundations-colour spec |
| `#typography` | `#/foundations/type-spacing` | Per foundations type/spacing spec |

Rules: an unregistered `#bz-<slug>` is an unknown route with the
slug offered as a search suggestion, never a silent redirect to a
guessed component. Demo-internal anchors inside old component demos
(footer demo links pointing at component anchors) are demo data, not
shell routes; demo data is rewritten to canonical routes or inert
example destinations. Alias resolution preserves a query string only
if it parses as valid global parameters. Section deep links use the
detail form `#/components/<tag>/<section>`. Cold load on any
canonical route renders that route directly with no home flash, and
every in-shell link is a real anchor with the canonical hash as its
`href`. The pre-redesign shell's persisted keys are not read; no
legacy storage migrates (global toggles resolve URL, then persisted
new keys, then OS, then default).


## 9. Version decision input

No release or tag is ordered. This section is the evidence and a
recommendation; the user decides, and appliers do not bump
`package.json`, tag, or publish on the strength of this spec.

### 9.1 Breaking-change inventory count

By the counting rule in section 1.1:

| Inventory part | Count |
|---|---:|
| Per-component rows (section 4, 32 components) | 186 |
| Token rows (section 6, all 16 legacy tokens) | 16 |
| Icon-surface rows (section 7) | 6 |
| Registry/manifest rows (section 8.1) | 4 |
| **Total counted breaking rows** | **212** |

Cross-checks against the measured legacy surface: 24 of 41 event
names renamed/deleted and 17 kept-name payload breaks (section 5);
126 observed attribute instances across 32 components, every
component carrying at least one breaking row; 5 of 7 slots renamed
or deleted; 2 of 9 public methods deleted or re-signed (`show`
alias deleted, `push` options retyped) and the rest kept with
contract deltas; 5 registry categories replaced by 9 groups; 35
showcase hash forms aliased rather than broken. By class, the
section 4 rows are dominated by behaviour and type changes, not
renames — which is the quantitative form of the warning in
section 1: this migration is mostly supplying real data and owning
state, not find-and-replace.

### 9.2 Semver recommendation

**Recommendation: `0.2.0`, with breaking-change release notes;
reserve `1.0.0` for a later, explicit stability commitment.**

Rationale. The current version is `0.1.0` and the package is
private, copy-a-file distributed. Under semver's pre-1.0 rules a
minor bump may contain breaking changes, and `0.2.0` says exactly
that: the API broke, deliberately and completely, and no stability
promise is yet being made. `1.0.0` would claim a stable public API
at the moment when (a) the catalogue scope is still open (32 shipped
against 40 proposed entries; which new components ship in the same
release is an audit decision), (b) nine conflicts in section 14 await
audit 97 ratification, several of which change names consumers would
code against, and (c) real-device and design verdicts belong to the
user on the live showcase and have not been given for the redesign.
Calling that `1.0.0` spends the strongest signal the version number
has on the least settled moment. The counter-argument — 212 breaking
rows is a major-version-sized change and `0.2.0` understates it — is
answered by the release notes and changelog format below, which lead
with the breaking inventory, and by the fact that consumers pin by
copying files: nobody's lockfile resolves `^0.1.0` into this release
unattended. If the user instead wants the redesign to be the public
1.0 commitment, the gate is: audit 97 conflicts ratified, shipped
scope named, showcase live and exercised, and the changelog below
published with the tag. That is a user decision, recorded as such.

Independent version axes, not to be conflated with the package
version: manifest `schemaVersion` (starts at 1), event
`verbListVersion`, and per-component `since`. Adding a manifest
field, type, verb, group, or closed-set value bumps the schema
version with the API-manifest spec amended in the same commit;
removing or renaming one is a breaking schema bump with a
migration-table entry (API manifest section 19).

### 9.3 Changelog format

One `CHANGELOG.md` at the repo root, newest first, generated
sections plus hand-written judgement, in this order per release:

```markdown
# Changelog

## [0.2.0] - YYYY-MM-DD

Breaking release. 212 counted breaking rows; migration table:
docs/redesign/design/system-migration-table.md. No alias shims,
no dual event emission. Consumers who cannot migrate keep the
previous component files.

### Breaking
- Events: 24 renamed/deleted, 17 kept-name payload breaks (table).
- Money: float taka attributes deleted; integer poisha only.
- Defaults: fabricated data defaults deleted in 26 components;
  absent data renders empty/unavailable.
- State: selection, open, vote, follow, wishlist are host-owned.
- Tokens: all 16 legacy tokens change value or role; accent
  narrowed to star/histogram fill; radius/shadow legacy names
  are host-facing aliases only.
- Registry: showcase/registry.js replaced by the API manifest
  and generated projections; 5 categories become 9 groups.

### Added
- New components, events, tokens, icon keys (generated list).

### Changed
- Non-breaking behaviour and visual changes, per component.

### Fixed
- Defects closed, with the honesty or accessibility rule each
  one violated.

### Migration
- Ordered consumer steps (link), codemod notes, validator
  commands, and the silent-break checklist.
```

Rules: counts in the changelog are generated from the manifest and
this table's inventory, never typed from memory; the Breaking
section is written for a consumer deciding whether to upgrade, not
as a commit log; every renamed attribute/event/category in
`legacyNames` appears in the generated migration record
(`docs/migration-api.md`) and the changelog links it rather than
re-listing 212 rows; dates are Asia/Dhaka calendar dates; an
unreleased section accumulates entries during Phase 3 so the release
notes are never reconstructed after the fact.

## 10. Consumer migration steps, in order

The order matters: data first, because markup edits that reference
data the host does not yet have produce honest empty states that
look like regressions; listeners before visual polish, because
silent event breaks are the failures users report last.

1. **Pin and branch.** Copy the current component files into the
   consumer repo (or record the exact commit) so rollback is a file
   restore. Migrate on a branch; do not mix old and new files for
   the same tag on one page.
2. **Fix the data layer.** Convert money to integer poisha at the
   source (decimal-string arithmetic); add stable ids to products,
   lines, categories, options, answers, parcels, campaigns; replace
   display strings (response rate, followers, dates, eta) with
   counts, datetimes, and structured records; decide reference-price
   kinds from price history or drop references; re-tier verification
   booleans from records. This step is the migration; the rest is
   transcription.
3. **Supply what defaults invented.** For every component in
   section 4 marked `D`, find pages relying on demo items, default
   headings, preselected options, default quantities, or the
   five-hour countdown, and wire real data or remove the element.
   Search consumer markup for the component tags with missing
   required attributes — the validator list in section 11 is the
   checklist.
4. **Rename attributes and restructure JSON.** Apply the `R` and `T`
   rows per component; move structured data to properties where the
   spec prefers them; delete `currency` symbols, emoji `icon`
   fields, reflected Class D attributes, and free-text claim fields.
5. **Own the state.** Add host state and echo wiring for selection,
   open panels/drawer, wishlist, follow, votes, quantity, sort,
   filter value, pagination page, and dismissal persistence. Handle
   cancelable intents: echo to commit, do nothing (or explicitly
   refuse) to roll back.
6. **Rename event listeners, then audit kept-name payloads.**
   Section 5.1 first (mechanical), then every handler in 5.2 field
   by field. Add never-log handling for Class D events
   (`bz-otp-complete`, `bz-coupon-code-submit`,
   `bz-address-submit`, search query events) in logging, analytics,
   and error reporting.
7. **Re-theme.** Update the 16 legacy tokens per section 6, split
   fill/text/tint uses, move control borders to border-strong,
   delete white-on-warning and non-star accent uses, and theme
   radius/shadow through the scale steps. Check both themes and
   forced-colors; declared contrast pairs only.
8. **Replace icon values.** Map emoji and glyph surfaces to keys
   per section 7 by meaning; delete glyph font CSS and host RTL
   icon transforms.
9. **Update showcase/registry consumers.** Anything importing
   `registry.js`, keying by the five category strings, or linking
   to legacy hashes moves to projections, nine groups, and
   canonical routes (aliases keep old links alive, but new links
   are canonical).
10. **Run the validator and browser checks** (section 11) in CI on
    the migrated branch; fix loud failures; then walk the silent
    checklist page by page with real data, both themes, Bangla and
    English, RTL test mode, keyboard only.
11. **Ship behind the pin.** Replace files atomically per page;
    keep the previous files available for one release as the
    rollback. Announce with the changelog Breaking section, not
    with a version number alone.

## 11. What breaks silently, what breaks loudly

A break is loud if the specified validator, the component's own
degradation rendering, or a type/grammar check surfaces it before a
user does. Everything else is silent and is the real risk of this
release. The validator spec (`system-validator.md`) is the
enforcement surface: emoji/text-glyph scan (EMO), external-resource
scan (EXT), icon-key checks (ICO), API grammar and example checks
(BZV-API), copy/demo honesty checks (BZV-COPY), layout checks
(BZV-LAY), token alias/drift rules (V-T), and the API manifest rules
(S/B/G/R, including B9 legacy-name coverage and B13 legacy absence:
no `legacyNames` attribute observed, no legacy event dispatched, no
legacy category string present). Consumer-side, the same checks run
over host markup and fixtures where the host adopts the validator;
where they do not, the silent column is their manual checklist.

| Break | Silent or loud | What catches it |
|---|---|---|
| Renamed attribute left in markup (`price`, `brand`, `active`, `step`, `variant`, `icon`) | Silent in the browser (ignored); loud in CI | Validator unknown/legacy attribute check per tag from the manifest; component renders unavailable rather than a plausible wrong value |
| Float taka value in a poisha field (`price-poisha="2499.00"` or `"2499"` meaning taka) | Loud for decimals (grammar rejects, renders unavailable); **silent and 100x wrong** for a bare integer that meant taka | Grammar `^(0|[1-9][0-9]*)$` catches decimals; only data-layer conversion (step 2) and exact-arithmetic fixture checks catch the integer case. This is the single most dangerous silent break |
| Renamed event listener never updated | Silent | Legacy-name grep over consumer code (the 24 names of section 5.1); B13 absence check in the library itself |
| Kept-name payload field deleted (`detail.price`, `detail.index`, `detail.code` on otp-change, `detail.helpfulCount`) | Silent (`undefined` propagates) | Payload schema in the manifest; handler audit (step 6); strict fixture event assertions in browser-check |
| Fabricated default removed; page relied on it | Loud visually (empty/unavailable state), silent in logs | Honest degradation rendering is the alarm; screenshot matrix and the step 3 tag-without-required-attributes search |
| Controlled state not echoed (selection, open, vote, follow, wishlist, page) | Silent: control appears unresponsive or reverts | Component revert behaviour is specified and testable; browser-check exercises every control and asserts the echo contract |
| Clamp removed; out-of-range value now invalid | Loud (unavailable/error state) | Grammar and range checks (BZV-API-008); invalid fixtures declared with expected degradation |
| Token value/role change under a host theme | Silent visual drift; contrast failures silent | Declared-pair contrast matrices light and dark; accent-confinement rule V-T10; screenshot matrix both themes |
| `--bz-radius` / `--bz-shadow` host override stops working | Silent | Section 6 table; validator flags legacy-name reliance in showcase CSS |
| Emoji or glyph icon value left in data | Loud in CI, generic fallback in browser | EMO scan (zero emoji, any encoding), ICO key checks, unknown-key fallback rendering |
| Refused icon alias (`x`, `coupon`, `info`, `bolt`) | Loud in CI, generic fallback in browser | ICO checks against the closed registry |
| `currency` symbol left in markup, or non-BDT value | Silent where the attribute is deleted (ignored); loud where `currency="BDT"` grammar rejects other values | Legacy attribute check; enum grammar |
| Seconds countdown left in markup | Loud: no deadline, countdown renders its unavailable/ended honesty state, never a fresh five hours | Legacy attribute check; the absence of an invented deadline is the alarm |
| Class D reflection removed; host read code/address from attributes | Silent (`null`) until the flow is exercised | Step 6 audit; Class D sensitivity fields and never-log checks in the manifest |
| Registry import or category-string keying | Loud at build/import time once the compatibility module is deleted; silent wrong grouping during its one-release life | Projection diff in CI; category mapping table in section 8.1 |
| Legacy hash link | Not a break: alias resolves by history replacement | Shell alias tests; unregistered slug is a loud unknown route with search suggestion |

## 12. Codemod feasibility, by change class

Described, not built. A codemod is worth building only where it is
mechanical and verifiable; everywhere else it would manufacture
confidence. Feasibility assumes consumer markup is static HTML or
templates a parser can rewrite, and event listeners are string
literals — the same authoring conventions the library mandates for
itself.

| Class | Feasibility | Codemod scope and limits |
|---|---|---|
| `R` attribute/event/slot/token renames | **High** | Rename in markup, templates, listener strings, and CSS custom-property references, driven by the tables in sections 4–7. Verifiable by re-running the legacy-name grep to zero. Exceptions needing human review: `bz-helpful-vote` splits by emitter (needs the element context), header click events collapse into one routed handler (needs handler merge logic), `message` to `cause` only on empty-state (name is generic elsewhere) |
| `T` money float to poisha | **Medium, data-dependent** | Where the value is a literal in markup, multiply by 100 exactly. Where it is bound from host data, the codemod can only flag the binding site; conversion belongs in the data layer with decimal arithmetic, and a codemod that multiplies at render time reintroduces float error. Zero handling (free vs pending) is never automatic |
| `T` structured data (options, facets, answers, methods, media, seller, parcels) | **Low** | Field renames inside JSON literals are mechanical; the new required fields (ids, kinds, states, reasons, timestamps) do not exist in legacy data and cannot be invented by a codemod. Output is a flagged skeleton for human completion, and must be labelled as such |
| `D` deletions of defaults and dead attributes | **High for removal, none for replacement** | Deleting `seconds`, `dashed`, `currency` symbols, emoji `icon` fields, and reflected Class D attributes is mechanical. Supplying the real deadline, data, or state that replaces them is product work |
| `B` controlled state and no-defaults behaviour | **None** | No codemod can decide who owns selection, what the real minimum quantity is, or whether a reference price is attestable. A codemod may insert TODO markers at each affected tag; that is a checklist generator, not a migration |
| `P` kept-name payload changes | **Medium** | Field-read renames (`detail.quantity` to `detail.value`, `detail.id` to `detail.entityId`) are mechanical where the handler's event is statically known. Reads of deleted fields with no successor (`detail.name`, `detail.index` as identity, `detail.code` on otp-change) must be flagged, never rewritten to a guess |
| `V` token value/role changes | **Low** | Renaming retired spec-era tokens is mechanical (section 6.1). Re-auditing a host theme's 16 values against declared contrast pairs, splitting fill/text/tint, and removing non-star accent use is design judgement with contrast tooling, not rewriting |
| Icon emoji/glyph to keys | **Low** | A mapping table per consumer (their categories, their destinations) makes it a checklist; a universal emoji-to-key map would silently mislabel categories and is refused |
| Registry/categories/hashes | **High** | Category-string mapping per tag (section 8.1), registry import to projection import, and legacy hash to canonical route are mechanical rewrites with exact tables |

Net: a rename-and-flag codemod is feasible and worth it for the
`R` rows and literal money; it must emit a human worklist for
everything else and must never claim a page is migrated because it
ran. The validator (section 11) is the proof, not the codemod's
exit code.

## 13. Measurable acceptance checks

Each check is mechanical against the shipped tree, the specs, or
this table. "Exact" means string or count equality.

- MIG-01 Inventory recount: rows matching the class-code pattern in
  sections 4, 6, 7, and 8.1 total exactly 212 (186 + 16 + 6 + 4);
  section 3's class definitions are excluded by section range.
- MIG-02 Attribute completeness: every one of the 126 observed
  attribute instances (78 distinct names) appears in its component's
  section 4 table or in section 4.33's survivors list, verified by
  extracting `observedAttributes` per file and searching the
  corresponding subsection. Zero legacy attributes unaccounted for.
- MIG-03 Event completeness: the 41 distinct legacy event names
  from the registry each appear exactly once across sections 5.1
  (24) and 5.2 (17). Zero names in neither, zero in both.
- MIG-04 No dual emission: grep of redesigned component source for
  the 24 legacy names in dispatch position returns 0; the names
  occur only in `legacyNames`, this table, and the generated
  migration record.
- MIG-05 Token completeness: the 16 distinct `--bz-*` names in
  legacy component source each have exactly one row in section 6;
  every retired spec-era name in section 6.1 is rejected by the
  validator in component source.
- MIG-06 Slot and method completeness: 5 legacy default slots and
  2 named slots are each tabled (renamed, deleted, or survived);
  9 public methods are each tabled or listed as survivors.
- MIG-07 Fabricated defaults: every `DEFAULT*` constant and
  documented data default in legacy source maps to a `D` or `B` row
  in section 4; redesigned source contains no data-default constant
  (presentational defaults declared as such in the manifest).
- MIG-08 Money grammar: no legacy float-money attribute name
  (`price`, `old-price`, `subtotal`, `delivery`, `discount`,
  `min-price`, `max-price`, `free-shipping-threshold` as taka) is
  observed by any redesigned component; every money attribute,
  property, JSON field, and detail key matches the `-poisha` /
  `*Poisha` naming and integer grammar in examples and fixtures.
- MIG-09 Manifest sync: `legacyNames` across manifest entries
  covers 100% of renamed/deleted attributes, events, and categories
  in this table; the generated `docs/migration-api.md` diffs clean
  against regeneration; registry compatibility module exists for
  exactly one release and is then deleted.
- MIG-10 Hash aliases: all 35 legacy hash forms resolve by history
  replacement to their canonical routes in browser-check; an
  unregistered `#bz-<slug>` renders the unknown route; no in-shell
  link uses a legacy hash.
- MIG-11 Examples are code: every before/after example in section 4
  marked "After" parses as an HTML fragment, uses only declared
  attributes with grammar-valid values for its tag, integer poisha
  arithmetic that recomputes exactly, and icon keys present in the
  closed registry. "Before" examples are exempt from grammar checks
  and labelled as legacy.
- MIG-12 Zero emoji, zero external: the EMO scan over this file and
  the redesigned tree returns 0 hits; no example, fixture, or
  snippet references an external resource; legacy emoji values are
  described in words wherever this table mentions them.
- MIG-13 Silent-break checklist coverage: every row of section 11
  names a catcher (validator rule, degradation rendering, or manual
  checklist step); no breaking class in section 3 lacks a row.
- MIG-14 Version honesty: `package.json` version, changelog, and
  any tag change only on a recorded user decision; until then the
  version remains `0.1.0` and this spec creates no release artefact.

## 14. Conflicts, sides taken, and audit 97 ratifications

Each conflict names the sources, the side this table takes (and
therefore what appliers build), and what audit seat 97 must ratify
or overturn. Overturning any side after appliers start is itself a
breaking change to this table and must be recorded in
design-integration.

- **C1 Countdown completion event name.** Component spec retains
  `bz-countdown-end` ("already fits the grammar"); event manifest
  renames it to `bz-countdown-complete` (`end` is a noun, `complete`
  is the lifecycle verb). **Side taken: event manifest** —
  `bz-countdown-complete`. One breaking release is the cheapest
  moment to fix grammar, and a retained exception invites the next
  one. Audit 97 ratifies the rename or records `end` as an admitted
  verb in the closed list with the manifest amended.
- **C2 Search change event name.** Event manifest's kept list
  includes `bz-search-input`, while its own canonical table and the
  search spec use `bz-search-change` with `value`/`previousValue`.
  **Side taken: search spec** — `bz-search-input` is renamed, which
  is also what makes the 24 + 17 = 41 arithmetic close. Audit 97
  ratifies and corrects the manifest kept list.
- **C3 Coupon apply/remove events.** Event manifest keeps
  `bz-coupon-apply` and `bz-coupon-remove` byte-for-byte; coupon
  spec renames them (`bz-coupon-code-submit` for typed codes,
  `bz-voucher-remove` for applied vouchers) because the typed code
  is Class D and the two intents have different payloads and
  sensitivity. **Side taken: coupon spec.** Keeping the names would
  keep a Class D payload under a name whose manifest entry declares
  no sensitivity. Audit 97 ratifies; the manifest kept list loses
  both names.
- **C4 Currency attribute.** Price-tag, cart, delivery, and summary
  specs delete `currency` outright; product-card, filter, and the
  API manifest keep `currency` as an ISO enum with mechanical
  default `BDT` and sibling `currency: "BDT"` in money payloads.
  **Side taken: API manifest, scoped** — the symbol-string form is
  deleted everywhere; components whose spec declares the ISO enum
  keep it with default `BDT` and reject other values; components
  whose spec deletes it do not gain it. Audit 97 ratifies the
  per-component split or unifies it, and the manifest entries are
  the record either way.
- **C5 Component route form.** Shell, search, and patterns specs use
  `#/components/<slug>`; detail spec and API manifest use
  `#/components/<tag>`. **Side taken: tag form canonical**, slug
  form history-replaces to it, legacy `#bz-<slug>` aliases to the
  tag form (section 8.2). The tag is the identity consumers already
  type; the slug is a file-system detail. Audit 97 ratifies or
  flips both the canonical form and the alias direction together.
- **C6 Taxonomy group count.** Shell 7, index 9, home 6.
  **Side taken: API manifest ruling** — nine manifest groups, shell
  and home as derived rollups (section 8.1). Already ruled in the
  manifest spec; audit 97 ratifies the three member reassignments
  (price-summary to `cart`, address-form and otp-input to `forms`)
  and the deliberate family splits.
- **C7 Reference-kind spelling.** Price-tag spec: `lowest-30d`,
  `mrp`, `previous` (with `reference-at`). Product-card spec:
  `lowest-30d`, `mrp`, `was`. **Side taken: `previous`** — one enum
  library-wide, and `was` is copy, not a kind. Appliers rename the
  product-card value before any fixture ships. Audit 97 ratifies
  the single spelling and the manifest enum.
- **C8 Search `suggestions` flat form.** Search spec retains the
  legacy flat string array as a normalised convenience with
  last-write-wins against `groups`; the no-shims law and API
  manifest B13 forbid observing legacy names. **Side taken:
  no-shims law** — `suggestions` is deleted at the breaking
  release, `groups` is the only input (section 4.6). A retained
  convenience form is an alias shim with better marketing. Audit 97
  ratifies the deletion or records a time-boxed exception with a
  deletion release, as with the registry compatibility module.
- **C9 `variant` as an attribute name.** API manifest grammar G-9
  bans `variant` library-wide (skeleton `variant` becomes `kind`);
  price-summary spec uses `variant` for cart/checkout/confirmation.
  **Side taken: grammar** — price-summary renames to `kind` at apply
  time (section 4.24). Audit 97 ratifies; no component ships a
  `variant` attribute.
- **C10 Version number.** No source orders a release; package is
  `0.1.0`, private. **Side taken: recommendation only** —
  `0.2.0` with breaking notes, `1.0.0` reserved for an explicit
  stability commitment (section 9.2). This is the user's decision,
  not audit 97's; audit 97 confirms the gate list for 1.0 is
  complete.
- **C11 Empty-scene stage split and other integration leftovers.**
  Design-integration batches 2–7 leave open items owned by seat 85
  or audit 97 (empty-scene A/B stage split, header bell wording vs
  marketing exclusion, compare add affordance vs card tab-stop ban,
  trust glyph mapping, demo-data budget accounting, numerals scope,
  and kin). None of them changes a legacy-to-redesign row in this
  table, because none renames a shipped surface. **Side taken:
  migration proceeds without them**; audit 97 ratifies each on its
  own merits, and any ruling that does rename a shipped surface
  reopens this table by amendment, not by applier improvisation.

## 15. Recording requirement for appliers

Every row in sections 4–8 that renames or deletes a shipped name
lands in the same commit series as three records: the component
rewrite, the manifest entry's `legacyNames` (attributes, events,
category), and the changelog Breaking entry. A rename without its
`legacyNames` record fails B9; a `legacyNames` record whose old name
is still observed or dispatched fails B13; a changelog that omits a
counted row fails MIG-09. The migration is done when the validator
proves the legacy surface is absent, the showcase proves the new
surface works, and this table's 212 rows each point at a commit —
not when the files merely look redesigned.
