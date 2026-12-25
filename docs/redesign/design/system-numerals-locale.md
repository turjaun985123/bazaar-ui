# Numerals and locale system

Designer seat 87 of 100, BazaarUI redesign Phase 2. This spec owns how
every number, amount, count, date, and time in the library is resolved,
formatted, entered, and spoken. It is the system spec behind
`typography.md` sections 2, 7.3-7.4, and 11 (tabular handling, taka
span, accessible-name templates), `component-price-tag.md` sections 2,
4, and 9 (money grammar), `showcase-foundations-type-spacing.md`
section 4 (numeral specimens), and `showcase-global-toggles.md`
section 5 (Default / Latin / Bengali). Where those specs state a rule,
this spec does not restate it for decoration; it fixes the mechanism
that makes the rule identical in all 32 single files and in every
proposed component that renders a number.

Binding inputs: Phase 1 taka directive (integer poisha, lakh grouping
always, never `en-BD`, symbol prefix no space, whole taka no decimals
else two, column decimal consistency, floored percent, no compact
money), Bangla i18n directive (locale resolution attribute, ancestor
`lang`, document `lang`, English; language and numerals decoupled;
Bengali digits normalised on input, ASCII emitted; dates ISO instants
or plain calendar dates rendered in Asia/Dhaka), and RTL directive
(logical properties, bidi isolation for every amount, percent, range,
phone, OTP, and ID; OTP group stays LTR by design).

Zero emoji. No external fonts, libraries, locale data files, or
network anything. All formatting is computed in-component from integer
or ISO input by the replicated pattern in section 8. The only platform
services used are `Intl.PluralRules` (plural category) and
`Intl.DateTimeFormat` with `timeZone: "Asia/Dhaka"` used solely to
obtain civil date/time parts for an instant (section 9.2); neither
ever produces a rendered string directly.

## 1. Scope and non-claims

Claimed, and therefore testable:

- Two languages: English (`en`) and Bangla (`bn`).
- Two numeral systems: Latin digits (`latn`, 0-9) and Bengali digits
  (`beng`, U+09E6-U+09EF).
- One currency: Bangladeshi taka, integer poisha, lakh grouping.
- One timezone for rendering instants: Asia/Dhaka.
- One calendar: Gregorian, for every rendered date.
- Direction readiness: LTR rendering, RTL mirroring by logical
  properties with numeric internals held LTR (section 4).

Explicitly NOT claimed. A host, reviewer, or applier must not read any
of these into the system, and marketing copy must not imply them:

- No third language. There is no Arabic, Urdu, Hindi, or Chakma
  catalog, and no string table slot reserved for one in v1.
- No regional variant distinction. `bn-BD` and `bn-IN` resolve to the
  same `bn` catalog; `en-BD`, `en-GB`, and `en-US` resolve to the same
  `en` catalog. In particular `en-BD` grouping (western 3-3-3 in some
  runtimes) is never used for anything (section 6.1).
- No second currency, no currency attribute, no conversion. A future
  currency is a new spec, not a string prop (price-tag section 2.2).
- No Bangla calendar date, no Hijri date, no fiscal-year date. Eid and
  other lunar or festival dates are host-supplied Gregorian dates,
  flagged expected where the host calendar requires it (Phase 1
  flash-sale directive); components hold no festival calendar.
- No RTL locale. `dir="rtl"` is a readiness and test mode: layout
  mirrors, strings stay in the resolved `en`/`bn` catalog, numerals
  stay in the resolved system. It does not make the library
  Arabic- or Urdu-ready, and the showcase labels it a test mode
  (global-toggles section 6).
- No Arabic-Indic (U+0660-U+0669) or Extended Arabic-Indic
  (U+06F0-U+06F9) digit display. Those digits are accepted and folded
  on input only (section 7.2), because a buyer may paste them; they
  are never rendered.
- No locale detection. Nothing reads `navigator.language`, IP
  geolocation, the device timezone, or `Accept-Language` to choose a
  language, numeral system, or direction (global-toggles conflict C2,
  side taken there and held here). The host declares; the library
  resolves what was declared.
- No number words. Amounts and counts are rendered and spoken as
  digits with spelled unit words, never as "one lakh twenty-five
  thousand" (section 7.4).

## 2. Locale resolution

### 2.1 The chain

Every component resolves its language exactly once per render input
change, in this order, first valid value wins:

| Tier | Source | Notes |
| --- | --- | --- |
| 1 | `locale` attribute (or `locale` property) on the component element | The canonical per-component override. |
| 2 | Nearest ancestor `lang` attribute, including `lang` set on the component element itself | The host-page declaration. This is the "host" tier: a host that sets `<html lang="bn">` or wraps a section in `<div lang="bn">` has declared for everything inside. |
| 3 | Document `lang` (`document.documentElement`) | Reached only when no nearer ancestor declares; listed separately because tier 2 search that stops at a shadow boundary must still consult the document. |
| 4 | `en` | The default. English is the built-in catalog and the fallback for every missing string. |

Rules:

- `locale` is the canonical attribute name library-wide. `lang` is
  never a component API attribute; it is the standard HTML declaration
  the chain reads at tiers 2-3. The showcase stamps both on mount
  points as an interim measure (global-toggles conflict C10); Phase 3
  appliers implement `locale` only, and the showcase drops the `lang`
  stamp on mount points in the same change that lands `locale`
  support, keeping `lang` on its own document and chrome.
- A value is valid if, after trimming, lower-casing, and taking the
  primary subtag before `-` or `_`, it is `en` or `bn`. So `bn`,
  `bn-BD`, `BN-bd`, and `bn_BD` all resolve to `bn`; `en`, `en-BD`,
  and `en-US` resolve to `en`. Script and region subtags are ignored,
  never honoured as a different catalog (section 1).
- An invalid value (`fr`, `bnx`, empty string, a number, an object)
  does not resolve and does not throw: resolution falls through to
  the next tier, exactly as if the attribute were absent. An invalid
  `locale="fr"` inside a `lang="bn"` page renders Bangla, not English
  and not French. This matches the Phase 1 API grammar: invalid
  renders as absent, never as an invented default choice.
- Resolution is reactive to the component's own `locale` and
  `numerals` attributes and properties: changing either re-renders
  strings and digits in place, preserving focus, scroll, and live
  regions (Phase 1 no-full-rerender rule). Ancestor `lang` changes
  after connect are not observed: no component installs a
  MutationObserver on its ancestors (32 observers on one page is a
  performance and leak hazard for a case the host controls better).
  A host that flips page language at runtime sets `locale` on the
  components it flips, or remounts them; the showcase does the former.
  This is a documented host obligation, not a silent gap.
- The resolved language is set as `lang` on the component's root
  container inside the shadow tree, so screen readers switch voice
  and `:lang(bn)` line-height rules apply (typography sections 4, 6).
  Host content slotted into the component keeps whatever `lang` the
  host gave it; components never rewrite slotted nodes.
- String selection follows the Phase 1 tiers: host `strings` catalog
  property, then label attributes, then built-in English defaults.
  A missing Bangla string falls back to the English string for that
  key only, and the showcase coverage count counts it as untranslated
  (global-toggles section 4); a component never renders a key name,
  an empty label, or a machine-guessed translation. Every Bangla
  string in this spec is a draft for Bangla-speaker review before
  shipping, per Phase 1; the templates and placeholders are fixed,
  the wording is not final until reviewed.

### 2.2 What language controls, and what it does not

Language (`en`/`bn`) controls: catalog strings, `lang` on the root,
Bangla line-height table, letter-spacing and uppercase resets
(typography section 6), plural category via
`Intl.PluralRules(resolvedLocale)`, weekday and month names, meridiem
words, and the prose-class numeral default (section 5). Language does
not control: digit glyphs beyond that default, grouping, decimal
separator, currency, date field order, timezone, or direction. A
Bangla page with Latin price digits and an English page with Bengali
prose digits are both normal states, not errors.

