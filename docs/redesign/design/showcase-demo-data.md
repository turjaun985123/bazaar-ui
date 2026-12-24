# BazaarUI — Showcase demo data and scenarios design specification

Seat 81 of 100, Phase 2 design. Slice: the fictional catalogue and every
scenario fed to showcase demos — products, sellers, reviews, questions,
cart, checkout, orders, vouchers, notifications — plus the scenario
matrix per component family, data-module structure and size budget,
fictional-data disclosure placement, determinism, imagery, banned demo
content, dataset validation rules, and measurable acceptance checks.

Design specification only. No product code is changed by this file, and
the data shapes below are contracts for Phase 3 appliers, not code to
copy verbatim into a component. Colour references are token names only.
Icon and artwork references are manifest keys only (`prod-` keys for
product imagery). Zero emoji anywhere, including inside demo strings.
No external image, font, library, or network fetch is part of this
design; every demo value is same-origin, hand-authored, and fictional.

Binding inputs: `research-integration.md` (honest demo-data charter,
taka in integer poisha with lakh grouping, claim gating, stock and
urgency ethics, review and seller-metric credibility, Bangla and RTL
readiness, showcase budgets), `design-integration.md` batches 1–6 and
batch 8, `showcase-home.md` section 8 (live mini-demo strip and its
disclosure), `showcase-component-detail.md` sections 5 and 7 (presets
first, states gallery, simulated flows labelled), `product-art.md`
(closed `prod-` vocabulary, media precedence, illustration disclosure),
and the component specs for price, stock, rating, seller, review,
order, voucher, and trust surfaces.

---

## 0. Non-negotiable law for this slice

1. **One fictional world.** Every showcase surface draws from the one
   dataset defined here. No surface invents its own product, price,
   seller, rating, deadline, or order. A value not in the dataset does
   not appear in a demo; a value in the dataset appears with the same
   meaning everywhere it is used.
2. **Fictional, and visibly so.** Plausibility is the point of the
   catalogue (Bangladesh-plausible names, districts, taka prices), and
   plausibility is exactly why disclosure is adjacent to the data,
   never only in a footer (section 8).
3. **Arithmetic is exact and checkable.** Money is integer poisha end
   to end. Every subtotal, discount, percent, average, histogram share,
   and metric in the dataset recomputes from its inputs by the formulas
   in section 11. A demo number a visitor cannot verify from the
   visible numbers is a defect.
4. **No invented proof.** Ratings carry denominators. Seller metrics
   carry sample sizes and windows. Verified claims carry scope.
   Deadlines carry absolute ends. Stock is exact or explicitly
   unknown. Trust claims carry guarantor, scope, limit, and remedy —
   or do not render.
5. **Deterministic.** The dataset is a pure function of this spec.
   No randomness, no wall-clock reads, no locale-dependent ordering at
   authoring time. Time-dependent demos run on the demo clock
   (section 9), never on the visitor's clock disguised as fact.
6. **Imagery is `prod-` art only.** Demo product imagery is the closed
   illustration vocabulary from `product-art.md`, always with its
   visible illustration disclosure. No photograph, stock image,
   generated raster, data URI, or external URL stands in for a product.
7. **Nothing dialable, mailable, or payable.** No real or plausibly
   real phone number, email address, payment account, or street
   address of a real person appears in the dataset (section 10).
8. **Zero emoji, no brand marks.** Demo strings contain no emoji and
   no real brand, marketplace, courier, bank, or mobile-banking name.
   Generic descriptors and invented names only.

---

## 1. The fictional world at a glance

The dataset models one invented marketplace, referred to in demo copy
only as **Demo Bazaar**, at one stated instant, **demo now**
(section 9.1). It contains:

| Entity | Count | Section |
|---|---|---|
| Products (with variants on 6 of them) | 24 | 3 |
| Sellers | 8 | 4 |
| Rating distributions (authoritative) | 9 products | 5.1 |
| Individual reviews | 12 | 5.2 |
| Questions and answers | 6 | 5.3 |
| Cart and checkout scenario | 1 canonical, variants | 6.1 |
| Vouchers | 5 | 6.2 |
| Delivery zones and options | 4 zones, 6 options | 6.3 |
| Saved addresses | 3 | 6.4 |
| Orders (with parcels) | 6 | 7 |
| Notifications | 6 | 7.3 |
| Search vocabulary (English, Bangla, Banglish) | 18 terms | 6.5 |

Counts are design constants of this spec, not marketing claims; they
are never rendered as page copy. Adding an entity is a spec change
with validation (section 11), not an applier improvisation.

### 1.1 Identity rules

- Every entity has a stable, unlocalised, ASCII identifier:
  `demo-p01`…`demo-p24` (products), `demo-s01`…`demo-s08` (sellers),
  `demo-r01`… (reviews), `demo-q01`… (questions), `demo-o01`…
  (orders), `demo-v01`… (vouchers), `demo-a01`… (addresses).
  Identifiers never change when display names are edited, never encode
  price or rank, and are the only join keys between entities.
- Display names are data, never identity. Two entities may share a
  display-name word; no lookup is ever by name.
- Variant identifiers extend the product identifier:
  `demo-p03-m`, `demo-p03-l` (size axis), `demo-p16-uk42` (shoe axis).
  A variant is purchasable only as product plus variant; cart, order,
  wishlist, and review records reference the variant identifier where
  the product has variants.
- Order identifiers shown to visitors take the form `DEMO-2401`…
  (section 7.1): visibly fictional, typeable in the order-lookup demo,
  and never confusable with a real courier or marketplace number.

### 1.2 Naming rules (plausible, invented, unbranded)

- **Products** are generic descriptors plus a distinguishing attribute,
  never a brand plus model: "Wireless earbuds with charging case",
  not a brand name, not a model number that mimics a real product
  line. A fictional model code is permitted only in the form
  `Demo model E1` inside the specification list, never in the title.
- **Sellers** are invented compound names in a Bangladesh-plausible
  register (river, district, trade words), each carrying the marker
  `(Demo)` in its display name wherever it appears outside the
  already-disclosed demo panel caption context — see the tier rule in
  section 8.3. Example form: `Nodi Traders (Demo)`. The marker is part
  of the data, so a screenshot cropped to the seller card still
  discloses.
- **People** (reviewers, question askers, address labels) are first
  name plus surname initial: `Rahim U.`, `Fatema A.`. No full name
  that reads as a real, findable person; no photograph, no avatar
  image — initials in a token-coloured well or the `user` icon key.
- **Places** are real district and division names (geography is not
  fiction and must be correct: 8 divisions, 64 districts, correct
  division membership), combined with invented locality detail:
  fictional road numbers and house numbers on generic road names,
  always under a `Demo address` label (section 6.4).
- **Bangla names** are first-class fields, not transliterations added
  later: every product, seller, and category carries `nameBn` written
  in Bangla script by a Bangla speaker, reviewed as copy, never
  machine-generated at build time (section 2.3).

---

## 2. Dataset schema

### 2.1 Field conventions (all entities)

| Convention | Rule |
|---|---|
| Money | Integer poisha, field suffix `Poisha`. No float taka anywhere in the dataset. `null` means unknown/unavailable; `0` means genuinely free or zero and requires a reason field beside it. |
| Currency | Implicit taka for every money field; a `currency` field exists only where an event payload contract requires it, value `BDT`. |
| Time | ISO 8601 with `+06:00` offset (Asia/Dhaka), or a plain calendar date where no time is claimed. No naive local times, no relative strings stored as data ("2 days ago" is rendered, never stored). |
| Counts | Non-negative integers. A count that drives a percent is always stored beside its denominator. |
| Percents | Never stored. Percents are derived by the component or validator from stored inputs (section 11). The one exception is a voucher's headline percent, which is a term of the offer and is stored with its cap (section 6.2). |
| Ratings | Stored as a five-count distribution, never as an average (section 5.1). |
| Stock | Stored as mode plus exact count or `null`, never as a boolean and never as vague copy (section 3.3). |
| Text | Plain text, no markup, no emoji, no HTML entities. Host content is escaped data when rendered. |
| Localised text | Paired fields `name` / `nameBn`; long-form copy carries both or is marked English-only specimen (section 2.3). |
| Absence | A field that does not apply is absent, not empty-string, not zero. Empty array and absent array are distinct states and both are used deliberately in scenarios. |

### 2.2 Entity shapes

Product:

| Field | Type | Notes |
|---|---|---|
| `id` | string | `demo-pNN` |
| `name`, `nameBn` | string | Generic descriptor, no brand |
| `categoryKey` | string | One of the 18 category keys; drives `artKey` default |
| `artKey` | string | `prod-` key from the closed vocabulary (section 10.1) |
| `sellerId` | string | Exactly one seller per listing |
| `pricePoisha` | int or `null` | `null` renders price-unavailable, never zero |
| `referencePoisha`, `referenceKind` | int, enum | Both or neither; kind is `lowest-30d`, `mrp`, or `previous` |
| `taxState` | enum | `included`, `added`, or `none`; the dataset never asks a component to compute a rate |
| `stock` | object | Section 3.3 |
| `variants` | array, optional | Axes and purchasable combinations (section 3.4) |
| `unit` | object, optional | Grocery unit pricing: quantity, unit kind, unit price derivation inputs |
| `rating` | object, optional | Distribution, section 5.1; absent means no reviews |
| `listedAt` | datetime | Drives "new" chip window and newest sort; never reset by edits |
| `sponsored` | boolean, optional | True on exactly one listing; always rendered with its chip |
| `specs` | array | Name/value pairs for compare and detail; missing values are explicit (section 6.6) |

