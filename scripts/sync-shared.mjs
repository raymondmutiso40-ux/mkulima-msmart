// Copies packages/shared/src (excluding tests) into frontend/src/vendor/shared so the
// frontend can be built on its own (e.g. PrimeCloud with Build Root = frontend, npm).
// packages/shared stays the single source of truth: edit it there, then run
//   pnpm sync:shared
// `node scripts/sync-shared.mjs --check` exits 1 if the copy is out of date.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'packages/shared/src');
const dest = join(root, 'frontend/src/vendor/shared');
const header =
  '// GENERATED from packages/shared/src by scripts/sync-shared.mjs — do not edit here.\n' +
  '// Edit packages/shared/src and run `pnpm sync:shared`.\n';

export function expectedFiles() {
  const files = new Map();
  for (const name of readdirSync(src).sort()) {
    if (!name.endsWith('.ts') || name.endsWith('.test.ts')) continue;
    files.set(name, header + readFileSync(join(src, name), 'utf8').replace(/\r\n/g, '\n'));
  }
  return files;
}

export function staleFiles() {
  const expected = expectedFiles();
  const problems = [];
  const actual = existsSync(dest) ? readdirSync(dest).filter((n) => n.endsWith('.ts')) : [];
  for (const [name, content] of expected) {
    const p = join(dest, name);
    if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== content) problems.push(name);
  }
  for (const name of actual) if (!expected.has(name)) problems.push(`${name} (extra)`);
  return problems;
}

function write() {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const [name, content] of expectedFiles()) writeFileSync(join(dest, name), content);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) {
    const stale = staleFiles();
    if (stale.length) {
      console.error(`frontend/src/vendor/shared is out of date (${stale.join(', ')}). Run: pnpm sync:shared`);
      process.exit(1);
    }
    console.log('frontend/src/vendor/shared is in sync with packages/shared/src');
  } else {
    write();
    console.log('Synced packages/shared/src -> frontend/src/vendor/shared');
  }
}
