#!/usr/bin/env node
/**
 * Fight people — turns the registered cast3d bodies into the ones a fight uses.
 *
 *   NODE_PATH=$(npm root -g) node web/tools/build-fight-people.mjs          build
 *   node web/tools/build-fight-people.mjs --check                          no browser
 *
 * The cast3d files are masters and are never changed. Each is a street figure
 * made for a still: an open hand, a walk clip nobody plays here, a texture
 * whose hundreds of scraps sit on a pale ground, and full 32-bit numbers. In a
 * fight that shows as fingers splayed round a bat, cream specks on black cloth
 * and a megabyte a head on a phone. So, once, here:
 *
 *   1. metres, feet on the floor, at the height the person stands (HEIGHT);
 *   2. the fingers rolled into the palm, since the skeleton stops at the wrist;
 *   3. the ground between texture scraps filled with the nearest scrap's own
 *      colour, so nothing pale leaks in along a seam (what was painted inside
 *      a scrap, a face above all, is left exactly as it was);
 *   4. every point keeps its own colour too (`_PAINT`), which is what is drawn
 *      when the person is too far away for the scraps to be told apart;
 *   5. side stripes and sportswear marks painted out (art canon: no three
 *      stripes, no trefoil);
 *   6. small numbers instead of large ones, and no clip.
 *
 * `people.json` records each master's hash; `--check` proves the masters and
 * the built files are still the ones that were built together. Building also
 * writes their rows in the art register (art/v3/manifest.json); a derivative
 * carries its master's own approval, never a better one.
 */
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const masters = join(repo, 'art/v3/cast3d'), out = join(repo, 'art/v3/fight3d'), index = join(out, 'people.json');

// Who can be in a fight, how tall they stand, and what gets painted out.
export const PEOPLE = {
  'hired-b': { from: 'hired-b-v01', height: 1.80, head: 1.1 },
  hired: { from: 'hired-v01', height: 1.78, head: 1.13, plainTrousers: true, redraw: [{ ink: 'hired-head', wide: .4 }] },
  // Dressed from the ink drawings that talk in the meetings (art-src/people3d):
  // who you meet is who you fight. "drawn": one picture, not hundreds of scraps.
  aatami: { from: 'drawn-aatami-v01', height: 1.78, head: 1.17, drawn: true },
  driver: { from: 'drawn-driver-v01', height: 1.80, head: 1.12, drawn: true },
  runner: { from: 'drawn-runner-v01', height: 1.72, head: 1.06, drawn: true },
  fixer: { from: 'drawn-fixer-v01', height: 1.70, head: 1, drawn: true },
  watcher: { from: 'drawn-watcher-v01', height: 1.74, head: 1.25, drawn: true },
  muscle: { from: 'drawn-muscle-v01', height: 1.90, head: 1.14, drawn: true },
  enforcer: { from: 'drawn-enforcer-v01', height: 1.92, head: 0.87, drawn: true },
  heavy: { from: 'drawn-heavy-v01', height: 1.90, head: 0.8, drawn: true, beard: [.12, .125, .25, .215],
    drop: { y: [1.545, 1.645], at: [-.02, 0], r: .108 }, tuck: [{ y: [.6, .668], at: [-.015, 0], r: [.27, .165] }],
    mend: { like: [.13, .42], at: [[0, .215, .098, .36], [.76, 0, .79, .28], [.342, .185, .391, .36], [.391, .215, .424, .32], [.18, .652, .202, .69], [.572, .652, .592, .69]] } },
  lad: { from: 'drawn-lad-v01', height: 1.72, head: 0.9, drawn: true },
  lookout: { from: 'drawn-lookout-v01', height: 1.80, head: 0.79, drawn: true },
  buyer: { from: 'drawn-buyer-v01', height: 1.78, head: 0.9, drawn: true },
  bruiser: { from: 'f01-heavy-bruiser-v02', height: 1.88, head: 1.12, redraw: [{ ink: 'bruiser-head', wide: .4 }] },
  raver: { from: 'street-raver-v01', height: 1.82, head: 1.08, redraw: [{ ink: 'raver-head', wide: .4 }] },
};
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const RECIPE = 5;

