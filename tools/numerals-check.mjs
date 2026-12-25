#!/usr/bin/env node
/**
 * BazaarUI numerals/locale replication machinery (CI/dev only; zero
 * dependencies, Node >= 20).
 *
 * Owns exactly two files: this tool and the generated
 * manifest/numerals.json. It verifies the replicated formatter
 * pattern of docs/redesign/design/system-numerals-locale.md:
 * section 8.1 core snippet bz-num v1 and section 9.5 date extension
 * bz-date v1, copied verbatim into every single-file component that
 * formats a number (classes M money / P prose / C codes, section 5),
 * plus the digit-fold regex audit of coordinator ruling R-04
 * (docs/redesign/apply-rulings.md) and the banned-formatter rule
 * NUM-01 (no Intl.NumberFormat, toLocaleString, toLocaleDateString,
 * or en-BD literal in components or showcase).
 *
 * Canonical snippet text is parsed out of the spec document itself,
 * never hand-copied here, so this tool cannot drift from the spec.
 * Hash definition (spec section 8.3): SHA-256 of the bytes between
 * the opening and closing marker lines, exclusive, LF line endings,
 * UTF-8. The body is the lines between the markers joined with LF
 * plus a trailing LF.
 *
 * Behavioural half (spec section 10): the verbatim test vectors are
 * run against the canonical pure functions extracted from the spec
 * and evaluated in isolation in a vm context with a stub document.
 * That is this tool's authoring evidence for the canonical logic,
 * not a component test run: rendered-output vectors (accessible
 * names, chip suppression, badge cap, relative gloss, naive or
 * impossible date rejection, amount-entry validation) are
 * component-owned and recorded as not-run with reasons.
 *
 * Usage:
 *   node tools/numerals-check.mjs           regenerate manifest/numerals.json
 *   node tools/numerals-check.mjs --write   same, explicit
 *   node tools/numerals-check.mjs --check   write nothing; exit 1 on any
 *                                           drift: snippet hash mismatch,
 *                                           duplicate or unclosed block,
 *                                           bz-date without bz-num, a
 *                                           wrong or invalid digit-fold
 *                                           range anywhere, a bzFold
 *                                           definition that is not the
 *                                           exact four canonical ranges,
 *                                           a banned formatter, a vector
 *                                           or invariant failure, or a
 *                                           stale manifest/numerals.json
 *   node tools/numerals-check.mjs --help
 *
 * Write mode always writes the inventory (drift recorded in it and
 * printed) so the manifest can be committed while defect seats fix
 * the flagged carriers; --check is the gate. This tool reports
 * drift, it never edits a carrier. A component with no snippet
 * block is named as a non-carrier, never silently passed; whether
 * it must carry the block is its owning spec's call (spec 8.1: a
 * component that renders no number must not carry it).
 * components/image-gallery.js is the pre-redesign legacy file and
 * is reported as a named legacy non-carrier.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SPEC = "docs/redesign/design/system-numerals-locale.md";
const MANIFEST = "manifest/numerals.json";
const LEGACY_NON_CARRIER = "components/image-gallery.js";

const BLOCKS = [
  { name: "bz-num", version: "v1", open: "/* bz-num v1: numerals/locale pattern, copy verbatim, hash-checked. */", close: "/* /bz-num v1 */" },
  { name: "bz-date", version: "v1", open: "/* bz-date v1: date/time pattern, copy verbatim, hash-checked. */", close: "/* /bz-date v1 */" },
];

/* Canonical digit-fold ranges, spec section 7.2: Bengali,
 * Arabic-Indic, Extended Arabic-Indic, fullwidth. Ruling R-04:
 * the fullwidth range ends at U+FF19; a copy ending elsewhere
 * (found once as U+FF10-U+09EF) is invalid JS and a defect. */
const FOLD_RANGES = [
  [0x09e6, 0x09ef],
  [0x0660, 0x0669],
  [0x06f0, 0x06f9],
  [0xff10, 0xff19],
];
const hex = (n) => "U+" + n.toString(16).toUpperCase().padStart(4, "0");
const rangeName = ([a, b]) => hex(a) + "-" + hex(b);
const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const bodyText = (lines) => lines.join("\n") + "\n";
const declarations = (lines) =>
  lines.map((l) => /^const ([A-Za-z_$][\w$]*)/.exec(l)?.[1]).filter(Boolean);

/* Split a snippet body into per-declaration chunks: a chunk starts
 * at a top-level const line and runs to the next one. */
function chunks(lines) {
  const out = new Map();
  let name = null;
  let buf = [];
  const flush = () => { if (name) out.set(name, buf.join("\n")); };
  for (const line of lines) {
    const m = /^const ([A-Za-z_$][\w$]*)/.exec(line);
    if (m) { flush(); name = m[1]; buf = [line]; }
    else if (name) buf.push(line);
  }
  flush();
  return out;
}

/* ---------- canonical text, parsed from the spec ---------- */

