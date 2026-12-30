#!/usr/bin/env node
/**
 * Pose and casting vectors for `night_person.gd`, taken from the web's own code.
 *
 *   node godot/tools/night-person-vectors.mjs            # rewrite the fixture
 *   node godot/tools/night-person-vectors.mjs --check    # fail if the web moved
 *
 * This runs `web/fight-module/body.js`, `body-poses.js` and `people.js`
 * themselves, not a copy of their maths, on the registered bodies: where every
 * joint is and how the weapon is held at given moments of every mode, one whole
 * exchange of blows step by step, where the skin goes, and who is cast as what.
 * `tests/test_night_person.gd` then asks the Godot body the same questions.
 */
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const web = join(repo, 'web/fight-module');
const fixture = join(repo, 'godot/tests/fixtures/night-person-web.json');
const three = pathToFileURL(join(repo, 'web/vendor/three.module.min.js')).href;

// The browser finds `three` through an importmap and decodes pictures, and node
// does neither. So the modules are loaded from temporary copies: `three` filled
// in, and the loader changed for the one below, which reads the same files and
// leaves the texture out.
const LOADER = `
import * as T from '${three}';
export class GLTFLoader {
  async parseAsync(file) {
    const length = file.readUInt32LE(12), gltf = JSON.parse(file.toString('utf8', 20, 20 + length)), bin = file.subarray(28 + length);
    const kinds = { 5120: Int8Array, 5121: Uint8Array, 5123: Uint16Array, 5126: Float32Array }, sizes = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
    const read = (index) => {
      const a = gltf.accessors[index], v = gltf.bufferViews[a.bufferView], Kind = kinds[a.componentType], n = sizes[a.type], step = v.byteStride || n * Kind.BYTES_PER_ELEMENT, out = new Kind(a.count * n);
      for (let i = 0; i < a.count; i++) out.set(new Kind(bin.buffer.slice(bin.byteOffset + (v.byteOffset || 0) + i * step, bin.byteOffset + (v.byteOffset || 0) + i * step + n * Kind.BYTES_PER_ELEMENT)), i * n);
      return new T.BufferAttribute(out, n, !!a.normalized);
    };
    const nodes = gltf.nodes.map((n, i) => {
      const o = gltf.skins[0].joints.includes(i) ? new T.Bone() : new T.Group();
      o.name = n.name || ''; if (n.translation) o.position.fromArray(n.translation); if (n.rotation) o.quaternion.fromArray(n.rotation); if (n.scale) o.scale.fromArray(n.scale); return o;
    });
    gltf.nodes.forEach((n, i) => (n.children || []).forEach((c) => nodes[i].add(nodes[c])));
    const primitive = gltf.meshes[0].primitives[0], geometry = new T.BufferGeometry(), names = { POSITION: 'position', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight' };
    for (const [from, to] of Object.entries(names)) geometry.setAttribute(to, read(primitive.attributes[from]));
    const inverse = read(gltf.skins[0].inverseBindMatrices).array, mesh = new T.SkinnedMesh(geometry, new T.MeshBasicMaterial({ map: new T.Texture() })), scene = new T.Group();
    gltf.scenes[gltf.scene].nodes.forEach((i) => scene.add(nodes[i])); scene.add(mesh); scene.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton(gltf.skins[0].joints.map((i) => nodes[i]), gltf.skins[0].joints.map((_, i) => new T.Matrix4().fromArray(inverse, i * 16))), new T.Matrix4());
    return { scene };
  }
}`;
const dir = mkdtempSync(join(tmpdir(), 'night-person-'));
mkdirSync(join(dir, 'web/fight-module'), { recursive: true });
writeFileSync(join(dir, 'loader.mjs'), LOADER);
// NOT PORTED YET (web v4.108): on the web a weapon drops beside whoever goes down
// and stays there. Here it is still put away, as in v4.105, so the copy is told to
// do that too. The recorded moves are not read either (node cannot fetch a file),
// which leaves the written poses this port has. Both lines go when Godot gets the
// new fight (TODO.md 3b).
const PUT_AWAY = [["prop.visible=!a.bare&&!['throw','item','talk','tell','yield','rise','stand','give']", "prop.visible=!a.bare&&!['item','talk','down','rise','stand','give']"], ["dropped=mode==='down'?", 'dropped=false?']];
// The packed files are the browser's; the same models lie beside them, plain.
writeFileSync(join(dir, 'web/fight-module/packed.mjs'), `import { readFileSync } from 'node:fs';\nexport const fetchPacked = async url => readFileSync(new URL(url.pathname, 'file://'));\n`);
for (const name of ['body', 'body-poses', 'moves', 'ways', 'person-look', 'people']) {
  writeFileSync(join(dir, 'web/fight-module', `${name}.mjs`), readFileSync(join(web, `${name}.js`), 'utf8')
    .replace("from 'three'", `from '${three}'`)
    .replace(/from '[^']*GLTFLoader\.js[^']*'/, "from '../../loader.mjs'")
    .replace(/from '\.\/([\w-]+)\.js(\?v=\d+)?'/g, "from './$1.mjs'")
    .replace("new URL('../../art/v3/fight3d/',import.meta.url)", `new URL('${pathToFileURL(join(repo, 'art/v3/fight3d')).href}/')`));
}
for (const [now, then] of PUT_AWAY) {
  const file = join(dir, 'web/fight-module/body.mjs'), code = readFileSync(file, 'utf8');
  if (!code.includes(now)) throw Error(`body.js no longer says ${now}: look at how a weapon is dropped again`);
  writeFileSync(file, code.replace(now, then));
}
const load = (name) => import(pathToFileURL(join(dir, 'web/fight-module', `${name}.mjs`)).href);
const body = await load('body'), people = await load('people');
const { loadBodies, makeBody } = body, { castFight, BODIES } = people;
const heldKind = people.heldKind ?? body.heldKind; // it has lived in both
const T = await import(three);
rmSync(dir, { recursive: true });