if (process.argv.includes('--check')) {
  const built = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : null, wrong = [];
  if (built?.recipe !== RECIPE) wrong.push('people.json is missing or from another recipe');
  for (const [id, p] of Object.entries(PEOPLE)) {
    const row = built?.people[id];
    if (!row) { wrong.push(`${id} was never built`); continue; }
    if (sha(join(masters, `${p.from}.glb`)) !== row.master_sha256) wrong.push(`${id}: its master changed since it was built`);
    if (!existsSync(join(out, row.file)) || sha(join(out, row.file)) !== row.sha256) wrong.push(`${id}: ${row.file} is not the file that was built`);
    if ((row.head ?? 1) !== (p.head ?? 1)) wrong.push(`${id}: its head was built at ${row.head}, asked for ${p.head}`);
    if (row.height !== p.height) wrong.push(`${id}: stands ${row.height}, asked for ${p.height}`);
  }
  if (wrong.length) { console.error(`FAIL fight people\n  ${wrong.join('\n  ')}\n  rebuild: node web/tools/build-fight-people.mjs`); process.exit(1); }
  console.log(`fight people: ${Object.keys(PEOPLE).length} bodies match their masters`);
  process.exit(0);
}

// One row a body in the art register, in place, so a rebuild leaves no old hash.
function register(people) {
  const file = join(repo, 'art/v3/manifest.json');
  let text = readFileSync(file, 'utf8');
  const rows = JSON.parse(text).assets;
  for (const [id, row] of Object.entries(people)) {
    const master = rows.find(a => a.file === row.master);
    if (!master) throw new Error(`${row.master} is not in the art register`);
    const entry = {
      id: `fight3d-${id}`, kind: 'mesh-3d', file: `fight3d/${row.file}`, source: row.master, source_version: master.source_version,
      approval_status: master.approval_status, production_status: 'playable-test-only', ...(master.review_status && { review_status: master.review_status }), layer: 'unit-3d', era: '2003', role: 'fight-body',
      format: 'glb', triangle_count: row.triangles, bone_count: 24, baked_text: false, baked_ui: false, sha256: row.sha256, bytes: row.bytes,
      note: 'Built from its master by web/tools/build-fight-people.mjs for Night Shift. On trial on the web since 2026-12-24; not approved final art.',
    };
    // Only these rows are touched: everybody else's keep their own layout.
    const block = JSON.stringify(entry, null, 2).replace(/^/gm, '    '), mine = new RegExp(`    \\{\\n      "id": "${entry.id}",[\\s\\S]*?\\n    \\}`);
    text = mine.test(text) ? text.replace(mine, () => block) : text.replace(/\n    \}\n  \]\n\}\n$/, () => `\n    },\n${block}\n  ]\n}\n`);
  }
  JSON.parse(text); writeFileSync(file, text);
}

