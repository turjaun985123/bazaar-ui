# BazaarUI redesign — Bangla strings catalog and glossary (seat 86)

Design specification only. No product code. This seat owns the string
catalog architecture, the canonical Bangla glossary draft, the string
inventory with honest coverage, and the measurable gates Phase 3
appliers and audit seat 97 enforce.

Binding inputs: Phase 1 Bangla i18n directive
(`docs/redesign/research-integration.md`), Phase 2 integration
(`docs/redesign/design-integration.md` batches 1-7), `typography.md`
sections 2.3, 4, 9, 11, `showcase-global-toggles.md` sections 4-5,
and every component spec under `docs/redesign/design/`.

## 0. Speaker-review law (read first)

Every Bangla string in this document — glossary, templates, nav
labels, banned-vocabulary equivalents, accessible names — is a
**draft, speaker-review-required**. This seat drafts; it does not
certify. No Bangla string from this file, or from any Phase 2 spec,
ships to a buyer until a native Bangla speaker has reviewed it in
context and the review is recorded in the strings manifest
(section 3.6). Unreviewed Bangla counts as untranslated everywhere:
coverage counts, showcase markers, and release claims
(`showcase-global-toggles.md` 4.3-4.4, ratified here library-wide).

Consequences, stated plainly:

- Phase 3 may wire the catalog machinery with these drafts present
  in source, but a component's Bangla table renders only when its
  review gate passes (section 3.6). Until then Bangla mode shows
  labelled English fallback, never draft Bangla presented as final.
- "Bangla support" may not be claimed in README, showcase, or
  release notes for any component whose table is unreviewed.
- Machine translation at runtime is banned (Phase 1, toggles 4.1).
  Drafts here are human-authored design drafts; that does not make
  them reviewed.

## 1. Audit of what Phase 2 actually delivered

Measured by grep over `docs/redesign/design/` (84 spec files, 47
`component-*.md`) for Bengali-script lines, excluding the taka sign
U+09F3 alone:

- 324 table rows carry a keyed English/Bangla template pair, spread
  over only 13 files: promo-banner 41, seller-card 45,
  category-rail-menu 35, checkout-section-sticky-bars 35,
  price-summary 29, trust-badge-assurance 26, market-footer 25,
  price-tag 25, typography 19, flash-sale-countdown 18,
  showcase-components-index 12, toast-stack 9, skeleton-loading 5.
- Prose-only Bangla drafts (no keyed table): cart-drawer (6 strings),
  pagination-load-more (12), notification-centre (about 10),
  newsletter-push-optin (about 9), media-viewer (about 7),
  quantity-stepper (4), buttons (3), colour-dark-cvd (4 theme
  labels), breadcrumb-trail (1 example), showcase-foundations-type-
  spacing (specimens), address-form-book (1 dataset example),
  search-bar (1 query example).
- 30 of 47 component specs contain zero Bangla strings. They
  specify English templates and defer Bangla to "the catalog".
  That deferral lands here; section 7 states the debt per family.
- No spec defines the catalog format, key grammar, placeholder
  grammar, review-status tracking, or the completeness gate
  mechanics. Several specs assert "strings catalog complete for
  English and Bangla" as a validator line with nothing behind it.
  Sections 3-5 define the machinery those assertions require.
- Known undelivered items named by their own seats: canonical
  short Bangla nav labels (mobile-bottom-nav C9), Bangla
  banned-vocabulary equivalents (trust-badge-assurance 3.2,
  design-integration batch 6), Bangla decline closed set beyond
  one phrase (newsletter-push-optin 13.3 and open item 5). All
  three are drafted in sections 6.4, 6.5, 6.6 of this spec.

## 2. Principles

1. **Whole templates only.** Every user-facing string is one whole
   template with named placeholders. No fragment concatenation, no
   plural surgery, no prefix/suffix assembly, in either language
   (Phase 1; 43 spec files restate it). Word order differs between
   English and Bangla; the template absorbs the difference.
2. **No literals outside the defaults table.** A component file
   contains user-facing copy in exactly one place: its defaults
   table (section 3.2). Everything else references keys.
3. **Real Bengali script, never Banglish.** Bangla entries are
   Bengali script. Transliterated Bangla in Latin letters is a
   defect in catalog values (search folding aliases are the only
   sanctioned Banglish, and they are matching data, not copy).
4. **Honesty over coverage.** A missing or unreviewed Bangla string
   renders labelled English fallback (section 3.7), never guessed
   Bangla, never silent English.
5. **Host content is data.** Product names, seller names, review
   text, addresses, and host claim fields are never translated,
   never catalog keys. They are escaped, bidi-isolated, and carry
   `lang` where the host knows it (typography 4.2).
6. **Identifiers never localise.** Tag names, attribute/property/
   event/slot names, token names, slugs, code, order IDs, voucher
   codes, phone numbers, OTP digits stay Latin (toggles 4.1,
   typography 2.3).

## 3. Catalog architecture

### 3.1 Where strings live: per-component, embedded

The single-file constraint decides this. A component is copied as
one `.js` file with zero dependencies (showcase quickstart is
copy-a-file, batch 7). Therefore:

- Each component file embeds its own defaults table with both
  locales: `en` complete, `bn` complete-or-absent per section 3.6.
  There is no shared runtime catalog file, no fetch, no import a
  copied component would break without.
- The showcase shell has its own catalog, embedded in the shell
  the same way, because shell chrome is not a component. Shell
  completeness is build-gated harder than components (toggles
  4.4): a missing shell Bangla entry fails the showcase build.
- A repo-level **strings manifest** (section 3.6) is generated
  from the embedded tables by CI extraction. It is bookkeeping
  for coverage, review status, and drift checks. It is never
  shipped to buyers and never imported at runtime.
- Shared strings (price accessible names, common actions, kind
  words) are **replicated verbatim** into each consuming
  component under `common.*` keys, exactly like the replicated
  icon helper and button pattern block, and held identical by a
  hash drift check in CI (section 5). Replication is the price of
  copy-a-file; drift is the defect the hash exists to catch.
  Byte cost is real: delivery-options and siblings already name
  "strings catalog defaults are the first trim candidate" under
  size pressure. Ruling: trim order is (a) shorten copy, (b) drop
  a component's Bangla table to absent (labelled fallback) —
  never (c) drop honesty lines, reason lines, or COD lines, and
  never (d) ship a partial Bangla table that mixes reviewed and
  unreviewed keys silently (section 3.6).

### 3.2 Defaults table shape

One structured literal per component, marked so CI can extract it
without executing the component:

```text
/* bz-strings:begin */
const STRINGS = {
  en: { "cart.heading": "Your cart", ... },
  bn: { "cart.heading": "আপনার কার্ট", ... }   // draft until reviewed
};
/* bz-strings:end */
```

