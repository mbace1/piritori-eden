// The way from here to there round what is standing between: straight if it is
// clear, else the shortest way over open ground. `open(x,z)` says what is open.
const STEP = .35, LOOK = .05;
const clear = (a, b, open) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / LOOK); for (let i = 1; i < n; i++) if (!open(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
export function round(from, to, open, most = 6000) {
  if (clear(from, to, open)) return [from, to];
  const at = (i, j) => ({ x: from.x + i * STEP, z: from.z + j * STEP }), cost = new Map([['0,0', 0]]), back = new Map(), todo = [[0, 0, 0]], done = new Set(), left = p => Math.hypot(to.x - p.x, to.z - p.z);
  let end = null;
  while (todo.length && done.size < most) {
    let k = 0; for (let n = 1; n < todo.length; n++) if (todo[n][2] < todo[k][2]) k = n;
    const [i, j] = todo.splice(k, 1)[0], key = `${i},${j}`; if (done.has(key)) continue; done.add(key);
    const p = at(i, j); if (left(p) < STEP * 1.5 && clear(p, to, open)) { end = key; break; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = `${i + a},${j + b}`, q = at(i + a, j + b); if (done.has(n) || !open(q.x, q.z) || !clear(p, q, open)) continue;
      const g = cost.get(key) + Math.hypot(a, b) * STEP; if (g < (cost.get(n) ?? Infinity)) { cost.set(n, g); back.set(n, key); todo.push([i + a, j + b, g + left(q)]); }
    }
  }
  if (!end) return [from, to];
  const way = [to]; for (let k = end; k; k = back.get(k)) way.unshift(at(...k.split(',').map(Number))); way[0] = from;
  const out = [from]; for (let i = 0; i < way.length - 1;) { let j = way.length - 1; while (j > i + 1 && !clear(way[i], way[j], open)) j--; out.push(way[j]); i = j; }
  return out;
}