const r = (v) => Number(v.toFixed(5)) + 0;
const V = () => new T.Vector3();

// ---- every mode, at three moments -------------------------------------------

const bodies = await loadBodies(Object.keys(BODIES));
// Every weapon in two pairs of hands, and eight of the bodies. Two more
// are in the exchange below.
const units = [
  { id: 'crew-0', side: 'player', equipment: 'baseball-bat', appearanceSeed: 1, body: 'hired' },
  { id: 'rival-0', side: 'enemy', equipment: 'folding-knife', appearanceSeed: 3000100, body: 'fixer' },
  { id: 'rival-1', side: 'enemy', equipment: 'first-handgun', appearanceSeed: 7, body: 'enforcer' },
  // No seed: the id has to start them breathing at the same point in both builds.
  { id: 'cast-fists', side: 'enemy', equipment: 'fists', body: 'bruiser' },
  { id: 'crew-1', side: 'player', equipment: 'lead-pipe', appearanceSeed: 4294967295, body: 'raver' },
  { id: 'crew-2', side: 'player', equipment: 'folding-knife', appearanceSeed: 22, body: 'driver' },
  { id: 'crew-3', side: 'player', equipment: 'first-handgun', appearanceSeed: 303, body: 'runner' },
  { id: 'crew-4', side: 'player', equipment: '', appearanceSeed: 4004, body: 'muscle' },
];
const modes = ['idle', 'calm', 'cover', 'peek', 'walk', 'run', 'strike', 'brace', 'hit', 'dodge', 'down', 'rise', 'item', 'talk', 'grip', 'shoot', 'reload'];
const moments = [0.2, 0.44, 1];
const joints = bodies.values().next().value.bones.map((b) => b.name);

