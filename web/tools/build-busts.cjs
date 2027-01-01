// The picture of a crew member in the book is the person who turns up in the
// fight: one bust for every body the crew can have, drawn by the fight's own pen.
//   NODE_PATH=$(npm root -g) node web/tools/build-busts.cjs [http://localhost:8791/web/]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const URLROOT = process.argv[2] || 'http://localhost:8791/web/', OUT = path.resolve(__dirname, '../../art/v3/characters/busts');
const WHO = process.argv[3]?.split(',') ?? ['aatami', 'runner', 'watcher', 'muscle', 'driver', 'fixer', 'hired', 'hired-b'], SIZE = 200, OVER = 3;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await browser.newPage();
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.route('**/busts.html', r => r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js?v=2"}}</script>' }));
  await page.goto(`${URLROOT}busts.html`);
  for (const who of WHO) {
    const url = await page.evaluate(async ({ who, SIZE, OVER }) => {
      const T = await import('three'), { loadBodies, makeBody } = await import('./fight-module/body.js?v=20'), { personLight } = await import('./fight-module/person-look.js?v=8');
      const px = SIZE * OVER, renderer = window.R ??= new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(px, px, false); renderer.outputColorSpace = T.SRGBColorSpace; renderer.setClearColor(0, 0);
      const bodies = await loadBodies([who]), scene = new T.Scene();
      scene.add(new T.HemisphereLight(0xffffff, 0xcfc6b4, 2.7)); const sun = new T.DirectionalLight(0xfff0d8, 1.5); sun.position.set(-2, 3, 4); scene.add(sun);
      const a = makeBody(bodies.get(who), { id: who, side: 'player', equipment: '' }, scene); a.calm = true; a.update(0); a.ring.visible = a.shadow.visible = a.prop.visible = false; a.group.rotation.y = -.42;
      const camera = new T.OrthographicCamera(-.4, .4, .4, -.4, .1, 10); scene.updateMatrixWorld(true);
      const head = new T.Vector3(); a.bones.get('Head').getWorldPosition(head); camera.position.set(head.x, head.y, 4);
      personLight.view.value.set(px, px); personLight.line.value = 4.4; personLight.brush.value = 0; if (personLight.lift) personLight.lift.value = .1;
      const read = () => { renderer.render(scene, camera); const c = Object.assign(document.createElement('canvas'), { width: px, height: px }).getContext('2d'); c.drawImage(renderer.domElement, 0, 0); return c.getImageData(0, 0, px, px).data; };
      // Every head sits in its frame alike: found in the picture, not in the bones.
      const HALF = .19, d = read(), on = (x, y) => d[(y * px + x) * 4 + 3] > 128, m = .8 / px; let top = 0; while (!Array.from({ length: px }, (_, x) => on(x, top)).some(Boolean)) top++;
      let sum = 0, n = 0; for (let y = top; y < top + .2 / m; y++) for (let x = 0; x < px; x++) if (on(x, y)) { sum += x; n++; }
      camera.position.x += (sum / n - px / 2) * m; camera.position.y += .4 - top * m - HALF + .025;
      camera.left = camera.bottom = -HALF; camera.right = camera.top = HALF; camera.updateProjectionMatrix(); renderer.render(scene, camera);
      const out = document.createElement('canvas'); out.width = out.height = SIZE; const c = out.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(renderer.domElement, 0, 0, SIZE, SIZE); a.dispose?.();
      return out.toDataURL('image/webp', .9);
    }, { who, SIZE, OVER });
    const bytes = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, `${who}.webp`), bytes); console.log(who, bytes.length);
  }
  await browser.close();
})();
