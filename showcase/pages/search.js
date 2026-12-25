/* BazaarUI showcase documentation search (applier seat 70).
   Binding: docs/redesign/design/showcase-docs-search.md, routes.json,
   apply-rulings R-05. One client-side engine over
   showcase/data/search-index.json serves the overlay combobox and the
   #/search page. Export for the shell: searchDocs(query) plus
   mountSearchOverlay(root, options); the page mount is the default
   export. No recent or trending searches are kept or shown, nothing
   is persisted, no sponsored results exist, and no external resource
   is requested: the only fetch is the same-origin index, loaded once.
   Bangla strings in the index are unreviewed drafts, so chrome copy
   renders in English (marked lang="en") while Bangla and Banglish
   terms remain fully searchable. Zero emoji; custom inline SVG only. */

export const SEARCH_KINDS = ['component', 'pattern', 'foundation', 'icon', 'token'];
const KIND_LABEL = {
  component: ['Components', 'Component'],
  pattern: ['Patterns', 'Pattern'],
  foundation: ['Foundations', 'Foundation'],
  icon: ['Icons', 'Icon'],
  token: ['Tokens', 'Token'],
};
const BROWSE_HREF = {
  component: '#/components', pattern: '#/patterns',
  foundation: '#/foundations', icon: '#/foundations/icons',
  token: '#/foundations/tokens',
};
const QUERY_CAP = 80;
const OVERLAY_PER_GROUP = 4;
const OVERLAY_TOTAL = 12;
const PAGE_STEP = 60;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const ICONS = {
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
};
const icon = (key, size = 20) =>
  `<svg class="bz-srch-ic${key === 'arrow-right' ? ' bz-srch-flip' : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key]}</svg>`;
/* Custom empty-search scene: arch, magnifier, ground line. Decorative. */
const EMPTY_SCENE = `<svg class="bz-srch-scene" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path class="bz-srch-scene-arch" d="M26 104V58c0-20 15-31 34-45 19 14 34 25 34 45v46Z"/><circle class="bz-srch-scene-lens" cx="54" cy="56" r="21"/><path class="bz-srch-scene-line" d="M69 71l17 17M45 56h18M54 47v18"/><path class="bz-srch-scene-ground" d="M14 104h92"/></svg>`;

/* ---------- normalisation (spec section 4) ---------- */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, '')
    .replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (d) => {
      const cp = d.codePointAt(0);
      const base = cp >= 0x09e6 && cp <= 0x09ef ? 0x09e6
        : cp >= 0x0660 && cp <= 0x0669 ? 0x0660
        : cp >= 0x06f0 && cp <= 0x06f9 ? 0x06f0 : 0xff10;
      return String(cp - base);
    })
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[-_/.\u2010-\u2015]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const wordsOf = (norm) => (norm ? norm.split(' ') : []);
const compactOf = (norm) => norm.replaceAll(' ', '');
const stripBz = (norm) => (norm === 'bz' ? '' : norm.startsWith('bz ') ? norm.slice(3) : norm);

/* Basic Banglish folding, matching only: common romanisation variants
   compare equal (ph/f, bh/v, chh/ch, sh/s, zh/j, long vowels). The
   engine invents no vocabulary; manifest synonyms stay the source. */
export function foldBanglishWord(word) {
  if (!/^[a-z]+$/.test(word)) return word;
  return word
    .replaceAll('chh', 'ch').replaceAll('ph', 'f').replaceAll('bh', 'v')
    .replaceAll('sh', 's').replaceAll('zh', 'j')
    .replaceAll('aa', 'a').replaceAll('ee', 'i').replaceAll('oo', 'u');
}
const eqFold = (a, b) => a === b || foldBanglishWord(a) === foldBanglishWord(b);
const prefixFold = (word, text) =>
  text.startsWith(word) || foldBanglishWord(text).startsWith(foldBanglishWord(word));

export function capSearchQuery(value) {
  const text = String(value ?? '');
  let clusters;
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    clusters = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)]
      .map((s) => s.segment);
  } else {
    clusters = Array.from(text);
  }
  return { text: clusters.slice(0, QUERY_CAP).join(''), capped: clusters.length > QUERY_CAP };
}

/* ---------- index preparation ---------- */
const preparedCache = new WeakMap();
function prepareEntry(entry, order) {
  const meta = entry.meta || {};
  const terms = entry.terms || {};
  const nameList = (raw) => String(raw || '').split(/\s+/).filter(Boolean)
    .map((name) => ({ raw: name, norm: normalizeSearchText(name) }));
  const metaText = [entry.kind, meta.group, meta.groupLabel, meta.groupLabelBn,
    meta.status, meta.family, meta.tokenKind,
    ...(meta.components || []), ...(meta.variants || [])].filter(Boolean).join(' ');
  return {
    entry, order,
    idNorm: normalizeSearchText(entry.id),
    identNorm: normalizeSearchText(entry.identifier || entry.id),
    titleNorm: normalizeSearchText(entry.title),
    titleBnNorm: normalizeSearchText(entry.titleBn || entry.id),
    summaryNorm: normalizeSearchText(entry.summary),
    summaryBnNorm: normalizeSearchText(entry.summaryBn || ''),
    keywords: (terms.keywords || []).map((raw) => ({ raw, norm: normalizeSearchText(raw) })),
    attributes: nameList(terms.attributes),
    events: nameList(terms.events),
    metaNorm: normalizeSearchText(metaText),
    statusRank: meta.status === 'proposed' || meta.status === 'pending' ? 1 : 0,
  };
}
function prepareIndex(index) {
  const entries = Array.isArray(index) ? index : index?.entries;
  if (!Array.isArray(entries)) throw new Error('search index has no entries array');
  const key = Array.isArray(index) ? entries : index;
  if (!preparedCache.has(key)) {
    preparedCache.set(key, entries.map((entry, i) => prepareEntry(entry, i)));
  }
  return preparedCache.get(key);
}

