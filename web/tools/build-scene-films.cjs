#!/usr/bin/env node
// The story's films (art/v3/films/), shot by shot, in the game's own 3D places
// with the game's own people (design/STORY_PLAN.md §5). Owner, 2026-12-25:
// "Even cinematic story telling moments. Add 3d assets as needed, use current
// and expand". Each shot is taken twice: `wide` for a computer and `tall` for a
// phone held upright, because a wide picture cut to a phone loses its people.
//
//   NODE_PATH=$(npm root -g) node web/tools/build-scene-films.cjs                       every shot
//   NODE_PATH=$(npm root -g) node web/tools/build-scene-films.cjs arrival-steps tall    one shot, one shape
//   STILL=/tmp/try ... arrival-steps      three frames of it (start, middle, end), to look at before filming
//   ... --register                        only write films.json again
//
// Needs Playwright's Chromium and ffmpeg. Two or three minutes a shot and shape
// on a machine with no graphics card. web/js/v3/cinema.js plays them.
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');

const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.join(ROOT, 'art/v3/films'), FPS = 24;
const SHAPES = { wide: [960, 576], tall: [540, 960] };
const ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 2.2, clamp = k => Math.max(0, Math.min(1, k)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// A shot is where the camera is, where the tram has got to and where people
// stand, `s` seconds in. x runs along the street (the tram comes from +x), z
// goes from the houses (-7) to where the fight would be (+). A person faces
// `way` radians: 0 looks at +z, -PI/2 at -x.
const SHOTS = {
  // Kallio goes by, through the wet glass of the 3 (art-src/ride/).
  'arrival-window': { ride: 'night', seconds: 5.2, see: (s, tall) => tall ? { fov: 74 } : {} },
  // The 3 comes in out of the rain.
  'arrival-comes': { door: 'watch-back-door', seconds: 4.6, see(s, tall) {
    const k = clamp(s / 4.4), at = tall ? { eye: [-1.6, .78, -4.35], look: [6, 1.75, -2.5] } : { eye: [-2.5, .62, -4.5], look: [6.6, 1.55, -2.6] };
    return { eye: mix(at.eye, [at.eye[0] + .35, at.eye[1] + .1, at.eye[2]], ease(k)), look: at.look, tram: 27 * (1 - out(k)) };
  } },
  // Aatami walks away from it into the square, with everything he owns in a bag.
  'arrival-steps': { door: 'watch-back-door', seconds: 6, see(s, tall) {
    const x = 4.9 - s * 1.12, z = -3.62 - s * .05, cam = 7.0 - s * .78;
    return { tram: 0, eye: tall ? [cam - .5, 1.62, -3.45] : [cam, 1.55, -3.35], look: tall ? [cam - 5.5, 1.45, -4.35] : [cam - 5.5, 1.5, -4.75],
      people: { aatami: { at: [x, 0, z], way: -Math.PI / 2 - .05, does: 'walk', pace: 1.12, bag: true } } };
  } },
  // Up the street, a sign that cannot make up its mind.
  'arrival-sign': { door: 'watch-back-door', seconds: 4.4, see(s, tall) {
    const k = ease(clamp(s / 4.4)); return { tram: 0, eye: mix(tall ? [6.7, 1.5, -5.0] : [5.8, 1.5, -4.6], tall ? [6.1, 1.5, -5.2] : [5.1, 1.48, -4.95], k), look: tall ? [3.2, 2.45, -6.3] : [3.2, 2.55, -6.25] };
  } },
  // Somebody has seen him come.
  'arrival-watched': { door: 'watch-back-door', seconds: 6, see(s, tall) {
    const k = ease(clamp(s / 6)), him = [-2.35, .02, -5.55];
    return { tram: 0, eye: mix(tall ? [-3.3, 1.5, -1.5] : [-4.0, 1.5, -1.9], tall ? [-3.0, 1.5, -2.35] : [-3.5, 1.5, -2.6], k), look: tall ? [-2.05, 1.32, -6] : [-1.35, 1.5, -6.2],
      people: { hat: { at: him, way: .62 - .55 * ease(clamp((s - 1.6) / 1.4)), does: 'idle', hat: true } } };
  } },
};

// A fur hat with its flaps down, for whoever plays him: a smooth crown in seams,
// fur turned up over the forehead, fur over the ears and the neck. +z is his face.
const HAT = `function furHat(){
    const hat=new T.Group(),fur=new T.MeshStandardMaterial({color:0x8d7a64,roughness:1}),under=new T.MeshStandardMaterial({color:0x5e4e3e,roughness:1}),cloth=new T.MeshStandardMaterial({color:0x2a2622,roughness:.55}),cord=new T.MeshStandardMaterial({color:0x191614,roughness:.8});
    const put=(part,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(part.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(part.n,3));g.setIndex([...part.i]);const o=new T.Mesh(g,m);o.castShadow=true;hat.add(o);};
    let seed=7;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296,at=(a,y,r)=>[Math.sin(a)*(.113+r),y,Math.cos(a)*(.124+r)],tufts=[],mix=(a,b,k)=>a+(b-a)*k;
    // The crown, in six pieces sewn together.
    const line=S.curve([[0,-.01,0],[.004,.045,0],[.000,.085,0],[-.018,.116,0],[-.052,.136,0],[-.112,.143,0]],4);
    put(S.skin(line.map(([r,y])=>Array.from({length:48},(_,k)=>{const a=k/48*Math.PI*2,seam=Math.abs(Math.sin(a*3));return at(a,y,r-(seam<.14?.0035:0)*(r>-.09?1:0));})),{wrap:true,inside:[0,.03,0],sharp:.4}),cloth);
    // A piece of fur: from a to b round the head, between two heights, standing off it by out.
    const piece=(a0,a1,low,high,out)=>{const N=20,M=6,face=(o,k)=>Array.from({length:M+1},(_,m)=>{const u=k/N,v=m/M,e=1-Math.max(0,Math.abs(u*2-1)-.72)*1.6;return at(mix(a0,a1,u),mix(low(u),high(u),v),.004+(o?out*e*(1-Math.max(0,v-.8)*2.2):0));});
      put(S.skin(Array.from({length:N+1},(_,k)=>[...face(1,k),...face(0,k).reverse()]),{wrap:true,inside:at((a0+a1)/2,(low(.5)+high(.5))/2,out/2),sharp:.3}),under);
      for(let k=0;k<Math.abs(a1-a0)*620;k++){const u=rnd(),v=rnd(),a=mix(a0,a1,u),y=mix(low(u),high(u),v),e=1-Math.max(0,Math.abs(u*2-1)-.72)*1.6,b=at(a,y,.002+out*e),q=()=>(rnd()-.5)*.8,l=.015+rnd()*.012;tufts.push([b,[b[0]+(Math.sin(a)*.75+q())*l,b[1]+(-.45+q()*.8)*l,b[2]+(Math.cos(a)*.75+q())*l],.0052+rnd()*.0035]);}};
    const hang=(top,deep)=>u=>top-deep*Math.sin(Math.min(1,Math.max(0,u*1.0))*Math.PI)**.55;
    piece(-.98,.98,()=>.004,u=>.092-.012*Math.abs(u*2-1),.026);
    for(const s of [-1,1])piece(s*1.02,s*2.02,hang(-.012,.150),()=>.050,.022);
    piece(2.06,4.22,hang(-.02,.085),()=>.050,.020);
    for(const s of [-1,1])put(S.tube(S.curve([at(s*1.5,-.155,.012),at(s*1.45,-.185,.006),at(s*1.36,-.215,.012),at(s*1.42,-.245,.010)],4),.0026,{seg:6}),cord);
    put(S.spikes(tufts,[0,0,0]),fur);return hat;}`;

// What replaces `meet` in web/night3d/scenes.js while filming: the same people
// and the same camera, but every frame says where they are.
const STAGE = ['scenes.js', 'function meet(world,kind,frame={}){', `function meet(world,kind,frame={}){
    const units=at.units(),everyone=units.map(u=>at.actor(u.id)),cast={aatami:everyone.find(a=>a.id==='aatami')??everyone[0],hat:at.actor((units.find(u=>u.side==='enemy'&&/fixer|watcher|buyer|local/.test(u.archetype??u.role??''))??units.find(u=>u.side==='enemy')).id)};
    for(const a of everyone){a.staged=a.bare=true;a.calm='easy';a.covered=false;a.prop.visible=false;a.play('talk',.01);a.play('idle');hide(a);}
    // The tram is one thing (crew-run/things.js), its beam and the glow on its lamp are the night's.
    const tram=[],c=new T.Vector3(),car=world.getObjectByName('tram');world.updateMatrixWorld(true);if(!car)throw Error('no tram');tram.push([car,car.position.x]);
    world.traverse(o=>{const p=o.getWorldPosition(c);if((o.isSpotLight||o.isSprite)&&Math.abs(p.x-5.7)<.05&&Math.abs(p.y-.86)<.05){tram.push([o,o.position.x]);if(o.target)tram.push([o.target,o.target.position.x]);}});if(tram.length<4)throw Error('the headlamp has moved');
    let bag=null,hat=null;const doing=new Map();world.add(things);
    const {width,height}=at.view(),h=12*Math.tan(Math.PI/9),view=f=>{const c=new T.PerspectiveCamera();c.position.set(...f.eye);c.lookAt(...f.look);return {position:c.position,quaternion:c.quaternion,left:-h*width/height/2,right:h*width/height/2,top:h/2,bottom:-h/2,depth:f.depth??6};},token=at.focus.open({kind:'scene',shot:view(frame),strength:1});
    const set=f=>{
      for(const [o,x] of tram)o.position.x=x+(f.tram??0);
      for(const [who,p] of Object.entries(f.people??{})){const a=cast[who];if(!doing.has(a))show(a);a.group.position.set(...p.at);a.group.rotation.y=p.way;if(doing.get(a)!==p.does){doing.set(a,p.does);if(p.pace)a.setWalkSpeed(p.pace);a.play(p.does);}
        if(p.bag){bag??=sack(new T.Vector3(),0);a.group.updateMatrixWorld(true);const g=a.bones.get('RightHand').getWorldPosition(new T.Vector3());bag.position.set(g.x,g.y-bag.userData.grip-.05,g.z);bag.rotation.y=p.way+Math.PI/2+.34;}
        if(p.hat){if(!hat)things.add(hat=furHat());
          a.group.updateMatrixWorld(true);const head=a.bones.get('Head'),top=a.crown();hat.position.copy(top).setY(top.y-.082);hat.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),p.way);}
      }
      at.focus.shot(view(f),token);
    };
    set(frame);return set;`];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const doors = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/doors-v1.json'), 'utf8')).templates;
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const run = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args]); if (r.status) throw Error(String(r.stderr)); };