## 3. Numerals resolution: language and digits decoupled

The `numerals` attribute is an enum, `latn | beng`, presentational
only. Absence is meaningful and is the resting state: it selects the
per-surface-class defaults of section 5. There is no `numerals=
"default"` value in the component API; Default is absence, exactly as
the showcase toggle encodes it (absent in URL and storage, attribute
removed from mount points). An invalid `numerals` value is treated as
absent. Changing `numerals` changes digit glyphs and nothing else:
no words, no grouping, no separators, no date format, no layout
geometry beyond glyph width inside reserved boxes (typography
section 2.3).

Resolution per rendered number, given the component's resolved
language and `numerals` attribute:

1. Class C (code and identity, section 5.1) always renders `latn`,
   whatever `numerals` says. There is no override.
2. An explicit `numerals="latn"` or `numerals="beng"` renders every
   class M and class P number in that system.
3. Absent `numerals`: class M renders `latn`; class P renders `beng`
   when language is `bn`, `latn` when language is `en`.

There is no per-surface `numerals` attribute in v1. The host's unit of
choice is the component (set `numerals` on the price-tag, leave it off
the review list), and the class defaults are the library's unit of
judgement. A host that wants Bengali prices and Latin prose counts on
one page sets `numerals="beng"` on the price components only; that is
supported today by composition and needs no new API.

## 4. Direction resolution

Direction is resolved independently of language and numerals:

| Tier | Source |
| --- | --- |
| 1 | `dir` attribute on the component element, if `ltr` or `rtl` |
| 2 | Nearest ancestor `dir`, including the document element |
| 3 | `ltr` |

- `dir="auto"` is not supported as a component input: it is invalid
  for this chain and falls through, because first-strong-character
  detection on a component whose content is mostly prices and codes
  would flip layout on a product name. Hosts declare direction.
- Direction is never inferred from language. `bn` and `en` are both
  LTR; selecting Bangla never sets `dir`, and setting `dir="rtl"`
  never changes language or numerals.
- Layout mirrors by logical properties only (Phase 1 RTL directive;
  physical-property inventory and CI grep owned by the RTL readiness
  work). This spec owns the numeric internals:
  - Every amount, percent, range, phone number, OTP group, and ID is
    bidi-isolated (`unicode-bidi: isolate`, or a `<bdi>` element) and
    internally LTR: taka glyph, figures, grouping commas, decimal
    point, and poisha keep their order inside the isolate in both
    directions. The amount span carries `direction: ltr` explicitly
    so a future logical-property refactor cannot reorder it.
  - The taka glyph never mirrors. The percent sign stays after the
    digits inside the isolate. A range reads minimum then maximum in
    logical order, dash between two isolates. The minus sign (U+2212)
    stays on the figure side, inside the reserved sign slot.
  - Amount columns sit at inline-end and use `text-align: end` in
    both directions; never physical left/right.
  - OTP boxes, the phone value row, and code inputs are `dir="ltr"`
    islands unconditionally (otp-verification section 13, phone-field
    section 12.4), including in an RTL page, because the sequence
    being matched against an SMS or a dialler is LTR.
  - Dates and times are prose: the whole date phrase follows page
    direction as a template, with the digit runs isolated. Weekday
    and month words come from the language catalog, so an RTL test
    page shows English or Bangla date words mirrored, which is the
    honest limit of the test mode.
- Directional icons flip per the icon registry (cart flips, per
  design-integration ruling R1; search, heart, star, check, and
  payment marks never flip). No numeral, separator, or currency glyph
  is an icon and none flips.

## 5. Surface classes and the per-surface default table

### 5.1 The three classes

Every number the library renders belongs to exactly one class. The
class is a property of the surface, fixed by this spec, never chosen
by the host per render.

- **Class M, money and measured figures.** Numbers a buyer reads as a
  quantity in a figure context: amounts, percents, quantities,
  ratings, badge counts, page numbers, countdown segments,
  measurements. Default Latin, because Bangladeshi commerce writes
  prices and figures in Latin digits even inside Bangla text, and
  because figure columns need the tabular Latin faces. Explicit
  `numerals` flips the whole class.
- **Class P, prose numbers.** Numbers inside sentences and headings:
  counts with a count noun, dates, times. Default follows language:
  Bengali digits in Bangla prose, Latin in English prose, because a
  Bengali digit inside a Bangla sentence is the natural written form
  and a Latin digit there reads as a foreign insertion. Explicit
  `numerals` flips the whole class.
- **Class C, code and identity.** Digit sequences a buyer matches
  character-for-character against an external artifact: the SMS OTP,
  the phone number they dial or read to a rider, the order or
  tracking ID they quote to support, the coupon code they type.
  Always Latin, in every language, under every toggle state, because
  converting the glyphs breaks the match the number exists for. The
  phone-field spec already rules Latin regardless of locale; this
  spec generalises that ruling to the class and holds it against the
  explicit-Bengali toggle (conflict N1).

The showcase toggle maps onto the classes without remainder:
Default is absence (M Latin, P follows language, C Latin); Latin
digits is `numerals="latn"` (M and P Latin, C Latin); Bengali digits
is `numerals="beng"` (M and P Bengali, C Latin). The toggle's status
line must say so honestly: under Bengali, "All amounts and counts use
Bengali digits. Codes, phone numbers, and IDs stay in Latin digits."
The global-toggles wording "All numbers, including prices, use
Bengali digits" is superseded by this spec (conflict N1), because it
promises an OTP conversion the library must not perform.

Developer instrumentation is class C by the same reasoning:
event-log sequence numbers, byte figures inside code blocks, build
SHAs, and version numbers are identifiers being inspected, not
amounts being read (global-toggles section 5.2). A byte readout in
prose chrome is class P; the same figure inside a code block is C.

### 5.2 Per-surface table (normative)

Default columns show the rendered system with `numerals` absent.
Explicit columns show `numerals="latn"` / `numerals="beng"`.

| Surface | Class | Default, `en` | Default, `bn` | Explicit latn | Explicit beng |
| --- | --- | --- | --- | --- | --- |
| Price, reference price, save amount | M | latn | latn | latn | beng |
| Totals, subtotal, fee, delivery charge rows | M | latn | latn | latn | beng |
| Percent chip, save-line percent | M | latn | latn | latn | beng |
| EMI instalment and total payable | M | latn | latn | latn | beng |
| Unit price (per kg / 100 g / piece) | M | latn | latn | latn | beng |
| Coupon / voucher value, cap, minimum spend | M | latn | latn | latn | beng |
| Free-delivery threshold and remaining amount | M | latn | latn | latn | beng |
| Quantity stepper value, cart line quantity | M | latn | latn | latn | beng |
| Rating numeral (4.5), aspect numeral | M | latn | latn | latn | beng |
| Histogram percent and row count | M | latn | latn | latn | beng |
| Seller metric percent (response, dispatch) | M | latn | latn | latn | beng |
| Badge count (cart, wishlist, bell) | M | latn | latn | latn | beng |
| Page number, pagination range figures | M | latn | latn | latn | beng |
| Countdown segments (days, hh, mm, ss) | M | latn | latn | latn | beng |
| Measurement in a spec table (size, weight, capacity) | M | latn | latn | latn | beng |
| Result count, component count, group count in a heading | P | latn | beng | latn | beng |
| Review count, Q&A count, helpful count (with noun) | P | latn | beng | latn | beng |
| Stock sentence count ("Only 3 left") | P | latn | beng | latn | beng |
| Sold / allocated counts in a progress sentence | P | latn | beng | latn | beng |
| Date (day, year figures) | P | latn | beng | latn | beng |
| Time of day (hour, minute figures) | P | latn | beng | latn | beng |
| Relative gloss count ("in 3 days", "2 hours ago") | P | latn | beng | latn | beng |
| Distance in a sentence ("2.5 km away") | P | latn | beng | latn | beng |
| OTP digits, entered or displayed | C | latn | latn | latn | latn |
| Phone number, masked or full, any grouping | C | latn | latn | latn | latn |
| Order ID, tracking ID, parcel ID | C | latn | latn | latn | latn |
| Coupon / voucher code characters | C | latn | latn | latn | latn |
| Postal code | C | latn | latn | latn | latn |
| SKU, model number, variant code | C | latn | latn | latn | latn |
| Version, SHA, event sequence, code-block figures | C | latn | latn | latn | latn |