function canonicalBlocks() {
  const specLines = readFileSync(join(ROOT, SPEC), "utf8").split("\n");
  const result = {};
  for (const block of BLOCKS) {
    const openAt = specLines.findIndex((l) => l.trim() === block.open);
    if (openAt < 0) throw new Error("canonical open marker not found in spec: " + block.open);
    const body = [];
    let closed = false;
    for (let i = openAt + 1; i < specLines.length; i++) {
      if (specLines[i].trim() === block.close) { closed = true; break; }
      body.push(specLines[i]);
    }
    if (!closed) throw new Error("canonical close marker not found in spec: " + block.close);
    result[block.name] = {
      version: block.version,
      openMarker: block.open,
      closeMarker: block.close,
      lines: body.length,
      bytes: Buffer.byteLength(bodyText(body), "utf8"),
      sha256: sha256(bodyText(body)),
      declarations: declarations(body),
      body,
      chunkMap: chunks(body),
    };
  }
  return result;
}

/* ---------- carrier scan ---------- */

function scanFiles() {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const rel = dir + "/" + entry.name;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith(".js")) files.push(rel);
    }
  };
  walk("components");
  walk("showcase");
  if (existsSync(join(ROOT, "index.html"))) files.push("index.html");
  return files.sort();
}

function markerKind(openComment, block) {
  if (openComment.trim() === block.open) return "canonical";
  if (/\(subset\)/i.test(openComment)) return "subset-labelled";
  if (/trimmed/i.test(openComment)) return "trimmed-labelled";
  if (!/\bv1\b/.test(openComment)) return "unversioned";
  return "variant";
}

/* Extract every snippet block copy from one file. An open marker is
 * a line containing "/* bz-num" or "/* bz-date" that is not the
 * close marker; the comment may span lines. The close marker is a
 * line whose trimmed text is the versioned close marker or the
 * unversioned close form found in trimmed copies. */
function extractBlocks(lines) {
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    for (const block of BLOCKS) {
      const line = lines[i];
      if (!line.includes("/* " + block.name) || line.includes("/* /" + block.name)) continue;
      let j = i;
      const comment = [line];
      while (!lines[j].includes("*/") && j + 1 < lines.length) { j++; comment.push(lines[j]); }
      const body = [];
      let closeAt = -1;
      for (let k = j + 1; k < lines.length; k++) {
        const t = lines[k].trim();
        if (t === block.close || t === "/* /" + block.name + " */") { closeAt = k; break; }
        body.push(lines[k]);
      }
      found.push({
        block: block.name,
        openLine: i + 1,
        closeLine: closeAt < 0 ? null : closeAt + 1,
        marker: markerKind(comment.join("\n"), block),
        body: closeAt < 0 ? null : body,
      });
      i = closeAt < 0 ? lines.length : closeAt;
      break;
    }
  }
  return found;
}

function compareBlock(copy, canonical) {
  if (copy.body === null) {
    return { status: "unclosed", marker: copy.marker, openLine: copy.openLine, closeLine: null };
  }
  const text = bodyText(copy.body);
  const hash = sha256(text);
  const entry = {
    status: hash === canonical.sha256 && copy.marker === "canonical" ? "match" : "drift",
    marker: copy.marker,
    openLine: copy.openLine,
    closeLine: copy.closeLine,
    lines: copy.body.length,
    sha256: hash,
  };
  if (entry.status === "drift") {
    const copyChunks = chunks(copy.body);
    entry.missingDeclarations = canonical.declarations.filter((d) => !copyChunks.has(d));
    entry.alteredDeclarations = canonical.declarations.filter(
      (d) => copyChunks.has(d) && copyChunks.get(d) !== canonical.chunkMap.get(d));
    entry.extraDeclarations = [...copyChunks.keys()].filter((d) => !canonical.chunkMap.has(d));
    const limit = Math.max(copy.body.length, canonical.body.length);
    for (let i = 0; i < limit; i++) {
      if (copy.body[i] !== canonical.body[i]) {
        entry.firstDifference = {
          blockLine: i + 1,
          fileLine: copy.openLine + 1 + i,
          carrier: copy.body[i] ?? null,
          canonical: canonical.body[i] ?? null,
        };
        break;
      }
    }
  }
  return entry;
}

/* ---------- digit-fold regex audit (ruling R-04) ---------- */

/* Parse one regex character class body into code-point tokens and
 * ranges. Handles literal characters, \uXXXX and \u{XXXX} escapes;
 * other escapes are recorded as opaque tokens that cannot form a
 * fold range. */
function parseClass(body) {
  const tokens = [];
  const chars = [...body];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === "\\" && chars[i + 1] === "u" && chars[i + 2] === "{") {
      const end = chars.indexOf("}", i);
      tokens.push({ cp: parseInt(chars.slice(i + 3, end).join(""), 16) });
      i = end;
    } else if (c === "\\" && chars[i + 1] === "u" && /^[0-9a-fA-F]{4}$/.test(chars.slice(i + 2, i + 6).join(""))) {
      tokens.push({ cp: parseInt(chars.slice(i + 2, i + 6).join(""), 16) });
      i += 5;
    } else if (c === "\\") {
      tokens.push({ cp: null, esc: chars[i + 1] ?? "" });
      i += 1;
    } else {
      tokens.push({ cp: c.codePointAt(0), ch: c });
    }
  }
  const ranges = [];
  const singles = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i + 1]?.ch === "-" && tokens[i].cp !== null && tokens[i + 2]?.cp != null) {
      ranges.push([tokens[i].cp, tokens[i + 2].cp]);
      i += 2;
    } else if (tokens[i].cp !== null && tokens[i].ch !== "-") {
      singles.push(tokens[i].cp);
    }
  }
  return { ranges, singles };
}

