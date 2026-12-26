#!/usr/bin/env node
/**
 * BazaarUI API manifest machinery (applier seat 60).
 *
 * Binding inputs: docs/redesign/design/system-api-manifest.md
 * (authored semantics, extracted facts, generated projections;
 * bidirectional drift fails), the audit docs (scope ratification:
 * 42 shipped + 29 proposed, bz-variant-selector dropped), and
 * docs/redesign/apply-rulings.md R-01 (size tiers are targets, not
 * gate failures) and R-05 (showcase fetches manifest JSON at
 * runtime; counts generated, never typed).
 *
 * What this tool owns and does:
 *   - Statically extracts mechanical facts from components/*.js
 *     WITHOUT executing them: the customElements.define tag, the
 *     observedAttributes set (resolving the ATTRS/BASE/label-attr
 *     expression forms the catalogue actually uses), literal event
 *     names (first argument of CustomEvent / _emit / emit), the
 *     embedded icon key set (ICONS / IC object keys), the consumed
 *     --bz-* token set (literal references plus TOK-table
 *     construction), and raw + deterministic gzip size.
 *   - Compares those facts against the authored entries in
 *     manifest/components/*.json in BOTH directions and reports
 *     every drift. A component file with no authored entry (today:
 *     bz-image-gallery) is flagged as missing-manifest; no entry
 *     is invented for it. An extraction the tool cannot prove is
 *     reported as unresolved drift, never guessed.
 *   - Validates manifest/proposed.json (the 29 DEFER entries)
 *     against the audit-scope table and the components-index
 *     group/order assignment, both parsed from the design docs.
 *   - Generates manifest/index.json: the light index + search
 *     projection for the showcase (nine groups with shell/home
 *     rollups, shipped entries, the missing-manifest shipped file
 *     flagged with mechanical facts only, proposed entries with
 *     unauthored fields null, computed counts, corpus stamp).
 *
 * Usage:
 *   node tools/manifest-check.mjs            generate manifest/index.json, report drift
 *   node tools/manifest-check.mjs --check    write nothing; exit 1 on any drift
 *                                            (including a stale manifest/index.json)
 *   node tools/manifest-check.mjs --json     machine-readable report on stdout
 *
 * Exit codes: 0 = no drift, 1 = drift found, 2 = tool/input error.
 * Generation still writes the index when drift exists (the index
 * records the drift summary); --check is the CI gate.
 * Zero dependencies. Zero emoji.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Importable extraction surface (validator API-002 reuses
// extractFacts, apply-rulings R-11): importing runs nothing; the CLI
// body below runs only when this file is the entry point.
const IS_MAIN = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;
const args = new Set(IS_MAIN ? process.argv.slice(2) : []);
const CHECK = args.has('--check');
const JSON_OUT = args.has('--json');
for (const a of args) {
  if (!['--check', '--json', '--write'].includes(a)) {
    console.error(`manifest-check: unknown argument ${a}`);
    process.exit(2);
  }
}

const GROUPS = [
  { key: 'navigation', order: 1, label: { en: 'Navigation and layout', bn: 'নেভিগেশন ও লেআউট' }, shellKey: 'navigation', homeKey: 'navigation' },
  { key: 'discovery', order: 2, label: { en: 'Discovery and listing', bn: 'খোঁজ ও তালিকা' }, shellKey: 'discovery', homeKey: 'discovery' },
  { key: 'product', order: 3, label: { en: 'Product detail', bn: 'পণ্যের বিবরণ' }, shellKey: 'product', homeKey: 'product' },
  { key: 'cart', order: 4, label: { en: 'Cart', bn: 'কার্ট' }, shellKey: 'cart', homeKey: 'cart' },
  { key: 'checkout', order: 5, label: { en: 'Checkout and payment', bn: 'চেকআউট ও পেমেন্ট' }, shellKey: 'checkout', homeKey: 'checkout' },
  { key: 'forms', order: 6, label: { en: 'Forms and verification', bn: 'ফর্ম ও যাচাই' }, shellKey: 'forms', homeKey: 'checkout' },
  { key: 'orders', order: 7, label: { en: 'Orders, delivery and returns', bn: 'অর্ডার, ডেলিভারি ও রিটার্ন' }, shellKey: 'feedback', homeKey: 'feedback' },
  { key: 'feedback', order: 8, label: { en: 'Feedback and state', bn: 'ফিডব্যাক ও অবস্থা' }, shellKey: 'feedback', homeKey: 'feedback' },
  { key: 'seller', order: 10, label: { en: 'Seller and admin', bn: 'বিক্রেতা ও অ্যাডমিন' }, shellKey: 'seller', homeKey: 'seller' },
  { key: 'trust', order: 9, label: { en: 'Trust and engagement', bn: 'আস্থা ও সম্পৃক্ততা' }, shellKey: 'feedback', homeKey: 'feedback' },
];
const GROUP_ORDER = new Map(GROUPS.map((g) => [g.key, g.order]));
const EMOJI_RE = /\p{Extended_Pictographic}|\u{FE0F}/u;

// ------------------------------------------------------------------ scanner
// Blank out comments (preserving length and newlines) so regex scans
// never read prose. Strings, template literals and regex literals
// are tracked so comment markers inside them survive.
function stripComments(src) {
  const out = src.split('');
  let i = 0;
  const n = src.length;
  let prevSignificant = '';
  const blank = (a, b) => {
    for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' ';
  };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1] || '';
    if (c === '/' && d === '/') {
      let j = i;
      while (j < n && src[j] !== '\n') j++;
      blank(i, j);
      i = j;
    } else if (c === '/' && d === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j === -1 ? n : j + 2;
      blank(i, j);
      i = j;
    } else if (c === "'" || c === '"' || c === '`') {
      const quote = c;
      i++;
      let braceDepth = 0;
      while (i < n) {
        const ch = src[i];
        if (ch === '\\') { i += 2; continue; }
        if (quote === '`' && ch === '$' && src[i + 1] === '{') { braceDepth++; i += 2; continue; }
        if (quote === '`' && ch === '}' && braceDepth > 0) { braceDepth--; i++; continue; }
        if (ch === quote && braceDepth === 0) { i++; break; }
        if (quote !== '`' && ch === '\n') break;
        i++;
      }
      prevSignificant = quote;
    } else if (c === '/' && '(=,:[!&|?{};+-*%<>^~'.includes(prevSignificant || '(')) {
      // Regex literal: skip to the closing slash outside a class.
      i++;
      let inClass = false;
      while (i < n) {
        const ch = src[i];
        if (ch === '\\') { i += 2; continue; }
        if (ch === '[') inClass = true;
        else if (ch === ']') inClass = false;
        else if (ch === '/' && !inClass) { i++; break; }
        else if (ch === '\n') break;
        i++;
      }
      while (i < n && /[a-z]/.test(src[i])) i++;
      prevSignificant = '/';
    } else {
      if (!/\s/.test(c)) prevSignificant = c;
      i++;
    }
  }
  return out.join('');
}

// Split an expression on a top-level separator (',' or '+'),
// honouring strings, templates and bracket depth.
function splitTop(expr, sep) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < expr.length; i++) {
    const c = expr[i];
    if (c === "'" || c === '"' || c === '`') {
      const q = c;
      i++;
      let bd = 0;
      while (i < expr.length) {
        const ch = expr[i];
        if (ch === '\\') { i += 2; continue; }
        if (q === '`' && ch === '$' && expr[i + 1] === '{') { bd++; i += 2; continue; }
        if (q === '`' && ch === '}' && bd > 0) { bd--; i++; continue; }
        if (ch === q && bd === 0) break;
        i++;
      }
      continue;
    }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (c === sep && depth === 0) {
      parts.push(expr.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(expr.slice(start));
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

function unquote(s) {
  s = s.trim();
  const m = s.match(/^'((?:[^'\\]|\\.)*)'$/) || s.match(/^"((?:[^"\\]|\\.)*)"$/);
  if (!m) return null;
  return m[1].replace(/\\(.)/g, '$1');
}

function stripOuterParens(expr) {
  expr = expr.trim();
  while (expr.startsWith('(') && expr.endsWith(')')) {
    let depth = 0;
    let wraps = true;
    for (let i = 0; i < expr.length; i++) {
      const c = expr[i];
      if (c === "'" || c === '"') {
        const q = c;
        i++;
        while (i < expr.length && expr[i] !== q) { if (expr[i] === '\\') i++; i++; }
        continue;
      }
      if (c === '(') depth++;
      else if (c === ')') {
        depth--;
        if (depth === 0 && i !== expr.length - 1) { wraps = false; break; }
      }
    }
    if (!wraps) break;
    expr = expr.slice(1, -1).trim();
  }
  return expr;
}

// Top-level entries of an object literal: [{key, valueExpr}].
function objectEntries(expr) {
  expr = stripOuterParens(expr.trim());
  const freeze = expr.match(/^Object\.freeze\(([\s\S]*)\)$/);
  if (freeze) expr = stripOuterParens(freeze[1]);
  if (!expr.startsWith('{') || !expr.endsWith('}')) return null;
  const inner = expr.slice(1, -1);
  const entries = [];
  for (const part of splitTop(inner, ',')) {
    const m = part.match(/^(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][A-Za-z0-9_$]*))\s*:\s*([\s\S]*)$/);
    if (!m) return null;
    entries.push({ key: m[1] ?? m[2] ?? m[3], value: m[4].trim() });
  }
  return entries;
}

// ------------------------------------------------------- declaration capture
// Map of top-level const/let name -> raw expression text.
function declarations(code) {
  const decls = new Map();
  const re = /^(?:export\s+)?(?:const|let)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=/gm;
  let m;
  while ((m = re.exec(code)) !== null) {
    let i = re.lastIndex;
    const start = i;
    let depth = 0;
    while (i < code.length) {
      const c = code[i];
      if (c === "'" || c === '"' || c === '`') {
        const q = c;
        i++;
        let bd = 0;
        while (i < code.length) {
          const ch = code[i];
          if (ch === '\\') { i += 2; continue; }
          if (q === '`' && ch === '$' && code[i + 1] === '{') { bd++; i += 2; continue; }
          if (q === '`' && ch === '}' && bd > 0) { bd--; i++; continue; }
          if (ch === q && bd === 0) { i++; break; }
          i++;
        }
        continue;
      }
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
      else if (c === ';' && depth === 0) break;
      i++;
    }
    if (!decls.has(m[1])) decls.set(m[1], code.slice(start, i).trim());
  }
  return decls;
}

// ------------------------------------------------------------ list evaluator
// Evaluates the attribute-list expression forms used in the
// catalogue. Returns an array of strings, or null when unprovable.
function makeEvaluator(code, decls) {
  const kebabPerCapital = !/replace\(\/\(\[a-z0-9\]\)\(\[A-Z\]\)/.test(code);
  const kebab = (k) => (kebabPerCapital
    ? k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
    : k.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase());
  const memo = new Map();
  const busy = new Set();

  function stringKeysOf(name) {
    // Keys of STR, or STRINGS.en when STRINGS is locale-keyed.
    const expr = decls.get(name);
    if (expr === undefined) return null;
    const entries = objectEntries(expr);
    if (!entries) return null;
    const en = entries.find((e) => e.key === 'en');
    if (en) {
      const enEntries = objectEntries(en.value);
      if (enEntries) return enEntries.map((e) => e.key);
    }
    return entries.map((e) => e.key);
  }

  function labelValuesOf(name) {
    // Object.values(LABEL_ATTRS): literal object, or {} filled by a
    // `for (const k of Object.keys(STRINGS.en)) LABEL_ATTRS[k] = ...` loop.
    const expr = decls.get(name);
    if (expr === undefined) return null;
    const entries = objectEntries(expr);
    if (!entries) return null;
    if (entries.length > 0) {
      const values = entries.map((e) => unquote(e.value));
      return values.includes(null) ? null : values;
    }
    const loop = code.match(new RegExp(
      `for\\s*\\(\\s*const\\s+\\w+\\s+of\\s+Object\\.keys\\((\\w+)(?:\\.en)?\\)\\s*\\)\\s*${name}\\[\\w+\\]\\s*=\\s*([^;]+);`,
    ));
    if (!loop) return null;
    const keys = stringKeysOf(loop[1]);
    if (!keys) return null;
    return applyMapForm(keys, loop[2].trim());
  }

  function applyMapForm(keys, fnExpr) {
    // (k) => "label-" + kebab(k)  |  k => kebab(k) + "-label"  |  kebab
    const body = fnExpr.replace(/^\(?\s*\w+\s*\)?\s*=>\s*/, '').trim();
    let m = body.match(/^"([^"]*)"\s*\+\s*kebab\(\w+\)$/)
      || body.match(/^'([^']*)'\s*\+\s*kebab\(\w+\)$/);
    if (m) return keys.map((k) => m[1] + kebab(k));
    m = body.match(/^kebab\(\w+\)\s*\+\s*"([^"]*)"$/)
      || body.match(/^kebab\(\w+\)\s*\+\s*'([^']*)'$/);
    if (m) return keys.map((k) => kebab(k) + m[1]);
    if (/^kebab\(\w+\)$/.test(body)) return keys.map(kebab);
    return null;
  }

  function evalList(rawExpr, depth = 0) {
    if (depth > 12) return null;
    let expr = stripOuterParens(String(rawExpr).trim());

    // "a b c".split(" ") / ("a " + "b").split(" ") / "a|b".split("|")
    let m = expr.match(/^([\s\S]+)\.split\(\s*(?:"([^"]*)"|'([^']*)')\s*\)$/);
    if (m) {
      const inner = stripOuterParens(m[1]);
      const pieces = splitTop(inner, '+').map(unquote);
      if (pieces.includes(null)) return null;
      const sep = m[2] ?? m[3];
      return pieces.join('').split(sep).filter((s) => s !== '');
    }

    // IDENT.concat(arg, ...)
    m = expr.match(/^([A-Za-z_$][A-Za-z0-9_$]*)\.concat\(([\s\S]*)\)$/);
    if (m) {
      const base = evalIdent(m[1], depth);
      if (!base) return null;
      const out = [...base];
      for (const arg of splitTop(m[2], ',')) {
        const v = evalList(arg, depth + 1);
        if (!v) return null;
        out.push(...v);
      }
      return out;
    }

    // Object.keys(STRINGS.en).map(fn) / IDENT.map(fn)
    m = expr.match(/^(?:Object\.keys\(\s*(\w+)(?:\.en)?\s*\)|([A-Za-z_$][A-Za-z0-9_$]*))\.map\(([\s\S]*)\)$/);
    if (m) {
      const keys = m[1] ? stringKeysOf(m[1]) : evalIdent(m[2], depth);
      if (!keys) return null;
      return applyMapForm(keys, m[3].trim());
    }

    // Object.keys(STRINGS.en)
    m = expr.match(/^Object\.keys\(\s*(\w+)(?:\.en)?\s*\)$/);
    if (m) return stringKeysOf(m[1]);

    // Object.values(LABEL_ATTRS) with optional .filter(a => a !== "x")
    m = expr.match(/^Object\.values\(\s*(\w+)\s*\)(?:\.filter\(\s*\(?\w+\)?\s*=>\s*\w+\s*!==\s*(?:"([^"]*)"|'([^']*)')\s*\))?$/);
    if (m) {
      const values = labelValuesOf(m[1]);
      if (!values) return null;
      const drop = m[2] ?? m[3];
      return drop === undefined ? values : values.filter((v) => v !== drop);
    }

    // new Set(IDENT)
    m = expr.match(/^new\s+Set\(\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\)$/);
    if (m) return evalIdent(m[1], depth);

    // Array literal
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const out = [];
      for (const item of splitTop(expr.slice(1, -1), ',')) {
        if (item.startsWith('...')) {
          const v = evalList(item.slice(3), depth + 1);
          if (!v) return null;
          out.push(...v);
        } else {
          const s = unquote(item);
          if (s === null) return null;
          out.push(s);
        }
      }
      return out;
    }

    // Bare identifier
    if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(expr)) return evalIdent(expr, depth);

    // Single string literal
    const s = unquote(expr);
    if (s !== null) return [s];

    return null;
  }

  function evalIdent(name, depth) {
    if (memo.has(name)) return memo.get(name);
    if (busy.has(name)) return null;
    const expr = decls.get(name);
    if (expr === undefined) return null;
    busy.add(name);
    const value = evalList(expr, depth + 1);
    busy.delete(name);
    memo.set(name, value);
    return value;
  }

  return { evalList, stringKeysOf };
}

