#!/usr/bin/env node
/**
 * build-night-people.mjs — the web's fight bodies, in a form Godot can open.
 *
 * The web is the original (PORTING.md §1). `web/tools/build-fight-people.mjs`
 * made the ten bodies in `art/v3/fight3d/`, and this only repacks them. Two
 * things about those files stop Godot 4.7:
 *
 *   - they require KHR_mesh_quantization, which it does not have, for one
 *     reason: their normals are single bytes. They are written out in full here;
 *   - every point's own colour is called `_PAINT`, and Godot drops an attribute
 *     it has no name for. Here it is COLOR_0, the same bytes.
 *
 * Nothing else about a body changes: the points, the skin, the 24 joints and
 * the texture (moved out to its own .jpg, so that Godot can be told how to keep
 * it) are the registered file's own bytes.
 *
 *   node tools/build-night-people.mjs           write data/night-people.json + data/night/people/
 *   node tools/build-night-people.mjs --check   fail if either has drifted
 *
 * `night-people.json` also carries what the web keeps as plain tables: every
 * body's height, who is cast by what (people.js) and the whole-body poses
 * (body-poses.js). The code around those tables is ported by hand, in
 * scripts/night/night_people.gd and night_poses.gd.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const godotRoot = resolve(here, '..');
const repo = resolve(godotRoot, '..');
const from = resolve(repo, 'art/v3/fight3d');
const OUT = resolve(godotRoot, 'data/night-people.json');
const OUT_DIR = resolve(godotRoot, 'data/night/people');
const check = process.argv.includes('--check');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const fail = (text) => { console.error(text); process.exit(1); };

// ---- the tables -------------------------------------------------------------

/** Both files keep some of these to themselves, so each is read from a copy that
 *  hands them over. */
async function tables() {
  const dir = mkdtempSync(join(tmpdir(), 'night-people-'));
  const open = (file, names) => {
    const copy = join(dir, file.replace(/\.js$/, '.mjs'));
    writeFileSync(copy, `${readFileSync(resolve(repo, 'web/fight-module', file), 'utf8')}\nexport {${names}};\n`);
    return import(pathToFileURL(copy).href);
  };
  try {
    const p = await open('people.js', 'LOOK,CREW,HEAVY,LIGHT,LEAD'), b = await open('body-poses.js', 'base');
    return { heights: p.BODIES, casting: { look: p.LOOK, crew: p.CREW, heavy: p.HEAVY, light: p.LIGHT, lead: p.LEAD }, poses: { base: b.base, guard: b.POSES.GUARD, act: b.POSES.ACT } };
  } finally { rmSync(dir, { recursive: true }); }
}

// ---- one body ---------------------------------------------------------------

function repack(id, bytes) {
  const length = bytes.readUInt32LE(12), gltf = JSON.parse(bytes.toString('utf8', 20, 20 + length)), bin = bytes.subarray(28 + length);
  const primitive = gltf.meshes[0].primitives[0], given = primitive.attributes;
  const raw = (view) => { const v = gltf.bufferViews[view]; return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); };

  const chunks = [], bufferViews = [], accessors = [];
  let at = 0;
  const lay = (data, more = {}) => {
    const gap = (4 - at % 4) % 4;
    if (gap) { chunks.push(Buffer.alloc(gap)); at += gap; }
    bufferViews.push({ buffer: 0, byteOffset: at, byteLength: data.length, ...more });
    chunks.push(data); at += data.length;
    return bufferViews.length - 1;
  };
  const keep = (index) => {
    const a = gltf.accessors[index], v = gltf.bufferViews[a.bufferView];
    if (a.byteOffset) fail(`${id}: accessor ${index} starts inside its view, which build-fight-people.mjs never writes`);
    accessors.push({ ...a, bufferView: lay(raw(a.bufferView), { ...(v.target ? { target: v.target } : {}), ...(v.byteStride ? { byteStride: v.byteStride } : {}) }) });
    return accessors.length - 1;
  };
  const wholeNormals = (index) => {
    const a = gltf.accessors[index], v = gltf.bufferViews[a.bufferView], data = raw(a.bufferView), out = Buffer.alloc(a.count * 12);
    if (a.componentType !== 5120 || !a.normalized) fail(`${id}: its normals are no longer single bytes. Look again at what else changed.`);
    for (let i = 0; i < a.count; i++) {
      const n = [0, 1, 2].map((k) => Math.max(-1, data.readInt8(i * (v.byteStride ?? 3) + k) / 127)), l = Math.hypot(...n) || 1;
      n.forEach((c, k) => out.writeFloatLE(c / l, i * 12 + k * 4));
    }
    accessors.push({ bufferView: lay(out, { target: 34962, byteStride: 12 }), componentType: 5126, count: a.count, type: 'VEC3' });
    return accessors.length - 1;
  };

  const attributes = {
    POSITION: keep(given.POSITION), NORMAL: wholeNormals(given.NORMAL), TEXCOORD_0: keep(given.TEXCOORD_0),
    JOINTS_0: keep(given.JOINTS_0), WEIGHTS_0: keep(given.WEIGHTS_0), COLOR_0: keep(given._PAINT),
  };
  const indices = keep(primitive.indices), skin = gltf.skins[0];
  const json = {
    asset: { version: '2.0', generator: 'piritori build-night-people' }, scene: gltf.scene, scenes: gltf.scenes, nodes: gltf.nodes,
    meshes: [{ name: id, primitives: [{ attributes, indices }] }],
    skins: [{ ...skin, inverseBindMatrices: keep(skin.inverseBindMatrices) }], accessors, bufferViews, buffers: [{ byteLength: at }],
  };
  const pad = (b, fill) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4, fill)]);
  const text = pad(Buffer.from(JSON.stringify(json)), 32), body = pad(Buffer.concat(chunks), 0), head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + body.length, 8);
  head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  mid.writeUInt32LE(body.length, 0); mid.writeUInt32LE(0x004e4942, 4);
  return { glb: Buffer.concat([head, text, mid, body]), jpg: Buffer.from(raw(gltf.images[0].bufferView)), joints: skin.joints.length, points: gltf.accessors[given.POSITION].count };
}

