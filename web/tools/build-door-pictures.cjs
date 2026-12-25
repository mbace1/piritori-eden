#!/usr/bin/env node
// The moving pictures a door is met with (art/v3/doors/), photographed in the
// same 3D place, with the same people, that the fight would be in. Owner,
// 2026-12-25: 3D "can be tested as added visuals, since we don't have reliable
// 2d". The game itself stages them (night3d/scenes.js `meet`), so the buyer on
// the picture stands where he stands when the deal goes bad.
//
//   NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs              every door
//   NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs sale-park-bench
//   NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs --walk      what he sees on foot at night (art/v3/rides/walk-night.mp4)
//   NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs --places    the places themselves, empty, at eye level (art/v3/places/)
//   STILL=/tmp/try TRY='[{"eye":[0,1.6,3],"look":[0,2,-6]}]' ... --places hakaniemi   one frame from each spot, to choose one
//   STILL=/tmp/try FRAME='{"aside":1}' ... only one frame, to try a framing (scenes.js `meet`)
//
// Needs Playwright's Chromium and ffmpeg. About a minute a door on a machine
// with no graphics card; doors can be built side by side. art/v3/doors/doors.json
// is the register the game reads: a door that is not in it keeps its painted plate.
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');

const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.join(ROOT, 'art/v3/doors');
const W = 960, H = 576, FPS = 24, SECONDS = 4, BLEND = .5, FRAMES = Math.round((SECONDS + BLEND) * FPS);
const doors = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/doors-v1.json'), 'utf8')).templates.filter(t => t.fight && t.choices.some(c => c.escalates));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});

// On foot, past the bar on the tram street: his own eyes, at a walking pace,
// nobody in it, and none of the bins a fight has to have.
const STREET = 'watch-back-door', PACE = 1.3, RIDES = path.join(ROOT, 'art/v3/rides');
const step = s => { const k = Math.sin(s * Math.PI * 1.85), x = -8 + s * PACE; return { eye: [x, 1.64 + Math.abs(k) * .028, -3.1 + k * .014], look: [x + 6, 1.75 + Math.abs(k) * .010, -6.1 + .25 * Math.sin(s * .8)] }; };
const EMPTY = [['locations.js', 'for(const [cell,v]of cover){', 'for(const [cell,v]of []){'], ['scenes.js', 'function meet(world,kind,frame={}){', `function meet(world,kind,frame={}){
    for(const u of at.units())hide(at.actor(u.id));const {width,height}=at.view(),h=12*Math.tan(Math.PI/9),view=f=>{const c=new T.PerspectiveCamera();c.position.set(...f.eye);c.lookAt(...f.look);return {position:c.position,quaternion:c.quaternion,left:-h*width/height/2,right:h*width/height/2,top:h/2,bottom:-h/2,depth:6};},token=at.focus.open({kind:'scene',shot:view(frame),strength:1});return f=>at.focus.shot(view(f),token);`]];

// The places themselves (art/v3/places/), from where somebody would stand, with
// nobody in them. Owner, 2026-12-25, on the paintings seen from above: "No need
// to show the empty squares concept art.. those were mainly meant as backgrounds
// if the 2d style would have worked".
const HERE = path.join(ROOT, 'art/v3/places');
const PLACES = {
  piritori: { door: 'watch-back-door', eye: [5, 1.6, 1.5], look: [-1, 1.7, -6.4], by: [-.25, 0, 0] },
  hakaniemi: { door: 'pickup-fish-stall', eye: [4.4, 1.5, -4.4], look: [12, 1.8, -5.6], by: [.35, 0, 0] },
  vaasankatu: { door: 'watch-back-door', eye: [-5, 1.6, 1.5], look: [1, 1.7, -6.4], by: [.25, 0, 0] },
  linjat_yard: { door: 'pickup-yard-van', eye: [-5, 1.6, 1.5], look: [1, 1.7, -6.4], by: [.25, 0, 0] },
  suvilahti: { door: 'pickup-boiler-hall', eye: [-1, .6, 1.5], look: [-6, 2.2, -6], by: [-.2, .05, 0] },
  sornainen_harbour: { door: 'sale-quay-shift', eye: [-7, 1.5, -4.4], look: [6, 1.9, -6.2], by: [.35, 0, 0] },
  karhupuisto: { door: 'sale-park-bench', eye: [-7, 1.5, -4.4], look: [6, 1.9, -6.2], by: [.35, 0, 0] },
  torkkelinmaki: { door: 'hit-courtyard-ledger', eye: [2, .5, 2.5], look: [-2, 1.6, -6.4], by: [-.25, .05, 0] },
  harju: { door: 'hit-courtyard-ledger', eye: [-7, 1.5, -4.4], look: [6, 1.9, -6.2], by: [.35, 0, 0] },
};
const from = f => s => { const k = Math.sin(s / (SECONDS + BLEND) * Math.PI * 2) * .5 + .5; return { eye: f.eye.map((v, i) => v + (f.by?.[i] ?? 0) * k), look: f.look }; };

