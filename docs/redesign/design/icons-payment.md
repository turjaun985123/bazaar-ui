# BazaarUI — Payment Icons (generic marks + supporting money glyphs)

Seat 18, Phase 2 design. Design spec only; appliers implement from this file.
Grounding: `docs/redesign/design/icon-geometry-logo.md` (seat 12: 24 viewBox,
stroke exactly 1.8, `currentColor`, keylines, gap/counter minimums, size
scale 14–32, `pay-` namespace, manifest + hash drift check, RTL registry —
`pay-` marks are `keep`) and Phase 1 `docs/redesign/research-integration.md`
(payment-picker: fee/total first-class, generic icons, no brand letters,
disabled with reason, next-step detail; market-footer: payment chips are
generic icon + label, no brand imitation, host label may name the provider
in plain text, no logos/brand colours/letter tiles, COD scope note and EMI
terms link enforced; mobile banking: PIN never on the merchant page, fee
before handoff, generic icons only; COD: split amounts lead, inspection
rights and refund terms stated exactly).

## 0. Non-negotiable law for this slice

1. **Zero emoji.** Zero icon fonts, zero external icon libraries, zero image
   icons, zero letter tiles. Every glyph below is hand-built inline SVG.
2. `viewBox="0 0 24 24"`, stroke exactly `1.8`, round caps/joins,
   `fill="none"` on the wrapper, colour `currentColor` only — the seat-12
   wrapper helper, unchanged. Markup below is the **inner** SVG only.
3. **Generic marks only — no brand imitation.** No provider logo, letter,
   initial, monogram, animal, swoosh, ring, app-tile shape, or brand hue
   (in the icon, the chip, or the picker card). A provider such as bKash or
   Nagad, or a named bank, may be named **only as plain host-supplied text**
   in the label, in the same typeface, weight, and colour as every other
   label. All payment chips/cards share one neutral surface; never tint a
   chip or card per provider.
4. **No currency glyph, no digits, no percent sign** inside any icon in this
   slice. Amounts, fees, instalment counts, and the taka sign live in real
   text beside the icon, where they can be read, localised, and totalled.
5. **Icon never stands alone.** Every use pairs the glyph with a visible
   text label (section 1). The SVG is decorative: `aria-hidden="true"
   focusable="false"`, no `<title>`, no `role`; the accessible name is the
   label/control text.
6. **No `-fill` variants.** None of these keys is on the seat-12 filled
   allowlist. Selected/active state is border + radio + label weight (picker)
   or pill + weight — never a filled or recoloured icon. The only filled
   elements are the listed detail dots (`fill="currentColor" stroke="none"`,
   r 1.3), per seat-12 section 5.2.
7. Key-based only (`pay-cod`, `receipt`, …). Hosts never pass path data.
   Unknown key renders seat-12 `generic`, never nothing.
8. One path, all sizes. No size-specific alternate geometry. If a detail
   cannot survive 14px it is not in the master path (see per-icon 14px note).

## 1. Paired-with-text usage (applies to every icon below)

| Surface | Icon size | Pairing (mandatory) |
|---|---|---|
| Footer payment chips (`market-footer`) | 18 (20 if chip text is 15px+) | Icon + plain-text label in one neutral chip. COD chip carries its scope note; EMI chip links its terms (Phase 1). Provider names are host text only, uniform styling. |
| Payment-picker cards (`payment-picker`) | 28 | Icon + method title + fee/total line + next-step detail on the card. Disabled method: icon inherits the muted text colour, reason in text, no slash overlay. Selected: border + radio + weight; icon unchanged. |
| Price-summary / checkout rows | 18 | Icon + row label + amount in tabular text (due-on-delivery split leads for COD). |
| Status / confirmation rows | 18 (16 in dense lists) | Icon + status sentence; never icon-only status. |
| Dense meta / table rows | 14 | Only with the label immediately adjacent; the label, not the glyph, is the differentiator at this size. |

