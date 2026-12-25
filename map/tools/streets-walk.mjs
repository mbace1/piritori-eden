// Walking routes along the real street map (map/kallio-streets-v1.json), in the
// board's own 0–1000 space. Pure: no DOM. The rules still walk anchor to anchor
// (journey.js); this only decides which streets the dot is drawn on.
export const project = ([lat, lon]) => [60 + (lon - 24.934) * 55340 / 2.35, 920 - (lat - 60.176) * 111320 / 2.35];

const CELL = 40, REACH = 3; // board units; one unit is 2.35 m

export function buildStreets(roads) {
  const nodes = [], index = new Map(), links = [];
  const node = ([x, y]) => {
    const key = `${x.toFixed(1)},${y.toFixed(1)}`;
    if (!index.has(key)) { index.set(key, nodes.length); nodes.push([x, y]); links.push([]); }
    return index.get(key);
  };
  // The street file is simplified: roads that cross, or a side street that ends
  // on another, often share no point. So every segment is cut where another one
  // meets it (or ends within REACH of it) before the pieces are linked.
  const segments = [], cells = new Map();
  for (const { shape, name } of roads) for (let i = 1; i < shape.length; i++) {
    const s = { a: project(shape[i - 1]), b: project(shape[i]), cuts: [0, 1], name };
    const id = segments.push(s) - 1;
    for (let x = Math.floor((Math.min(s.a[0], s.b[0]) - REACH) / CELL); x <= (Math.max(s.a[0], s.b[0]) + REACH) / CELL; x++)
      for (let y = Math.floor((Math.min(s.a[1], s.b[1]) - REACH) / CELL); y <= (Math.max(s.a[1], s.b[1]) + REACH) / CELL; y++) {
        const key = x * 1e4 + y; if (cells.has(key)) cells.get(key).push(id); else cells.set(key, [id]);
      }
  }
  const joins = [];
  const closest = (s, [px, py]) => {
    const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], l = dx * dx + dy * dy;
    const k = l ? Math.max(0, Math.min(1, ((px - s.a[0]) * dx + (py - s.a[1]) * dy) / l)) : 0;
    const at = [s.a[0] + dx * k, s.a[1] + dy * k];
    return { k, at, d: Math.hypot(at[0] - px, at[1] - py) };
  };
  const met = new Set();
  for (const ids of cells.values()) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const pair = ids[i] * 1e5 + ids[j]; if (met.has(pair)) continue; met.add(pair);
    const s = segments[ids[i]], o = segments[ids[j]];
    const rx = s.b[0] - s.a[0], ry = s.b[1] - s.a[1], qx = o.b[0] - o.a[0], qy = o.b[1] - o.a[1], den = rx * qy - ry * qx;
    if (den) {
      const wx = o.a[0] - s.a[0], wy = o.a[1] - s.a[1], u = (wx * qy - wy * qx) / den, v = (wx * ry - wy * rx) / den;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { s.cuts.push(u); o.cuts.push(v); joins.push([[s.a[0] + rx * u, s.a[1] + ry * u], [o.a[0] + qx * v, o.a[1] + qy * v]]); continue; }
    }
    for (const [on, tip] of [[s, o.a], [s, o.b], [o, s.a], [o, s.b]]) { const hit = closest(on, tip); if (hit.d <= REACH) { on.cuts.push(hit.k); joins.push([tip, hit.at]); } }
  }
  const link = (a, b, name) => { if (a === b) return; const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]); links[a].push([b, d, name]); links[b].push([a, d, name]); };
  for (const s of segments) {
    const at = s.cuts.sort((x, y) => x - y).map(k => node([s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k]));
    for (let i = 1; i < at.length; i++) link(at[i - 1], at[i], s.name);
  }
  for (const [a, b] of joins) link(node(a), node(b));
  // Only the largest connected piece can be walked across; a courtyard lane
  // that touches nothing would otherwise be the "nearest street" to a place.
  const piece = new Int32Array(nodes.length).fill(-1), sizes = [];
  for (let start = 0; start < nodes.length; start++) {
    if (piece[start] >= 0) continue;
    const id = sizes.length, stack = [start]; let size = 0; piece[start] = id;
    while (stack.length) { const n = stack.pop(); size++; for (const [m] of links[n]) if (piece[m] < 0) { piece[m] = id; stack.push(m); } }
    sizes.push(size);
  }
  const main = sizes.indexOf(Math.max(...sizes));
  return { nodes, links, walkable: n => piece[n] === main };
}

// A place is an area, not a doorstep: any street within about 60 m of the
// nearest one will do, and the walk to it counts.
function doors({ nodes, walkable }, { x, y }) {
  const near = []; let best = Infinity;
  nodes.forEach(([nx, ny], n) => { const d = Math.hypot(nx - x, ny - y); if (d < best + 25 && walkable(n)) { near.push([n, d]); best = Math.min(best, d); } });
  return new Map(near.filter(([, d]) => d <= best + 25));
}

function leg(streets, from, to) {
  const starts = doors(streets, from), goals = doors(streets, to);
  const cost = new Map(starts), back = new Map(), heap = [], done = new Set();
  const rest = n => goals.get(n) ?? Math.hypot(streets.nodes[n][0] - to.x, streets.nodes[n][1] - to.y);
  const push = item => { heap.push(item); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
  for (const [n, d] of starts) push([d + rest(n), n]);
  let goal;
  while (heap.length) {
    const [, n] = pop();
    if (goals.has(n)) { goal = n; break; }
    if (done.has(n)) continue;
    done.add(n);
    for (const [m, d, name] of streets.links[n]) {
      const g = cost.get(n) + d;
      if (g < (cost.get(m) ?? Infinity)) { cost.set(m, g); back.set(m, [n, name]); push([g + rest(m), m]); }
    }
  }
  const points = [];
  for (let n = goal; n !== undefined;) { const [from, name] = back.get(n) ?? []; points.unshift([...streets.nodes[n], name]); n = from; }
  return points;
}

/** The walk through a list of board positions: { points, total, stops } where
 *  stops[i] is how far along (0–1) place i is reached. `signs` are the streets
 *  he turns into, { at, name }, without the ones he only crosses. */
export function walkRoute(streets, places) {
  const points = [[places[0].x, places[0].y]], marks = [0], runs = []; let total = 0;
  const add = p => { const q = points.at(-1), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!d) return; const run = runs.at(-1); if (p[2] && run?.name === p[2]) run.length += d; else if (p[2]) runs.push({ at: total, name: p[2], length: d }); total += d; points.push([p[0], p[1]]); };
  for (let i = 1; i < places.length; i++) {
    for (const p of leg(streets, places[i - 1], places[i])) add(p);
    add([places[i].x, places[i].y]);
    marks.push(total);
  }
  const signs = [];
  for (const { at, name, length } of runs) if (length > 14 && signs.at(-1)?.name !== name) signs.push({ at: at / total, name });
  return { points, total, signs, stops: marks.map(m => total ? m / total : 0) };
}

/** Where on the route you are at `k` (0–1), and the part already walked. */
export function along({ points, total }, k) {
  let left = Math.max(0, Math.min(1, k)) * total; const walked = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i], d = Math.hypot(bx - ax, by - ay);
    if (d >= left) { const f = d ? left / d : 0; const at = [ax + (bx - ax) * f, ay + (by - ay) * f]; walked.push(at); return { at, walked }; }
    walked.push(points[i]); left -= d;
  }
  return { at: points.at(-1), walked };
}