function measure(a) {
  a.group.updateMatrixWorld(true);
  const spot = (o) => o.getWorldPosition(V()).toArray().map(r), turn = a.prop.getWorldQuaternion(new T.Quaternion());
  return {
    at: joints.flatMap((n) => spot(a.bones.get(n))),
    // The hand end, the tip and the muzzle say where it is and how it is turned.
    weapon: a.prop.visible ? [...spot(a.prop), ...a.tip(V()).toArray().map(r), ...spot(a.muzzle)] : null,
    side: V().set(1, 0, 0).applyQuaternion(turn).toArray().map(r),
    crown: a.crown().toArray().map(r), duck: r(a.duck),
  };
}
const person = (u) => makeBody(bodies.get(u.body), u, new T.Scene());

const poses = [];
for (const [unit, u] of units.entries()) for (const mode of modes) for (const t of moments) {
  const a = person(u);
  a.calm = mode === 'calm'; a.covered = mode === 'cover' || mode === 'peek'; a.peek = mode === 'peek' ? 0.6 : 0;
  if (mode === 'run') a.setWalkSpeed(2.1);
  a.play({ calm: 'idle', cover: 'idle', peek: 'idle', run: 'walk' }[mode] ?? mode, 1);
  a.update(t);
  poses.push({ unit, mode, t, ...measure(a) });
}

// ---- one exchange, step by step ---------------------------------------------
// What blow.js asks of two bodies, so that the way one pose becomes the next, the
// exact frame of contact and the held beat are compared too. Each step is done to
// one of them, and then both are let go on for a while.

const cast = [
  { id: 'crew-5', side: 'player', equipment: 'baseball-bat', appearanceSeed: 55, body: 'hired-b' },
  { id: 'rival-2', side: 'enemy', equipment: 'folding-knife', appearanceSeed: 66, body: 'watcher' },
];
const steps = [
  { who: 0, put: [0.2, 0.7, 0.4], for: 0.05 }, { who: 1, put: [1.1, 0.9, -2.4], for: 0.05 },
  { who: 1, covered: true, for: 0.06 }, { who: 1, covered: false, for: 0.04 },
  { who: 0, play: ['strike', 0.95], for: 0.05 }, { who: 0, for: 0.2 },
  { who: 0, at: ['strike', 0.44], for: 0 }, { who: 1, play: ['hit', 0.62], for: 0 },
  { who: 0, stop: 0.13, for: 0 }, { who: 1, stop: 0.13, for: 0.05 }, { who: 0, for: 0.05 }, { who: 0, for: 0.05 }, { who: 0, for: 0.05 },
  { who: 1, for: 0.2 }, { who: 0, for: 0.3 }, { who: 0, play: ['idle'], for: 0.04 }, { who: 1, play: ['down', 1.05], for: 0.06 },
  { who: 0, for: 0.3 }, { who: 1, for: 0.8 }, { who: 1, play: ['rise', 0.7], for: 0.08 }, { who: 1, for: 0.7 }, { who: 1, play: ['idle'], for: 0.2 },
];
const pair = cast.map(person), exchange = [];
for (const s of steps) {
  const a = pair[s.who];
  if (s.put) { a.group.position.set(s.put[0], 0, s.put[1]); a.group.rotation.y = s.put[2]; }
  if ('covered' in s) a.covered = s.covered;
  if (s.play) a.play(...s.play);
  if (s.at) a.at(...s.at);
  if (s.stop) a.stop(s.stop);
  if (s.for) for (const b of pair) b.update(s.for);
  exchange.push({ ...s, both: pair.map(measure) });
}

// ---- the skin ---------------------------------------------------------------
// Two dozen points of every body: where each is in the file, and where it is once
// the skeleton has moved it.

const skin = Object.keys(BODIES).map((body) => {
  const a = person({ id: body, side: 'player', equipment: 'baseball-bat', appearanceSeed: 3, body });
  a.play('strike', 1); a.update(0.44); a.group.updateMatrixWorld(true); a.mesh.skeleton.update();
  const all = a.mesh.geometry.getAttribute('position'), from = [], to = [];
  for (let k = 0; k < 24; k++) {
    const i = Math.floor((k + 0.5) / 24 * all.count), p = V().fromBufferAttribute(all, i);
    from.push(...p.toArray().map(r)); to.push(...a.mesh.applyBoneTransform(i, p.clone()).toArray().map(r));
  }
  return { body, from, to };
});

