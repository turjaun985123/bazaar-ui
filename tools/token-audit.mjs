/**
 * BazaarUI token + embedded-icon audit tool (CI/dev only; zero
 * dependencies, Node >= 20).
 *
 * Owns exactly one generated file: manifest/tokens.json, the canonical
 * token inventory (49 slots spent of the 52 cap) plus a static audit
 * snapshot of every component and showcase surface. Canonical law is
 * docs/redesign/design/system-token-icon-reconciliation.md (seat 85):
 * section 1 slot counting, section 2.4 the 41 colour tokens, section
 * 3.1/3.2 non-colour families, section 3.3 category tint recipes,
 * section 4 alias pattern and validator rules V-T1..V-T8 (V-T9 z
 * literals and V-T10 accent confinement belong to the validator seat),
 * section 5 icon registry. Coordinator rulings R-01..R-05
 * (docs/redesign/apply-rulings.md) bind; R-02 sets the applied alias
 * form (private aliases with light-dark() fallbacks, or the equivalent
 * light block + dark media + explicit theme blocks, or a TOK table
 * generating those blocks). Icon bodies and hashes come from
 * manifest/icons.json (seat 58, tools/icon-registry.mjs); this tool
 * never rewrites it.
 *
 * Usage:
 *   node tools/token-audit.mjs           regenerate manifest/tokens.json
 *   node tools/token-audit.mjs --write   same, explicit; exits 0 and
 *                                        reports the drift counts
 *   node tools/token-audit.mjs --check   CI mode: recompute in memory;
 *                                        exits 1 if the committed
 *                                        inventory is stale OR any
 *                                        drift class is non-empty
 *   node tools/token-audit.mjs --help
 *
 * Drift classes (all named per file in the inventory):
 *   aliasValueDrift   alias fallback / token definition value differs
 *                     from the canonical seat-85 value for its scheme
 *   aliasNaming       private alias without the --_ prefix (s4.1)
 *   rawColour         hex / rgb() / hsl() literal outside an alias
 *                     fallback, a token definition, a TOK table, or
 *                     the documented exemptions (mask alpha, host
 *                     theme-color meta, print black/white in the
 *                     showcase shell)
 *   primitiveRefs     --bz-p-* references (V-T2)
 *   unknownTokens     --bz-* names outside the canonical inventory,
 *                     retired names included with their migration
 *   directSemanticRefs component body var(--bz-*) outside the alias
 *                     block (V-T5; showcase/host surfaces may read
 *                     semantic tokens directly and are not flagged;
 *                     a registry-exact scene body is exempt per
 *                     apply-rulings R-17, its paint is the registry
 *                     body itself, fallbacks still value-checked)
 *   unusedAliases     private --_* alias declared, never referenced
 *                     in the same file (V-T4)
 *   undefinedAliases  var(--_*) referenced, never declared in file
 *   legacyInComponent component aliasing host-only --bz-radius /
 *                     --bz-shadow
 *   iconBodyDrift     embedded icon body whose normalised hash differs
 *                     from the registry hash for its key (core/cat/pay
 *                     exact; scene families by geometry, see below)
 *   unknownIconKeys   embedded key with no registry entry
 *   flipDrift         embedded RTL flip set disagreeing with registry
 *
 * Scene families (empty/prod/promo/trust) are composed in components
 * (stage wrapper + detail, paint bound through private aliases where
 * the registry body carries var(--bz-*, #hex) paint), so byte hashes
 * cannot match by construction. Those entries are compared by
 * geometry fingerprint (element + d/cx/cy/r/x/y/width/height/rx/ry/
 * transform sequence, paint and class ignored): full equality, or
 * detail-subset where the component adds the stage wrapper itself.
 * A geometry mismatch is iconBodyDrift; a paint-only difference is
 * reported as composedMatch, never silently passed as exact.
 *
 * This module is importable; importing it runs nothing. Product code
 * never imports it: components are single-file and embed copied
 * subsets, which is exactly what this audit verifies.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MANIFEST_PATH = 'manifest/tokens.json';
export const ICON_MANIFEST_PATH = 'manifest/icons.json';
export const SHOWCASE_TOKENS_PATH = 'showcase/data/tokens.json';

// ------------------------------------------------------------ canonical law

// Section 2.4 ratified table, transcribed once. [name, role, light, dark]
// Derived light values (section 2.2) are marked in DERIVED_LIGHT.
const COLOUR_ROWS = [
  ['--bz-bg', 'Page background', '#F6F0E2', '#171513'],
  ['--bz-surface', 'Card/panel/sheet fill', '#FFFDF7', '#1E1C1A'],
  ['--bz-surface-muted', 'Quiet bands, neutral chips, disabled fill', '#F0E7D3', '#272421'],
  ['--bz-surface-inset', 'Wells, input rest, skeleton, progress track', '#EAE0C9', '#0F0E0C'],
  ['--bz-surface-raised', 'Raised cards, sticky chrome, popovers', '#FFFEFA', '#2E2C28'],
  ['--bz-surface-overlay', 'Modal/drawer/menu/toast fill', '#FFFFFF', '#373431'],
  ['--bz-text', 'Primary text, prices, money', '#1D2A23', '#F7ECDE'],
  ['--bz-text-muted', 'Secondary text, meta, was-price', '#4C5A50', '#CDBFAC'],
  ['--bz-border', 'Decorative hairlines only', '#D9CFB8', '#4B463F'],
  ['--bz-border-strong', 'Control boundaries, empty-star stroke', '#776F5C', '#958A7A'],
  ['--bz-primary', 'River teal solid fill', '#09555B', '#1DA3C2'],
  ['--bz-primary-hover', 'Primary hover/active fill', '#074A50', '#2CBADA'],
  ['--bz-on-primary', 'Text/icon on primary fills', '#FFFFFF', '#04262B'],
  ['--bz-primary-soft', 'Calm tint: COD, info (light), selected soft', '#DCEEE9', '#1E3438'],
  ['--bz-primary-text', 'Teal text/icons on surfaces, links', '#06444A', '#41CBEB'],
  ['--bz-sale', 'Brick-wine sale fill, one element per card', '#7C1D2E', '#AD4269'],
  ['--bz-on-sale', 'Text/icon on sale fill', '#FFFFFF', '#FFF2F4'],
  ['--bz-sale-soft', 'Sale panel/chip surface', '#F2E7E3', '#3B242A'],
  ['--bz-sale-text', 'Sale percent/save text, sale badge edge', '#7C1D2E', '#FF6FA4'],
  ['--bz-saved', 'Jam violet filled heart', '#5E2B7A', '#FFA6D1'],
  ['--bz-saved-soft', 'Saved chip/panel surface', '#ECE4E8', '#392D30'],
  ['--bz-saved-text', 'Saved chip label text', '#5E2B7A', '#FFC8E2'],
  ['--bz-success', 'Paddy green solid fill', '#3F822C', '#81F135'],
  ['--bz-success-text', 'Success heading/edge/text', '#2F611F', '#8BFD40'],
  ['--bz-on-success', 'Glyph/text on success fill', '#FFFFFF', '#16260A'],
  ['--bz-success-tint', 'Success banner surface', '#E2EFD8', '#29331D'],
  ['--bz-warning', 'Burnt amber solid fill', '#B87D0E', '#ED9913'],
  ['--bz-warning-text', 'Warning heading/edge/text', '#7A4703', '#FFBD54'],
  ['--bz-on-warning', 'Glyph/text on warning fill (dark ink)', '#241A05', '#2E1A02'],
  ['--bz-warning-tint', 'Warning banner surface', '#F6E7C8', '#3B2E19'],
  ['--bz-danger', 'Clear red solid fill', '#B3261E', '#ED412B'],
  ['--bz-danger-text', 'Error heading/edge/text', '#9C1F18', '#FF8E80'],
  ['--bz-on-danger', 'Glyph/large text on danger fill only', '#FFFFFF', '#200400'],
  ['--bz-danger-tint', 'Danger banner, destructive button surface', '#F9E3DE', '#4E251E'],
  ['--bz-info-text', 'Info heading/edge/text (no light hue)', '#06444A', '#D1DCFF'],
  ['--bz-info-tint', 'Info banner surface (no light hue)', '#DCEEE9', '#323133'],
  ['--bz-accent', 'Marigold star/histogram fill, nothing else', '#F0A202', '#FFC31F'],
  ['--bz-star-stroke', 'Filled-star outline', '#8A5A00', '#BC770F'],
  ['--bz-focus-ring', 'Outer focus ring', '#063F4A', '#A2D8FF'],
  ['--bz-focus-inner', 'Inner focus ring', '#FFFFFF', '#0D1114'],
  ['--bz-scrim', 'Modal/drawer backdrop only', 'rgb(23 32 27 / 0.56)', 'rgb(5 4 3 / 0.76)'],
];
const DERIVED_LIGHT = new Set([
  '--bz-sale-soft', '--bz-sale-text', '--bz-saved-soft', '--bz-saved-text',
  '--bz-info-text', '--bz-info-tint',
]);
// The only permitted duplicate light values (section 2.2, E-dup-1..4).
export const DUPLICATE_EXCEPTIONS = Object.freeze([
  { id: 'E-dup-1', tokens: ['--bz-sale-text', '--bz-sale'], scheme: 'light' },
  { id: 'E-dup-2', tokens: ['--bz-saved-text', '--bz-saved'], scheme: 'light' },
  { id: 'E-dup-3', tokens: ['--bz-info-tint', '--bz-primary-soft'], scheme: 'light' },
  { id: 'E-dup-4', tokens: ['--bz-info-text', '--bz-primary-text'], scheme: 'light' },
]);

// Non-colour families (sections 3.1/3.2). One slot per family.
// Member: [name, lightValue, darkValue|null, flags]
// flags: 'host-only' legacy alias, 'dynamic' shell-set value whose
// alias fallback is a component default (not value-checked),
// 'font-stack' prefix-checked, 'legacy-of:<token>'.
const SHADOW_LIGHT = {
  '--bz-shadow-0': 'none',
  '--bz-shadow-1': '0 1px 2px rgb(23 32 28 / 0.06), 0 1px 3px rgb(23 32 28 / 0.08)',
  '--bz-shadow-2': '0 2px 4px rgb(23 32 28 / 0.06), 0 4px 12px rgb(23 32 28 / 0.10)',
  '--bz-shadow-3': '0 4px 8px rgb(23 32 28 / 0.08), 0 12px 32px rgb(23 32 28 / 0.14)',
  '--bz-shadow-4': '0 8px 16px rgb(23 32 28 / 0.10), 0 24px 64px rgb(23 32 28 / 0.20)',
  '--bz-shadow-sticky-top': '0 -2px 8px rgb(23 32 28 / 0.08)',
  '--bz-shadow-sticky-bottom': '0 2px 8px rgb(23 32 28 / 0.08)',
};
const SHADOW_DARK = {
  '--bz-shadow-0': 'none',
  '--bz-shadow-1': '0 1px 2px rgb(0 0 0 / 0.40), inset 0 1px 0 rgb(255 255 255 / 0.04)',
  '--bz-shadow-2': '0 2px 6px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.05)',
  '--bz-shadow-3': '0 8px 24px rgb(0 0 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.06)',
  '--bz-shadow-4': '0 16px 48px rgb(0 0 0 / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.07)',
  '--bz-shadow-sticky-top': '0 -2px 12px rgb(0 0 0 / 0.50)',
  '--bz-shadow-sticky-bottom': '0 2px 12px rgb(0 0 0 / 0.50)',
};
const SPACE_VALUES = ['0', '0.125rem', '0.25rem', '0.375rem', '0.5rem', '0.75rem',
  '1rem', '1.25rem', '1.5rem', '2rem', '2.5rem', '3rem', '4rem', '5rem', '6rem'];

export const TOKEN_FAMILIES = Object.freeze([
  {
    key: 'spacing', label: 'Spacing scale', slots: 1,
    members: SPACE_VALUES.map((value, i) => [`--bz-space-${i}`, value, null, '']),
  },
  {
    key: 'radius', label: 'Radius scale (incl. legacy --bz-radius)', slots: 1,
    members: [
      ['--bz-radius-xs', '4px', null, ''], ['--bz-radius-sm', '8px', null, ''],
      ['--bz-radius-md', '12px', null, ''], ['--bz-radius-lg', '16px', null, ''],
      ['--bz-radius-xl', '20px', null, ''], ['--bz-radius-sheet', '24px', null, ''],
      ['--bz-radius-pill', '999px', null, ''], ['--bz-radius-round', '50%', null, ''],
      ['--bz-radius', '12px', null, 'host-only legacy-of:--bz-radius-md'],
    ],
  },
  {
    key: 'shadow', label: 'Shadow scale (incl. legacy --bz-shadow)', slots: 1,
    members: [
      ...Object.keys(SHADOW_LIGHT).map((name) => [name, SHADOW_LIGHT[name], SHADOW_DARK[name], '']),
      // Reconciliation s3.1: legacy --bz-shadow = -2. The radius seat
      // text says -3; the reconciliation overrides it (its s9 list).
      ['--bz-shadow', SHADOW_LIGHT['--bz-shadow-2'], SHADOW_DARK['--bz-shadow-2'],
        'host-only legacy-of:--bz-shadow-2'],
    ],
  },
  {
    key: 'control-height', label: 'Control-height family', slots: 1,
    members: [
      ['--bz-control-h-min', 'max(44px, 2.75rem)', null, ''],
      ['--bz-control-h', 'max(44px, 3rem)', null, ''],
      ['--bz-control-h-nav', 'max(44px, 3.25rem)', null, ''],
      ['--bz-control-h-primary', 'max(44px, 3.5rem)', null, ''],
      ['--bz-control-h-lg', 'max(44px, 3.5rem)', null, ''],
    ],
  },
  {
    key: 'motion', label: 'Motion family (durations, easings, loop periods)', slots: 1,
    members: [
      ['--bz-duration-0', '0ms', null, ''], ['--bz-duration-1', '120ms', null, ''],
      ['--bz-duration-2', '180ms', null, ''], ['--bz-duration-3', '240ms', null, ''],
      ['--bz-duration-4', '300ms', null, ''],
      ['--bz-ease-enter', 'cubic-bezier(0.2, 0, 0, 1)', null, ''],
      ['--bz-ease-exit', 'cubic-bezier(0.4, 0, 1, 1)', null, ''],
      ['--bz-ease-standard', 'cubic-bezier(0.4, 0, 0.2, 1)', null, ''],
      ['--bz-ease-linear', 'linear', null, ''],
      ['--bz-period-spinner', '900ms', null, ''],
      ['--bz-period-shimmer', '1400ms', null, ''],
    ],
  },
  {
    key: 'typography', label: 'Typography family', slots: 1,
    members: [
      ['--bz-font', 'system-ui, -apple-system, "Segoe UI", Roboto', null, 'font-stack'],
      ['--bz-font-mono', 'ui-monospace, "SF Mono", Consolas, monospace', null, 'font-stack'],
      ['--bz-type-scale', '1', null, ''],
    ],
  },
  {
    key: 'shell-geometry', label: 'Shell geometry family', slots: 1,
    members: [
      ['--bz-gutter', 'space-6/7/8/9/10 by viewport band', null, 'dynamic'],
      ['--bz-shell-max', '75rem', null, ''], ['--bz-shell-wide', '90rem', null, ''],
      ['--bz-shell-reading', '45rem', null, ''], ['--bz-shell-form', '40rem', null, ''],
      ['--bz-header-h', 'current sticky header height (109/65/121px by band and state)', null, 'dynamic'],
      ['--bz-header-h-compact', '61px mobile, 65px otherwise', null, 'dynamic'],
      ['--bz-bottom-bar-h', 'calc(64px + env(safe-area-inset-bottom, 0px)) or 0', null, 'dynamic'],
      ['--bz-sticky-bar-h', 'calc(72px + env(safe-area-inset-bottom, 0px)) when claimed, else --bz-bottom-bar-h', null, 'dynamic'],
      ['--bz-scroll-pad-top', 'calc(var(--bz-header-h-compact) + 16px)', null, 'dynamic'],
      ['--bz-scroll-pad-bottom', 'calc(var(--bz-sticky-bar-h) + 16px)', null, 'dynamic'],
    ],
  },
  {
    key: 'z-index', label: 'Z-index band family', slots: 1,
    members: [
      ['--bz-z-base', '0', null, ''], ['--bz-z-sticky', '100', null, ''],
      ['--bz-z-popover', '200', null, ''], ['--bz-z-toast', '300', null, ''],
      ['--bz-z-scrim', '400', null, ''], ['--bz-z-overlay', '500', null, ''],
      ['--bz-z-skip', '600', null, ''],
    ],
  },
]);

// Category tint recipes (section 3.3): private, zero slots.
export const CATEGORY_RECIPES = Object.freeze([
  { family: 'kids', hue: 8, keys: ['cat-baby', 'cat-toys'], light: '#F3E4E2', darkMixPercent: 22, dark: '#4D2922' },
  { family: 'home', hue: 24, keys: ['cat-home-living', 'cat-furniture', 'cat-tools'], light: '#F2E6DE', darkMixPercent: 17, dark: '#422E20' },
  { family: 'grocery', hue: 130, keys: ['cat-grocery', 'cat-health', 'cat-pet'], light: '#D7EFDB', darkMixPercent: 13, dark: '#223822' },
  { family: 'sports', hue: 175, keys: ['cat-sports'], light: '#D4EDEB', darkMixPercent: 12, dark: '#223632' },
  { family: 'electronics', hue: 215, keys: ['cat-electronics', 'cat-appliance', 'cat-computer', 'cat-phone', 'cat-automotive'], light: '#E2E9F3', darkMixPercent: 21, dark: '#253347' },
  { family: 'books', hue: 250, keys: ['cat-books'], light: '#E8E6F5', darkMixPercent: 36, dark: '#342868' },
  { family: 'beauty', hue: 275, keys: ['cat-beauty', 'cat-jewellery', 'cat-watches'], light: '#EEE6F5', darkMixPercent: 28, dark: '#442556' },
  { family: 'fashion', hue: 330, keys: ['cat-fashion', 'cat-bags', 'cat-shoes'], light: '#F3E2EB', darkMixPercent: 23, dark: '#4F2437' },
]);

// Retired / rejected names with canonical migration (sections 2.3,
// 3.1, 3.2). Presence in code is unknownTokens drift; presence in a
// comment is not.
export const RETIRED_TOKENS = Object.freeze({
  '--bz-cat-1': 'category tint recipe (s3.3), private alias',
  '--bz-cat-2': 'category tint recipe (s3.3), private alias',
  '--bz-cat-3': 'category tint recipe (s3.3), private alias',
  '--bz-cat-4': 'category tint recipe (s3.3), private alias',
  '--bz-cat-5': 'category tint recipe (s3.3), private alias',
  '--bz-cat-6': 'category tint recipe (s3.3), private alias',
  '--bz-star-edge': '--bz-star-stroke',
  '--bz-focus-ring-inner': '--bz-focus-inner',
  '--bz-focus-ring-outer': '--bz-focus-ring',
  '--bz-sponsored-bg': '--bz-surface-muted (sponsored mapping s2.3)',
  '--bz-sponsored-text': '--bz-text-muted (sponsored mapping s2.3)',
  '--bz-new-bg': '--bz-primary-soft',
  '--bz-new-text': '--bz-primary-text',
  '--bz-neutral-soft': '--bz-surface-muted',
  '--bz-neutral-text': '--bz-text',
  '--bz-voucher-soft': '--bz-warning-tint or neutral mapping (s2.3)',
  '--bz-voucher-text': '--bz-warning-text or neutral mapping (s2.3)',
  '--bz-danger-soft': '--bz-danger-tint',
  '--bz-success-soft': '--bz-success-tint',
  '--bz-warning-soft': '--bz-warning-tint',
  '--bz-disabled-fill': '--bz-surface-muted with reason text',
  '--bz-disabled-text': '--bz-text-muted with reason text',
  '--bz-text-disabled': '--bz-text-muted',
  '--bz-placeholder': '--bz-text-muted',
  '--bz-link': '--bz-primary-text with underline',
  '--bz-skeleton': '--bz-surface-inset',
  '--bz-skeleton-sheen': 'surface-inset blocks, shimmer period token',
  '--bz-badge-ring': 'private alias literal',
  '--bz-chip-border': '--bz-border-strong',
  '--bz-primary-soft-text': '--bz-primary-text',
  '--bz-sale-soft-text': '--bz-sale-text',
  '--bz-primary-active': '--bz-primary-hover',
  '--bz-sale-hover': '--bz-sale (no hover token for non-primary fills)',
  '--bz-danger-hover': '--bz-danger (no hover token for non-primary fills)',
  '--bz-marigold': '--bz-accent (stars/histogram only)',
  '--bz-focus': '--bz-focus-ring + --bz-focus-inner',
  '--bz-info': '--bz-info-tint / --bz-info-text pair (no fill, ever)',
  '--bz-on-info': '--bz-info-text on --bz-info-tint',
  '--bz-radius-control': '--bz-radius-md',
  '--bz-radius-control-lg': '--bz-radius-lg',
  '--bz-radius-small': '--bz-radius-sm',
  '--bz-shadow-raised': '--bz-shadow-2',
  '--bz-shadow-overlay': '--bz-shadow-4',
  '--bz-shadow-none': '--bz-shadow-0',
  '--bz-shadow-inset-selected': 'selected inset ring recipe (not a shadow token)',
  '--bz-control-height': '--bz-control-h',
  '--bz-control-height-compact': '--bz-control-h-min',
  '--bz-motion-fast': '--bz-duration-1',
  '--bz-motion-ease': '--bz-ease-standard',
  '--bz-motion-duration-fast': '--bz-duration-1',
  '--bz-delay-0': '--bz-duration-0',
  '--bz-toolbar-h': 'computed: header-h-compact + 16px (not tokenised)',
  '--bz-sticky-top': '--bz-scroll-pad-top / header-h-compact + 16px',
  '--bz-sticky-bottom': '--bz-scroll-pad-bottom / sticky-bar-h + 16px',
  '--bz-compare-sticky-top': 'host-passed offset property on the compare component',
  '--bz-dir-sign': 'banned: logical properties + icon flip registry',
  '--bz-dir': 'banned: logical properties + icon flip registry',
  '--bz-border-width-hairline': 'private alias literal 1px',
  '--bz-border-width-emphasis': 'private alias literal 1.5px',
  '--bz-border-width-strong': 'private alias literal 2px',
  '--bz-chip-h-s': 'component-local geometry, not a token',
  '--bz-chip-h-m': 'component-local geometry, not a token',
  '--bz-chip-h-l': 'component-local geometry, not a token',
  '--bz-badge-h': 'component-local geometry, not a token',
  '--bz-badge-dot': 'component-local geometry, not a token',
  '--bz-target': 'component-local geometry, not a token',
});

export const CANONICAL_TOKENS = Object.freeze([
  ...COLOUR_ROWS.map(([name, role, light, dark]) => ({
    name, kind: 'colour', role, light, dark,
    derivedLight: DERIVED_LIGHT.has(name),
  })),
  ...TOKEN_FAMILIES.flatMap((family) => family.members.map(([name, light, dark, flags]) => ({
    name, kind: 'non-colour', family: family.key, light, dark,
    hostOnly: flags.includes('host-only'),
    dynamic: flags.includes('dynamic'),
    fontStack: flags.includes('font-stack'),
    legacyOf: (flags.match(/legacy-of:(\S+)/) ?? [])[1] ?? null,
  }))),
]);
const TOKEN_BY_NAME = new Map(CANONICAL_TOKENS.map((t) => [t.name, t]));
export const SLOT_BUDGET = Object.freeze({
  cap: 52,
  colourTokens: COLOUR_ROWS.length,
  nonColourFamilies: TOKEN_FAMILIES.length,
  spent: COLOUR_ROWS.length + TOKEN_FAMILIES.reduce((n, f) => n + f.slots, 0),
  unspentReserve: 52 - (COLOUR_ROWS.length + TOKEN_FAMILIES.length),
});

// ------------------------------------------------------- embedding helpers

/** Private alias name for a semantic token (s4.1 rule 1). */
export function aliasNameFor(tokenName) {
  const space = tokenName.match(/^--bz-space-(\d+)$/);
  if (space) return `--_sp-${space[1]}`;
  return `--_${tokenName.replace(/^--bz-/, '')}`;
}