Classification edge cases, decided so appliers do not re-decide:

- A count with its noun in a sentence is P even when the same count
  is M in a badge. "3 items in cart" in prose follows language; the
  cart badge `3` is M. The accessible name of the badge is a sentence
  and follows the badge's visible system, not P, because the name
  must match the visible text (section 7.4); the class of a name is
  the class of the surface it names.
- The review count beside a rating numeral, e.g. `4.5 (1,234)`, is P:
  it is a count of reviews with the noun elided, and under Default
  Bangla it renders Bengali beside a Latin rating. That mixture is
  the ratified default working as designed, not a bug; a host that
  dislikes it sets `numerals` explicitly. The histogram row count is
  M, not P, because the histogram is a figure table and its percent
  and count must never mix systems (rating-stars-summary section
  14.2).
- Countdown segments are M, not C: a countdown is read as a quantity
  of time, matched against nothing external, and an explicit Bengali
  choice may flip it. The absolute end date/time beside it is P.
- A date inside a deadline sentence is P; the same date in a
  data table cell is still P. Dates never become M by placement.
- Money inside a sentence ("You save 350 taka on this order" as
  prose) is still M. Class follows what the number is, not the
  typography around it; money is M everywhere.
- Host-supplied free text (product names, review bodies, addresses)
  is never re-digitised. A seller who typed Bengali digits in a
  product name keeps them under every toggle state. The classes
  govern numbers the component formats from numeric input, only.

## 6. Number formatting

### 6.1 Lakh grouping, the only grouping

Grouping is lakh grouping (the Indian system as used in Bangladesh):
the last three digits form the first group, then groups of two.
`999` renders `999`; `1000` renders `1,000`; `99999` renders
`99,999`; `100000` renders `1,00,000`; `124999` renders `1,24,999`;
`1234567` renders `12,34,567`; `10000000` renders `1,00,00,000`.
Grouping continues by twos without limit: there is no crore
abbreviation, no compact form, and no magnitude at which grouping
stops (no compact money, Phase 1; the same ban applies to counts).

- The algorithm is fixed string manipulation in the replicated
  snippet (section 8). `Intl.NumberFormat` is banned for rendered
  output in every locale argument: `en-BD` groups western in current
  runtimes, `bn-BD` forces Bengali digits and would defeat the
  numerals axis, `en-IN` happens to group correctly today but makes
  output depend on runtime locale data the library does not control.
  `Number.prototype.toLocaleString` is banned for the same reason.
  Output must be byte-identical in every browser, every `lang`, and
  every host page locale.
- Grouping separators are the ASCII comma U+002C in both numeral
  systems. The decimal separator is the full stop U+002E in both
  systems. Neither is localised, ever: `১,২৪,৯৯৯.৫০` keeps the same
  comma and point as `1,24,999.50`.
- Grouping applies to the integer part of money, to counts of 1000
  and above, to page numbers, and to the integer part of a
  measurement. It never applies inside class C sequences (phone
  grouping is the phone spec's 4-6 display grouping, a different
  rule; IDs and OTPs are ungrouped), never to years (2026, never
  2,026), never to countdown segments (zero-padded, ungrouped), and
  never to the poisha fraction.
- Negative figures group the absolute value; the minus sign U+2212
  sits in the reserved sign slot (typography section 7.4), never a
  hyphen-minus in rendered output.

### 6.2 Money: integer poisha in, taka span out

Money input is an integer count of poisha (100 poisha = 1 taka) in
attributes named with the `-poisha` suffix, matching
`^(0|[1-9][0-9]*)$` and parsing to a safe integer. Bengali digits,
decimal points, separators, signs, whitespace, and exponent notation
in an attribute are invalid machine data and render as absent
(price-tag section 2.1); digit folding is for human input fields
only (section 7). A value above `Number.MAX_SAFE_INTEGER` poisha is
invalid and renders unavailable, never a rounded approximation.

Rendering, from valid non-negative poisha `p`:

- Taka part is `floor(p / 100)`, lakh-grouped. Poisha part is
  `p mod 100`.
- Whole taka shows no decimals: `125000` poisha renders `1,250`.
  Non-zero poisha shows exactly two decimals: `125050` renders
  `1,250.50`; `75` renders `0.75`; `101` renders `1.01`. One decimal
  place never appears. The formatter never rounds: the input is
  already exact, so there is nothing to round.
- Column consistency: when the host declares a column carries poisha
  (`column-decimals`, price-tag section 2.2), every amount in that
  column shows two decimals including whole taka (`1,250.00`). The
  component does not inspect siblings; the host declares, because
  only the host knows the column.
- Zero is state-dependent, never a formatting shortcut. A price of
  zero is the free state with its reason, or unavailable; it never
  renders as a bare amount in a price surface. A ledger row of zero
  (delivery charge waived, discount of zero suppressed, due of zero
  after full prepayment) renders `0` or `0.00` under column
  decimals, because in a ledger zero is a real figure the buyer
  reconciles. Which surfaces are price surfaces and which are
  ledgers is owned by each component spec; the formatter renders
  what it is asked and the component decides whether to ask.
- Sign: money attributes are non-negative. The only signed money
  rendering is a ledger discount or credit row, host-signalled,
  rendered with U+2212 in the reserved sign slot, and a variant
  price delta with U+002B. The formatter takes an unsigned value;
  sign is presentation owned by the row.

Taka span anatomy (typography section 7.3, restated as the numeric
contract): the glyph U+09F3 lives in its own span, `aria-hidden`,
at 0.82em (1em where that would fall below the 0.6875rem floor),
`margin-inline-end: 0.06em`, baseline-aligned, no space character
between glyph and figures. The whole amount is one bidi-isolated,
`nowrap`, internally-LTR unit. The glyph is never part of the
formatted number string, never replaced by "Tk" or "BDT" in visual
text, and never mirrors in RTL. Copy-paste of a rendered amount
yields glyph plus figures with grouping, which is correct; the
accessible name spells the currency word instead (section 7.4).
Ranges render the symbol at both ends (`60 - 120` with the glyph
before each figure, en dash between isolates), because a range whose
second end lacks the symbol invites a misread of the unit.

### 6.3 Percent: floored, capped, never overstated

- Discount percent is `floor((reference - amount) * 100 / reference)`
  in exact integer arithmetic (BigInt in the snippet, so no operand
  size loses precision), derived only from a `lowest-30d` reference
  (price-tag section 4). Flooring is adversarial to the seller: the
  displayed percent never overstates the saving. Cap is 99; a floored
  0 is never printed; card chips suppress below 5; detail save lines
  join the percent only at 1 or above. Those gates are price-tag's;
  the arithmetic is this spec's and is identical wherever a saving
  percent appears (coupon percent, voucher percent, free-delivery
  progress is a ratio bar, not a percent claim, and prints no
  percent at all).
- Rendering: integer digits, no decimal, no space before `%`
  (U+0025 in both numeral systems; there is no distinct Bengali
  percent glyph in the system faces, and inventing one from a
  fallback face would break the tabular column). Chip copy is
  `{pct}% off` with the word from the catalog; the minus sign does
  not appear on chips (conflict N3). A signed percent in a ledger or
  metric row carries U+2212 in the sign slot like money.