- Flat key-to-template maps per locale. No nesting in the literal
  (nesting invites partial-override ambiguity); hierarchy lives
  in the key name (section 4.1).
- The `bn` map is either present with every `en` key or absent
  entirely in a shipped file (section 3.6). During Phase 3
  development it may be present-but-unreviewed in source; the
  render gate, not file presence, decides what buyers see.
- Plural variants are separate keys with a category suffix
  (section 4.3), not nested objects, so extraction, parity, and
  host override stay flat and mechanical.

### 3.3 Locale resolution

Per component instance, first match wins (Phase 1 chain, restated
by address-form-book, market-footer, newsletter-push-optin):

1. `locale` attribute / property on the component (`en` or `bn`).
2. Nearest ancestor `lang` (`en`/`bn`; other values ignored, walk
   continues).
3. Document `lang`.
4. English.

Resolved locale sets `lang` on the component root container so
Bangla line-height, tracking reset, and weight rules apply
(typography 4.2). Numerals are a separate axis (`numerals`
attribute `latn`/`beng`, absent = Default per toggles 5.2:
money/code class Latin, prose class follows language). Language
never writes the numerals axis and vice versa.

### 3.4 Override tiers (host control)

Highest first:

1. **Instance label attributes** (for example `heading-label`):
   a deliberate per-surface host override. Wins over the catalog.
   Label attributes carry whole templates too; a label attribute
   containing placeholders is interpolated by the same grammar.
2. **Host `strings` property catalog**: a flat partial map for the
   resolved locale, merged per key over the defaults. Unknown
   keys are ignored (forward compatibility); keys with a
   placeholder set that differs from the default are rejected
   per key (section 4.2) and the default renders.
3. **Built-in defaults** for the resolved locale, subject to the
   review gate (section 3.6).
4. **Built-in English defaults**, labelled per section 3.7 when
   the resolved locale is Bangla.

Host-supplied strings (tiers 1-2) render as given: the host
asserts its own review. The library never machine-translates a
host override, never falls back from a host Bangla override to
built-in Bangla for the same key, and escapes host values as text
always. A host override in the wrong script for the locale is
the host's defect; the component does not police it beyond the
placeholder check.

Conflict note: Phase 1 lists "strings property catalog, label
attributes, built-in English defaults" and most component specs
copy that order; empty-state conflict 8 argues instance labels
must win. Side taken here: empty-state is right (section 9, C1).

### 3.5 What is not a catalog string

- Host data: names, prices' figures, dates' values, claim fields,
  category names supplied by host taxonomy (the built-in category
  label set in section 7 is a default the host may replace
  wholesale; a host taxonomy in one language only is host content,
  marked by the host, excluded from library coverage counts).
- Dataset content: division/district/upazila names (address-form-
  book owns the dataset; Bangla names are data rows, reviewed as
  data, not catalog keys).
- Demo fixture content in the showcase (toggles 4.1): fictional
  proper nouns stay as authored, excluded from coverage.
- Search folding aliases (Banglish variants): matching data,
  never rendered as copy.

### 3.6 Review status and the render gate

The strings manifest is a generated repo file (Phase 3 creates
it; path `docs/redesign/strings-manifest.json` is recommended,
final path is seat 85 / audit 97 bookkeeping). Per component it
records: key list extracted from the defaults table, per-locale
presence, placeholder sets, and review status per locale table:
`unreviewed`, `in-review`, or `reviewed` with reviewer identifier
and date recorded at sign-off. The manifest is the only place
review status lives; components carry no per-key metadata (byte
budget, section 3.1).

Render gate, all-or-nothing per component per locale:

- A component's Bangla table renders only when the manifest marks
  that table `reviewed` **and** key parity with English is exact.
  Phase 3 appliers bake the outcome into the shipped file as one
  boolean constant beside the table; CI fails if the constant and
  the manifest disagree.
- All-or-nothing is deliberate: a half-reviewed table would mix
  certified and draft Bangla on one surface with no visible seam,
  which is the silent-mixing defect toggles 4.4 bans. Per-key
  progress is still tracked in the manifest for the reviewer;
  it just does not partially ship.
- Shell chrome is stricter (toggles 4.4): missing or unreviewed
  shell Bangla fails the showcase build outright. Components may
  lag, labelled; the shell may not.
- English defaults need no speaker review but do need the honesty
  review every spec already requires (banned vocabulary, claim
  completeness). The manifest records English as `authored`.

### 3.7 Fallback labelling (component level)

When resolved locale is Bangla and a component's table is absent
or unreviewed, the component renders English with `lang="en"` on
its root container (correct pronunciation inside a Bangla page).
The visible "not yet translated" marker is a showcase obligation
(toggles 4.4 chip, one per contiguous block); a production host
page gets the `lang` correctness and the coverage manifest, and
may render its own marker. The library never renders draft Bangla
as a fallback and never renders English while claiming `lang=bn`.

Coverage counting (showcase panel line, foundations localisation
page): denominator is catalog keys on the route (shell plus
mounted components), numerator is keys rendering reviewed Bangla.
Unreviewed counts as untranslated. Exempt categories (identifiers,
proper names, code, fixture nouns, host data) are excluded from
both sides. Counts are computed from the manifest and route
manifest, never typed (toggles 4.4).

## 4. Key naming, interpolation, plurals

### 4.1 Key grammar

```text
key     = family "." segment ("." segment)*
family  = component short name or "common" or "shell"
segment = [a-z][a-zA-Z0-9]*        (camelCase, no hyphens)
```

Examples: `cart.heading`, `cart.checkout.total`,
`summary.delivery.pending`, `common.action.close`,
`common.price.range`, `shell.nav.components`.

- Family is the owning component's short name (`cart`, `summary`,
  `otp`, `seller`), not the tag name; `common` is only for keys
  replicated across three or more components; `shell` is showcase
  chrome only and never appears inside a component file.
- Accessible-name-only templates carry `.name` as the final
  segment before any plural suffix (`cart.badge.name`,
  `common.price.name.range` is wrong order: use
  `common.price.range.name`). Visible text and its accessible
  name are different keys whenever wording differs; where the
  visible text is the name, one key serves both.
- State variants are segments, not new families:
  `delivery.free`, `delivery.pending`, `delivery.range`.
- Keys are stable API. Renaming a key is a breaking change for
  host catalogs and follows the one-breaking-release rule
  (Phase 1 API audit); no alias shims inside components.
- Existing Phase 2 key styles are mostly compliant (dotted
  camelCase in checkout, price-summary, seller-card, promo-banner,
  trust, footer, flash-sale). Non-compliant drafts to normalise in
  Phase 3: pagination-load-more (hyphenated prose keys),
  toast-stack and skeleton-loading (bare camelCase, no family),
  colour-dark-cvd theme labels (no family), typography section 11
  (`price.*`, `count.*` become `common.price.*.name`,
  `common.count.*.name`). Normalisation is mechanical; audit 97
  ratifies the final key list from the manifest, not from prose.