function aliasLine(token) {
  const alias = aliasNameFor(token.name);
  if (token.kind === 'colour' || token.dark) {
    return `  ${alias}: var(${token.name}, light-dark(${token.light}, ${token.dark}));`;
  }
  if (token.dynamic) return `  ${alias}: var(${token.name}, /* shell-set; component default here */);`;
  return `  ${alias}: var(${token.name}, ${token.light});`;
}

/**
 * The applied alias block (s4.1 + R-02) for the named canonical
 * tokens, ready to paste at the top of a component style. Unknown
 * names throw: embedding a retired name is the drift this tool bans.
 */
export function aliasBlockSnippet(tokenNames) {
  const lines = tokenNames.map((name) => {
    const token = TOKEN_BY_NAME.get(name);
    if (!token) {
      const migration = RETIRED_TOKENS[name];
      throw new Error(migration
        ? `${name} is retired; use ${migration}`
        : `${name} is not a canonical token`);
    }
    if (token.hostOnly) throw new Error(`${name} is host-only; alias ${token.legacyOf} instead`);
    return aliasLine(token);
  });
  return [
    ':host {',
    '  /* colour + non-colour aliases: semantic -> private, canonical',
    '     seat-85 literals as fallbacks (R-02 light-dark form) */',
    ...lines,
    '  color-scheme: light dark;',
    '}',
    ':host([theme="dark"]) { color-scheme: dark; }',
    ':host([theme="light"]) { color-scheme: light; }',
    '/* theme="system" leaves color-scheme at light dark (OS decides).',
    '   Forced-colors block comes last and wins over every scheme block. */',
  ].join('\n');
}