function cutFilm(dir, frames, id, shape) {
  const film = path.join(OUT, `${id}-${shape}.mp4`), still = path.join(OUT, `${id}-${shape}.jpg`);
  run(['-framerate', String(FPS), '-i', path.join(dir, '%03d.png'), '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-movflags', '+faststart', '-an', film]);
  // The still stands for the shot where nothing may move, so it is its middle.
  run(['-i', path.join(dir, `${String(Math.floor(frames * .6)).padStart(3, '0')}.png`), '-q:v', '4', still]);
  fs.rmSync(dir, { recursive: true, force: true }); console.log(`${id} ${shape}  ${(fs.statSync(film).size / 1024).toFixed(0)} KB`);
}
/** From the seat of the 3: the ride's own page draws it, by the second. */
async function seat(browser, base, id, shape) {
  const shot = SHOTS[id], [width, height] = SHAPES[shape], page = await browser.newPage({ viewport: { width, height } }), frames = Math.round(shot.seconds * FPS), dir = fs.mkdtempSync(path.join(os.tmpdir(), `film-${id}-`));
  page.on('pageerror', e => { throw e; });
  await page.goto(`${base}/art-src/ride/ride.html?m=${shot.ride}`); await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const at = s => page.evaluate(([t, o]) => window.view(t, o), [1 + s, shot.see(s, shape === 'tall')]);
  if (process.env.STILL) { for (const [n, k] of [0, .5, .98].entries()) { await at(shot.seconds * k); await page.screenshot({ path: `${process.env.STILL}-${id}-${shape}-${n}.png` }); } }
  else for (let i = 0; i < frames; i++) { await at(i / FPS); await page.screenshot({ path: path.join(dir, `${String(i).padStart(3, '0')}.png`) }); }
  await page.close(); if (process.env.STILL) fs.rmSync(dir, { recursive: true }); else cutFilm(dir, frames, id, shape);
}

