# BazaarUI — Address form and address book (`bz-address-form`, `bz-address-book`)

Seat 56, Phase 2 (designer). Design spec only; no product code.
One redesigned single-file, zero-dependency Web Component
(`bz-address-form`) and one new single-file component
(`bz-address-book`) in Phase 3. Theming through `--bz-*` semantic
tokens only; icon keys only; zero emoji anywhere in rendered output,
templates, or demo data.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md` (canonical colour token
names win); the Phase 1 decisions in `research-integration.md`
(address-form batch 1, form validation and BD address/phone depth
batches 6-7, checkout gaps batch 4, delivery zones batch 4, privacy
and API/event grammar batches 7-8); the foundation specs `inputs.md`
(field shell, validation timing, error summary — copied, not
re-decided), `buttons.md`, `badges-chips.md`, `cards-surfaces.md`,
`colour-light.md`, `colour-dark-cvd.md`, `focus-forced-colors.md`,
`motion.md`, `typography.md`, `spacing-layout.md`, and the icon
manifest; and the sibling spec `empty-scenes-b.md` section 3.2
(`empty-address` scene). Section 22 records every conflict this slice
had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **Two components, one address model.** `bz-address-form` creates or
   edits one address. `bz-address-book` lists saved addresses, owns
   selection rendering, and emits intents (add, edit, delete, set
   default). The book never edits inline and the form never lists;
   the host composes them (book -> form -> book) and owns persistence.
   The address summary block (label chip, name, masked phone, locality
   path, detail lines) is one replicated pattern shared by book cards,
   the form's read-only state, and checkout review, so an address
   reads identically everywhere it appears.
2. **Bangladesh hierarchy is structural, not a text box.**
   Division (8) -> district (64) -> upazila/thana -> union or area ->
   detail. The component embeds only the 8 divisions and 64 districts,
   bilingual, with stable IDs (about 1.2KB gzip). Upazila/thana,
   union, and area lists are host-supplied by property or async
   provider; a reference dataset ships in docs, not in the component.
   Names are never identity; IDs are. Ward and city corporation are
   never asked. The Dhaka area list is host/courier-owned.
3. **Search-first entry, native selects as truth.** A locality search
   field finds district and upazila/thana by Bangla, Banglish, or
   English name and sets the cascade; division is derived, never
   separately hunted. The division/district/upazila native `<select>`
   elements remain visible below the search and are the form's source
   of truth (inputs.md law 9: no custom listbox replaces a select for
   form data). Search is a finder, not a second value.
4. **Landmark is first-class, and first in rural branches.** Detail
   fields branch by locality kind (city-area, pourashava,
   rural-union). In the rural-union branch the landmark field renders
   above house/road detail and completeness can be satisfied by
   village/para plus landmark with no house number. Missing
   house/road where a landmark suffices is a warning, never a block.
   A rural address that a rider can find must not be rejected by a
   city-shaped form.
5. **Punish late, reward early — exactly as inputs.md section 9.**
   No error before blur-after-content or submit; clear-on-fix on
   input; blur-check; submit validates all and focuses the error
   summary; warnings never block; unknown never renders invalid.
   This spec adds address-specific rules and codes only; timing,
   message rows, and summary mechanics are inherited verbatim.
6. **Default is not selected, and neither is ever silent.**
   "Default address" (the host-stored preference for future orders)
   and "deliver to this address for this order" (checkout selection)
   are two separate states with two separate controls and two
   separate words. Saving an address never silently makes it default;
   deleting the default never silently promotes another; the first
   saved address becomes default only through an explicit, visible
   choice. Section 10 is the honesty contract.
7. **Serviceability is host-resolved and separate from validity.**
   The form validates that an address is well-formed and complete for
   its branch. Whether a courier serves it, which zone it falls in,
   and what delivery costs are host facts rendered in a zone strip
   only when the host supplies them. The component never computes a
   zone from district alone and never shows a charge it was not given.
8. **Address and phone are Class D sensitive data.** Memory-only,
   never reflected to attributes, never persisted by the library,
   never in URLs, emitted once at submit intent, marked never-log.
   Prefill arrives by property, not attribute (section 17.4
   migration). The locality-change event carries IDs only, no PII.
9. **No data defaults, controlled state.** Absent or invalid address
   data renders the empty or re-select state, never a demo address,
   never Dhaka preselected, never the first district as a silent
   choice. The host confirms every save, delete, and default change;
   the components render host truth and emit intents.

Laws inherited without exception: touch targets at least 44px; form
text at least 16px; colour never the only signal; logical properties
everywhere; no `backdrop-filter`; patch in place on state change,
never a full re-render that drops focus, typed input, scroll, or
live-region content; no invented deadlines, prices, ETAs, or stock;
disabled options visible with reasons.

## 1. Component boundary

### 1.1 `bz-address-form`

Creates or edits exactly one address. Modes (closed enum, section
16.1): `create`, `edit`, `readonly`. Owns: recipient name, delivery
mobile (compact normalise core duplicated from `bz-phone-field`,
shared test vectors), optional alternate mobile, address-type chips
plus custom label, locality search plus cascade, branch detail
fields, landmark, optional postal code, optional delivery
instructions, save-to-book and set-default choices where the host
enables them, validation, error summary, zone strip rendering.

Does not own: persistence, serviceability computation, delivery
charge, OTP, account identity, map rendering (host slot, section
7.4), or checkout section chrome (host composes; the form is one
checkout section's body).

### 1.2 `bz-address-book`

Lists saved addresses as selectable cards in a radio group, renders
default and selected states distinctly, and emits add / edit /
delete / set-default / select intents. Owns: list rendering, empty
states (kind `address`, section 11), stale/needs-review rendering,
masked phone with explicit reveal, delete undo affordance rendering.
Does not own: editing (host swaps in the form), persistence, ordering
policy (host order is render order; section 9.3), or checkout
selection consequences (host re-resolves zone and charge on select).

There is no separate `bz-address-card` component in v1. The card is
an internal pattern of the book, replicated into checkout review by
the host recipe. Rationale and the rejected alternative: section 22,
conflict C4.

### 1.3 Rejected for v1, with reasons

- **Map-pin-first entry.** A pin is an optional host slot supplement,
  never a substitute for the written address and never the primary
  entry path. Rural pins are imprecise, precise location is Class A
  never-collect by default, and riders navigate by landmark and
  phone call. Section 7.4.
- **Free-text-only address** (today's single textarea). It cannot
  drive zone resolution, serviceability, or rider routing, and it
  silently accepts addresses no courier can serve.
- **Custom listbox cascade.** Native select on every viewport;
  search-first finder on top. A custom listbox for 64 districts and
  host upazila lists fails keyboard, screen-reader, and low-end
  budgets that the native control passes for free.
- **Address autocomplete from a third-party service inside the
  component.** Network requests of its own are banned (privacy Class
  A). Host providers supply locality data; the component fetches
  nothing.
- **Importing contacts or reading device location unprompted.**
  Explicit tap only, host-owned, privacy copy at capture.

## 2. The honesty and privacy law for this slice

1. **No invented locality.** An unresolvable prefill (legacy string,
   renamed district, ID from a newer dataset) renders the re-select
   state showing the original text as read-only context — "Saved as:
   Comilla Sadar. Please re-select the district." — never a guessed
   nearest match presented as the user's address.
2. **No silent default, no silent promotion, no silent selection**
   (section 10). Every state the user will be charged or delivered
   against is visible in words before place-order.
3. **No fake serviceability.** Absent host zone data renders no zone
   strip at all, not "Delivery available". Pending renders pending.
   Not-serviceable renders with its reason and recovery (pickup,
   different address), never as a field error on a valid address.
4. **Warnings tell the truth about risk, then let the user proceed.**
   "No house number — the rider may call you to find the house" is a
   warning with a consequence, not a block and not a nag repeated
   after acknowledgement within the session.
5. **Class D handling.** Name, phone, alternate phone, detail lines,
   landmark, and instructions: property-in, submit-event-out, never
   attribute-reflected, never stored, never logged, never in a toast,
   page title, or URL. Locality IDs and address-type are not PII and
   may travel in change events. Demo fixtures use fictional data
   labelled as such; no real-looking complete phone numbers.
6. **Saving is a separate explicit choice.** In guest checkout the
   save-to-book checkbox starts unchecked and its label states scope
   ("Save this address on this device" vs "Save to my account") in
   host-supplied words matching reality. Device-saved addresses carry
   the shared-device sentence. Saving is never bundled with placing
   the order, creating an account, or consent to anything else.
7. **Masking is presentation, not security, and says so nowhere it
   would mislead.** Book cards mask the phone middle digits by
   default on shared-device scope; reveal is an explicit tap and
   auto-remasks (section 9.4). The full address is shown to its owner
   in the book — hiding it would make selection unverifiable — but
   never in notifications, toasts, or screenshot-prone surfaces the
   host does not control.

## 3. Address model

One structured value, identical in form property, book entries, and
submit payload. All name fields are display snapshots; all identity
is by ID.

| Field | Type | Notes |
|---|---|---|
| `entityId` | string, host-assigned | Absent in create until host saves. Echoed first in every book event. |
| `labelKind` | enum `home` / `office` / `other` | Chip selection; section 6.2. |
| `labelText` | string, max 40 graphemes | Custom label; required when `labelKind` is `other`, optional otherwise. Host content, escaped, bidi-isolated. |
| `recipientName` | string | Person who receives the parcel; may differ from account holder. |
| `phone` | string, canonical `+8801[3-9]XXXXXXXX` | Delivery mobile. Emitted ASCII E.164 only. |
| `alternatePhone` | string or null | Same canonical form. Never OTP, never payout. |
| `alternateRelation` | enum or null | `self` / `family` / `neighbour` / `guard` / `other`; shown only with alternate. |
| `divisionId` | string ID | From embedded dataset, e.g. `div-dhaka`. |
| `districtId` | string ID | From embedded dataset, e.g. `dist-cumilla`. |
| `upazilaId` | string ID or null | Host dataset ID (upazila or thana). Null only where host supplies no list and branch permits. |
| `unionId` | string ID or null | Host dataset ID; rural-union branch. |
| `areaId` | string ID or null | Host dataset ID; city-area branch (Dhaka areas host/courier-owned). |
| `localityKind` | enum | `city-area` / `pourashava` / `rural-union` / `unknown`. Host dataset asserts per upazila/area; `unknown` renders the generic branch (section 5.4). |
| `villagePara` | string | Village / para / moholla. Primary detail in rural branch. |
| `houseRoad` | string | House, road, block, sector, holding. Primary detail in city branch. |
| `landmark` | string | First-class in every branch; first in rural. Section 5.3. |
| `postalCode` | string or null | 4 digits, optional, format-only. |
| `instructions` | string | Delivery instructions; not part of the address identity. Max 200 graphemes, counter shown. |
| `datasetVersion` | string | Version of the locality dataset the IDs were resolved against. Book stale-check input (section 9.5). |
| `snapshot` | object of display names | Division/district/upazila/union-or-area names in both languages as saved, so a book card renders truthfully even before host lists load. |

Rules:

- IDs are stable, unlocalised, lowercase ASCII with hyphens, never
  reused after a rename; renames add aliases (section 4.3).
- `snapshot` is display-only. If snapshot and current dataset names
  disagree, the card shows the snapshot and the needs-review state
  decides the rest (section 9.5); the component never silently
  rewrites a saved address to new names.
- Money, dates, and counts do not appear in this model. There is no
  delivery charge field; zone and charge are host checkout state.

## 4. Locality dataset contract

### 4.1 Embedded: 8 divisions, 64 districts

The form file embeds one table: 8 divisions and 64 districts, each
with `id`, English name, Bangla name, parent division ID (districts),
and alias list. Budget: at most 1.4KB gzip inside the form file's
performance tier (section 18). The 8 divisions: Barishal, Chattogram,
Dhaka, Khulna, Mymensingh, Rajshahi, Rangpur, Sylhet (rendered in
resolved-locale name; sort order section 4.4). District count is
exactly 64; a build with 63 or 65 fails acceptance (section 18).

The current component's 10-district demo default list is deleted.
There is no district default, no Dhaka preselection, and no
`districts` attribute accepting bare name strings (section 17.4).

### 4.2 Host-supplied: upazila/thana, union, area

The host supplies child lists by property or async provider:

- `localityProvider`: function property receiving
  `{ level, parentId, query }` and returning a promise of entries
  `{ id, nameEn, nameBn, localityKind?, aliases? }`, or the host sets
  `upazilas`, `unions`, `areas` array properties for the current
  parent. Both paths render identically.
- Provider states are first-class: loading (select disabled with
  "Loading areas..." placeholder option, `aria-busy` on the field),
  loaded, empty (host asserts none exist: field collapses to the
  branch's free-text detail with a hint, not an error), failed
  (unknown state: retry button in the message row, typed detail
  preserved, submit not blocked on provider failure alone — the
  address submits with `upazilaId: null` and
  `localityResolution: "unresolved"` for host follow-up, unless the
  host sets `require-upazila`).
- Stale provider responses are ignored by sequence token, per
  inputs.md async law. A slow response for a previous district never
  populates the current district's list.
- The reference dataset in docs gives hosts a starting upazila/union
  table with the same ID scheme; hosts may substitute courier-owned
  lists (Dhaka areas especially) without component changes.

### 4.3 Aliases and legacy strings

Aliases resolve legacy and variant spellings to IDs: Comilla ->
`dist-cumilla`, Chittagong -> `dist-chattogram`, Barisal ->
`dist-barishal`, Jessore -> `dist-jashore`, Bogra -> `dist-bogura`,
plus Bangla and Banglish variants per entry. Alias resolution is
used for search matching and for prefill migration. A prefill that
resolves through an alias is accepted and the resolved current name
is shown; a prefill that resolves to nothing, or to two entries
equally, renders re-select (section 2, rule 1) — never a coin flip.

### 4.4 Ordering and naming

- Division and district options sort by resolved-locale name
  (Bangla collation in Bangla locale, English otherwise), except the
  placeholder option, always first, always `value=""`, text
  "Select district" / "Select division" from the strings catalog.
- Option text is the resolved-locale name only. The other language's
  name is not appended in the closed select (width, scanning); it is
  searchable in the finder and shown in the selected summary line
  under the cascade (section 6.4).
- Renamed places render current names in the form. Saved snapshots
  keep saved names in the book until the user edits (section 3).


## 5. Locality branches and completeness

`localityKind` comes from the host entry for the chosen
upazila/thana or area. Until a locality is chosen, the form renders
the generic branch; choosing a locality re-branches detail fields
in place, preserving every typed character (section 6.5).

### 5.1 City-area branch

Field order: area (host select or free text where host has no list),
house/road detail, landmark (optional), postal code (optional).
Completeness: area plus house/road non-empty. Landmark empty is
silent. House/road present but with no digit and no road/block word
is `warn_no_house_number` (rider may call), non-blocking.

### 5.2 Pourashava branch

Field order: house/road detail, landmark, postal code (optional).
Completeness: house/road OR landmark non-empty; both empty is
`address_incomplete {missing: "detail"}`. One of the two present is
complete with no warning — pourashava addressing is genuinely mixed
and the form does not pretend otherwise.

### 5.3 Rural-union branch (landmark first)

Field order: union (host select), village/para, **landmark**, then
house/road detail labelled "House / holding (if any)" and marked
optional, postal code (optional). The landmark label is "Nearest
landmark" with hint "School, mosque, market, bridge — what the rider
should ask for." Completeness: union (where host list exists) plus
village/para plus (landmark OR house/road). Village/para plus
landmark with no house detail is complete, no warning: that is a
findable rural address. Village/para alone, neither landmark nor
house detail, is
`warn_no_landmark`: "Add a landmark so the rider can find the
village" — warning, non-blocking, because the phone call is the
fallback and the user may know it suffices. Missing village/para is
the one rural hard error: `address_incomplete {missing: "village"}`.

### 5.4 Unknown branch

Host supplied no kind, or no locality chosen yet. Field order:
house/road detail, landmark, postal code. Completeness: either
detail field non-empty. No branch warnings fire in unknown — the
form does not warn against a shape it cannot see.

### 5.5 Postal code

Optional in every branch, never required, never blocking. Format:
exactly 4 digits after Bengali/Arabic-Indic/fullwidth folding;
anything else non-empty is `postal_format` error only after blur or
submit. Soft cross-check: where the host supplies expected prefixes
for the chosen district, a mismatch is `warn_postal_mismatch`
("This code is usually for another district — check it, or leave it
blank"), never an error, and blank is always acceptable. The hint
says "Optional. Leave blank if you do not know it." — most rural
users do not know it and must not be made to guess.

## 6. `bz-address-form` anatomy

Container-query layout. The form is one column of field stacks
(inputs.md section 2 anatomy, 20px `--bz-space-field-gap`) with
paired rows where width allows. Field text 16px minimum; control
height `--bz-control-height` (48px, clamped at the 44px floor);
label 14px/600; hint 13px; message 14px/500 with 16px icon; radius
`--bz-radius`; resting border 1.5px `--bz-border-strong`; focus
double ring per focus-forced-colors spec. Token names only in this
spec; values come from the canonical colour tables (section 22,
conflict C1).

### 6.1 Section order (DOM order is reading order)

1. Error summary slot (renders only after a failed submit;
   inputs.md section 8.1).
2. Address-type chips (section 6.2).
3. Recipient name; delivery mobile (paired row at container
   560px and above, 12px column gap; stacked below).
4. Alternate-number disclosure (section 6.3).
5. Locality search finder (section 6.4).
6. Cascade: division, district (paired row at 560px and above),
   upazila/thana, union or area (branch-dependent).
7. Selected-locality summary line (section 6.4).
8. Branch detail fields (section 5), landmark per branch position.
9. Postal code (paired with nothing; width capped at 160px so its
   optionality reads visually) and delivery instructions.
10. Zone strip (section 7), only with host data.
11. Save choices (section 10.2), only where host enables.
12. Actions row: primary submit, secondary cancel where host
    provides a cancel path. In checkout composition the host may
    hide the actions row (`hide-actions`) and drive submit from its
    sticky bar; validation and summary behaviour are unchanged.

### 6.2 Address-type chips

Closed set `home` / `office` / `other`, rendered as a radio group
of chips (badges-chips geometry): min-height 44px, padding-inline
16px, icon 18px plus text label, gap 8px between chips, wrap allowed.
Icons: `home`, `store` for office (no briefcase key exists in the
manifest; section 22, conflict C5), `pin` for other. Selected chip:
2px inset ring `--bz-primary`, `--bz-primary-soft` fill, `check`
icon 14px at inline-end, label weight 600 — never colour alone.
No chip is preselected in create mode unless the host sets
`labelKind`; an unselected group at submit is not an error — the
address saves with `labelKind: "other"` and label text from the
locality summary only if the host asserts that policy via
`default-label-kind`; otherwise `selection_required` on the group.
The component invents no default kind (section 22, conflict C6).
Choosing `other` reveals the custom-label text field directly below
the chips (patch in place, focus moves to it only on explicit chip
activation by keyboard or tap, never on programmatic set).

### 6.3 Recipient and phone fields

- Recipient name: text, `autocomplete="name"`, autocapitalize
  words, required, min 2 graphemes (`too_short {min: 2}`), max 80.
  Label "Recipient name", hint "The person who will receive the
  parcel." Single-word names are valid; the form never demands a
  family name.
- Delivery mobile: tel, `inputmode="tel"`,
  `autocomplete="tel-national"`, `+880` adornment per inputs.md
  section 6.2, required. Compact normalise core: fold Bengali,
  Arabic-Indic, and fullwidth digits; strip spaces, hyphens,
  parentheses; accept `01[3-9]XXXXXXXX`, trunkless `1[3-9]XXXXXXXX`,
  and `880` / `+880` prefixed forms; emit canonical
  `+8801[3-9]XXXXXXXX`. The current component's inverted `+880`
  handling is a correctness bug fixed first, with regression vectors
  in acceptance (section 18). Display grouping 5-6 with trunk
  (`01712 345678`), tail-stable, caret-safe. Operator is never
  inferred or displayed from prefix. Per-rule codes: section 8.2.
  Hint: "11 digits starting with 01. The rider calls this number."
- Alternate mobile: disclosure button "Add another number"
  (44px, `plus` icon, ghost variant) reveals alternate phone plus
  relation select (`self` / `family` / `neighbour` / `guard` /
  `other`), `autocomplete="off"`. Copy states purpose and limit:
  "Used only if the first number does not answer. Never for codes
  or payment." `warn_alternate_same` when it equals the primary.
  Removing the alternate (close button, 44px) clears both fields
  and returns focus to the disclosure button.

### 6.4 Locality search finder and cascade

Finder: search input, `autocomplete="off"`, `enterkeyhint="search"`,
label "Find your area", hint "Type district or upazila — Bangla or
English." Leading `search` icon 18px; clear button 44px appears with
text. Typing (debounced 200ms, min 2 graphemes) queries embedded
districts plus host provider `query` across upazila/thana; matching
folds Bangla/Banglish/English (section 14.2). Results render as a
listbox under the input (APG combobox pattern, options in the same
shadow root, `aria-activedescendant`), max 8 rows, each row 48px
min-height: matched name 16px, full path beneath in 13px
`--bz-text-muted` ("Cumilla Sadar — Cumilla, Chattogram") so
same-named upazilas disambiguate by path, never by guess. Keyboard:
Down/Up move, Enter selects, Esc closes and returns focus to input
with text preserved. Selecting a result sets division (derived),
district, and upazila in the cascade, announces the full path
politely, clears the finder text, and moves focus to the first
branch detail field — the cascade selects are not tab stops the user
must re-walk after a successful find, but remain reachable by
Shift+Tab and by touch.

Cascade selects: native `<select>`, chevron `chevron-down` 18px,
`autocomplete` `address-level1` (division), `address-level2`
(district), off for upazila/union/area (host lists override browser
autofill semantics). Division select lists 8; choosing a division
filters districts to that division. Choosing a district directly
sets division to its parent. Downstream reset: changing division
clears district, upazila, union/area; changing district clears
upazila and below; each reset is announced politely with what was
cleared ("District changed. Upazila cleared — please select
again.") and downstream selects show their placeholder, never a
stale value. Typed detail text is never cleared by cascade changes.

Selected-locality summary line: under the cascade, one line 13px
`--bz-text-muted` with `pin` icon 14px, rendering the chosen path in
the other language plus kind word where known ("কুমিল্লা সদর,
কুমিল্লা — pourashava"). Absent until district is chosen. This line
is the user's confirmation that search resolved to the place they
meant, in the language they did not type.

### 6.5 Branch switching and typed-input preservation

When locality kind changes (new upazila chosen, provider data
arrives), detail fields re-branch by patching: fields that exist in
both branches keep value, focus, and validity state; fields leaving
the branch keep their values in the model (returning restores them)
but leave the tab order; entering fields start pristine. No typed
character is ever discarded by re-branching, provider failure, or
validation. Focus is never moved by a re-branch the user did not
directly cause.

### 6.6 Actions

Primary button (buttons.md primary variant, 52px min-height in
checkout composition, 48px standalone): label from host strings,
default "Save address" in edit/create-standalone, "Use this
address" in checkout composition. Pending state per buttons.md:
label and width preserved, `aria-disabled`, duplicate submits
locked, focus retained. Cancel is ghost variant, present only where
the host provides somewhere to cancel to. Dirty guard: cancelling
or navigating with unsaved changes is the host's confirm; the form
exposes `dirty` property and `bz-address-dirty-change` so the host
can guard honestly instead of the component trapping navigation.

### 6.7 Read-only mode

`mode="readonly"` renders the summary pattern (section 9.2 geometry)
with an Edit button (ghost, `edit` icon, 44px) emitting
`bz-address-edit-request`. No inputs, no disabled grey fields
pretending to be a form. Used in checkout review and order detail.
Masked phone rules of section 9.4 apply by scope.

## 7. Zone strip and serviceability

### 7.1 Rendering contract

The strip renders only when the host sets `zone` property:
`{ state, label?, etaText?, chargeText?, reason?, recovery? }` with
closed `state`: `pending` / `serviceable` / `pickup-only` /
`not-serviceable`. Absent `zone` renders nothing — no placeholder,
no "delivery available" implication. The component renders host
strings; it computes no zone, charge, or ETA and formats no money
(price-summary owns amounts).

### 7.2 Geometry and states

Full-width panel, padding 12px 16px, radius `--bz-radius`, icon
18px plus text block, gap 10px:

- `pending`: `--bz-surface-inset` fill, `clock` icon, text
  "Checking delivery for this area..." Host resolves or the strip
  stays pending; the component sets no timeout and invents no
  result. Submit is not blocked by pending unless host sets
  `block-on-pending`.
- `serviceable`: `--bz-primary-soft` fill, `truck` icon, host label
  ("Inside Dhaka — delivery in 1-2 days" as host words; absolute
  dates are host/delivery-options responsibility). Charge text only
  if host supplies it, rendered verbatim in a bidi-isolated span.
- `pickup-only`: `--bz-warning-tint` fill, `store` icon, reason and
  pickup point words from host, recovery action slot.
- `not-serviceable`: `--bz-danger-tint` fill, `warning-triangle`
  icon, reason in words, recovery actions (host slot: choose pickup,
  use a different address). This is a section alert, never a field
  error, never in the error summary list; where both exist, the
  summary carries one line linking to it (inputs.md section 8.1).

Zone changes announce politely once ("Delivery area updated:
outside Dhaka"). A zone flip that introduces a charge the user had
not seen is a checkout acknowledgement owned by the host summary;
the strip shows was/now words only if the host supplies both.

### 7.3 Locality-change emission

Every cascade change emits `bz-address-change` with locality IDs and
kind only (section 17.3) so the host can resolve zone. The component
does not debounce host resolution; the host debounces. Typing in
detail fields emits no change event (Class D, no per-keystroke
leak).

### 7.4 Map pin slot

Named slot `map-pin` below the detail fields, host-rendered.
Contract: supplement, never substitute — submit never requires a
pin; a pin never overrides written detail; privacy copy at capture
is host words rendered adjacent ("Your exact location is shared
with the rider for this delivery only" or the true equivalent).
Coordinates never enter the address model, events, or storage from
this component; host pin state is host data with its own consent.

## 8. Validation

### 8.1 Timing (inherited, restated as acceptance surface)

Pristine typing: no messages. Blur after content: check. Error
shown: revalidate on input, clear the moment valid, summary entry
leaves live. Warning shown: same clear-on-fix. Submit: validate
all, summary appears and takes focus, title prefix "Error: " until
clear, identical wording between summary links and field messages,
one announcement. Tabbing through untouched required fields paints
nothing red; required-empty is a submit check unless dirtied and
emptied. Async checks (provider, host serviceability) land in
validating/unknown, never invalid on timeout.

### 8.2 Error and warning codes (address slice)

Structured `{ code, params }`, locale-independent, copy via strings
catalog. Extends inputs.md section 9.4; renames are breaking.

| Code | Field | Blocking | Rule |
|---|---|---|---|
| `required` | name, phone | yes | Empty at submit or dirtied-emptied blur. |
| `too_short {min}` | name | yes | Under 2 graphemes. |
| `phone_wrong_length {expected: 11}` | phone, alternate | yes | Digit count after folding cannot reach 11 national form. |
| `phone_bad_prefix` | phone, alternate | yes | Not `01[3-9]` after normalisation. |
| `phone_landline` | phone | yes | Landline pattern; message refuses for delivery and offers alternate-number path. |
| `phone_ip_number` | phone | yes | `096` IP-phone; refused for delivery with explanation. |
| `not_selected {level}` | division, district, upazila, union | yes | Required cascade level empty at submit. Upazila/union only where host list exists and branch requires. |
| `selection_required` | label chips | yes | Only where host sets no `default-label-kind`. |
| `address_incomplete {missing}` | detail group | yes | Branch completeness (section 5); `missing` is `detail` / `village` / `area`. Attached to first detail field of the branch. |
| `postal_format` | postal | yes | Non-empty, not 4 digits. |
| `too_long {max}` | label, instructions, detail | yes | Over grapheme cap (40 / 200 / 200). |
| `warn_no_house_number` | house/road | no | City branch, no digit or road word. |
| `warn_no_landmark` | landmark | no | Rural branch, village present, landmark and house both empty. |
| `warn_postal_mismatch` | postal | no | Host prefix cross-check mismatch. |
| `warn_alternate_same` | alternate | no | Alternate equals primary. |
| `unknown_check_failed` | cascade | no | Provider failed; address submittable unresolved unless host requires. |

Rule priority per field follows inputs.md section 9.3: required,
format, limit, cross-field, async; warnings only when no error
fails; one message per field. Copy formula: what is wrong plus how
to fix it, standalone in the summary ("Mobile number must be 11
digits starting with 01."), never "Invalid input".

### 8.3 Reward-early signals

Valid phone on blur: `check-disc` 16px `--bz-success` at the
control's inline-end adornment position, no text. Valid cascade
completion: summary line (section 6.4) is the reward; no checks on
selects. No success check for empty optional fields. Checks never
announce; they are visual confirmation of a state the user caused.


## 9. `bz-address-book` anatomy

### 9.1 Geometry

One column list, gap 12px, container-query: single column below
720px container; two columns at 720px and above with 16px gap, cards
equal height per row. Heading row: host heading text plus exact
count ("Saved addresses (3)", lakh-grouped, never compacted) and
Add button (secondary variant, `plus` icon, 48px) at inline-end
where `allow-add`. Count is derived from entries length; absent
entries renders empty state, never a zero count heading over nothing.

### 9.2 Address card (summary pattern)

Card: padding 16px, radius `--bz-radius`, 1.5px border
`--bz-border`, fill `--bz-surface`. Selected card: 2px inset ring
`--bz-primary`, fill `--bz-primary-soft` at tint strength, radio
filled — ring plus fill plus radio plus weight, never colour alone.
Whole card is the radio label; nested action buttons stop
propagation and are separate tab stops after the radio group.

Rows, in order:

1. Top row: label chip (icon plus label text, 28px height, section
   6.2 icon mapping; custom label text where present) at inline-
   start; default badge at inline-end where `isDefault` (section
   10.1); radio control 20px at inline-end before badge, or
   inline-start in checkout composition — one position per host
   surface, consistent within a list.
2. Recipient name, 16px/600, bidi-isolated.
3. Phone line: `phone` icon 14px, masked or full per section 9.4,
   Latin digits, tabular, bidi-isolated, 14px.
4. Locality path line: `pin` icon 14px, "Upazila, District,
   Division" from snapshot in resolved locale, 14px
   `--bz-text-muted`. Stale entries show saved names here (section
   9.5).
5. Detail lines: village/para and house/road as saved, landmark
   prefixed by its label word ("Landmark: ...") so it never reads
   as a street. Max 3 lines rendered; longer detail truncates
   grapheme-safely with full text in the card's accessible
   description and in edit form. Truncation never hides the
   landmark line: it renders before house detail in rural entries.
6. State line where applicable: needs-review, not-serviceable for
   this order, pickup-only — icon plus words, semantic tint fill,
   padding 8px 12px, radius small. Absent in the normal case; no
   reserved empty row.
7. Action row: Edit (ghost, `edit` icon), Set as default (ghost,
   `check` icon; absent on the current default), Delete (ghost,
   `trash` icon, danger text). Each 44px min-height, text labels
   always visible — icon-only actions are banned on address cards
   because delete/default confusion is expensive. Actions render
   only where host enables them (`allow-edit` etc.); a checkout
   picker typically shows Edit only.

### 9.3 Ordering and selection

Render order is host order; the component sorts nothing. Recommended
host order, documented not enforced: default first, then most
recently used. Selection is a native radio group (`name` scoped per
book instance): arrow keys move and select, one tab stop for the
group, `aria-checked` native. Controlled: tapping a card emits
`bz-address-select` intent; the ring moves when the host confirms
by setting `selectedId`. Where the host confirms synchronously (the
normal case) there is no visible lag; the component never moves the
ring optimistically and then rolls back under the user's finger.
No selection is a valid rendered state (nothing ringed) and is the
initial state unless the host sets `selectedId` — the book never
auto-selects the default on its own; if the host's policy is
"preselect default at checkout", the host sets it and the selected
card's state line or checkout summary makes the choice visible in
words before place-order.

### 9.4 Masking and reveal

`masking` enum: `none` (account scope, own device), `phone`
(default for device scope), `phone-and-detail` (shared-device or
screenshot-prone surfaces). Masked phone shows first 5 and last 2
digits of national form (`01712*****78`), Latin digits. Reveal
button ("Show", 44px, `eye` icon) per card where masked; reveal is
per-card, auto-remasks after 30 seconds or on selection change,
and emits no event carrying the number. Masked detail shows
locality path and label only, detail lines replaced by "Address
hidden on this device" with the same reveal. Masking never applies
inside the edit form — the owner editing sees their own data.

### 9.5 Stale and needs-review entries

An entry needs review when: its `datasetVersion` is older than the
host's current version and an ID no longer resolves; snapshot names
disagree with current dataset names for its IDs; or the host marks
`needsReview` with a reason. Rendering: state line with
`warning-triangle` icon, `--bz-warning-tint` fill, words naming the
problem and the fix ("District name changed since you saved this.
Review to keep delivery accurate."), Edit action promoted to
secondary variant. Selection: selectable, because the address may
still be deliverable and blocking selection strands the user; but
the state line persists on the selected card and checkout summary
repeats it until edited. Where the host knows the address is
undeliverable as saved, the host marks it not-serviceable for this
order instead — a stronger, separate state with reason, radio
disabled with reason announced, card still visible and editable.
Disabled-with-reason, never hidden, never silently unselectable.

### 9.6 Delete and undo

Delete emits intent; host confirms. On confirm the card leaves the
list by patch, focus moves to the next card's radio or the heading
if none, and an undo affordance renders in place of the card for
8-10 seconds ("Address deleted. Undo") per toast/undo law — inline
in the list, not a toast carrying PII; the undo row shows label
kind only ("Home address deleted"), never name, phone, or detail.
Undo emits `bz-address-undo-delete` with `entityId`; host restores.
Deleting the selected address clears selection visibly (nothing
ringed, polite announcement "Selected address deleted. Choose
another address."); deleting the default follows section 10.3.
Clear-all, where host offers it, is a separate danger action with
confirm naming the exact count, irreversible wording where true,
and no undo promise the host cannot keep.

## 10. Default address honesty

### 10.1 Two states, two words, two controls

| State | Word rendered | Control | Meaning |
|---|---|---|---|
| Default | Badge "Default" (`check-disc` icon 14px, `--bz-primary-soft` fill, `--bz-primary-text`, 24px height, pill radius) | "Set as default" action on non-default cards; save-choice checkbox in form | Host preference preselected for future orders. |
| Selected | Ring plus radio plus "Deliver here" state word in checkout composition | Radio group tap | This order ships here. |

The badge never says "Selected"; the ring never implies default.
A card can be default and not selected, selected and not default,
both, or neither, and all four render distinctly.

### 10.2 Setting default

- In the form: checkbox "Make this my default address", rendered
  only where host enables save choices, initial state: unchecked in
  create; checked-and-disabled-with-reason ("This is your default
  address") when editing the current default; unchecked when
  editing a non-default. Checking it is the explicit act; saving
  without checking never changes the default.
- First address: the checkbox renders with scope copy ("This will
  be preselected for future orders. You can change it any time.")
  and still starts unchecked. If the host policy auto-defaults a
  sole address, the host sets `isDefault` and the book shows the
  badge plus a one-time state line on that card: "Set as default
  because it is your only saved address." — the reason is rendered,
  not buried. Silent auto-default is a defect (acceptance check 14).
- In the book: "Set as default" emits intent; badge moves on host
  confirm; polite announcement "Home address is now your default."
  The previously default card loses the badge in the same patch.
- Guest device scope: default means device default; copy says so
  ("Default on this device"). Account merge on sign-in is host
  policy; where device and account defaults conflict, the host
  asks — the component renders the host's chosen truth and never
  merges silently.

### 10.3 Deleting or editing the default

Deleting the default leaves the book with no default: heading area
shows a state line "No default address. Set one to preselect it at
checkout." with no card promoted. The next checkout preselects
nothing until the user chooses or sets a default. Editing the
default keeps it default through the edit (badge persists, checkbox
disabled-with-reason per 10.2); an edit that changes district
re-resolves zone through the normal change event — default status
never carries a stale zone with it.

### 10.4 Checkout preselection honesty

Where the host preselects the default at checkout, the selected
card and the order summary both name it ("Deliver to: Home —
Cumilla Sadar") before place-order, and changing selection updates
zone, charge, and summary in the same host transaction. Preselection
is a convenience the user can see and override in one tap, never a
trap discovered after payment.

## 11. Empty, loading, and error states (book)

Kind `address`, scene `empty-address` (empty-scenes-b section 3.2:
dashed pin, solid plus badge, tint disc), size per empty-state
contract. Reasons drive copy and recovery:

- `first-run`: heading "No saved addresses yet", cause "Save an
  address to check out faster next time.", primary "Add address"
  (`plus` icon), no secondary. Guest variant cause states scope:
  "Addresses you save stay on this device until you sign in."
- `cleared`: heading "All addresses deleted", cause with exact
  count where host supplies it, primary "Add address", secondary
  "Undo" only while the host undo window truly lives.
- `error`: error overlay and danger frame mandatory (empty-scenes-b
  section 5); heading "We could not load your addresses", never
  "No addresses yet"; primary "Retry", secondary escape (enter
  address manually at checkout / continue as guest). Add is never
  primary over unknown state.
- `gated`: sign-in required by host policy; heading and cause name
  the gate, primary "Sign in", secondary "Enter address manually"
  where a guest path exists. A sign-in wall with no guest path at
  checkout is a host defect this spec names, not a state it blesses.
- `loading`: skeleton cards sharing card geometry (cards-surfaces
  mapping), container `aria-busy`, status text outside the busy
  region, skeleton after 300-400ms, timeout to `error` reason —
  never an indefinite skeleton, never confirmed-empty rendering
  while loading.
- `unavailable` / `no-match`: not used by the book in v1 (no search
  inside the book); a host filtering addresses renders its own
  no-match with the filter named.

The form has no empty state; create mode is its empty form, and
absent prefill is pristine fields, not an illustration.

## 12. States matrix

Form: pristine / dirty / touched per field crossed with unchecked /
validating / valid / invalid / warning / unknown (inputs.md section
9.2); modes create / edit / readonly; provider loading / loaded /
empty / failed per cascade level; zone absent / pending /
serviceable / pickup-only / not-serviceable; submit idle / pending /
succeeded-echo (host-confirmed only, buttons.md) / failed with
summary; disabled whole-form (host `disabled`: fields inert,
readable at 3:1 minimum, reason line where host supplies one —
never opacity-faded into illegibility).

Book: loading / loaded / empty (four reasons) / error; per card:
selected / unselected / disabled-with-reason, default / non-default,
masked / revealed, needs-review, not-serviceable, deleting-undo row;
selection none / one. Every combination above renders without
layout collapse: state lines add height, they never overlay text.

## 13. Responsive behaviour

Container queries own layout; viewport owns page chrome only.
Thresholds from the spacing allowlist: 480 (paired rows collapse),
560 (name/phone and division/district pair), 720 (book two columns),
900 (checkout two-column composition, host-owned; form column min
420px). At 320px container: chips wrap to two rows, action row
stacks primary above cancel full-width, card actions wrap with
44px rows, finder results full width. No horizontal scroll at any
threshold; long Bangla labels wrap, never truncate, in labels,
chips, and buttons (Bangla minima, buttons.md). Selects keep native
mobile pickers — the OS wheel/list is the mobile cascade UI, and
the finder remains available above it for users who type faster
than they scroll 64 districts.

## 14. Bangla, numerals, and RTL

### 14.1 Strings and locale

Locale resolution: `locale` attribute, ancestor `lang`, document
`lang`, English. Every user-facing string resolves through the
strings catalog property, then label attributes, then built-in
English defaults; no literals outside the defaults table, no
fragment concatenation, whole templates with named placeholders
(`{level}`, `{missing}`). Bangla defaults ship for all built-in
strings, reviewed, not machine-guessed; district/division Bangla
names are dataset content. Bangla line-height 1.6 for labels,
hints, messages, card text; letter-spacing never applied to Bangla.

### 14.2 Search folding

Finder matching folds: Bangla script to dataset Bangla names;
Banglish transliteration variants via alias lists (Cumilla /
Comilla / Kumilla); English case and diacritics. Folding is for
matching only — rendered names are always dataset names, and a
Banglish query never causes a Banglish name to be saved. Prefix
matches rank before substring; district matches before upazila at
equal rank; host provider order preserved within a rank.

### 14.3 Numerals and bidi

Phone, postal code, and counts in the heading: phone and postal
always Latin digits, tabular; heading count follows prose numeral
setting (Bengali digits in Bangla prose where host enables). Input
digits fold from Bengali/Arabic-Indic/fullwidth; emitted values
ASCII. Bidi isolation (`unicode-bidi: isolate`) on recipient name,
label text, detail lines, landmark, phone, postal code, and host
zone strings. Phone display is LTR inside RTL layout. Directional
icons: `truck` flips; `pin`, `home`, `store`, `phone`, `check`,
`edit`, `trash`, `search`, `chevron-down` never flip (manifest
registry). Logical properties everywhere; the plus badge in the
`empty-address` scene stays physical per empty-scenes-b section 8.

## 15. Dark mode, forced colours, reduced motion

Dark: semantic tokens only, elevation by lightness tiers; cards on
`--bz-surface`, selected fill `--bz-primary-soft` dark value, zone
strip tints dark values, standalone components carry dark alias
overrides with precedence theme attribute, host tokens, OS scheme.
No component invents a dark hex.

Forced colours: closed system-colour vocabulary per
focus-forced-colors spec. Selected card: `Highlight` ring plus
radio state plus weight; default badge: `CanvasText` border plus
text; invalid field: border plus message icon shape; zone states:
border style varies (solid serviceable, dashed pickup-only, double
not-serviceable) plus icon plus words; chips selected: `Highlight`
background with `HighlightText`. `forced-color-adjust: none` is
banned in these components; no swatch allowlist entry is claimed.

Reduced motion: duration tokens collapse to 0; chip selection, card
ring, finder list appearance, branch field entry, and undo row are
instant state changes with end-state parity. No slide-in for branch
fields, no animated height for the alternate-number disclosure, no
pulse on pending zone. Motion, where allowed, is transform/opacity
only, 120-180ms, and never moves focus or text the user is reading.

## 16. Accessibility contract

- Structure: form fields are real label/control pairs in one shadow
  root; chips and book cards are native radio groups with fieldset
  legends ("Address type", "Saved addresses"); cascade selects are
  native. DOM order is reading order is visual order.
- Names: label-in-name preserved; card accessible name is label
  plus recipient plus locality path ("Home, Arif Rahman, Cumilla
  Sadar, Cumilla"); action names are contextual ("Edit Home
  address", "Delete Home address", "Set Home address as default")
  so repeated actions are distinguishable. Icon-only controls do
  not exist in this slice except finder clear and alternate remove,
  named "Clear area search" and "Remove alternate number".
- Announcements: one polite live region per component, rendered
  once, patched in place. Cascade resets, zone changes, selection,
  default change, delete, and undo announce once each. Field errors
  are describedby text, never per-field assertive alerts; submit
  failure announces by focus to summary. Finder results announce
  count ("5 areas found") politely, debounced.
- Keyboard: full form operable by keyboard; finder combobox per
  APG; radio groups one tab stop with arrow movement; card actions
  are tab stops after the group; Esc closes finder results only,
  never clears typed form data. Focus return: delete returns to
  next card or heading; undo returns to restored card; edit-request
  host swap returns focus to the edited card on return.
- Focus visibility: double ring, 5px footprint, clearance in
  clipped containers, scroll-padding under sticky checkout bars so
  the focused field and its message are both visible.
- Targets: every interactive element at least 44px in both
  dimensions or 44px min-height with full-row width; radio hit area
  is the whole card; chip hit area is the whole chip.


## 17. API

Phase 1 grammar throughout: closed attribute types, boolean
presence-only, enum attributes validate against their closed set
(invalid renders unavailable/empty, never a default choice), every
attribute has a camelCase property, pre-upgrade property capture,
controlled state, named slots only, private internals, literal event
names, identity first in payloads, no-op suppression.

### 17.1 `bz-address-form` attributes and properties

| Name | Kind | Contract |
|---|---|---|
| `mode` | enum attr | `create` / `edit` / `readonly`. Absent means `create` (presentational default, permitted). Invalid renders readonly summary of nothing — empty, with console-free silence — never an editable guess. |
| `locale` | string attr | BCP-47; resolution per section 14.1. |
| `value` | object property only | Address model (section 3), partial in create. Never an attribute (Class D). Setting it patches fields not dirtied since last set; dirtied fields keep typed input and the host value is held as pending until reset or explicit `applyValue()`. |
| `zone` | object property only | Section 7.1. Absent renders no strip. |
| `localityProvider` | function property | Section 4.2. |
| `upazilas` / `unions` / `areas` | array properties | Host lists for current parent, alternative to provider. |
| `strings` | object property | Catalog overrides; whole templates. |
| `label-*` | string attrs | Per-string label overrides (submit, cancel, field labels), aria labels included. |
| `allow-save-choice` | boolean attr | Renders save-to-book checkbox with host scope copy via `save-scope` enum `device` / `account`. |
| `allow-default-choice` | boolean attr | Renders make-default checkbox (section 10.2). |
| `default-label-kind` | enum attr | Host policy for unselected chips (section 6.2). Absent means selection required. |
| `require-upazila` | boolean attr | Provider failure blocks submit instead of unresolved submit. |
| `block-on-pending` | boolean attr | Zone pending blocks submit. |
| `hide-actions` | boolean attr | Host drives submit; form exposes `requestSubmit()`. |
| `disabled` | boolean attr | Whole-form inert, section 12. |
| `dirty` | readonly boolean property | Any field differs from initial value. |
| `validity` | readonly property | `{ valid, errors: [{field, code, params}], warnings: [...] }`, codes only, no copy, no typed values. |

Methods: `validate()` (renders errors, returns boolean; does not
move focus — submit path owns focus), `requestSubmit()` (full
submit semantics incl. summary focus), `reset()` (pristine restore
to initial value), `focusFirstError()`, `applyValue()`.

Form association: `static formAssociated = true`,
`attachInternals()`, `setFormValue` with a `FormData` carrying
`recipient-name`, `phone`, `division-id`, `district-id`,
`upazila-id`, `union-id`, `area-id`, `label-kind`, `postal-code`
(ID and enum fields; detail text included only where host opts in
via `form-value-detail`, because FormData is loggable by host code
and Class D minimisation is the default). `setValidity` anchored
to the first invalid internal control; form reset, disabled, and
restore callbacks honoured. Where `ElementInternals` is
unavailable the form still renders, validates, and emits; it never
throws.

### 17.2 `bz-address-book` attributes and properties

| Name | Kind | Contract |
|---|---|---|
| `entries` | array property only | Address models with `entityId`, `isDefault`, `needsReview?`, `serviceability?` host fields. Absent renders loading-or-empty per `state`; empty array honoured as confirmed empty. Never an attribute. |
| `state` | enum attr | `loading` / `ready` / `error` / `gated`. Absent means `ready`. Error/gated render section 11 reasons; entries are ignored in error state (unknown is not empty). |
| `selected-id` | string attr/property | Controlled selection. Absent means no selection. Unknown ID renders no selection plus no crash; host bug, component silence. |
| `locale`, `strings`, `label-*` | as form | |
| `masking` | enum attr | `none` / `phone` / `phone-and-detail`. Absent means `phone` (privacy-safe presentational default). |
| `allow-add` / `allow-edit` / `allow-delete` / `allow-set-default` | boolean attrs | Action visibility. Absent means hidden — capabilities are opt-in. |
| `selectable` | boolean attr | Radio group present. Absent renders a management list with no radios and no ring. |

Slots: `empty-action` (host CTA override in empty states),
`heading-action`. Form slots: `map-pin`, `zone-recovery`,
`actions-extra`. Named slots only; slotted content keeps host
semantics and focus order at slot position.

### 17.3 Events

All `bubbles: true, composed: true`. Cancelable only where the host
may veto. Sensitivity class per privacy contract; never-log events
marked in the registry manifest.

| Event | Cancelable | Detail | Class |
|---|---|---|---|
| `bz-address-change` | no | `{ divisionId, districtId, upazilaId, unionId, areaId, localityKind, previous }` — IDs only, no PII. Fires on cascade/finder change, no-op suppressed. | B |
| `bz-address-submit` | yes | `{ entityId?, value, saveChoice, makeDefault }` — the only event carrying name/phone/detail. Host veto keeps form open with values intact. | D, never-log |
| `bz-address-invalid` | no | `{ errors: [{field, code, params}] }` — codes only, no typed values. | B |
| `bz-address-dirty-change` | no | `{ dirty }` | B |
| `bz-address-edit-request` | no | `{ entityId }` (readonly form and book edit share the name; book is the usual emitter) | B |
| `bz-address-select` | yes | `{ entityId, previousEntityId }` — host veto leaves ring unmoved. | B |
| `bz-address-add` | no | `{}` intent | B |
| `bz-address-delete` | yes | `{ entityId, wasDefault, wasSelected }` | B |
| `bz-address-undo-delete` | no | `{ entityId }` | B |
| `bz-address-set-default` | yes | `{ entityId, previousDefaultId }` | B |

Ordering: on submit success path, `bz-address-invalid` never fires;
on failure, field errors render, summary focuses, then
`bz-address-invalid` fires once. On cascade change,
`bz-address-change` fires after downstream reset rendering, so host
zone resolution reads a consistent cascade.

### 17.4 Migration from the current component

Breaking release, no alias shims inside components. Removed:
`name`, `phone`, `address`, `district` prefill attributes (Class D
reflection ban; use `value` property), `districts` name-string JSON
attribute (embedded 64-district dataset replaces it), demo district
defaults, single-textarea address, landmark-optional-only model.
Renamed: submit payload fields to the section 3 model
(`district` name string becomes `districtId` plus snapshot).
`bz-address-submit` name is kept; payload shape is the breaking
change and the migration table in the release notes says so in
those words. Hosts with saved name-string districts migrate through
alias resolution (section 4.3) with re-select for the unresolvable.

## 18. Performance and patch discipline

Per-file gzip budgets (Phase 1 tiers): `bz-address-form` at most
4.5KB including the embedded division/district table (table at most
1.4KB of it); `bz-address-book` at most 3.5KB. Field pattern CSS is
the canonical inputs.md block, hash-checked for drift. Render once,
patch in place: cascade option lists rebuild only the changed
select; branch switches patch field rows; book selection patches
two cards; delete patches one row plus undo row. No full innerHTML
re-render on any state change where focus, typed input, scroll, or
live regions exist. Finder results cap at 8 rows; book renders all
entries (host caps saved addresses; above 20 entries host paginates
with load-more composition — the book itself does not virtualise).
No network, storage, cookie, geolocation, or analytics API appears
in either file; CI static bans enforce it.

## 19. Showcase fixtures

Curated presets, fictional labelled data, no real-looking complete
phone numbers (use `01712 345678` pattern numbers only): create
empty; create rural branch (union, village, landmark-first);
create city branch with zone serviceable; edit with warnings
showing; submit-failed with summary; provider-failed unresolved;
readonly summary; book first-run empty; book error; book three
entries (default selected, office, rural needs-review); book
no-default after delete; book masked device scope; Bangla locale
form and book; RTL test mode; dark; forced-colours note. Each
fixture states its preset in words on the detail page; simulated
provider latency is labelled simulated.

## 20. Acceptance checks for appliers

Measurable; each check is pass/fail in CI or scripted browser test.

1. Embedded dataset: exactly 8 divisions, 64 districts, unique IDs,
   every district parent resolves, Bangla and English name non-empty
   for all 72 entries; table gzip at most 1.4KB; file gzip at most
   4.5KB (form) and 3.5KB (book).
2. No data defaults: fresh create form has no chip selected (absent
   host policy), no district selected, empty fields, no zone strip;
   book with absent entries and `state="ready"` renders empty, with
   `state="error"` renders error reason, never empty copy.
3. Phone vectors: `01712345678`, `1712345678`, `8801712345678`,
   `+8801712345678`, Bengali-digit form, spaced and hyphenated
   forms all emit `+8801712345678`; `01212345678` gives
   `phone_bad_prefix`; 10-digit national gives
   `phone_wrong_length`; landline and `096` numbers give their
   distinct codes; operator name appears nowhere.
4. Punish late: typing an invalid phone in a pristine field shows
   no error and no `aria-invalid`; blur shows it; correcting one
   digit to valid clears it on input without blur; tabbing through
   all fields untouched shows zero errors.
5. Submit: empty submit focuses summary, title gains "Error: ",
   summary link wording equals field wording for every entry,
   activating a link focuses that control; fixing all fields
   removes summary and title prefix without moving focus.
6. Cascade: choosing district sets division; changing division
   clears district/upazila/union and announces the clear; typed
   detail text survives every cascade change byte-for-byte.
7. Finder: Bangla, Banglish alias, and English queries for Cumilla
   all surface `dist-cumilla`; same-named upazilas show full paths;
   Enter selects, sets cascade, announces path, focuses first
   detail field; Esc preserves typed query.
8. Rural completeness: union plus village plus landmark, house
   empty, submits valid with no warning; village alone submits
   with `warn_no_landmark` and is not blocked; village empty blocks
   with `address_incomplete {missing: "village"}`.
9. City completeness: area plus house/road valid; house/road
   without digit or road word warns `warn_no_house_number`, submit
   proceeds.
10. Postal: blank always valid; `123` errors `postal_format` after
    blur only; host-prefix mismatch warns, never blocks.
11. Provider failure: failed upazila load shows retry, preserves
    typed detail, submits unresolved with
    `localityResolution: "unresolved"`; with `require-upazila` it
    blocks with `not_selected {level: "upazila"}`.
12. Stale provider response for a previous district never populates
    the current list (sequence-token test with delayed promises).
13. Zone strip: absent `zone` renders no strip node; pending shows
    pending words and no charge; not-serviceable renders section
    alert, absent from error summary list; component source contains
    no zone computation from district.
14. Default honesty: saving first address with checkbox unchecked
    emits `makeDefault: false`; book shows no badge unless host
    sets `isDefault`; host auto-default fixture shows the
    only-address reason line; deleting default shows no-default
    state line and promotes nothing; selected-but-not-default and
    default-but-not-selected render distinctly in screenshot and
    accessible name.
15. Selection controlled: with host vetoing `bz-address-select`,
    ring and `aria-checked` do not move; without veto they move on
    host confirm; arrow keys move within group with one tab stop.
16. Delete/undo: undo row shows label kind only (assert name, phone,
    detail absent from DOM text of the row); undo restores card and
    focus; deleting selected clears selection with announcement.
17. Masking: device-scope book shows `01712*****78` form; reveal is
    per-card and remasks on selection change; edit form shows full
    number; masked values absent from events.
18. Privacy: typed phone/address absent from attributes, URL,
    storage, console, and every event except `bz-address-submit`;
    `bz-address-change` payload contains IDs only; source grep finds
    no fetch/storage/cookie/geolocation APIs.
19. Form association: inside a host form, FormData carries the
    section 17.1 ID fields, detail absent without opt-in; native
    reset restores pristine; host `disabled` fieldset disables form.
20. Geometry: all targets at least 44px; field text at least 16px;
    paired rows collapse below 560px container; book two columns at
    720px; no horizontal scroll at 320px container in English,
    Bangla, and RTL fixtures.
21. Dark, forced colours, reduced motion fixtures render selected,
    default, invalid, warning, and zone states distinguishable by
    shape/words with colour removed (greyscale screenshot check);
    reduced-motion durations compute to 0.
22. Bangla fixture: labels, hints, errors, chips, and card text
    render Bangla with 1.6 line-height, no clipping, no
    letter-spacing; phone/postal stay Latin digits; heading count
    follows prose numeral setting.
23. Patch discipline: selection change, cascade change, and branch
    switch preserve focus node identity and typed values (node
    identity assertions); live region node is never replaced.
24. Icon keys only: every glyph resolves through the manifest
    (`home`, `store`, `pin`, `search`, `chevron-down`, `plus`,
    `close`, `edit`, `trash`, `check`, `check-disc`,
    `warning-triangle`, `info`, `phone`, `truck`, `clock`, `eye`,
    `generic` fallback); no raw SVG strings accepted from host, no
    emoji codepoints in file, templates, or fixtures (CI scan).
25. Token discipline: no raw hex outside the alias block, no
    `--bz-p-*` references, canonical colour token names only.

## 21. Host obligations summary

Supply upazila/union/area data or provider with stable IDs and
locality kinds; resolve zone/serviceability/charge/ETA and own
their truth; persist addresses and defaults, confirm or veto every
intent; own save-scope and shared-device copy matching reality;
preselect-at-checkout policy with visible summary; merge policy on
sign-in; map pin consent and coordinate handling; dataset version
bumps with alias continuity; Bangla string review. The components
render and validate; the host decides and stores.

## 22. Conflicts and the side taken

- **C1 Token naming.** inputs.md uses `--bz-danger-soft`,
  `--bz-warning-soft`, `--bz-focus-ring-outer`; canonical colour
  tables use `--bz-danger-tint`, `--bz-warning-tint`,
  `--bz-focus-inner`. Side taken: canonical colour names win per
  design-integration ruling; this spec names tint tokens and the
  alias block maps them. Seat 85 owns final reconciliation.
- **C2 Search-first vs native-select law.** BD address depth says
  search-first entry; inputs.md law 9 bans custom listbox for form
  data. Side taken: both — finder combobox sets values, native
  selects remain visible source of truth. Search never holds a
  value the selects do not show.
- **C3 Prefill attributes vs Class D ban.** Current component
  prefills via `name`/`phone`/`address` attributes; privacy batch
  bans reflecting Class D values to attributes. Side taken: privacy
  wins; property-only `value`, breaking migration stated in 17.4.
- **C4 Separate address-card component.** Checkout gaps list a
  saved-address picker; wishlist precedent splits item and list.
  Side taken: no `bz-address-card` in v1 — card is a book-internal
  replicated pattern, because selection, masking, and default state
  are list-context truths and a standalone card invites divergent
  copies. Revisit if a second list surface appears.
- **C5 Office icon.** No briefcase/building key exists in the
  manifest. Side taken: `store` for office chip, `home` and `pin`
  for the others; no new glyph minted by this seat. Seat 97 may
  assign a dedicated key; the chip contract (icon key plus word)
  survives the swap.
- **C6 Default label kind.** Address-type chips in batch 1 imply a
  preselected kind; no-data-defaults grammar forbids invented
  choices. Side taken: no preselection without explicit host
  `default-label-kind` policy; absence is `selection_required`, not
  a silent `home`.
- **C7 Needs-review selectability.** Honesty could argue blocking
  selection of a stale address; abandonment research argues against
  stranding. Side taken: selectable with persistent warning;
  undeliverable-as-saved is the separate host-asserted
  not-serviceable state, disabled with reason. The component never
  upgrades stale to blocked on its own.
- **C8 Zone strip inside form vs delivery-options ownership.**
  Batch 1 gives address-form a delivery-zone strip; delivery-options
  owns methods and charges. Side taken: strip renders host zone
  state and host words only, computes nothing, shows charge text
  only verbatim from host; method choice and money stay in
  delivery-options and price-summary.
- **C9 Landmark required vs optional.** Current component makes
  landmark optional everywhere; rural practice makes it the primary
  locator. Side taken: branch-dependent — first and
  completeness-bearing in rural-union, optional and silent in
  city-area. Neither universal rule survives contact with both
  branches.
- **C10 Auto-default first address.** Common marketplace behaviour
  auto-defaults the sole address; default-honesty law forbids
  silent state. Side taken: host may auto-default, but the reason
  line renders on the card (section 10.2). Convenience kept,
  silence removed.