/* ---------- matching and ranking (spec section 5, tiers T0-T6) ---------- */
function matchWord(p, word) {
  let best = null;
  const consider = (tier, field, term, visible) => {
    if (!best || tier < best.tier || (tier === best.tier && visible && !best.visible)) {
      best = { tier, field, term, visible };
    }
  };
  const idCompact = compactOf(p.idNorm);
  const identCompact = compactOf(p.identNorm);
  if (word === idCompact || word === identCompact || word === compactOf(stripBz(p.identNorm))) {
    consider(0, 'identifier', p.entry.identifier || p.entry.id, true);
  } else if (idCompact.startsWith(word) || identCompact.startsWith(word)) {
    consider(1, 'identifier', p.entry.identifier || p.entry.id, true);
  }
  if (p.titleNorm === word) consider(1, 'title', p.entry.title, true);
  if (p.titleBnNorm === word) consider(1, 'title-bn', p.entry.titleBn || p.entry.id, false);
  if (prefixFold(word, p.titleNorm) || wordsOf(p.titleNorm).some((w) => eqFold(word, w))) {
    consider(2, 'title', p.entry.title, true);
  }
  if (prefixFold(word, p.titleBnNorm) || wordsOf(p.titleBnNorm).some((w) => eqFold(word, w))) {
    consider(2, 'title-bn', p.entry.titleBn || p.entry.id, false);
  }
  for (const kw of p.keywords) {
    if (wordsOf(kw.norm).some((w) => eqFold(word, w))) consider(3, 'keyword', kw.raw, false);
  }
  for (const attr of p.attributes) {
    if (attr.norm === word) consider(3, 'attribute', attr.raw, false);
  }
  for (const ev of p.events) {
    if (ev.norm === word || stripBz(ev.norm) === word) consider(3, 'event', ev.raw, false);
  }
  if (p.titleNorm.includes(word) || identCompact.includes(word) || idCompact.includes(word)) {
    consider(4, 'title', p.entry.title, true);
  }
  for (const kw of p.keywords) {
    if (wordsOf(kw.norm).some((w) => prefixFold(word, w))) consider(4, 'keyword', kw.raw, false);
  }
  for (const attr of p.attributes) {
    if (prefixFold(word, compactOf(attr.norm))) consider(4, 'attribute', attr.raw, false);
  }
  for (const ev of p.events) {
    if (prefixFold(word, compactOf(stripBz(ev.norm)))) consider(4, 'event', ev.raw, false);
  }
  if (wordsOf(p.summaryNorm).some((w) => eqFold(word, w)) ||
      wordsOf(p.metaNorm).some((w) => eqFold(word, w))) {
    consider(5, 'summary', p.entry.summary, true);
  }
  if (wordsOf(p.summaryBnNorm).some((w) => eqFold(word, w))) {
    consider(5, 'summary-bn', p.entry.summaryBn, false);
  }
  if (p.summaryNorm.includes(word) || p.metaNorm.includes(word) ||
      p.keywords.some((kw) => kw.norm.includes(word))) {
    consider(6, 'summary', p.entry.summary, true);
  }
  return best;
}

function phraseMatch(p, qNorm, qWords) {
  const qStrip = stripBz(qNorm);
  const qCompact = compactOf(qNorm);
  if (qNorm === p.idNorm || qNorm === p.identNorm || qStrip === p.idNorm ||
      qCompact === compactOf(p.idNorm) || qCompact === compactOf(p.identNorm) ||
      qCompact === compactOf(stripBz(p.identNorm))) {
    return { tier: 0, field: 'identifier', term: p.entry.identifier || p.entry.id, visible: true };
  }
  if (qNorm === p.titleNorm) return { tier: 1, field: 'title', term: p.entry.title, visible: true };
  if (qNorm === p.titleBnNorm) {
    return { tier: 1, field: 'title-bn', term: p.entry.titleBn || p.entry.id, visible: false };
  }
  const namePhrase = (list, field) => {
    for (const item of list) {
      const itemWords = wordsOf(item.norm);
      if (item.norm === qNorm || stripBz(item.norm) === qNorm ||
          (qWords.length >= 2 && qWords.every((w) => itemWords.includes(w)))) {
        return { tier: 3, field, term: item.raw, visible: false };
      }
    }
    return null;
  };
  const api = namePhrase(p.events, 'event') || namePhrase(p.attributes, 'attribute');
  if (api) return api;
  for (const kw of p.keywords) {
    if (kw.norm === qNorm) return { tier: 3, field: 'keyword', term: kw.raw, visible: false };
  }
  return null;
}

function noteFor(match) {
  if (!match || match.visible) return '';
  if (match.field === 'attribute') return `Matched attribute: ${match.term}`;
  if (match.field === 'event') return `Matched event: ${match.term}`;
  if (match.field === 'title-bn' || match.field === 'summary-bn') {
    return `Matched in draft Bangla (unreviewed): ${match.term}`;
  }
  return `Matched keyword: ${match.term}`;
}

function matchEntry(p, qNorm, qWords) {
  const phrase = phraseMatch(p, qNorm, qWords);
  const wordMatches = qWords.map((w) => matchWord(p, w));
  const allWords = wordMatches.every(Boolean);
  if (!phrase && !allWords) return null;
  let tier;
  let explanation;
  let phraseBonus = false;
  if (phrase && (!allWords || phrase.tier <= Math.max(...wordMatches.map((m) => m.tier)))) {
    tier = phrase.tier;
    explanation = phrase;
    phraseBonus = true;
  } else {
    tier = Math.max(...wordMatches.map((m) => m.tier));
    explanation = wordMatches.find((m) => !m.visible) || wordMatches[0];
    phraseBonus = p.titleNorm.includes(qNorm) || p.identNorm.includes(qNorm);
  }
  const entry = p.entry;
  const apiMatch = explanation.field === 'attribute' || explanation.field === 'event';
  const href = apiMatch && entry.kind === 'component' &&
    entry.meta?.status === 'shipped'
    ? `${entry.href}?section=api`
    : entry.href;
  return {
    ...entry,
    titleBn: entry.titleBn || entry.id,
    href,
    tier,
    phrase: phraseBonus,
    matched: { field: explanation.field, term: explanation.term },
    note: noteFor(explanation),
    order: p.order,
    statusRank: p.statusRank,
  };
}

/**
 * Pure search over a loaded index. Deterministic: tier, phrase bonus,
 * shipped before proposed (ratified before pending), manifest order.
 * Groups are ordered by their best tier, then journey kind order.
 * Counts are computed from the index and the match set, never typed.
 */
export function searchIndexData(index, query, options = {}) {
  const prepared = prepareIndex(index);
  const capped = capSearchQuery(query);
  const qNorm = normalizeSearchText(capped.text);
  const qWords = wordsOf(qNorm);
  const corpusCounts = Object.fromEntries(SEARCH_KINDS.map((k) => [k, 0]));
  for (const p of prepared) {
    if (p.entry.kind in corpusCounts) corpusCounts[p.entry.kind] += 1;
  }
  const browse = SEARCH_KINDS
    .filter((kind) => corpusCounts[kind] > 0)
    .map((kind) => ({ kind, label: KIND_LABEL[kind][0], count: corpusCounts[kind], href: BROWSE_HREF[kind] }));
  const counts = Object.fromEntries(SEARCH_KINDS.map((k) => [k, 0]));
  if (!qWords.length) {
    return { query: String(query ?? ''), cappedQuery: capped.text, capped: capped.capped,
      total: 0, totalAll: 0, counts, corpusCounts, groups: [], results: [], browse };
  }
  const matched = [];
  for (const p of prepared) {
    const result = matchEntry(p, qNorm, qWords);
    if (result) matched.push(result);
  }
  matched.sort((a, b) => a.tier - b.tier ||
    Number(b.phrase) - Number(a.phrase) ||
    a.statusRank - b.statusRank ||
    a.order - b.order);
  for (const result of matched) counts[result.kind] += 1;
  const kindFilter = SEARCH_KINDS.includes(options.kind) ? options.kind : '';
  const filtered = kindFilter ? matched.filter((r) => r.kind === kindFilter) : matched;
  const byKind = new Map();
  for (const result of filtered) {
    if (!byKind.has(result.kind)) byKind.set(result.kind, []);
    byKind.get(result.kind).push(result);
  }
  const groups = [...byKind.entries()]
    .map(([kind, results]) => ({
      kind, label: KIND_LABEL[kind][0], count: results.length,
      bestTier: results[0].tier, results,
    }))
    .sort((a, b) => a.bestTier - b.bestTier ||
      SEARCH_KINDS.indexOf(a.kind) - SEARCH_KINDS.indexOf(b.kind));
  return { query: String(query ?? ''), cappedQuery: capped.text, capped: capped.capped,
    total: filtered.length, totalAll: matched.length, counts, corpusCounts,
    groups, results: filtered, browse };
}

