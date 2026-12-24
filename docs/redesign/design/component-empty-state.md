# BazaarUI — Empty state (`bz-empty-state`)

Seat 64, Phase 2 (designer). Design spec only; no product code.
One single-file, zero-dependency Web Component redesigned in place.
Theming through `--bz-*` semantic tokens only; scene and icon keys
only; zero emoji anywhere in rendered output, templates, fixtures,
or demo data. Everything visual is custom-built inline SVG.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md`; the Phase 1
decisions in `research-integration.md` (empty states, loading and
error states, API grammar, event grammar, Bangla and RTL readiness,
honesty rules); the scene specs `empty-scenes-a.md` (cart, search,
filter, wishlist, orders, inbox) and `empty-scenes-b.md` (reviews,
address, payment, offline, generic, error overlay); and the
foundation specs for colour, typography, spacing, buttons, motion,
and focus/forced-colors. Section 20 records every conflict this
slice had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **Two closed axes, nothing else drives the component.** `kind`
   (11 values) selects the scene. `reason` (6 values) selects copy,
   badge delta, frame, and recovery order. No host-supplied icon,
   glyph, image, scene key, or illustration slot exists. The current
   `icon` attribute (an emoji in a medallion) and the `dashed`
   attribute are deleted in the breaking release, with no shims.
2. **Error is never confirmed emptiness.** Reason `error` means the
   system does not know whether the collection is empty. It always
   renders the seat 20 error overlay plus the danger frame, copy
   that states the failure and never claims emptiness, and a
   retry-first (or check-status-first) recovery. All four parts are
   mandatory together; no attribute can suppress any of them.
3. **Absent or invalid `reason` is unknown, not first-run.** A host
   that cannot say why the surface is empty has not confirmed
   emptiness, so the component renders the error presentation
   (section 5) with unknown-state copy. It never invents
   `first-run`. Absent or invalid `kind` renders `empty-generic`,
   the deliberately poorer fallback scene, and fails showcase
   validation. Both are bug signals, never deliberate design.
4. **Never a dead end, never a sign-in wall.** Every rendered empty
   state carries at least one recovery action, except the narrow
   informational case in section 8.5. Where a guest path exists,
   `gated` is forbidden for that kind (section 3) and sign-in may
   appear only as a secondary benefit offer, never as the price of
   seeing the empty surface.
5. **Four copy slots, fixed order.** State heading, one-sentence
   cause or value, verb-object primary action, escape-hatch
   secondary action. An optional detail slot (constraint chips,
   scope words) and an optional reference line (error only) are the
   only additions. No slot accepts arbitrary actions.
6. **No data defaults, controlled state.** Kind, reason, copy
   facts, query, count, and actions are host-supplied. The
   component fetches nothing, stores nothing, counts nothing, and
   confirms nothing. Only presentational defaults exist (size,
   heading level, surface, announcement off), each named as such.
7. **The scene is decoration; the words are the state.** Scenes are
   `aria-hidden` in every kind, reason, and size. A screen-reader
   user loses nothing by skipping the art, and a greyscale or
   forced-colors user loses nothing by losing the hue.
8. **Dashed means the missing thing, and only inside the scene.**
   The container never takes a dashed border. A dashed frame would
   claim the whole surface is missing, which is exactly the
   confusion the error law exists to prevent.

Laws inherited without exception: touch targets at least 44px;
colour never the only signal; logical properties everywhere; no
`backdrop-filter`; patch in place on state change, never a full
re-render that drops focus, scroll, or live-region content; no
invented deadlines, prices, counts, or stock; urgency only as a
factual claim with source and consequence, and therefore never on
an empty state.

## 1. Component boundary

### 1.1 What `bz-empty-state` is

The single rendering of "this collection, result set, or surface
has nothing to show, for this stated reason, with this recovery."
Host surfaces (cart drawer, results page, wishlist list, address
book, order history, inbox, review list, payment methods, offline
shell) compose it; they do not illustrate their own emptiness.
Other components link to an empty state; they do not copy a scene
body. All 11 scene bodies embed in this one file as a frozen map,
because kind is host-chosen at runtime and per-component subsets
cannot apply.

### 1.2 What it is not

| Not this | Owner | Why |
|---|---|---|
| Loading placeholder | Skeleton / loading-region contract | Loading means unknown yet; empty means confirmed nothing. Rendering empty during load is a false claim |
| Error summary or alert | Error-summary / alert contract | Page-level failure focus and announcement law live there; this component is the section-level unknown-state surface that composes inside it |
| Toast | Toast stack | A toast never carries an actionable error or an empty state |
| Recommendation rail | Host composition below the empty state | "You may also like" is never dressed as the missing collection and never renders inside this component |
| Sign-in wall | Host account surface | Gated emptiness still offers the guest escape; the wall itself is not an empty state |
| Onboarding carousel | Host first-run surface | First-run empty copy is one heading, one sentence, one action; multi-step teaching is a different surface |
| Zero-count badge or summary | Owning list heading | A populated surface with a zero sub-count is not empty and must not render this component |

### 1.3 Rejected for v1, with reasons

| Feature | Ruling | Reason |
|---|---|---|
| Host-supplied scene, icon, or image | Rejected | Closed kinds are the consistency and XSS contract; raw SVG strings and emoji are banned library-wide |
| Custom kind registration | Rejected | 11 kinds close the set; a new collection maps to the nearest kind or `generic` until a design decision adds a kind |
| Animated scene (draw-on, float, pulse) | Rejected | Motion law; emptiness is a resting state, and animation would imply activity the system is not doing |
| Dismiss / close button | Rejected | An empty state is the surface content, not an overlay; dismissal would leave a blank region with no state words |
| Countdown, viewer count, urgency copy | Rejected | Honesty law; nothing about emptiness is urgent |
| Auto-retry timer | Rejected | Retry is a shopper action; silent retries hide failure and can duplicate money or order effects |
| Persisted dismissal or "seen" state | Rejected | The component stores nothing; first-run is a host fact, not a component memory |

## 2. The honesty law for this slice

Central, not decorative. The component renders exactly the state
the host asserts, in words a shopper can act on, and invents no
fact to make the surface feel finished.

| Claim | May render only when | Must also show | Never |
|---|---|---|---|
| Confirmed empty (any non-error reason) | Host completed a load or action and knows the collection or result set is empty for the stated reason | Heading naming the collection, cause sentence, recovery action | Empty copy while loading, after a failed load, or from a cached count the host has not revalidated |
| First-run | Host knows the collection has never held an entry for this shopper and scope | Value sentence stating what belongs here; scope words where persistence is device-only or visit-only | First-run copy after a clear, delete, or archive; durability promises beyond the host scope |
| Cleared | The shopper's own clear, delete-last, or archive-all action just completed | Acknowledgement of the action, undo first where undo exists, exact cleared count where the host supplies it | The first-run heading; undo offered after the host undo window closed; cleared copy for a host-side expiry the shopper did not cause |
| No-match | A query, filter set, or search-within returned zero against a collection that may be non-empty | The query or active constraints (detail slot), loosen-constraint recovery first | "Nothing exists" language; hiding which constraint excluded everything; a sign-in primary |
| Unavailable | Host knows the service, region, or feature is paused or not offered, with a scope | Scope words (where, for whom), what still works, retry or notify only where the host truly offers it | Vague "try later" with no scope; a return date the host does not have; unavailable as a euphemism for error |
| Gated | Policy genuinely requires sign-in or permission and no guest path exists for this collection | What sign-in unlocks, what the guest can still do (escape secondary), benefit stated plainly | Gated where guest browsing, guest cart, or guest checkout exists; gated as the primary framing for a merely empty guest list |
| Error / unknown | Load failed, timed out, or the host cannot confirm the collection state | Failure heading, effect on data/money/order where relevant, reference code where one exists, retry or check-status primary | Any emptiness claim; Add/Create as primary on top of unknown state; blind retry where money or order state is unknown |
| Offline (kind) | Host knows the device or connection is offline (reason `unavailable`), or a load failed for an unknown cause (reason `error`) | Known-offline words for the former; unknown-cause words plus overlay and frame for the latter | Danger treatment for known-offline; calm offline words for an unknown failure |
| Count in copy | Host supplies the exact count | Exact count, lakh grouping, plural-correct template | Compacted, rounded, or remembered counts; a count beside a collection the host did not just measure |

Banned copy in templates and fixtures, validator-enforced: hurry,
almost gone, selling fast, others are viewing, do not miss out,
and any countdown or viewer figure. Confirmshaming secondary
labels ("No, I hate saving") are banned; the escape hatch is a
plain verb-object label. Apology-only headings ("Sorry!") with no
state fact are banned; the heading states the fact first.

## 3. Closed kinds and closed reasons

### 3.1 Kinds (11) — scene selection only

| `kind` | Scene key | Collection it names | Container in scene | Dashed missing thing |
|---|---|---|---|---|
| `cart` | `empty-cart` | Shopping cart | Trolley | Parcel |
| `search` | `empty-search` | Search result set | Lens | Result in the lens |
| `filter` | `empty-filter` | Filtered result set | Funnel | Output drop |
| `wishlist` | `empty-wishlist` | Saved items | Heart outline | Saved item |
| `orders` | `empty-orders` | Order history | Parcel box | Order label |
| `inbox` | `empty-inbox` | Messages / notifications | Envelope tray | Letter |
| `reviews` | `empty-reviews` | Product or seller reviews | Centre star | Flanking reviews and review text |
| `address` | `empty-address` | Saved addresses | Add badge (solid) | Map pin |
| `payment` | `empty-payment` | Saved payment methods | Coin disc (solid rim) | Card |
| `offline` | `empty-offline` | Connection | Slash (solid) | Broadcast arcs |
| `generic` | `empty-generic` | Unspecified collection | None | Dashed square itself |

Kind names are the attribute values; scene keys are the manifest
keys. The two vocabularies never mix: `kind="empty-cart"` is
invalid and renders the generic fallback. No kind aliases exist.
In particular the manifest-draft keys `empty-category`,
`empty-coupon`, `empty-notifications`, and `empty-connection` are
not kinds (section 20): category browsing maps to `search` or
`filter`, coupons to `generic` or `payment` by surface, seller
chat and notifications to `inbox`, connection loss to `offline`.

### 3.2 Reasons (6) — copy, badge, frame, recovery

| `reason` | Meaning | Heading shape | Recovery ladder entry |
|---|---|---|---|
| `first-run` | Never held an entry | State plus invitation | Create / browse |
| `cleared` | Shopper just emptied it | Action acknowledged | Undo, then browse |
| `no-match` | Constraints excluded everything | Zero against named constraints | Loosen constraint, then nearest alternative |
| `unavailable` | Paused or not offered, scope known | Pause plus scope | What still works, then retry/notify if real |
| `gated` | Sign-in or permission required, no guest path | Locked collection named | Sign in, with guest escape secondary |
| `error` | State unknown; load or confirm failed | Failure stated, emptiness never claimed | Retry, or check status where money/order unknown |

The recovery ladder, in order, is: undo, loosen constraint,
nearest alternative, create, retry. A reason enters the ladder at
its rung; it never offers a lower rung as primary while a higher
rung is available. Retry is primary only for `error` (and for
known-offline `unavailable` where reconnect is the recovery);
create is never primary under `error`.

### 3.3 Kind-by-reason applicability matrix

`Y` allowed, `N` forbidden (validator error; renders the unknown
presentation of section 5.4 rather than the claimed state), `G`
allowed only as the generic fallback with host-supplied heading
and cause (no built-in specific copy exists).

| Kind | first-run | cleared | no-match | unavailable | gated | error |
|---|---|---|---|---|---|---|
| `cart` | Y | Y | N | Y | N | Y |
| `search` | Y | Y | Y | Y | N | Y |
| `filter` | N | N | Y | Y | N | Y |
| `wishlist` | Y | Y | Y | Y | N | Y |
| `orders` | Y | N | Y | Y | Y | Y |
| `inbox` | Y | Y | Y | Y | Y | Y |
| `reviews` | Y | N | Y | Y | N | Y |
| `address` | Y | Y | Y | Y | Y | Y |
| `payment` | Y | Y | Y | Y | Y | Y |
| `offline` | N | N | N | Y | N | Y |
| `generic` | G | G | G | G | G | G |

Rulings behind the matrix:

- `filter` has no first-run: no filter applied is the unfiltered
  result set, not an empty state. It has no cleared: clearing
  filters restores results, so a still-empty surface after a
  clear is `no-match` against the remaining constraints or
  `search` zero-results, and must say which.
- `search` first-run is the no-recent-searches surface; cleared
  is recent searches the shopper just cleared, with undo where
  the host offers it. Both name recents in copy, never products.
- `cart` and `wishlist` gated are forbidden: guest cart and
  guest wishlist always exist. Sign-in appears, if at all, as a
  secondary durability benefit with its scope words.
- `orders` cleared is forbidden: order history is not
  shopper-clearable, and archiving is not clearing. A filtered
  order list with zero rows is `no-match`.
- `reviews` cleared and gated are forbidden: shoppers do not
  clear a review list, and reading reviews is never gated.
  Writing a review may require purchase or sign-in; that gate
  belongs to the write action's own surface, while the empty
  list itself stays `first-run` with a write-review primary
  whose label states any eligibility the host asserts.
- `offline` admits only `unavailable` (known offline) and
  `error` (unknown cause). Every other reason on `offline` is a
  host bug and renders unknown, because a connection cannot be
  first-run, cleared, filtered, or gated.
- `gated` is allowed only where the host asserts no guest path
  exists for that collection (account order history, account
  inbox, saved address book, saved payment methods). The escape
  secondary is still mandatory: guest order lookup, browse, or
  continue-as-guest checkout, whichever the host truly offers.

## 4. Anatomy and exact geometry

### 4.1 Structure (DOM order is reading order)

```
+--------------------------------------------------+
|                 [ scene 72/120/168 ]             |  decorative
|              [ reason badge / overlay ]          |  inside scene
|                  Heading (h2/h3/h4)              |
|               Cause sentence (1 sentence)        |
|               [ detail slot: chips/scope ]       |  optional
|          [ Primary ]   [ Secondary ]             |
|                  Tertiary link                   |  optional
|               Reference line (error)             |  optional
+--------------------------------------------------+
```

DOM order: scene, heading, cause, detail slot, primary,
secondary, tertiary, reference. Visual order never diverges from
DOM order in either direction; there is no CSS reordering. The
scene contains no interactive descendants and no tab stop.

### 4.2 Measurements by size

Size is a closed presentational enum; section 7 governs which
size a container may actually render.

| Measure | `sm` | `md` | `lg` |
|---|---|---|---|
| Scene box | 72 x 72px | 120 x 120px | 168 x 168px |
| Container padding-block | 24px | 32px | 48px |
| Container padding-inline | 16px | 24px | 32px |
| Scene to heading gap | 12px | 16px | 20px |
| Heading size / Latin line-height | 17px / 24px | 20px / 28px | 24px / 32px |
| Heading Bangla line-height | 27px | 32px | 38px |
| Cause size / Latin line-height | 14px / 21px | 15px / 23px | 15px / 23px |
| Cause Bangla line-height | 23px | 25px | 25px |
| Heading to cause gap | 6px | 8px | 8px |
| Cause to detail gap | 12px | 16px | 16px |
| Copy max-inline-size | 400px | 480px | 520px |
| Cause/detail to actions gap | 16px | 20px | 24px |
| Primary / secondary min-block-size | 48px | 48px | 52px |
| Tertiary link hit block-size | 44px | 44px | 44px |
| Actions gap (row or stack) | 12px | 12px | 12px |
| Reference line size / line-height | 13px / 19px | 13px / 19px | 13px / 19px |

- Heading weight 700, cause weight 400, action labels weight
  600, reference weight 400. Letter-spacing 0 for Bangla and
  Arabic script; no uppercase transform on any slot.
- The scene box is square, reserved before first paint
  (`aspect-ratio: 1 / 1` at the size-table box), so kind or
  reason patching never shifts heading or actions. Clear space
  around the scene box is at least 16px on all sides; actions
  never overlap the box.
- Copy is centre-aligned in the stacked layout. Heading and
  cause never truncate, never ellipsise, and never clamp to a
  line count: a long Bangla heading wraps and grows the block.
  Reserved rows are minimums, not fixed heights.
- Container inline-size is the host's; the component is
  `display: block`, takes no outer margin, and sets no
  `max-inline-size` on itself. Copy and action rows centre
  inside whatever width the host gives.

### 4.3 Surface variants

`surface` is a closed presentational enum, default `plain`.

| Variant | Background | Border | Radius | Shadow |
|---|---|---|---|---|
| `plain` | transparent | none | 0 | none |
| `card` | `--bz-surface` | 1px `--bz-border` | `--bz-radius-lg` | `--bz-shadow-0` |
| error (either variant) | `--bz-danger-tint` | 1px `--bz-danger-text` | `--bz-radius-lg` | `--bz-shadow-0` |

- `plain` is for surfaces that already provide a card, drawer,
  sheet, or page section. `card` is for a bare page region that
  needs its own boundary. The host chooses; the component never
  guesses from context.
- Error overrides both variants with the danger frame
  (section 5). There is no attribute to keep the plain or card
  surface under `error`.
- No dashed border, no gradient, no image background, and no
  shadow above `--bz-shadow-0` on any variant: an empty state
  rests on its surface, it does not float over it.

### 4.4 Beside-copy layout (`sm` only, wide containers)

At `sm` in a container of at least 560px, the host may select
`layout="beside"`: scene at inline-start, copy and actions in a
column beside it, text start-aligned, scene box 72px, column gap
20px, copy max-inline-size 480px, actions in a row at inline-start.
`beside` is forbidden at `md` and `lg`, and below a 560px
container it computes to the stacked layout without host
intervention. DOM order is unchanged; only alignment changes.
This is the card-section and settings-row form. Every other
combination renders stacked and centred.

## 5. Error: overlay, frame, copy, recovery

Reason `error` is a different state wearing the kind's scene, and
the difference must survive greyscale, forced-colors, small size,
and a screen reader. Four signals are mandatory together.

### 5.1 Overlay (in-scene)

The seat 20 overlay body, appended after the scene body inside
the same SVG, at every size including `sm`:

- Scene kinds other than `generic`: solid `--bz-danger` disc
  centred (92, 28) r 14 in the 120 viewBox, `--bz-on-danger`
  cross inside, stroke 3.6 round caps. Scene key: none; the
  overlay is not a manifest key and has no `-fill` variant.
- `generic`: same two elements centred on the dashed square's
  top-right corner (88, 32), cross inset accordingly. No other
  positions exist for any kind, size, or direction; the badge
  stays physical top-right in RTL and never mirrors.
- The overlay replaces the reason badge (section 6): error never
  renders both. It is the only filled disc and the only danger
  colour in any empty scene.
- The overlay is never hidden by the `sm` detail-layer rule,
  never animated, and never recoloured by host tokens beyond
  the semantic danger pair.

### 5.2 Frame (container)

The container takes the error row of the section 4.3 table:
`--bz-danger-tint` background, 1px `--bz-danger-text` border,
`--bz-radius-lg`, `--bz-shadow-0`, at the size table's padding.
Confirmed-empty states sit on plain or card surfaces with no
danger anywhere; frame plus overlay together mean the
distinction never rests on colour alone. Heading colour stays
`--bz-text` and cause stays `--bz-text-muted` on the tint; the
frame, not red text, carries the signal.

### 5.3 Copy and recovery under error

- Heading states the failure and names the collection: shape
  "We could not load your {collection}". It never contains
  empty, none, no {collection} yet, or any confirmed-emptiness
  wording, in any locale template.
- Cause states the effect and the exact next action: what is
  unaffected (cart contents, money, order) where the host knows
  it, or that the state is unknown where it does not. Where
  money or order state is unknown, the cause says so and the
  primary is check-status, never blind retry and never
  pay-again or place-order-again.
- Primary is retry (`refresh` icon key permitted) or
  check-status. Add, create, browse-as-primary, and sign-in as
  primary are forbidden under error: creating on top of an
  unknown state can duplicate.
- Secondary is the escape hatch: browse, go home, view guest
  path, or contact support where the host offers it.
- Reference line renders only where the host supplies
  `reference`: shape "Reference {reference}", mono token
  `--bz-font-mono`, bidi-isolated, selectable text. No reference
  supplied, no line; the component invents no code.
- Announcement follows error law, not empty law (section 13):
  the host error summary or alert owns assertive announcement
  and page-level focus; this component never steals focus on
  render and never carries the state in a toast.

### 5.4 Invalid combinations render unknown

A forbidden kind/reason pair (section 3.3), an absent or invalid
reason, or an invalid kind with a valid reason all render the
error presentation: overlay, frame, unknown-state copy, and
retry-or-escape recovery from whatever valid actions the host
supplied. The claimed emptiness is never rendered. Showcase and
CI validation flag the combination as a host defect; production
rendering stays honest rather than blank. The one exception is
kind validity alone: an invalid kind with a valid non-error
reason renders `empty-generic` with that reason's badge, copy,
and recovery, because the reason claim itself is still
host-asserted and confirmed. An invalid reason has no such
rescue: without a reason, emptiness is unconfirmed by
definition.

### 5.5 Offline versus error

Kind `offline` with reason `unavailable` is known-offline:
dashed arcs, solid slash, no overlay, no frame, calm copy
stating the connection is offline and what still works (saved
cart, cached orders where the host asserts them), primary retry
on reconnect or browse-cached where real. Kind `offline` with
reason `error` is a load that failed for an unknown cause:
overlay, frame, unknown-cause copy. Any other kind that failed
because the device is offline is still reason `error` on that
kind, with offline words in the cause only where the host knows
the cause; the component never diagnoses connectivity itself.

## 6. Reason badges

Non-error reasons may add at most one badge delta to the scene.
The badge is a shape cue that supports the heading; it never
carries state alone, never replaces copy, and is hidden at `sm`
where the heading alone distinguishes reasons, as it must anyway.

### 6.1 Scaffold and glyphs

One scaffold for every kind, appended after the scene body:
disc centred (94, 30) r 13 in the 120 viewBox, fill
`--bz-surface`, ring `--bz-border-strong` stroke 2.4. Only the
inner glyph changes; glyphs are core-icon geometry at badge
scale, stroke 2.4 round caps, never dashed, never animated,
never semantically coloured beyond the table.

| Reason | Glyph | Paint token | Reads as |
|---|---|---|---|
| `first-run` | Plus | `--bz-primary-text` | Nothing here yet; add the first |
| `cleared` | Undo arc with arrowhead | `--bz-primary-text` | You emptied this; undo exists |
| `no-match` | Cross | `--bz-text-muted` | Constraints excluded everything |
| `unavailable` | Pause bars | `--bz-text-muted` | Paused or not offered now |
| `gated` | Lock | `--bz-text-muted` | Sign-in or permission unlocks it |
| `error` | No badge; section 5 overlay instead | `--bz-danger` / `--bz-on-danger` | State unknown; retry |

Exact glyph path data is the seat 19 section 5 table, copied
byte-exact for scenes A kinds and applied unchanged to scenes B
kinds; this spec does not redraw it. The seat 19 warning-triangle
error glyph is superseded for error only, per integration
ruling; the other five glyphs stand. The no-match cross is
muted, never danger: zero results is a confirmed fact, not a
failure, and spending danger colour there would dilute the
error signal.

### 6.2 When the badge renders

Deterministic; no host attribute controls it.

| Case | Badge |
|---|---|
| `md` or `lg`, allowed non-error pair | Shown |
| `sm`, any pair | Hidden (detail layer) |
| `address` + `first-run` | Hidden: the scene's solid plus badge already says add-new; two plus discs is noise |
| `offline` + `unavailable` | Hidden: the solid slash already states disconnection |
| `generic`, any non-error reason | Shown at `md`/`lg` on the section 6.1 scaffold; the fallback scene plus a reason badge still reads as a bug signal, which is intended |
| `error`, any kind or size | Never; overlay instead |

Badge elements carry the detail-layer class so the `sm` rule
hides scene detail and badge together. Hiding the badge changes
richness, never state: heading, cause, and actions are identical
at every size.

### 6.3 Badge placement across the two stage families

Scenes A (arch stage) and scenes B (tint-disc stage) both stand
interim per integration ruling; this component renders each kind
with its own family's stage and does not unify them. The badge
scaffold coordinates are identical on both stages: on arch
scenes it sits at the arch's top-right shoulder; on disc scenes
it overlaps the disc's top-right edge and knocks out the tint
behind it with its surface fill. On `generic` it sits clear of
the dashed square's corner, distinct from the error overlay's
corner-centred position, so badge and overlay never share a
silhouette. In RTL the badge stays physical top-right on every
kind; only the `empty-cart` scene body flips beneath it, and
the flipped trolley handle must clear the badge disc by the
scene gap rule (acceptance check A14).

## 7. Scene size rules

| Size | Scene box | Use | Forbidden use |
|---|---|---|---|
| `sm` | 72 x 72px | Drawer, sheet, card-section, beside-copy rows | Full-page first-run hero |
| `md` | 120 x 120px | Default: page section, list surface, results zero-state | Dense inline rows |
| `lg` | 168 x 168px | Full-page first-run and full-page error, one per view | No-match, cleared, gated, unavailable; any drawer or sheet |

- Requested size is a ceiling, not a promise. Effective size is
  the smaller of the requested size and the container allowance:
  container inline-size below 280px renders `sm`; 280px to
  559px renders at most `md`; 560px and above renders the
  requested size. Container queries own this; viewport width
  never does. A host asking for `lg` inside a 320px drawer gets
  `md` geometry with `lg` copy slots unchanged, and no layout
  shift when the drawer widens past a threshold beyond the
  reserved scene box change itself.
- Below 72px the scene is banned. Compact rows and inline
  states use the 24px core icon companion for the kind (icon
  keys: `cart`, `search`, `sliders`, `heart`, `box`, `mail`,
  `star`, `pin`, `pay-card`, `refresh` for offline, `generic`)
  beside the same heading
  words, outside this component. A 48px scene is a squint-test
  failure by construction: dashed strokes stop reading as
  dashed.
- Above 168px the scene never grows. Flat shapes at 240px read
  as clip-art and crowd the copy; `lg` is the ceiling and no
  host pixel size exists.
- One body per kind at all sizes. The detail layer (scene
  detail elements plus reason badge) hides at `sm`; the error
  overlay never hides. No size-specific path data, no stroke
  retuning, no `vector-effect`: stroke and dash scale with the
  box, which is what keeps dash proportions honest.
- `lg` is one per view. Two `lg` empty states on one page is a
  host composition defect the showcase validator flags; the
  component cannot see its siblings and does not try.
- Height discipline: an `md` empty state with two actions
  measures at most 420px block-size at a 360px container with
  Latin copy, 460px with Bangla copy; `sm` beside-copy at most
  200px. Exceeding the budget means copy is too long, and the
  fix is shorter copy, never smaller type or targets.

## 8. Copy slots and CTA hierarchy

### 8.1 The four slots

| Slot | Source | Rule |
|---|---|---|
| Heading | `heading` attribute, else strings catalog, else built-in template for kind+reason | States the fact and names the collection; one line preferred, wraps freely; never apology-only, never a question |
| Cause | `cause` attribute, else strings catalog, else built-in template | Exactly one sentence in built-in templates; cause or value, never both crammed; states scope, constraint, or effect as the reason demands |
| Primary | `primary-label` plus `primary-href` or `primary-action` | Verb-object label; the ladder rung for the reason (section 3.2); filled primary treatment |
| Secondary | `secondary-label` plus `secondary-href` or `secondary-action` | Escape hatch; outline treatment; plain label, no confirmshaming |
| Tertiary (optional) | `tertiary-label` plus `tertiary-href` or `tertiary-action` | Text link, 44px hit area; only for a third genuinely distinct path (support, guest lookup, clear-all-filters when secondary is edit-filters) |
| Detail (optional) | Named `detail` slot, host content | Constraint chips, scope words, saved-search list; never actions styled as buttons, never a recommendation rail |
| Reference (error only) | `reference` attribute | Section 5.3; omitted when absent |

Built-in templates exist for every allowed kind+reason pair in
section 3.3 except `generic`, whose heading and cause are
host-supplied or the unknown-state template. Template keys are
`label-empty-{kind}-{reason}-heading` and
`label-empty-{kind}-{reason}-cause`, whole templates with named
placeholders (`{collection}`, `{query}`, `{count}`,
`{constraint}`, `{scope}`, `{reference}`), never fragment
concatenation. English defaults ship in the component; Bangla
templates arrive through the strings catalog and require review
by a Bangla speaker before shipping. Machine-guessed Bangla is
a defect.

Representative built-in shapes (English defaults; the full
table is generated from these shapes per kind):

| Pair | Heading shape | Cause shape | Primary shape |
|---|---|---|---|
| cart + first-run | Your cart is empty | Items you add will show up here. | Browse products |
| cart + cleared | Cart cleared | {count} items removed. Undo is available for a short time. | Undo |
| search + no-match | No results for {query} | Check the spelling, or try a shorter search. | Clear search |
| filter + no-match | No products match these filters | Removing one filter may show more products. | Clear all filters |
| wishlist + first-run | Nothing saved yet | Save items to compare prices later. Saving does not reserve stock. | Browse products |
| orders + gated | Sign in to see your orders | Orders placed as a guest can be tracked with the order number and phone. | Sign in |
| reviews + first-run | No reviews yet | Reviews from verified deliveries will appear here. | Write a review |
| address + first-run | No saved addresses | Add an address to check out faster next time. | Add address |
| payment + first-run | No saved payment methods | Saved methods are stored by the payment provider, never on this site. | Add payment method |
| offline + unavailable | You are offline | Your cart and saved items are still on this device. | Try again |
| any + error | We could not load your {collection} | Your {collection} may still be there. Nothing was changed. | Try again |

The wishlist cause is two sentences by ratified exception: the
no-reservation fact is part of the honesty contract for that
kind and may not be cut for the one-sentence rule. No other
built-in cause exceeds one sentence.

### 8.2 CTA hierarchy and geometry

| Tier | Treatment | Min-block | Min-inline | Label | Icon |
|---|---|---|---|---|---|
| Primary | Fill `--bz-primary`, label `--bz-on-primary`, radius `--bz-radius-pill` | 48px (`lg` 52px) | 160px | 15px weight 600 | Optional leading icon key, 20px |
| Secondary | Fill `--bz-surface`, 1px `--bz-border-strong`, label `--bz-text`, radius `--bz-radius-pill` | 48px (`lg` 52px) | 140px | 15px weight 600 | Optional leading icon key, 20px |
| Tertiary | Transparent, label `--bz-link`, underline offset 3px | 44px hit area | label width | 15px weight 600 | None |

- At most one primary, one secondary, one tertiary. A fourth
  action is host composition outside the component. Two filled
  primaries, a sale-coloured action, and a danger-filled action
  are all forbidden: retry and undo are constructive, and
  nothing on an empty state is a purchase or a destruction.
- Container below 480px: actions stack full-width up to a
  360px max-inline-size, primary first. Container 480px and
  above: primary and secondary in a centred row (start-aligned
  in beside layout), tertiary on its own line below. DOM order
  is primary, secondary, tertiary in both arrangements and both
  directions; in RTL the row mirrors visually and tab order
  still follows DOM.
- Labels never truncate and never wrap inside a fixed height:
  min-block-size is a floor, Bangla labels grow the button, and
  a label longer than 32 graphemes is a copy defect the
  validator flags. Verb-object only: "Browse", "OK", and
  "Continue" alone are forbidden labels.
- Optional action icons are keys from a closed allowlist only:
  `plus`, `search`, `sliders`, `undo`, `refresh`, `lock`,
  `home`, `cart`, `heart`, `box`, `mail`, `star`. Unknown keys
  render no icon and fail validation; the label always carries
  the meaning. Directional icons follow the flip registry;
  `search`, `cart` scene, `heart`, `star`, and `lock` behaviour
  is per registry, never a local decision. (Cart the icon key
  flips per integration ruling R1; the search icon never flips.)

### 8.3 Link versus button semantics

An action with an `href` renders a real link; an action with an
`action` id renders a real button. Supplying both for one tier
is invalid: the tier does not render and validation flags it,
because a control that both navigates and acts cannot state its
consequence honestly. Supplying a label with neither renders
nothing for that tier. Supplying an href or action with no
label renders nothing: an unlabelled recovery is not a recovery.
URLs pass the library allowlist (relative and absolute `https`;
script schemes, data URIs, and protocol-relative URLs to
unlisted hosts are invalid and the tier does not render). No
`target` attribute exists; empty-state recovery never opens a
new tab.

### 8.4 Pending and disabled actions

- `primary-pending` (boolean presence) marks host confirmation
  in flight, for retry, undo, and check-status: label and width
  preserved, `spinner-arc` icon key replaces any leading icon,
  `aria-disabled="true"` instead of native `disabled` so focus
  is never dropped, duplicate activation suppressed, no event
  re-emitted. The host clears it by patching state, confirmed
  or failed; failure returns to the error presentation with
  updated cause, never to confirmed emptiness.
- A disabled recovery action is visible only with its reason in
  visible text (cause or detail slot): for example write-review
  before delivery. Where no reason can be stated, the tier is
  omitted and the next tier promotes. A disabled primary with
  an enabled secondary is forbidden: promote the secondary.
- The component itself has no `disabled` state. An empty state
  the shopper cannot act on at all is the informational case
  below, not a disabled component.

### 8.5 The informational exception

Exactly one case renders with no action: reason `unavailable`
where the host asserts no recovery exists yet and no escape
surface exists (for example a seller feature not offered in the
shopper's region inside a settings section whose surrounding
navigation is the escape). The cause must then state scope and
what to do instead in words. Every other pair, including
`generic`, requires at least the primary. Showcase fixtures
must name the exception explicitly; a fixture with no action
and no exception note fails validation.

## 9. States

| State | Trigger | Rendering |
|---|---|---|
| Confirmed empty | Allowed kind+reason, non-error | Scene, badge per section 6.2, plain/card surface, copy, actions |
| Unknown / error | Reason `error`, invalid reason, forbidden pair | Overlay, danger frame, failure copy, retry/check-status primary |
| Generic fallback | Invalid or absent kind, valid reason | `empty-generic` scene, reason badge or overlay, host or unknown copy |
| Action pending | `primary-pending` present | Section 8.4; all other slots unchanged, focus preserved |
| Patching kind/reason | Host attribute change | Scene body, badge/overlay, frame, and copy patch in place; scene box reserved; focused action node identity preserved where the tier survives |
| Beside layout | `layout="beside"`, `sm`, container at least 560px | Section 4.4 |
| Entrance | First mount only | Section 12 motion; patching never re-animates |

There is no loading state, no skeleton state, and no populated
state inside this component. The host swaps the empty state in
only after a confirmed result, and swaps it out when entries
arrive; during load the host shows its loading contract, and a
failed load swaps in reason `error`, never a confirmed reason.

Focus on swap is the host's contract with two component
guarantees: the component never moves focus on render or patch,
and if the focused action tier is removed by a patch, focus
lands on the heading (programmatic, `tabindex="-1"`, ring per
focus spec) rather than dropping to the document body. Removal
of the whole component by the host follows the host surface's
focus-return chain (drawer trigger, results heading, list
heading).

## 10. Colour and tokens

Token names only; values come from the canonical colour tables.
No raw hex, no primitive `--bz-p-*` references, and no fallback
literals outside the single alias block the token architecture
mandates. Scene paint binds through the token classes of
`empty-scenes-b.md` section 2 extended to scenes A kinds, so
both stage families resolve through one binding block.

| Element | Token |
|---|---|
| Heading | `--bz-text` |
| Cause, reference | `--bz-text-muted` |
| Card surface / border | `--bz-surface` / `--bz-border` |
| Error frame background / border | `--bz-danger-tint` / `--bz-danger-text` |
| Scene stage (arch or disc) | `--bz-primary-soft` |
| Scene container stroke | `--bz-primary-text` (wishlist: `--bz-saved`) |
| Scene container fill | `--bz-surface` |
| Dashed missing element | `--bz-border-strong` |
| Scene detail stroke | `--bz-text-muted` |
| Reviews centre star | `--bz-accent` fill, `--bz-star-stroke` edge |
| Reason badge disc / ring | `--bz-surface` / `--bz-border-strong` |
| Error overlay disc / cross | `--bz-danger` / `--bz-on-danger` |
| Primary action | `--bz-primary` fill, `--bz-on-primary` label, `--bz-primary-hover` / `--bz-primary-active` states |
| Secondary action | `--bz-surface` fill, `--bz-border-strong` border, `--bz-text` label |
| Tertiary action | `--bz-link` label |
| Focus ring | `--bz-focus-inner` 2px plus `--bz-focus-ring` 3px, 5px footprint |
| Radius | `--bz-radius-lg` frame/card, `--bz-radius-pill` actions |
| Shadow | `--bz-shadow-0` only |
| Spacing | `--bz-space-*` family at the section 4.2 measures |
| Motion | `--bz-duration-2`, `--bz-ease-enter`; zero under reduce |

Marigold (`--bz-accent`) appears in exactly one place in the
whole component: the `empty-reviews` centre star. Sale brick,
success green, and warning amber never appear. Danger appears
only in the error overlay and frame. Jam violet appears only as
the wishlist container stroke. A scene that needs a new hue is
a design decision, not an applier choice.

## 11. Dark, forced-colors, reduced motion

### 11.1 Dark

No scene overrides and no component dark block beyond the alias
pattern: every token in section 10 is semantic with a dark
value, elevation follows the lightness ladder, and the stage
tint, badge disc, and error tint resolve through their dark
values. Standalone precedence is theme attribute, then host
tokens, then OS preference, per the dark-mode contract. The
greyscale silhouette test (section 16) runs in both themes:
kind nameable, dashed element readable, error overlay distinct
from reason badge, with fills removed.

### 11.2 Forced-colors

`forced-color-adjust: none` on the component or scene is
banned. Mapping, closed vocabulary only:

| Element | Forced-colors value |
|---|---|
| Stage tint, card and error backgrounds | `Canvas` |
| Heading, cause, reference, secondary label | `CanvasText` |
| Scene container stroke, detail stroke | `CanvasText` |
| Dashed missing element, generic square | `GrayText` |
| Reviews centre star | `Highlight` fill, `CanvasText` edge |
| Reason badge disc / ring / glyph | `Canvas` / `CanvasText` / `CanvasText` |
| Error overlay disc / cross | `CanvasText` / `Canvas` |
| Error frame border | `CanvasText`, width 2px (the frame must survive losing its tint) |
| Card border | `GrayText` |
| Primary action | `ButtonFace` / `ButtonText`, 1px `ButtonText` border |
| Tertiary link | `LinkText` |
| Focus ring | `Highlight` outer band per focus spec |

Dashed-versus-solid and overlay-versus-badge distinctions are
shape distinctions and survive forced-colors by construction;
acceptance check A11 screenshots the confirmed/error pair in
forced-colors and greyscale.

### 11.3 Reduced motion

Entrance motion (section 12) collapses to zero duration under
`prefers-reduced-motion: reduce` and under `motion="reduce"`,
with end-state parity: final opacity and position identical,
no content gated on animation completion. The scene, badge,
and overlay never animate in any motion mode. Pending spinner
rotation is the one sanctioned continuous motion; under reduce
it renders as a static arc with the pending label words
carrying the state.

## 12. Motion

- Entrance, first mount only: opacity 0 to 1 and translateY
  8px to 0, `--bz-duration-2` (180ms), `--bz-ease-enter`,
  transform and opacity only. No stagger between scene, copy,
  and actions: the state is one fact and arrives as one.
- Patching kind, reason, copy, or actions never re-runs the
  entrance and never crossfades scenes. A crossfade between
  confirmed-empty and error would blur exactly the distinction
  section 5 exists to make; the swap is instant.
- No draw-on stroke animation, no badge pop, no float, no
  pulse, no parallax. Hover states are colour and border only,
  fine-pointer only, with no transform.
- Pressed action scales to 0.98 for at most 120ms, transform
  only, per button pattern; under reduce, no scale.

## 13. Accessibility contract

### 13.1 Structure and names

- Scene SVG: `aria-hidden="true" focusable="false"` always, no
  title, no desc, no role, no label, in every kind, reason,
  and size including error. Badge and overlay are inside the
  hidden scene; their meaning is in the heading and cause.
- Heading is a real heading element at `heading-level` (2, 3,
  or 4; presentational default 2). Hosts inside a drawer, sheet,
  or card section set 3 or 4 to keep the outline honest. The
  component never renders a heading level the host did not
  choose or accept by default, and never renders the heading
  as styled paragraph text.
- Cause is a paragraph. Detail slot content keeps its own
  semantics; constraint chips in the detail slot are host
  controls with their own names and 44px targets, and removing
  a chip is a host action that patches this component to the
  new result state.
- Action names are their visible labels, whole and verb-object.
  Where a label needs scope for screen readers ("Undo" clearing
  which cart), the template carries it in visible text first;
  an accessible-name-only suffix is permitted only as a whole
  template from the strings catalog, never string concatenation,
  and never contradicts the visible label.
- Reference line is plain selectable text, announced in reading
  order after the actions. It is never a link and never carries
  the only copy of the failure fact.

### 13.2 Announcement

`announce` is a closed presentational enum: `off` (default),
`polite`, `assertive`.

- First-run and any first mount: never announce, whatever the
  attribute says. Page-load emptiness is read in document
  order, not shouted over it.
- Emptiness resulting from a shopper action (cleared, no-match
  after applying filters, search submitted): host sets
  `announce="polite"`; the component announces heading plus
  cause once, through its own visually hidden live region,
  after the state has rendered. Patching to a new heading
  re-announces once; identical re-patches are suppressed.
- Reason `error`: announcement follows error law. Section-level
  error may use `assertive` where the host error contract
  demands it; page-level error belongs to the host error
  summary with focus movement, and this component then renders
  with `announce="off"` to keep single-announcement discipline.
  The same fact is never announced twice by two regions.
- The scene is never inside a live region, and the live region
  never contains action labels: recovery is discovered by
  navigation, not recited.

### 13.3 Keyboard and focus

Tab stops are exactly the rendered actions and any interactive
detail-slot content, in DOM order. No positive tabindex, no
roving tabindex, no component key handling: Enter activates
links, Space and Enter activate buttons, natively. Focus ring
is the double ring (2px `--bz-focus-inner`, 3px
`--bz-focus-ring`) on the action's border box, inset variant
only where a clipping ancestor forces it, with clearance so
the ring is never clipped by the card or frame radius. The
`focus()` method delegates to the heading for host error-summary
composition; the component never calls it on itself.

### 13.4 Targets and spacing

Every action hit area is at least 44px in both dimensions
(primary and secondary are 48px block by construction; tertiary
is a 44px hit block around its label). Adjacent targets are
separated by at least 8px of non-interactive space; the 12px
action gap satisfies this in row and stack. Nothing essential
is revealed by hover, focus, or long-press.

## 14. Bangla, numerals, and RTL

- System font stack with Bangla faces appended structurally
  outside the host font variable; weights 400 to 700;
  letter-spacing zero for Bangla; heading and cause line-heights
  per section 4.2 Bangla rows, which are minimums that grow,
  never clip conjuncts. Action labels grow the button inside
  its min-block floor instead of truncating.
- Every string, accessible names included, is a whole template
  with named placeholders from the strings catalog, so Bangla
  word order is the catalog's choice. The query, collection
  name, and reference are bidi-isolated interpolations, escaped
  as text, never markup. Query display truncates grapheme-safely
  at 40 graphemes with an ellipsis character in visible text
  only; the full query remains in the heading's accessible name
  template where the host supplies it.
- Numerals: Bengali digits for prose counts and dates where the
  host numeral setting selects them; Latin for reference codes,
  order numbers, and any amount a cause sentence mentions.
  Counts use lakh grouping in both systems, never western,
  never compacted. The `numerals` attribute overrides per
  component and applies consistently within any one label. The
  accessible numeral system matches the visible text. No price
  renders in this component; a cause mentioning money states it
  in words the host supplies, formatted by the price grammar
  outside this file.
- RTL: logical properties everywhere; stacked layout is
  symmetric and unchanged; beside layout puts the scene at
  inline-start; action row mirrors with DOM order preserved.
  Scene flip registry: `empty-cart` flips; the other ten scenes
  keep, including search handle bottom-right and payment chip
  at its physical card position. Reason badge and error overlay
  stay physical top-right and never mirror. Action icons flip
  or keep per the icon registry by key, never by local choice.
- Locale resolution: `locale` attribute, then ancestor `lang`,
  then document `lang`, then English. Language and numerals are
  decoupled; `numerals` never changes template language.

## 15. API

Grammar per Phase 1: closed attribute types with one copied
parser per type; boolean presence-only; identity echoed first
and unlocalised in events; invalid renders the unknown or
fallback form, never zero, never a default choice. No data
defaults ever; presentational defaults are named in the table.
Every attribute has a camelCase property; pre-upgrade property
capture applies; controlled state throughout: the component
emits intents and the host patches attributes.

### 15.1 Attributes and properties

State identity:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `kind` | `kind` | enum, section 3.1 | none, required | Scene and collection; invalid renders `empty-generic` |
| `reason` | `reason` | enum, section 3.2 | none, required | Copy, badge, frame, recovery; absent or invalid renders unknown (section 5.4) |
| `query` | `query` | string | none | Search or constraint words for templates; bidi-isolated, escaped |
| `count` | `count` | count int, at least 0 | none | Exact count for cleared/no-match templates; absent omits count words |
| `reference` | `reference` | string id | none | Error reference code; renders only under error |
| `primary-pending` | `primaryPending` | boolean presence | absent | Host confirmation in flight for the primary action |

Copy overrides (instance tier, section 15.3):

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `heading` | `heading` | string | none | Heading words, replacing the template |
| `cause` | `cause` | string | none | Cause sentence, replacing the template |

Actions, per tier (`primary`, `secondary`, `tertiary`):

| Attribute pattern | Property pattern | Type | Default | Meaning |
|---|---|---|---|---|
| `{tier}-label` | `{tier}Label` | string | none | Verb-object label; required for the tier to render |
| `{tier}-href` | `{tier}Href` | allowlisted URL | none | Renders the tier as a link |
| `{tier}-action` | `{tier}Action` | string id | none | Renders the tier as a button; id echoed in the event |
| `{tier}-icon` | `{tier}Icon` | icon key, section 8.2 allowlist | none | Leading icon; primary and secondary only |

Presentation and locale:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `size` | `size` | enum `sm` / `md` / `lg` | `md`, presentational | Requested scene size ceiling (section 7) |
| `layout` | `layout` | enum `stacked` / `beside` | `stacked`, presentational | Beside honoured only at `sm` in a wide container |
| `surface` | `surface` | enum `plain` / `card` | `plain`, presentational | Container boundary; error frame overrides |
| `heading-level` | `headingLevel` | enum 2 / 3 / 4 | 2, presentational | Heading element level |
| `announce` | `announce` | enum `off` / `polite` / `assertive` | `off`, presentational | Live announcement behaviour (section 13.2) |
| `locale` | `locale` | string | ancestor/document | Template language |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Numeral system for counts |
| `motion` | `motion` | enum `system` / `reduce` | `system`, presentational | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system`, presentational | Standalone theme precedence |