const inFoldUniverse = (cp) => FOLD_RANGES.some(([a, b]) => cp >= a && cp <= b);

function foldAudit(files, texts) {
  const occurrences = [];
  const classRe = /\/\[([^\]\n]*)\]\/[a-z]*/g;
  for (const file of files) {
    const lines = texts.get(file).split("\n");
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(classRe)) {
        const { ranges, singles } = parseClass(m[1]);
        const touches = ranges.some(([a, b]) => inFoldUniverse(a) || inFoldUniverse(b))
          || singles.some(inFoldUniverse);
        if (!touches) continue;
        const nameMatch = /(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)\s*(?:=|\()/.exec(line.slice(0, m.index));
        const found = ranges.map(rangeName);
        const canonicalNames = FOLD_RANGES.map(rangeName);
        const invalid = ranges.filter(([a, b]) => a > b);
        const wrong = ranges.filter(([a, b]) => a <= b && !canonicalNames.includes(rangeName([a, b])));
        const missing = canonicalNames.filter((n) => !found.includes(n));
        let verdict;
        if (invalid.length) verdict = "invalid-range";
        else if (wrong.length || singles.some(inFoldUniverse)) verdict = "wrong-range";
        else if (missing.length) verdict = "partial";
        else verdict = "exact";
        /* Fold base constants in the following lines, recorded for
         * the defect seat; the regex ranges are the gated half. */
        const near = lines.slice(idx, idx + 8).join("\n");
        const bases = [...near.matchAll(/0x[0-9a-fA-F]+/g)].map((x) => x[0].toLowerCase());
        occurrences.push({
          file,
          line: idx + 1,
          name: nameMatch ? nameMatch[1] : "anonymous",
          ranges: found,
          verdict,
          ...(missing.length ? { missingRanges: missing } : {}),
          ...(invalid.length ? { invalidRanges: invalid.map(rangeName) } : {}),
          ...(wrong.length ? { wrongRanges: wrong.map(rangeName) } : {}),
          basesFound: [...new Set(bases)].sort(),
        });
      }
    });
  }
  return occurrences;
}

/* ---------- banned formatters (NUM-01) ---------- */