Seller: `id`, `name`, `nameBn`, `district`, `division`,
`memberSince` (date), `verification` (scope object, section 4.2),
`metrics` (five defined metrics with denominators, section 4.3),
`responseHours` (median, with sample size).

Review: `id`, `productId`, `variantId` optional, `author`,
`rating` (integer 1–5), `title`, `body`, `bodyBn` optional,
`createdAt`, `verificationTier` (`delivered`, `ordered`, `none`),
`incentivised` boolean, `helpfulCount`, `notHelpfulCount`,
`sellerResponse` optional object with its own date.

Order: `id`, `displayId`, `placedAt`, `status`, `parcels` array
(each parcel: `sellerId`, `status`, `statusAt`, lines with variant,
quantity, unit price snapshot, delivery charge, tracking state),
`money` object (paid, due on delivery, refund pending — each integer
poisha, each derivable from parcel lines), `etaRange` (two dates),
`updatedAt`.

Scenario: `id`, `family`, `componentTags`, `kind` (typical, edge,
empty, error, loading, long-text, rtl), `entityRefs`, `overrides`,
`simulated` (boolean plus fixed timing where true), `captionKey`.
Scenarios reference entities; they never fork entity values silently —
an override is named in the scenario and visible in its caption where
it changes meaning (section 12.1).

### 2.3 Language fields

- `name` is the English display string. `nameBn` is the Bangla display
  string, authored, not transliterated word-for-word where natural
  Bangla differs. Category names, product names, seller names, and
  district names all carry both.
- Review and question bodies exist in English for all 12 reviews and
  in Bangla for at least 4, so the Bangla toggle shows real Bangla
  prose, not English with a Bangla chrome. The remaining bodies are
  marked `lang="en"` when rendered in Bangla mode; fictional people
  do not change language when the UI toggles, and the dataset does
  not pretend otherwise.
- One product (`demo-p04`), one seller (`demo-s03`), one review
  (`demo-r05`), and one address (`demo-a02`) carry deliberately long
  Bangla strings (section 12.4) as the standing long-text fixtures.
  Their English counterparts are normal length, so the long-text
  state is reachable by toggling language, not by a special preset
  alone.
- Banglish exists only as search vocabulary (section 6.5), never as
  display copy. Display copy is English or Bangla, matching the
  language toggle.

---

## 3. Product catalogue

### 3.1 The 24 products

Prices are integer poisha. The taka column is the rendered form under
the money grammar (lakh grouping, symbol prefix, whole taka without
decimals, two decimals otherwise) and exists so a reviewer can check
the poisha column at a glance; the poisha column is authoritative.

| ID | Product (English) | Category / art key | Seller | Price (poisha) | Taka | Reference | Stock |
|---|---|---|---|---|---|---|---|
| demo-p01 | Wireless earbuds with charging case | electronics / `prod-electronics` | demo-s01 | 124900 | 1,249 | 199900 `lowest-30d` | in-stock, 42 |
| demo-p02 | Smartphone, 128 GB storage, dual SIM | phone / `prod-phone` | demo-s01 | 1899900 | 18,999 | 2199900 `lowest-30d` | in-stock, 17 |
| demo-p03 | Cotton panjabi, regular fit | fashion / `prod-fashion` | demo-s02 | 145000 | 1,450 | 185000 `mrp` | in-stock, 63 |
| demo-p04 | Handloom cotton saree with blouse piece (long Bangla name) | fashion / `prod-fashion` | demo-s03 | 325050 | 3,250.50 | none | in-stock, 8 |
| demo-p05 | Miniket rice, 5 kg bag | grocery / `prod-grocery` | demo-s04 | 42500 | 425 | none | in-stock, 210 |
| demo-p06 | Mustard oil, 1 litre bottle | grocery / `prod-grocery` | demo-s04 | 28500 | 285 | none | in-stock, 3 (low) |
| demo-p07 | Moisturising cream, 100 ml | beauty / `prod-beauty` | demo-s05 | 65000 | 650 | 82000 `lowest-30d` | in-stock, 88 |
| demo-p08 | Over-ear headphones, wired | electronics / `prod-electronics` | demo-s01 | 349900 | 3,499 | none | out-of-stock, 0 |
| demo-p09 | Table lamp with fabric shade | home / `prod-home` | demo-s06 | 185000 | 1,850 | 240000 `previous` | in-stock, 25 |
| demo-p10 | Football, size 5 | sports / `prod-sports` | demo-s07 | 95000 | 950 | none | in-stock, 54 |
| demo-p11 | Baby feeding bottle, 250 ml | baby / `prod-baby` | demo-s05 | 45000 | 450 | none | in-stock, 130 |
| demo-p12 | Refrigerator, 320 litre, frost free | appliances / `prod-appliances` | demo-s06 | 12499900 | 1,24,999 | 13999900 `lowest-30d` | in-stock, 6 |
| demo-p13 | Bangla short-story collection, paperback | books / `prod-books` | demo-s08 | 55000 | 550 | 70000 `mrp` | in-stock, 97 |
| demo-p14 | Plush bear, 40 cm | toys / `prod-toys` | demo-s07 | 78000 | 780 | none | in-stock, 31 |
| demo-p15 | Silver ring with stone setting | jewellery / `prod-jewellery` | demo-s03 | 2450000 | 24,500 | none | in-stock, 4 (low) |
| demo-p16 | Running shoes | footwear / `prod-footwear` | demo-s07 | 289900 | 2,899 | 359900 `lowest-30d` | in-stock, 29 |
| demo-p17 | Canvas tote bag | bags / `prod-bags` | demo-s02 | 89000 | 890 | none | in-stock, 76 |
| demo-p18 | Digital thermometer | health / `prod-health` | demo-s05 | 72000 | 720 | none | in-stock, 58 |
| demo-p19 | Car tyre, 185/65 R15 | automotive / `prod-automotive` | demo-s06 | 685000 | 6,850 | none | in-stock, 12 |
| demo-p20 | Cat food, dry, 1.2 kg | pet / `prod-pet` | demo-s04 | 115000 | 1,150 | 135000 `lowest-30d` | in-stock, 44 |
| demo-p21 | Balcony garden starter kit | garden / `prod-garden` | demo-s08 | 64000 | 640 | none | preorder, count `null` |
| demo-p22 | Canvas backpack, 20 litre | bags / `prod-bags` | demo-s02 | 165000 | 1,650 | none | made-to-order, count `null` |
| demo-p23 | Raw honey, 500 g jar | grocery / `prod-grocery` | demo-s08 | 58000 | 580 | none | backorder, count `null` |
| demo-p24 | Smart watch, heart-rate sensor | electronics / `prod-electronics` | demo-s01 | `null` | unavailable | none | unknown, count `null` |

Design intent of the spread:

- All 18 `prod-` category scenes are exercised by at least one
  product, so the catalogue doubles as the product-art contact sheet
  in context. Fashion, electronics, grocery, and bags repeat, because
  grids need neighbours.
- Price magnitudes cover every grouping case: hundreds (demo-p06),
  thousands (demo-p01), tens of thousands (demo-p02, demo-p15), and
  lakh grouping (demo-p12 at 1,24,999 — the case en-BD grouping would
  render wrongly). One price carries poisha (demo-p04, 3,250.50) so
  decimal rendering is exercised by real catalogue data, not only by
  a specimen.
- Reference kinds cover all three: `lowest-30d` earns a floored
  percent (demo-p01: floor of 75000/199900 = 37 percent; demo-p12:
  floor of 1500000/13999900 = 10 percent), `mrp` renders struck with
  its label and no percent (demo-p03, demo-p13), `previous` renders
  as was-price with no percent and no save claim (demo-p09). No
  product carries a reference without its kind; that state exists
  only as a labelled error fixture (section 12.2).
- Exactly one listing is sponsored (`demo-p20`), so sponsored
  labelling, sort exclusion, and rail disclosure are demonstrable
  without turning the grid into an ad surface.
- `demo-p01` is the home-strip product. Its price, reference, and
  seller are the same values the home spec fixes (124900 poisha,
  reference 199900 `lowest-30d`); the home strip renders it without
  the reference on the card and with it on the price-tag specimen,
  per `showcase-home.md` section 8.2. One product, two honest
  presentations, no second invented earbud.

### 3.2 Category rail data

The 18 categories in rail order, each with English name, Bangla name,
`cat-` icon key, and a product count derived from the catalogue —
never typed. Counts derived from a 24-product fictional catalogue are
small and are labelled demo counts by the panel disclosure; the rail
demo must not inflate them to marketplace scale. A category with a
derived count of zero does not occur in this dataset by construction
(section 3.1); the zero-count category state is an edge scenario with
an explicit override (section 12.2), not catalogue data.