Trust copy stays with the surface, not the icon: mobile-banking cards state
the fee before handoff and that the PIN is entered only with the provider;
COD cards state the paid-now / due-on-delivery split, inspection rights, and
refund terms for any advance. No icon in this slice may be used to imply a
guarantee ("secure", "safe", "trusted") — claims follow the Phase 1
guarantor + scope + limit + remedy rule or do not render.

Silhouette set check (co-occurrence): the six `pay-` marks share the footer
row and the picker list, so each owns a distinct silhouette class —
parcel-with-flap, tall phone, landscape card with chip, pediment-and-columns,
wallet with pocket notch, calendar with tabs. Interior detail is redundant
confirmation, never the only difference. Supporting glyphs must not be
substituted for a `pay-` mark on those surfaces (e.g. `cash-note` is not
COD, `coins` is not mobile banking).

## 2. `pay-cod` — cash on delivery

Parcel with a top flap, centre tape, and a plain coin seal below the flap:
the goods arrive, then money changes hands. Square-ish keyline
(x 4.2..19.8, y 5.6..20.4).

```svg
<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/>
<path d="M4.2 9.6h15.6M12 5.6v4"/>
<circle cx="12" cy="15" r="2.6"/>
```

- **Paired text:** footer chip "Cash on delivery" + scope note (where COD
  applies / any advance); picker card title + due-on-delivery amount first,
  inspection and refund terms in the next-step detail.
- **RTL:** `keep` (all `pay-` marks keep, seat-12 registry).
- **14px:** flap line and parcel box read first; the seal counter
  (3.4 units clear) survives as a ring. Label carries the meaning; do not
  use at 14 without it.
- **No-brand-imitation audit:** generic parcel + unmarked coin seal. No
  courier logo, no tape branding, no letter, no colour. The seal has no
  denomination, portrait, or currency glyph. Pass.

## 3. `pay-mobile-banking` — mobile banking

Portrait phone (portrait keyline x 5.5..18.5, y 3.4..20.6) with a plain coin
inside and a home bar: money held in the phone, no provider identity.

```svg
<path d="M8.5 3.4h7a3 3 0 0 1 3 3v11.2a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6.4a3 3 0 0 1 3-3Z"/>
<circle cx="12" cy="10.6" r="2.9"/>
<path d="M10 17.4h4"/>
```

- **Paired text:** footer chip / picker card label is the host's plain text
  (generic "Mobile banking", or the provider named in text only). Picker
  card states fee before handoff and that the PIN is never entered on the
  merchant page; pending-unknown state offers check-status, per Phase 1.
- **RTL:** `keep`.
- **14px:** tall phone silhouette is unmistakable in the picker set; coin
  counter (4.0 units clear) and home bar survive. Speaker detail was
  deleted from the master path — it could not keep the 1.8 gap rule.
- **No-brand-imitation audit:** no app-tile rounded square, no letter or
  monogram in the coin, no provider hue on icon/chip/card, no bird, ring,
  or swoosh motif. The phone is a neutral handset outline, not any
  provider's app icon. Pass.

## 4. `pay-card` — debit/credit card

Landscape keyline (x 3..21, y 5..19), generic chip upper-left, one short
number line below. No magnetic stripe (it crowded the interior past the gap
rule) and no contactless arcs (arc spacing cannot survive 14px, and the tap
symbol is network-adjacent).

```svg
<path d="M5.8 5h12.4a2.8 2.8 0 0 1 2.8 2.8v8.4a2.8 2.8 0 0 1-2.8 2.8H5.8A2.8 2.8 0 0 1 3 16.2V7.8A2.8 2.8 0 0 1 5.8 5Z"/>
<path d="M7.6 8.6h2a1.2 1.2 0 0 1 1.2 1.2v1.2a1.2 1.2 0 0 1-1.2 1.2h-2a1.2 1.2 0 0 1-1.2-1.2V9.8a1.2 1.2 0 0 1 1.2-1.2Z"/>
<path d="M6.4 15.6h7.2"/>
```

- **Paired text:** footer chip "Card" (host may name card types in plain
  text); picker card title + fee/total + next-step detail. Card numbers are
  never shown in or beside the icon beyond host-masked text.
