// The arcade serves the game one folder flatter than this repository does (web/tools/build-hub-cabinet.mjs). Build that
// copy, and follow every relative path its modules name: v4.125 nearly went out with pictures that pointed past its door.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(mkdtempSync(join(tmpdir(), 'cabinet-')), 'piritori');
try {
  execFileSync(process.execPath, [fileURLToPath(new URL('../tools/build-hub-cabinet.mjs', import.meta.url)), out], { stdio: ['ignore', 'ignore', 'inherit'] });
  const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : /\.m?js$/.test(n) ? [p] : []; });
  let paths = 0;
  for (const file of walk(join(out, 'js'))) for (const [, , path] of readFileSync(file, 'utf8').matchAll(/(['"`])((?:\.\.\/)+[^'"`\s]*)\1/g)) {
    const [bare] = path.split(/[?$]/), to = resolve(dirname(file), bare), at = relative(out, to), name = `${relative(out, file)}: ${path}`; paths += 1;
    if (/^(\.\.\/)+hub\//.test(path)) continue;   // the arcade's own button
    assert(!at.startsWith('..'), `${name} points past the cabinet`);
    assert(existsSync(bare.endsWith('/') || !path.includes('${') ? to : dirname(to)), `${name} is not in the cabinet`);
  }
  assert(paths > 30, `only ${paths} paths were found`);
  console.log(`hub cabinet: ${paths} paths, all inside it`);
} finally { rmSync(dirname(out), { recursive: true, force: true }); }