### 4.2 Interpolation grammar

```text
template    = (literal | placeholder | escape)*
placeholder = "{" name "}"
name        = [a-z][a-zA-Z0-9]*
escape      = "{{" | "}}"        (renders one literal brace)
```

- No format specifiers inside the string. Placeholder **types**
  are declared in the manifest schema per key (`money`, `count`,
  `percent`, `date`, `time`, `duration`, `text`, `name`), and the
  component formats values before substitution: money as lakh-
  grouped figure with taka span anatomy (typography 7), counts
  per numerals axis, dates in Asia/Dhaka, text/name escaped and
  bidi-isolated. Keeping types out of the string keeps translator
  and reviewer work purely linguistic.
- Placeholder **set parity** is mandatory: the Bangla template
  must use exactly the same placeholder names as English (order
  may differ; repetition of a placeholder within one template is
  allowed only if English also repeats it). CI enforces parity;
  a host override violating parity is rejected per key.
- Missing value at runtime: the template does not render. The
  surface takes its specified absent/pending state instead
  (pending is never "Free", never zero, never an empty slot where
  a figure belongs). Rendering a raw `{amount}`, an empty
  substitution, or a fabricated figure is a defect of the same
  class as a fabricated price.
- Substituted host text is escaped; markup in a host value or
  host template renders as text. No template is ever treated as
  HTML.
- Every substituted amount, percent, range, phone, ID, and
  user-generated name is bidi-isolated in the rendered output
  (Phase 1 RTL directive), including inside accessible names.

### 4.3 Plural rules

- Selection by `Intl.PluralRules(resolvedLocale).select(n)` over
  whole-template variants keyed `key.one`, `key.other`, and any
  further category the locale requires. No component hardcodes
  `n === 1`, and no spec may assume Bangla's category set: CI
  probes `Intl.PluralRules` for `en` and `bn` over
  {0, 1, 2, 3, 5, 11, 100} in the test runtime and requires the
  catalog to carry exactly the categories the probe returns.
  (English is `one`/`other`; Bangla's set is whatever CLDR says
  in the shipped runtime — verified by the probe, never asserted
  from memory in a spec.)
- The count placeholder is `{count}` in every variant, including
  `one` (a template may omit it only if both locales' variants
  omit it, e.g. "Only 1 left" style copy ratified per key).
- Bangla classifiers (টি for things, জন for people, খানা/টি for
  parcels per reviewer ruling) live inside the template text,
  attached to the placeholder as the reviewer directs
  (`{count}টি পণ্য` draft). Components never append a classifier,
  and English plural `s` never appears by surgery.
- Zero is a real case, not a plural shortcut: empty states have
  their own keys (`cart.empty.heading`), and a count template is
  never rendered with 0 where an empty-state template exists.
- Accessible names follow the same selection; badge visual cap
  `99+` still speaks the exact count through the plural template.

### 4.4 Dates, times, durations inside templates

Values arrive as ISO instants or plain calendar dates, render in
Asia/Dhaka (Phase 1). Month and weekday names are catalog data
(`common.date.month.*`, `common.date.weekday.*` drafts in
section 6.7) or `Intl.DateTimeFormat` output — one mechanism per
surface, ratified by audit 97; mixing both on one page is banned.
Relative time ("2 hours ago") is a whole template per unit with
plural variants, absolute at 30 days (qa-item, review-card
precedent). Countdown remaining time follows typography 11
(`{h} ঘণ্টা {m} মিনিট বাকি` draft), announced coarsely, never
per second.

## 5. Completeness CI gate

All checks run in GitHub Actions (workspace law: CI is the only
judge; no local builds). The gate is one validator over the
extracted manifest plus per-file lint. Failure of any item is a
red build, not a warning:

1. **Extraction**: every component file has exactly one marked
   defaults table; extraction parses it without executing
   component code. A file with user-facing literals outside the
   table fails the hardcoded-string lint (allowlist: identifiers,
   aria roles, class names, icon keys, event names, token names).
2. **Key parity**: `bn` key set equals `en` key set, or `bn` is
   absent entirely. Partial tables fail.
3. **Placeholder parity** per key across locales (section 4.2),
   including plural variants.
4. **Plural completeness**: categories present equal the
   `Intl.PluralRules` probe set for each locale (section 4.3).
5. **Script check**: every `bn` value contains at least one
   Bengali-script letter, unless the key is on the exempt list
   (identifiers, brand names) with a recorded reason. A `bn`
   value in Latin script is presumed Banglish or untranslated
   and fails. Every `en` value containing Bengali script fails
   likewise (copy-paste guard), exempting none.
6. **Banned vocabulary scan** over both locales' values and demo
   data: English list (trust-badge-assurance 3.1 union) plus the
   Bangla equivalents (section 6.5), with the normalisation of
   trust 3.2 (case-fold, whitespace collapse, punctuation strip,
   percent folding, Bengali-digit folding, numeric-absolute and
   superlative constructions). One shared list constant; runtime
   and validator copies hash-checked identical (TRB-04 precedent).
7. **Decline closed set**: decline-labelled keys resolve only to
   the closed sets of section 6.4, both locales.
8. **Length budget**: per key, Bangla grapheme-cluster count at
   most 1.35x English (section 8.1), with the short-label
   absolute-fit exemption list. Violations fail with the key
   named; the fix is shorter copy or a recorded exemption, never
   smaller type.
9. **Review gate**: manifest status vs baked render constant
   agreement per component (section 3.6); shell table reviewed
   and complete or the showcase build fails; any release claiming
   Bangla support requires every shipped component table
   `reviewed`.
10. **Drift**: replicated `common.*` entries byte-identical across
    files (hash), including placeholder sets.
11. **Zero emoji** in catalog values, fixtures, and demo data
    (program law), checked by codepoint scan.
12. **Coverage report**: CI emits the per-component and library
    coverage table (reviewed Bangla keys / total keys) as a build
    artifact; the showcase foundations localisation page renders
    from the same manifest data. Typed coverage numbers anywhere
    fail review.

## 6. Glossary (all Bangla draft, speaker-review-required)

Reading guide: "Draft Bangla" is the proposed canonical term.
"Review" is **required** for every row without exception; the
column exists so no row can be mistaken for certified. Where
Phase 2 specs already used a term, the source is named; where
specs disagreed, section 9 records the side taken. Register:
polite আপনি-form for buyer-facing imperatives, consistent with
drafts already in specs (করুন, দেখুন, যান). Loanwords already
naturalised in Bangladeshi commerce Bangla (কার্ট, চেকআউট,
ডেলিভারি, অর্ডার) are kept over purist coinages a buyer would not
recognise; the reviewer may overrule any of them.