### 3.3 Stock states

Stock is an object: `mode`, `count` (exact integer or `null`),
`threshold` (low-stock policy, default 5), `updatedAt` (freshness,
against demo now), `scope` (seller plus variant). The catalogue
covers every mode:

| Mode | Products | Rendering contract exercised |
|---|---|---|
| in-stock, comfortable | demo-p01 (42) and most | No scarcity copy; exact count shown only where the surface shows counts |
| in-stock, low (count at or below threshold) | demo-p06 (3), demo-p15 (4) | "Only 3 left" derived from the exact count, never asserted without it |
| in-stock, threshold boundary | demo-p12 (6, just above 5) | No low-stock treatment; proves the boundary is the threshold, not a mood |
| out-of-stock | demo-p08 (0) | Notify-me path, wishlist kept, add-to-cart absent with reason |
| preorder | demo-p21 | Release date absolute, money timing stated, cancellation right stated |
| backorder | demo-p23 | Expected restock date absolute, no charge-before-dispatch ambiguity |
| made-to-order | demo-p22 | Lead time in days, made-after-order stated before purchase |
| unknown | demo-p24 | Unknown is the default rendering; never silently in-stock |
| discontinued | scenario override on demo-p08 | Terminal state, recovery to similar products, distinct from out-of-stock |

Freshness: every `updatedAt` is within 24 hours before demo now, and
low counts within 60 minutes, so the catalogue renders fresh. Stale
and expired freshness are scenario overrides with stated ages
(section 12.2), computed against the demo clock so they never drift
into a different state as real time passes.

### 3.4 Variants

Six products carry variants; the rest are single-variant listings and
must not grow a picker.

| Product | Axes | Purchasable combinations | Honesty case built in |
|---|---|---|---|
| demo-p03 panjabi | size (M, L, XL), colour (white, teal, maroon) | 8 of 9 | XL maroon is not-made (never existed); L teal is out-of-stock — the two states are distinct in data, not just copy |
| demo-p04 saree | colour (red, green, blue) | 3 of 3 | Colour names carry plain-family words beside any fancy name; swatch plus visible name |
| demo-p05 rice | pack (5 kg, 10 kg, 25 kg) | 3 of 3 | Pack is not quantity; each pack shows full price and unit price per kg |
| demo-p07 cream | capacity (50 ml, 100 ml, 200 ml) | 3 of 3 | Unit price per 100 ml on every option; cheapest per-unit is not the default selection |
| demo-p16 shoes | UK size (6–11), colour (black, grey) | 10 of 12 | Two sizes out-of-stock with exact counts on neighbours; size carries cm measurement sublabel |
| demo-p02 phone | storage (64 GB, 128 GB, 256 GB) | 3 of 3 | Price delta per option against the named base variant; headline range over purchasable completions only |

No variant is pre-selected in any scenario except the three sanctioned
cases (deep link, exactly one purchasable variant, explicit host
default that resolves purchasable), each labelled in its caption.
Variant prices are absolute poisha per combination; deltas are
derived, never stored.

### 3.5 Unit pricing

Grocery and capacity products carry `unit` inputs: demo-p05
(42500 poisha for 5 kg, unit price 8500 poisha per kg), demo-p06
(28500 per litre), demo-p20 (115000 for 1.2 kg), demo-p23 (58000 for
500 g, unit price per 100 g). Unit price is derived by division with
the rounding rule stated in the price spec and validated in
section 11; where division is inexact the dataset stores the
derivation inputs and the rendered unit price is the rounded value
with its denominator, never a stored float.

---

## 4. Sellers

### 4.1 The 8 sellers

| ID | Display name | District, division | Member since | Catalogue |
|---|---|---|---|---|
| demo-s01 | Nodi Electronics (Demo) | Dhaka, Dhaka | 2023-03-14 | demo-p01, p02, p08, p24 |
| demo-s02 | Charpara Fashion (Demo) | Narayanganj, Dhaka | 2023-09-02 | demo-p03, p17, p22 |
| demo-s03 | Jamdani House (Demo) | Tangail, Dhaka | 2022-11-20 | demo-p04, p15 |
| demo-s04 | Haor Grocery (Demo) | Sylhet, Sylhet | 2024-01-08 | demo-p05, p06, p20 |
| demo-s05 | Padma Care (Demo) | Rajshahi, Rajshahi | 2024-06-17 | demo-p07, p11, p18 |
| demo-s06 | Meghna Home (Demo) | Chattogram, Chattogram | 2023-05-30 | demo-p09, p12, p19 |
| demo-s07 | Surma Sports (Demo) | Cumilla, Chattogram | 2024-10-03 | demo-p10, p14, p16 |
| demo-s08 | Barendra Books and Garden (Demo) | Khulna, Khulna | 2025-08-19 | demo-p13, p21, p23 |

District and division pairings are geographically correct and
validator-checked against the embedded 64-district table. Seller
locations spread across five divisions so delivery-zone scenarios
(section 6.3) have real distance variety: a Dhaka buyer ordering from
demo-s04 (Sylhet) and demo-s01 (Dhaka) produces two parcels with
different zones and fees from catalogue data alone.

`demo-s08` is the new-seller fixture: member since 2025-08-19, few
completed orders, metrics in the small-sample tier (section 4.3). Its
seller card renders the neutral new-seller state, not a low score.

### 4.2 Verification scope

Verification is a scope object, never a boolean badge:
`identityChecked` (date), `payoutAccountChecked` (date),
`tradeLicenceChecked` (date or absent). Six sellers carry all three,
demo-s07 carries identity and payout only, demo-s08 carries identity
only. The seller-card demo therefore shows three distinct scopes, and
the disclosure text beside any seal states exactly what was checked
and when — in the fictional world, at demo dates. No seller is
described as "trusted", "verified seller" without scope, or "official
store"; those strings are banned demo content (section 10.2).

### 4.3 Seller metrics (defined, denominated, windowed)

Each seller carries the five defined metrics, each as numerator,
denominator, and window — never as a bare percent:

| Metric | Stored form | Example (demo-s01) |
|---|---|---|
| Response rate and median speed | responded / conversations, 90 days; median minutes | 412 / 438 in 90 days; median 38 minutes |
| Dispatch on time | on-time / confirmed orders, 90 days | 1,204 / 1,261 in 90 days |
| Seller-attributed cancellation | cancelled / confirmed orders, 90 days | 9 / 1,261 in 90 days |
| Disputes | disputes / delivered orders, 180-day cohort | 14 / 2,318 |
| Tenure | first completed sale date, active months | since 2023-03-21, 31 active months |

Rules the dataset obeys so components can render honestly:

- Denominators are the full confirmed-order cohort; exclusions, where
  a scenario demonstrates them, are capped and disclosed in the
  scenario caption.
- Small samples render as fractions before percents: demo-s08
  dispatch is 11 / 12, rendered as a fraction with the small-sample
  line, never as 92 percent and never as 100 percent at any sample
  size below the badge gate.
- No composite score exists in the dataset. There is no field a
  component could render as a single seller rating, by design.
- Metric windows end at demo now. A metric whose window would end
  after demo now is a validation failure.

---

## 5. Reviews, ratings, and questions

### 5.1 Rating distributions (authoritative)

Nine products carry a rating distribution: five integer counts,
verified-delivered only, from which average, total, percents, and
negative share are derived. The other fifteen carry no `rating`
object and render the no-reviews state — the majority case in a real
catalogue, and the dataset keeps it the majority.

| Product | 5 | 4 | 3 | 2 | 1 | Total | Derived average | Case |
|---|---|---|---|---|---|---|---|---|
| demo-p01 | 86 | 31 | 9 | 4 | 2 | 132 | 4.5 | Typical, healthy |
| demo-p02 | 41 | 18 | 6 | 3 | 1 | 69 | 4.4 | Typical |
| demo-p03 | 3 | 1 | 0 | 0 | 0 | 4 | 4.8, small-sample line | Small sample: percents suppressed, caution shown |
| demo-p06 | 22 | 9 | 5 | 6 | 8 | 50 | 3.6 | Negative share 28 percent: callout triggers |
| demo-p07 | 57 | 24 | 11 | 5 | 3 | 100 | 4.3 | Round total for percent checking |
| demo-p12 | 12 | 5 | 2 | 1 | 0 | 20 | 4.4 | Minimum total for negative-share rule, not triggered |
| demo-p16 | 38 | 2 | 1 | 2 | 35 | 78 | 3.1 | Bimodal: split ratings, prefix required |
| demo-p17 | 0 | 0 | 0 | 0 | 0 | 0 | none | Zero verified, some unverified (section 5.2) |
| demo-p20 | 64 | 27 | 8 | 3 | 2 | 104 | 4.4 | Sponsored listing, rating independent of sponsorship |

Derived averages above are rounded to one decimal for this table; the
component derives from counts and applies the numeral cap (4.9 unless
every review is five stars; no product in the dataset earns a 5.0,
and none is given one). Histogram percents derive by largest
remainder and sum to 100; demo-p07 at total 100 makes the arithmetic
auditable by eye.

