// Real people in a Night Shift fight, on the page itself, played by hand:
// what opens, how to go back, then one whole round with taps and nothing else.
//   CREW_RUN_URL=http://127.0.0.1:8783/web/crew-run/ node web/test/fight-people-browser.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{touchCell}=require('./on-the-board.cjs');
const base=process.env.CREW_RUN_URL||'http://127.0.0.1:8783/web/crew-run/',out=process.env.CREW_RUN_OUTPUT||'/tmp/fight-people';fs.mkdirSync(out,{recursive:true});
const args=['--enable-unsafe-swiftshader',...(process.env.PIRITORI_SOFTWARE_RENDERER==='1'?['--use-angle=swiftshader']:[])],dpr=Number(process.env.ARENA_LAB_DPR||1);
const idle=p=>p.waitForFunction(()=>window.fightModule&&!fightModule.metrics().busy&&!fightModule.metrics().layoutPaused,null,{timeout:120000});
async function open(browser,{width,height,touch},query='',{fail=''}={}){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:!!touch,isMobile:!!touch}),p=await ctx.newPage(),errors=[],bodies=new Set();ctx.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{const m=r.url().match(/fight3d\/([\w-]+)\.glb/);if(m)bodies.add(m[1]);});
  if(fail)await p.route(fail,r=>r.abort());
  await p.goto(base+query);await idle(p);return {p,ctx,errors,bodies,tap:async el=>{await el.scrollIntoViewIfNeeded();await el[touch?'tap':'click']();}};
}
const m=p=>p.evaluate(()=>fightModule.metrics()),phone={width:412,height:915,touch:true};
const checks={
  async 'the old look, when asked for'(browser){
    const {p,ctx,errors,bodies}=await open(browser,phone,'?people=old');const x=await m(p);
    assert.equal(x.characterProvider,'development stand-ins');assert.equal(x.looks,undefined);assert.equal(bodies.size,0,'and not one new body is fetched');
    assert.equal(await p.locator('#fight-pace,#people-old').count(),0);assert.equal(await p.locator('#people-new').count(),1,'and one button to the new one');assert.deepEqual(errors,[]);await ctx.close();
  },
  async 'a missing body never costs a fight'(browser){
    const {p,ctx,errors,tap}=await open(browser,phone,'',{fail:'**/fight3d/{heavy,bruiser}.glb*'});
    assert.equal((await m(p)).characterProvider,'development stand-ins','the stand-ins play it');await tap(p.locator('#crew-deploy'));await idle(p);
    assert.equal(await p.evaluate(()=>crewRun.snapshot().phase),'battle');assert.deepEqual(errors,[]);await ctx.close();
  },
  // For a whole release the line was pushed into the body and never seen.
  async 'the ink line shows round them'(browser){
    const {p,ctx,errors}=await open(browser,phone);
    const [body,ink]=await p.evaluate(async()=>{
      const T=await import('three'),{inkMaterial,personLight}=await import(new URL('../fight-module/person-look.js',location.href).href),size=128,r=new T.WebGLRenderer(),scene=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,.1,10),round=new T.SphereGeometry(.5,48,32),n=round.attributes.position.count,bone=new T.Bone();
      // On a skeleton, as they are: the line is only drawn round a skinned body.
      round.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Array(n*4).fill(0),4));round.setAttribute('skinWeight',new T.Float32BufferAttribute(new Array(n*4).fill(0).map((_,i)=>i%4?0:1),4));
      const ball=new T.SkinnedMesh(round);ball.add(bone);ball.bind(new T.Skeleton([bone]));
      r.setPixelRatio(1);r.setSize(size,size);r.setClearColor(0xffffff,1);view.position.z=5;view.updateMatrixWorld();scene.add(ball);personLight.view.value.set(size,size);personLight.line.value=3;
      const across=m=>{ball.material=m;r.render(scene,view);const gl=r.getContext(),row=new Uint8Array(size*4);gl.readPixels(0,size/2,size,1,gl.RGBA,gl.UNSIGNED_BYTE,row);let n=0;for(let i=0;i<size;i++)if(row[i*4]<250||row[i*4+1]<250||row[i*4+2]<250)n++;return n;};
      const wide=[across(new T.MeshBasicMaterial({color:0})),across(inkMaterial('player',{value:0}))];r.dispose();r.forceContextLoss();return wide;
    });
    assert.ok(ink-body>=5&&ink-body<=7,`three pixels of ink on either side (${body} wide, ${ink} with the line)`);assert.deepEqual(errors,[]);await ctx.close();
  },
  async 'one round by hand'(browser){
    const {p,ctx,errors,bodies,tap}=await open(browser,phone);
    let x=await m(p);assert.equal(x.characterProvider,'fight bodies');assert.equal(x.antialias,true);assert.equal(x.shadows,false,'no shadow maps on a phone');
    assert.equal(new Set(Object.values(x.looks)).size,Object.keys(x.looks).length,'nobody is drawn twice');assert.equal(bodies.size,new Set(Object.values(x.looks)).size,'only the bodies in this fight are fetched');
    await p.waitForFunction(()=>[...document.querySelectorAll('.crew-card img')].every(i=>i.complete&&i.naturalWidth>0));
    await tap(p.locator('#crew-deploy'));await idle(p);await p.waitForFunction(()=>fightModule.metrics().renderedFrames>2);
    // Who is in the picture: everybody, whole, clear of the edges.
    const seen=await p.evaluate(()=>{const a=document.getElementById('arena').getBoundingClientRect();return [...document.querySelectorAll('#labels .actor-label')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return r.left>=a.left-1&&r.right<=a.right+1&&r.top>=a.top-1&&r.bottom<=a.bottom+1;});});
    assert.ok(seen.length>=5&&seen.every(Boolean),`every tag is on the board (${seen})`);
    // The rules never hear about any of this.
    const before=await p.evaluate(()=>fightModule.snapshot());
    // Move, shoot, then let the other side play.
    const pace=p.locator('#fight-pace');await tap(p.locator('#camera-menu'));assert.match(await pace.innerText(),/1×/);await tap(pace);assert.match(await pace.innerText(),/1\.5×/);await tap(pace);assert.match(await pace.innerText(),/2×/);await tap(p.locator('#camera-menu'));
    await tap(p.locator('[data-action="move"]'));const cell=p.locator('[data-cell]').first();const to=await cell.getAttribute('data-cell');
    // The list of squares is for a keyboard or a reader: out of sight until it is used.
    assert.ok((await p.locator('#choices').boundingBox()).width<=2);await cell.focus();assert.ok((await cell.boundingBox()).width>=44&&(await p.locator('#choices').boundingBox()).width>200,'and there when it is');await cell.blur();
    await touchCell(p,to);await tap(p.locator('#commit-preview'));await idle(p);
    const moved=await p.evaluate(()=>fightModule.snapshot());assert.ok(moved.units.some((u,i)=>u.cell===to&&before.units[i].cell!==to),'the step was taken');
    const kinds=new Set();await p.exposeFunction('sawFocus',k=>kinds.add(k));await p.evaluate(()=>{setInterval(()=>{const k=fightModule.metrics().camera.mode;if(k!=='overview')sawFocus(k);},20);});
    await tap(p.locator('#end'));await p.waitForTimeout(400);
    // A tap on the board while they act hurries them; it is never an order.
    const area=await p.locator('#arena').boundingBox();await p.touchscreen.tap(area.x+area.width/2,area.y+area.height/2);
    await idle(p);x=await m(p);assert.equal(x.finite,true);assert.equal(x.renderError||'','');
    const after=await p.evaluate(()=>fightModule.snapshot());assert.equal(after.round,before.round+1,'one round has passed, not two');
    assert.ok(kinds.size===0||[...kinds].every(k=>['blow','solo','action'].includes(k)),`close views only (${[...kinds]})`);
    await p.screenshot({path:`${out}/round.png`});
    // One tap goes back to the old look, and one comes back, mid-fight.
    await tap(p.locator('#camera-menu'));await Promise.all([p.waitForNavigation(),tap(p.locator('#people-old'))]);await idle(p);
    assert.equal((await m(p)).characterProvider,'development stand-ins');assert.deepEqual(await p.evaluate(()=>fightModule.snapshot()),after,'the same fight, drawn the old way');
    await tap(p.locator('#camera-menu'));await Promise.all([p.waitForNavigation(),tap(p.locator('#people-new'))]);await idle(p);assert.equal((await m(p)).characterProvider,'fight bodies');
    assert.deepEqual(errors,[]);await ctx.close();
  },
  async 'graphics lost and back'(browser){
    const {p,ctx,errors,tap}=await open(browser,{width:1100,height:700});
    // Whoever is waiting for help is lying down from the first picture on.
    const lying=async when=>{const [x,down]=await p.evaluate(()=>[fightModule.metrics().heads,fightModule.snapshot().units.filter(u=>!u.alive).map(u=>u.id)]);assert.ok(down.length>0);for(const id of down)assert.ok(x[id]<.6,`${id} is lying down ${when} (${x[id]} m)`);};
    await lying('behind the brief');await tap(p.locator('#crew-deploy'));await idle(p);await p.waitForFunction(()=>fightModule.metrics().renderedFrames>2);
    // The worst moment: in the middle of a turn that is being hurried.
    // Read in the page, straight after the tap: on a slow machine a hurried turn
    // is over within a frame, before anybody outside could look.
    const area=await p.locator('#arena').boundingBox();await p.evaluate(()=>{for(const kind of ['pointerup','click'])document.addEventListener(kind,e=>{if(e.target.id==='scene')window.sawHurry||=fightModule.metrics().busy&&fightModule.metrics().hurried;});});
    await p.locator('#end').click();await p.waitForFunction(()=>fightModule.metrics().busy);await p.mouse.click(area.x+area.width/2,area.y+area.height/2);
    assert.equal(await p.evaluate(()=>window.sawHurry),true,'a tap hurries the turn');
    const before=await p.evaluate(()=>{const g=document.querySelector('#arena canvas').getContext('webgl2');window.lost=g.getExtension('WEBGL_lose_context');lost.loseContext();return JSON.stringify(fightModule.snapshot());});
    await p.waitForFunction(()=>fightModule.metrics().graphicsLost);await p.waitForTimeout(300);await p.evaluate(()=>lost.restoreContext());await p.waitForFunction(()=>!fightModule.metrics().graphicsLost,null,{timeout:60000});await idle(p);
    let x=await m(p);assert.equal(x.characterProvider,'fight bodies');assert.equal(x.finite,true);assert.equal(await p.evaluate(()=>JSON.stringify(fightModule.snapshot())),before,'nobody lost a turn');await lying('after the repair');
    await p.locator('#end').click();await p.waitForFunction(()=>fightModule.metrics().busy);x=await m(p);assert.equal(x.hurried,false,'the next turn is not hurried');await idle(p);
    assert.deepEqual(errors,[]);await ctx.close();
  },
  async 'the park, and still for whoever asked for stillness'(browser){
    const {p,ctx,errors,tap}=await open(browser,phone,'?arena=park');await p.emulateMedia({reducedMotion:'reduce'});await tap(p.locator('#crew-deploy'));await idle(p);
    await tap(p.locator('#end'));await idle(p);const x=await m(p);assert.equal(x.finite,true);assert.equal(x.characterProvider,'fight bodies');assert.deepEqual(errors,[]);await ctx.close();
  },
};
(async()=>{
  const browser=await chromium.launch({args}),only=process.argv[2];let failed=0;
  try{
    // Two at a time: each is its own page, and none of them share anything.
    const jobs=Object.entries(checks).filter(([n])=>!only||n.includes(only));
    await Promise.all([0,1].map(async()=>{for(let j;j=jobs.shift();){const t=Date.now();try{await j[1](browser);console.log(`ok    ${j[0]} (${((Date.now()-t)/1000).toFixed(0)} s)`);}catch(e){failed++;console.error(`FAIL  ${j[0]}\n${e.stack}`);}}}));
  }finally{await browser.close();}
  if(failed)process.exit(1);console.log(JSON.stringify({test:'fight-people-browser',passed:true}));
})().catch(e=>{console.error(e);process.exit(1);});