### 6.1 Core commerce nouns

| English | Draft Bangla | Review | Notes / Phase 2 source |
|---|---|---|---|
| cart | কার্ট | required | cart-drawer, buttons; আপনার কার্ট for "your cart" |
| checkout | চেকআউট | required | checkout spec table |
| delivery | ডেলিভারি | required | everywhere |
| delivery charge | ডেলিভারি চার্জ | required | price-summary; never ডেলিভারি ফি mixed in |
| free delivery | ফ্রি ডেলিভারি | required | promo-banner form; typography ডেলিভারি ফ্রি superseded, C6 |
| seller | বিক্রেতা | required | seller-card |
| buyer | ক্রেতা | required | trust ক্রেতা সুরক্ষা |
| shop / store | দোকান | required | draft; শপ only inside proper names |
| product / item | পণ্য | required | price-summary, pagination ফলাফল for results |
| order | অর্ডার | required | notification-centre |
| parcel | পার্সেল | required | price-summary পার্সেলের মধ্যে |
| wishlist | পছন্দের তালিকা | required | full form; short nav label section 6.6 |
| saved items | সংরক্ষিত পণ্য | required | draft; reviewer vs পছন্দের পণ্য |
| voucher | ভাউচার | required | promo-banner |
| coupon | কুপন | required | draft; ticket icon canonical, word stays কুপন |
| discount | ছাড় | required | price-tag, promo |
| offer | অফার | required | notification-centre, newsletter |
| price | দাম | required | typography সর্বনিম্ন দাম; মূল্য for formal/legal lines, reviewer |
| total | মোট | required | draft; see subtotal conflict C5 |
| subtotal | উপমোট | required | price-summary; cart-drawer সাবটোটাল superseded, C5 |
| refund | রিফান্ড | required | draft loanword; ফেরত টাকা as explanatory form, reviewer |
| return (noun) | রিটার্ন | required | footer, trust |
| exchange | বদলি | required | draft |
| warranty | ওয়ারেন্টি | required | footer, trust |
| stock | স্টক | required | flash-sale স্টক শেষ |
| in stock | স্টকে আছে | required | typography draft |
| out of stock | স্টক শেষ | required | flash-sale; distinct from not-made (variant spec) |
| rating | রেটিং | required | typography |
| review | রিভিউ | required | typography, notification; পর্যালোচনা rejected as bookish, reviewer confirms |
| question / answer | প্রশ্ন / উত্তর | required | draft for qa-item |
| category | ক্যাটাগরি | required | type specimen; categories plural same word |
| brand | ব্র্যান্ড | required | draft |
| account | অ্যাকাউন্ট | required | type specimen nav labels |
| search | খোঁজ / খুঁজুন | required | index খোঁজ ও তালিকা; verb খুঁজুন |
| filter | ফিল্টার | required | draft loanword; ছাঁকনি rejected, reviewer |
| sort | সাজান | required | draft verb; noun সাজানো |
| compare | তুলনা | required | draft |
| notification | বিজ্ঞপ্তি | required | notification-centre, toast |
| message | বার্তা | required | notification-centre |
| address | ঠিকানা | required | newsletter ইমেইল ঠিকানা |
| payment | পেমেন্ট | required | checkout spec |
| advance (payment) | অগ্রিম | required | draft; অগ্রিম পেমেন্ট full form |
| cash on delivery | ক্যাশ অন ডেলিভারি | required | footer, trust; abbreviation COD stays Latin where space forces it, spelled out at first use per surface |
| mobile banking | মোবাইল ব্যাংকিং | required | draft; provider names are proper nouns, stay as authored |
| card payment | কার্ডে পেমেন্ট | required | draft |
| bank transfer | ব্যাংক ট্রান্সফার | required | draft |
| OTP / one-time code | ওয়ান-টাইম কোড | required | draft; OTP abbreviation stays Latin in parentheses at first use; digits always Latin |
| verification | যাচাই | required | index ফর্ম ও যাচাই |
| password | পাসওয়ার্ড | required | draft |
| phone number | মোবাইল নম্বর | required | draft; ফোন নম্বর alternate, reviewer picks one |
| email | ইমেইল | required | newsletter |
| quantity | পরিমাণ | required | quantity-stepper |
| size | সাইজ | required | draft; variant dimension labels host data |
| colour | রঙ | required | draft |
| weight | ওজন | required | draft |
| expiry / expires | মেয়াদ শেষ | required | draft; voucher expiry template uses date placeholder |
| minimum spend | সর্বনিম্ন খরচ | required | promo-banner |
| cashback | ক্যাশব্যাক | required | promo-banner |
| sponsored | স্পনসর করা | required | promo-banner |
| promotion | প্রমোশন | required | promo-banner |
| flash sale | ফ্ল্যাশ সেল | required | draft; campaign names host data |
| results | ফলাফল | required | pagination |
| page | পৃষ্ঠা | required | pagination, typography |
| home | হোম | required | breadcrumb example, type specimen |
| settings | সেটিংস | required | draft; icon key gap owned by seat 85/97 |
| help | সহায়তা | required | draft |
| support | সাপোর্ট | required | draft; reviewer vs সহায়তা split |
| terms | শর্তাবলি | required | footer নিশ্চয়তা ও শর্ত (short form) |
| privacy | গোপনীয়তা | required | draft |
| legal name | আইনি নাম | required | footer |
| assurance | নিশ্চয়তা | required | footer, trust |
| buyer protection | ক্রেতা সুরক্ষা | required | footer, trust; bare scope still needs bound (trust 3.1) |
| authenticity | আসল পণ্য | required | footer, trust kind word |
| genuine / original | আসল | required | draft; banned unqualified, section 6.5 |

### 6.2 Actions and states