Pooling disclosure: demo-p16's distribution pools both colours and
all sizes; its scope sentence says so, and the variant-filtered view
is a scenario with its own smaller distribution, never a recomputed
slice presented as the headline.

### 5.2 Individual reviews

Twelve reviews, each tied to a product, a verification tier, and a
date before demo now:

| ID | Product | Stars | Tier | Case |
|---|---|---|---|---|
| demo-r01 | demo-p01 | 5 | delivered | Typical positive, variant named, helpful counts present |
| demo-r02 | demo-p01 | 4 | delivered | Balanced, seller response attached with date |
| demo-r03 | demo-p01 | 2 | delivered | Critical, specific, seller response attached |
| demo-r04 | demo-p06 | 1 | delivered | Quality complaint, photo strip labelled buyer photo (art key stand-in, section 10.1) |
| demo-r05 | demo-p04 | 5 | delivered | Long Bangla body, the long-text fixture |
| demo-r06 | demo-p16 | 5 | delivered | Bimodal pole: fit praised, size named |
| demo-r07 | demo-p16 | 1 | delivered | Bimodal pole: sizing complaint, same size as demo-r06 |
| demo-r08 | demo-p07 | 4 | delivered | Incentivised, labelled, excluded from the average |
| demo-r09 | demo-p17 | 5 | ordered | No chip, excluded from headline, visible in list with tier label |
| demo-r10 | demo-p17 | 4 | none | Labelled unverified because the list mixes tiers |
| demo-r11 | demo-p12 | 5 | delivered | Delivery and installation mentioned, district named |
| demo-r12 | demo-p02 | 3 | delivered | Edited review: edited date shown beside created date |