Validation: negative, fractional, or non-numeric `count` is
invalid and renders as absent, never clamped to zero and never
as a zero claim. Booleans are presence-only; `primary-pending=
"false"` still means pending. Enum values outside the closed
sets follow section 5.4 and fail showcase validation. A
`reference` under a non-error reason does not render. A `query`
on a kind whose templates take no query placeholder does not
render. Read-only derived properties: `effectiveReason` (the
reason actually rendered, `error` where section 5.4 applied)
and `effectiveSize` (after the container ceiling), so hosts and
validators assert the rendered truth without scraping the DOM.

### 15.2 Slots and methods

Named slots only; no default slot.

| Slot | Content | Rule |
|---|---|---|
| `detail` | Constraint chips, scope words, saved-search rows | Host semantics and targets; no button-styled actions, no recommendation rail, no scene or image |

The current default slot is deleted: extra content under the
message was the smuggling path for sign-in walls and rails.
Methods: `focus()` delegates to the heading. No fetch, storage,
retry, dismiss, or announcement methods exist.

### 15.3 Strings catalog

String tiers, highest first: instance label attributes
(`heading`, `cause`, action labels), then the `strings`
property catalog, then built-in English defaults. The catalog
is a property-only object keyed by the template keys of
section 8.1 plus `label-empty-reference`, `label-empty-undo`,
and the action-label keys hosts choose to localise centrally.
Whole templates with named placeholders; singular and plural
through plural rules, with the cleared-count template carrying
both forms. A catalog entry with an unknown placeholder renders
the built-in default for that key and fails validation; it
never renders the raw placeholder.