| English | Draft Bangla | Review | Notes / source |
|---|---|---|---|
| add to cart | কার্টে যোগ করুন | required | buttons, type specimen |
| buy now | এখনই কিনুন | required | buttons |
| place order | অর্ডার করুন | required | checkout short form; amount-in-label template whole |
| checkout (verb) | চেকআউট করুন | required | draft; noun চেকআউট alone on buttons per cart-drawer |
| continue shopping | কেনাকাটা চালিয়ে যান | required | cart-drawer |
| save | সেভ | required | buttons short label; সংরক্ষণ করুন full form, reviewer |
| saved | সংরক্ষিত | required | draft |
| remove | সরান | required | quantity-stepper কার্ট থেকে সরান |
| delete | মুছে ফেলুন | required | draft; distinct from remove |
| edit | সম্পাদনা করুন | required | draft |
| close | বন্ধ করুন | required | cart-drawer, media-viewer pattern |
| dismiss | বন্ধ করুন | required | promo প্রমোশন বন্ধ করুন; same verb, object differs |
| cancel | বাতিল করুন | required | draft; seller-cancelled বিক্রেতা বাতিল করেছেন (seller-card) |
| cancelled | বাতিল হয়েছে | required | draft |
| confirm | নিশ্চিত করুন | required | newsletter ইমেইল নিশ্চিত করুন |
| confirmed | নিশ্চিত হয়েছে | required | draft |
| pending | অপেক্ষমাণ | required | draft; money-pending templates stay explicit, never this word alone |
| processing | প্রক্রিয়াধীন | required | draft |
| shipped / dispatched | পাঠানো হয়েছে | required | seller-card সময়মতো পাঠানো হয়েছে |
| in transit | পথে আছে | required | draft |
| delivered | ডেলিভারি হয়েছে | required | draft; পৌঁছেছে alternate, reviewer |
| returned | ফেরত এসেছে | required | draft |
| refunded | রিফান্ড হয়েছে | required | draft |
| try again | আবার চেষ্টা করুন | required | pagination, skeleton |
| load more | আরও দেখুন | required | pagination |
| see all | সব দেখুন | required | draft |
| show less | কম দেখুন | required | draft |
| apply (voucher) | প্রয়োগ করুন | required | draft; applied state প্রয়োগ হয়েছে |
| collect (voucher) | সংগ্রহ করুন | required | promo-banner |
| copy (code) | কপি করুন | required | draft; copied কপি হয়েছে |
| share | শেয়ার করুন | required | draft |
| follow (shop) | ফলো করুন | required | draft |
| subscribe | সাবস্ক্রাইব করুন | required | newsletter ইমেইলে সাবস্ক্রাইব করুন |
| unsubscribe | আনসাবস্ক্রাইব করুন | required | newsletter |
| turn on / turn off | চালু করুন / বন্ধ করুন | required | newsletter নোটিফিকেশন চালু করুন |
| sign in | লগ ইন করুন | required | draft |
| sign out | লগ আউট করুন | required | draft |
| register | নিবন্ধন করুন | required | draft; অ্যাকাউন্ট খুলুন alternate, reviewer |
| verify | যাচাই করুন | required | draft |
| resend code | কোড আবার পাঠান | required | draft; countdown template separate |
| undo | পূর্বাবস্থায় ফেরান | required | toast-stack |
| mark all read | সব পঠিত হিসেবে চিহ্নিত করুন | required | notification-centre |
| unread | অপঠিত | required | notification-centre |
| loading | লোড হচ্ছে | required | draft; skeleton still-working এখনও চলছে |
| error | ত্রুটি | required | toast-stack |
| warning | সতর্কতা | required | toast-stack |
| success | সফল | required | toast-stack |
| information | তথ্য | required | toast-stack |
| empty (cart) | আপনার কার্ট খালি | required | cart-drawer heading |
| sold out | স্টক শেষ | required | flash-sale; same as out of stock, one term |
| live (sale) | চলমান | required | flash-sale |
| ended | শেষ হয়েছে | required | flash-sale |
| scheduled | নির্ধারিত | required | flash-sale |
| ending soon | শীঘ্রই শেষ হচ্ছে | required | flash-sale |
| select | নির্বাচন করুন | required | draft; pagination পৃষ্ঠা নির্বাচন |
| selected | নির্বাচিত | required | draft |
| required (field) | আবশ্যক | required | draft; optional ঐচ্ছিক |
| optional | ঐচ্ছিক | required | draft |
| invalid | সঠিক নয় | required | draft; error templates state the fix, not only this word |

### 6.3 Address, geography, and payment vocabulary

| English | Draft Bangla | Review | Notes |
|---|---|---|---|
| division | বিভাগ | required | dataset kind word |
| district | জেলা | required | dataset kind word |
| upazila | উপজেলা | required | dataset kind word |
| thana | থানা | required | draft |
| union | ইউনিয়ন | required | draft |
| pourashava | পৌরসভা | required | address-form example romanised; script form drafted here |
| city corporation | সিটি কর্পোরেশন | required | draft |
| ward | ওয়ার্ড | required | draft |
| village | গ্রাম | required | draft |
| road / street | রোড | required | draft; সড়ক alternate, reviewer |
| house / holding | বাসা / হোল্ডিং | required | draft pair, reviewer picks per field |
| landmark | পরিচিত জায়গা | required | draft; ল্যান্ডমার্ক loanword alternate |
| postal code | পোস্টাল কোড | required | draft; digits Latin |
| registered address | নিবন্ধিত ঠিকানা | required | footer |
| office | অফিস | required | footer |
| warehouse | গুদাম | required | footer |
| inside Dhaka | ঢাকার ভিতরে | required | draft zone label |
| outside Dhaka | ঢাকার বাইরে | required | draft zone label |
| pickup point | পিকআপ পয়েন্ট | required | draft |
| rider | রাইডার | required | draft; ডেলিভারি কর্মী alternate, reviewer |
| due on delivery | ডেলিভারির সময় পরিশোধ | required | draft; amount template whole |
| pay now | এখন পরিশোধ করুন | required | draft; amount-in-label form whole |
| paid | পরিশোধ হয়েছে | required | draft |
| fee | ফি | required | draft; চার্জ for delivery, ফি for provider/COD fee, reviewer confirms split |
| invoice | ইনভয়েস | required | draft |
| receipt | রসিদ | required | draft |
| order ID | অর্ডার নম্বর | required | draft label; the ID value stays Latin |
| tracking | ট্র্যাকিং | required | draft |

### 6.4 Decline closed set (drafted; disagreement recorded)

English closed set (newsletter-push-optin 3.4): "Not now",
"No thanks", "Skip", "Unsubscribe", "Turn off". Bangla as
delivered: exactly one phrase, এখন নয়, with ধন্যবাদ, লাগবে না
explicitly banned as apology framing, and open item 5 asking
whether a second polite form is needed. One Bangla phrase cannot
serve five English labels without either reusing এখন নয় where
it is wrong (unsubscribe, turn off are actions, not deferrals) or
leaving keys untranslated, which fails parity (section 5.2).

Drafted closed set, 1:1, all speaker-review-required:

| English | Draft Bangla | Review | Notes |
|---|---|---|---|
| Not now | এখন নয় | required | delivered draft, kept |
| No thanks | না, ধন্যবাদ | required | new draft; reviewer rules on apology framing vs banned ধন্যবাদ, লাগবে না |
| Skip | বাদ দিন | required | new draft; এড়িয়ে যান alternate |
| Unsubscribe | আনসাবস্ক্রাইব করুন | required | delivered draft, kept |
| Turn off | বন্ধ করুন | required | delivered draft, kept |
| Keep subscription | সাবস্ক্রিপশন রাখুন | required | withdrawal confirm decline (newsletter 2.3) |
| Keep notifications | নোটিফিকেশন রাখুন | required | same |

