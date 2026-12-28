// Packs what a fight downloads (web/fight-module/packed.js unpacks it).
//   node web/tools/pack-fight.mjs           writes the .gz beside each .glb
//   node web/tools/pack-fight.mjs --check   says which are missing or out of date
// The two painted surfaces are packed as pictures: the .png is the original and
// the .webp is what the web loads (1024 wide, the most any phone was given of it).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const models = () => [join(ROOT, 'web/crew-run/assets/kallio-kit-v02.glb'), ...readdirSync(join(ROOT, 'art/v3/fight3d')).filter(f => f.endsWith('.glb')).map(f => join(ROOT, 'art/v3/fight3d', f))];
export function stale() { return models().filter(f => !existsSync(f + '.gz') || !gunzipSync(readFileSync(f + '.gz')).equals(readFileSync(f))).map(f => relative(ROOT, f)); }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { const s = stale(); s.forEach(f => console.log(`STALE ${f}`)); process.exit(s.length ? 1 : 0); }
  let a = 0, b = 0;
  for (const f of models()) { const plain = readFileSync(f), small = gzipSync(plain, { level: 9 }); writeFileSync(f + '.gz', small); a += plain.length; b += small.length; }
  console.log(`${models().length} models: ${(a / 1048576).toFixed(1)} MB packed to ${(b / 1048576).toFixed(1)} MB`);
}