Rules: the twelve are a labelled subset wherever a list renders
("Showing 12 of 132" style scope lines use the distribution total,
never the subset length, as the denominator). Helpful and
not-helpful are separate counts; no review starts with the visitor's
vote included, and the count contract is stated in the scenario
caption. Review bodies contain no phone number, no external link, no
emoji, no brand name, and no claim about the marketplace ("best site
ever") — they review the product. Star values in the subset are
consistent with the product distribution's shape; the validator
checks the subset does not contradict the distribution (a 1-star
review cannot exist for a product whose 1-count is zero).

### 5.3 Questions and answers

Six Q&A items across demo-p01, demo-p03, demo-p12, and demo-p21,
covering the closed answerer-role vocabulary: seller answer with
verification scope, verified-buyer answer, community answer labelled
as such, marketplace answer, an unanswered question showing asked
time and expected answerer, and a superseded answer kept accessible
with its notice and reconfirmed date. Asked, answered, edited, and
reconfirmed dates are all before demo now and correctly ordered.
Helpful counts follow the same contract as reviews. No answer
contains a phone number or an invitation to transact off-platform;
one question attempts it and is shown in the held moderation state,
which is the honest way to demo moderation.

---

## 6. Cart, checkout, vouchers, delivery, addresses, search

### 6.1 Canonical cart and checkout scenario

One canonical cart, referenced by cart drawer, cart line item, price
summary, free-delivery progress, checkout sections, and sticky bars,
so every surface shows the same money:

| Line | Item | Qty | Unit (poisha) | Line total |
|---|---|---|---|---|
| 1 | demo-p01 earbuds (demo-s01, Dhaka) | 1 | 124900 | 124900 |
| 2 | demo-p06 mustard oil (demo-s04, Sylhet) | 2 | 28500 | 57000 |
| 3 | demo-p17 tote bag (demo-s02, Narayanganj) | 1 | 89000 | 89000 |

- Merchandise subtotal: 270900 poisha (2,709 taka).
- Parcels: parcel A (demo-s01) 124900, parcel B (demo-s04) 57000,
  parcel C (demo-s02) 89000. Delivery is per parcel, never pooled:
  A 6000 (inside Dhaka), B 12000 (outside Dhaka), C 8000 (suburb).
  Total delivery 26000.
- Voucher demo-v01 applied: 20000 poisha off merchandise, allocated
  per parcel in the summary ledger, named by code.
- Payable total: 270900 − 20000 + 26000 = 276900 poisha (2,769 taka).
- Payment split scenario (COD with delivery-charge advance, outside
  Dhaka buyer variant): paid now 26000 (delivery charges), due on
  delivery 250900. The due-on-delivery amount leads the summary, per
  the COD trust rules. The inside-Dhaka variant is full COD: paid
  now 0 with reason stated, due 276900.
- Free-delivery variant: parcel A threshold 150000 poisha, basis
  after discounts, scope per parcel. Parcel A at 124900 minus its
  voucher allocation does not qualify; the progress bar shows the
  exact remaining amount for parcel A only and never aggregates the
  three parcels into one bar. A second variant raises quantity so
  parcel A qualifies and the fee row shows free with its reason.

Cart edge variants (scenario overrides, each captioned): line gone
out of stock after adding (demo-p08 added before it sold out, excluded
from payable subtotal with the split stated), price increased since
adding (demo-p09 was 175000, now 185000, was/now shown, checkout
blocked until acknowledged), price decreased (shown with equal
prominence), quantity at limit with binding reason (demo-p06 limit 3,
stock-bound), saved-for-later line, and empty cart. The seeded cart
count defect from Phase 1 must not recur: every cart badge in the
showcase starts from this scenario's real line count or from zero,
never from a decorative number.

### 6.2 Vouchers

| ID | Code shown | Terms (stored, complete) | State |
|---|---|---|---|
| demo-v01 | DEMO200 | 20000 poisha off merchandise, minimum spend 200000, expires 2027-01-31 | Applied in canonical cart |
| demo-v02 | DEMO10 | 10 percent off, cap 15000 poisha, minimum spend 100000, seller scope demo-s01, expires 2027-02-15 | In wallet, collectable |
| demo-v03 | DEMOFREEDEL | Free delivery on parcel scope, zone inside Dhaka, expires 2027-01-15 | In wallet, replaces progress bar when applied |
| demo-v04 | DEMOOLD | 10000 poisha off, expired 2026-11-30 | Expired state, visible with reason, not silently removed |
| demo-v05 | DEMOBIG | 50000 poisha off, minimum spend 1000000 | Locked state: minimum not met, shortfall exact |

Every voucher carries scope, basis, minimum, cap where percent,
expiry as an absolute date, and stacking rule. Percent without cap
does not exist in the dataset. Codes are visibly demo codes; no code
resembles a real campaign code. Expiry dates are after demo now
except demo-v04, whose expired state is the point; because demo now
is fixed, demo-v01 never expires under the visitor (section 9.3).

### 6.3 Delivery zones and options

Four buyer zones with per-zone fee pairs: inside Dhaka, Dhaka suburb
(Gazipur, Narayanganj), district sadar, upazila/remote. Options:
standard courier, express courier, pickup point (with distance and
hours), and one unavailable option per zone shown disabled with its
reason (express unavailable in upazila/remote; pickup unavailable
where no point exists). Every option carries absolute ETA dates
derived from demo now (order today, delivery between two named
dates), cutoff time, and COD availability per method. No option
defaults a missing price to free: the pending-charge state is a
scenario where the zone is unresolved, rendered as pending, and the
free-delivery bar hides behind the neutral add-address line rather
than showing the cheapest zone.

### 6.4 Saved addresses

Three saved addresses for the fictional buyer, each labelled
`Demo address` in its label field:

| ID | Label | Division / district | Case |
|---|---|---|---|
| demo-a01 | Home (Demo) | Dhaka / Dhaka | City-area branch: area, road, house, landmark |
| demo-a02 | Village home (Demo) | Chattogram / Cumilla | Rural branch: union, village, landmark first-class, long Bangla landmark text |
| demo-a03 | Office (Demo) | Khulna / Khulna | Pourashava branch, delivery instructions present |

House and road numbers are invented on generic road names; no address
is a real person's. Phone fields in address data are masked forms
only (section 10.2): the dataset stores no full dialable number, so
no surface can leak one. Postal codes are format-valid and
district-plausible, marked optional in every form scenario.

### 6.5 Search vocabulary

Eighteen search terms across English, Bangla script, and Banglish,
each mapped to catalogue results or to an honest zero:
`earbuds`, `wireless earbuds`, Bangla for earbuds and for saree,
`shari`, `panjabi`, Bangla for panjabi, `rice 5kg`, `chal`,
`mustard oil`, `shorishar tel`, `fridge`, `refrigerator`,
`running shoes`, `juta`, `honey`, `modhu`, and one zero-result term
(`demo nonexistent widget`) that drives the zero-results recovery
ladder. Recent-search and trending groups are labelled as demo data;
trending is never presented as measured popularity. Suggestions show
category scope and exact result counts derived from the catalogue
(24 products), never inflated counts.

### 6.6 Compare data

Two compare sets: offers mode (demo-p01 from demo-s01 against the same
listing shape from a second fictional offer row with different price,
delivery, and seller metrics — labelled as a second demo offer, not a
second catalogue product) and specs mode (demo-p02 against demo-p24,
where demo-p24 has missing spec values rendered as "Not listed",
one "Not applicable", and one explicit "No", never blank or zero).
Total landed cost is shown only where every part is exact;
demo-p24's unavailable price suppresses the extremum chip for its
row. No winner is computed anywhere in the data.

---

## 7. Orders and notifications

### 7.1 The 6 orders

Display identifiers `DEMO-2401` to `DEMO-2406`, placed before demo
now, one per status family:

| Display ID | Placed | Status | Parcels | Money case |
|---|---|---|---|---|
| DEMO-2401 | 2026-12-22 | Out for delivery | 1 (demo-s01) | COD due on delivery 130900 (124900 + 6000 delivery), paid now 0 with reason |
| DEMO-2402 | 2026-12-20 | Partially delivered | 2 (demo-s04 delivered, demo-s02 in transit) | Split paid/due per parcel; aggregate header exception-first |
| DEMO-2403 | 2026-12-18 | Delivered | 1 (demo-s03) | Paid in full 333050 (demo-p04 325050 + 8000 delivery); return window open with absolute end date |
| DEMO-2404 | 2026-12-21 | Delivery attempt failed | 1 (demo-s07) | Reason from closed vocabulary, reschedule action, COD due unchanged |
| DEMO-2405 | 2026-12-15 | Cancelled before dispatch | 1 (demo-s05) | Advance refunded: refund ledger with destination masked, three clocks shown |
| DEMO-2406 | 2026-12-23 | Placed, awaiting confirmation | 1 (demo-s08) | New seller, confirmation ETA stated as range, no charge taken yet stated |

Every parcel carries status, status-at timestamp, source label
(courier scan, seller action, system), and tracking state: label
created and handed to courier are distinct, and a tracking identifier
exists only after the acceptance scan — DEMO-2406 has none, and its
timeline says why. Tracking identifiers, where present, are visibly
fictional (`DEMO-TRK-…`). ETA is always a range of absolute dates
with an updated-at time; no countdown, no percent-complete anywhere
in order data. Money per order reconciles: lines plus delivery minus
discount equals paid plus due plus refund-pending, to the poisha,
validator-checked.

Return and refund data hangs off DEMO-2403 (eligible, window end
absolute, cost bearer named, remedy named) and DEMO-2405 (refund
completed, destination masked mobile-banking account, clocks closed
with dates). The restrictive case is present too: demo-p11 (baby
bottle, hygiene) carries a not-eligible return term with equal
prominence, so the dataset never implies everything is returnable.

### 7.2 Order lookup

Guest lookup accepts a display identifier plus a phone field. The
dataset provides the identifiers above; the phone field starts empty
and the demo never requires a real number: the simulated lookup
succeeds for any `DEMO-24xx` identifier with any format-valid phone
input, fails generically and identically for unknown identifiers,
and its caption states the simulation. The phone value is never
stored, never placed in a URL, and never echoed in the event log
beyond redaction. This is the only honest way to demo lookup without
a dialable number in the dataset.

### 7.3 Notifications

Six notifications: order shipped, out for delivery, price drop on a
wishlist item (with previous price and date), voucher expiring
(absolute date), seller reply to a question, and one marketing
notification that is excluded from the bell count by construction.
Unread count is derived (4 unread of 6, marketing excluded from the
badge grammar as the notification spec requires), read state is
host-confirmed in the simulation, and no notification carries a fake
urgency deadline.

### 7.4 Wishlist data

Four wishlist entries: demo-p08 (out of stock, notify opt-in offered),
demo-p09 (price dropped from price-at-save 195000 to 185000, checked
at a stated time), demo-p12 (price increased from price-at-save
11999900 to 12499900, shown with equal prominence), demo-p03 variant
`demo-p03-l` in teal (variant since gone out of stock, re-selection
path). Price-at-save is integer poisha with a saved-at date; drop
claims carry current price, price-at-save, and checked-at, always
together.

---

## 8. Fictional-data disclosure placement rules

### 8.1 The three disclosure forms

| Form | Text (English source) | Where |
|---|---|---|
| Full | "Demo data is fictional. Products, prices, and sellers are invented for demonstration; the components and their arithmetic are real." | Home demo strip heading block; patterns pages; any composed storefront demo |
| Short | "Fictional demo data" / "Live component. Demo data is fictional." | Detail playground caption, states gallery caption, index preview caption, demo panel toolbar |
| Inline marker | `(Demo)` in seller display names, `DEMO-` order identifiers, `Demo` voucher codes, "Illustration" chip on art | Inside the data itself, so cropped screenshots still disclose |

Bangla forms are authored strings in the showcase catalog, native-
reviewed, present in every language mode. Disclosure text renders in
`--bz-text` at `body-sm` or larger, never in muted colour, never
below caption size, never dismissible, never behind hover, tooltip,
or disclosure widget.

### 8.2 Placement matrix (minimum, per surface)

| Surface | Required disclosure |
|---|---|
| Home mini-demo strip | Full form under the heading plus short form in the strip toolbar (`showcase-home.md` 8.1, 8.4); simulated controls carry "demo" in label or caption |
| Components index previews | Short form as preview caption on every live preview, plus the index footer line; schematics carry no data and need no disclosure |
| Component detail playground | Short form caption under the Playground heading, always present, plus "Simulated" in any simulating preset's label or caption with its fixed timing |
| Component detail states gallery | Short form in the gallery caption; each simulated cell labelled "Simulated"; each deadline cell shows its absolute end |
| Patterns (composed recipes) | Full form at the top of the composed demo region, repeated in short form at any region a visitor could screenshot in isolation (cart drawer, checkout summary) |
| Foundations specimens | Short form wherever a specimen shows a price, rating, or seller value (colour, typography, icon pages); pure token or glyph specimens need none |
| Code snippets | Caption above the code block stating values are fictional demo values; the copied code itself carries no injected comment, and attribute values are the dataset values so code and preview agree |
| Event log | No separate disclosure; payload values are dataset values and Class D keys are redacted; the playground caption covers the region |
| Footer | "Demo data on this page is fictional" as a backstop line; the footer alone never satisfies any row above |

### 8.3 Proximity and tier rules

- Disclosure sits inside the same section or panel as the data,
  before the data in reading order or directly under the section
  heading. A disclosure separated from its data by a scroll, a tab,
  or another section does not count.
- Tier rule for inline markers: inside a region already carrying the
  full or short disclosure, seller names may render without the
  `(Demo)` marker only where the component's own spec fixes the name
  form (the home strip's `Demo seller`). Everywhere else the marker
  is part of the data. The catalogue default is marker-on; marker-off
  is the captioned exception, never the reverse.
- Simulated flows are labelled at the flow: the control or preset
  that simulates a host response says "Simulated" (or "demo" on home,
  per its spec) and states its fixed timing and whether it can fail,
  before it runs.
- Screenshots and social previews of showcase pages are composed so
  the short disclosure is inside the frame; a marketing crop that
  removes disclosure is a defect, not a crop choice.

---

## 9. Determinism and the demo clock

### 9.1 Demo now

**Demo now is 2026-12-24T12:00:00+06:00** (Asia/Dhaka), stated in
this spec, in the data module, and in the showcase honesty foundation
page. Every dataset timestamp is authored relative to it: reviews,
orders, metrics windows, and freshness ages before it; ETAs, voucher
expiries, preorder release, and return-window ends after it. The
dataset never reads the visitor's clock.

### 9.2 The demo clock for live demos

Time-dependent components (countdown, OTP resend timer, toast undo
window, skeleton escalation) need a moving clock; honesty needs that
clock to be the demo's, not the visitor's life. The showcase provides
a demo clock: demo now plus elapsed session time since the demo
mounted. Consequences:

- A countdown preset ends at a fixed absolute demo instant (for
  example demo now plus 5 hours 40 minutes, rendered with its
  absolute end date and time and a "Simulated demo deadline"
  caption). It ticks truthfully against the demo clock, reaches its
  ended state if left running, and never restarts, extends, or
  resets on reload into a fresh fake urgency — reload restarts the
  session elapsed, and the caption states the deadline is simulated
  and session-relative in exactly those words.
- Freshness ages, "listed 3 days ago", and ETA ranges compute against
  the demo clock, so a screenshot taken next year shows the same
  ages as one taken today, and the honesty page states the demo-now
  date so the fixed frame is itself disclosed.
- OTP and loading simulations use fixed disclosed timings (resend
  available after 30 simulated seconds, host confirms after 1
  second) driven by the session clock; they are simulations of
  timing, labelled as such, and never claim a message was sent.

### 9.3 No fake deadlines that expire

Because demo now is fixed, no voucher, campaign, or price in the
dataset expires as real time passes: demo-v01 expiring 2027-01-31 is
always 38 days after demo now. The one expired voucher (demo-v04)
is expired relative to demo now on purpose and stays expired. A
dataset edit that moves demo now must re-derive every relative
state in the same change and re-run validation; moving demo now to
make a stale screenshot look fresh without re-deriving is banned.

### 9.4 Ordering and selection

Arrays are authored in display order. Sort scenarios sort by the
declared keys with stable identifier tie-breaks, computed at render
from dataset fields, so "price low to high" over the catalogue is
checkable. No shuffle, no seeded random, no "trending" computed from
anything but the authored search vocabulary. Pagination and load-more
scenarios page through the 24-product catalogue at the batch sizes
the pagination spec fixes; the last page is short, and its range text
states the real total (24), never an inflated catalogue size.

---

## 10. Imagery and banned demo content

### 10.1 Imagery via `prod-` keys only

- Every product's imagery is its `artKey` rendered through the
  product-art component, with the visible "Illustration" disclosure
  chip on every card, gallery stage, and thumbnail, no exceptions in
  the showcase (`product-art.md` 10.3). Gallery scenarios use the
  four view compositions (`front`, `detail`, `packaging`, `scale`)
  of the product's own scene; scale view carries "Illustration — not
  to scale".
- Buyer-photo review media (demo-r04) is represented by the product's
  art key in a photo-strip slot labelled "Buyer photo (demo
  illustration)" — the label carries both facts, because calling art
  a photo would be the exact dishonesty the strip exists to prevent.
- `prod-no-photo` appears in exactly two scenario kinds: a seller
  listing with no media supplied (production absence, captioned as
  such), and the broken-photo fallthrough. `prod-generic` appears
  only in the unknown-key error fixture, captioned as a fallback,
  never as a chosen category image.
- No demo surface sets a photo URL attribute. The media precedence
  slot and photo paths are documented in API tables and exercised by
  validator fixtures, not by demo data pretending to be photography.

### 10.2 Banned demo content (validator-enforced)

1. Real brand, marketplace, courier, bank, or mobile-banking names,
   logos, or trade dress, in any field, including review bodies.
2. Emoji or pictographic symbols in any demo string; icon-typed
   fields carry manifest keys only.
3. Full dialable phone numbers in any format. Masked forms only
   (`+880 17xx xxx 210` shape, masking rendered as text, never
   digits that complete a number); input fields start empty.
4. Real-looking email addresses. The only addresses in the dataset
   use the `.invalid` domain (`demo@bazaarui.invalid`).
5. Payment account numbers, card numbers (even test-card patterns
   that resemble real schemes in a payment demo), wallet identifiers,
   or OTP codes prefilled anywhere. OTP demos start empty; the
   simulated code is never displayed as if received by SMS.
6. Street addresses of real people, real shop addresses, map pins on
   real premises. District-level geography is correct; premises are
   invented and labelled demo.
7. Invented trust claims: "trusted", "100 percent safe", "easy
   returns", "secure payments" unqualified, "official store",
   "best seller" as a badge, download or user counts, testimonials
   about BazaarUI or Demo Bazaar, star counts for the library.
8. Fake urgency and scarcity copy: viewer counts, "selling fast",
   seeded sold-progress, evergreen countdowns, stock claims without
   exact counts, discount percents without `lowest-30d` reference.
9. Prices, ratings, or counts inflated to marketplace scale to look
   impressive. The catalogue is 24 products and says so wherever a
   total is shown.
10. Health, efficacy, or safety claims in product copy ("cures",
    "doctor approved", "100 percent pure" as a guarantee). Product
    names and specs are descriptive only; demo-p23 is "raw honey",
    and its spec list states weight and packaging, not purity.
11. Religious, political, or festival targeting copy that implies a
    real campaign. Seasonal scenario labels, where used, are generic
    ("Seasonal sale (demo)") with absolute demo dates.
12. Any string that instructs the visitor to transact, pay, call, or
    message outside the demo. Demo CTAs act inside the simulation or
    navigate the showcase.

### 10.3 Trust-claim demo data

The trust badge and assurance components need claim data to demo;
the dataset provides exactly one structured claim set, scoped to the
fictional guarantor: guarantor "Demo Bazaar (fictional)", scope
"orders placed in this demo", limit and remedy stated in full, expiry
after demo now. It renders only on the trust components' own detail
page and in the checkout pattern beside the payment section, always
with the fictional guarantor visible. It never appears in the
showcase footer, home page, or market-footer demo as if BazaarUI
itself guaranteed anything. The market-footer demo uses the same
structured claim with the fictional guarantor, or renders the
no-claim form; appliers choose per the footer spec, and the choice is
captioned.

---

## 11. Dataset validation rules

The validator (Phase 3, CI) checks the dataset as data, before any
browser check. Every rule is a hard failure with the entity identifier
in the message.

- **V-01 Schema.** Every entity matches its section 2.2 shape: closed
  field sets, closed enums, integer poisha (no floats, no numeric
  strings), ISO datetimes with offset, identifiers unique and
  well-formed.
- **V-02 Referential integrity.** Every `sellerId`, `productId`,
  `variantId`, parcel, line, review, question, and scenario reference
  resolves. No orphan entity; no entity unreferenced by any scenario
  or surface (dead data is removed, not kept for later).
- **V-03 Money arithmetic.** Cart, checkout, order, refund, and
  wishlist figures recompute exactly: line totals, parcel subtotals,
  voucher allocation sums to the voucher value, payable equals
  merchandise minus discount plus delivery, paid plus due plus
  refund-pending equals payable. One poisha of drift fails.
- **V-04 Reference gating.** Reference price and kind appear together
  or not at all; reference exceeds price where a saving is implied;
  derived percent (floor) matches any percent a scenario caption
  states; `mrp` and `previous` scenarios state no percent.
- **V-05 Rating integrity.** Distribution counts are non-negative
  integers; total is their sum; derived average and histogram
  percents (largest remainder, sum 100) match captions; review subset
  star values do not contradict distribution counts; incentivised and
  non-delivered reviews are excluded from the distribution they sit
  beside; no average of 5.0 or 0.0 is derivable from dataset counts.
- **V-06 Seller metrics.** Numerator never exceeds denominator;
  windows end at or before demo now; tenure start precedes member-
  since consistency rules; small-sample sellers are flagged for
  fraction rendering; no composite-score field exists.
- **V-07 Stock coherence.** Mode and count agree (out-of-stock count
  is 0; unknown, preorder, backorder, made-to-order counts are
  `null`); low-stock derivation matches threshold; variant
  combination counts match the axes; not-made and out-of-stock
  combinations are distinct records; freshness ages against demo now
  are inside ceilings for catalogue data.
- **V-08 Time coherence.** Every timestamp is correctly ordered
  against demo now for its kind (placed before shipped before
  delivered; asked before answered before reconfirmed; voucher expiry
  after demo now except the one expired fixture, allowlisted by
  identifier). ETA ranges start before they end and after placement.
- **V-09 Geography.** Every district belongs to its stated division in
  the embedded 64-district table; division and district Bangla names
  match the table; delivery-zone assignment for each address and
  seller district matches the zone table.
- **V-10 Banned content scan.** Section 10.2 as patterns: emoji
  codepoints, brand-name denylist, phone-number shapes (full BD
  mobile pattern in any digit script), email shapes outside
  `.invalid`, URL shapes outside hash routes and `.invalid`,
  banned-claim vocabulary, percent signs in copy without a derived
  source.
- **V-11 Imagery.** Every `artKey` is in the closed `prod-`
  vocabulary and matches its category's scene or a captioned
  exception; no photo URL, data URI, or external reference exists in
  the dataset; gallery view keys pair with a category key.
- **V-12 Language completeness.** Every product, seller, and category
  has `nameBn`; long-text fixtures meet their length floors
  (section 12.4); Bangla strings contain Bangla script and no emoji;
  identifiers, codes, and money fields are ASCII.
- **V-13 Scenario coverage.** Every component family row in
  section 12 has its required scenario kinds present; every scenario
  references existing entities; simulated scenarios declare timing
  and failure behaviour; every preset in the manifest references a
  scenario identifier that exists here.
- **V-14 Determinism.** The data module contains no `Date.now`, no
  `Math.random`, no locale-dependent sort, no network call, no
  storage read. The demo clock is injected by the shell; the dataset
  is importable in a bare test harness and deep-frozen after load.
- **V-15 Size.** Module budgets in section 13.2 hold, measured as
  deterministic gzip in CI.

---

## 12. Scenario matrix per component family

### 12.1 Scenario kinds and composition rules

Seven kinds: **typical** (the catalogue as authored), **edge**
(boundary values from catalogue data or a named override),
**empty** (honest absence per the empty-state kind/reason system),
**error** (invalid or failed input rendering its real unavailable
form), **loading** (skeleton, pending, long-wait on fixed simulated
timings), **long-text** (Bangla long strings, section 12.4), and
**rtl** (direction test mode, section 12.5). A scenario is one
captioned preset or gallery cell; presets per component stay within
the detail spec's cap of 12, and the gallery carries the rest.

Composition rules: a scenario names its entities and its overrides;
overrides never mutate the catalogue (the same product is in-stock in
the grid and out-of-stock in its edge scenario by override, captioned
"Scenario override: stock set to out of stock"). Error scenarios use
invalid values that a real host could send (missing price, reference
without kind, malformed distribution, unknown status) and are
captioned as invalid-data fixtures, so the component's refusal reads
as designed behaviour. Loading scenarios state their simulated timing
in the caption and resolve to content, empty, or error on that timing
— never to an indefinite spinner, and a failure variant exists
wherever a success variant does.

### 12.2 The matrix

Families follow the showcase taxonomy. Each cell names the scenario
content; entity references are to sections 3–7.

**Navigation and layout** (market-header, category-rail/menu,
breadcrumb-trail, mobile-bottom-nav, market-footer):

| Kind | Scenario |
|---|---|
| typical | Header with location Dhaka set, cart count from canonical cart (3 lines, 4 units), wishlist count 4, notifications unread 4; category rail with derived counts; breadcrumb Home / Electronics / demo-p01 |
| edge | Badge at 99-plus (override count 128, exact accessible count stated); location unserviceable; breadcrumb with 9 crumbs collapsing middle; footer with no-claim form |
| empty | Guest header, no location set, zero badges rendered as absent, not zero |
| error | Unknown category icon key falls back to generic, captioned; dead demo link target renders the shell not-found, never a silent redirect |
| loading | Header pending account state reserves space, never flashes sign-in then name |
| long-text | Bangla category names and long seller name in footer columns |
| rtl | Header mirrors, cart icon flips, search icon does not, badges stay on icon wrappers |

**Discovery** (search-bar, filter-panel/chips, sort-select/results
toolbar, pagination/load-more, flash-sale-countdown, promo-banner):

| Kind | Scenario |
|---|---|
| typical | Results page over the 24-product catalogue; filters with facet counts derived from catalogue; sort by price, rating (shrunk, no-rating last), newest by `listedAt`; sponsored demo-p20 chipped in relevance only |
| edge | Countdown live with absolute demo end; countdown ending-soon and ended states; promo banner expired state; price filter excluding demo-p24 (unavailable price) with the exclusion stated; pagination last page short with exact range text |
| empty | Zero-result search term with recovery ladder; filter combination matching nothing with loosen-constraint path |
| error | Invalid sort value renders unavailable, never the first option; countdown with missing ends-at renders nothing, captioned |
| loading | Results skeleton grid box-for-box with product cards; stale results marked while re-sorting; load-more error keeps loaded items with retry |
| long-text | Bangla and Banglish suggestions; long Bangla category filter labels |
| rtl | Filter sheet, chips, and pagination mirror; price range inputs stay bidi-isolated |

**Product** (product-card, price-tag, rating-stars/review-summary,
image-gallery/media-viewer, variant-picker/selector,
quantity-stepper, seller-card, review-card, qa-item, stock-status,
wishlist):

| Kind | Scenario |
|---|---|
| typical | Card grid mixing reference kinds, ratings, and stock modes from the catalogue; gallery with four art views; variant selector on demo-p03; seller card demo-s01 with full metrics; review summary demo-p01 |
| edge | Low stock demo-p06 and demo-p15; threshold boundary demo-p12; bimodal demo-p16 with callout; small-sample demo-p03; negative-share demo-p06; not-made versus out-of-stock variants; quantity at stock-bound limit; price unavailable demo-p24; no-rating majority cards |
| empty | No reviews (15 products), zero verified with unverified present (demo-p17), empty wishlist, unanswered question, gallery with no media (`prod-no-photo`, captioned) |
| error | Reference without kind renders no percent; malformed distribution renders unavailable summary; unknown art key renders `prod-generic` captioned as fallback; invalid price renders unavailable, never zero |
| loading | Card skeleton geometry; add-to-cart pending then confirmed on fixed timing, with a failure variant that rolls back; gallery view switch without layout shift |
| long-text | demo-p04 long Bangla name in card, gallery caption, and wishlist row; demo-r05 long Bangla review |
| rtl | Card price and rating mirror correctly; stars fill from inline-start; art does not mirror; disclosure chip moves to inline-end |

**Cart** (cart-line-item, cart-drawer, coupon-box/voucher-card,
voucher-wallet, price-summary, free-delivery-progress):

| Kind | Scenario |
|---|---|
| typical | Canonical cart (section 6.1) in drawer and summary; voucher wallet with five voucher states; free-delivery progress per parcel |
| edge | Price increased and decreased since adding; line out of stock excluded from payable with split stated; quantity at limit; voucher dropping parcel below free-delivery threshold with net effect stated; lakh-scale summary using demo-p12 |
| empty | Empty cart with CTA, empty wallet, no-voucher coupon box collapsed |
| error | Invalid voucher code with specific error; expired voucher applied shows expired state; summary with mismatched host total suppresses figures, captioned |
| loading | Checkout button pending with amount preserved; coupon applying state that cannot double-apply |
| long-text | Long Bangla product name in line item; Bangla voucher terms |
| rtl | Drawer opens from inline-end; line-item stepper and price columns mirror; amounts bidi-isolated |

**Checkout** (delivery-options, delivery-slot-picker,
address-form/book, phone-field, payment-picker, otp/verification,
checkout-section/sticky-bars):

| Kind | Scenario |
|---|---|
| typical | One-page checkout over canonical cart; three saved addresses; zone-resolved delivery options with absolute ETAs; COD split summary leading with due amount |
| edge | Outside-Dhaka advance variant; express unavailable in upazila zone with reason; slot capacity exact and full slots disabled with reason; rural address branch demo-a02; landline phone input refused with alternate offered |
| empty | No saved address, guest phone-first entry; no delivery option for zone renders serviceability state, not a blank |
| error | Error summary with identical-wording field links; payment pending-unknown with check-status primary and no pay-again; OTP wrong code versus superseded code as distinct errors |
| loading | Place-order pending preserving amount in label; OTP verifying state; payment handoff pending with fee already shown |
| long-text | Long Bangla landmark and delivery instructions; Bangla error messages from the catalog |
| rtl | Form fields mirror; phone and OTP groups stay LTR by design; sticky bar amount bidi-isolated |

**Feedback, trust, and order** (toast-stack, notification-centre,
skeleton/loading, empty-state, error-summary/alert, order-timeline,
order-lookup/status, return/refund, trust-badge/assurance,
compare-tray/table, newsletter/push-optin):

| Kind | Scenario |
|---|---|
| typical | Six orders across status families; notification centre with marketing excluded from bell count; compare offers and specs sets; trust claim with fictional guarantor on its own page |
| edge | Partially delivered aggregate exception-first; attempt-failed reschedule; refund clocks closed and open; compare with missing values suppressing extremum chips; toast queue at cap with dedupe |
| empty | Empty orders, empty inbox, empty compare tray; each empty kind with its reason and recovery, never a dead end |
| error | Order lookup generic failure, byte-identical for unknown identifier; unknown parcel status renders unavailable, never placed; offline banner with queued safe action |
| loading | Timeline skeleton; lookup pending; notification list load-more with exact total |
| long-text | Bangla order status copy; long Bangla notification text |
| rtl | Timeline mirrors with step icons flipping where directional; compare table sticky column moves to inline-start |

### 12.3 Coverage floor

Every shipped component has at least a typical, an empty-or-error,
and a loading-or-edge scenario; every component spec's fixture list
maps to scenario identifiers (V-13). Context states (dark, Bangla,
numerals, RTL, reduced motion, forced-colors simulation) are global
toggles over the same scenarios, not separate data — the matrix's
rtl and long-text columns exist to prove the data survives those
toggles, and acceptance runs them as toggle states (section 14).

### 12.4 Long Bangla text fixtures

Length floors, measured in grapheme clusters: demo-p04 Bangla name at
least 48, demo-s03 Bangla seller name at least 32, demo-r05 Bangla
review body at least 240, demo-a02 Bangla landmark at least 80. These
fixtures must overflow a single-line card title at 320px stage width
in Bangla mode (proving truncation with title, reserved-row
alignment, and no clipping), wrap to at least three lines in review
and address contexts, and contain conjunct characters and at least
one embedded Latin token (a size or model word) so bidi isolation and
line-height rules are exercised by real data. English counterparts
stay normal length; the contrast is the fixture.

### 12.5 RTL scenario data

RTL is a test mode, not a language the dataset claims to support.
RTL scenarios reuse catalogue data under `dir="rtl"` plus one
Arabic-script specimen string, labelled in its caption as an RTL
layout test string, used as a product-name override in one card and
one breadcrumb. Identifiers, prices, phone masks, order identifiers,
and codes remain Latin and bidi-isolated inside RTL layout, which is
the behaviour under test. No Arabic translation of the catalogue is
authored or implied.

---

## 13. Data module structure and size budget

### 13.1 Module split

Showcase-owned modules, same-origin, no build step required to read
them, dynamically imported per route:

| Module | Contents | Loaded by |
|---|---|---|
| `demo/core.js` | Demo now, demo-clock factory contract, disclosure strings, identifier constants | Every route that shows demo data |
| `demo/catalog.js` | Categories, 24 products, variants, stock, unit inputs | Home strip (tree-shaken slice), discovery, product, patterns |
| `demo/sellers.js` | 8 sellers, verification, metrics | Product, cart, patterns |
| `demo/reviews.js` | Distributions, 12 reviews, 6 Q&A | Product detail, patterns |
| `demo/commerce.js` | Canonical cart, vouchers, zones, addresses, search vocabulary, wishlist, compare sets | Cart, checkout, discovery, patterns |
| `demo/orders.js` | 6 orders, parcels, refunds, notifications | Feedback/order detail, patterns |
| `demo/scenarios/<family>.js` | Scenario definitions per family referencing the above | The matching detail routes only |

Rules: data modules export frozen plain data and pure derivation
helpers only — no DOM, no component imports, no side effects on
import. Presets in the API manifest reference scenario identifiers;
scenario modules resolve identifiers to entity references and
overrides. Demo data does not live in the manifest (index spec) and
does not live inside component files (single-file law): components
receive it exactly as a host would pass it, which is what makes the
demo a proof of the API.

### 13.2 Size budget (deterministic gzip, CI-measured)

| Payload | Budget |
|---|---|
| `demo/core.js` | at most 2 KB gzip |
| Any single data module (`catalog`, `sellers`, `reviews`, `commerce`, `orders`) | at most 6 KB gzip |
| All data modules together | at most 20 KB gzip |
| One family's scenario module | at most 4 KB gzip (the index spec's per-component preset-chunk budget, applied per family chunk) |
| Demo data imported by any single detail route (core plus its modules plus its scenario chunk) | at most 10 KB gzip, inside the 35 KB detail-route budget |
| Demo data imported by home | at most 4 KB gzip (core plus catalogue slice for the strip) |
| Demo data imported by components index | 0 KB — previews import their own chunk lazily; the index payload carries no fixtures |