Side taken (C3): parity wins; the set is five-plus-two in both
languages or the English set shrinks. The reviewer may collapse
"No thanks" into এখন নয় only by also removing it from English.

### 6.5 Banned-vocabulary Bangla equivalents (drafted)

Trust-badge-assurance 3.2 requires Bangla renderings of at least:
secure payment, easy return, 100 percent genuine, trusted
seller, fast delivery — "taken from the strings catalog review,
not invented in code". They were never delivered. Drafted here
as scan-list entries (these strings exist to be rejected; they
are never catalog copy). All speaker-review-required; the
reviewer must also supply morphological variants (suffixes,
word-order swaps) a substring scan would miss, and CI
normalisation (trust 3.2) applies before matching in both
scripts, including Bengali-digit folding for ১০০% forms.

| Banned English | Draft Bangla scan entry | Review |
|---|---|---|
| secure payment / secure checkout / safe payments | নিরাপদ পেমেন্ট, নিরাপদ চেকআউট | required |
| easy returns / hassle-free returns / hassle-free | সহজ রিটার্ন, ঝামেলাহীন রিটার্ন, ঝামেলাহীন | required |
| risk-free | ঝুঁকিমুক্ত, ঝুঁকি ছাড়া | required |
| 100% safe / genuine / authentic / original | ১০০% নিরাপদ, ১০০% আসল, শতভাগ আসল | required |
| genuine guaranteed / authenticity guaranteed | আসলের গ্যারান্টি | required |
| guaranteed delivery | ডেলিভারির গ্যারান্টি | required |
| trusted seller / verified seller (bare) | বিশ্বস্ত বিক্রেতা, যাচাইকৃত বিক্রেতা | required |
| trusted by millions / thousands | লক্ষ লক্ষ ক্রেতার আস্থা, হাজারো ক্রেতার আস্থা | required |
| top seller / best seller (quality) | সেরা বিক্রেতা, শীর্ষ বিক্রেতা | required |
| best prices / fair prices | সেরা দাম, ন্যায্য দাম | required |
| fast delivery | দ্রুত ডেলিভারি | required |
| nationwide COD / COD everywhere | সারা দেশে ক্যাশ অন ডেলিভারি (as slogan) | required |
| never miss out | সুযোগ হাতছাড়া করবেন না | required |
| we will not spam you | আমরা স্প্যাম পাঠাব না | required |
| guaranteed (anything) | গ্যারান্টি (unqualified, construction scan) | required |

Note the specimen trap: showcase-foundations-type-spacing uses
বিশ্বস্ত বিক্রেতা, সঠিক দাম, দ্রুত ডেলিভারি as a conjunct
specimen. As type specimen it is inert; copied into demo data or
a claim field it must fail the scan. Specimen strings are exempt
only inside foundations specimen surfaces, recorded in the
manifest exempt list with that reason.

### 6.6 Canonical short nav labels (drafted; C9 closure)

Mobile-bottom-nav C9: canonical short Bangla labels designed
against 320px, five slots, 12px Bangla label step, reserved 18px
box, never shrink/wrap/drop. Slot width at 320px is 64px; label
must fit one line at 0.75rem with pill insets (56px usable).
Drafted set, all speaker-review-required, fit to be proven by
the nav acceptance fixture (A3/E3), not asserted here:

| Slot | English | Draft Bangla | Review | Notes |
|---|---|---|---|---|
| home | Home | হোম | required | breadcrumb/type specimen precedent |
| categories | Categories | ক্যাটাগরি | required | type specimen; longest label, fit risk named |
| cart | Cart | কার্ট | required | badge phrase below |
| wishlist | Wishlist | পছন্দ | required | short form of পছন্দের তালিকা; reviewer vs সংরক্ষিত |
| account | Account | অ্যাকাউন্ট | required | type specimen |

Badge accessible-name templates (whole, plural-selected):
cart `কার্টে {count}টি পণ্য` (typography count.badge draft);
wishlist dot `পছন্দের তালিকায় নতুন কিছু আছে` draft;
account dot `অ্যাকাউন্টে মনোযোগ দরকার` draft. All
speaker-review-required. Header labels at larger viewports use
the full glossary forms, not these short forms.

### 6.7 Calendar and unit words (drafts)

Months and weekdays are needed by every date template; no spec
delivered them. Drafts, all speaker-review-required, mechanism
(catalog vs Intl) ratified by audit 97 per section 4.4:
জানুয়ারি, ফেব্রুয়ারি, মার্চ, এপ্রিল, মে, জুন, জুলাই, আগস্ট,
সেপ্টেম্বর, অক্টোবর, নভেম্বর, ডিসেম্বর; শনিবার, রবিবার,
সোমবার, মঙ্গলবার, বুধবার, বৃহস্পতিবার, শুক্রবার. Units:
দিন, ঘণ্টা, মিনিট, সেকেন্ড (flash-sale delivered first three);
আজ, গতকাল, আগের (notification-centre sections); টাকা, পয়সা,
শতাংশ (typography). Relative-time templates (`{count} ঘণ্টা
আগে` pattern) are per-component keys using these units.

## 7. String inventory and honest coverage

Coverage states: **drafted** = keyed en/bn table exists in the
spec (still unreviewed); **prose** = Bangla strings exist without
keys; **missing** = English templates specified, Bangla owed.
Nothing is "done": reviewed count library-wide is zero until a
speaker signs the manifest.

| Family (specs) | Key groups owed | Bangla state |
|---|---|---|
| Foundations/common (typography 11, buttons, badges-chips, inputs) | `common.price.*.name` (11), `common.rating/count/qty/countdown/otp/page/phone.*.name` (9), `common.action.*` (close, save, retry, undo...), kind words, theme labels | drafted: typography 19 rows, colour-dark 4; prose: buttons 3; missing: badges-chips naming templates, inputs error-code copy |
| Navigation/discovery (header, category rail, breadcrumb, bottom nav, footer, search, filter, sort, pagination, flash-sale, promo, results pattern) | nav labels + badge names, category labels (21 cat- keys), breadcrumb overflow, search states/suggestions, filter groups, sort options, pagination (12), countdown states/units, promo claims/disclosures | drafted: category 35 rows, promo 41, flash-sale 18, footer 25; prose: pagination 12, breadcrumb example; drafted here: nav short labels 6.6; missing: header, search, filter, sort, results pattern |
| Product (card, price-tag, rating, gallery, media-viewer, variant, stepper, seller, review, qa, stock, wishlist) | price names (shared common), rating summary/histogram, gallery position/disclosure, variant states, stepper names, seller metrics, review/qa disclosure + helpful, stock states, wishlist states | drafted: price-tag 25, seller 45; prose: media-viewer 7, stepper 4; missing: card, rating, gallery, variant, review, qa, stock, wishlist |
| Cart/checkout (line item, drawer, coupon, voucher wallet, price summary, free-delivery, delivery options, address, phone, payment, otp, checkout bars) | cart states/totals, coupon states/reasons, summary ledger rows, free-delivery progress, delivery methods/reasons, address fields/errors, phone errors, payment methods/fees, otp states/errors, place-order amount templates | drafted: checkout 35, price-summary 29; prose: cart-drawer 6; missing: line item, coupon, wallet, free-delivery, delivery options, address (dataset aside), phone, payment, otp |
| Feedback/trust/order (toast, notification, skeleton, empty, error summary/alert, timeline, lookup, slot picker, return/refund, trust, compare, newsletter) | toast kinds/actions, notification filters/sections, loading escalation, empty kind+reason matrix, error headings/money effects, order statuses/exceptions, slot states, return claim parts/refund clocks, trust claim line/kinds, compare labels, consent/decline set | drafted: trust 26, toast 9, skeleton 5; prose: notification, newsletter; drafted here: decline set 6.4, banned list 6.5; missing: empty matrix, error, timeline, lookup, slots, return/refund, compare |
| Showcase shell (shell/IA, home, index, detail, foundations, patterns, demo data, toggles, docs search, responsive) | chrome, nav groups, toggle labels/hints/coverage line, index taxonomy/status words, detail section labels, search states, unknown-route, footer | drafted: index 12 rows, type specimens; missing: shell chrome proper, home, detail, toggles copy, docs search — and shell is build-gated complete (3.6), so this is the largest single debt |