// --------------------------------------------------------------- extraction
export function extractFacts(fileName, source) {
  const code = stripComments(source);
  const decls = declarations(code);
  const { evalList } = makeEvaluator(code, decls);
  const unresolved = [];

  const defines = [...code.matchAll(/customElements\.define\(\s*(['"])([^'"]+)\1/g)].map((x) => x[2]);
  const tag = defines.length === 1 ? defines[0] : null;
  if (!tag) unresolved.push(`expected exactly one literal customElements.define, found ${defines.length}`);

  // observedAttributes: getter return, static field, or ATTRS.
  let attributes = null;
  const obsMatch = code.match(/static\s+(?:get\s+)?observedAttributes\s*(?:\(\s*\)\s*\{\s*return\s+([\s\S]*?);?\s*\}|=\s*([^;]+);)/);
  if (obsMatch) {
    attributes = evalList(obsMatch[1] ?? obsMatch[2]);
    if (!attributes) unresolved.push('observedAttributes expression could not be resolved statically');
  } else {
    unresolved.push('no observedAttributes declaration found');
  }

  // Literal event names: first argument of CustomEvent / _emit / emit.
  const eventNames = [...code.matchAll(/\b(?:CustomEvent|_emit|emit)\(\s*(['"])(bz-[a-z0-9-]+)\1/g)]
    .map((x) => x[2]);
  // Ternary of two literals: _emit(ok ? "bz-a" : "bz-b", ...) is
  // still fully literal and provable.
  for (const x of code.matchAll(/\b(?:CustomEvent|_emit|emit)\(\s*[A-Za-z_$][A-Za-z0-9_$.]*\s*\?\s*(['"])(bz-[a-z0-9-]+)\1\s*:\s*(['"])(bz-[a-z0-9-]+)\3/g)) {
    eventNames.push(x[2], x[4]);
  }
  const events = [...new Set(eventNames)].sort();
  const dynamicDispatch = [...code.matchAll(/\b(?:CustomEvent|_emit|emit)\(\s*(?!['"])([A-Za-z_$][A-Za-z0-9_$]*)(?![A-Za-z0-9_$])(?!\s*\?\s*['"]bz-)/g)]
    .map((x) => x[1])
    .filter((name) => !['name', 'type'].includes(name));
  // `name`/`type` parameters of the emit helper itself are the one
  // sanctioned dynamic site; any other dynamic first argument is
  // unprovable and therefore drift.
  if (dynamicDispatch.length) {
    unresolved.push(`dynamic event name argument(s): ${[...new Set(dynamicDispatch)].join(', ')}`);
  }

  // Embedded icon keys: ICONS / IC object literal keys. A single
  // unnamed ICON svg string carries no key and is unprovable.
  let icons = null;
  const iconDecl = decls.has('ICONS') ? 'ICONS' : decls.has('IC') ? 'IC' : null;
  if (iconDecl) {
    const entries = objectEntries(decls.get(iconDecl));
    if (entries) icons = entries.map((e) => e.key).sort();
    else unresolved.push(`${iconDecl} object literal could not be parsed`);
  } else if (decls.has('ICON')) {
    unresolved.push('single unnamed ICON svg string: embedded icon key is not declared in code');
    icons = [];
  } else {
    icons = [];
  }
  // Scene bodies under literal icon-namespace keys (cat-, pay-,
  // empty-, promo-, trust- per system-api-manifest section 10.2)
  // live in other top-level objects whose values are SVG markup.
  // Collect those keys too. prod-* is the separate product-art
  // vocabulary, not icons, and is excluded. A declared key whose
  // body is embedded under a different name (for example scene
  // kinds) has no literal key in code and still drifts.
  if (icons) {
    const found = new Set(icons);
    for (const [name, expr] of decls) {
      if (name === iconDecl) continue;
      const entries = objectEntries(expr);
      if (!entries) continue;
      for (const e of entries) {
        if (/^(?:cat|pay|empty|promo|trust)-[a-z0-9-]+$/.test(e.key)
          && /<(?:path|g|circle|rect|ellipse|line|polyline|polygon)\b/.test(e.value)) {
          found.add(e.key);
        }
      }
    }
    icons = [...found].sort();
  }

  // Consumed tokens: literal --bz-* references plus TOK-table rows
  // expanded through the `--bz-${t[0]}` alias construction.
  const tokens = new Set([...code.matchAll(/--bz-[a-z0-9]+(?:-[a-z0-9]+)*/g)].map((x) => x[0]));
  if (decls.has('TOK') && /--bz-\$\{/.test(code)) {
    const tokExpr = stripOuterParens(decls.get('TOK'));
    if (tokExpr.startsWith('[')) {
      for (const row of splitTop(tokExpr.slice(1, -1), ',')) {
        const first = splitTop(stripOuterParens(row).replace(/^\[/, '').replace(/\]$/, ''), ',')[0];
        const name = unquote(first || '');
        if (name) tokens.add(`--bz-${name}`);
        else unresolved.push('TOK table row without a literal token name');
      }
    }
  }
  // Template fragments such as --bz-${...} leave a bare --bz- behind.
  tokens.delete('--bz-');

  const raw = Buffer.byteLength(source, 'utf8');
  const gzip = gzipSync(Buffer.from(source, 'utf8'), { level: 9, mtime: 0 }).length;

  return {
    file: fileName,
    slug: fileName.replace(/\.js$/, ''),
    tag,
    attributes: attributes ? [...new Set(attributes)] : null,
    attributeDuplicates: attributes
      ? attributes.filter((a, i) => attributes.indexOf(a) !== i)
      : [],
    events,
    icons,
    tokens: [...tokens].sort(),
    size: { raw, gzip },
    unresolved,
  };
}

function main() {
// ------------------------------------------------------------------- inputs
function readJson(rel) {
  return JSON.parse(readFileSync(join(root, rel), 'utf8'));
}

const componentFiles = readdirSync(join(root, 'components'))
  .filter((f) => f.endsWith('.js'))
  .sort();
const facts = new Map();
for (const file of componentFiles) {
  facts.set(file.replace(/\.js$/, ''), extractFacts(file, readFileSync(join(root, 'components', file), 'utf8')));
}

const manifestFiles = readdirSync(join(root, 'manifest', 'components'))
  .filter((f) => f.endsWith('.json'))
  .sort();
const authored = new Map();
const authoredRaw = new Map();
for (const file of manifestFiles) {
  const raw = readFileSync(join(root, 'manifest', 'components', file), 'utf8');
  authoredRaw.set(file, raw);
  authored.set(file.replace(/\.json$/, ''), JSON.parse(raw));
}

const proposedRaw = readFileSync(join(root, 'manifest', 'proposed.json'), 'utf8');
const proposed = JSON.parse(proposedRaw);

// Design-doc tables, parsed so proposed.json is checked against its
// sources rather than against a copy of them in this file.
function parseAuditScope() {
  const doc = readFileSync(join(root, 'docs/redesign/design/audit-scope-ratification.md'), 'utf8');
  const rows = new Map();
  for (const line of doc.split('\n')) {
    const m = line.match(/^\|\s*(\d+)\s*\|\s*(bz-[a-z0-9-]+)\s*\|\s*([a-z0-9-]+\.md)\s*\|.*\|\s*(s|m|l)(?:\s*\(sub-cap\s*([\d,]+)\))?\s*\|\s*([HML])\b[^|]*\|[^|]*\|\s*(BUILD|DEFER|DROP)\s*\|/);
    if (m) {
      rows.set(m[2], {
        row: Number(m[1]),
        spec: `docs/redesign/design/${m[3]}`,
        sizeTier: m[4],
        sizeSubCap: m[5] ? Number(m[5].replace(/,/g, '')) : null,
        risk: m[6],
        verdict: m[7],
      });
    }
  }
  return rows;
}

function parseIndexAssignment() {
  const doc = readFileSync(join(root, 'docs/redesign/design/showcase-components-index.md'), 'utf8');
  const headingToKey = new Map(GROUPS.map((g) => [g.label.en, g.key]));
  const assignment = new Map();
  let group = null;
  let position = 0;
  for (const line of doc.split('\n')) {
    const h = line.match(/^([A-Z][A-Za-z, ]+) \(\d+ shipped/);
    if (h && headingToKey.has(h[1].trim())) {
      group = headingToKey.get(h[1].trim());
      position = 0;
      continue;
    }
    const m = line.match(/^\|\s*`(bz-[a-z0-9-]+)`\s*\|[^|]*\|\s*([a-z0-9-]+\.md)\s*\|/);
    if (m && group) {
      position += 1;
      assignment.set(m[1], {
        group,
        order: position * 10,
        spec: `docs/redesign/design/${m[2]}`,
      });
    }
  }
  return assignment;
}

const auditScope = parseAuditScope();
const indexAssignment = parseIndexAssignment();

// -------------------------------------------------------------------- drift
const drift = [];
function addDrift(kind, subject, detail) {
  drift.push({ kind, subject, detail });
}
function diffSets(kind, subject, declared, observed, declaredLabel, observedLabel) {
  const d = new Set(declared);
  const o = new Set(observed);
  const declaredOnly = [...d].filter((x) => !o.has(x)).sort();
  const observedOnly = [...o].filter((x) => !d.has(x)).sort();
  if (declaredOnly.length) {
    addDrift(kind, subject, `${declaredLabel} not in ${observedLabel}: ${declaredOnly.join(', ')}`);
  }
  if (observedOnly.length) {
    addDrift(kind, subject, `${observedLabel} not in ${declaredLabel}: ${observedOnly.join(', ')}`);
  }
  return { declaredOnly, observedOnly };
}

for (const [slug, fact] of facts) {
  const entry = authored.get(slug);
  if (!entry) {
    addDrift('missing-manifest', fact.tag || `bz-${slug}`,
      `components/${fact.file} ships with no authored manifest/components/${slug}.json; flagged, not invented`);
    continue;
  }
  if (entry.tag !== fact.tag) {
    addDrift('tag-mismatch', slug, `manifest tag ${entry.tag} != define tag ${fact.tag}`);
  }
  if (entry.slug !== slug) {
    addDrift('slug-mismatch', slug, `manifest slug ${entry.slug} != file slug ${slug}`);
  }
  if (entry.status !== 'shipped') {
    addDrift('status-mismatch', slug, `component file exists but manifest status is ${entry.status}`);
  }
  if (entry.file !== fact.file) {
    addDrift('file-mismatch', slug, `manifest file ${entry.file} != components/${fact.file}`);
  }
  for (const u of fact.unresolved) addDrift('extraction-unresolved', slug, u);
  if (fact.attributeDuplicates.length) {
    addDrift('attribute-duplicates', slug, `observedAttributes repeats: ${[...new Set(fact.attributeDuplicates)].join(', ')}`);
  }
  if (fact.attributes) {
    diffSets('attributes-drift', slug,
      (entry.attributes || []).map((a) => a.name), fact.attributes,
      'declared attributes', 'observedAttributes');
  }
  diffSets('events-drift', slug,
    (entry.events || []).map((e) => e.name), fact.events,
    'declared events', 'literal dispatched events');
  if (fact.icons) {
    diffSets('icons-drift', slug,
      (entry.icons || []).map((i) => i.key), fact.icons,
      'declared icons', 'embedded icon keys');
  }
  diffSets('tokens-drift', slug,
    (entry.tokens || []).map((t) => t.name), fact.tokens,
    'declared tokens', 'consumed --bz-* tokens');
  const assigned = indexAssignment.get(entry.tag);
  if (assigned && assigned.group !== entry.group) {
    addDrift('group-drift', slug,
      `manifest group ${entry.group} != components-index assignment ${assigned.group}`);
  }
}
for (const [slug, entry] of authored) {
  if (!facts.has(slug)) {
    addDrift('manifest-without-component', entry.tag || slug,
      `manifest/components/${slug}.json exists but components/${slug}.js does not`);
  }
  for (const field of ['attributes', 'events', 'icons', 'tokens']) {
    const names = (entry[field] || []).map((x) => x.name ?? x.key);
    const dup = names.filter((x, i) => names.indexOf(x) !== i);
    if (dup.length) addDrift('declared-duplicates', slug, `${field} repeats: ${[...new Set(dup)].join(', ')}`);
  }
}

// Proposed registry against its sources.
const deferTags = [...auditScope.entries()].filter(([, r]) => r.verdict === 'DEFER').map(([t]) => t);
const proposedTags = (proposed.entries || []).map((e) => e.tag);
if (proposedTags.length !== 29) {
  addDrift('proposed-count', 'manifest/proposed.json', `expected 29 DEFER entries, found ${proposedTags.length}`);
}
diffSets('proposed-set-drift', 'manifest/proposed.json', proposedTags, deferTags,
  'proposed.json tags', 'audit-scope DEFER tags');
for (const entry of proposed.entries || []) {
  const audit = auditScope.get(entry.tag);
  const assigned = indexAssignment.get(entry.tag);
  if (audit) {
    if (entry.spec !== audit.spec) addDrift('proposed-spec-drift', entry.tag, `spec ${entry.spec} != audit ${audit.spec}`);
    if (entry.sizeTier !== audit.sizeTier) addDrift('proposed-tier-drift', entry.tag, `sizeTier ${entry.sizeTier} != audit ${audit.sizeTier}`);
    if ((entry.sizeSubCap ?? null) !== audit.sizeSubCap) addDrift('proposed-tier-drift', entry.tag, `sizeSubCap ${entry.sizeSubCap} != audit ${audit.sizeSubCap}`);
    if (entry.risk !== audit.risk) addDrift('proposed-risk-drift', entry.tag, `risk ${entry.risk} != audit ${audit.risk}`);
    if (entry.auditRow !== audit.row) addDrift('proposed-row-drift', entry.tag, `auditRow ${entry.auditRow} != audit row ${audit.row}`);
  }
  if (assigned) {
    if (entry.group !== assigned.group) addDrift('proposed-group-drift', entry.tag, `group ${entry.group} != index assignment ${assigned.group}`);
    if (entry.spec !== assigned.spec) addDrift('proposed-spec-drift', entry.tag, `spec ${entry.spec} != index assignment ${assigned.spec}`);
  } else {
    addDrift('proposed-unassigned', entry.tag, 'no group assignment in showcase-components-index section 4.2');
  }
  if (entry.status !== 'proposed' || entry.file !== null || entry.since !== null) {
    addDrift('proposed-status-drift', entry.tag, 'proposed entry must carry status proposed, file null, since null');
  }
  if (facts.has(entry.slug)) {
    addDrift('proposed-has-component', entry.tag, `components/${entry.slug}.js exists; a built component is shipped, not proposed`);
  }
  if (authored.has(entry.slug)) {
    addDrift('proposed-has-manifest', entry.tag, `manifest/components/${entry.slug}.json exists alongside the proposed entry`);
  }
  if (!existsSync(join(root, entry.spec))) {
    addDrift('proposed-spec-missing', entry.tag, `spec file ${entry.spec} does not exist`);
  }
}
if (proposedTags.includes('bz-variant-selector')) {
  addDrift('proposed-dropped-present', 'bz-variant-selector', 'dropped by the scope audit; must have no entry');
}

// Proposed order values must preserve the components-index journey
// sequence within each group (exact values are fitted around the
// authored shipped orders, so sequence, not position, is checked).
{
  const byGroup = new Map();
  for (const entry of proposed.entries || []) {
    const assigned = indexAssignment.get(entry.tag);
    if (!assigned) continue;
    if (!byGroup.has(entry.group)) byGroup.set(entry.group, []);
    byGroup.get(entry.group).push({ tag: entry.tag, order: entry.order, seq: assigned.order });
  }
  for (const [group, list] of byGroup) {
    const bySeq = [...list].sort((a, b) => a.seq - b.seq);
    for (let i = 1; i < bySeq.length; i++) {
      if (bySeq[i].order <= bySeq[i - 1].order) {
        addDrift('proposed-order-drift', group,
          `${bySeq[i].tag} order ${bySeq[i].order} does not follow ${bySeq[i - 1].tag} order ${bySeq[i - 1].order} in journey sequence`);
      }
    }
  }
}

// Order uniqueness across the whole catalogue (spec S2).
{
  const seen = new Map();
  const all = [
    ...[...authored.values()].map((e) => ({ tag: e.tag, group: e.group, order: e.order })),
    ...(proposed.entries || []).map((e) => ({ tag: e.tag, group: e.group, order: e.order })),
  ];
  for (const e of all) {
    const key = `${e.group}:${e.order}`;
    if (seen.has(key)) {
      addDrift('order-collision', e.group, `order ${e.order} claimed by both ${seen.get(key)} and ${e.tag}`);
    } else seen.set(key, e.tag);
  }
}

// Zero emoji over authored entries and the proposed registry.
for (const [file, raw] of authoredRaw) {
  if (EMOJI_RE.test(raw)) addDrift('emoji', `manifest/components/${file}`, 'contains an emoji code point');
}
if (EMOJI_RE.test(proposedRaw)) addDrift('emoji', 'manifest/proposed.json', 'contains an emoji code point');

// ------------------------------------------------------------- index build
function corpusStamp() {
  const hash = createHash('sha256');
  for (const file of manifestFiles) hash.update(authoredRaw.get(file));
  hash.update(proposedRaw);
  return hash.digest('hex');
}

function buildIndex() {
  const entries = [];
  for (const [slug, entry] of authored) {
    const fact = facts.get(slug);
    entries.push({
      tag: entry.tag,
      slug: entry.slug,
      name: entry.name,
      purposeSummary: entry.purpose?.summary ?? null,
      group: entry.group,
      order: entry.order,
      specFamily: entry.specFamily,
      familyRole: entry.familyRole,
      status: entry.status,
      statusNote: entry.statusNote ?? null,
      file: entry.file,
      since: entry.since,
      spec: entry.spec,
      keywords: entry.keywords,
      formAssociated: entry.formAssociated,
      attributes: (entry.attributes || []).map((a) => a.name),
      events: (entry.events || []).map((e) => e.name),
      icons: (entry.icons || []).map((i) => i.key),
      tokens: (entry.tokens || []).map((t) => t.name),
      preview: entry.preview ? {
        schematic: entry.preview.schematic,
        schematicVariant: entry.preview.schematicVariant ?? null,
        liveEligible: entry.preview.liveEligible,
      } : null,
      sizeTier: entry.sizeTier,
      size: fact ? fact.size : null,
      manifest: `manifest/components/${slug}.json`,
      manifestMissing: false,
    });
  }
  // Shipped files with no authored entry: mechanical facts only,
  // authored fields null. Flagged, never invented.
  for (const [slug, fact] of facts) {
    if (authored.has(slug)) continue;
    const assigned = indexAssignment.get(fact.tag);
    entries.push({
      tag: fact.tag,
      slug,
      name: null,
      purposeSummary: null,
      group: assigned?.group ?? null,
      // No authored entry, so no authored order is claimed; the
      // group and spec come from the components-index assignment.
      order: null,
      specFamily: null,
      familyRole: null,
      status: 'shipped',
      statusNote: null,
      file: fact.file,
      since: null,
      spec: assigned?.spec ?? null,
      keywords: null,
      formAssociated: null,
      attributes: fact.attributes,
      events: fact.events,
      icons: fact.icons,
      tokens: fact.tokens,
      preview: null,
      sizeTier: null,
      size: fact.size,
      manifest: null,
      manifestMissing: true,
    });
  }
  for (const entry of proposed.entries || []) {
    entries.push({
      tag: entry.tag,
      slug: entry.slug,
      name: { en: entry.nameEn, bn: null },
      purposeSummary: null,
      group: entry.group,
      order: entry.order,
      specFamily: entry.specFamily,
      familyRole: null,
      status: 'proposed',
      statusNote: null,
      file: null,
      since: null,
      spec: entry.spec,
      keywords: null,
      formAssociated: null,
      attributes: null,
      events: null,
      icons: null,
      tokens: null,
      preview: null,
      sizeTier: entry.sizeTier,
      size: null,
      manifest: null,
      manifestMissing: false,
      risk: entry.risk,
      completes: entry.completes,
    });
  }
  entries.sort((a, b) =>
    (GROUP_ORDER.get(a.group) ?? 99) - (GROUP_ORDER.get(b.group) ?? 99)
    || (a.order ?? 9999) - (b.order ?? 9999)
    || a.tag.localeCompare(b.tag));

  // Search projection: identity, titles, summary and keywords.
  // Attribute/event names stay on the index entries above (join by
  // tag) instead of being duplicated here.
  const search = entries.map((e) => ({
    id: e.tag,
    kind: 'component',
    tag: e.tag,
    slug: e.slug,
    group: e.group,
    status: e.status,
    title: e.name,
    summary: e.purposeSummary,
    keywords: e.keywords,
    href: e.status === 'shipped' ? `#/components/${e.tag}` : null,
    spec: e.spec,
  }));

  const missingManifest = entries.filter((e) => e.manifestMissing).map((e) => e.tag);
  return {
    schemaVersion: 1,
    generatedBy: 'tools/manifest-check.mjs',
    note: 'Generated projection of manifest/components/*.json plus manifest/proposed.json. Do not hand-edit; regenerate with node tools/manifest-check.mjs. Proposed entries have no detail route and no import snippet. Entries with manifestMissing true ship a component file but have no authored manifest entry yet; their authored fields are null, never invented.',
    corpus: {
      authoredEntries: authored.size,
      proposedEntries: (proposed.entries || []).length,
      componentFiles: componentFiles.length,
      sha256: corpusStamp(),
    },
    counts: {
      shipped: entries.filter((e) => e.status === 'shipped').length,
      proposed: entries.filter((e) => e.status === 'proposed').length,
      total: entries.length,
      missingManifest: missingManifest.length,
    },
    manifestCheck: {
      driftCount: drift.length,
      missingManifest,
    },
    groups: GROUPS,
    entries,
    search,
  };
}

const index = buildIndex();
const indexText = JSON.stringify(index, null, 2) + '\n';
if (EMOJI_RE.test(indexText)) {
  addDrift('emoji', 'manifest/index.json', 'generated index contains an emoji code point');
}

const indexPath = join(root, 'manifest', 'index.json');
let indexState;
if (CHECK) {
  if (!existsSync(indexPath)) {
    addDrift('index-missing', 'manifest/index.json', 'generated index does not exist; run node tools/manifest-check.mjs');
    indexState = 'missing';
  } else if (readFileSync(indexPath, 'utf8') !== indexText) {
    addDrift('index-stale', 'manifest/index.json', 'committed index differs from a fresh generation; regenerate, never hand-edit');
    indexState = 'stale';
  } else {
    indexState = 'current';
  }
} else {
  writeFileSync(indexPath, indexText);
  indexState = 'written';
}

// ------------------------------------------------------------------- report
const totalRaw = [...facts.values()].reduce((s, f) => s + f.size.raw, 0);
const totalGzip = [...facts.values()].reduce((s, f) => s + f.size.gzip, 0);
const report = {
  ok: drift.length === 0,
  mode: CHECK ? 'check' : 'generate',
  componentFiles: componentFiles.length,
  authoredEntries: authored.size,
  proposedEntries: (proposed.entries || []).length,
  auditRowsParsed: auditScope.size,
  indexAssignmentsParsed: indexAssignment.size,
  counts: index.counts,
  size: { totalRaw, totalGzip, indexRaw: Buffer.byteLength(indexText), indexGzip: gzipSync(Buffer.from(indexText), { level: 9, mtime: 0 }).length },
  indexState,
  driftCount: drift.length,
  drift,
  facts: [...facts.values()].map((f) => ({
    tag: f.tag,
    file: f.file,
    attributes: f.attributes ? f.attributes.length : null,
    events: f.events.length,
    icons: f.icons ? f.icons.length : null,
    tokens: f.tokens.length,
    raw: f.size.raw,
    gzip: f.size.gzip,
  })),
};

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`manifest-check (${report.mode}): ${report.componentFiles} component files, `
    + `${report.authoredEntries} authored entries, ${report.proposedEntries} proposed entries`);
  console.log(`catalogue: ${index.counts.shipped} shipped + ${index.counts.proposed} proposed = ${index.counts.total} cards; `
    + `missing manifest: ${index.manifestCheck.missingManifest.join(', ') || 'none'}`);
  console.log(`size: components ${totalRaw} raw / ${totalGzip} gzip total; `
    + `manifest/index.json ${report.size.indexRaw} raw / ${report.size.indexGzip} gzip (${indexState})`);
  if (drift.length) {
    console.log(`drift: ${drift.length} finding(s)`);
    for (const d of drift) console.log(`  [${d.kind}] ${d.subject}: ${d.detail}`);
  } else {
    console.log('drift: none');
  }
}
process.exit(drift.length ? 1 : 0);
}
if (IS_MAIN) main();