/**
 * The applied icon embedding (seat 23 s8 subset copy): an ICONS map
 * with registry bodies byte-for-byte, the RTL flip set for the subset,
 * and the icon() helper with generic fallback. `entries` is the
 * manifest/icons.json entries array; keys without a body throw.
 */
export function iconEmbeddingSnippet(keys, entries) {
  const byKey = new Map(entries.map((e) => [`${e.key}/${e.variant}`, e]));
  const wanted = [...new Set([...keys, 'generic'])];
  const lines = [];
  const flip = [];
  for (const key of wanted) {
    const entry = byKey.get(`${key}/default`);
    if (!entry) throw new Error(`${key} is not a registry key (default variant)`);
    if (!entry.body) throw new Error(`${key} has no registry body yet; it cannot be embedded`);
    lines.push(`  ${JSON.stringify(key)}: '${entry.body}',`);
    if (entry.rtl === 'flip') flip.push(key);
  }
  return [
    '// Icon subset: canonical manifest keys, exact registry bodies.',
    '// Do not edit path data here; change the icon spec and re-copy.',
    'const ICONS = Object.freeze({',
    ...lines,
    '});',
    `const ICON_FLIP = Object.freeze(new Set(${JSON.stringify(flip)}));`,
    'function icon(key, size) {',
    '  const known = Object.hasOwn(ICONS, key);',
    '  const body = known ? ICONS[key] : ICONS.generic;',
    '  const flip = known && ICON_FLIP.has(key) ? " data-flip" : "";',
    '  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${flip}>${body}</svg>`;',
    '}',
  ].join('\n');
}