const BANNED = [
  { pattern: "Intl.NumberFormat", re: /\bnew\s+Intl\.NumberFormat\s*\(|\bIntl\.NumberFormat\s*\(/ },
  { pattern: "toLocaleString", re: /\.toLocaleString\s*\(/ },
  { pattern: "toLocaleDateString", re: /\.toLocaleDateString\s*\(/ },
  { pattern: "en-BD literal", re: /["']en-BD["']/ },
];

function bannedScan(files, texts) {
  const hits = [];
  for (const file of files) {
    texts.get(file).split("\n").forEach((line, idx) => {
      for (const { pattern, re } of BANNED) {
        if (re.test(line)) hits.push({ file, line: idx + 1, pattern, text: line.trim() });
      }
    });
  }
  return hits;
}

/* ---------- section 10 vectors against the canonical logic ---------- */

function loadCanonical(canonical) {
  let docLang = null;
  const context = vm.createContext({
    document: { documentElement: { getAttribute: () => docLang } },
  });
  const source = bodyText(canonical["bz-num"].body) + bodyText(canonical["bz-date"].body)
    + ";({ BZ_BENG, bzDig, bzGroup, bzMoney, bzCount, bzPct, bzFold, bzLocale, bzSys,"
    + " bzWeekday, bzCivil, bzDate, bzTime });";
  const api = vm.runInContext(source, context, { filename: "canonical-snippet-from-spec.js" });
  return { api, setDocLang: (v) => { docLang = v; } };
}

function runVectors(canonical) {
  const { api, setDocLang } = loadCanonical(canonical);
  const groups = {};
  const failures = [];
  const check = (group, label, actual, expected) => {
    groups[group] ??= { run: 0, passed: 0 };
    groups[group].run++;
    if (actual === expected) groups[group].passed++;
    else failures.push({ group, vector: label, expected: String(expected), actual: String(actual) });
  };

  /* 10.1 money: poisha, latn, beng, latn column-decimals. The
   * taka prefix is span markup around the figure (section 6.2),
   * never part of the formatted string, so figures are compared. */
  const money = [
    [0, "0", "০", "0.00"], [1, "0.01", "০.০১", "0.01"],
    [75, "0.75", "০.৭৫", "0.75"], [99, "0.99", "০.৯৯", "0.99"],
    [100, "1", "১", "1.00"], [101, "1.01", "১.০১", "1.01"],
    [99900, "999", "৯৯৯", "999.00"], [100000, "1,000", "১,০০০", "1,000.00"],
    [125000, "1,250", "১,২৫০", "1,250.00"], [125050, "1,250.50", "১,২৫০.৫০", "1,250.50"],
    [9999900, "99,999", "৯৯,৯৯৯", "99,999.00"],
    [10000000, "1,00,000", "১,০০,০০০", "1,00,000.00"],
    [12499900, "1,24,999", "১,২৪,৯৯৯", "1,24,999.00"],
    [12499950, "1,24,999.50", "১,২৪,৯৯৯.৫০", "1,24,999.50"],
    [123456789, "12,34,567.89", "১২,৩৪,৫৬৭.৮৯", "12,34,567.89"],
    [1000000000, "1,00,00,000", "১,০০,০০,০০০", "1,00,00,000.00"],
  ];
  for (const [poisha, latn, beng, col] of money) {
    check("money-10.1", `bzMoney(${poisha}, latn)`, api.bzMoney(poisha, "latn"), latn);
    check("money-10.1", `bzMoney(${poisha}, beng)`, api.bzMoney(poisha, "beng"), beng);
    check("money-10.1", `bzMoney(${poisha}, latn, column-decimals)`, api.bzMoney(poisha, "latn", true), col);
  }

  /* 10.2 percent arithmetic (floored, capped) and counts. Chip
   * suppression and the badge cap are component presentation. */
  const pct = [[160000, 125000, 21], [10000, 9600, 4], [10000, 9950, 0],
    [100000, 500, 99], [100000, 100000, 0]];
  for (const [ref, amt, expected] of pct) {
    check("percent-10.2", `bzPct(${ref}, ${amt})`, api.bzPct(ref, amt), expected);
    check("percent-10.2", `bzDig(bzPct(${ref}, ${amt}), beng)`,
      api.bzDig(api.bzPct(ref, amt), "beng"), api.bzDig(expected, "beng"));
  }
  const counts = [[999, "999", "৯৯৯"], [1000, "1,000", "১,০০০"],
    [123456, "1,23,456", "১,২৩,৪৫৬"], [100000, "1,00,000", "১,০০,০০০"]];
  for (const [n, latn, beng] of counts) {
    check("counts-10.2", `bzCount(${n}, latn)`, api.bzCount(n, "latn"), latn);
    check("counts-10.2", `bzCount(${n}, beng)`, api.bzCount(n, "beng"), beng);
  }
  check("counts-10.2", "badge 99 latn", api.bzDig(99, "latn"), "99");
  check("counts-10.2", "badge 99 beng", api.bzDig(99, "beng"), "৯৯");
  check("counts-10.2", "rating 4.5 latn", api.bzDig("4.5", "latn"), "4.5");
  check("counts-10.2", "rating 4.5 beng", api.bzDig("4.5", "beng"), "৪.৫");
  check("counts-10.2", "countdown segments beng", api.bzDig("04:09:05", "beng"), "০৪:০৯:০৫");
  check("counts-10.2", "year 2026 latn ungrouped", api.bzDig(2026, "latn"), "2026");
  check("counts-10.2", "year 2026 beng ungrouped", api.bzDig(2026, "beng"), "২০২৬");

  /* 10.3 locale resolution chain and numerals matrix. */
  const localeRows = [
    ["bn", "en", null, "bn"], [null, "bn", null, "bn"], [null, null, "bn", "bn"],
    [null, null, null, "en"], ["bn-BD", "en", null, "bn"], ["BN_bd", "en", null, "bn"],
    ["en-BD", "bn", null, "en"], ["fr", "bn", null, "bn"], ["", null, null, "en"],
  ];
  for (const [locale, ancestor, doc, expected] of localeRows) {
    setDocLang(doc);
    const el = {
      getAttribute: (n) => (n === "locale" ? locale : null),
      closest: () => (ancestor ? { getAttribute: () => ancestor } : null),
    };
    check("locale-10.3",
      `locale=${locale} ancestor=${ancestor} document=${doc}`,
      api.bzLocale(el), expected);
  }
  setDocLang(null);
  const sysRows = [
    ["en", null, "latn", "latn", "latn"], ["bn", null, "latn", "beng", "latn"],
    ["bn", "latn", "latn", "latn", "latn"], ["bn", "beng", "beng", "beng", "latn"],
    ["en", "beng", "beng", "beng", "latn"], ["en", "invalid", "latn", "latn", "latn"],
  ];
  for (const [locale, numerals, m, p, c] of sysRows) {
    const el = { getAttribute: (n) => (n === "numerals" ? numerals : null) };
    check("numerals-10.3", `${locale}/${numerals} class M`, api.bzSys(el, "M", locale), m);
    check("numerals-10.3", `${locale}/${numerals} class P`, api.bzSys(el, "P", locale), p);
    check("numerals-10.3", `${locale}/${numerals} class C`, api.bzSys(el, "C", locale), c);
  }

  /* 10.4 input folding: bzFold folds digits only; grouping,
   * regrouping, and emission shaping are field logic. */
  const folds = [
    ["১২৩৪৫৬", "123456"], ["১2৩৪৫৬", "123456"],
    ["০১৭১২৩৪৫৬৭৮", "01712345678"], ["+৮৮০ ১৭১২-৩৪৫৬৭৮", "+880 1712-345678"],
    ["১২১২", "1212"], ["১,০০০", "1,000"], ["১,২৪,৯৯৯.৫০", "1,24,999.50"],
  ];
  for (const [typed, expected] of folds) {
    check("folding-10.4", `bzFold(${typed})`, api.bzFold(typed), expected);
  }
  for (const [a] of FOLD_RANGES) {
    const digits = Array.from({ length: 10 }, (_, d) => String.fromCodePoint(a + d)).join("");
    check("folding-10.4", `bzFold full range ${rangeName([a, a + 9])}`, api.bzFold(digits), "0123456789");
  }
  check("folding-10.4", "bzFold leaves non-digits", api.bzFold("aZ +-.:"), "aZ +-.:");
  check("folding-10.4", "bzFold leaves U+FF1A fullwidth colon",
    api.bzFold(String.fromCodePoint(0xff1a)), String.fromCodePoint(0xff1a));
  check("folding-10.4", "bzFold leaves U+066A arabic percent sign",
    api.bzFold(String.fromCodePoint(0x066a)), String.fromCodePoint(0x066a));

  /* 10.5 dates and times. Range compression, year-omission
   * decisions, gloss, and rejection are component logic; the
   * snippet renders one civil date or time at a time. */
  const date = (y, m, d, locale, sys, long, omit) => api.bzDate(y, m, d, locale, sys, long, omit);
  check("dates-10.5", "2026-01-08 compact en", date(2026, 1, 8, "en", "latn"), "Thu 8 Jan 2026");
  check("dates-10.5", "2026-01-08 compact bn", date(2026, 1, 8, "bn", "beng"), "বৃহস্পতি ৮ জানু ২০২৬");
  check("dates-10.5", "2026-01-08 omit-year en", date(2026, 1, 8, "en", "latn", false, true), "Thu 8 Jan");
  check("dates-10.5", "2026-01-08 omit-year bn", date(2026, 1, 8, "bn", "beng", false, true), "বৃহস্পতি ৮ জানু");
  check("dates-10.5", "2026-01-08 long en", date(2026, 1, 8, "en", "latn", true), "Thursday 8 January 2026");
  check("dates-10.5", "2026-01-08 long bn", date(2026, 1, 8, "bn", "beng", true), "বৃহস্পতিবার ৮ জানুয়ারি ২০২৬");
  check("dates-10.5", "2024-02-29 compact en", date(2024, 2, 29, "en", "latn"), "Thu 29 Feb 2024");
  check("dates-10.5", "2024-02-29 compact bn", date(2024, 2, 29, "bn", "beng"), "বৃহস্পতি ২৯ ফেব্রু ২০২৪");
  check("dates-10.5", "range end 2026-01-10 en", date(2026, 1, 10, "en", "latn"), "Sat 10 Jan 2026");
  check("dates-10.5", "range start 2025-12-30 en", date(2025, 12, 30, "en", "latn"), "Tue 30 Dec 2025");
  check("dates-10.5", "range end 2026-01-02 bn", date(2026, 1, 2, "bn", "beng"), "শুক্র ২ জানু ২০২৬");
  const instant = (iso, locale, sys) => {
    const p = api.bzCivil(iso);
    return api.bzDate(p.year, p.month, p.day, locale, sys) + ", " + api.bzTime(p.hour, p.minute, locale, sys);
  };
  check("dates-10.5", "instant 2026-01-06T16:00:00+06:00 en",
    instant("2026-01-06T16:00:00+06:00", "en", "latn"), "Tue 6 Jan 2026, 4:00 pm");
  check("dates-10.5", "instant 2026-01-06T16:00:00+06:00 bn",
    instant("2026-01-06T16:00:00+06:00", "bn", "beng"), "মঙ্গল ৬ জানু ২০২৬, বিকাল ৪:০০");
  check("dates-10.5", "instant 2026-01-07T19:30:00Z en (UTC crossing)",
    instant("2026-01-07T19:30:00Z", "en", "latn"), "Thu 8 Jan 2026, 1:30 am");
  check("dates-10.5", "instant 2026-01-07T19:30:00Z bn (UTC crossing)",
    instant("2026-01-07T19:30:00Z", "bn", "beng"), "বৃহস্পতি ৮ জানু ২০২৬, রাত ১:৩০");
  check("dates-10.5", "instant 2026-12-31T23:59:00+06:00 en",
    instant("2026-12-31T23:59:00+06:00", "en", "latn"), "Thu 31 Dec 2026, 11:59 pm");
  check("dates-10.5", "instant 2026-12-31T23:59:00+06:00 bn",
    instant("2026-12-31T23:59:00+06:00", "bn", "beng"), "বৃহস্পতি ৩১ ডিসে ২০২৬, রাত ১১:৫৯");
  check("dates-10.5", "noon en", api.bzTime(12, 0, "en", "latn"), "12:00 pm");
  check("dates-10.5", "noon bn", api.bzTime(12, 0, "bn", "beng"), "দুপুর ১২:০০");
  check("dates-10.5", "midnight en", api.bzTime(0, 0, "en", "latn"), "12:00 am");
  check("dates-10.5", "midnight bn", api.bzTime(0, 0, "bn", "beng"), "রাত ১২:০০");
  /* Bangla period bands, section 9.3 boundaries. */
  const bands = [[3, "রাত"], [4, "ভোর"], [6, "সকাল"], [12, "দুপুর"],
    [15, "বিকাল"], [18, "সন্ধ্যা"], [20, "রাত"]];
  for (const [hour, period] of bands) {
    check("dates-9.3-bands", `bzTime(${hour}, 0, bn) period`,
      api.bzTime(hour, 0, "bn", "beng").split(" ")[0], period);
  }
  /* All seven weekdays derive from the civil date (NUM-09):
   * 2026-01-04 is a Sunday. */
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  weekdays.forEach((name, i) => {
    check("dates-10.5", `weekday 2026-01-${String(4 + i).padStart(2, "0")}`,
      date(2026, 1, 4 + i, "en", "latn").split(" ")[0], name);
  });

  const notRun = [
    { vector: "10.1 accessible-name column", reason: "spoken template is component markup, no snippet function renders it" },
    { vector: "10.2 chip suppression below 5, floored 0 unprinted, no-discount state", reason: "price-tag presentation gates around bzPct" },
    { vector: "10.2 badge cap 99+ with exact spoken count", reason: "badge presentation around bzDig" },
    { vector: "10.2 countdown day word and segment boxes", reason: "countdown component template; segment digits checked" },
    { vector: "10.4 phone regrouping and E.164 emission, quantity/amount commit shaping", reason: "field logic around bzFold; digit folding checked" },
    { vector: "10.4 amount fraction and sign validation, search free text, ASCII-only attributes", reason: "field and attribute validation, never snippet behaviour" },
    { vector: "10.5 range compression, year-omission decision, relative gloss", reason: "surface logic around bzDate; single-date rendering checked" },
    { vector: "10.5 naive datetime and impossible date rejection", reason: "component input validation; bzCivil assumes a valid instant" },
    { vector: "10.5 (Asia/Dhaka) deadline suffix", reason: "surface-owned suffix around the rendered date-time" },
  ];
  const run = Object.values(groups).reduce((s, g) => s + g.run, 0);
  const passed = Object.values(groups).reduce((s, g) => s + g.passed, 0);
  return { groups, run, passed, failed: run - passed, failures, notRun };
}

/* ---------- money and grouping invariants ---------- */

function runInvariants(canonical) {
  const { api } = loadCanonical(canonical);
  const failures = [];
  let run = 0;
  const ok = (label, cond, detail) => {
    run++;
    if (!cond) failures.push({ invariant: label, detail: String(detail) });
  };
  const lakh = /^(0|[1-9]\d{0,2}(,\d{2})*,\d{3}|[1-9]\d{0,2})$/;
  const samples = [0, 1, 5, 50, 99, 100, 101, 199, 99900, 100000, 125050,
    9999900, 10000000, 12499950, 123456789, 1000000000, 9876543210987,
    Number.MAX_SAFE_INTEGER];
  for (const poisha of samples) {
    const latn = api.bzMoney(poisha, "latn");
    const beng = api.bzMoney(poisha, "beng");
    const col = api.bzMoney(poisha, "latn", true);
    const rest = poisha % 100;
    ok(`bzMoney(${poisha}) figure carries no space or taka glyph`,
      !/[\s\u09F3]/.test(latn) && !/[\s\u09F3]/.test(beng), latn);
    ok(`bzMoney(${poisha}) whole taka no decimals, poisha exactly two`,
      rest === 0 ? !latn.includes(".") : /\.\d{2}$/.test(latn), latn);
    ok(`bzMoney(${poisha}) column-decimals always two decimals`,
      /\.\d{2}$/.test(col), col);
    ok(`bzMoney(${poisha}) lakh grouping`, lakh.test(latn.split(".")[0]), latn);
    ok(`bzMoney(${poisha}) beng is digit-mapped latn`, beng === api.bzDig(latn, "beng"), beng);
    const [takaDigits, poishaDigits = "00"] = latn.replace(/,/g, "").split(".");
    ok(`bzMoney(${poisha}) value round-trips`,
      BigInt(takaDigits) * 100n + BigInt(poishaDigits.padEnd(2, "0")) === BigInt(poisha), latn);
  }
  const counts = [0, 9, 99, 999, 1000, 9999, 99999, 100000, 124999, 1234567, 10000000, 987654321];
  for (const n of counts) {
    const grouped = api.bzGroup(n);
    ok(`bzGroup(${n}) lakh grouping`, lakh.test(grouped), grouped);
    ok(`bzGroup(${n}) digits preserved`, grouped.replace(/,/g, "") === String(n), grouped);
  }
  const pctPairs = [[160000, 125000], [10000, 9600], [10000, 9950], [100000, 500],
    [999999999, 1], [123456789, 98765432], [3, 2], [7, 1], [100, 99]];
  for (const [ref, amt] of pctPairs) {
    const pct = api.bzPct(ref, amt);
    const exact = (BigInt(ref) - BigInt(amt)) * 100n;
    ok(`bzPct(${ref}, ${amt}) floored, capped at 99, never overstates`,
      Number.isInteger(pct) && pct >= 0 && pct <= 99
        && BigInt(pct) * BigInt(ref) <= exact
        && (pct === 99 || exact < BigInt(pct + 1) * BigInt(ref)),
      pct);
  }
  return { run, passed: run - failures.length, failed: failures.length, failures };
}

/* ---------- assemble ---------- */

function build() {
  const canonical = canonicalBlocks();
  const files = scanFiles();
  const texts = new Map(files.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
  const carriers = [];
  const nonCarriers = [];
  const structural = [];
  for (const file of files) {
    const copies = extractBlocks(texts.get(file).split("\n"));
    if (!copies.length) {
      if (file.startsWith("components/")) {
        nonCarriers.push({
          file,
          finding: file === LEGACY_NON_CARRIER
            ? "legacy pre-redesign component, no bz-num block; named non-carrier, never silently passed"
            : "no bz-num block found; owning spec decides whether it renders a number and must carry the pattern",
        });
      }
      continue;
    }
    const entry = { file, blocks: {} };
    for (const block of BLOCKS) {
      const ofBlock = copies.filter((c) => c.block === block.name);
      if (ofBlock.length > 1) structural.push({ file, problem: `duplicate ${block.name} block (${ofBlock.length} copies)` });
      entry.blocks[block.name] = ofBlock.length
        ? compareBlock(ofBlock[0], canonical[block.name])
        : null;
    }
    if (entry.blocks["bz-date"] && !entry.blocks["bz-num"]) {
      structural.push({ file, problem: "bz-date without bz-num (spec 9.5: date block assumes bzDig)" });
    }
    carriers.push(entry);
  }
  const fold = foldAudit(files, texts);
  const banned = bannedScan(files, texts);
  const vectors = runVectors(canonical);
  const invariants = runInvariants(canonical);

  const countStatus = (block, status) =>
    carriers.filter((c) => c.blocks[block]?.status === status).length;
  const summary = {
    filesScanned: files.length,
    componentFiles: files.filter((f) => f.startsWith("components/")).length,
    showcaseFiles: files.filter((f) => f.startsWith("showcase/") || f === "index.html").length,
    bzNumCarriers: carriers.filter((c) => c.blocks["bz-num"]).length,
    bzNumMatch: countStatus("bz-num", "match"),
    bzNumDrift: countStatus("bz-num", "drift"),
    bzNumUnclosed: countStatus("bz-num", "unclosed"),
    bzDateCarriers: carriers.filter((c) => c.blocks["bz-date"]).length,
    bzDateMatch: countStatus("bz-date", "match"),
    bzDateDrift: countStatus("bz-date", "drift"),
    showcaseCarriers: carriers.filter((c) => !c.file.startsWith("components/")).length,
    nonCarrierComponents: nonCarriers.length,
    foldOccurrences: fold.length,
    foldExact: fold.filter((f) => f.verdict === "exact").length,
    foldPartial: fold.filter((f) => f.verdict === "partial").length,
    foldWrongOrInvalid: fold.filter((f) => f.verdict === "wrong-range" || f.verdict === "invalid-range").length,
    bannedFormatters: banned.length,
    vectorsRun: vectors.run,
    vectorsPassed: vectors.passed,
    vectorsFailed: vectors.failed,
    invariantsRun: invariants.run,
    invariantsPassed: invariants.passed,
    invariantsFailed: invariants.failed,
  };

  const deviations = [];
  for (const c of carriers) {
    for (const block of BLOCKS) {
      const b = c.blocks[block.name];
      if (b && b.status !== "match") {
        deviations.push(`${c.file}: ${block.name} ${b.status} (marker ${b.marker}`
          + (b.missingDeclarations?.length ? `, missing ${b.missingDeclarations.join(", ")}` : "")
          + (b.alteredDeclarations?.length ? `, altered ${b.alteredDeclarations.join(", ")}` : "")
          + "); spec 8.1 forbids partial adoption, defect seat owns the fix");
      }
    }
  }
  for (const s of structural) deviations.push(`${s.file}: ${s.problem}`);
  for (const f of fold) {
    if (f.verdict === "partial" && f.name !== "bzFold") {
      deviations.push(`${f.file}:${f.line}: ${f.name} fold regex covers ${f.ranges.join(", ")} only, `
        + `missing ${f.missingRanges.join(", ")}; digit fields must fold all four ranges (spec 7.2), `
        + "search normalisation is the sanctioned partial case (spec 7.1), owning seat decides");
    }
    if (f.verdict === "wrong-range" || f.verdict === "invalid-range" || (f.verdict === "partial" && f.name === "bzFold")) {
      deviations.push(`${f.file}:${f.line}: ${f.name} fold regex ${f.verdict} `
        + `(${f.ranges.join(", ")}); ruling R-04, defect seat owns the fix`);
    }
  }
  for (const b of banned) {
    deviations.push(`${b.file}:${b.line}: banned formatter ${b.pattern} (NUM-01), defect seat owns the fix`);
  }
  for (const n of nonCarriers) deviations.push(`${n.file}: ${n.finding}`);
  if (!summary.showcaseCarriers) {
    deviations.push("showcase: no bz-num/bz-date carrier found; spec 8 requires the amount "
      + "explorer to carry the same copied snippet, never a second formatter");
  }

  const manifest = {
    schema: "bazaarui-numerals-manifest/1",
    generatedBy: "tools/numerals-check.mjs",
    spec: [
      SPEC + " (sections 5 classes M/P/C, 6 lakh grouping and money, 7.2 digit fold, 8.1 bz-num v1, 8.3 hash check, 9.5 bz-date v1, 10 test vectors, NUM-01)",
      "docs/redesign/apply-rulings.md R-04 (digit-fold regex audit; fullwidth range U+FF10-U+FF19)",
    ],
    about: "Replication inventory for the bz-num v1 / bz-date v1 snippets: canonical hashes parsed "
      + "from the spec, every carrier copy hashed byte-for-byte, every digit-fold regex range "
      + "audited, and the section 10 vectors run against the canonical logic in isolation. "
      + "Drift is reported for defect seats; this tool never edits a carrier.",
    hashDefinition: "SHA-256 of the bytes between the opening and closing marker lines, exclusive, "
      + "LF line endings, UTF-8 (body lines joined with LF plus a trailing LF)",
    canonical: Object.fromEntries(BLOCKS.map((b) => [b.name, {
      version: canonical[b.name].version,
      openMarker: canonical[b.name].openMarker,
      closeMarker: canonical[b.name].closeMarker,
      lines: canonical[b.name].lines,
      bytes: canonical[b.name].bytes,
      sha256: canonical[b.name].sha256,
      declarations: canonical[b.name].declarations,
    }])),
    summary,
    carriers,
    nonCarriers,
    structuralProblems: structural,
    foldAudit: fold,
    bannedFormatters: banned,
    vectors: {
      groups: vectors.groups,
      run: vectors.run,
      passed: vectors.passed,
      failed: vectors.failed,
      failures: vectors.failures,
      notRunComponentOwned: vectors.notRun,
    },
    invariants,
    deviations,
  };
  return { manifest, summary, carriers, fold, banned, vectors, invariants, structural };
}

function gateFailures(result) {
  const failures = [];
  for (const c of result.carriers) {
    for (const block of BLOCKS) {
      const b = c.blocks[block.name];
      if (b && b.status !== "match") failures.push(`${c.file}: ${block.name} ${b.status}`);
    }
  }
  for (const s of result.structural) failures.push(`${s.file}: ${s.problem}`);
  for (const f of result.fold) {
    if (f.verdict === "wrong-range" || f.verdict === "invalid-range"
      || (f.verdict === "partial" && f.name === "bzFold")) {
      failures.push(`${f.file}:${f.line}: ${f.name} fold regex ${f.verdict}`);
    }
  }
  for (const b of result.banned) failures.push(`${b.file}:${b.line}: banned formatter ${b.pattern}`);
  if (result.vectors.failed) failures.push(`vectors failed: ${result.vectors.failed}/${result.vectors.run}`);
  if (result.invariants.failed) failures.push(`invariants failed: ${result.invariants.failed}/${result.invariants.run}`);
  return failures;
}

function report(result, mode) {
  const s = result.summary;
  console.log(`numerals-check (${mode}): scanned ${s.filesScanned} files `
    + `(${s.componentFiles} components, ${s.showcaseFiles} showcase)`);
  console.log(`bz-num v1 carriers ${s.bzNumCarriers}: match ${s.bzNumMatch}, drift ${s.bzNumDrift}, unclosed ${s.bzNumUnclosed}`);
  console.log(`bz-date v1 carriers ${s.bzDateCarriers}: match ${s.bzDateMatch}, drift ${s.bzDateDrift}`);
  console.log(`showcase carriers ${s.showcaseCarriers}; non-carrier components ${s.nonCarrierComponents}`);
  console.log(`fold regexes ${s.foldOccurrences}: exact ${s.foldExact}, partial ${s.foldPartial}, wrong/invalid ${s.foldWrongOrInvalid}`);
  console.log(`banned formatters ${s.bannedFormatters}`);
  console.log(`vectors ${s.vectorsPassed}/${s.vectorsRun} passed; invariants ${s.invariantsPassed}/${s.invariantsRun} passed`);
  for (const d of result.manifest.deviations) console.log("deviation: " + d);
}

const args = process.argv.slice(2);
const usage = "usage: node tools/numerals-check.mjs [--write | --check | --help]";
if (args.includes("--help") || args.includes("-h")) {
  console.log(usage);
  console.log("default and --write regenerate manifest/numerals.json; --check writes nothing and exits 1 on drift");
  process.exit(args.length === 1 ? 0 : 2);
}
const known = new Set(["--write", "--check"]);
if (args.some((a) => !known.has(a)) || (args.includes("--write") && args.includes("--check")) || args.length > 1) {
  console.error(usage);
  process.exit(2);
}

const result = build();
const rendered = JSON.stringify(result.manifest, null, 1) + "\n";

if (args.includes("--check")) {
  report(result, "check");
  const failures = gateFailures(result);
  const manifestPath = join(ROOT, MANIFEST);
  if (!existsSync(manifestPath)) failures.push(MANIFEST + " missing (stale)");
  else if (readFileSync(manifestPath, "utf8") !== rendered) failures.push(MANIFEST + " stale; regenerate with node tools/numerals-check.mjs");
  if (failures.length) {
    for (const f of failures) console.error("FAIL: " + f);
    console.error(`numerals-check: ${failures.length} gate failure(s)`);
    process.exit(1);
  }
  console.log("numerals-check: clean");
  process.exit(0);
}

writeFileSync(join(ROOT, MANIFEST), rendered);
report(result, "write");
console.log(`wrote ${MANIFEST} (${Buffer.byteLength(rendered, "utf8")} bytes)`);
const failures = gateFailures(result);
if (failures.length) {
  console.log(`note: ${failures.length} gate failure(s) recorded; --check exits 1 until defect seats fix the carriers`);
}
process.exit(0);