### 15.4 Events

Events are `bz-entity-verb`, literal names only, `bubbles` and
`composed`, identity first and unlocalised, no-op suppression
everywhere, cancelable only where the host may veto. No detail
contains localised strings, query text, or reference codes.

| Event | Emitter | Cancelable | Detail |
|---|---|---|---|
| `bz-empty-action` | Any rendered action tier | No for link tiers; yes for button tiers where the host may veto (undo, retry) | `{ kind, reason, tier, actionId }` with `actionId` null for link tiers and `reason` the effective reason |

Ordering: intent event first, host state patch second, host
announcement last, after the state it describes has rendered.
Link tiers emit then navigate; the event never blocks
navigation. Button tiers emit on activation; `primary-pending`
suppresses re-emission. The legacy `bz-empty-cta` event is
deleted with no dual emission; migration is a rename plus the
detail shape above.

### 15.5 Migration from the current component

One breaking release, no alias shims inside the component.

| Current | Redesign | Note |
|---|---|---|
| `icon` (emoji glyph) | Deleted; `kind` selects the scene | Zero-emoji law; unknown kind renders `empty-generic` |
| `dashed` | Deleted | Dashed means missing thing, inside the scene only |
| `message` | `cause` | Four-slot naming; one sentence |
| `cta-label` | `primary-label` plus `primary-href` or `primary-action` | A label alone no longer renders a dead button |
| Default heading "Nothing here yet" | Deleted | No data defaults; heading comes from kind+reason template or host |
| Default slot | Named `detail` slot | Section 15.2 |
| `bz-empty-cta` `{}` | `bz-empty-action` with identity detail | Section 15.4 |
| Fixed `h3` | `heading-level` 2/3/4 | Outline honesty |
| Full `innerHTML` re-render per attribute change | Render once, patch in place | Focus, scroll, and live region survive patches |