// Everything below runs in the page: it needs a real image decoder.
async function prepare({ id, from, height, head = 1, plainTrousers, drawn, beard, tuck = [], drop, mend, redraw = [] }) {
  const T = await import('three'), { GLTFLoader } = await import('/web/vendor/jsm/loaders/GLTFLoader.js');
  const gltf = await new GLTFLoader().loadAsync(`/art/v3/cast3d/${from}.glb`);
  let mesh; gltf.scene.traverse(n => { if (n.isSkinnedMesh) mesh = n; });
  const g = mesh.geometry, idx = g.index; let pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), names = mesh.skeleton.bones.map(b => b.name);
  // The bind pose, read from the skin itself: the files' own node poses differ.
  const bind = mesh.skeleton.boneInverses.map(m => m.clone().invert());
  const box = new T.Box3().setFromBufferAttribute(pos), s = height / (box.max.y - box.min.y);
  const fit = new T.Matrix4().makeScale(s, s, s).multiply(new T.Matrix4().makeTranslation(0, -box.min.y, 0));
  for (let i = 0; i < pos.count; i++) { const v = V().fromBufferAttribute(pos, i).applyMatrix4(fit); pos.setXYZ(i, v.x, v.y, v.z); }
  const joints = bind.map((m, i) => { const p = V(), q = new T.Quaternion(), k = V(); fit.clone().multiply(m).decompose(p, q, k); return { name: names[i], parent: mesh.skeleton.bones[i].parent?.isBone ? names.indexOf(mesh.skeleton.bones[i].parent.name) : -1, p, q: q.normalize() }; });
  const at = name => joints[names.indexOf(name)].p;

  // Roll everything past the knuckles onto a small circle under the palm.
  for (const side of ['Left', 'Right']) {
    const hand = names.indexOf(side + 'Hand'), wrist = at(side + 'Hand'), ax = wrist.clone().sub(at(side + 'ForeArm')).normalize();
    const down = V(0, -1, 0).addScaledVector(ax, ax.y).normalize(), across = ax.clone().cross(down), ids = []; let reach = 0;
    for (let i = 0; i < pos.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hand) w += sw.getComponent(i, k);
      if (w < .5) continue;
      const d = V().fromBufferAttribute(pos, i).sub(wrist).dot(ax); if (d > 0) { ids.push(i); reach = Math.max(reach, d); }
    }
    const knuckle = reach * .50, radius = reach * .17;
    for (const i of ids) {
      const v = V().fromBufferAttribute(pos, i).sub(wrist); let d = v.dot(ax), h = v.dot(down); const c = v.dot(across);
      if (d > knuckle) { const turn = Math.min(3.9, (d - knuckle) / radius * .82), r = radius - h * .75; d = knuckle + Math.sin(turn) * r; h = radius - Math.cos(turn) * r; }
      v.copy(wrist).addScaledVector(ax, d).addScaledVector(down, h).addScaledVector(across, c * .94); pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  // The torn rims a cut leaves (a neck, a hem) go in under the cloth.
  for (const k of tuck) for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), z = pos.getZ(i), dx = pos.getX(i) - k.at[0], dz = z - k.at[1], far = Math.hypot(dx / k.r[0], dz / k.r[1]); if (y < k.y[0] || y > k.y[1] || far <= 1 || z > (k.z ?? 9) || Math.abs(dx) > .4) continue; pos.setX(i, k.at[0] + dx / far); pos.setZ(i, k.at[1] + dz / far); }
  // What the cut left hanging round the back of a neck: whatever stands out past it. The neck under it is whole.
  if (drop) for (let t = 0; t < idx.count; t += 3) { const a = [0, 1, 2].map(k => idx.getX(t + k)), hang = i => pos.getY(i) > drop.y[0] && pos.getY(i) < drop.y[1] && pos.getZ(i) < -.01 && Math.hypot(pos.getX(i) - drop.at[0], pos.getZ(i) - drop.at[1]) < .3; if (a.every(hang) && a.some(i => Math.hypot(pos.getX(i) - drop.at[0], pos.getZ(i) - drop.at[1]) > drop.r)) for (let k = 1; k < 3; k++) idx.setX(t + k, a[0]); }
  // The bodies were carved from rough solids: every lump bent the ink line and broke the
  // edge of a shadow into steps (owner: "most 3d models overall look jagged"). The skin is
  // eased over its neighbours, in and out again so nobody gets thinner. Faces and hands
  // less than cloth, and a cut rim stays where it is. Light and ink then follow a calmer
  // surface still. Points split along a texture seam move and turn as one.
  const weld = new Map(), same = new Int32Array(pos.count), points = [];
  for (let i = 0; i < pos.count; i++) { const k = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(n => Math.round(n * 4000)).join(); let w = weld.get(k); if (w === undefined) { w = points.length; weld.set(k, w); points.push(V().fromBufferAttribute(pos, i)); } same[i] = w; }
  const round = points.map(() => new Set()), sides = new Map(), fine = new Float32Array(points.length), careful = new Set(['Head', 'head_end', 'headfront', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'].map(n => names.indexOf(n)));
  for (let t = 0; t < idx.count; t += 3) { const a = [0, 1, 2].map(k => same[idx.getX(t + k)]); for (let k = 0; k < 3; k++) { const b = a[k], c = a[(k + 1) % 3]; if (b === c) continue; round[b].add(c); round[c].add(b); const key = b < c ? b + '_' + c : c + '_' + b; sides.set(key, (sides.get(key) || 0) + 1); } }
  for (let i = 0; i < pos.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (careful.has(si.getComponent(i, k))) w += sw.getComponent(i, k); fine[same[i]] = 1 - .72 * Math.min(1, w); }
  for (const [key, n] of sides) if (n === 1) for (const i of key.split('_')) fine[i] = 0;
  const ease = (list, by) => list.map((p, i) => { if (!round[i].size || !fine[i]) return p; const m = V(); for (const j of round[i]) m.add(list[j]); return p.clone().lerp(m.multiplyScalar(1 / round[i].size), by * fine[i]); });
  const facing = (list, calm) => { let out = list.map(() => V()); for (let t = 0; t < idx.count; t += 3) { const [a, b, c] = [0, 1, 2].map(k => same[idx.getX(t + k)]), n = list[b].clone().sub(list[a]).cross(list[c].clone().sub(list[a])); for (const k of [a, b, c]) out[k].add(n); } out = out.map(n => n.normalize()); for (let k = 0; k < calm; k++) out = ease(out, .6).map(n => n.lengthSq() ? n.clone().normalize() : n); return out; };
  let eased = points; for (let n = 0; n < 12; n++) { eased = ease(eased, .55); eased = ease(eased, -.58); }
  // Only in and out, never along the skin: the drawing is pinned to it, and a stripe would go wavy.
  const out = facing(points, 6); eased = points.map((p, i) => p.clone().addScaledVector(out[i], eased[i].clone().sub(p).dot(out[i])));
  for (let i = 0; i < pos.count; i++) { const p = eased[same[i]]; pos.setXYZ(i, p.x, p.y, p.z); }
  const turned = facing(eased, 7);
  for (let i = 0; i < pos.count; i++) { const n = turned[same[i]]; nor.setXYZ(i, n.x, n.y, n.z); }

  // ── the texture ──
  const image = mesh.material.map.image, size = Math.min(1024, image.width > 1024 ? 1024 : image.width), canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const x = canvas.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, size, size); const img = x.getImageData(0, 0, size, size); let px = img.data;
  const flat = document.createElement('canvas'); flat.width = flat.height = size; const f = flat.getContext('2d', { willReadFrequently: true });
  const tri = t => [0, 1, 2].map(k => { const i = idx.getX(t * 3 + k); return [uv.getX(i) * size, uv.getY(i) * size]; }), tris = idx.count / 3;
  const path = pts => { f.beginPath(); pts.forEach(([a, b], i) => i ? f.lineTo(a, b) : f.moveTo(a, b)); f.closePath(); };
  if (plainTrousers) {
    // The pale marks on the legs take the cloth's own colour.
    const leg = new Set(['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'Hips'].map(n => names.indexOf(n)));
    const legs = i => { let w = 0; for (let k = 0; k < 4; k++) if (leg.has(si.getComponent(i, k))) w += sw.getComponent(i, k); return w; };
    const top = at('LeftUpLeg').y + .10, bottom = at('LeftFoot').y + .035; f.fillStyle = '#fff'; f.strokeStyle = '#fff'; f.lineWidth = 1.5;
    for (let t = 0; t < tris; t++) { const a = [0, 1, 2].map(k => idx.getX(t * 3 + k)); if (a.every(i => legs(i) > .6 && pos.getY(i) > bottom && pos.getY(i) < top)) { path(tri(t)); f.fill(); f.stroke(); } }
    const mask = f.getImageData(0, 0, size, size).data, cloth = [[], [], []], pale = [];
    for (let i = 0; i < size * size; i++) { if (mask[i * 4 + 3] < 128) continue; const c = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]], hi = Math.max(...c), lo = Math.min(...c); if (lo > 96 && hi - lo < 64) pale.push(i); else c.forEach((v, k) => cloth[k].push(v)); }
    const median = cloth.map(l => l.sort((a, b) => a - b)[l.length >> 1]);
    for (const i of pale) { const grain = (px[i * 4] / 255 - .8) * 18; median.forEach((v, k) => { px[i * 4 + k] = Math.max(0, Math.min(255, v + grain)); }); }
    window.__plain = { pale: pale.length, median };
    f.clearRect(0, 0, size, size);
  }
  // The painted detail is kept exactly as it is: an eye is three texels wide.
  // Only what lies between scraps is filled, and the outermost texel of a
  // scrap where the pale ground has already leaked into it.
  // A texel belongs to a scrap when its centre does. (Asking the canvas how
  // much of it is covered does not work: these triangles are four texels
  // across, and a soft edge between two of them reads as a hole.)
  const n = size * size, cover = new Uint8Array(n), owner = new Int32Array(n).fill(-1), inside = i => cover[i] === 1;
  for (let t = 0; t < tris; t++) {
    const [[ax, ay], [bx, by], [cx, cy]] = tri(t), area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy) - .5)); y <= Math.min(size - 1, Math.ceil(Math.max(ay, by, cy))); y++) for (let q = Math.max(0, Math.floor(Math.min(ax, bx, cx) - .5)); q <= Math.min(size - 1, Math.ceil(Math.max(ax, bx, cx))); q++) {
      const px = q + .5, py = y + .5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) cover[y * size + q] = 1;
    }
  }
  const near = i => [i % size ? i - 1 : -1, i % size < size - 1 ? i + 1 : -1, i - size, i + size < n ? i + size : -1].filter(j => j >= 0), luma = i => px[i * 4] * .30 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
  // A drawn body's sheet is full already, and its side columns are thinner than a texel's worth of cover.
  if (drawn) cover.fill(1);
  let edge = []; for (let i = 0; i < n; i++) if (inside(i)) { owner[i] = i; edge.push(i); }
  for (const i of edge) { const round = near(i), out = round.filter(j => !inside(j)); if (!out.length) continue; const inner = round.find(j => inside(j) && near(j).every(inside)); if (inner !== undefined && luma(i) - luma(inner) > 40 && out.some(j => luma(j) > luma(i) - 12)) owner[i] = inner; }
  while (edge.length) { const next = []; for (const i of edge) for (const j of near(i)) if (owner[j] < 0) { owner[j] = owner[i]; next.push(j); } edge = next; }
  const src = px.slice(); for (let i = 0; i < n; i++) if (owner[i] >= 0) for (let k = 0; k < 3; k++) px[i * 4 + k] = src[owner[i] * 4 + k];
  // A grey beard is as light as a face once a street lamp is on it, so for the fight it is painted darker: the grey in this box, not the skin.
  if (beard) for (let v = Math.round(beard[1] * size); v < beard[3] * size; v++) for (let u = Math.round(beard[0] * size); u < beard[2] * size; u++) {
    const o = (v * size + u) * 4, hi = Math.max(px[o], px[o + 1], px[o + 2]), lo = Math.min(px[o], px[o + 1], px[o + 2]);
    if (hi - lo < 34) for (let c = 0; c < 3; c++) px[o + c] *= .42;
  }
  // Where the drawing ends the picture runs on in whatever was there: skin and bandage on a shoulder. Cloth, like the cloth in front.
  if (mend) { const a = (Math.round(mend.like[1] * size) * size + Math.round(mend.like[0] * size)) * 4, cloth = [px[a], px[a + 1], px[a + 2]]; for (const [l, t0, r, b] of mend.at) for (let v = Math.round(t0 * size); v < b * size; v++) for (let u = Math.round(l * size); u < r * size; u++) for (let c = 0; c < 3; c++) px[(v * size + u) * 4 + c] = cloth[c] + ((u * 7 + v * 13) % 5) - 2; }
  x.putImageData(img, 0, 0);

  // Three people were painted before there was a drawing of them, in hundreds of
  // scraps a few texels wide, so close up they had no face. What faces us in a
  // window is laid out again as one picture, flat as the drawings are, and the
  // ink (art-src/people3d/ink, drawn on the front of this very body) goes over it.
  const fresh = new Set(), BLOCK = 512, tall = redraw.length ? size + BLOCK : size;
  if (redraw.length) {
    const was = canvas.getContext('2d').getImageData(0, 0, size, size).data, sheet = document.createElement('canvas'); sheet.width = size; sheet.height = tall; const sx = sheet.getContext('2d'); sx.drawImage(canvas, 0, 0);
    const add = { from: [], uv: [] };
    for (const [b, w] of redraw.entries()) {
      const top = w.top ?? height + .02, left = -w.wide / 2, k = BLOCK / w.wide, X = i => (pos.getX(i) - left) * k, Y = i => (top - pos.getY(i)) * k;
      const depth = new Float32Array(BLOCK * BLOCK).fill(-1e9), who = new Int32Array(BLOCK * BLOCK).fill(-1), block = new ImageData(BLOCK, BLOCK), fit = [];
      for (let t = 0; t < tris; t++) {
        const [a, c, e] = [0, 1, 2].map(q => idx.getX(t * 3 + q)), ax = X(a), ay = Y(a), bx = X(c), by = Y(c), cx = X(e), cy = Y(e), area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (area >= -1e-6) continue; // turned away
        let all = 0;
        for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= Math.min(BLOCK - 1, Math.ceil(Math.max(ay, by, cy))); y++) for (let q = Math.max(0, Math.floor(Math.min(ax, bx, cx))); q <= Math.min(BLOCK - 1, Math.ceil(Math.max(ax, bx, cx))); q++) {
          const px = q + .5, py = y + .5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area; if (u < 0 || v < 0 || u + v > 1) continue; all++;
          const m = 1 - u - v, z = u * pos.getZ(a) + v * pos.getZ(c) + m * pos.getZ(e), o = y * BLOCK + q; if (z <= depth[o]) continue; depth[o] = z; who[o] = t;
          const tu = Math.min(size - 1, (u * uv.getX(a) + v * uv.getX(c) + m * uv.getX(e)) * size | 0), tv = Math.min(size - 1, (u * uv.getY(a) + v * uv.getY(c) + m * uv.getY(e)) * size | 0), s = (tv * size + tu) * 4; for (let c = 0; c < 3; c++) block.data[o * 4 + c] = was[s + c]; block.data[o * 4 + 3] = 255;
        }
        const inside = [ax, bx, cx].every(n => n > 1 && n < BLOCK - 1) && [ay, by, cy].every(n => n > 1 && n < BLOCK - 1), n = V().subVectors(V().fromBufferAttribute(pos, c), V().fromBufferAttribute(pos, a)).cross(V().subVectors(V().fromBufferAttribute(pos, e), V().fromBufferAttribute(pos, a))).normalize();
        if (inside && n.z > .18) fit.push([t, all]);
      }
      const seen = new Map(); for (const t of who) seen.set(t, (seen.get(t) || 0) + 1);
      // Colour runs on past the outline, or the pale of nothing shows along it.
      let rim = []; for (let i = 0; i < who.length; i++) if (who[i] >= 0) rim.push(i);
      for (let step = 0; step < 6; step++) { const next = []; for (const i of rim) for (const j of [i - 1, i + 1, i - BLOCK, i + BLOCK]) if (j >= 0 && j < who.length && !block.data[j * 4 + 3]) { for (let c = 0; c < 4; c++) block.data[j * 4 + c] = block.data[i * 4 + c]; next.push(j); } rim = next; }
      // Cloth and hair come out as flat paint: every point takes the middle colour of those round it.
      const soft = block.data.slice(); for (let y = 5; y < BLOCK - 5; y++) for (let q = 5; q < BLOCK - 5; q++) { const o = (y * BLOCK + q) * 4; if (who[o / 4] < 0) continue; const near = []; for (let v = -5; v <= 5; v += 2) for (let u = -5; u <= 5; u += 2) { const j = o + (v * BLOCK + u) * 4; if (soft[j + 3]) near.push(j); } near.sort((m, n) => soft[m] + soft[m + 1] * 2 + soft[m + 2] - soft[n] - soft[n + 1] * 2 - soft[n + 2]); const j = near[near.length >> 1]; for (let c = 0; c < 3; c++) block.data[o + c] = soft[j + c]; }
      sx.putImageData(block, b * BLOCK, size);
      const ink = new Image(); ink.src = `/art-src/people3d/ink/${w.ink}.svg`; await ink.decode(); sx.drawImage(ink, b * BLOCK, size, BLOCK, BLOCK);
      for (const [t, all] of fit) { if (all && (seen.get(t) || 0) < all * .5) continue;
        for (let q = 0; q < 3; q++) { const i = idx.getX(t * 3 + q), at = pos.count + add.from.length; add.from.push(i); add.uv.push((b * BLOCK + X(i)) / size, (size + Y(i)) / tall); fresh.add(at); idx.setX(t * 3 + q, at); } }
    }
    const grow = a => { const n = a.itemSize, src = a.array, all = new src.constructor((a.count + add.from.length) * n); all.set(src.subarray(0, a.count * n)); add.from.forEach((i, j) => { for (let c = 0; c < n; c++) all[(a.count + j) * n + c] = src[i * n + c]; }); return new T.BufferAttribute(all, n, a.normalized); };
    const before = pos.count, flat = new Float32Array((before + add.from.length) * 2); for (let i = 0; i < before; i++) { flat[i * 2] = uv.getX(i); flat[i * 2 + 1] = uv.getY(i) * size / tall; } flat.set(add.uv, before * 2);
    pos = grow(pos); nor = grow(nor); si = grow(si); sw = grow(sw); uv = new T.BufferAttribute(flat, 2);
    canvas.width = size; canvas.height = tall; x.drawImage(sheet, 0, 0); px = x.getImageData(0, 0, size, tall).data;
  }

  // Heads came from fifteen drawings and as many sizes: from a fifth of a metre, chin to
  // crown, to nearly two. One cast, so one size (about 28 cm, a little large, as the
  // drawings are), turned about the joint the head sits on. They stand as tall as before.
  if (head !== 1) {
    const sits = at('Head').clone(), bones = new Set(['Head', 'head_end', 'headfront'].map(n => names.indexOf(n))); let top = -1e9;
    for (let i = 0; i < pos.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (bones.has(si.getComponent(i, k))) w += sw.getComponent(i, k); const f = 1 + (head - 1) * Math.min(1, w), v = V().fromBufferAttribute(pos, i); if (w) v.sub(sits).multiplyScalar(f).add(sits); pos.setXYZ(i, v.x, v.y, v.z); top = Math.max(top, v.y); }
    for (const n of ['head_end', 'headfront']) at(n)?.sub(sits).multiplyScalar(head).add(sits);
    const tall = height / top; for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * tall, pos.getY(i) * tall, pos.getZ(i) * tall); for (const j of joints) j.p.multiplyScalar(tall);
  }

  // Each point's own colour, sampled a little inside its scrap.
  const sum = new Float32Array(pos.count * 3); for (let t = 0; t < tris; t++) { const a = [0, 1, 2].map(k => idx.getX(t * 3 + k)), u = a.reduce((m, i) => m + uv.getX(i), 0) / 3, v = a.reduce((m, i) => m + uv.getY(i), 0) / 3; for (const i of a) { sum[i * 3] += u; sum[i * 3 + 1] += v; sum[i * 3 + 2]++; } }
  const count = pos.count, paint = new Uint8Array(count * 4), P = new Float32Array(count * 3), N = new Int8Array(count * 4), U = new Uint16Array(count * 2), J = new Uint8Array(count * 4), W = new Uint8Array(count * 4), I = new Uint16Array(idx.count);
  if (count > 65535) throw Error(`${id}: ${count} points is more than a 16-bit index holds`);
  for (let i = 0; i < count; i++) {
    const m = sum[i * 3 + 2] || 1, u = uv.getX(i) * .35 + sum[i * 3] / m * .65, v = uv.getY(i) * .35 + sum[i * 3 + 1] / m * .65, o = (Math.min(tall - 1, Math.max(0, v * tall | 0)) * size + Math.min(size - 1, Math.max(0, u * size | 0))) * 4;
    paint.set([px[o], px[o + 1], px[o + 2], drawn || fresh.has(i) ? 0 : 255], i * 4); P.set([pos.getX(i), pos.getY(i), pos.getZ(i)], i * 3);
    N.set([nor.getX(i), nor.getY(i), nor.getZ(i)].map(a => Math.round(Math.max(-1, Math.min(1, a)) * 127)), i * 4);
    U.set([uv.getX(i), uv.getY(i)].map(a => Math.round(Math.max(0, Math.min(1, a)) * 65535)), i * 2);
    // Weights in 255ths that still add up to exactly one.
    const w = [0, 1, 2, 3].map(k => sw.getComponent(i, k)), total = w.reduce((a, b) => a + b, 0) || 1, whole = w.map(a => Math.round(a / total * 255)), most = whole.indexOf(Math.max(...whole)); whole[most] += 255 - whole.reduce((a, b) => a + b, 0);
    W.set(whole, i * 4); J.set([0, 1, 2, 3].map(k => whole[k] ? si.getComponent(i, k) : 0), i * 4);
  }
  for (let i = 0; i < idx.count; i++) I[i] = idx.getX(i);
  const jpeg = new Uint8Array(await (await new Promise(r => canvas.toBlob(r, 'image/jpeg', .92))).arrayBuffer());
  const b64 = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(t); };
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) { low[k] = Math.min(low[k], P[i * 3 + k]); high[k] = Math.max(high[k], P[i * 3 + k]); }
  return { size, count, triangles: tris, low, high, plain: window.__plain || null, joints: joints.map(j => ({ name: j.name, parent: j.parent, p: j.p.toArray(), q: j.q.toArray() })), P: b64(P), N: b64(N), U: b64(U), J: b64(J), W: b64(W), C: b64(paint), I: b64(I), jpeg: b64(jpeg) };
}

