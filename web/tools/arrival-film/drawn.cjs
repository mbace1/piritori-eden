// The arrival, drawn (v4.143): six shots of the game's own live places and people (js/v3/stage.js), and the ride (art-src/ride/ride.html),
// taken frame by frame on the old film's cuts, so the sound and the words still fit.   Serve the repo, then:
//   NODE_PATH=$(npm root -g) node web/tools/arrival-film/drawn.cjs <http://host/> <out dir> <tall|wide> <shot> [every nth frame]
const { chromium } = require('playwright'), fs = require('fs'), [base, out, shape, name, nth = 1] = process.argv.slice(2);
const [W, H] = shape === 'tall' ? [720, 1280] : [1280, 720], T = shape === 'tall';
// like: whose mark he stands on. a, b: the two framings the camera goes between. tram: where it is at a second of the shot.
const slow = q => q * q * (3 - 2 * q), brake = (from, to, long) => t => t >= long ? to : to + (from - to) * (1 - t / long) ** 2, go = (at, from) => t => t < at ? from : from - .5 * 1.5 * Math.min(t - at, 5) ** 2;
const SHOTS = {
  comes: { frames: 108, place: 'piritori-night', like: 'esa', a: ['whole', 1.0], b: ['whole', 1.07], tram: brake(T ? 12 : 16, -1, 4.1) },
  steps: { frames: 140, place: 'piritori-night', who: 'aatami', like: 'esa', a: ['whole', 1.02], b: ['listen', 1], tram: go(1.7, -1), mood: 'wary', tone: [.60, .57, .70], rim: [[1, .74, .38, .55], [1, .70, .36, .8]], acts: [[3.6, 'look']] },
  sign: { frames: 96, place: 'toko-bar', who: 'toko', like: 'toko', a: ['whole', 1.0], b: ['whole', 1.12], flicker: true, acts: [[2.4, 'nod']] },
  watched: { frames: 60, place: 'helsinginkatu', who: 'furhat', like: 'runner', a: ['whole', 1.0], b: ['whole', 1.05], mood: 'cold', tone: [.64, .66, .76], rim: [[.62, .80, 1, .8], [.9, .6, .4, .25]] },
  sees: { frames: 96, place: 'helsinginkatu', who: 'furhat', like: 'runner', a: ['talk', 1.12], b: ['talk', 1.24], mood: 'cold', tone: [.64, .66, .76], rim: [[.62, .80, 1, .8], [.9, .6, .4, .25]], acts: [[1.1, 'look']] },
};
// He stands in the light of the place: a warm or a cold edge on each side of him, a few points wide, and darker towards the feet.
const lit = ([l, r]) => { const v = c => `vec3(${c.slice(0, 3).map(n => n.toFixed(3))}) * ${c[3].toFixed(3)}`; return `vec2 e_ = fwidth(uv) * ${(H / 190).toFixed(2)}; float l_ = max(0., c.a - texture(t, uv - vec2(e_.x, e_.y * .5), 1.).a), r_ = max(0., c.a - texture(t, uv + vec2(e_.x, -e_.y * .5), 1.).a); o = vec4(c.rgb * uTone * uShade_(uShade) + (uShade > 1.5 || uLod > 3. || fwidth(uv).x > .03 ? vec3(0.) : (.25 + c.rgb) * (l_ * ${v(l)} + r_ * ${v(r)})), 1.)`; };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(120000);
  const save = (i, d) => fs.writeFileSync(`${out}/${name}-${String(i).padStart(4, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')), s = SHOTS[name];
  if (name === 'window') { await p.goto(`${base}art-src/ride/ride.html?m=night`); await p.waitForFunction(() => window.ready === true); for (let i = 0; i < 104; i += +nth) { await p.evaluate(([t, o]) => view(t, o), [1 + i / 24, T ? { fov: 74, eye: [.02, 1.36, -.12], at: [1.95, 1.02, -1.55] } : {}]); await p.screenshot({ path: `${out}/${name}-${String(i).padStart(4, '0')}.png` }); } return b.close(); }
  await p.route('**/stage.js*', async r => { const t = await (await r.fetch()).text(); r.fulfill({ contentType: 'text/javascript', body: t.replace('get debug() { return {', 'get debug() { return { real: tram, aim, wake: () => { began ??= clock; },').replace('o = vec4(c.rgb * uTone * uShade_(uShade), 1.)', s.rim ? lit(s.rim) : '$&') }); });
  await p.route('**/stage.json*', async r => { const j = await (await r.fetch()).json(); if (s.who) { for (const v of Object.values(j.views)) if (v.marks?.[s.like]) v.marks[s.who] = v.marks[s.like]; j.tall[s.who] = j.tall[s.like]; } j.tall.first = j.tall[s.like]; if (s.tone) j.tone = s.tone; if (j.tram) j.tram.waits = 1e9; j.tram && (j.tram.every = 1e9); r.fulfill({ json: j }); });
  await p.route('**/web/blank.html', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#000"><style>.talk-layer,.stage-canvas{position:absolute;inset:0;width:100%;height:100%}</style><div id=h style="position:relative;width:100vw;height:100vh"></div>' }));
  await p.goto(`${base}web/blank.html`);
  await p.evaluate(async ({ place, who, mood }) => {
    localStorage.setItem('piritori-stage-sharp', '1'); let seed = 7; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const { createStage } = await import('./js/v3/stage.js?arrival'), url = q => '../art/v3/' + q, people = who ? { [who]: await (await fetch(url(`stages/people/${who}/figure.json`))).json() } : {}, S = window.S = await createStage({ place, url, people });
    S.mount(document.getElementById('h')); S.show(who ? [[who, 'left']] : [], who ?? null, 'whole', who && mood ? { [who]: mood } : {}); for (let i = 0; i < 900 && !(S.debug.ready && S.debug.frames > 4); i++) await new Promise(r => setTimeout(r, 60));
    await new Promise(r => setTimeout(r, 2500)); window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 300)); window.show = how => { S.show(who ? [[who, 'left']] : [], who ?? null, how); return { ...S.debug.want }; };
    for (let i = 0; i < 37; i++) S.debug.step(.1);
  }, { place: s.place, who: s.who, mood: s.mood });
  const A = await p.evaluate(h => window.show(h), s.a[0]), B = await p.evaluate(h => window.show(h), s.b[0]);
  for (let i = 0; i < s.frames; i += 1) {
    const t = i / 24, q = slow(i / (s.frames - 1)) * .5 + i / (s.frames - 1) * .5, draw = i % +nth === 0; if (!draw && +nth > 1 && i % 4) continue;
    const d = await p.evaluate(({ A, B, a, b, q, t, dt, x, acts, who, first }) => {
      const cam = {}; for (const k of Object.keys(A)) cam[k] = typeof A[k] === 'number' ? A[k] + (B[k] - A[k]) * q : A[k]; cam.f *= a + (b - a) * q; cam.y = (cam.y ?? 0) + Math.sin(t * .9) * .006; cam.x = (cam.x ?? 0) + Math.sin(t * .6) * .02;
      const D = S.debug; if (x !== null) Object.assign(D.real, { on: true, x, v: 0, at: 0 }); else if (D.real) D.real.on = false; for (const [at, what] of acts) if (t >= at && t - dt < at) S.act(who, what); D.set(cam); return S.debug.step(first ? .0001 : dt);
    }, { A, B, a: s.a[1], b: s.b[1], q, t, dt: (+nth > 1 ? 4 : 1) / 24, x: s.tram ? s.tram(t) : null, acts: s.acts ?? [], who: s.who, first: !i });
    if (draw) save(i, d);
  }
  await b.close();
})();