export const EMBEDDING_HELPER = Object.freeze({
  source: 'tools/token-audit.mjs exports aliasBlockSnippet + iconEmbeddingSnippet',
  aliasBlock: 'aliasBlockSnippet(tokenNames) emits the R-02 alias block with canonical '
    + 'seat-85 fallbacks; retired or host-only names throw with their migration',
  iconSubset: 'iconEmbeddingSnippet(keys, manifestEntries) emits the ICONS map with '
    + 'registry bodies byte-for-byte, the subset flip set, and the icon() helper '
    + 'with generic fallback; body-less keys throw',
  law: 'components embed copied subsets only (single-file, zero dependencies); '
    + 'this audit verifies every embedded copy against the canonical tables '
    + 'and registry hashes, so a hand-edited copy fails --check by name',
});

// ------------------------------------------------------------ value checks

function normalizeValue(value) {
  return String(value).trim().toLowerCase()
    .replace(/#([0-9a-f]{3})\b/g, (_, h) => `#${[...h].map((c) => c + c).join('')}`)
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),/])\s*/g, '$1')
    .replace(/(?<![0-9])\.([0-9])/g, '0.$1')
    .replace(/0\.([0-9]*?)0+(?![0-9])/g, '0.$1')
    .replace(/0\.(?![0-9])/g, '0')
    .replace(/['"]/g, '"');
}
const normEq = (a, b) => normalizeValue(a) === normalizeValue(b);

// Split a CSS value on top-level commas.
function splitTopLevel(value) {
  const parts = [];
  let depth = 0; let quote = null; let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    const c = value[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth += 1;
    else if (c === ')') depth -= 1;
    else if (c === ',' && depth === 0) { parts.push(value.slice(start, i)); start = i + 1; }
  }
  parts.push(value.slice(start));
  return parts.map((p) => p.trim());
}

// Balanced (...) contents starting at the '(' index; returns [inner, endIdx].
function balanced(text, openIdx) {
  let depth = 0; let quote = null;
  for (let i = openIdx; i < text.length; i += 1) {
    const c = text[i];
    if (quote) { if (c === quote && text[i - 1] !== '\\') quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth += 1;
    else if (c === ')') { depth -= 1; if (depth === 0) return [text.slice(openIdx + 1, i), i]; }
  }
  return [text.slice(openIdx + 1), text.length];
}

/**
 * Check one fallback/definition value for a canonical token.
 * scheme: 'base' | 'light' | 'dark' (region the declaration sits in).
 * Returns { status: 'ok'|'drift'|'dynamic'|'mix'|'missing', detail }.
 */
export function checkTokenValue(token, rawValue, scheme, options = {}) {
  if (rawValue === null || rawValue === undefined || String(rawValue).trim() === '') {
    return { status: 'missing', detail: 'no fallback value' };
  }
  const value = String(rawValue).trim();
  if (token.dynamic) return { status: 'dynamic', detail: `shell-set token, fallback "${value}" not value-checked` };
  if (/color-mix\(/.test(value)) {
    return { status: 'mix', detail: 'color-mix recipe re-declaration (s4.1 rule 4)' };
  }
  if (/^(Canvas|CanvasText|ButtonFace|ButtonText|ButtonBorder|Highlight|HighlightText|GrayText|LinkText|Field|FieldText|Mark|MarkText)$/.test(value)) {
    return { status: 'system', detail: `system colour fallback ${value}` };
  }
  const lightDark = value.match(/^light-dark\(/);
  if (lightDark) {
    const [inner] = balanced(value, value.indexOf('('));
    const parts = splitTopLevel(inner);
    if (parts.length < 2) return { status: 'drift', detail: `light-dark() with one argument: ${value}` };
    const expectedDark = token.dark ?? token.light;
    // Shadow layers carry top-level commas, so the light/dark split
    // point is searched, not assumed to be the first comma.
    for (let i = 1; i < parts.length; i += 1) {
      const light = parts.slice(0, i).join(', ');
      const dark = parts.slice(i).join(', ');
      if (valueMatches(token, light, token.light, options)
        && valueMatches(token, dark, expectedDark, options)) {
        return { status: 'ok' };
      }
    }
    return {
      status: 'drift',
      detail: `light-dark(${inner}) != canonical light-dark(${token.light}, ${expectedDark})`,
    };
  }
  const expected = scheme === 'dark' ? (token.dark ?? token.light) : token.light;
  if (valueMatches(token, value, expected, options)) return { status: 'ok' };
  // A base-region declaration carrying the dark value (or vice versa)
  // is still drift: scheme blocks are how the applied form separates.
  return { status: 'drift', detail: `${scheme} value "${value}" != canonical "${expected}"` };
}

function valueMatches(token, value, expected, options = {}) {
  if (token.fontStack) {
    // Host stack head is canonical; appended Bengali/generic families
    // after it are the documented composition (typography s1). Alias
    // blocks must carry the first two families; a direct host read
    // fallback only needs the canonical head family, because the
    // shell definition is the value that actually applies.
    const families = options.lenientFont ? 1 : 2;
    const head = normalizeValue(expected).split(',').slice(0, families).join(',');
    return normalizeValue(value).startsWith(head);
  }
  return normEq(value, expected);
}

// ------------------------------------------------------------- file audit

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

function stripComments(text) {
  // Block comments only; line comments are left (URLs in strings make
  // naive stripping unsafe, and retired-name mentions live in blocks).
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// Scheme regions: dark/light media + explicit theme blocks, balanced.
function schemeRegions(text) {
  const regions = [];
  const patterns = [
    [/@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{/g, 'dark'],
    [/@media\s*\(\s*prefers-color-scheme\s*:\s*light\s*\)\s*\{/g, 'light'],
    [/:host\(\[theme="dark"\]\)\s*\{/g, 'dark'],
    [/:host\(\[theme="light"\]\)\s*\{/g, 'light'],
    [/:root\[data-bz-theme="dark"\]\s*\{/g, 'dark'],
    [/:root\[data-bz-theme="light"\]\s*\{/g, 'light'],
    [/@media\s*\(\s*forced-colors\s*:\s*active\s*\)\s*\{/g, 'forced-colors'],
    [/\[data-(?:surface|theme|bz-theme)="dark"\][^{]*\{/g, 'dark'],
    [/\[data-(?:surface|theme|bz-theme)="light"\][^{]*\{/g, 'light'],
  ];
  for (const [pattern, scheme] of patterns) {
    for (const match of text.matchAll(pattern)) {
      const open = match.index + match[0].length - 1;
      let depth = 0; let end = text.length;
      for (let i = open; i < text.length; i += 1) {
        if (text[i] === '{') depth += 1;
        else if (text[i] === '}') { depth -= 1; if (depth === 0) { end = i; break; } }
      }
      regions.push({ start: open, end, scheme });
    }
  }
  // JS scheme strings (PIN-style pinned token sets):
  //   dark: 'color-scheme:dark;--bz-bg:#171513;...'
  for (const match of text.matchAll(/\b(light|dark):\s*'([^']*)'/g)) {
    if (match[2].includes('--bz-')) {
      regions.push({ start: match.index, end: match.index + match[0].length, scheme: match[1] });
    }
  }
  return regions;
}
function schemeAt(regions, index) {
  let best = 'base'; let bestStart = -1;
  for (const region of regions) {
    if (index > region.start && index < region.end && region.start > bestStart) {
      best = region.scheme; bestStart = region.start;
    }
  }
  return best;
}

// All custom-property declarations with balanced values.
function declarations(text) {
  const out = [];
  const pattern = /(--_[a-z][a-z0-9-]*|--bz-[a-z][a-z0-9-]*|--[a-z][a-z0-9-]*)\s*:/g;
  for (const match of text.matchAll(pattern)) {
    let i = match.index + match[0].length;
    let depth = 0; let quote = null; const start = i;
    for (; i < text.length; i += 1) {
      const c = text[i];
      if (quote) { if (c === quote && text[i - 1] !== '\\') quote = null; continue; }
      if (c === '"' || c === "'") quote = c;
      else if (c === '(') depth += 1;
      else if (c === ')') depth -= 1;
      else if (depth === 0 && (c === ';' || c === '}')) break;
    }
    // A declaration inside a JS string ends at the string boundary;
    // do not let the value swallow following JS.
    const value = text.slice(start, i).split(/['"],?\s*\n/)[0].trim();
    out.push({ name: match[1], value, index: match.index, end: i });
  }
  return out;
}

// TOK tables: const TOK = [["surface","FFFDF7","1E1C1A"], ...]
function tokTables(text) {
  const entries = [];
  const spans = [];
  for (const match of text.matchAll(/const TOK\s*=\s*\[/g)) {
    const open = match.index + match[0].length - 1;
    let depth = 0; let end = text.length;
    for (let i = open; i < text.length; i += 1) {
      if (text[i] === '[') depth += 1;
      else if (text[i] === ']') { depth -= 1; if (depth === 0) { end = i; break; } }
    }
    spans.push([match.index, end]);
    const body = text.slice(open, end);
    for (const row of body.matchAll(/\[\s*"([a-z][a-z0-9-]*)"\s*,\s*"([0-9A-Fa-f]{6})"\s*,\s*"([0-9A-Fa-f]{6})"\s*\]/g)) {
      entries.push({
        token: `--bz-${row[1]}`, light: `#${row[2].toUpperCase()}`,
        dark: `#${row[3].toUpperCase()}`, index: open + row.index,
      });
    }
  }
  return { entries, spans };
}

const RECIPE_VALUES = new Set(CATEGORY_RECIPES.flatMap((r) => [r.light, r.dark]));
// R-30 design-variant palettes: exact literal values allowed only
// for --_v-* aliases in components/product-card.js,
// components/market-header.js and components/category-rail.js
// (R-31). Any other novel hex still drifts.
const DESIGN_VARIANT_VALUES = new Set([
  '#FFF8EC', '#FFFDF4', '#111111', '#F6B51E', '#FFE9B8', '#FF3D71',
  '#FFD23F', '#FFC300', '#0A7A42', '#065C31', '#C8102E', '#E30613',
  '#F2F2F2', '#0D0F1C', '#1A1F42', '#7B2FF7', '#F107A3', '#B16CFF',
  '#F85606', '#FF7A18', '#FFF6EC', '#FFD9B8', '#FDF1EC', '#D9481C',
  '#3D2C29', '#FFAB8F', '#FFE0CF', '#FFE3CF', '#E8F7EE', '#FDE8EC',
  '#BFE0D6', '#E08A00', '#A2D8FF', '#B8F1CC', '#FFC7D6', '#E3D7FF',
  '#FFE3B3', '#C7F0EA', '#FFD9C7', '#FFF3CF', '#FFE0A1', '#F7C65C',
  '#FFE7CF',
]);
const CANONICAL_HEX = new Set(COLOUR_ROWS.flatMap(([, , l, d]) => [l, d])
  .filter((v) => v.startsWith('#')));

function auditFileTokens(file, rawText, drift, stats, registry) {
  const isComponent = file.startsWith('components/');
  const text = stripComments(rawText);
  const regions = schemeRegions(text);
  const decls = declarations(text);
  const tok = tokTables(text);
  const inTok = (index) => tok.spans.some(([a, b]) => index >= a && index <= b);
  const aliasDeclSpans = [];
  const declaredPrivate = new Map(); // name -> count
  const referencedTokens = new Set();

  const note = (cls, index, detail) => drift[cls].push({ file, line: lineOf(text, index), detail });

  // TOK-generated aliases: token name + both scheme values.
  for (const entry of tok.entries) {
    referencedTokens.add(entry.token);
    declaredPrivate.set(aliasNameFor(entry.token), (declaredPrivate.get(aliasNameFor(entry.token)) ?? 0) + 1);
    stats.aliasDeclarations += 1;
    const token = TOKEN_BY_NAME.get(entry.token);
    if (!token) {
      note('unknownTokens', entry.index,
        `TOK table aliases ${entry.token}${RETIRED_TOKENS[entry.token] ? ` (retired; use ${RETIRED_TOKENS[entry.token]})` : ''}`);
      continue;
    }
    for (const scheme of ['light', 'dark']) {
      const result = checkTokenValue(token, entry[scheme], scheme);
      if (result.status === 'drift') note('aliasValueDrift', entry.index, `${entry.token} TOK ${result.detail}`);
      else stats.aliasValuesOk += 1;
    }
  }

  for (const decl of decls) {
    const scheme = schemeAt(regions, decl.index);
    // Short private names (--o, --m) aliasing a semantic token are
    // alias declarations with a naming violation (s4.1 rule 1: the
    // private prefix is --_); other --name geometry vars are local
    // layout state, not aliases, and are ignored here.
    const shortAlias = !decl.name.startsWith('--_') && !decl.name.startsWith('--bz-')
      && /^var\(\s*--bz-/.test(decl.value);
    if (!decl.name.startsWith('--_') && !decl.name.startsWith('--bz-') && !shortAlias) continue;
    if (shortAlias) {
      note('aliasNaming', decl.index,
        `private alias ${decl.name} lacks the --_ prefix (s4.1 rule 1)`);
    }
    if (decl.name.startsWith('--_') || shortAlias) {
      declaredPrivate.set(decl.name, (declaredPrivate.get(decl.name) ?? 0) + 1);
      aliasDeclSpans.push([decl.index, decl.end]);
      const varMatch = decl.value.match(/^var\(\s*(--bz-[a-z0-9-]+)\s*(,[\s\S]*)?\)\s*(?:,[\s\S]*)?$/);
      if (varMatch && decl.value.startsWith('var(')) {
        const [, tokenName] = varMatch;
        referencedTokens.add(tokenName);
        stats.aliasDeclarations += 1;
        const [inner] = balanced(decl.value, decl.value.indexOf('('));
        const parts = splitTopLevel(inner);
        let fallback = parts.length > 1 ? parts.slice(1).join(', ') : null;
        const interpolated = fallback?.match(/^\$\{([A-Z][A-Z0-9_]*)\}$/);
        if (interpolated && constStrings(text).has(interpolated[1])) {
          fallback = constStrings(text).get(interpolated[1]);
        }
        const token = TOKEN_BY_NAME.get(tokenName);
        if (!token) {
          note(tokenName.startsWith('--bz-p-') ? 'primitiveRefs' : 'unknownTokens', decl.index,
            `alias ${decl.name} reads ${tokenName}${RETIRED_TOKENS[tokenName] ? ` (retired; use ${RETIRED_TOKENS[tokenName]})` : ''}`);
          continue;
        }
        if (isComponent && token.hostOnly) {
          note('legacyInComponent', decl.index,
            `alias ${decl.name} reads host-only ${tokenName}; alias ${token.legacyOf} instead`);
        }
        if (scheme === 'forced-colors') { stats.forcedColorsAliases += 1; continue; }
        const result = checkTokenValue(token, fallback, scheme);
        if (result.status === 'drift' || result.status === 'missing') {
          note('aliasValueDrift', decl.index, `${decl.name} <- ${tokenName}: ${result.detail}`);
        } else if (result.status === 'dynamic') stats.dynamicFallbacks += 1;
        else if (result.status === 'mix') stats.mixRecipes += 1;
        else stats.aliasValuesOk += 1;
        continue;
      }
      // Private literal declaration (explicit theme block, recipe,
      // geometry, system colour). Colour literals must be canonical
      // for the token the name maps to, or a category recipe value.
      const mapped = TOKEN_BY_NAME.get(`--bz-${decl.name.slice(3)}`);
      const hexes = [...decl.value.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toUpperCase());
      if (hexes.length && scheme !== 'forced-colors') {
        stats.aliasDeclarations += 1;
        if (mapped && mapped.kind === 'colour') {
          const result = checkTokenValue(mapped, decl.value, scheme);
          if (result.status === 'drift') {
            note('aliasValueDrift', decl.index, `${decl.name} literal: ${result.detail}`);
          } else stats.aliasValuesOk += 1;
        } else if (hexes.every((h) => RECIPE_VALUES.has(h))) {
          stats.recipeAliases += 1;
        } else if (['components/product-card.js', 'components/market-header.js',
              'components/category-rail.js'].includes(file)
            && decl.name.startsWith('--_v-')
            && hexes.every((h) => DESIGN_VARIANT_VALUES.has(h)
              || CANONICAL_HEX.has(h) || RECIPE_VALUES.has(h))) {
          stats.recipeAliases += 1;
        } else if (hexes.every((h) => CANONICAL_HEX.has(h) || RECIPE_VALUES.has(h))) {
          stats.canonicalLiteralAliases += 1;
        } else {
          note('aliasValueDrift', decl.index,
            `${decl.name} literal ${hexes.join(' ')} is neither canonical nor a category recipe value`);
        }
      }
      continue;
    }
    // Semantic token definition (showcase shell / host surface).
    referencedTokens.add(decl.name);
    aliasDeclSpans.push([decl.index, decl.end]);
    const token = TOKEN_BY_NAME.get(decl.name);
    if (!token) {
      note(decl.name.startsWith('--bz-p-') ? 'primitiveRefs' : 'unknownTokens', decl.index,
        `defines ${decl.name}${RETIRED_TOKENS[decl.name] ? ` (retired; use ${RETIRED_TOKENS[decl.name]})` : ''}`);
      continue;
    }
    if (isComponent) {
      note('directSemanticRefs', decl.index,
        `component defines semantic ${decl.name}; components alias, hosts define`);
      continue;
    }
    stats.tokenDefinitions += 1;
    if (scheme === 'forced-colors') continue;
    const result = checkTokenValue(token, decl.value, scheme);
    if (result.status === 'drift' || result.status === 'missing') {
      note('aliasValueDrift', decl.index, `definition ${decl.name}: ${result.detail}`);
    } else if (result.status === 'dynamic') stats.dynamicFallbacks += 1;
    else if (result.status === 'mix') stats.mixRecipes += 1;
    else stats.aliasValuesOk += 1;
  }

  // Every --bz-* mention: unknown/primitive anywhere in code; direct
  // var() reads in components outside alias declarations (V-T5).
  const inAliasDecl = (index) => aliasDeclSpans.some(([a, b]) => index >= a && index <= b)
    || inTok(index);
  // R-17: registry-exact scene bodies carry their paint as
  // var(--bz-*, #hex) inside the body itself; a byte-exact copy of a
  // scene-family registry body is exempt from directSemanticRefs
  // (the fallback value check below still applies). Ordinary body
  // CSS and composed (non-exact) scenes are not exempt.
  const sceneBodySpans = [];
  if (registry) {
    for (const entry of registry.entries) {
      if (!entry.body || !entry.body.includes('var(--bz-')) continue;
      if (!['empty', 'prod', 'promo', 'trust'].includes(entry.family)) continue;
      let at = text.indexOf(entry.body);
      while (at >= 0) {
        sceneBodySpans.push([at, at + entry.body.length]);
        at = text.indexOf(entry.body, at + 1);
      }
    }
  }
  const inSceneBody = (index) => sceneBodySpans.some(([a, b]) => index >= a && index < b);
  for (const match of text.matchAll(/--bz-[a-z][a-z0-9-]*/g)) {
    const name = match[0];
    referencedTokens.add(name);
    if (name.startsWith('--bz-p-')) {
      if (!inAliasDecl(match.index)) note('primitiveRefs', match.index, `primitive reference ${name}`);
      continue;
    }
    if (!TOKEN_BY_NAME.has(name) && !inAliasDecl(match.index)) {
      // Mentions inside alias declarations were already reported with
      // the alias name; report every other code mention once per line.
      note('unknownTokens', match.index,
        `${name}${RETIRED_TOKENS[name] ? ` (retired; use ${RETIRED_TOKENS[name]})` : ' is not a canonical token'}`);
    }
  }
  if (isComponent) {
    for (const match of text.matchAll(/var\(\s*(--bz-[a-z0-9-]+)/g)) {
      if (inAliasDecl(match.index)) continue;
      if (inSceneBody(match.index)) { stats.scenePaintRefs = (stats.scenePaintRefs ?? 0) + 1; continue; }
      // JS-generated alias strings (TOK extra() helpers) build the
      // declaration dynamically; the literal var(--bz- inside a
      // template that also emits --_name: is an alias position.
      const before = text.slice(Math.max(0, match.index - 120), match.index);
      if (/--_[a-z0-9-]+:\$\{/.test(before) || /`var\(--bz-\$\{/.test(text.slice(match.index - 1, match.index + 12))) {
        stats.generatedAliasRefs += 1;
        continue;
      }
      note('directSemanticRefs', match.index,
        `body CSS reads ${match[1]} directly; route it through a private alias`);
    }
  }

  // Direct var(--bz-*, fallback) reads outside alias declarations
  // (scene paint classes, showcase chrome): the fallback is a
  // fallback position, so its value is checked like an alias value
  // and its literals are not raw colour.
  const directFallbackSpans = [];
  for (const match of text.matchAll(/var\(\s*(--bz-[a-z0-9-]+)\s*,/g)) {
    if (inAliasDecl(match.index)) continue;
    const [inner, end] = balanced(text, text.indexOf('(', match.index));
    directFallbackSpans.push([match.index, end]);
    const token = TOKEN_BY_NAME.get(match[1]);
    if (!token) continue;
    const parts = splitTopLevel(inner);
    const fallback = parts.slice(1).join(', ');
    if (/^var\(\s*--/.test(fallback)) { stats.chainedFallbacks += 1; continue; }
    const result = checkTokenValue(token, fallback, schemeAt(regions, match.index),
      { lenientFont: true });
    if (result.status === 'drift') {
      note('aliasValueDrift', match.index, `direct fallback ${match[1]}: ${result.detail}`);
    } else if (result.status === 'ok') stats.aliasValuesOk += 1;
    else if (result.status === 'dynamic') stats.dynamicFallbacks += 1;
    else if (result.status === 'system') stats.chainedFallbacks += 1;
  }

  // Raw colour literals outside alias/token-definition positions.
  const colourLiteral = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\([^)]*\)/g;
  for (const match of text.matchAll(colourLiteral)) {
    if (inAliasDecl(match.index) || inTok(match.index)) continue;
    if (directFallbackSpans.some(([a, b]) => match.index >= a && match.index <= b)) continue;
    const literal = match[0];
    const lineStart = text.lastIndexOf('\n', match.index) + 1;
    const lineText = text.slice(lineStart, text.indexOf('\n', match.index));
    if (/mask-image/.test(lineText) && /^#0{3,6}$/.test(literal)) {
      stats.exemptMaskAlpha += 1; continue;
    }
    if (/name="theme-color"/.test(lineText)) { stats.exemptThemeColorMeta += 1; continue; }
    if (/@media print/.test(text.slice(Math.max(0, match.index - 200), match.index))
      || /body\{background:#FFFFFF;color:#000000\}/.test(lineText)) {
      stats.exemptPrint += 1; continue;
    }
    // Generated alias helpers carry shadow/scrim strings that land in
    // alias declarations at runtime (TOK extra() form).
    if (/--_[a-z0-9-]+:/.test(lineText) || /shadow|scrim/i.test(lineText.slice(0, match.index - lineStart))
      || /["']0 [^"']*px rgb\(/.test(lineText)) {
      stats.generatedAliasRefs += 1; continue;
    }
    note('rawColour', match.index, `raw colour literal ${literal} outside an alias fallback`);
  }

  // Private alias usage (V-T4 + undefined references).
  const usedPrivate = new Map();
  for (const match of text.matchAll(/var\(\s*(--_?[a-z][a-z0-9-]*)/g)) {
    usedPrivate.set(match[1], (usedPrivate.get(match[1]) ?? 0) + 1);
  }
  for (const match of text.matchAll(/setProperty\(\s*["'](--_[a-z0-9-]+)["']/g)) {
    declaredPrivate.set(match[1], (declaredPrivate.get(match[1]) ?? 0) + 1);
  }
  // Dynamic private references var(--_t${n}) use every declared
  // alias with that prefix (category tint slots).
  const dynamicPrefixes = [...text.matchAll(/var\(\s*(--_[a-z][a-z0-9-]*)\$\{/g)].map((m) => m[1]);
  if (isComponent) {
    for (const [name] of declaredPrivate) {
      if (!usedPrivate.has(name) && !dynamicPrefixes.some((p) => name.startsWith(p))) {
        note('unusedAliases', text.indexOf(`${name}:`), `private alias ${name} declared but never referenced`);
      }
    }
    for (const [name] of usedPrivate) {
      if (name.startsWith('--_') && !declaredPrivate.has(name) && !dynamicPrefixes.includes(name)) {
        note('undefinedAliases', text.indexOf(`var(${name}`),
          `private alias ${name} referenced but never declared in this file`);
      }
    }
  }
  return referencedTokens;
}

// ------------------------------------------------------------- icon audit

export function normalizeBody(body) {
  return body.trim().replace(/\s+/g, ' ').replace(/ \/>/g, '/>').replace(/> </g, '><');
}
export function hashBody(viewBox, body) {
  return createHash('sha256').update(`${viewBox}\n${normalizeBody(body)}`, 'utf8').digest('hex');
}

// Geometry fingerprint: element names + geometry attributes only.
function geometryOf(body) {
  const parts = [];
  for (const match of body.matchAll(/<([a-z]+)((?:\s+[a-z-]+="[^"]*")*)\s*\/?>/g)) {
    const attrs = {};
    for (const attr of match[2].matchAll(/([a-z-]+)="([^"]*)"/g)) attrs[attr[1]] = attr[2];
    const geo = ['d', 'cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'rx', 'ry', 'transform']
      .filter((k) => attrs[k] !== undefined).map((k) => `${k}=${attrs[k]}`).join(' ');
    parts.push(`${match[1]} ${geo}`.trim());
  }
  return parts;
}
function isSubsequence(needle, haystack) {
  let i = 0;
  for (const item of haystack) if (item === needle[i]) i += 1;
  return i === needle.length;
}

// Const string table for concatenation resolution (ARCH, WAVE, STAGE).
function constStrings(text) {
  const table = new Map();
  for (const match of text.matchAll(/const ([A-Z][A-Z0-9_]*)\s*=\s*((?:'[^']*'|"[^"]*")(?:\s*\+\s*(?:'[^']*'|"[^"]*"))*)\s*;/g)) {
    const parts = [...match[2].matchAll(/'([^']*)'|"([^"]*)"/g)].map((m) => m[1] ?? m[2]);
    table.set(match[1], parts.join(''));
  }
  return table;
}

/**
 * Extract embedded icon/scene bodies from one source file.
 * Returns [{ key, mapName, body, index }] where key is as written;
 * scene-map short keys are resolved by the caller.
 */
export function extractEmbeddedIcons(text) {
  const clean = stripComments(text);
  const consts = constStrings(clean);
  const out = [];
  // Map name tracking: nearest preceding `const NAME = {` / freeze({.
  const mapStarts = [...clean.matchAll(/const ([A-Za-z][A-Za-z0-9_]*)\s*=\s*(?:Object\.freeze\()?\s*\{/g)]
    .map((m) => ({ name: m[1], index: m.index }));
  const mapAt = (index) => {
    let name = null;
    for (const start of mapStarts) if (start.index < index) name = start.name;
    return name;
  };
  const entryPattern = /(?:^|[\s{,])("([a-z][a-z0-9-]*)"|([a-z][a-z0-9-]*))\s*:\s*(\[\s*"(?:pa-[a-z0-9]+)"\s*,\s*)?/g;
  for (const match of clean.matchAll(entryPattern)) {
    const key = match[2] ?? match[3];
    let i = match.index + match[0].length;
    // Value: string | IDENT | concatenation of those, starting with a
    // body string or a known const string.
    let body = '';
    let ok = true;
    let first = true;
    for (;;) {
      const rest = clean.slice(i);
      const str = rest.match(/^\s*'([^']*)'/) ?? rest.match(/^\s*"([^"]*)"/);
      const ident = rest.match(/^\s*([A-Z][A-Z0-9_]*)\b/);
      if (str && str[1].startsWith('<')) { body += str[1]; i += str[0].length; }
      else if (ident && consts.has(ident[1]) && consts.get(ident[1]).startsWith('<')) {
        body += consts.get(ident[1]); i += ident[0].length;
      } else { ok = !first ? true : false; break; }
      first = false;
      const plus = clean.slice(i).match(/^\s*\+\s*/);
      if (!plus) break;
      i += plus[0].length;
    }
    if (ok && body.startsWith('<')) {
      out.push({ key, mapName: mapAt(match.index), body, index: match.index });
    }
  }
  return out;
}

function auditFileIcons(file, rawText, registry, drift, stats) {
  const text = stripComments(rawText);
  const byKeyVariant = new Map(registry.entries.map((e) => [`${e.key}/${e.variant}`, e]));
  const embedded = extractEmbeddedIcons(rawText);
  for (const item of embedded) {
    const line = lineOf(text, item.index);
    let { key } = item;
    let variant = 'default';
    const map = item.mapName ?? '';
    if (/SCENE/.test(map) && !key.includes('-') || (/SCENE/.test(map) && byKeyVariant.has(`empty-${key}/default`))) {
      key = `empty-${key}`;
    }
    if (map === 'HERO') variant = 'hero';
    else if (map === 'MOTIF') variant = 'motif';
    else if (key.startsWith('trust-')) variant = 'spot';
    const isIconMap = /^(ICONS|IC)$/.test(map);
    const entry = variant === 'motif'
      ? byKeyVariant.get(`${key}/slim`)
      : byKeyVariant.get(`${key}/${variant}`);
    if (!entry) {
      if (isIconMap || /^(cat|pay|empty|prod|promo|trust)-/.test(key)) {
        drift.unknownIconKeys.push({
          file, line, detail: `embedded key "${key}" (map ${map || '?'}) has no registry entry`,
        });
      } else {
        stats.unkeyedFragments += 1;
      }
      continue;
    }
    stats.embeddedIcons += 1;
    // Full-<svg> string values: compare the inner body.
    if (item.body.startsWith('<svg')) {
      const inner = item.body.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      item.body = inner;
    }
    if (!entry.body) {
      drift.iconBodyDrift.push({
        file, line,
        detail: `${key}/${entry.variant} embedded but registry body is missing (bodyStatus missing)`,
      });
      continue;
    }
    const sceneFamily = ['empty', 'prod', 'promo', 'trust'].includes(entry.family);
    if (!sceneFamily) {
      const hash = hashBody(entry.viewBox, item.body);
      if (hash === entry.sha256) stats.iconExactMatches += 1;
      else {
        drift.iconBodyDrift.push({
          file, line,
          detail: `${key} body hash ${hash.slice(0, 12)} != registry ${entry.sha256.slice(0, 12)}`,
        });
      }
      continue;
    }
    // Scene families: geometry comparison (paint/class composed).
    if (hashBody(entry.viewBox, item.body) === entry.sha256) {
      stats.iconExactMatches += 1;
      continue;
    }
    const embeddedGeo = geometryOf(item.body);
    const registryGeo = geometryOf(entry.body);
    if (JSON.stringify(embeddedGeo) === JSON.stringify(registryGeo)) {
      stats.iconComposedMatches += 1;
    } else if (isSubsequence(embeddedGeo, registryGeo)) {
      stats.iconComposedMatches += 1;
      stats.iconDetailSubsets += 1;
    } else {
      drift.iconBodyDrift.push({
        file, line,
        detail: `${key}/${variant === 'motif' ? 'slim+inline motif' : entry.variant} geometry differs from registry `
          + `(${embeddedGeo.length} embedded elements vs ${registryGeo.length} registry)`,
      });
    }
  }
  // Flip sets vs registry rtl flags, for keys embedded in this file.
  const embeddedKeys = new Set(embedded.map((e) => e.key));
  for (const match of text.matchAll(/const [A-Z_]*FLIP[A-Z_]*\s*=\s*(?:Object\.freeze\()?\s*new Set\(\[([^\]]*)\]\)/g)) {
    const declared = [...match[1].matchAll(/["']([a-z][a-z0-9-]*)["']/g)].map((m) => m[1]);
    for (const key of declared) {
      const entry = byKeyVariant.get(`${key}/default`);
      if (!entry) {
        drift.flipDrift.push({
          file, line: lineOf(text, match.index),
          detail: `flip set names "${key}", which is not a registry key`,
        });
      } else if (entry.rtl !== 'flip') {
        drift.flipDrift.push({
          file, line: lineOf(text, match.index),
          detail: `flip set includes ${key} but registry rtl is keep`,
        });
      }
    }
    for (const key of embeddedKeys) {
      const entry = byKeyVariant.get(`${key}/default`);
      if (entry && entry.rtl === 'flip' && !declared.includes(key)) {
        drift.flipDrift.push({
          file, line: lineOf(text, match.index),
          detail: `${key} embedded and registry rtl is flip, but the flip set omits it`,
        });
      }
    }
    stats.flipSetsChecked += 1;
  }
  // Inline flip conditionals (key === "tag" ? " flip") are counted,
  // not parsed: they are per-component presentation, checked by eye.
  stats.inlineFlipConditionals += [...text.matchAll(/===?\s*["'][a-z-]+["']\s*\?\s*["'][^"']*flip/g)].length;
}

// ------------------------------------------------------------------ audit

const DRIFT_CLASSES = [
  'aliasValueDrift', 'aliasNaming', 'rawColour', 'primitiveRefs', 'unknownTokens',
  'directSemanticRefs', 'unusedAliases', 'undefinedAliases',
  'legacyInComponent', 'iconBodyDrift', 'unknownIconKeys', 'flipDrift',
];

export function auditCorpus(files, registry, showcaseTokens) {
  const drift = Object.fromEntries(DRIFT_CLASSES.map((c) => [c, []]));
  const stats = {
    filesAudited: files.length, aliasDeclarations: 0, aliasValuesOk: 0,
    tokenDefinitions: 0, dynamicFallbacks: 0, mixRecipes: 0,
    recipeAliases: 0, canonicalLiteralAliases: 0, forcedColorsAliases: 0,
    generatedAliasRefs: 0, chainedFallbacks: 0,
    exemptMaskAlpha: 0, exemptThemeColorMeta: 0,
    exemptPrint: 0, embeddedIcons: 0, iconExactMatches: 0,
    iconComposedMatches: 0, iconDetailSubsets: 0, unkeyedFragments: 0,
    flipSetsChecked: 0, inlineFlipConditionals: 0,
  };
  const referenced = new Set();
  for (const { path, text } of files) {
    if (EMOJI.test(text)) {
      drift.rawColour.push({ file: path, line: 1, detail: 'file contains an emoji or pictograph' });
    }
    for (const name of auditFileTokens(path, text, drift, stats, registry)) referenced.add(name);
    auditFileIcons(path, text, registry, drift, stats);
  }
  // Showcase token data values vs canonical (generated data must not
  // drift from the table it documents).
  if (showcaseTokens?.tokens) {
    for (const row of showcaseTokens.tokens) {
      const token = TOKEN_BY_NAME.get(row.name);
      if (!token) {
        drift.unknownTokens.push({
          file: SHOWCASE_TOKENS_PATH, line: 1,
          detail: `showcase token data lists ${row.name}, not a canonical token`,
        });
        continue;
      }
      for (const scheme of ['light', 'dark']) {
        if (row[scheme] !== undefined && !normEq(row[scheme], token[scheme])) {
          drift.aliasValueDrift.push({
            file: SHOWCASE_TOKENS_PATH, line: 1,
            detail: `${row.name} ${scheme} "${row[scheme]}" != canonical "${token[scheme]}"`,
          });
        }
      }
    }
    const listed = new Set(showcaseTokens.tokens.map((t) => t.name));
    for (const token of CANONICAL_TOKENS.filter((t) => t.kind === 'colour')) {
      if (!listed.has(token.name)) {
        drift.aliasValueDrift.push({
          file: SHOWCASE_TOKENS_PATH, line: 1,
          detail: `showcase token data omits colour token ${token.name}`,
        });
      }
    }
  }
  const unusedCanonical = CANONICAL_TOKENS
    .filter((t) => !referenced.has(t.name)).map((t) => t.name);
  // Dedupe identical findings (same file/line/detail).
  for (const cls of DRIFT_CLASSES) {
    const seen = new Set();
    drift[cls] = drift[cls].filter((d) => {
      const id = `${d.file}:${d.line}:${d.detail}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  }
  return { drift, stats, referencedTokens: [...referenced].sort(), unusedCanonical };
}

// -------------------------------------------------------------- inventory

export function buildInventory(audit, registry) {
  const driftCounts = Object.fromEntries(
    DRIFT_CLASSES.map((c) => [c, audit.drift[c].length]));
  return {
    schema: 'bazaarui-token-inventory/1',
    generatedBy: 'tools/token-audit.mjs',
    spec: [
      'docs/redesign/design/system-token-icon-reconciliation.md s1-s4 (seat 85: slot counting, 41 colour tokens, non-colour families, category recipes, alias pattern, V-T1..V-T8)',
      'docs/redesign/design/system-token-icon-reconciliation.md s5 + manifest/icons.json (seat 58 registry; embedded bodies audited against its hashes)',
      'docs/redesign/apply-rulings.md R-01..R-05 (R-02 applied alias form)',
    ],
    about: 'Canonical token inventory: 41 colour tokens counted individually plus 8 '
      + 'non-colour scale families at one slot each = 49 slots spent of the 52 cap, '
      + '3 unspent reserve. Category tints are private recipes and spend no slot. '
      + 'The audit snapshot below is regenerated from the live corpus on every run; '
      + 'node tools/token-audit.mjs --check exits 1 on any drift or stale inventory.',
    budget: {
      cap: SLOT_BUDGET.cap,
      colourTokens: SLOT_BUDGET.colourTokens,
      nonColourFamilies: SLOT_BUDGET.nonColourFamilies,
      spent: SLOT_BUDGET.spent,
      unspentReserve: SLOT_BUDGET.unspentReserve,
      countingRule: 'colour tokens count individually; a numbered/stepped scale family '
        + 'is one semantic slot; private --_* aliases and category recipes spend nothing',
      freezeRule: 'colour set is closed at 41; a future colour token retires an '
        + 'existing one in the same change and re-runs both contrast matrices',
    },
    colourTokens: CANONICAL_TOKENS.filter((t) => t.kind === 'colour').map((t) => ({
      name: t.name, role: t.role, light: t.light, dark: t.dark,
      ...(t.derivedLight ? { derivedLight: true } : {}),
    })),
    duplicateExceptions: DUPLICATE_EXCEPTIONS,
    nonColourFamilies: TOKEN_FAMILIES.map((family) => ({
      key: family.key, label: family.label, slots: family.slots,
      members: family.members.map(([name, light, dark, flags]) => ({
        name, value: light,
        ...(dark ? { darkValue: dark } : {}),
        ...(flags ? { flags: flags.split(' ') } : {}),
      })),
    })),
    categoryRecipes: CATEGORY_RECIPES.map((r) => ({ ...r, slots: 0 })),
    retiredTokens: Object.entries(RETIRED_TOKENS)
      .map(([name, migration]) => ({ name, migration })),
    embeddingHelper: EMBEDDING_HELPER,
    iconRegistry: {
      manifest: ICON_MANIFEST_PATH,
      keys: registry.counts.keys,
      entries: registry.counts.entries,
      bodiesPresent: registry.counts.bodiesPresent,
      bodiesMissing: registry.counts.bodiesMissing,
    },
    audit: {
      scope: 'components/*.js, showcase/*.js, showcase/pages/*.js, '
        + 'showcase/showcase.css, index.html, showcase/data/tokens.json values',
      stats: audit.stats,
      referencedCanonicalTokens: audit.referencedTokens
        .filter((n) => TOKEN_BY_NAME.has(n)).length,
      unusedCanonicalTokens: audit.unusedCanonical,
      driftCounts,
      driftTotal: Object.values(driftCounts).reduce((a, b) => a + b, 0),
      drift: audit.drift,
    },
  };
}

export function renderInventory(audit, registry) {
  return `${JSON.stringify(buildInventory(audit, registry), null, 1)}\n`;
}

// -------------------------------------------------------------------- CLI

function readCorpus() {
  const files = [];
  const add = (relative) => files.push({
    path: relative, text: readFileSync(join(root, relative), 'utf8'),
  });
  for (const name of readdirSync(join(root, 'components')).filter((n) => n.endsWith('.js')).sort()) {
    add(`components/${name}`);
  }
  for (const name of readdirSync(join(root, 'showcase')).filter((n) => n.endsWith('.js')).sort()) {
    add(`showcase/${name}`);
  }
  for (const name of readdirSync(join(root, 'showcase/pages')).filter((n) => n.endsWith('.js')).sort()) {
    add(`showcase/pages/${name}`);
  }
  add('showcase/showcase.css');
  add('index.html');
  return files;
}

function summarise(inventory) {
  const a = inventory.audit;
  const drift = Object.entries(a.driftCounts)
    .filter(([, n]) => n > 0).map(([c, n]) => `${c}=${n}`).join(' ');
  return `${inventory.budget.spent}/${inventory.budget.cap} slots `
    + `(${inventory.budget.colourTokens} colour + ${inventory.budget.nonColourFamilies} families), `
    + `${a.stats.filesAudited} files, ${a.stats.aliasDeclarations} alias declarations `
    + `(${a.stats.aliasValuesOk} values ok), ${a.stats.embeddedIcons} embedded icons `
    + `(${a.stats.iconExactMatches} exact, ${a.stats.iconComposedMatches} composed), `
    + `drift total ${a.driftTotal}${drift ? ` (${drift})` : ''}, `
    + `unused canonical ${a.unusedCanonicalTokens.length}`;
}

function main(argv) {
  const mode = argv[0] ?? '--write';
  if (mode === '--help' || mode === '-h') {
    console.log('Usage: node tools/token-audit.mjs [--write | --check]');
    console.log(`Regenerates ${MANIFEST_PATH} and audits tokens + embedded icons; --check exits 1 on drift.`);
    return 0;
  }
  if (!['--write', '--check'].includes(mode) || argv.length > 1) {
    console.error(`token-audit: unknown argument "${argv.join(' ')}" (expected --write or --check)`);
    return 2;
  }
  let registry; let showcaseTokens;
  try {
    registry = JSON.parse(readFileSync(join(root, ICON_MANIFEST_PATH), 'utf8'));
    showcaseTokens = JSON.parse(readFileSync(join(root, SHOWCASE_TOKENS_PATH), 'utf8'));
  } catch (error) {
    console.error(`token-audit: cannot read registry/showcase token data (${error.message})`);
    return 2;
  }
  const audit = auditCorpus(readCorpus(), registry, showcaseTokens);
  const rendered = renderInventory(audit, registry);
  const inventory = JSON.parse(rendered);

  if (mode === '--write') {
    mkdirSync(join(root, dirname(MANIFEST_PATH)), { recursive: true });
    writeFileSync(join(root, MANIFEST_PATH), rendered);
    console.log(`token-audit: wrote ${MANIFEST_PATH} (${summarise(inventory)})`);
    return 0;
  }
  let actual;
  try {
    actual = readFileSync(join(root, MANIFEST_PATH), 'utf8');
  } catch {
    console.error(`token-audit: ${MANIFEST_PATH} is missing; run node tools/token-audit.mjs`);
    return 1;
  }
  let failed = false;
  if (actual !== rendered) {
    console.error(`token-audit: ${MANIFEST_PATH} is stale; run node tools/token-audit.mjs`);
    failed = true;
  }
  if (inventory.audit.driftTotal > 0) {
    for (const [cls, items] of Object.entries(inventory.audit.drift)) {
      for (const item of items) {
        console.error(`token-audit: ${cls} ${item.file}:${item.line} ${item.detail}`);
      }
    }
    console.error(`token-audit: ${inventory.audit.driftTotal} drift finding(s)`);
    failed = true;
  }
  if (failed) return 1;
  console.log(`token-audit: check ok (${summarise(inventory)}, no drift)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