/* ---------- index loading: once per session, same-origin only ---------- */
let indexPromise = null;
export function loadSearchIndex(options = {}) {
  if (options.index) return Promise.resolve(options.index);
  if (options.force) indexPromise = null;
  if (!indexPromise) {
    indexPromise = fetch(new URL('../data/search-index.json', import.meta.url),
      { credentials: 'same-origin', headers: { accept: 'application/json' } })
      .then((res) => {
        if (!res.ok) throw new Error(`search index failed to load (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data?.entries) || !data.entries.length) {
          throw new Error('search index has no entries');
        }
        return data;
      })
      .catch((err) => { indexPromise = null; throw err; });
  }
  return indexPromise;
}

/** Shell prefetch hook: hover/focus intent, suppressed on data-saver
    or 2G-class connections. Explicit opening always loads. */
export function preloadSearchDocs() {
  const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
  if (conn?.saveData || /2g/.test(conn?.effectiveType || '')) return Promise.resolve(null);
  return loadSearchIndex().catch(() => null);
}

/**
 * The one engine entry point for the shell overlay and the page.
 * searchDocs(query, { kind?, index? }) resolves to
 * { query, cappedQuery, capped, total, totalAll, counts,
 *   corpusCounts, groups: [{ kind, label, count, results }],
 *   results, browse }. Each result carries the index entry fields
 * plus tier, phrase, matched { field, term }, note and the resolved
 * href (API-section destination for attribute/event matches on
 * shipped components; proposed components link to the index card).
 */
export async function searchDocs(query, options = {}) {
  const index = options.index || options.entries || await loadSearchIndex();
  return searchIndexData(index, query, options);
}

/* ---------- zero-results recovery helpers ---------- */
function editDistance(a, b, cap = 2) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, row[j]);
    }
    if (rowMin > cap) return cap + 1;
    prev = row;
  }
  return prev[b.length];
}
function didYouMean(index, query) {
  const qWords = wordsOf(normalizeSearchText(capSearchQuery(query).text));
  if (!qWords.length) return null;
  const candidates = [];
  const seen = new Set();
  for (const p of prepareIndex(index)) {
    const pool = [p.idNorm, p.titleNorm,
      ...p.keywords.map((kw) => kw.norm)];
    for (const text of pool) {
      for (const word of wordsOf(text)) {
        if (word.length >= 3 && !seen.has(word)) { seen.add(word); candidates.push(word); }
      }
    }
  }
  let best = null;
  for (const word of qWords) {
    for (const candidate of candidates) {
      if (candidate === word) continue;
      const sharedPrefix = candidate.startsWith(word) || word.startsWith(candidate);
      const distance = sharedPrefix ? 1 : editDistance(word, candidate);
      if (distance <= 2 && (!best || distance < best.distance)) {
        best = { word, suggestion: candidate, distance };
      }
    }
  }
  if (!best) return null;
  const nextQuery = qWords.map((w) => (w === best.word ? best.suggestion : w)).join(' ');
  return { ...best, query: nextQuery };
}
function dropAWord(index, query, kind) {
  const qWords = wordsOf(normalizeSearchText(capSearchQuery(query).text));
  if (qWords.length < 2) return null;
  let best = null;
  qWords.forEach((word, i) => {
    const reduced = qWords.filter((_, j) => j !== i).join(' ');
    const { total } = searchIndexData(index, reduced, { kind });
    if (total > 0 && (!best || total > best.count)) {
      best = { word, query: reduced, count: total };
    }
  });
  return best;
}

/* ---------- shared rendering: one row design, two hosts ---------- */
const CSS = `
.bz-srch{color-scheme:light dark;container-type:inline-size;container-name:bz-panel;
--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_overlay:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .bz-srch,:root[data-theme="dark"] .bz-srch{color-scheme:dark}
:root[data-bz-theme="light"] .bz-srch,:root[data-theme="light"] .bz-srch{color-scheme:light}
.bz-srch *{box-sizing:border-box}.bz-srch [hidden]{display:none!important}
.bz-srch .bz-srch-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-srch :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-srch-wrap{inline-size:min(100%,880px);margin-inline:auto;padding:var(--bz-space-8) var(--bz-space-6) var(--bz-space-11)}
.bz-srch h1{margin:0;font-size:1.75rem;line-height:1.25}
.bz-srch-lede{margin:var(--bz-space-4) 0 0;color:var(--_text-muted)}
.bz-srch-guidance{margin:var(--bz-space-5) 0 0;color:var(--_text-muted);font-size:0.875rem}
.bz-srch-field{margin-block-start:var(--bz-space-7)}
.bz-srch-field label{display:block;font-weight:650;margin-block-end:var(--bz-space-4)}
.bz-srch-inputrow{position:relative;display:flex;align-items:center}
.bz-srch-inputrow .bz-srch-ic-search{position:absolute;inset-inline-start:var(--bz-space-5);color:var(--_text-muted);pointer-events:none}
.bz-srch-input{inline-size:100%;min-block-size:52px;padding-inline:calc(var(--bz-space-10) + var(--bz-space-2)) calc(var(--bz-space-11) + var(--bz-space-2));border:1px solid var(--_border-strong);
border-radius:var(--bz-radius-md,12px);background:var(--_inset);color:var(--_text);font:inherit;font-size:1.0625rem}
.bz-srch-clear{position:absolute;inset-inline-end:var(--bz-space-2);inline-size:44px;block-size:44px;display:grid;place-items:center;
border:0;border-radius:var(--bz-radius-md,12px);background:transparent;color:var(--_text-muted);cursor:pointer}
.bz-srch-clear:hover{background:var(--_muted);color:var(--_text)}
.bz-srch-cap{margin:var(--bz-space-4) 0 0;font-size:0.75rem;color:var(--_warning-text)}
.bz-srch-chips{display:flex;gap:var(--bz-space-4);margin-block-start:var(--bz-space-6);overflow-x:auto;padding-block-end:var(--bz-space-2);scroll-snap-type:inline proximity}
.bz-srch-chip{flex:none;scroll-snap-align:start;min-block-size:44px;padding-inline:var(--bz-space-6);border:1px solid var(--_border-strong);
border-radius:999px;background:var(--_surface);color:var(--_text);font:inherit;font-weight:600;cursor:pointer}
.bz-srch-chip[aria-pressed="true"]{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary)}
.bz-srch-chip .bz-srch-count{font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.bz-srch-summary{margin:var(--bz-space-6) 0 0;font-size:0.875rem;color:var(--_text-muted)}
.bz-srch-group{margin-block-start:var(--bz-space-4)}
.bz-srch-group h2,.bz-srch-grouphead{margin:0;padding:var(--bz-space-5) var(--bz-space-5) var(--bz-space-2);font-size:0.875rem;font-weight:700;
color:var(--_text-muted);text-transform:uppercase;letter-spacing:.04em}
.bz-srch-list{list-style:none;margin:0;padding:0}
.bz-srch-row{display:flex;align-items:center;gap:var(--bz-space-5);min-block-size:56px;padding:var(--bz-space-4) var(--bz-space-5);
border-radius:var(--bz-radius-md,12px);color:var(--_text);text-decoration:none;cursor:pointer;position:relative}
.bz-srch-row:hover{background:var(--_muted)}
.bz-srch-row.bz-srch-active,.bz-srch a.bz-srch-row:focus-visible{background:var(--_primary-soft);outline:3px solid var(--_focus-ring);outline-offset:-3px}
.bz-srch-row.bz-srch-active::before{content:"";position:absolute;
inset-inline-start:0;inset-block:var(--bz-space-4);inline-size:3px;border-radius:3px;background:var(--_primary)}
.bz-srch a.bz-srch-row:focus-visible::before{content:"";position:absolute;inset-inline-start:0;inset-block:var(--bz-space-4);inline-size:3px;border-radius:3px;background:var(--_primary);box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-srch-row.bz-srch-active .bz-srch-title{font-weight:700}
.bz-srch-rowmain{flex:1;min-inline-size:0}
.bz-srch-titleline{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--bz-space-2) calc(var(--bz-space-4) + var(--bz-space-1))}
.bz-srch-title{font-weight:600;overflow-wrap:anywhere}
.bz-srch-ident{font-family:var(--_mono);font-size:0.75rem;color:var(--_text-muted);unicode-bidi:isolate;overflow-wrap:anywhere}
.bz-srch-meta{display:block;font-size:0.875rem;color:var(--_text-muted);overflow-wrap:anywhere}
.bz-srch-note{color:var(--_primary-text)}
.bz-srch-chips-cluster{display:flex;flex-wrap:wrap;gap:var(--bz-space-3);justify-content:flex-end}
.bz-srch-kindchip{font-size:0.75rem;padding:var(--bz-space-1) calc(var(--bz-space-4) + var(--bz-space-1));border-radius:999px;background:var(--_muted);color:var(--_text-muted);white-space:nowrap}
.bz-srch-statuschip{font-size:0.75rem;font-weight:650;padding:var(--bz-space-1) calc(var(--bz-space-4) + var(--bz-space-1));border-radius:999px;white-space:nowrap;
background:var(--_surface);color:var(--_text-muted);border:1px dashed var(--_border-strong)}
.bz-srch-arrow{flex:none;color:var(--_text-muted);visibility:hidden}
.bz-srch-row:hover .bz-srch-arrow,.bz-srch-row.bz-srch-active .bz-srch-arrow{visibility:visible}
.bz-srch a.bz-srch-row:focus-visible .bz-srch-arrow{visibility:visible;outline:3px solid var(--_focus-ring);outline-offset:2px}
[dir="rtl"] .bz-srch .bz-srch-flip{transform:scaleX(-1)}
.bz-srch mark{background:var(--_warning-tint);color:var(--_text);border-radius:2px;padding:0 var(--bz-space-1) / 2}
.bz-srch-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--bz-space-4);min-block-size:48px;
padding-inline:var(--bz-space-7);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);
background:var(--_surface);color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer;text-decoration:none}
.bz-srch-btn-primary{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary)}
.bz-srch-actions{display:flex;flex-wrap:wrap;gap:var(--bz-space-5);margin-block-start:var(--bz-space-7)}
.bz-srch-zero,.bz-srch-error{margin-block-start:var(--bz-space-8);padding:var(--bz-space-8) var(--bz-space-6);border:1px solid var(--_border);
border-radius:var(--bz-radius-lg,16px);background:var(--_surface);text-align:center}
.bz-srch-error{border-color:var(--_danger-text);text-align:start}
.bz-srch-scene{inline-size:min(160px,60%);block-size:auto}
.bz-srch-scene-arch{fill:var(--_primary-soft)}
.bz-srch-scene-lens{fill:var(--_surface);stroke:var(--_primary);stroke-width:4}
.bz-srch-scene-line{fill:none;stroke:var(--_primary);stroke-width:4;stroke-linecap:round}
.bz-srch-scene-ground{fill:none;stroke:var(--_border-strong);stroke-width:3;stroke-linecap:round}
.bz-srch-zero h2,.bz-srch-error h2{margin:var(--bz-space-5) 0 0;font-size:1.25rem;text-transform:none;letter-spacing:0;color:var(--_text)}
.bz-srch-zero p,.bz-srch-error p{margin:var(--bz-space-4) auto 0;max-inline-size:55ch;color:var(--_text-muted)}
.bz-srch-zero .bz-srch-actions,.bz-srch-error .bz-srch-actions{justify-content:center}
.bz-srch-error .bz-srch-actions{justify-content:flex-start}
.bz-srch-browse{margin-block-start:var(--bz-space-6)}
.bz-srch-privacy{margin-block-start:var(--bz-space-9);font-size:0.75rem;color:var(--_text-muted);max-inline-size:70ch}
.bz-srch-skeleton{min-block-size:56px;border-radius:var(--bz-radius-md,12px);background:var(--_inset);margin-block-start:var(--bz-space-4)}
.bz-srch-overlay{background:var(--_overlay);padding:var(--bz-space-6)}
.bz-srch-overlay .bz-srch-field{margin-block-start:0}
.bz-srch-overlay .bz-srch-summary{margin-block-start:var(--bz-space-4);padding-inline:var(--bz-space-6)}
.bz-srch-results{overflow-y:auto;max-block-size:min(60vh,560px);scroll-padding-block:var(--bz-space-12);margin-block-start:var(--bz-space-2)}
.bz-srch-footer{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-5);border-block-start:1px solid var(--_border);
padding-block-start:var(--bz-space-5);margin-block-start:var(--bz-space-5)}
.bz-srch-hint{font-size:0.75rem;color:var(--_text-muted)}
@container bz-panel (max-width:767.98px){.bz-srch-results{max-block-size:none}
.bz-srch-chips-cluster{justify-content:flex-start}
.bz-srch-row{align-items:flex-start}}
@media(pointer:coarse){.bz-srch-hint{display:none}}
@media(prefers-reduced-motion:reduce){.bz-srch *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
:root[data-bz-motion="reduce"] .bz-srch *{transition:none!important;animation:none!important}
@media(forced-colors:active){
.bz-srch,.bz-srch-overlay,.bz-srch-zero,.bz-srch-error,.bz-srch-chip,.bz-srch-btn{background:Canvas;color:CanvasText}
.bz-srch-input{background:Field;color:FieldText;border-color:ButtonBorder}
.bz-srch-row{color:CanvasText}.bz-srch-row:hover{background:Canvas}
.bz-srch-row:hover .bz-srch-title{text-decoration:underline}
.bz-srch-row.bz-srch-active{background:Highlight;color:HighlightText}
.bz-srch a.bz-srch-row:focus-visible{background:Highlight;color:HighlightText;outline:3px solid Highlight;outline-offset:-3px}
.bz-srch-row.bz-srch-active .bz-srch-meta,.bz-srch-row.bz-srch-active .bz-srch-ident,
.bz-srch-row.bz-srch-active .bz-srch-note{color:HighlightText}
.bz-srch mark{background:Highlight;color:HighlightText}
.bz-srch-kindchip,.bz-srch-statuschip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.bz-srch-chip[aria-pressed="true"],.bz-srch-btn-primary{background:Highlight;color:HighlightText}
.bz-srch-scene-arch,.bz-srch-scene-lens{fill:Canvas;stroke:CanvasText}
.bz-srch-scene-line,.bz-srch-scene-ground{stroke:CanvasText}
.bz-srch :focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;

function highlight(text, qWords) {
  const raw = String(text ?? '');
  const lower = raw.toLowerCase();
  const ranges = [];
  for (const word of qWords) {
    if (word.length < 2) continue;
    let at = lower.indexOf(word);
    while (at >= 0 && ranges.length < 12) {
      ranges.push([at, at + word.length]);
      at = lower.indexOf(word, at + word.length);
    }
  }
  if (!ranges.length) return esc(raw);
  ranges.sort((a, b) => a[0] - b[0]);
  let html = '';
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start < cursor) continue;
    html += `${esc(raw.slice(cursor, start))}<mark>${esc(raw.slice(start, end))}</mark>`;
    cursor = end;
  }
  return html + esc(raw.slice(cursor));
}

function statusChip(result) {
  const status = result.meta?.status;
  if (status === 'proposed') return '<span class="bz-srch-statuschip">Proposed</span>';
  if (status === 'pending') return '<span class="bz-srch-statuschip">Pending</span>';
  return '';
}
function rowInner(result, qWords) {
  const kindWord = KIND_LABEL[result.kind][1];
  const meta = [highlight(result.summary, qWords),
    result.note ? `<span class="bz-srch-note"><bdi>${esc(result.note)}</bdi></span>` : '']
    .filter(Boolean).join(' · ');
  return `<span class="bz-srch-rowmain">
    <span class="bz-srch-titleline"><span class="bz-srch-title">${highlight(result.title, qWords)}</span>
    <code class="bz-srch-ident" dir="ltr"><bdi>${highlight(result.identifier || result.id, qWords)}</bdi></code></span>
    <span class="bz-srch-meta">${meta}</span></span>
    <span class="bz-srch-chips-cluster"><span class="bz-srch-kindchip">${esc(kindWord)}</span>${statusChip(result)}</span>
    <span class="bz-srch-arrow">${icon('arrow-right', 16)}</span>`;
}
function rowLabel(result) {
  const status = result.meta?.status;
  return `${result.title}, ${KIND_LABEL[result.kind][1]}, ${result.identifier || result.id}. ` +
    `${result.summary}${status === 'proposed' ? ' Proposed.' : ''}` +
    `${result.note ? ` ${result.note}.` : ''}`;
}
const optionId = (result) =>
  `bz-srch-opt-${result.kind}-${String(result.id).replace(/[^a-z0-9]+/gi, '-')}`;

/* Render grouped results under a cap. Returns the rendered results in
   display order so keyboard navigation and counts stay truthful. */
function groupsHTML(search, { overlay = false, capTotal, capPerGroup = Infinity, fmt }) {
  const qWords = wordsOf(normalizeSearchText(search.cappedQuery));
  const rendered = [];
  let budget = capTotal;
  let html = '';
  for (const group of search.groups) {
    if (budget <= 0) break;
    const rows = group.results.slice(0, Math.min(capPerGroup, budget));
    if (!rows.length) continue;
    budget -= rows.length;
    const heading = `${group.label} (${fmt(group.count)})`;
    if (overlay) {
      html += `<div role="group" aria-label="${esc(heading)}">` +
        `<div class="bz-srch-grouphead" aria-hidden="true">${esc(heading)}</div>`;
      for (const result of rows) {
        rendered.push(result);
        html += `<div class="bz-srch-row" role="option" id="${optionId(result)}" ` +
          `aria-selected="false" aria-setsize="${search.total}" ` +
          `aria-posinset="${rendered.length}" data-href="${esc(result.href)}" ` +
          `aria-label="${esc(rowLabel(result))}">${rowInner(result, qWords)}</div>`;
      }
      html += '</div>';
    } else {
      const headingId = `bz-srch-group-${group.kind}`;
      html += `<section class="bz-srch-group" aria-labelledby="${headingId}">` +
        `<h2 id="${headingId}">${esc(heading)}</h2><ul class="bz-srch-list">`;
      for (const result of rows) {
        rendered.push(result);
        html += `<li><a class="bz-srch-row" href="${esc(result.href)}" ` +
          `aria-label="${esc(rowLabel(result))}">${rowInner(result, qWords)}</a></li>`;
      }
      html += '</ul></section>';
    }
  }
  return { html, rendered };
}

function browseHTML(browse, { overlay = false, fmt }) {
  const rows = browse || SEARCH_KINDS.map((kind) => ({
    kind, label: KIND_LABEL[kind][0], count: null, href: BROWSE_HREF[kind],
  }));
  if (overlay) {
    const options = rows.map((row) =>
      `<div class="bz-srch-row" role="option" id="bz-srch-browse-${row.kind}" aria-selected="false" ` +
      `data-href="${esc(row.href)}" aria-label="Browse ${esc(row.label.toLowerCase())}` +
      `${row.count === null ? '' : `, ${row.count} entries`}">` +
      `<span class="bz-srch-rowmain"><span class="bz-srch-title">Browse ${esc(row.label.toLowerCase())}` +
      `${row.count === null ? '' : ` (${fmt(row.count)})`}</span></span>` +
      `<span class="bz-srch-arrow">${icon('arrow-right', 16)}</span></div>`).join('');
    return { html: `<div role="group" aria-label="Browse">` +
      `<div class="bz-srch-grouphead" aria-hidden="true">Browse</div>${options}</div>`,
      rendered: rows.map((row) => ({ href: row.href, browse: true, kind: row.kind })) };
  }
  const items = rows.map((row) =>
    `<li><a class="bz-srch-row" href="${esc(row.href)}">` +
    `<span class="bz-srch-rowmain"><span class="bz-srch-title">Browse ${esc(row.label.toLowerCase())}` +
    `${row.count === null ? '' : ` (${fmt(row.count)})`}</span></span>` +
    `<span class="bz-srch-arrow">${icon('arrow-right', 16)}</span></a></li>`).join('');
  return { html: `<section class="bz-srch-browse" aria-label="Browse documentation">` +
    `<ul class="bz-srch-list">${items}</ul></section>`, rendered: [] };
}

function zeroHTML(search, index, { kind = '', fmt }) {
  const query = search.cappedQuery;
  const kindWord = kind ? KIND_LABEL[kind][0].toLowerCase() : '';
  const heading = kind
    ? `No ${kindWord} matches “${query}”.`
    : `No documentation matches “${query}”.`;
  const elsewhere = kind && search.totalAll > 0
    ? `<p>${fmt(search.totalAll)} ${search.totalAll === 1 ? 'result' : 'results'} in other kinds.</p>`
    : '';
  const suggestion = index ? didYouMean(index, query) : null;
  const drop = index ? dropAWord(index, query, kind) : null;
  return `<div class="bz-srch-zero">${EMPTY_SCENE}
    <h2><bdi>${esc(heading)}</bdi></h2>${elsewhere}
    <div class="bz-srch-actions">
      ${suggestion ? `<button type="button" class="bz-srch-btn" data-action="did-you-mean" data-query="${esc(suggestion.query)}">Did you mean ${esc(suggestion.suggestion)}?</button>` : ''}
      ${drop ? `<button type="button" class="bz-srch-btn" data-action="drop-word" data-query="${esc(drop.query)}">Try without ${esc(drop.word)} (${fmt(drop.count)} ${drop.count === 1 ? 'result' : 'results'})</button>` : ''}
      <button type="button" class="bz-srch-btn bz-srch-btn-primary" data-action="clear">Clear search</button>
      ${kind ? '<button type="button" class="bz-srch-btn" data-action="all-kinds">Search all kinds</button>' : ''}
    </div></div>`;
}
function errorHTML() {
  return `<div class="bz-srch-error" role="alert">
    <h2>Search could not load</h2>
    <p>The documentation index failed to load, so no results can be shown. Your search words are kept.</p>
    <div class="bz-srch-actions"><button type="button" class="bz-srch-btn bz-srch-btn-primary" data-action="retry">Retry</button></div>
  </div>`;
}
const skeletonHTML = () =>
  `<div aria-hidden="true"><div class="bz-srch-skeleton"></div>` +
  `<div class="bz-srch-skeleton"></div><div class="bz-srch-skeleton"></div></div>`;

function inputRowHTML(id, value, labelVisible) {
  return `<div class="bz-srch-field">
    <label for="${id}"${labelVisible ? '' : ' class="bz-srch-vh"'}>Search documentation</label>
    <div class="bz-srch-inputrow"><span class="bz-srch-ic-search">${icon('search', 20)}</span>
    <input class="bz-srch-input" id="${id}" type="search" name="q" dir="auto" autocomplete="off"
      spellcheck="false" value="${esc(value)}"
      placeholder="Component, attribute, event, icon key, token, or keyword">
    <button type="button" class="bz-srch-clear" data-action="clear-input" aria-label="Clear search" hidden>${icon('close', 18)}</button>
    </div><p class="bz-srch-cap" id="${id}-cap" hidden>Search uses the first ${QUERY_CAP} characters.</p></div>`;
}
function syncInputChrome(root, input, query) {
  const clear = root.querySelector('[data-action="clear-input"]');
  if (clear) clear.hidden = !query;
  const cap = root.querySelector('.bz-srch-cap');
  const capped = capSearchQuery(query).capped;
  if (cap) cap.hidden = !capped;
  if (capped) input.setAttribute('aria-describedby', cap.id);
  else input.removeAttribute('aria-describedby');
}
const summaryText = (search, shown, fmt) => {
  if (!search.cappedQuery) {
    const total = Object.values(search.corpusCounts).reduce((a, b) => a + b, 0);
    return `${fmt(total)} entries across components, patterns, foundations, icons and tokens.`;
  }
  if (search.total === 0) return 'No results.';
  const noun = search.total === 1 ? 'result' : 'results';
  return shown < search.total
    ? `Showing ${fmt(shown)} of ${fmt(search.total)} ${noun}.`
    : `${fmt(search.total)} ${noun}.`;
};

/* ---------- overlay: APG combobox + listbox (spec sections 6, 9, 16) ---------- */
/* Session-only retention of the last overlay query. Never persisted,
   never rendered as history; the clear button destroys it. */
let sessionQuery = '';
let pageFocusWanted = false;

export function mountSearchOverlay(root, options = {}) {
  const fmt = options.formatNumber || ((n) => String(n));
  const controller = new AbortController();
  const { signal } = controller;
  let query = options.initialQuery ?? sessionQuery;
  let index = options.index || null;
  let loadError = false;
  let loading = !index;
  let activeIndex = -1;
  let rendered = [];
  let search = null;
  let announceTimer = 0;
  let skeletonTimer = 0;
  let showSkeleton = false;

  root.innerHTML = `<style>${CSS}</style>
  <div class="bz-srch bz-srch-overlay" lang="en">
    ${inputRowHTML('bz-srch-overlay-input', query, false)}
    <p class="bz-srch-summary" data-summary></p>
    <p class="bz-srch-vh" role="status" aria-live="polite" data-live></p>
    <div class="bz-srch-results" data-results>
      <div role="listbox" id="bz-srch-overlay-listbox" aria-label="Search results"></div>
      <div data-state></div>
    </div>
    <div class="bz-srch-footer">
      <button type="button" class="bz-srch-btn" data-action="see-all" hidden></button>
      <span class="bz-srch-hint">Arrow keys to move, Enter to open, Escape to close</span>
    </div>
  </div>`;
  const input = root.querySelector('.bz-srch-input');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-controls', 'bz-srch-overlay-listbox');
  input.setAttribute('aria-autocomplete', 'list');
  const listbox = root.querySelector('[role="listbox"]');
  const stateBox = root.querySelector('[data-state]');
  const summary = root.querySelector('[data-summary]');
  const live = root.querySelector('[data-live]');
  const seeAll = root.querySelector('[data-action="see-all"]');

  const announce = (text) => {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { live.textContent = text; }, 600);
  };
  const setActive = (next) => {
    activeIndex = next;
    const optionsEls = listbox.querySelectorAll('[role="option"]');
    optionsEls.forEach((el, i) => {
      el.classList.toggle('bz-srch-active', i === activeIndex);
      el.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
    });
    if (activeIndex >= 0 && optionsEls[activeIndex]) {
      input.setAttribute('aria-activedescendant', optionsEls[activeIndex].id);
      optionsEls[activeIndex].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };
  const navigate = (href) => {
    sessionQuery = query;
    if (options.onNavigate) options.onNavigate(href);
    else location.hash = href;
    options.onClose?.();
  };
  const submitToPage = () => {
    const capped = capSearchQuery(query).text.trim();
    if (!capped) return;
    sessionQuery = query;
    pageFocusWanted = true;
    const href = `#/search?q=${encodeURIComponent(capped)}`;
    if (options.onNavigate) options.onNavigate(href);
    else location.hash = href;
    options.onClose?.();
  };

  function render() {
    syncInputChrome(root, input, query);
    listbox.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (loadError) {
      rendered = [];
      listbox.innerHTML = '';
      stateBox.innerHTML = errorHTML() + browseHTML(null, { fmt }).html;
      summary.textContent = 'Search could not load.';
      seeAll.hidden = true;
      setActive(-1);
      return;
    }
    if (loading || !index) {
      rendered = [];
      listbox.innerHTML = '';
      stateBox.innerHTML = showSkeleton ? skeletonHTML() : '';
      summary.textContent = showSkeleton ? 'Loading search index.' : '';
      seeAll.hidden = true;
      return;
    }
    search = searchIndexData(index, query);
    if (!search.cappedQuery.trim()) {
      const browse = browseHTML(search.browse, { overlay: true, fmt });
      listbox.innerHTML = browse.html;
      rendered = browse.rendered;
      stateBox.innerHTML = '<p class="bz-srch-guidance">Search by name, tag, attribute, ' +
        'event, icon key, token, or keyword — in English, Bangla, or Banglish.</p>';
      summary.textContent = summaryText(search, 0, fmt);
      seeAll.hidden = true;
    } else if (search.total === 0) {
      rendered = [];
      listbox.innerHTML = '';
      stateBox.innerHTML = zeroHTML(search, index, { fmt }) +
        browseHTML(search.browse, { fmt }).html;
      summary.textContent = 'No results.';
      seeAll.hidden = true;
    } else {
      const grouped = groupsHTML(search, {
        overlay: true, capTotal: OVERLAY_TOTAL, capPerGroup: OVERLAY_PER_GROUP, fmt,
      });
      listbox.innerHTML = grouped.html;
      rendered = grouped.rendered;
      stateBox.innerHTML = '';
      summary.textContent = summaryText(search, rendered.length, fmt);
      seeAll.hidden = search.total <= rendered.length;
      seeAll.textContent = `See all ${fmt(search.total)} results`;
    }
    setActive(-1);
    announce(summary.textContent);
  }

  function load(force = false) {
    if (index && !force) { render(); return; }
    loading = true;
    loadError = false;
    showSkeleton = false;
    clearTimeout(skeletonTimer);
    skeletonTimer = setTimeout(() => { showSkeleton = true; render(); }, 150);
    render();
    loadSearchIndex({ force })
      .then((data) => { index = data; loading = false; clearTimeout(skeletonTimer); render(); })
      .catch(() => {
        loading = false;
        loadError = true;
        clearTimeout(skeletonTimer);
        render();
        live.textContent = 'Search could not load.';
      });
  }

  input.addEventListener('input', () => {
    query = input.value;
    render();
  }, { signal });
  input.addEventListener('keydown', (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    const count = rendered.length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!count) return;
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setActive(activeIndex < 0
        ? (delta > 0 ? 0 : count - 1)
        : (activeIndex + delta + count) % count);
    } else if (event.key === 'Home' && activeIndex >= 0) {
      event.preventDefault(); setActive(0);
    } else if (event.key === 'End' && activeIndex >= 0) {
      event.preventDefault(); setActive(count - 1);
    } else if ((event.key === 'PageDown' || event.key === 'PageUp') && count) {
      event.preventDefault();
      const delta = event.key === 'PageDown' ? 5 : -5;
      const from = activeIndex < 0 ? (delta > 0 ? -1 : count) : activeIndex;
      setActive(Math.min(count - 1, Math.max(0, from + delta)));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && rendered[activeIndex]) navigate(rendered[activeIndex].href);
      else submitToPage();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      sessionQuery = query;
      options.onClose?.();
    }
  }, { signal });
  root.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    if (option?.dataset.href) { navigate(option.dataset.href); return; }
    const anchor = event.target.closest('a.bz-srch-row');
    if (anchor) { event.preventDefault(); navigate(anchor.getAttribute('href')); return; }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'clear-input' || action === 'clear') {
      query = '';
      sessionQuery = '';
      input.value = '';
      render();
      input.focus();
    } else if (action === 'see-all') {
      submitToPage();
    } else if (action === 'retry') {
      load(true);
    } else if (action === 'did-you-mean' || action === 'drop-word') {
      query = event.target.closest('[data-action]').dataset.query || '';
      input.value = query;
      render();
      input.focus();
    }
  }, { signal });

  load();
  if (options.focus !== false) {
    input.focus({ preventScroll: true });
    input.select();
  }
  const destroy = () => {
    sessionQuery = query;
    clearTimeout(announceTimer);
    clearTimeout(skeletonTimer);
    controller.abort();
    root.innerHTML = '';
  };
  return {
    destroy,
    focus: () => { input.focus({ preventScroll: true }); input.select(); },
    setQuery: (value) => { query = String(value ?? ''); input.value = query; render(); },
    getQuery: () => query,
  };
}