// ---- how Godot is to keep them ----------------------------------------------

/** What differs from the importer's own choices. The rest it fills in itself. */
const SETTINGS = {
  // No coarser copies, no second mesh for shadows, no tangents: a body is only
  // ever near, and those three are half again its size in the download.
  glb: { importer: 'scene', type: 'PackedScene', params: ['meshes/ensure_tangents=false', 'meshes/generate_lods=false', 'meshes/create_shadow_meshes=false', 'animation/import=false'] },
  // As small as the .jpg it came from (lossless is four times that), with
  // smaller copies of itself for a person across the yard.
  jpg: { importer: 'texture', type: 'CompressedTexture2D', params: ['compress/mode=1', 'compress/lossy_quality=0.9', 'mipmaps/generate=true', 'detect_3d/compress_to=0'] },
};
const settled = (file, kind) => existsSync(`${file}.import`) && SETTINGS[kind].params.every((line) => readFileSync(`${file}.import`, 'utf8').includes(`\n${line}\n`));
const settle = (file, kind) => {
  const { importer, type, params } = SETTINGS[kind];
  writeFileSync(`${file}.import`, `[remap]\n\nimporter="${importer}"\ntype="${type}"\n\n[params]\n\n${params.join('\n')}\n`);
};

// ---- write or check ---------------------------------------------------------

const register = JSON.parse(readFileSync(resolve(from, 'people.json'), 'utf8')), { heights, casting, poses } = await tables();
const names = Object.keys(heights), people = {}, files = [];
if (names.slice().sort().join() !== Object.keys(register.people).sort().join()) fail('people.js and art/v3/fight3d/people.json do not name the same bodies.');
for (const id of names) {
  const row = register.people[id], bytes = readFileSync(resolve(from, row.file));
  if (bytes.length !== row.bytes || sha(bytes) !== row.sha256) fail(`BODY MISMATCH: art/v3/fight3d/${row.file} is not the file people.json registers.`);
  if (row.height !== heights[id]) fail(`${id} stands ${row.height} in people.json and ${heights[id]} in people.js.`);
  const made = repack(id, bytes);
  people[id] = { height: row.height, points: made.points, triangles: row.triangles, joints: made.joints, texture: row.texture };
  files.push([`${id}.glb`, 'glb', made.glb], [`${id}.jpg`, 'jpg', made.jpg]);
}
const json = JSON.stringify({ _generated: 'godot/tools/build-night-people.mjs from art/v3/fight3d and web/fight-module/{people,body-poses}.js — do not edit', people, casting, poses });
const stale = files.filter(([name, kind, bytes]) => { const at = resolve(OUT_DIR, name); return !existsSync(at) || !readFileSync(at).equals(bytes) || !settled(at, kind); });

if (check) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== json) fail('DRIFT: data/night-people.json is stale. Run: node tools/build-night-people.mjs');
  if (stale.length) fail(`DRIFT: data/night/people/ is missing or stale (${stale.map(([name]) => name).join(', ')}). Run: node tools/build-night-people.mjs`);
  console.log(`NIGHT PEOPLE OK: ${names.length} bodies match art/v3/fight3d/people.json.`);
} else {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT, json);
  for (const [name, kind, bytes] of stale) { const at = resolve(OUT_DIR, name); writeFileSync(at, bytes); if (!settled(at, kind)) settle(at, kind); }
  console.log(`wrote data/night-people.json  (${(json.length / 1024).toFixed(1)} KB)\nwrote ${stale.length} of ${files.length} files into data/night/people/  (${(files.reduce((n, f) => n + f[2].length, 0) / 1048576).toFixed(1)} MB in all)`);
}