async function shoot(browser, base, id, shape) {
  if (SHOTS[id].ride) return seat(browser, base, id, shape);
  const shot = SHOTS[id], tall = shape === 'tall', [width, height] = SHAPES[shape], door = doors.find(d => d.id === shot.door), choice = door.choices.find(c => c.escalates);
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 }), page = await context.newPage(); page.setDefaultTimeout(60000);
  page.on('pageerror', e => console.error(id, e.stack));
  await page.route(url => url.pathname.endsWith('/locations.js'), async route => { const body = await (await route.fetch()).text(), from = 'dress(id,cover).forEach('; if (body.split(from).length !== 2) throw Error('locations.js has changed'); await route.fulfill({ contentType: 'text/javascript', body: body.replace(from, 'dress(id,[]).forEach(') }); });
  await page.route(url => url.pathname.endsWith(`/${STAGE[0]}`), async route => { const body = await (await route.fetch()).text(); if (body.split(STAGE[1]).length !== 2) throw Error(`${STAGE[0]} has changed; look at STAGE`); await route.fulfill({ contentType: 'text/javascript', body: `import * as S from '../crew-run/shapes.js?v=1';\n${HAT}\n${body.replace(STAGE[1], () => STAGE[2])}` }); });
  // Everybody and the rain move by our clock, so every frame is a 24th of a second.
  await page.addInitScript(() => { if (!/crew-run/.test(location.pathname)) return; let now = 0, waiting = []; window.__go = ms => { now += ms; const due = waiting; waiting = []; for (const f of due) try { f(now); } catch (e) { console.error(e); } }; performance.now = () => now; window.requestAnimationFrame = f => waiting.push(f); window.cancelAnimationFrame = () => {}; });
  await page.goto(`${base}/web/?skip`); await page.evaluate(() => { localStorage.setItem('piritori-people', 'new'); localStorage.setItem('piritori-fight-sharpness', '4'); });
  await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case)); await page.locator('#beginButton').click(); await page.waitForSelector('.city-map');
  await page.evaluate(async ({ id, anchor, choice, odds }) => {
    const { deterministicRoll } = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /v3\/state\.js/.test(n)));
    const s = structuredClone(window.__ptv3.state), crew = window.__ptv3.data.content.crew.map(c => c.id).slice(0, 2);
    Object.assign(s, { scheduleIndex: 15, selectedAnchor: anchor, recruited: crew, deployed: [...crew], cash: 200, intel: 9, dice: 1 }); s.stock.piri = 3;
    while (deterministicRoll(s, `escalate:${id}:${choice}`) >= odds) s.dice += 1;
    s.doors = { offers: { 15: [{ template: id, anchor }] }, taken: {} }; window.__ptv3.debug.setState(s);
  }, { id: door.id, anchor: door.anchors[0], choice: choice.id, odds: choice.escalates });
  await page.locator(`[data-action="look-door"][data-door="${door.id}"]`).click(); await page.locator(`[data-action="take-door"][data-door="${door.id}"]`).click();
  await page.locator('[data-action="open-encounter"]').click(); await page.locator(`[data-action="choose"][data-choice="${choice.id}"]`).click(); await page.waitForURL(/crew-run/);
  const go = (ms, n = 1) => page.evaluate(async ([ms, n]) => { for (let i = 0; i < n; i++) { window.__go(ms); await new Promise(r => setTimeout(r, 0)); } }, [ms, n]);
  const until = async (what, ready) => { for (let i = 0; !(await page.evaluate(ready)); i++) { if (i > 900) throw Error(`${id}: ${what} never came`); await go(50); await page.waitForTimeout(20); } };
  await until('the place', () => Boolean(window.fightModule) && !fightModule.metrics().busy && document.getElementById('loading').hidden); await go(16, 4);
  await page.locator('#crew-deploy').click(); await go(50, 4); await until('the first turn', () => !fightModule.metrics().busy); await go(50, 4);
  await page.addStyleTag({ content: 'body>*:not(#arena):not(:has(#arena)),#arena>*:not(canvas),.scene-line,#labels{visibility:hidden!important}canvas{visibility:visible!important}' });
  await page.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); });
  await page.evaluate(f => { window.__look = fightModule.meeting('sale', f); }, shot.see(0, tall)); await go(1000 / FPS, 14);
  const frames = Math.round(shot.seconds * FPS), dir = fs.mkdtempSync(path.join(os.tmpdir(), `film-${id}-`));
  if (process.env.STILL) {
    // Somebody walking needs a moment to be walking.
    for (const [n, k] of [0, .5, .98].entries()) { for (let j = 10; j >= 0; j--) { await page.evaluate(f => window.__look(f), shot.see(Math.max(0, shot.seconds * k - j / FPS), tall)); await go(1000 / FPS); } await page.screenshot({ path: `${process.env.STILL}-${id}-${shape}-${n}.png` }); }
    await context.close(); fs.rmSync(dir, { recursive: true }); return;
  }
  for (let i = 0; i < frames; i++) { await page.evaluate(f => window.__look(f), shot.see(i / FPS, tall)); await go(1000 / FPS); await page.screenshot({ path: path.join(dir, `${String(i).padStart(3, '0')}.png`) }); }
  await context.close();
  cutFilm(dir, frames, id, shape);
}
/** What the player reads: which files there are, how long, and their hashes. */
function register() {
  const shots = {}; for (const [id, shot] of Object.entries(SHOTS)) { const files = {}; for (const shape of Object.keys(SHAPES)) { const film = `${id}-${shape}.mp4`, still = `${id}-${shape}.jpg`; if (fs.existsSync(path.join(OUT, film)) && fs.existsSync(path.join(OUT, still))) files[shape] = { film, still, sha256: { film: sha(path.join(OUT, film)), still: sha(path.join(OUT, still)) } }; } if (files.wide && files.tall) shots[id] = { seconds: shot.seconds, ...files }; }
  fs.writeFileSync(path.join(OUT, 'films.json'), `${JSON.stringify({ schema_version: 1, status: 'on-trial', source: 'web/tools/build-scene-films.cjs, from the game\'s own 3D places and people', note: 'Owner, 2026-12-25: "Even cinematic story telling moments". Not approved final art.', shapes: SHAPES, shots }, null, 2)}\n`);
}
(async () => {
  const wanted = process.argv.slice(2), shapes = Object.keys(SHAPES).filter(s => !wanted.some(w => SHAPES[w]) || wanted.includes(s)), ids = Object.keys(SHOTS).filter(id => !wanted.some(w => SHOTS[w]) || wanted.includes(id)); fs.mkdirSync(OUT, { recursive: true });
  if (!wanted.includes('--register')) {
    await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), base = `http://127.0.0.1:${server.address().port}`;
    try { for (const id of ids) for (const shape of shapes) await shoot(browser, base, id, shape); } finally { await browser.close(); server.close(); }
  }
  if (!process.env.STILL) register();
})().catch(e => { console.error(e); process.exit(1); });