## 16. Showcase and fixtures

The component detail route shows a states matrix, not a knob
editor: every allowed kind+reason pair at `md`, the three sizes
for cart, search, and generic, the error pair (confirmed versus
error, same kind) in light, dark, greyscale, and forced-colors,
beside layout, Bangla copy with Bengali prose numerals, RTL
with cart flipped and badge unmirrored, pending primary, and
the informational exception named as such. Fixtures use the
honest demo-data charter: fictional collections labelled as
demo where a shopper could mistake them for real data, exact
counts, no invented deadlines or stock. A fixture rendering
`empty-generic` must be labelled as the invalid-kind fixture;
generic appearing anywhere else in the showcase is a defect.

## 17. Performance and byte budgets

- Scene bodies embed once as a frozen map; budgets are the
  scene specs' caps (scenes A total 5,300 bytes normalised,
  scenes B total 1,688 bytes against its 1,800 cap, error
  overlay 107 bytes against 140, reason badge delta 320 bytes
  shared). A body over budget is redrawn simpler by design
  decision, never hand-minified into unreadable path data.
- Component file budget follows the library tiers: this is a
  large component (11 scenes) and takes the 4.5KB gzip tier;
  if the frozen scene map pushes past it, the excess is
  reported against the library budget with the scene bytes
  named, never hidden by dropping kinds.