// The lowest point of the whole skin in a few poses. The web plants the ankles, so
// a sole that is turned goes a little under the paving, and so does an arm that is
// lain on: Godot has to be exactly as far under, and no further.
const footing = Object.keys(BODIES).map((body) => ({ body, low: Object.fromEntries([['idle', 0.3], ['walk', 0.4], ['strike', 0.44], ['shoot', 0.4], ['brace', 0.6], ['hit', 0.4], ['dodge', 0.4], ['cover', 1], ['down', 1]].map(([mode, t]) => {
  const a = person({ id: body, side: 'player', equipment: 'baseball-bat', appearanceSeed: 7, body });
  a.covered = mode === 'cover'; a.play(mode === 'cover' ? 'idle' : mode, 1); a.update(t); a.group.updateMatrixWorld(true); a.mesh.skeleton.update();
  const all = a.mesh.geometry.getAttribute('position'), p = V(); let low = Infinity;
  for (let i = 0; i < all.count; i++) low = Math.min(low, a.mesh.applyBoneTransform(i, p.fromBufferAttribute(all, i)).y);
  return [mode, [t, r(low)]];
})) }));

// ---- the casting ------------------------------------------------------------

const crew = [
  { id: 'aatami', aptitudes: ['local'] }, { id: 'jade', aptitudes: ['muscle', 'driver'] }, { id: 'moss', aptitudes: ['runner'] },
  { id: 'ilta', aptitudes: ['runner', 'watcher'] }, { id: 'okko', role: 'anchor' }, { id: 'vesa', aptitudes: [] }, { id: 'sära', aptitudes: ['blade'] },
];
const rivals = [
  { id: 'rust-0', role: 'runner' }, { id: 'rust-1', role: 'muscle' }, { id: 'rust-2', role: 'runner' }, { id: 'rust-boss', role: 'runner', tough: true }, { id: 'rust-4', role: 'enforcer' },
];
const casts = [
  { crew, rivals, lead: 'aatami' }, { crew, rivals, lead: null }, { crew: crew.slice(0, 3), rivals: rivals.slice(0, 3), lead: 'aatami' },
  { crew: crew.slice(3), rivals: rivals.slice(1), lead: 'moss' }, { crew: [], rivals }, { crew: [{ id: 'crew-0', role: 'muscle' }, { id: 'crew-1', role: 'runner' }, { id: 'crew-2', role: 'runner' }], rivals: [] },
  // More people than bodies: somebody has to be worn twice.
  { crew: [...crew, { id: 'x1' }, { id: 'x2', role: 'spotter' }], rivals: [...rivals, { id: 'y1', role: 'watcher' }], lead: 'x1' },
].map((c) => ({ ...c, cast: Object.fromEntries(castFight(c)) }));
const equipment = Object.fromEntries(['baseball-bat', 'folding-knife', 'first-handgun', 'handgun', 'fists', 'unarmed', 'none', '', 'lead-pipe', 'kitchen-knife'].map((e) => [e, heldKind(e)]));

// -----------------------------------------------------------------------------

const text = JSON.stringify({ source: 'web/fight-module/{body,body-poses,people}.js', joints, units, poses, cast, exchange, skin, footing, casts, equipment }) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(fixture, 'utf8') !== text) {
    console.error('night-person-web.json is behind web/fight-module/. Port the change, then run this without --check.');
    process.exit(1);
  }
  console.log(`night-person-web.json matches the web: ${poses.length} poses, ${exchange.length} steps of an exchange, ${casts.length} casts.`);
} else {
  writeFileSync(fixture, text);
  console.log(`wrote ${poses.length} poses, ${exchange.length} steps of an exchange and ${casts.length} casts, ${(text.length / 1024).toFixed(0)} KB`);
}