/* ---------- search page: plain field + link lists (spec sections 7, 9-11, 16) ---------- */
const GLOBAL_QUERY_KEYS = ['theme', 'lang', 'numerals', 'dir', 'motion'];
function currentHashParams() {
  const raw = location.hash;
  const qi = raw.indexOf('?');
  const params = new Map();
  if (qi >= 0) {
    for (const pair of raw.slice(qi + 1).split('&')) {
      if (!pair) continue;
      const eq = pair.indexOf('=');
      try {
        const key = decodeURIComponent(eq >= 0 ? pair.slice(0, eq) : pair);
        if (!params.has(key)) {
          params.set(key, decodeURIComponent(eq >= 0 ? pair.slice(eq + 1) : ''));
        }
      } catch { return new Map(); }
    }
  }
  return params;
}

export function mount(root, ctx = {}) {
  const fmt = (n) => {
    try {
      return ctx.prefs?.formatNumber?.(n, 'prose') ?? ctx.formatNumber?.(n) ?? String(n);
    } catch { return String(n); }
  };
  const controller = new AbortController();
  const { signal } = controller;
  const hashParams = currentHashParams();
  const initialQ = ctx.query?.q ?? hashParams.get('q') ?? '';
  const initialKind = ctx.query?.kind ?? hashParams.get('kind') ?? '';
  let query = String(initialQ);
  let kind = SEARCH_KINDS.includes(initialKind) ? initialKind : '';
  let index = ctx.index || null;
  let loadError = false;
  let loading = !index;
  let showSkeleton = false;
  let shown = PAGE_STEP;
  let search = null;
  let urlTimer = 0;
  let announceTimer = 0;
  let skeletonTimer = 0;

  root.innerHTML = `<style>${CSS}</style>
  <section class="bz-srch" lang="en" aria-labelledby="bz-srch-h">
    <div class="bz-srch-wrap">
      <h1 id="bz-srch-h" tabindex="-1">Search documentation</h1>
      <p class="bz-srch-lede" data-lede hidden></p>
      <p class="bz-srch-guidance">Search by name, tag, attribute, event, icon key, token,
        or keyword — in English, Bangla, or Banglish.</p>
      ${inputRowHTML('bz-srch-page-input', query, true)}
      <div class="bz-srch-chips" role="group" aria-label="Filter by kind" data-chips></div>
      <p class="bz-srch-summary" data-summary></p>
      <p class="bz-srch-vh" role="status" aria-live="polite" data-live></p>
      <div data-results></div>
      <div class="bz-srch-actions" data-more hidden>
        <button type="button" class="bz-srch-btn" data-action="show-more">Show more results</button>
      </div>
      <p class="bz-srch-privacy">Your search words are part of this page's link. Anyone you
        share the link with can see them. Nothing is sent to a server; searching happens
        on your device.</p>
    </div>
  </section>`;
  const input = root.querySelector('.bz-srch-input');
  const lede = root.querySelector('[data-lede]');
  const chipsBox = root.querySelector('[data-chips]');
  const summary = root.querySelector('[data-summary]');
  const live = root.querySelector('[data-live]');
  const resultsBox = root.querySelector('[data-results]');
  const moreBox = root.querySelector('[data-more]');

  const announce = (text, immediate = false) => {
    clearTimeout(announceTimer);
    if (immediate) { live.textContent = text; return; }
    announceTimer = setTimeout(() => { live.textContent = text; }, 600);
  };
  const writeUrl = (push = false) => {
    if (!location.hash.startsWith('#/search')) return;
    const params = currentHashParams();
    const parts = [];
    const capped = capSearchQuery(query).text.trim();
    if (capped) parts.push(`q=${encodeURIComponent(capped)}`);
    if (kind) parts.push(`kind=${encodeURIComponent(kind)}`);
    for (const key of GLOBAL_QUERY_KEYS) {
      if (params.has(key)) parts.push(`${key}=${encodeURIComponent(params.get(key))}`);
    }
    const hash = `#/search${parts.length ? `?${parts.join('&')}` : ''}`;
    if (hash === location.hash) return;
    if (push) history.pushState(history.state, '', hash);
    else history.replaceState(history.state, '', hash);
  };
  const scheduleUrlWrite = () => {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => writeUrl(false), 300);
  };

  function renderChips() {
    const counts = search?.counts || Object.fromEntries(SEARCH_KINDS.map((k) => [k, 0]));
    const corpus = search?.corpusCounts || counts;
    const totalAll = search ? (search.cappedQuery.trim() ? search.totalAll
      : Object.values(corpus).reduce((a, b) => a + b, 0)) : null;
    const chip = (value, label, count) =>
      `<button type="button" class="bz-srch-chip" data-kind="${value}" ` +
      `aria-pressed="${kind === value ? 'true' : 'false'}" ` +
      `tabindex="${kind === value ? '0' : '-1'}">${esc(label)}` +
      `${count === null ? '' : ` <span class="bz-srch-count">(${fmt(count)})</span>`}</button>`;
    chipsBox.innerHTML = chip('', 'All', totalAll) +
      SEARCH_KINDS.map((k) => chip(k, KIND_LABEL[k][0],
        !search ? null : search.cappedQuery.trim() ? counts[k] : corpus[k])).join('');
  }

  function render() {
    /* The results region is busy until the index lands; without this
       the page looks settled (h1 present, nothing busy) while results
       are still in flight. */
    resultsBox.setAttribute('aria-busy', loading && !loadError ? 'true' : 'false');
    syncInputChrome(root, input, query);
    const capped = capSearchQuery(query).text.trim();
    lede.hidden = !capped;
    if (capped) lede.innerHTML = `Results for <bdi>“${esc(capped)}”</bdi>`;
    if (loadError) {
      search = null;
      renderChips();
      summary.textContent = 'Search could not load.';
      resultsBox.innerHTML = errorHTML() + browseHTML(null, { fmt }).html;
      moreBox.hidden = true;
      return;
    }
    if (loading || !index) {
      search = null;
      renderChips();
      summary.textContent = showSkeleton ? 'Loading search index.' : '';
      resultsBox.innerHTML = showSkeleton ? skeletonHTML() : '';
      moreBox.hidden = true;
      return;
    }
    search = searchIndexData(index, query, { kind });
    renderChips();
    if (!search.cappedQuery.trim()) {
      summary.textContent = summaryText(search, 0, fmt);
      resultsBox.innerHTML = browseHTML(search.browse, { fmt }).html;
      moreBox.hidden = true;
    } else if (search.total === 0) {
      summary.textContent = 'No results.';
      resultsBox.innerHTML = zeroHTML(search, index, { kind, fmt }) +
        browseHTML(search.browse, { fmt }).html;
      moreBox.hidden = true;
    } else {
      const grouped = groupsHTML(search, { capTotal: shown, fmt });
      summary.textContent = summaryText(search, grouped.rendered.length, fmt) +
        (kind ? ` ${fmt(search.totalAll)} in all kinds.` : '');
      resultsBox.innerHTML = grouped.html;
      moreBox.hidden = grouped.rendered.length >= search.total;
    }
    announce(summary.textContent);
  }

  function load(force = false) {
    if (index && !force) { render(); return; }
    loading = true;
    loadError = false;
    showSkeleton = false;
    clearTimeout(skeletonTimer);
    skeletonTimer = setTimeout(() => { showSkeleton = true; render(); }, 150);
    render();
    loadSearchIndex({ force })
      .then((data) => { index = data; loading = false; clearTimeout(skeletonTimer); render(); })
      .catch(() => {
        loading = false;
        loadError = true;
        clearTimeout(skeletonTimer);
        render();
        announce('Search could not load.', true);
      });
  }

  const setQuery = (value, { push = false, focusInput = false } = {}) => {
    query = String(value ?? '');
    input.value = query;
    shown = PAGE_STEP;
    render();
    writeUrl(push);
    if (focusInput) input.focus();
  };

  input.addEventListener('input', () => {
    query = input.value;
    shown = PAGE_STEP;
    render();
    scheduleUrlWrite();
  }, { signal });
  input.addEventListener('blur', () => { clearTimeout(urlTimer); writeUrl(false); }, { signal });
  input.addEventListener('keydown', (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      clearTimeout(urlTimer);
      writeUrl(false);
    } else if (event.key === 'ArrowDown') {
      const first = resultsBox.querySelector('a.bz-srch-row') ||
        resultsBox.querySelector('[data-action="clear"], [data-action="retry"]');
      if (first) { event.preventDefault(); first.focus(); }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (query) setQuery('');
      else root.querySelector('#bz-srch-h')?.focus();
    }
  }, { signal });

  chipsBox.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-kind]');
    if (!chip) return;
    kind = chip.dataset.kind;
    shown = PAGE_STEP;
    render();
    writeUrl(true);
    chipsBox.querySelector(`[data-kind="${kind}"]`)?.focus();
  }, { signal });
  chipsBox.addEventListener('keydown', (event) => {
    const chips = [...chipsBox.querySelectorAll('[data-kind]')];
    const at = chips.indexOf(document.activeElement);
    if (at < 0) return;
    let next = null;
    if (event.key === 'ArrowRight') next = (at + 1) % chips.length;
    else if (event.key === 'ArrowLeft') next = (at - 1 + chips.length) % chips.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = chips.length - 1;
    if (next !== null) { event.preventDefault(); chips[next].focus(); }
  }, { signal });

  resultsBox.addEventListener('keydown', (event) => {
    const link = event.target.closest('a.bz-srch-row');
    if (!link) return;
    const links = [...resultsBox.querySelectorAll('a.bz-srch-row')];
    const at = links.indexOf(link);
    let next = null;
    if (event.key === 'ArrowDown') next = at + 1;
    else if (event.key === 'ArrowUp') next = at - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = links.length - 1;
    else if (event.key === 'PageDown') next = Math.min(links.length - 1, at + 5);
    else if (event.key === 'PageUp') next = Math.max(0, at - 5);
    if (next === null) return;
    event.preventDefault();
    if (next >= links.length) {
      if (!moreBox.hidden) moreBox.querySelector('[data-action="show-more"]')?.focus();
      return;
    }
    if (next < 0) { input.focus(); return; }
    links[next].focus();
  }, { signal });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'clear-input' || action === 'clear') {
      setQuery('', { focusInput: true });
      announce(summary.textContent, true);
    } else if (action === 'all-kinds') {
      kind = '';
      shown = PAGE_STEP;
      render();
      writeUrl(true);
      input.focus();
    } else if (action === 'did-you-mean' || action === 'drop-word') {
      setQuery(button.dataset.query || '', { focusInput: true });
    } else if (action === 'retry') {
      load(true);
    } else if (action === 'show-more') {
      shown += PAGE_STEP;
      render();
      moreBox.querySelector('[data-action="show-more"]')?.focus();
      announce(summary.textContent, true);
    }
  }, { signal });

  const onSlash = (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const el = document.activeElement;
    const typing = el && el !== input &&
      (el.matches?.('input, textarea, select') || el.isContentEditable);
    if (typing || !root.isConnected) return;
    event.preventDefault();
    input.focus();
    input.select();
  };
  document.addEventListener('keydown', onSlash, { signal });

  if (initialKind && !kind) writeUrl(false);
  if (capSearchQuery(query).capped) writeUrl(false);
  load();
  if (pageFocusWanted || ctx.focusInput) {
    pageFocusWanted = false;
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
  }
  return () => {
    clearTimeout(urlTimer);
    clearTimeout(announceTimer);
    clearTimeout(skeletonTimer);
    controller.abort();
    root.innerHTML = '';
  };
}

export default mount;
