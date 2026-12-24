/**
 * BazaarUI repository validator.
 *
 * Run in CI as:
 *   node --experimental-vm-modules tools/validate.mjs
 *
 * Checks (every failure names the offending file):
 *   1. Every components/*.js parses as an ES module (parse only, the
 *      module is never executed).
 *   2. Each component file contains exactly one customElements.define
 *      call, registering the tag "bz-" + file basename.
 *   3. No component file imports anything — one file per component,
 *      zero dependencies, is the whole point of the library.
 *   4. Every component appears in showcase/registry.js (tag and file
 *      name) and in README.md (tag).
 *   5. Every local src/href referenced by index.html exists on disk.
 *   6. Registry entry count equals the components directory count.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function fail(file, message) {
  failures.push(`${file}: ${message}`);
}

function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

// ---------------------------------------------------------------- components
const componentFiles = readdirSync(join(root, 'components'))
  .filter((name) => name.endsWith('.js'))
  .sort();

if (componentFiles.length === 0) {
  fail('components/', 'no component files found');
}

for (const file of componentFiles) {
  const relative = `components/${file}`;
  const source = read(relative);
  const expectedTag = `bz-${file.slice(0, -'.js'.length)}`;

  // 1. Parses as an ES module (never executed).
  try {
    new vm.SourceTextModule(source, { identifier: relative });
  } catch (error) {
    fail(relative, `does not parse as an ES module — ${error.message}`);
    continue;
  }

  // 2. Exactly one define, with the tag matching the file name.
  const defines = [...source.matchAll(/customElements\.define\(\s*(['"`])([^'"`]+)\1/g)];
  if (defines.length !== 1) {
    fail(relative, `expected exactly one customElements.define call, found ${defines.length}`);
  } else if (defines[0][2] !== expectedTag) {
    fail(relative, `registers "${defines[0][2]}" but the file name requires "${expectedTag}"`);
  }

  // 3. No imports of any kind.
  if (/^\s*import\s/m.test(source) || /\bimport\s*\(/.test(source)) {
    fail(relative, 'contains an import — components must be single-file with zero dependencies');
  }
}

// ------------------------------------------------------------------- registry
const registrySource = read('showcase/registry.js');
const registryTags = [...registrySource.matchAll(/tag:\s*'([^']+)'/g)].map((m) => m[1]);

for (const file of componentFiles) {
  const tag = `bz-${file.slice(0, -'.js'.length)}`;
  if (!registrySource.includes(`'${tag}'`)) {
    fail('showcase/registry.js', `missing entry for ${tag} (components/${file})`);
  }
  if (!registrySource.includes(`'${file}'`)) {
    fail('showcase/registry.js', `missing file name "${file}" for ${tag}`);
  }
}

// 6. Registry count equals components directory count.
if (registryTags.length !== componentFiles.length) {
  fail(
    'showcase/registry.js',
    `registry lists ${registryTags.length} components but components/ contains ${componentFiles.length} files`,
  );
}
const duplicateTags = registryTags.filter((tag, i) => registryTags.indexOf(tag) !== i);
for (const tag of new Set(duplicateTags)) {
  fail('showcase/registry.js', `duplicate registry entry for ${tag}`);
}

// --------------------------------------------------------------------- README
const readme = read('README.md');
for (const file of componentFiles) {
  const tag = `bz-${file.slice(0, -'.js'.length)}`;
  if (!readme.includes(tag)) {
    fail('README.md', `missing component tag ${tag}`);
  }
}

// ------------------------------------------------------------------ index.html
const indexHtml = read('index.html');
const references = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
let localReferences = 0;
for (const reference of references) {
  if (/^(?:https?:|data:|mailto:|#)/.test(reference)) continue;
  const path = reference.split('#')[0].split('?')[0];
  if (!path) continue;
  localReferences += 1;
  if (!existsSync(join(root, path))) {
    fail('index.html', `references missing local file "${reference}"`);
  }
}

// ---------------------------------------------------------------------- report
if (failures.length) {
  console.error(`BazaarUI validation failed with ${failures.length} problem(s):\n`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log('BazaarUI validation passed:');
console.log(`  components parsed as ES modules : ${componentFiles.length}`);
console.log(`  registry entries                : ${registryTags.length}`);
console.log(`  local references in index.html  : ${localReferences} (all exist)`);
console.log('  single-file rule                : no imports, one define per component');