- Render once, patch in place: kind or reason change swaps the
  scene body, badge or overlay, frame class, and text nodes;
  it never rebuilds the action nodes that survive the patch.
- No images, no fonts, no network, no timers. Entrance motion
  is compositor-only. `content-visibility` is a host choice;
  the component sets no containment that would clip the focus
  ring or the badge.

## 18. Validator rules

CI and showcase validation enforce, at minimum:

1. Zero emoji codepoints in the component file, templates, and
   fixtures; no raw SVG strings, image URLs, or glyph
   attributes in the API surface.
2. `kind` and `reason` values inside the closed sets; pair
   inside the section 3.3 matrix; `generic` only in the
   labelled invalid-kind fixture.
3. Error fixtures render overlay, frame, failure heading, and
   retry/check-status primary together; confirmed fixtures
   render no danger token anywhere.
4. Every non-exception fixture renders at least one action;
   gated fixtures render a guest escape secondary; cleared
   fixtures offer undo or state why undo is unavailable.
5. Action labels verb-object, at most 32 graphemes, no banned
   urgency or confirmshaming copy; heading templates contain
   no emptiness wording under error in any shipped locale.
6. Scene markup: stroke widths only per scene spec, dash
   pattern exactly once per scene body, `--bz-accent` only in
   the reviews star binding, no text, gradient, filter, or
   opacity in scene bodies, manifest hashes match.