Accessible-name templates are part of the inventory, not an
afterthought: typography section 11 (20 templates) is adopted as
`common.*.name` keys, extended per component by badge names
(6.6), stepper increase/decrease/remove composed with item name
(quantity-stepper prose drafts), gallery position
(`{total}টি ছবির মধ্যে {index} নম্বর ছবি` draft, review
required), media-viewer controls (prose drafts delivered),
filter-chip remove (`{group}: {value} সরান` draft, review
required), sort current (`{option} অনুযায়ী সাজানো` draft,
review required), toast dismiss (delivered `বন্ধ করুন:
{title}`), countdown remaining (typography draft). Every
icon-only control's name is a catalog key; an icon key without a
name key in both locales fails extraction review.

Honest totals: about 324 keyed draft rows plus about 70 prose
draft strings exist against an owed inventory that Phase 3
extraction will count exactly from English tables. Until that
count exists, no coverage percentage may be quoted. The manifest
generates the first true denominator; this spec refuses to invent
one.

## 8. Length, truncation, mixed script

### 8.1 Length budget

Bangla templates budget **+35% grapheme clusters** over English
per key (CI check 5.8), measured on grapheme clusters
(`Intl.Segmenter`), placeholders counted at a fixed 4 clusters
each so figure width does not distort copy length. Rationale:
Bangla commerce copy with polite imperatives and classifiers
runs longer than terse English labels; +35% is the design
allowance layouts must absorb by wrapping/growing (typography
4.4 reserved boxes, buttons grow to 2 lines), never by shrinking
type below floors. Exemptions, recorded per key in the manifest:
short nav labels and chip/tab labels (absolute fit tests govern
instead, 6.6), single-word kind labels where Bangla is naturally
longer (fit test governs), legal/disclosure prose (wraps fully,
no budget). A key over budget with no exemption fails CI; the
fix is shorter Bangla or a ratified exemption.

### 8.2 Truncation

Typography section 9 is binding and restated as catalog law:
CSS ellipsis/line-clamp preferred (grapheme-safe by construction);
JS truncation only via `Intl.Segmenter` grapheme boundaries,
never `slice`/`substring`/length cuts (validator failure);
ellipsis is U+2026 from CSS, never appended to the string; full
string stays in DOM and accessible name; `title` never sole
carrier. Per-surface rules (product name 2-line clamp, button
never ellipsis, chip never cut, address never truncated, badge
`99+` visual with exact spoken count) stand as specified there.
Catalog consequence: templates are authored whole at full length;
no "short version" key exists unless a surface spec names one
(nav short labels are the ratified example).

### 8.3 Mixed-script rules

- Proper nouns stay as authored: brand names, shop names, seller
  names, provider names (mobile banking, courier), campaign
  names. A Latin brand inside Bangla copy keeps Latin script,
  bidi-isolated, no Latin display treatment (typography 6.2).
- Code and IDs stay Latin: order IDs, voucher codes, SKUs, OTP
  digits, phone numbers, postal codes, email, URLs — LTR islands
  where direction requires, digits Latin regardless of numerals
  axis (money/code class, toggles 5.2).
- Abbreviations: AI stays "AI" (media-viewer precedent:
  `এই ছবিটি AI দিয়ে তৈরি।` draft); COD and OTP spelled out in
  Bangla at first use per surface, Latin abbreviation after;
  MRP visual stays Latin, accessible name এমআরপি (typography
  draft). Reviewer ratifies each.
- Numerals inside Bangla templates follow the numerals axis and
  class rules, never the translator's habit: a draft written
  with Bengali digits (seller-card ২৪ ঘণ্টা, toast ১০ সেকেন্ড)
  is a prose-class example, not a hardcoded digit choice;
  Phase 3 templates carry `{count}` and formatting decides.
  Drafts that hardcode digits in template text are normalised
  to placeholders during extraction.
- Punctuation: Bangla danda (U+0964) ends Bangla sentences in prose
  templates (footer claim line precedent); full stop in short
  labels follows reviewer ruling per key. Latin punctuation
  inside placeholders (grouping commas, decimal point) follows
  money grammar in both numeral systems.
- Zero-width joiner/non-joiner in host Bangla pass through
  untouched (typography 9.4); catalog values use them only where
  correct spelling requires, reviewer-verified.
- No letter-spacing, no uppercase transform, no italic on Bangla
  (typography 4-6); emphasis is weight 400 to 700.

## 9. Conflicts and the side taken

- **C1. Override tier order.** Phase 1 and most specs: strings
  catalog, then label attributes. Empty-state conflict 8: label
  attributes first. **Side: label attributes win** (3.4). An
  instance override that loses to a central catalog is a trap;
  Phase 1's list reads as tier enumeration, not precedence proof.
  Audit 97 ratifies; appliers implement 3.4 order everywhere.
- **C2. Numeral default wording.** Typography 2.3 ("Bengali
  digits for prose counts and dates when the host selects
  numerals=beng") vs toggles 5.2 (Default: prose follows
  language). **Side: toggles.** Default resolves per class;
  explicit latn/beng overrides both classes. Typography 2.3 is
  read as describing the beng selection, not the default.
- **C3. Decline set size.** Newsletter: one Bangla phrase, second
  polite form banned as apology framing. Parity law: five
  English labels need five Bangla. **Side: parity** (6.4 drafts
  the full set); reviewer may shrink English instead.
