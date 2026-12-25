// One copy of each file. A browser that is asked for `state.js?v=19` by one file
// and `state.js?v=20` by another loads it twice, and what one of them remembers
// the other has never heard of. (Found 25 December 2026, in the trade.)
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('..', import.meta.url)), asked = new Map();
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(d => (['vendor', 'node_modules', 'test', 'tools'].includes(d.name) ? [] : d.isDirectory() ? files(join(dir, d.name)) : /\.(js|html)$/.test(d.name) ? [join(dir, d.name)] : []));
for (const file of files(web)) {
  for (const [, path, v] of readFileSync(file, 'utf8').matchAll(/["'](\.{0,2}\/?[\w\-./]+\.js)\?v=(\d+)["']/g)) {
    const at = relative(web, normalize(join(dirname(file), path)));
    if (!asked.has(at)) asked.set(at, new Map());
    const by = asked.get(at); by.set(v, [...(by.get(v) ?? []), relative(web, file)]);
  }
}
const twice = [...asked].filter(([, by]) => by.size > 1).map(([at, by]) => `${at}: ${[...by].map(([v, from]) => `${v} (${from.slice(0, 3).join(', ')})`).join(' and ')}`);
if (asked.size < 40) throw Error(`only ${asked.size} files found: this check is reading the wrong folder`);
if (twice.length) throw Error(`loaded twice:\n  ${twice.join('\n  ')}`);
console.log(`one copy of each: ${asked.size} files`);