7. Token discipline: semantic `--bz-*` names only, no raw hex
   outside the alias block, no primitive references, no
   fallback drift.
8. Geometry: scene boxes 72/120/168 only, action targets at
   least 44px, container ceiling behaviour at 279/280/559/560px,
   height budgets of section 7.
9. Accessibility: scene hidden from assistive technology in
   every fixture, heading level as set, announcement fires
   once per state change and never on mount, focus preserved
   across patches.
10. Locale fixtures: Bangla heading, cause, and actions with
    no truncation or clipping; RTL cart flipped, badge and
    overlay unmirrored, query bidi-isolated.

## 19. Acceptance checks

Measurable; each check names its method. Appliers run these in
CI and the showcase browser matrix; this spec claims none of
them as already verified.

- A1. Matrix render: all allowed kind+reason pairs render at
  `md`; all forbidden pairs render the unknown presentation;
  screenshot set diffed against the fixture manifest.
- A2. Error quadruple: for every kind, reason `error` shows
  overlay, danger frame, failure heading with no emptiness
  wording, and retry or check-status primary; asserted by DOM
  query plus template grep, not by eye.
- A3. Confirmed purity: no non-error fixture contains a danger
  token in computed styles; greyscale confirmed/error pair is
  distinguishable by disc-plus-cross and frame alone.