- **RTL:** `keep` (chip position is part of the pictogram, like `search`).
- **14px:** landscape rectangle + chip block + line reads as card against
  wallet (pocket notch) and cash-note (centre ring, sharper corners).
- **No-brand-imitation audit:** chip is a plain rounded rectangle with no
  contact pattern; no network rings, stripes, wordmark, hologram, or brand
  colour; the number line is one unbroken stroke, not digits or dot groups
  imitating a specific card face. Pass.

## 5. `pay-bank-transfer` — bank transfer

Open pediment over three columns on a base line: the generic bank building.
"Transfer" is carried by the label; an added arrow made it read as
exchange/swap and collided with `refund-arrow`.

```svg
<path d="M3.6 9.8L12 4.4l8.4 5.4"/>
<path d="M5 11.4h14M7.2 11.4V17M12 11.4V17M16.8 11.4V17M4.4 19.8h15.2"/>
```

- **Paired text:** footer chip / picker card "Bank transfer" (a named bank
  is host plain text only); picker detail states account-name verification
  and expected settlement time where the host asserts them.
- **RTL:** `keep` (symmetric glyph).
- **14px:** triangle roof + column rhythm + base is the most distinct
  silhouette in the set; columns are 4.8 units apart centre-line, so the
  gaps stay open at 14.
- **No-brand-imitation audit:** classical generic bank frontage; no letter
  in the pediment, no dome/minaret/flag motif tied to one institution, no
  brand colour. Three plain columns imitate no bank's logo. Pass.

## 6. `pay-wallet` — stored wallet / balance

Landscape wallet with a fold line and a semicircular snap pocket opening on
the right edge. No snap dot: inside a 5.6-unit pocket it cannot keep the
gap rule and blobs at 14px, so it was deleted from the master path.

```svg
<path d="M6.4 6.2h11.2a2.8 2.8 0 0 1 2.8 2.8v6a2.8 2.8 0 0 1-2.8 2.8H6.4a2.8 2.8 0 0 1-2.8-2.8V9a2.8 2.8 0 0 1 2.8-2.8Z"/>
<path d="M7.6 6.2v11.6M20.4 9.2h-2.8a2.8 2.8 0 0 0 0 5.6h2.8"/>
```

- **Paired text:** footer chip / picker card "Wallet" or host plain-text
  wallet name; picker card shows usable balance effect and any expiry in
  text (collect-then-apply; never rank by headline saving, Phase 1).
- **RTL:** `keep` (`pay-` registry; pocket side is pictogram-fixed).
- **14px:** pocket notch on the right edge is the discriminator against
  `pay-card`; fold line survives as a vertical. Label required at 14.
- **No-brand-imitation audit:** no card peeking out (avoids copying wallet
  app artwork), no letter, coin emblem, or brand colour; a plain bifold
  outline only. Pass.

## 7. `pay-emi` — EMI / instalments

Calendar with binding tabs, header line, and three instalment ticks:
payment split across months. No percent sign (interest is a terms
question, not a glyph) and no digits.

```svg
<path d="M6.6 5.6h10.8a2.6 2.6 0 0 1 2.6 2.6v8.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 17V8.2a2.6 2.6 0 0 1 2.6-2.6Z"/>
<path d="M4 10.2h16M8 3.8v3.6M16 3.8v3.6"/>
<path d="M7.8 13.8v3.2M12 13.8v3.2M16.2 13.8v3.2"/>
```

- **Paired text:** footer chip "EMI" must link its terms (Phase 1); picker /
  price-tag pairing states instalment amount, count, tenure, and total
  payable in text — the icon never implies "no extra cost".
- **RTL:** `keep` (symmetric; calendar ticks do not mirror).
- **14px:** tabs + header read as calendar; the three ticks (4.2-unit pitch)
  stay separate. If the host surface also shows a core `calendar` icon, the
  EMI label must be adjacent — do not place the two glyphs in one row.