Budget pressure is relieved by trimming copy (review bodies, spec
lists), never by dropping denominators, disclosures, or scenario
kinds. If the catalogue grows past 24 products, this spec is revised
first and budgets re-derived; silent growth past a budget is a CI
failure (V-15), not a rounding choice.

### 13.3 Authoring discipline

Dataset edits are reviewed as copy and arithmetic, not just code:
names, Bangla strings, and review bodies are read by a human;
arithmetic is validator-checked; a new entity names the scenario
that needs it. Generated filler (lorem-style bodies, programmatic
product names, loop-generated reviews) is banned — every string in
the dataset is authored, because generated text is where banned
claims and implausible names hide.

---

## 14. Measurable acceptance checks

Each check is automatable in CI or the browser-check matrix; "looks
right" is not a check.

- **A1 Disclosure presence.** Every route and panel in the
  section 8.2 matrix renders its required disclosure form, visible
  without interaction, in English and Bangla modes, at 390px and
  1440px. Selector-based assertion per surface; zero missing.
- **A2 Arithmetic.** Validator rules V-03 to V-06 pass; rendered
  canonical-cart figures equal 270900, 20000, 26000, 276900 poisha
  in their formatted forms; demo-p01 percent renders 37; demo-p12
  price renders with lakh grouping 1,24,999.