async function shoot(browser, base, door, walk = null) {
  const choice = door.choices.find(c => c.escalates), dir = fs.mkdtempSync(path.join(os.tmpdir(), `door-${door.id}-`));
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), page = await context.newPage(); page.setDefaultTimeout(40000);
  page.on('console', m => { if (m.type() === 'error') console.error(door.id, m.text()); }); page.on('pageerror', e => console.error(door.id, e.stack));
  if (walk) for (const [file, from, to] of EMPTY) await page.route(url => url.pathname.endsWith(`/${file}`), async route => { const body = await (await route.fetch()).text(); if (body.split(from).length !== 2) throw Error(`${file} has changed; look at EMPTY`); await route.fulfill({ contentType: 'text/javascript', body: body.replace(from, () => to) }); });
  // Everybody and the rain move by our clock, so every frame is a 24th of a second.
  await page.addInitScript(() => { if (!/crew-run/.test(location.pathname)) return; let now = 0, waiting = []; window.__go = ms => { now += ms; const due = waiting; waiting = []; for (const f of due) try { f(now); } catch (e) { console.error(e); } }; performance.now = () => now; window.requestAnimationFrame = f => waiting.push(f); window.cancelAnimationFrame = () => {}; });
  await page.goto(`${base}/web/?skip`); await page.evaluate(() => { localStorage.setItem('piritori-people', 'new'); localStorage.setItem('piritori-fight-sharpness', '4'); });
  await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case)); await page.locator('#beginButton').click(); await page.waitForSelector('.city-map');
  // A night with this door on the board, and dice that make the deal go bad.
  await page.evaluate(async ({ id, anchor, choice, odds }) => {
    const { deterministicRoll } = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /v3\/state\.js/.test(n)));
    const s = structuredClone(window.__ptv3.state), crew = window.__ptv3.data.content.crew.map(c => c.id).slice(0, 2);
    Object.assign(s, { scheduleIndex: 15, selectedAnchor: anchor, recruited: crew, deployed: [...crew], cash: 200, intel: 9, dice: 1 }); s.stock.piri = 3;
    while (deterministicRoll(s, `escalate:${id}:${choice}`) >= odds) s.dice += 1;
    s.doors = { offers: { 15: [{ template: id, anchor }] }, taken: {} }; window.__ptv3.debug.setState(s);
  }, { id: door.id, anchor: door.anchors[0], choice: choice.id, odds: choice.escalates });
  await page.locator(`[data-action="look-door"][data-door="${door.id}"]`).click();
  await page.locator(`[data-action="take-door"][data-door="${door.id}"]`).click(); await page.locator('[data-action="open-encounter"]').click();
  await page.locator(`[data-action="choose"][data-choice="${choice.id}"]`).click(); await page.waitForURL(/crew-run/);
  const go = (ms, n = 1) => page.evaluate(async ([ms, n]) => { for (let i = 0; i < n; i++) { window.__go(ms); await new Promise(r => setTimeout(r, 0)); } }, [ms, n]);
  const until = async (what, ready) => { for (let i = 0; !(await page.evaluate(ready)); i++) { if (i > 900) throw Error(`${door.id}: ${what} never came`); await go(50); await page.waitForTimeout(20); } };
  await until('the place', () => Boolean(window.fightModule) && !fightModule.metrics().busy && document.getElementById('loading').hidden); await go(16, 4);
  // The place is only drawn while a fight is on, so start it and let its own opening play out.
  await page.locator('#crew-deploy').click(); await go(50, 4); await until('the first turn', () => !fightModule.metrics().busy); await go(50, 4);
  await page.addStyleTag({ content: 'body>*:not(#arena):not(:has(#arena)),#arena>*:not(canvas),.scene-line,#labels{visibility:hidden!important}canvas{visibility:visible!important}' });
  // The place also stands still behind an open window.
  await page.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); });
  await page.evaluate(([kind, frame]) => { window.__look = fightModule.meeting(kind, frame); }, [door.kind, walk ? walk.see(0) : JSON.parse(process.env.FRAME || '{}')]); await go(1000 / FPS, 14);
  if (process.env.STILL && walk) {
    const tries = process.env.TRY ? JSON.parse(process.env.TRY) : [walk.see(0)];
    for (const [i, f] of tries.entries()) { await page.evaluate(f => window.__look(f), f); await go(1000 / FPS, 3); await page.screenshot({ path: `${process.env.STILL}-${walk.id}-${i}.png` }); }
    await context.close(); return;
  }
  if (process.env.STILL) { await page.screenshot({ path: `${process.env.STILL}-${door.id}.png` }); await context.close(); return; }
  for (let i = 0; i < FRAMES; i++) { if (walk) await page.evaluate(f => window.__look(f), walk.see(i / FPS)); await go(1000 / FPS); await page.screenshot({ path: path.join(dir, `${String(i).padStart(3, '0')}.png`) }); }
  await context.close();
  const moved = new Set(fs.readdirSync(dir).map(f => sha(path.join(dir, f)))).size;
  if (moved < FRAMES * .8) throw Error(`${door.id}: only ${moved} of ${FRAMES} frames differ; nothing is moving`);
  // The end melts into the beginning, so the loop has no seam.
  const to = walk?.out ?? OUT, id = walk?.id ?? door.id, loop = path.join(to, `${id}.mp4`), poster = path.join(to, `${id}.jpg`), run = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args]); if (r.status) throw Error(String(r.stderr)); };
  const input = ['-framerate', String(FPS), '-i', path.join(dir, '%03d.png')];
  run([...input, '-filter_complex', `[0]${walk?.small ? 'scale=800:480:flags=lanczos,' : ''}split[a][b];[a]trim=start=${BLEND}:end=${SECONDS + BLEND},setpts=PTS-STARTPTS[main];[b]trim=end=${BLEND},setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=${BLEND}:offset=${SECONDS - BLEND},format=yuv420p[v]`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-movflags', '+faststart', '-an', loop]);
  if (walk?.small) { fs.rmSync(dir, { recursive: true, force: true }); console.log(`${id}  ${(fs.statSync(loop).size / 1024).toFixed(0)} KB  moves ${moves(loop)}`); return; }
  run(['-ss', '0', '-i', loop, '-frames:v', '1', '-q:v', '4', poster]);
  fs.rmSync(dir, { recursive: true, force: true }); console.log(`${id}  ${(fs.statSync(loop).size / 1024).toFixed(0)} KB  poster ${(fs.statSync(poster).size / 1024).toFixed(0)} KB`);
}

const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
/** How much a loop moves: the average change of a pixel, of 255, from one second
 *  to the next. The first ones were a still picture for four seconds (0.01) and
 *  every frame of them differed, by its film grain. */
function moves(file) {
  const w = W / 2, h = H / 2, r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=1,scale=${w}:${h}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 }), n = w * h, seconds = Math.floor(r.stdout.length / n);
  let sum = 0; for (let s = 1; s < seconds; s++) for (let i = 0; i < n; i++) sum += Math.abs(r.stdout[s * n + i] - r.stdout[(s - 1) * n + i]);
  return +(sum / n / (seconds - 1)).toFixed(2);
}
/** The register, from what is in the folder. */
function register() {
  const pictures = {}; for (const { id } of doors) { const loop = path.join(OUT, `${id}.mp4`), poster = path.join(OUT, `${id}.jpg`); if (fs.existsSync(loop) && fs.existsSync(poster)) pictures[id] = { loop: `${id}.mp4`, poster: `${id}.jpg`, moves: moves(loop), sha256: { loop: sha(loop), poster: sha(poster) } }; }
  fs.writeFileSync(path.join(OUT, 'doors.json'), `${JSON.stringify({ schema_version: 1, status: 'on-trial', source: 'web/tools/build-door-pictures.cjs, from the game\'s own 3D places', note: 'Owner, 2026-12-25: tested as added visuals. Not approved final art. Aatami is played by a stand-in body.', width: W, height: H, seconds: SECONDS, pictures }, null, 2)}\n`);
}
/** The same for the places: which set each was filmed in and from where. */
function registerPlaces() {
  const pictures = {}; for (const [id, f] of Object.entries(PLACES)) { const loop = path.join(HERE, `${id}.mp4`), poster = path.join(HERE, `${id}.jpg`); if (fs.existsSync(loop) && fs.existsSync(poster)) pictures[id] = { loop: `${id}.mp4`, poster: `${id}.jpg`, set: f.door, moves: moves(loop), sha256: { loop: sha(loop), poster: sha(poster) } }; }
  fs.writeFileSync(path.join(HERE, 'places.json'), `${JSON.stringify({ schema_version: 1, status: 'on-trial', source: 'web/tools/build-door-pictures.cjs --places, from the game\'s own 3D places', note: 'Owner, 2026-12-25: "No need to show the empty squares concept art". These stand in their place. Tested as added visuals, not approved final art. The sets are the fight\'s, not surveyed places.', width: W, height: H, seconds: SECONDS, pictures }, null, 2)}\n`);
}
(async () => {
  const wanted = process.argv.slice(2), only = wanted.filter(a => !a.startsWith('--')), named = id => !only.length || only.includes(id); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(HERE, { recursive: true });
  const films = wanted.includes('--walk') ? [{ id: 'walk-night', door: STREET, out: RIDES, small: true, see: step }] : wanted.includes('--places') ? Object.entries(PLACES).filter(([id]) => named(id)).map(([id, f]) => ({ id, door: f.door, out: HERE, see: from(f) })) : null;
  if (!wanted.includes('--register')) {
    await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), base = `http://127.0.0.1:${server.address().port}`;
    try { for (const film of films ?? doors.filter(d => named(d.id)).map(d => ({ door: d.id }))) await shoot(browser, base, doors.find(d => d.id === film.door), films && film); } finally { await browser.close(); server.close(); }
  }
  if (process.env.STILL) return;
  if (wanted.includes('--places')) registerPlaces(); else if (!films) register();
})().catch(e => { console.error(e); process.exit(1); });