- **No-brand-imitation audit:** generic calendar; no lender letter, card
  network mark, percent badge, or brand colour. Pass.

## 8. Supporting glyphs (core namespace)

### 8.1 `cash-note` — cash amount

Banknote, landscape but shorter and sharper-cornered than `pay-card`
(x 3..21, y 5.8..18.2, r 1.6), plain centre ring. Two elements only.

```svg
<path d="M4.6 5.8h14.8a1.6 1.6 0 0 1 1.6 1.6v9.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6V7.4a1.6 1.6 0 0 1 1.6-1.6Z"/>
<circle cx="12" cy="12" r="3"/>
```

- **Paired text:** price-summary due-on-delivery row, cash-price rows —
  always with the amount in tabular text. Never a payment-method chip
  substitute for `pay-cod`.
- **RTL:** `keep`. **14px:** centre ring (4.2 units clear) is the read;
  corner radius difference from `pay-card` is secondary, label decides.
- **No-brand-imitation audit:** no denomination, portrait, seal, guilloche,
  or currency glyph; imitates no banknote issue. Pass.

### 8.2 `coins` — coins / small balance

Two overlapping plain coins on a diagonal; the back coin is an arc broken
exactly at the intersection points, front coin carries the standard detail
dot. Stack direction is fixed for set consistency.

```svg
<path d="M9.1 14.9A5.4 5.4 0 1 1 14.9 9.1"/>
<circle cx="14.5" cy="14.5" r="5.4"/>
<circle cx="14.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/>
```

- **Paired text:** savings/cashback/balance rows with the amount and its
  conditions in text; never a standalone "rewards" promise.
- **RTL:** `keep`. **14px:** two-disc diagonal silhouette survives; the dot
  is confirmation only. Minimum recommended 16 in dense rows.
- **No-brand-imitation audit:** blank coins, no denomination, portrait,
  crypto symbol, or brand colour. Pass.

### 8.3 `receipt` — receipt / invoice

Portrait receipt with a three-tooth torn bottom edge (3.9-unit pitch, above
the 3.6 serration minimum) and two text lines (the seat-12 interior-line
maximum).

```svg
<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/>
<path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>
```

- **Paired text:** order-confirmation / invoice rows and download actions
  with a visible label ("Receipt", "Invoice"); order id stays in text.
- **RTL:** `keep`. **14px:** torn edge is the discriminator against
  document/phone silhouettes; lines survive at 3.6 spacing.
- **No-brand-imitation audit:** blank receipt, no shop logo, barcode, QR
  pattern, or brand colour. Pass.

### 8.4 `refund-arrow` — refund / money back

Return arc over a plain coin: money travelling back. The arc is open at the
bottom so the coin counter stays clear of the stroke.

```svg
<path d="M18.8 8.1A7.8 7.8 0 0 0 5.2 8.1M8.6 6.4L5.2 8.1l1.2 3.8"/>
<circle cx="12" cy="13.4" r="3.4"/>
```

- **Paired text:** refund status/destination rows with amount, destination
  method in plain text, and the applicable refund clock (Phase 1: original
  method by default; COD refunds to mobile banking/bank with name
  verification). Never use as a generic undo/back control.
- **RTL:** `flip` — the return direction is reading-relative (like
  `undo`/`redo` in the seat-12 registry); the coin is symmetric, so the
  flipped glyph is exact. This is the only flipping key in this slice.
- **14px:** arc + arrowhead + coin reads as "back" with its label; minimum
  recommended 18 for status rows where it carries state.
- **No-brand-imitation audit:** no provider return logo, letter, or colour;
  destination provider is named in text only. Pass.

### 8.5 `calculator` — breakdown / instalment maths

Portrait calculator, display line, four plain key dots. No digits, no
operator symbols — the arithmetic is shown in real text beside it.