// ── glTF ──
const r6 = n => Math.round(n * 1e6) / 1e6;
function quatMul([ax, ay, az, aw], [bx, by, bz, bw]) { return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]; }
function rotate([x, y, z, w], [a, b, c]) { const t = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)]; return [a + w * t[0] + y * t[2] - z * t[1], b + w * t[1] + z * t[0] - x * t[2], c + w * t[2] + x * t[1] - y * t[0]]; }
const undo = ([x, y, z, w]) => [-x, -y, -z, w];
function write(id, d) {
  const chunks = [], views = [], accessors = []; let at = 0;
  const view = (buf, target, stride) => { const pad = (4 - at % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); at += pad; } views.push({ buffer: 0, byteOffset: at, byteLength: buf.length, ...(target ? { target } : {}), ...(stride ? { byteStride: stride } : {}) }); chunks.push(buf); at += buf.length; return views.length - 1; };
  const acc = (key, componentType, type, stride, extra = {}) => { accessors.push({ bufferView: view(Buffer.from(d[key], 'base64'), key === 'I' ? 34963 : 34962, stride), componentType, count: key === 'I' ? d.triangles * 3 : d.count, type, ...extra }); return accessors.length - 1; };
  const attributes = { POSITION: acc('P', 5126, 'VEC3', 12, { min: d.low, max: d.high }), NORMAL: acc('N', 5120, 'VEC3', 4, { normalized: true }), TEXCOORD_0: acc('U', 5123, 'VEC2', 4, { normalized: true }), JOINTS_0: acc('J', 5121, 'VEC4', 4), WEIGHTS_0: acc('W', 5121, 'VEC4', 4, { normalized: true }), _PAINT: acc('C', 5121, 'VEC4', 4, { normalized: true }) };
  const indices = acc('I', 5123, 'SCALAR');
  const inverse = new Float32Array(d.joints.length * 16);
  d.joints.forEach((j, i) => { const q = undo(j.q), cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => rotate(q, v)), t = rotate(q, j.p.map(n => -n)); cols.forEach((c, k) => inverse.set([...c, 0], i * 16 + k * 4)); inverse.set([...t, 1], i * 16 + 12); });
  accessors.push({ bufferView: view(Buffer.from(inverse.buffer)), componentType: 5126, count: d.joints.length, type: 'MAT4' });
  const image = view(Buffer.from(d.jpeg, 'base64'));
  const nodes = d.joints.map((j, i) => { const parent = d.joints[j.parent], q = parent ? quatMul(undo(parent.q), j.q) : j.q, p = parent ? rotate(undo(parent.q), j.p.map((n, k) => n - parent.p[k])) : j.p, children = d.joints.flatMap((c, k) => c.parent === i ? [k] : []); return { name: j.name, translation: p.map(r6), rotation: q.map(r6), ...(children.length ? { children } : {}) }; });
  const joints = d.joints.map((_, i) => i), root = d.joints.findIndex(j => j.parent < 0);
  nodes.push({ name: id, mesh: 0, skin: 0 });
  const json = { asset: { version: '2.0', generator: 'piritori build-fight-people' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [root, nodes.length - 1] }], nodes, meshes: [{ name: id, primitives: [{ attributes, indices, material: 0 }] }], skins: [{ joints, skeleton: root, inverseBindMatrices: accessors.length - 1 }], materials: [{ name: id, pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: .92 } }], textures: [{ source: 0, sampler: 0 }], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], images: [{ bufferView: image, mimeType: 'image/jpeg' }], accessors, bufferViews: views, buffers: [{ byteLength: at }] };
  let text = Buffer.from(JSON.stringify(json)); text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 32)]); let bin = Buffer.concat(chunks); bin = Buffer.concat([bin, Buffer.alloc((4 - bin.length % 4) % 4)]);
  const head = Buffer.alloc(12), h1 = Buffer.alloc(8), h2 = Buffer.alloc(8); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8); h1.writeUInt32LE(text.length, 0); h1.writeUInt32LE(0x4e4f534a, 4); h2.writeUInt32LE(bin.length, 0); h2.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, h1, text, h2, bin]);
}