- A4. Badge determinism: badge present exactly per section 6.2
  table across kinds, reasons, and sizes; hidden at `sm`;
  overlay present at `sm` under error.
- A5. Size ceiling: requested `lg` at container widths 279,
  280, 559, 560px renders effective sizes `sm`, `md`, `md`,
  `lg`; `effectiveSize` agrees with the rendered scene box.
- A6. No dead end: every fixture except the named
  informational exception has at least one operable action;
  gated fixtures have a guest escape; cleared fixtures lead
  with undo where the host offers it.
- A7. CTA hierarchy: at most one filled primary per fixture;
  no sale or danger fill on any action; stack below 480px
  container, row at and above; targets measure at least 44px,
  primary and secondary at least 48px block.
- A8. Pending discipline: `primary-pending` preserves label,
  width, and focus; double activation emits one event; failure
  patch returns to error presentation, never confirmed empty.
- A9. Patch in place: kind and reason changes preserve the
  focused action node identity and scroll position; scene box
  reservation prevents heading shift beyond 1px.
- A10. Announcement: mount announces nothing; action-result
  patch with `announce="polite"` announces heading plus cause
  exactly once; identical re-patch announces nothing; error
  with host summary announces once total.
- A11. Forced-colors and dark: confirmed/error pair, badge,
  dashed element, and frame border all distinguishable in
  forced-colors emulation and dark theme; no
  `forced-color-adjust: none` in the file.
