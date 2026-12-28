// A fight is another page with its own scenery, and on a phone fetching it is
// most of the wait. So while a meeting that can go wrong is being read, its
// heaviest files are brought quietly to the browser's own shelf; the fight then
// finds them there. Nothing depends on it: no connection, a phone that saves
// data or a file that is missing only means the fight fetches them itself.

/** The files, at exactly the addresses the fight asks for (test: web/test/pack-fight.mjs). */
export const FIGHT_FILES = [
  '../../crew-run/assets/kallio-kit-v02.glb.gz', '../../crew-run/assets/painted-plaster-v01.webp', '../../crew-run/assets/painted-setts-v01.webp',
  '../../../art/v3/fight3d/aatami.glb.gz?v=3', '../../../art/v3/fight3d/moves.json?v=1',
];
let done = false;
export function warmFight(after = 2500) {
  if (done || navigator.connection?.saveData || !globalThis.DecompressionStream) return;
  done = true;
  setTimeout(async () => { for (const f of FIGHT_FILES) try { await (await fetch(new URL(f, import.meta.url), { priority: 'low' })).blob(); } catch { return; } }, after);
}