const { createRequire } = await import('node:module');
const { chromium } = createRequire(import.meta.url)('playwright');
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml' };
const server = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<script type="importmap">{"imports":{"three":"/web/vendor/three.module.min.js"}}</script>'); return; } const f = join(repo, p); if (!f.startsWith(repo) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch(), rows = {};
await Promise.all(Object.entries(PEOPLE).map(async ([id, p]) => {
  const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const d = await page.evaluate(`(${prepare})(${JSON.stringify({ id, ...p })})`), glb = write(id, d), file = `${id}.glb`; writeFileSync(join(out, file), glb); await page.close();
  rows[id] = { file, height: p.height, head: p.head, triangles: d.triangles, points: d.count, texture: d.size, bytes: glb.length, sha256: sha(join(out, file)), master: `cast3d/${p.from}.glb`, master_sha256: sha(join(masters, `${p.from}.glb`)) };
  console.log(`${id.padEnd(9)} ${(statSync(join(masters, `${p.from}.glb`)).size / 1024 | 0)} KB -> ${glb.length / 1024 | 0} KB, ${d.triangles} triangles, texture ${d.size}${d.plain ? `, ${d.plain.pale} pale leg texels painted ${d.plain.median}` : ''}`);
}));
await browser.close(); server.close();
writeFileSync(index, JSON.stringify({ recipe: RECIPE, made_by: 'web/tools/build-fight-people.mjs', people: Object.fromEntries(Object.keys(PEOPLE).map(id => [id, rows[id]])) }, null, 1) + '\n');
register(JSON.parse(readFileSync(index, 'utf8')).people);