- **A3 Determinism.** Two loads at different wall-clock times render
  identical ages, ETAs, expiries, and counts; grep of data modules
  finds no `Date.now`, `Math.random`, or network API; countdown
  absolute end equals its captioned demo instant.
- **A4 Banned content.** V-10 scan passes over dataset, rendered
  light DOM, and shadow DOM: zero emoji, zero full phone patterns,
  zero non-`.invalid` emails, zero brand-denylist hits, zero banned
  claim strings.
- **A5 Imagery.** Every rendered product media box contains a
  `prod-` art component with a visible Illustration chip (or the
  captioned no-photo form); zero `img` elements with external or
  data-URI sources in demo regions; unknown-key fixture renders
  `prod-generic` with its caption.
- **A6 Scenario coverage.** V-13 passes: matrix cells all present as
  scenario identifiers; every component has typical plus
  empty-or-error plus loading-or-edge; preset count per component at
  most 12.
- **A7 Long-text and RTL.** In Bangla mode at 320px stage width,
  demo-p04 title truncates with full title available, card grid rows
  stay aligned, no horizontal page scroll; in RTL mode, prices,
  identifiers, and phone masks render LTR-isolated, cart icon flips,
  search icon does not, art does not mirror.
- **A8 Empty, error, loading honesty.** Empty scenarios render
  kind/reason-correct empty states with a recovery action; error
  fixtures render unavailable forms with zero fabricated values
  (no zero price, no default sort, no placed status); loading
  scenarios resolve on their captioned timing to content, empty, or
  error, with a failure variant present for each simulated success.