- A12. Reduced motion: entrance duration computes to zero
  under reduce, end state identical; scene, badge, and overlay
  have no animation in any mode.
- A13. Bangla: heading, cause, and all action labels render
  untruncated at 360px container with Bangla line-heights;
  Bengali prose numerals and Latin reference code coexist
  correctly; query interpolation is bidi-isolated.
- A14. RTL: `empty-cart` flips, other scenes keep, badge and
  overlay stay physical top-right with at least the scene gap
  rule clear of the flipped trolley; tab order equals DOM
  order; beside layout mirrors to inline-start.
- A15. Honesty greps: banned urgency and confirmshaming copy
  absent; no default heading, count, query, or reference
  renders when attributes are absent; absent reason renders
  unknown, absent kind renders generic, both flagged.
- A16. Manifest and budgets: scene hashes match the manifest;
  byte budgets of section 17 verified by script; component
  gzip size reported against its tier.

## 20. Conflicts and the side taken

1. **Arch stage versus tint-disc stage.** Scenes A use a
   bazaar-arch backdrop; scenes B use a tint disc. Integration
   ruling: both stand interim, seat 97 unifies or ratifies the
   split. Side taken: render each kind with its own family's
   stage, identical badge and overlay coordinates across both
   (section 6.3); this component does not redraw either stage.
2. **Error badge versus error overlay.** Seat 19 specified a
   warning-triangle reason badge for error; seat 20 specified
   a danger disc overlay plus host frame. Integration ruling:
   overlay plus frame mandatory, warning badge superseded for
   error only. Side taken: overlay plus frame (section 5);
   the other five reason badges stand (section 6).
3. **Invalid pair fallback.** Scenes A fell back to generic
   kind plus first-run copy for invalid kind/reason pairs.
   Phase 1 honesty and API grammar forbid inventing a default
   choice, and first-run is a factual claim. Side taken:
   invalid reason or forbidden pair renders the unknown/error
   presentation; only invalid kind alone falls back visually
   to generic while keeping the host-asserted reason
   (section 5.4).
4. **Scene stroke and dash systems.** Scenes A use 3.2/2.4
   strokes with a 6/5 dash and inline token fallbacks; scenes B
   use a uniform 3.6 stroke, 7/6 dash, and token classes with
   no hex. Side taken: copy both bodies byte-exact as their
   specs demand, bind paint through one token-class block, and
   let seat 97 reconcile stroke weights; no hex survives
   outside the alias block regardless of family.
5. **Extra manifest empty keys.** The manifest draft lists
   `empty-category`, `empty-coupon`, `empty-notifications`,
   and `empty-connection` beyond the closed 11. Phase 1 closed
   the kind set at 11. Side taken: the 11 stand; the four
   draft keys map to existing kinds (section 3.1) and are
   removed or ratified absent by seat 85/97.
6. **Cart flip.** Phase 1 said cart never flips; integration
   ruling R1 superseded it: cart and cart-fill flip. Side
   taken: `empty-cart` flips in RTL, badge and overlay do not
   (sections 6.3, 14).
7. **Announcement ownership.** Scene specs put the live region
   on the host; sibling component specs give the list its own
   polite region. Side taken: the component owns one visually
   hidden region gated by `announce`, default off, silent on
   mount, and yields to the host error summary at page level
   (section 13.2). Single-announcement discipline is the law
   either way.
8. **String tier order.** Sibling specs list strings catalog
   before label attributes. An instance label is a deliberate
   host override for one surface and must win over a central
   catalog. Side taken: instance attributes, then catalog,
   then built-in defaults (section 15.3).
9. **Large size scope.** Scenes B restrict `lg` to hero
   first-run; a full-page error needs the same prominence.
   Side taken: `lg` for full-page first-run and full-page
   error only, one per view (section 7).
10. **One-sentence cause versus wishlist scope.** The
    four-slot formula allows one cause sentence; wishlist
    honesty requires the no-reservation fact. Side taken: the
    wishlist first-run cause is the single ratified
    two-sentence exception (section 8.1).

## 21. Applier checklist

1. Embed the 11 scene bodies and error overlay byte-exact from
   the scene specs; add reason badge glyphs from seat 19
   section 5; ship one token-class binding block; manifest
   hashes green.
2. Implement the closed kind/reason enums, the section 3.3
   matrix, and section 5.4 unknown rendering before any copy
   work; honesty gating is structural, not a template pass.
3. Delete `icon`, `dashed`, `message`, `cta-label`, the
   default slot, and `bz-empty-cta` with no shims; update the
   registry and showcase fixtures to the section 15 API.
4. Render once and patch in place; preserve focused action
   node identity, scroll, and live-region content across
   patches.
5. Run acceptance checks A1 to A16 in CI and the browser
   matrix; report every verdict with counts, including the
   greyscale, forced-colors, Bangla, and RTL pairs.
6. Flag, do not hide: stage-family split, stroke-system split,
   and the four draft manifest keys remain seat 85/97
   reconciliation items until those seats rule.