```svg
<path d="M8.4 3.8h7.2a2.6 2.6 0 0 1 2.6 2.6v11.2a2.6 2.6 0 0 1-2.6 2.6H8.4a2.6 2.6 0 0 1-2.6-2.6V6.4a2.6 2.6 0 0 1 2.6-2.6Z M8.6 8.6h6.8"/>
<circle cx="9.2" cy="13" r="1.3" fill="currentColor" stroke="none"/>
<circle cx="14.8" cy="13" r="1.3" fill="currentColor" stroke="none"/>
<circle cx="9.2" cy="17" r="1.3" fill="currentColor" stroke="none"/>
<circle cx="14.8" cy="17" r="1.3" fill="currentColor" stroke="none"/>
```

- **Paired text:** EMI breakdown and price-summary detail toggles with a
  visible label ("EMI breakdown", "How this total is calculated"); never an
  icon-only button.
- **RTL:** `keep` (symmetric). **14px:** display line + 2x2 dot grid
  survives; dots are the allowed filled detail, r 1.3.
- **No-brand-imitation audit:** no brand calculator artwork, digit keys, or
  colour; generic device outline only. Pass.

## 9. Canonical manifest entries

Markup is the inner SVG from sections 2–8, byte-exact. `sha256` is computed
by the integrator over the normalised markup (seat-12 section 6.2) — not
authored here, never hand-invented. If another seat specified a supporting
core key (`cash-note`, `coins`, `receipt`, `refund-arrow`, `calculator`),
the integrator keeps **one** manifest entry per key; two embedded variants
of one key is a drift-check failure.

| key | namespace | keyline | rtl | fillVariant | detail | elements | usedBy |
|---|---|---|---|---|---|---|---|
| `pay-cod` | pay | square | keep | false | none | 3 | market-footer, payment-picker, price-summary |
| `pay-mobile-banking` | pay | portrait | keep | false | none | 3 | market-footer, payment-picker |
| `pay-card` | pay | landscape | keep | false | none | 3 | market-footer, payment-picker |
| `pay-bank-transfer` | pay | landscape | keep | false | none | 2 | market-footer, payment-picker |
| `pay-wallet` | pay | landscape | keep | false | none | 2 | market-footer, payment-picker |
| `pay-emi` | pay | square | keep | false | none | 3 | market-footer, payment-picker, price-tag |
| `cash-note` | core | landscape | keep | false | none | 2 | price-summary, checkout rows |
| `coins` | core | circle | keep | false | dot | 3 | price-summary, wallet/voucher rows |
| `receipt` | core | portrait | keep | false | none | 2 | order confirmation, account orders |
| `refund-arrow` | core | circle | flip | false | none | 2 | refund status, returns rows |
| `calculator` | core | portrait | keep | false | dot | 5 | payment-picker (EMI detail), price-summary |

Count: **6 `pay-` marks + 5 supporting core glyphs = 11 icons.** This
completes the Phase 1 `pay-` set of 6; adding a seventh payment kind is a
design decision recorded in the manifest, not a host or applier choice.

## 10. Applier checklist

1. Copy inner markup byte-exact into each component's `ICONS` subset;
   wrapper only via the seat-12 helper; sizes only from the 14–32 scale
   (footer 18, picker 28, rows 18, dense meta 14 with label).
2. Grep gate: zero emoji codepoints; no `stroke-width` other than `1.8`;
   no hex/`fill=` colour inside icon entries except detail-dot
   `currentColor`; no provider name, letter, or brand hue anywhere in icon
   markup or chip/card styling — provider names exist only as host label
   text, uniformly styled.
3. Every render pairs icon + visible label; SVG `aria-hidden`, no title.
   Selected/disabled/busy states change border, radio, weight, or muted
   text colour — never the glyph, never a slash, never a fill.
4. RTL: `data-flip` on `refund-arrow` only; verify in `dir=rtl` that all
   six `pay-` marks and the other supporting glyphs do not mirror.
5. Render the six `pay-` marks together at 14, 18, and 28, light and dark,
   greyscale: each nameable by silhouette with its label, none confusable
   with another mark on the same surface (seat-12 sections 4 and 11).
6. Manifest drift check green; unknown payment kind falls back to
   `generic` plus its host label, never to a guessed brand-like glyph.
