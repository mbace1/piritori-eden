// The fight's files, small enough for a phone. A model is mostly plain numbers,
// and plain numbers pack to a fraction; the web server does not pack a `.glb`
// by itself, so `web/tools/pack-fight.mjs` leaves a `.glb.gz` beside each one
// and the browser unpacks it here. What comes out is the same file, byte for
// byte. A browser that cannot unpack (before 2023), or a copy of the game
// without the packed file, gets the plain one.

/** The bytes of `url`, by way of its packed twin when there is one. */
export async function fetchPacked(url) {
  url = new URL(url, import.meta.url);
  if (globalThis.DecompressionStream) try {
    const small = new URL(url); small.pathname += '.gz';
    const r = await fetch(small);
    if (r.ok) {
      const b = await r.arrayBuffer(), head = new Uint8Array(b, 0, 2);
      // Some servers unpack on the way out; then it is already the plain file.
      if (head[0] !== 0x1f || head[1] !== 0x8b) return b;
      return await new Response(new Blob([b]).stream().pipeThrough(new globalThis.DecompressionStream('gzip'))).arrayBuffer();
    }
  } catch { /* the plain file, then */ }
  const r = await fetch(url);
  if (!r.ok) throw Error(`Could not load ${url.pathname.split('/').pop()}`);
  return r.arrayBuffer();
}