- **A9 Size.** V-15 budgets hold per module and per route; index
  payload contains zero demo-fixture bytes; home demo data at most
  4 KB gzip.
- **A10 Simulated-flow labelling.** Every scenario with
  `simulated: true` renders its label and timing caption before the
  flow runs; order lookup, OTP, payment, and countdown simulations
  state that no real message, charge, or deadline exists.
- **A11 Screenshot disclosure.** The showcase social-preview image
  and any documentation screenshot containing demo data include the
  short disclosure inside the frame; checked by the capture
  checklist in CI artefacts.
- **A12 Freshness and expiry stability.** Rendered stock freshness,
  voucher expiry distances, and metric windows are identical across
  runs regardless of run date; demo-v04 renders expired and demo-v01
  renders valid on every run.

---

## 15. Conflicts and ratifications owed

Side taken is binding for appliers until seat 85 (token, manifest,
and registry reconciliation) or audit seat 97 rules otherwise.

- **C1 Deadline anchoring.** `showcase-component-detail.md` computes
  fixture deadlines from page load; this spec runs them on the demo
  clock from fixed demo now (section 9.2), because page-load anchoring
  makes screenshots and acceptance runs nondeterministic and teaches
  evergreen urgency. Side taken: demo clock, absolute end shown,
  simulation captioned. Seat 97 to ratify against the detail spec's
  wording.
- **C2 Plausible names versus generic demo names.** The home strip
  uses `Wireless earbuds (demo)` and `Demo seller`; this catalogue
  uses plausible names with `(Demo)` markers and adjacent disclosure.
  Side taken: tiered rule (section 8.3) — home strip keeps its
  generic forms as the captioned exception, catalogue data carries
  markers. Audit 97 to ratify the tier boundary.
- **C3 Home rating specimen.** The home strip's rating specimen has
  no denominator, against this spec's denominator law. Side taken:
  catalogue law stands; home either adopts demo-p01's distribution
  with its scope line or replaces the specimen with stock status, as
  its own conflict C7 already allows. Seat 85/97 to choose; appliers
  must not ship a denominator-free rating as catalogue data.
- **C4 Where demo data lives.** The index spec keeps demo data out of
  the manifest; the detail spec puts presets in the manifest. Side
  taken: manifest presets reference scenario identifiers only;
  values live in the data modules (section 13.1). Seat 85 to ratify
  the manifest schema field for scenario references.
- **C5 Preset-chunk budget.** The index spec budgets 4 KB gzip per
  component preset chunk; a shared catalogue cannot be sliced per
  component without duplication. Side taken: 4 KB applies per family
  scenario chunk, shared data modules budgeted separately and
  counted once per route (section 13.2). Seat 85 to ratify against
  route-budget accounting.
- **C6 Fixed demo now versus freshness.** Fixed timestamps age in
  real terms; freshness computed against demo now never goes stale.
  Side taken: disclosed fixed frame (honesty page states demo now);
  moving demo now requires full re-derivation (section 9.3). Audit
  97 to ratify the review cadence for demo-now revisions.
- **C7 Phone examples.** Phone-field and lookup demos want a valid
  number; the dataset contains no dialable number. Side taken:
  masked display forms, empty inputs, simulated lookup accepting any
  format-valid input (sections 7.2, 10.2). Audit 97 to ratify that no
  reserved-range number is introduced later without proof the range
  is unassigned.
- **C8 Trust demo data versus no demo trust defaults.** Trust
  components need claim data; Phase 1 bans demo trust defaults.
  Side taken: one structured claim with fictional guarantor, confined
  to trust surfaces and checkout pattern, never footer or home
  (section 10.3). Seat 97 to ratify placement against the footer and
  trust specs.
- **C9 Bangla product names versus proper-noun rule.** The detail
  spec keeps fictional English proper nouns untranslated under the
  language toggle; this dataset authors `nameBn` for every product
  and seller. Side taken: authored Bangla names are data, not
  translation of chrome; review bodies without Bangla stay English
  with `lang` marking (section 2.3). Audit 97 to ratify with the
  localisation seat's string-tier rules.
- **C10 Catalogue size versus grid realism.** 24 products make facet
  counts and pagination totals small; inflating counts would be
  invented proof. Side taken: honest small numbers everywhere, range
  text states 24 (sections 3.2, 9.4). Seat 85 to ratify if a future
  catalogue expansion is wanted, as a spec revision with budgets.

Ratifications owed, summary: seat 85 — C3 (with 97), C4, C5, C10;
audit seat 97 — C1, C2, C3, C6, C7, C8, C9. Until ruled, appliers
follow the side taken in each item and flag any surface where the
side taken cannot be implemented as written.