- Other percents follow the honesty direction of their claim.
  Seller metrics round adversarial to the seller and never print 100
  or 0 at small samples (Phase 1 seller-metrics directive). Histogram
  integer percents use largest-remainder so they sum to 100, with
  honest less-than-1 and greater-than-99 forms (rating spec). A fee
  or charge percent supplied by the host renders exactly as supplied
  (one decimal permitted where the host rate has one); the component
  never floors a charge the buyer pays, because flooring a cost
  understates it in the seller's favour, the mirror image of the
  discount rule.
- A percent is never rendered without its basis nearby: the reference
  figure and label for a discount, the cap and realised amount for a
  coupon, the denominator and window for a metric. A bare percent is
  a claim without evidence and does not render.

### 6.4 Counts, ratings, quantities, measurements

- Counts are exact integers, lakh-grouped from 1000, never compacted
  (`1,23,456 reviews`, never `1.2 lakh` or `123k`). Approximate
  counts are a host data state, labelled as approximate in words and
  disabling exact affordances (Phase 1 pagination directive); the
  formatter does not create approximation by rounding.
- Badge counts cap visually at `99+`; the accessible name speaks the
  exact count. A badge count of zero renders no badge, unless the
  component spec defines a zero state; absence of a count attribute
  means unknown and renders the dot or nothing per the badge
  grammar, never `0` invented from absence.
- Rating numerals render exactly one decimal (`4.5`, `5.0` only
  where the rating spec permits the uncapped value; the 4.9 cap and
  1.1 floor are rating-spec rules applied before formatting). The
  decimal separator is U+002E in both systems. Aspect numerals the
  same. A rating is never grouped and never integer-only: `4` and
  `4.0` are different claims about sample precision, and the library
  makes the one-decimal claim uniformly.
- Quantity values are integers, ungrouped below 1000, grouped above
  (a wholesale quantity of 1,00,000 is a real figure). The stepper
  value box reserves width by `ch` so a numerals flip moves no
  adjacent control.