- **C4. Banned vocabulary undelivered.** Trust 3.2 defers Bangla
  equivalents to "the strings catalog review"; batch 6 leaves it
  open. **Side: drafted here as scan data** (6.5), reviewer
  completes variants; appliers invent none in code.
- **C5. Subtotal term.** Cart-drawer সাবটোটাল vs price-summary
  উপমোট. **Side: উপমোট** (glossary 6.1); transliteration of a
  ledger term beside মোট invites misreading. Reviewer confirms.
- **C6. Free-delivery word order.** Typography ডেলিভারি ফ্রি vs
  promo-banner ফ্রি ডেলিভারি. **Side: ফ্রি ডেলিভারি** as the
  noun phrase; typography accessible-name template updates to
  match at extraction. Reviewer confirms.
- **C7. Duplicate tables.** Price accessible names exist in both
  typography 11 and price-tag; claim line/kinds in both footer
  and trust. **Side: one canonical key set** (`common.price.*`,
  `common.claim.*`), replicated with drift hash (3.1); spec
  tables become illustrations of the canonical keys.
- **C8. Badge digits vs numerals axis.** Mobile-bottom-nav:
  visual badge Latin always, spoken count follows numerals axis.
  Toggles 5.2 puts badge counts in money/code class (Latin under
  Default). **Side: both, as written** — visual Latin tabular
  always; spoken exact count follows the axis, which under
  Default is also Latin, so they agree unless host forces beng.
  Recorded so nobody "fixes" one side alone.
- **C9. Category labels.** Icons-category-a headings vs
  category-rail-menu table (same 21 labels, rail carries keys).
  **Side: rail table canonical**; icon specs reference it.
- **C10. Byte budget vs Bangla completeness.** Delivery-family
  specs name catalog defaults first trim candidate; completeness
  gate forbids partial tables. **Side: trim copy, then whole
  Bangla table to absent** (3.1); partial or honesty-line trims
  are banned. A component shipping English-only with labelled
  fallback beats one shipping draft Bangla.
- **C11. Shell vs component strictness.** Toggles gate shell
  chrome complete-or-red, components may lag labelled.
  **Side: ratified as-is** (3.6-3.7); library Bangla claims
  still require every component reviewed.
- **C12. Hardcoded digits in drafts.** Several drafted templates
  embed Bengali digits (২৪, ১০০, ১০). **Side: normalise to
  placeholders** (8.3); digit system is formatting, not copy.

## 10. Audit seat 97 ratifications owed

1. Tier order C1 and key-normalisation list (4.1) as final.
2. Decline set 6.4 (including No-thanks ruling) and banned-list
   6.5 completeness, with reviewer variants.
3. Short nav labels 6.6 fit at 320px/five slots/12px, proven by
   fixture, or shortened replacements.
4. Glossary loanword choices (কার্ট/চেকআউট/রিফান্ড/ফিল্টার),
   subtotal C5, free-delivery C6, wishlist short form, phone
   term, register term — each confirmed or replaced by reviewer.
5. Date mechanism (catalog month/weekday vs Intl) per 4.4, one
   mechanism library-wide.
6. Manifest path and schema (3.6), extraction marker format
   (3.2), exempt-key list with reasons (5.5, 6.5 specimen).
7. Length-budget exemption list (8.1) initial contents.
8. Coverage denominator from first extraction; no percentage
   quoted before it exists (section 7).
9. Speaker-review process itself: who reviews, in-context
   fixtures per component, sign-off recording in manifest.
   Without this, every Bangla table stays unreviewed and
   Bangla mode ships labelled English — honest, but the program
   must say so.

## 11. Measurable acceptance checks

Phase 3 / CI, each pass/fail with named evidence:

- **A1.** Extraction succeeds on every component file; exactly
  one marked defaults table each; hardcoded-string lint clean
  outside allowlist.
- **A2.** Key parity en/bn exact per component or bn absent;
  zero partial tables.
- **A3.** Placeholder-set parity 100% of keys; host-override
  rejection fixture (wrong placeholder set) renders default.
- **A4.** Plural categories match Intl.PluralRules probe for en
  and bn; count fixtures at 0 (empty-state key), 1, 2, 100
  render correct whole templates both locales.
- **A5.** Script check: zero bn values without Bengali letters
  outside exempt list; zero en values containing Bengali script.
- **A6.** Banned-vocabulary scan rejects every English list entry
  and every Bangla scan entry (6.5) in catalog values and demo
  data, including ১০০% digit-folded and punctuation-evaded
  variants; runtime/validator lists hash-identical.
- **A7.** Decline keys resolve only to closed sets (6.4) in both
  locales; confirmshaming fixtures rejected.
- **A8.** Length budget: every non-exempt key bn graphemes at
  most 1.35x en; exemption list matches manifest exactly.
- **A9.** Nav fixture: five drafted labels at 320px, 12px,
  reserved 18px box, no shrink/wrap/drop/ellipsis; bar height
  identical en/bn.
- **A10.** Review gate: unreviewed component in Bangla mode
  renders English with lang=en (showcase marker present, one
  per block); reviewed component renders Bangla with lang=bn;
  manifest/constant disagreement fails CI.
- **A11.** Coverage counts on showcase panel and localisation
  page equal manifest-computed values on fixture routes;
  unreviewed counted untranslated; exempt categories excluded.
- **A12.** Drift hash: replicated common.* entries byte-identical
  across all consuming files.
- **A13.** Fallback honesty: missing placeholder value renders
  pending/absent state, never raw placeholder, empty figure, or
  fabricated amount, in both locales.
- **A14.** Mixed-script fixtures: Latin brand in Bangla template,
  Bangla name in English UI, COD/OTP first-use spelling, ID and
  phone Latin digits under numerals=beng, bidi isolation intact
  in RTL test mode.
- **A15.** Truncation fixtures: conjunct-heavy Bangla names clamp
  without split glyphs; accessible name carries full string;
  no slice/substring on display strings in source (lint).
- **A16.** Zero emoji codepoints in catalog values, fixtures,
  demo data, and this spec.
- **A17.** Locale resolution chain fixtures: attribute beats
  ancestor lang beats document lang beats English; numerals axis
  independent in all four language/numeral combinations.
- **A18.** Release claim check: any Bangla-support claim in
  README/showcase/release notes lists only components whose
  manifest status is reviewed; claim absent otherwise.

## 12. Closing statement

The catalog machinery above is buildable in Phase 3 without
further design decisions except audit 97's ratifications. The
Bangla language content is not finished and must not be
presented as finished: **every Bangla string in this spec and in
all Phase 2 specs requires native-speaker review in context
before Phase 3 ships it to buyers.** Until that review is
recorded in the manifest, Bangla mode honestly shows labelled
English fallback, coverage counts unreviewed as untranslated,
and no Bangla-support claim is made.