- Measurements: the host supplies value and unit as structured data;
  the component formats the figure and appends the unit word or
  symbol from the catalog (`kg`, `g`, `cm`, `inch` per the variant
  spec's inch-first display with cm internal). One decimal maximum
  for distance and weight unless the host value carries more exact
  decimals, in which case it renders as supplied; the component
  converts nothing and rounds nothing. Unit price denominators are
  the closed set from the price-tag spec.
- Countdown segments are zero-padded to two digits (`02:04:09`),
  days unpadded and ungrouped, colon U+003A separator in both
  systems, tabular with reserved segment boxes. A countdown is a
  duration, never a clock time, and never carries a meridiem.

### 6.5 Digit mapping

Mapping is one-to-one by digit value: 0=U+09E6, 1=U+09E7, 2=U+09E8,
3=U+09E9, 4=U+09EA, 5=U+09EB, 6=U+09EC, 7=U+09ED, 8=U+09EE,
9=U+09EF. Conversion happens after grouping and decimal assembly, on
the finished ASCII string, so grouping logic exists exactly once and
cannot drift between systems. Separators, signs, the percent sign,
the colon, and the taka glyph are not digits and pass through
unchanged. Bengali digits are not guaranteed tabular in Noto Sans
Bengali or Hind Siliguri, so alignment never rests on digit width:
amount columns end-align, sign slots reserve `1ch`, fixed-slot
numerals reserve `min-width` in `ch` (typography section 2.3).
Slashed zero applies to Latin OTP and mono code surfaces only and
has no Bengali counterpart; class C being always Latin is what makes
that rule coherent.

## 7. Input: folding, canonical emission, and spoken numbers

### 7.1 Where folding applies

Digit folding is an input-field behaviour, never a display behaviour
and never an attribute behaviour. It applies in fields whose value is
a digit sequence: OTP, phone, postal code, quantity, amount or price
entry (showcase explorer, host price filters), and ID lookup. It does
not apply inside free text: names, addresses, search queries, and
review text keep the buyer's characters exactly as typed. Search
Bangla/Banglish folding is a separate retrieval normalisation owned
by the search spec and never rewrites the visible query.

### 7.2 The fold

On input, paste, and autofill, each character in these ranges folds
to its ASCII digit by value: Bengali U+09E6-U+09EF, Arabic-Indic
U+0660-U+0669, Extended Arabic-Indic U+06F0-U+06F9, fullwidth
U+FF10-U+FF19. Mixed systems in one entry (`0` then a Bengali 1 then
`7`) fold character by character and are accepted; a buyer switching
keyboards mid-number has not made an error. Folding is total and
silent: it never raises a validation error, never beeps, and never
moves the caret by more than the folded character's own width.

- Class C fields (OTP, phone, postal, ID) display the folded Latin
  digits live, caret-safe, because the display is the thing being
  matched against the SMS or the card. The emitted value and every
  event payload carry canonical ASCII only: E.164 for phone
  (`+8801...`), the bare digit string for OTP (emitted only on
  complete, per the event audit; change events carry length only),
  ASCII digits for postal and quantity.
- Amount and count entry fields accept folded digits, grouping
  commas in either lakh or western positions (the digits are
  unambiguous either way, and rejecting a correctly-valued amount
  for comma placement punishes the buyer for the library's own
  grouping lesson), one decimal point with at most two fraction
  digits, and an optional leading taka glyph. They echo as typed
  while editing and reformat on commit to the surface class system.
  More than two fraction digits is a validation error in words,
  never a silent round: poisha is the smallest unit and the
  component does not invent or discard fractions of it. The emitted
  value is integer poisha (amount) or integer count. A negative
  amount entry is invalid unless the field's spec defines a signed
  context; the minus sign is not folded, stripped, or forgiven.
- Quantity entry folds, strips grouping commas on commit, and emits
  the integer; empty reverts to the previous value (quantity-stepper
  directive), never to zero or one invented by the field.
- No field ever emits Bengali, Arabic-Indic, or fullwidth digits in
  a value, event, form submission, or URL. Canonical emission is
  ASCII, always, so host backends see one representation. Display
  is presentation; emission is data.

### 7.3 Validation wording

A digit-system difference is never a validation error, so no error
message mentions digit scripts. Errors name the actual rule (length,
prefix, range, fraction digits) with the structured codes from the
form-validation directive, in the resolved language, with any figure
inside the message formatted by its class. A phone error that quotes
the entered number quotes it in Latin digits, grouped as displayed,
bidi-isolated.

### 7.4 Accessible names: digits with spelled units

Spoken numbers follow typography section 11; this section fixes the
digit policy inside those templates.

- The accessible name uses digits, in the same numeral system as the
  visible text it names, with the same lakh grouping. Number words
  are banned for amounts and counts: a screen reader pronounces
  `1,24,999` correctly in either digit system, while a generated
  word form ("one lakh twenty-four thousand...") would need a
  Bangla number-word grammar the library does not claim, and would
  diverge from the visible figure the buyer is comparing against.
- What is spelled is the unit the glyphs abbreviate: taka and poisha
  (never decimals spoken: `1,250 taka 50 poisha`, and `0 taka 75
  poisha` for a sub-taka amount), percent, the rating scale ("out of
  5"), the count noun, the currency word once at the end of a range.
  Templates are whole strings with named placeholders; no fragment
  concatenation, so Bangla word order is the catalog's choice.
- Exactness: the name speaks the exact value where the visual caps
  or abbreviates (badge `99+` speaks the true count), the same
  floored percent that is displayed, poisha whenever non-zero, and
  the year whenever the visual omits it under section 9.4 (the name
  is not space-constrained and ambiguity costs more than brevity).
- Class C names speak digit sequences as grouped digits, never as a
  cardinal number: a phone number is spoken in its display groups, a
  masked number speaks the hidden-digit wording from the catalog
  rather than asterisks, an OTP box is labelled by position ("Digit
  1 of 6", digits, not ordinals in words), and the OTP code as a
  whole is never announced. An order ID is spoken as its characters;
  components do not insert spaces or hyphens into the name that are
  not in the ID.
- Where Latin digits sit inside a Bangla template under Default
  (a price in Bangla chrome), the visually-hidden template wraps the
  figure in a span with `lang="en"` so the screen reader does not
  apply Bangla pronunciation rules to Latin digits; the reverse
  wrap (`lang="bn"` around Bengali digits in an English template
  under explicit `beng`) applies symmetrically. The taka glyph span
  stays `aria-hidden`; the currency word comes from the template, so
  the glyph is never announced as a symbol name.
- Static text carries its name by content plus visually-hidden
  spans with the visual glyphs `aria-hidden`; `aria-label` is for
  controls and composite widgets. The same value is never spoken
  twice. Countdown and badge updates use polite regions at coarse
  boundaries, never assertive, never per second.

## 8. The replicated pattern: one snippet, copied, hash-checked

Single-file law: each component is one self-contained file with zero
dependencies, so there is no shared formatter module to import. The
formatter is a replicated pattern, like the button pattern block and
the icon bodies: one canonical text, copied verbatim into every file
that formats a number, with a hash drift check in CI. This resolves
showcase-foundations conflict C14: the showcase amount explorer
carries the same copied snippet (it is a page, not a component, but
the rule is identical) and never grows a second formatter or ships
pre-grouped strings.

### 8.1 Core snippet `bz-num v1` (normative text)

Every component that renders a class M, P, or C number, or accepts
numeric input, contains this block byte-for-byte between its markers.
Comments are part of the hashed text. No renaming, no reformatting,
no minification of the source copy, no partial adoption: a component
that needs only grouping still carries the whole block, because a
partial copy is how drift starts. A component that renders no number
must not carry the block; dead bytes fail the size budget review.

```js
/* bz-num v1: numerals/locale pattern, copy verbatim, hash-checked. */
const BZ_BENG = "০১২৩৪৫৬৭৮৯";
const bzDig = (s, sys) => sys === "beng"
  ? String(s).replace(/[0-9]/g, (d) => BZ_BENG[d]) : String(s);
const bzGroup = (s) => {
  s = String(s);
  if (s.length <= 3) return s;
  const tail = s.slice(-3);
  let head = s.slice(0, -3), out = "";
  while (head.length > 2) { out = "," + head.slice(-2) + out; head = head.slice(0, -2); }
  return head + out + "," + tail;
};
const bzMoney = (poisha, sys, colDecimals) => {
  const taka = Math.floor(poisha / 100), rest = poisha % 100;
  let s = bzGroup(taka);
  if (rest !== 0 || colDecimals) s += "." + String(rest).padStart(2, "0");
  return bzDig(s, sys);
};
const bzCount = (n, sys) => bzDig(bzGroup(n), sys);
const bzPct = (reference, amount) =>
  Math.min(99, Number((BigInt(reference) - BigInt(amount)) * 100n / BigInt(reference)));
const bzFold = (s) => String(s).replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (c) => {
  const n = c.codePointAt(0);
  const base = n >= 0x9E6 && n <= 0x9EF ? 0x9E6
    : n >= 0x660 && n <= 0x669 ? 0x660
    : n >= 0x6F0 && n <= 0x6F9 ? 0x6F0 : 0xFF10;
  return String(n - base);
});
const bzLocale = (el) => {
  const norm = (v) => {
    if (!v) return null;
    const p = String(v).trim().toLowerCase().split(/[-_]/)[0];
    return p === "bn" ? "bn" : p === "en" ? "en" : null;
  };
  return norm(el.getAttribute("locale"))
    || norm(el.closest("[lang]")?.getAttribute("lang"))
    || norm(document.documentElement.getAttribute("lang"))
    || "en";
};
const bzSys = (el, cls, locale) => {
  if (cls === "C") return "latn";
  const n = el.getAttribute("numerals");
  if (n === "latn" || n === "beng") return n;
  return cls === "P" && locale === "bn" ? "beng" : "latn";
};
/* /bz-num v1 */
```

Contract notes appliers must honour around the block:

- `bzMoney` and `bzPct` assume validated input: non-negative safe
  integer poisha, and for percent a `lowest-30d` reference greater
  than a positive amount. Validation lives in the component's
  attribute parsers (Phase 1 API grammar, one copied parser per
  type); the snippet formats, it does not validate, and it never
  throws on valid input.
- `bzLocale` reads the element's own `lang` through `closest`, which
  is deliberate: a host that sets `lang` directly on the component
  element has declared at the host tier. The document tier is
  consulted explicitly because `closest` does not cross a shadow
  boundary to reach `html` from inside a nested shadow tree in every
  composition.
- `bzSys` is the whole of section 3. Any component logic that
  chooses a digit system by another route (reading `lang` directly,
  caching a system at connect, special-casing a surface) is a defect
  against this spec, however reasonable it looks locally.
- The block is at most 1.4 KB of source and must measure at most
  550 bytes gzip per file in the Phase 3 size gate, inside the
  existing per-file budgets (performance directive). If a future
  version cannot fit, the version bump must say what it removed.

### 8.2 Date extension `bz-date v1`

Components that render a date or time additionally carry the date
extension block (section 9.5), hashed the same way. Components that
render no date must not carry it. The two blocks version
independently; a date-table correction does not churn every money
component.

### 8.3 Hash drift check

- A manifest in the repo tooling records, per block: version, the
  SHA-256 of the canonical block text (bytes between the opening and
  closing marker lines, exclusive, LF line endings, UTF-8), and the
  list of files expected to carry it with their tier (`core` or
  `core+date`).
- CI extracts the block from every listed file and fails on any hash
  mismatch, on a listed file missing its block, and on an unlisted
  file containing a marker. The check is the same mechanism as the
  icon manifest and button pattern drift checks; one mechanism, three
  patterns, no new tooling shape.
- Changing the pattern means: edit this spec, bump the version in
  both markers, update the manifest hash, and update every carrying
  file in the same commit. A commit that changes the block in some
  files and not others fails CI by construction, which is the point.
- The test vectors of section 10 are the behavioural half of the
  check: CI runs them against the extracted snippet from one
  reference file and against the rendered output of the showcase
  specimens, so a hash-correct but spec-wrong block still fails.

## 9. Dates and times

### 9.1 Input forms

Two input forms exist, and they are never confused:

- A plain calendar date, `YYYY-MM-DD`, is an Asia/Dhaka civil date.
  It renders as that date in every timezone, with no conversion: a
  delivery date of `2026-01-08` is 8 January in Dhaka and does not
  become 7 January for a viewer elsewhere, because the promise is
  about the Dhaka day the parcel arrives.
- An offset-bearing ISO instant (`2026-01-06T16:00:00+06:00`,
  `2026-01-07T19:30:00Z`) is a moment. It renders converted to
  Asia/Dhaka civil date and time. An instant without an offset is
  invalid and does not render (delivery-options cutoff rule,
  generalised): a naive datetime is a guess about a timezone, and
  the library does not guess.
- Malformed dates, impossible dates (`2026-02-30`), and ranges whose
  end precedes their start degrade per the owning component spec
  (pending line, unavailable state), never to a repaired guess and
  never to today's date. Components read no clock: "now" is a
  host-supplied offset instant (`now` / `server-now`) used only for
  the three formatting decisions of section 9.4, year omission,
  relative gloss, and passed-deadline detection. It never drives a
  timer inside a formatting component.

### 9.2 Civil conversion and weekday derivation

For an instant, civil parts in Asia/Dhaka are obtained from
`Intl.DateTimeFormat("en-GB-u-nu-latn", { timeZone: "Asia/Dhaka",
... }).formatToParts(...)` and then rendered by the manual tables
below. The `en-GB-u-nu-latn` argument is a parts-extraction device,
not a rendering locale: it guarantees Latin digit parts in a known
field order, and no substring of its output reaches the page. If a
runtime lacks Asia/Dhaka tz data, the fallback is fixed UTC+06:00
arithmetic, which is correct for Bangladesh at every date this
library will render (no daylight saving in force); the fallback is
specified so the behaviour is defined, not hoped for.

Weekday is derived from the civil date by calendar arithmetic
(`Date.UTC(y, m - 1, d)` and `getUTCDay`), never supplied by the host
and never taken from the instant's UTC day. Derivation from a
supplied date is formatting, not invention (delivery-options section
4.1), and it must be correct in Asia/Dhaka: the instant
`2026-01-07T19:30:00Z` is Thursday 8 January 2026, 1:30 am in Dhaka,
and renders as Thursday, not as the Wednesday it still is in UTC.

### 9.3 Rendered forms

Compact date (cards, rows, chips): short weekday, day, short month,
year per section 9.4. English: `Thu 8 Jan 2026`. Bangla draft:
`বৃহস্পতি ৮ জানু ২০২৬`. Day and year figures are class P. The day has
no leading zero and no ordinal suffix in either language (`8 Jan`,
never `8th Jan`; Bangla ordinal forms are not used in dates).

Long date (detail, confirmation, accessible name): long weekday, day,
long month, year always. English: `Thursday 8 January 2026`. Bangla
draft: `বৃহস্পতিবার ৮ জানুয়ারি ২০২৬`.

Date range: shared month and year stated once, repeated when the
range crosses a month or year boundary. `Thu 8 - Sat 10 Jan 2026`;
`Tue 30 Dec 2025 - Fri 2 Jan 2026`. The dash is an en dash with
spaces, between bidi-isolated date phrases. A single-day range
renders as a single date; a range is never rendered with identical
ends.

Time of day: 12-hour clock, hour without leading zero, minutes
always two digits, one space, lowercase meridiem in English:
`4:00 pm`, `1:30 am`, `12:00 pm` for noon, `12:00 am` for midnight.
Minutes are never dropped, including on the hour, in any rendered
time the component formats (host-supplied window labels such as
"9am - 1pm" are host words and pass through; the component does not
reformat them). Bangla draft uses the period word before the figure,
by Dhaka hour band: 00:00-03:59 রাত, 04:00-05:59 ভোর, 06:00-11:59
সকাল, 12:00-14:59 দুপুর, 15:00-17:59 বিকাল, 18:00-19:59 সন্ধ্যা,
20:00-23:59 রাত; so 16:00 renders `বিকাল ৪:০০` and 01:30 renders
`রাত ১:৩০`. Period words and band boundaries are drafts for
Bangla-speaker review; the structure (period word plus 12-hour
figure, class P digits, colon separator) is fixed. Latin `am`/`pm`
never appears inside a Bangla template, and Bangla period words never
appear inside an English one.

Date-time: date, comma, time: `Tue 6 Jan 2026, 4:00 pm`. Deadline
surfaces that state the timezone append `(Asia/Dhaka)` after the
time, per the coupon spec; delivery and order surfaces do not,
because the whole surface is Dhaka civil time and repeating it on
every row is noise. Which surfaces append it is owned by each
component spec; the format of the suffix is fixed here.

The `<time>` element carries `datetime` with the supplied plain date
or offset instant verbatim, so machine readers get the exact value
the human rendering was derived from.

Weekday and month name tables (English normative; Bangla draft for
speaker review) live in the date extension block, section 9.5. No
component takes weekday or month names from `Intl` output, from the
host, or from a per-component table.

### 9.4 Year omission and the relative gloss

Year omission: the year may drop from a compact date only when the
host supplies `now` and the date falls in the same Asia/Dhaka
calendar year as `now`: with `now` in January 2026, `Thu 8 Jan`
renders without the year. Without `now`, the year always renders;
the component cannot know what "this year" is. The year never drops
from a long date, an accessible name, an expiry or use-by date, an
order-history or legal date, or either end of a range that crosses a
year boundary, with or without `now`.

Relative gloss: when `now` is supplied, a compact date may carry a
subordinate gloss after the absolute date, computed from Dhaka
calendar-day difference: `today`, `tomorrow`, `in 3 days` for future
dates within 7 days; `yesterday`, `2 days ago` for past dates within
7 days; nothing beyond a week in either direction. The gloss is
smaller or same size, muted, always after the date, and dropped
entirely if it would be wrong at any point in the Dhaka day. A
relative phrase never renders alone and never substitutes for the
absolute date on any surface: not for delivery, not for expiry, not
for a deadline, not for an order timestamp. "Within 24 hours",
"2-4 days", and bare durations never render as a date substitute
anywhere in the library. Past timestamps on notification and order
surfaces follow the same law: absolute date-time first, gloss
subordinate, or absolute alone.

### 9.5 Date extension block `bz-date v1` (normative text)

```js
/* bz-date v1: date/time pattern, copy verbatim, hash-checked. */
const BZ_WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const BZ_WD_EN_L = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const BZ_MO_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BZ_MO_EN_L = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BZ_WD_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
const BZ_WD_BN_L = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BZ_MO_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const BZ_MO_BN_L = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const bzWeekday = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
const bzCivil = (instant) => {
  const parts = {};
  for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(instant))) parts[p.type] = Number(p.value);
  return parts; // { year, month, day, hour, minute } in Asia/Dhaka
};
const bzDate = (y, m, d, locale, sys, long, omitYear) => {
  const wd = bzWeekday(y, m, d);
  const names = locale === "bn"
    ? [long ? BZ_WD_BN_L : BZ_WD_BN, long ? BZ_MO_BN_L : BZ_MO_BN]
    : [long ? BZ_WD_EN_L : BZ_WD_EN, long ? BZ_MO_EN_L : BZ_MO_EN];
  const day = bzDig(d, sys), year = bzDig(y, sys);
  return names[0][wd] + " " + day + " " + names[1][m - 1] + (omitYear ? "" : " " + year);
};
const bzTime = (hour, minute, locale, sys) => {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const figure = bzDig(h12, sys) + ":" + bzDig(String(minute).padStart(2, "0"), sys);
  if (locale !== "bn") return figure + (hour < 12 ? " am" : " pm");
  const period = hour < 4 ? "রাত" : hour < 6 ? "ভোর" : hour < 12 ? "সকাল"
    : hour < 15 ? "দুপুর" : hour < 18 ? "বিকাল" : hour < 20 ? "সন্ধ্যা" : "রাত";
  return period + " " + figure;
};
/* /bz-date v1 */
```

The block assumes `bzDig` from the core block; a file carrying
`bz-date` always carries `bz-num`. Range compression, year omission
decisions, and gloss computation are component logic around the
block, specified in sections 9.3-9.4 and tested by the vectors,
because they depend on surface state the block must not know about.

## 10. Test vectors (normative, verbatim for Phase 3 and CI)

CI runs these tables exactly as written: against the extracted
snippet, and against rendered component output in the showcase
specimens. A vector failure is a spec failure or an implementation
failure, never a table to be edited quietly; changing a vector is a
spec change with a version bump. Amounts show the figure only; the
taka span wraps it per section 6.2 in rendered output.

### 10.1 Money: poisha in, figure out

| Poisha | latn | beng | latn, column-decimals | Accessible name (en) |
| --- | --- | --- | --- | --- |
| 0 | 0 | ০ | 0.00 | ledger only, section 6.2 |
| 1 | 0.01 | ০.০১ | 0.01 | 0 taka 1 poisha |
| 75 | 0.75 | ০.৭৫ | 0.75 | 0 taka 75 poisha |
| 99 | 0.99 | ০.৯৯ | 0.99 | 0 taka 99 poisha |
| 100 | 1 | ১ | 1.00 | 1 taka |
| 101 | 1.01 | ১.০১ | 1.01 | 1 taka 1 poisha |
| 99900 | 999 | ৯৯৯ | 999.00 | 999 taka |
| 100000 | 1,000 | ১,০০০ | 1,000.00 | 1,000 taka |
| 125000 | 1,250 | ১,২৫০ | 1,250.00 | 1,250 taka |
| 125050 | 1,250.50 | ১,২৫০.৫০ | 1,250.50 | 1,250 taka 50 poisha |
| 9999900 | 99,999 | ৯৯,৯৯৯ | 99,999.00 | 99,999 taka |
| 10000000 | 1,00,000 | ১,০০,০০০ | 1,00,000.00 | 1,00,000 taka |
| 12499900 | 1,24,999 | ১,২৪,৯৯৯ | 1,24,999.00 | 1,24,999 taka |
| 12499950 | 1,24,999.50 | ১,২৪,৯৯৯.৫০ | 1,24,999.50 | 1,24,999 taka 50 poisha |
| 123456789 | 12,34,567.89 | ১২,৩৪,৫৬৭.৮৯ | 12,34,567.89 | 12,34,567 taka 89 poisha |
| 1000000000 | 1,00,00,000 | ১,০০,০০,০০০ | 1,00,00,000.00 | 1,00,00,000 taka |

Lakh boundary reading: 999 has no separator; 1,000 gains the first;
99,999 to 1,00,000 is the lakh boundary, where western grouping would
write 100,000 and this system must not; 1,24,999 proves the 3-then-2
pattern inside the lakh range. Any implementation producing
`100,000`, `124,999`, or `10,000,000` for these rows is using
western or `en-BD` grouping and fails.

### 10.2 Percent, counts, ratings, badges, countdown

| Input | Rendered latn | Rendered beng | Rule |
| --- | --- | --- | --- |
| reference 160000, amount 125000 | 21% off | ২১% ছাড় (draft) | floor of 21.875 |
| reference 10000, amount 9600 | no card chip; detail percent 4 | ৪ | card suppression below 5 |
| reference 10000, amount 9950 | save amount only, no percent | same | floored 0 never printed |
| reference 100000, amount 500 | 99% off | ৯৯% ছাড় (draft) | floor and cap agree |
| reference 100000, amount 100000 | no chip, no save | same | no discount exists |
| count 999 | 999 | ৯৯৯ | no separator below 1000 |
| count 1000 | 1,000 | ১,০০০ | first separator |
| count 123456 | 1,23,456 | ১,২৩,৪৫৬ | lakh grouping, never compact |
| badge count 99 | 99 | ৯৯ | at cap |
| badge count 100 | 99+ | ৯৯+ | visual cap, name speaks 100 |
| rating 4.5 | 4.5 | ৪.৫ | one decimal, point separator |
| quantity 100000 | 1,00,000 | ১,০০,০০০ | grouped above 999 |
| countdown 2 days, 4h 9m 5s | 2 days, 04:09:05 | ২ দিন (draft), ০৪:০৯:০৫ | days unpadded, segments padded |
| year 2026 in a date | 2026 | ২০২৬ | never grouped |

### 10.3 Locale and numerals resolution

| `locale` attr | Ancestor/document `lang` | Resolved language |
| --- | --- | --- |
| bn | en | bn |
| absent | bn (ancestor) | bn |
| absent | absent, document bn | bn |
| absent | absent | en |
| bn-BD | en | bn |
| BN_bd | en | bn |
| en-BD | bn | en |
| fr | bn | bn (invalid falls through) |
| empty | absent | en |

| Language | `numerals` | Price (M) | Prose count (P) | Date (P) | OTP / phone / ID (C) |
| --- | --- | --- | --- | --- | --- |
| en | absent | latn | latn | latn | latn |
| bn | absent | latn | beng | beng | latn |
| bn | latn | latn | latn | latn | latn |
| bn | beng | beng | beng | beng | latn |
| en | beng | beng | beng | beng | latn |
| en | invalid value | latn | latn | latn | latn |

### 10.4 Input folding and canonical emission

| Field | Typed / pasted | Displayed while editing | Emitted |
| --- | --- | --- | --- |
| OTP | ১২৩৪৫৬ | 123456 | 123456 on complete |
| OTP | ১2৩৪৫৬ (mixed) | 123456 | 123456 on complete |
| Phone | ০১৭১২৩৪৫৬৭৮ | 01712 345678 grouped per phone spec | +8801712345678 |
| Phone | +৮৮০ ১৭১২-৩৪৫৬৭৮ | folded, regrouped | +8801712345678 |
| Postal | ১২১২ | 1212 | 1212 |
| Quantity | ১,০০০ | as typed, reformatted on commit | 1000 |
| Amount | ১,২৪,৯৯৯.৫০ | as typed, reformatted on commit | 12499950 poisha |
| Amount | 124,999.50 (western commas) | as typed | 12499950 poisha |
| Amount | 1,24,999.505 | error in words, value unemitted | nothing; never rounded |
| Amount | -500 | error in words | nothing |
| Search query | ১২৩ phone case | unchanged | unchanged (free text) |
| Attribute `amount-poisha="১২৫০"` | n/a | unavailable state | nothing; attributes are ASCII machine data |

### 10.5 Dates and times (Asia/Dhaka)

Weekdays in this table were verified against the calendar for the
stated dates; appliers copy them, they do not re-derive by eye.

| Input | Context | Rendered (en, latn) | Rendered (bn, Default) |
| --- | --- | --- | --- |
| plain 2026-01-08 | compact, no `now` | Thu 8 Jan 2026 | বৃহস্পতি ৮ জানু ২০২৬ |
| plain 2026-01-08 | compact, `now` in Jan 2026 | Thu 8 Jan | বৃহস্পতি ৮ জানু |
| plain 2026-01-08 | long / accessible name | Thursday 8 January 2026 | বৃহস্পতিবার ৮ জানুয়ারি ২০২৬ |
| plain 2024-02-29 | compact, no `now` | Thu 29 Feb 2024 | বৃহস্পতি ২৯ ফেব্রু ২০২৪ |
| range 2026-01-08 to 2026-01-10 | compact, no `now` | Thu 8 - Sat 10 Jan 2026 | বৃহস্পতি ৮ - শনি ১০ জানু ২০২৬ |
| range 2025-12-30 to 2026-01-02 | compact | Tue 30 Dec 2025 - Fri 2 Jan 2026 | মঙ্গল ৩০ ডিসে ২০২৫ - শুক্র ২ জানু ২০২৬ |
| instant 2026-01-06T16:00:00+06:00 | date-time | Tue 6 Jan 2026, 4:00 pm | মঙ্গল ৬ জানু ২০২৬, বিকাল ৪:০০ |
| instant 2026-01-07T19:30:00Z | date-time | Thu 8 Jan 2026, 1:30 am | বৃহস্পতি ৮ জানু ২০২৬, রাত ১:৩০ |
| instant 2026-12-31T23:59:00+06:00 | expiry date-time | Thu 31 Dec 2026, 11:59 pm (Asia/Dhaka) | বৃহস্পতি ৩১ ডিসে ২০২৬, রাত ১১:৫৯ (Asia/Dhaka) |
| instant at Dhaka noon | time only | 12:00 pm | দুপুর ১২:০০ |
| instant at Dhaka midnight | time only | 12:00 am | রাত ১২:০০ |
| plain 2026-01-08, `now` 2026-01-07 Dhaka | compact with gloss | Thu 8 Jan, tomorrow | বৃহস্পতি ৮ জানু, আগামীকাল (draft) |
| plain 2026-01-10, `now` 2026-01-07 Dhaka | compact with gloss | Sat 10 Jan, in 3 days | শনি ১০ জানু, ৩ দিনে (draft) |
| plain 2026-01-20, `now` 2026-01-07 Dhaka | compact | Tue 20 Jan, no gloss | মঙ্গল ২০ জানু, no gloss |
| naive 2026-01-06T16:00:00 (no offset) | any | does not render | does not render |
| plain 2026-02-30 | any | pending/unavailable per component | same |

Note the UTC-crossing row: `2026-01-07T19:30:00Z` is Wednesday in UTC
and Thursday in Dhaka; Thursday is the only correct rendering. Note
also that under Default Bangla the date figures are Bengali while a
price on the same card stays Latin; both facts in one screenshot is
the system working.

## 11. Acceptance checks (measurable)

Validator and CI rules. Each is grep, AST, hash, or rendered-output
checkable; none is a matter of taste.

- NUM-01. No `Intl.NumberFormat`, `toLocaleString`, or
  `toLocaleDateString` in any component or showcase file. No string
  literal `en-BD` anywhere except this spec and test fixtures that
  assert its absence. `Intl.DateTimeFormat` occurs only inside the
  `bz-date` block, with the exact arguments of section 9.5.
- NUM-02. Every file in the manifest's carrying list contains the
  `bz-num v1` block with a matching SHA-256; every date-rendering
  file additionally matches `bz-date v1`; no unlisted file contains
  either marker. A version bump without a manifest update fails.
- NUM-03. All section 10 vectors pass against the extracted snippet
  and against showcase specimen rendering, in both digit systems.
  100 percent of rows, no sampling.
- NUM-04. The taka glyph U+09F3 occurs only inside the taka-span
  markup pattern, never inside a formatted string literal, a
  template placeholder value, or CSS `content`.
- NUM-05. No rendered-output code path constructs a digit system
  choice outside `bzSys`: grep for `numerals` attribute reads outside
  the snippet returns zero hits.
- NUM-06. Class C surfaces render Latin under all six rows of the
  section 10.3 numerals matrix, verified by rendered-output tests on
  OTP, phone, and order-ID specimens with `numerals="beng"` set.
- NUM-07. Flipping `numerals` between absent, `latn`, and `beng` on
  the showcase specimens changes no row height and moves no adjacent
  control by more than 0 CSS pixels at 390x844 and 1440x900, in
  light and dark, LTR and RTL test mode. Digit glyphs swap inside
  reserved boxes only.
- NUM-08. Input folding vectors of section 10.4 pass, including
  mixed-system entry, and emitted values match the canonical column
  byte-for-byte. No event payload in the event-log specimen contains
  a non-ASCII digit.
- NUM-09. Date vectors of section 10.5 pass, including the
  UTC-crossing instant and the naive-datetime rejection. Weekday
  derivation is tested for all seven weekdays and for 29 February in
  a leap year.
- NUM-10. Accessible names for the money vectors match the table;
  badge cap, percent floor, and year-in-name exactness are asserted
  on rendered specimens, not by reading code.
- NUM-11. The core block measures at most 550 bytes gzip per file;
  the date block at most 700 bytes gzip. Library total stays inside
  the performance budget with both blocks counted per carrying file.
- NUM-12. Zero emoji and zero pictographic glyphs in every file this
  spec touches, checked by the existing glyph audit; the taka sign,
  Bengali digits, U+2212, en dash, and percent sign are the audited
  allowlist, not exceptions smuggled past it.
- NUM-13. RTL test mode: amount, percent, range, phone, OTP, and ID
  internals render in identical character order to LTR (asserted on
  text content and on screenshot specimens), amount columns sit at
  inline-end, and no numeric span mirrors.
- NUM-14. Bangla strings introduced by this spec (weekday and month
  tables, period words, gloss templates, percent chip word) carry a
  speaker-review status in the catalog manifest; unreviewed counts
  as untranslated in the showcase coverage count until reviewed.

## 12. Conflicts, sides taken, and audit 97 ratifications

N1. **Explicit Bengali scope versus code surfaces.**
`showcase-global-toggles.md` section 5.2 and conflict C6 flip every
class under explicit `beng`, including OTP, phone, and IDs, and its
status line says "All numbers, including prices, use Bengali digits."
`component-phone-field.md` rules phone digits Latin regardless of
locale, and the OTP's purpose is matching an SMS code written in
Latin digits. Side taken: class C is always Latin; explicit `beng`
flips classes M and P only; the toggle status line is reworded per
section 5.1. Audit 97 ratifies, or directs OTP/phone/ID conversion
and accepts the mismatch cost against SMS and dialler artifacts.
Showcase-home's narrower reading (prices stay Latin) is rejected
either way: explicit choice flips prices.

N2. **Date digits under Default Bangla.**
`component-delivery-options.md` section 13 renders Bengali date
digits only when locale is Bangla and `numerals="beng"`, Latin
otherwise, which makes Default Bangla dates Latin.
`typography.md` section 2.3 and the toggles spec make prose counts
and dates follow language under Default. Side taken: dates are class
P and follow language; delivery-options wording is superseded.
Audit 97 ratifies; if it sides with delivery-options, dates move to
class M in section 5.2 and the section 10.5 Bangla column changes.

N3. **Percent chip sign and copy.**
`typography.md` section 7.4 shows the chip as `-23%`;
`component-price-tag.md` section 4 and badges-chips rule chip copy
`{pct}% off`. Side taken: `{pct}% off`, no minus on chips; U+2212 is
reserved for signed ledger and metric rows. Audit 97 ratifies one
chip form library-wide.

N4. **Percent sign in Bengali mode.**
`typography.md` section 7.4 says digits and percent sign follow the
selected system; no distinct Bengali percent glyph exists in the
system faces. Side taken: digits follow the system, the sign is
U+0025 in both, the accessible name spells the percent word.
Audit 97 ratifies, with Bangla-speaker review of the chip word.

N5. **Locale attribute name.**
Component specs split between `locale` and `lang`; the showcase
stamps both (global-toggles C10, owned by seat 85). Side taken here:
`locale` is the canonical component attribute, `lang` is read only
as the ancestor/document declaration, and the showcase drops its
mount-point `lang` stamp when `locale` lands. Seat 85 ratifies the
name; audit 97 confirms no component exposes both as API.

N6. **Formatter ownership.**
Showcase-foundations conflict C14 leaves the amount formatter's home
open between a shared module and a demo implementation. Side taken:
there is no shared module under single-file law; the replicated
`bz-num v1` block is the formatter, the showcase carries the same
copy, and the hash check plus section 10 vectors keep page and
components in agreement. Audit 97 ratifies the manifest location and
the carrying-file list.

N7. **Badge and discount digits.**
`badges-chips.md` section 9 keeps badge/discount digits Latin
tabular; typography and price-tag follow the selected system.
Side taken, with price-tag: badge counts and percent chips are class
M and follow `numerals`; under Default they are Latin, which is the
state badges-chips was protecting, and under explicit `beng` they
flip with the price beside them rather than mixing systems mid-row.
Audit 97 ratifies.

N8. **Meridiem spacing and minutes.**
Coupon spec writes `11:59 pm`; delivery-options writes `4:00pm` and
host window labels like `9am - 1pm`. Side taken: component-formatted
times are `h:mm am` with space and always two minute digits; host
window labels pass through unreformatted as host words. Audit 97
ratifies the single form.

N9. **Per-surface host selection.**
Typography section 2.3 permits the host to select either system for
either surface. Side taken: selection granularity is the component
(`numerals` attribute) plus the class defaults; there is no
per-surface attribute in v1, and composition (setting `numerals` on
selected components) covers the stated need. Audit 97 ratifies, or
specifies the per-surface API and its cost against the attribute
grammar freeze.

N10. **Review-count class.**
The toggles spec puts badge counts and rating numerals in the money
class and prose counts in the prose class, without placing the
review count beside a rating. Side taken: review, Q&A, and helpful
counts are class P; histogram counts are class M with their percents.
Audit 97 ratifies the boundary on the product-card specimen, where
Default Bangla shows a Latin rating beside a Bengali review count.

Ratifications owed by audit seat 97, collected: N1 explicit-Bengali
scope and toggle status wording; N2 date class; N3 chip form; N4
percent sign; N5 attribute name (with seat 85); N6 manifest home and
carrying list; N7 badge/discount class; N8 time form; N9 selection
granularity; N10 review-count class; plus Bangla-speaker review of
every draft string in sections 9.3, 9.5, and 10 before any of them
ship as final catalog text.
