// The night fight (web/night3d) in every place, on a phone, a phone held sideways
// and a desktop: it opens as itself, everybody and every square is in the open
// and can be touched, the controls hold still, the other views still work, and
// losing the graphics in the middle costs nobody anything.
//   CREW_RUN_URL=http://127.0.0.1:8783/web/crew-run/ node web/test/night-fight-browser.cjs [phone/quay]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{touchCell,touchPerson,isOpen}=require('./on-the-board.cjs');
const base=process.env.CREW_RUN_URL||'http://127.0.0.1:8783/web/crew-run/',out=process.env.NIGHT_OUTPUT||'';if(out)fs.mkdirSync(out,{recursive:true});
const args=['--enable-unsafe-swiftshader',...(process.env.PIRITORI_SOFTWARE_RENDERER==='1'?['--use-angle=swiftshader']:[])],dpr=Number(process.env.ARENA_LAB_DPR||.5);
const SHAPES={phone:{width:412,height:915,touch:true},sideways:{width:915,height:412,touch:true},desktop:{width:1280,height:800}};
// Every place on a phone; the other two shapes take two places each.
const RUNS=[...['courtyard','street','quay','yard','park'].map(a=>['phone',a]),['sideways','street'],['sideways','park'],['desktop','courtyard'],['desktop','yard']];
async function one(browser,shape,arena){
  const {width,height,touch}=SHAPES[shape],ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:!!touch,isMobile:!!touch}),p=await ctx.newPage(),errors=[],name=`${shape}/${arena}`;
  // A button counts as still after two drawn pictures, and these take seconds each there.
  ctx.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errors.push(m.text());});
  const idle=()=>p.waitForFunction(()=>window.fightModule&&!fightModule.metrics().busy&&!fightModule.metrics().layoutPaused,null,{timeout:90000}),tap=async sel=>{const el=p.locator(sel);await el.scrollIntoViewIfNeeded();await el[touch?'tap':'click']();},snap=()=>p.evaluate(()=>fightModule.snapshot()),m=()=>p.evaluate(()=>fightModule.metrics());
  await p.goto(`${base}?arena=${arena}`);await idle();await tap('#crew-deploy');await idle();
  let x=await m();assert.equal(x.characterProvider,'fight bodies',name);assert.ok(await p.evaluate(()=>document.body.classList.contains('night')),`${name}: the night look`);assert.equal(x.renderError||'','',name);assert.ok(x.finite,name);
  const {units}=await snap();
  // Nothing is drawn plainly by mistake, and the ground really is wet.
  assert.equal(x.environment.development.look,'lantern noir',name);assert.ok((await m()).environment.development.floor.captures>0,`${name}: the ground has been mirrored`);
  // Everybody who can act or be hit is in the picture, clear of the controls.
  for(const u of units.filter(u=>u.alive&&u.side==='player'))await touchPerson(p,u.id);
  // Every square somebody can step to.
  await tap('[data-action="move"]');const cells=await p.locator('[data-cell]').evaluateAll(es=>es.map(e=>e.dataset.cell));assert.ok(cells.length>3,`${name}: there is somewhere to go`);
  for(const cell of [cells[0],cells.at(-1),cells[cells.length>>1]]){await touchCell(p,cell);assert.ok(await p.locator('#commit-preview').isVisible(),`${name}: ${cell} shows its way`);await tap('#tactical-preview button:not(#commit-preview)');if(await p.locator('[data-action="move"]').getAttribute('aria-pressed')!=='true')await tap('[data-action="move"]');}
  await tap('[data-action="move"]');
  // v4.155: where a sign stands the tap is for the sign; Step clears them all away.
  // With nothing pressed a square is still a square, also where somebody's marks hang
  // over it. Where somebody's body stands in front of it, the tap is for them.
  const chosen=()=>p.locator('.actor-label.active').getAttribute('data-unit'),who=await chosen(),hung=await p.evaluate(cells=>{
    const box=document.getElementById('arena').getBoundingClientRect(),v=fightModule.view(),tags=[...document.querySelectorAll('.actor-label')].map(e=>e.getBoundingClientRect()),wide=Math.max(10,box.height/v.frame.span*.32)+3;
    const body=(q,u)=>{const dx=u.feet.x-u.head.x,dy=u.feet.y-u.head.y,t=Math.max(0,Math.min(1,((q.x-u.head.x)*dx+(q.y-u.head.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(q.x-u.head.x-dx*t,q.y-u.head.y-dy*t);};
    const open=c=>{const q=v.cells.find(k=>k.cell===c);return !document.elementFromPoint(box.x+q.x,box.y+q.y)?.closest('#street,#roster,#utility-actions');};return cells.filter(c=>open(c)&&v.points.every(u=>body(v.cells.find(k=>k.cell===c),u)>wide)).map(c=>{const q=v.cells.find(k=>k.cell===c),x=box.x+q.x,y=box.y+q.y;return [c,Math.min(...tags.map(t=>Math.hypot(Math.max(t.left-x,0,x-t.right),Math.max(t.top-y,0,y-t.bottom))))];}).sort((a,b)=>a[1]-b[1]).map(c=>c[0]);},cells);
  assert.ok(hung.length>2,`${name}: squares in the open`);let tried=0;for(const cell of hung){if(tried===3)break;if(!await isOpen(p,cell))continue;tried++;await touchCell(p,cell);assert.ok(await p.locator('#commit-preview').isVisible(),`${name}: ${cell}, under somebody's marks, shows its way`);assert.equal(await chosen(),who,`${name}: ${cell} chose somebody else`);await tap('#tactical-preview button:not(#commit-preview)');}
  assert.equal(tried,3,`${name}: three squares in the open`);
  // Controls: big enough, uncovered, inside the picture.
  for(const q of await p.locator('#actions button:visible,#end').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {what:e.innerText.trim(),w:r.width,h:r.height,hit:hit===e||e.contains(hit),inside:r.right<=innerWidth+1&&r.bottom<=innerHeight+1,lines:Math.round(e.scrollHeight-e.clientHeight)};})))assert.ok(q.w>=44&&q.h>=44&&q.hit&&q.inside&&q.lines<=1,`${name}: ${JSON.stringify(q)}`);
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),`${name}: no sideways scroll`);
  if(out)await p.screenshot({path:`${out}/${shape}-${arena}.png`});
  // The other views draw something else and cost nothing.
  const before=await snap();
  let was=JSON.stringify((await p.evaluate(()=>fightModule.view())).points);
  for(const preset of ['oblique','overhead','tactical']){await tap('#camera-menu');await tap(`[data-camera-preset="${preset}"]`);await tap('#camera-menu');await idle();await p.waitForTimeout(300);assert.equal((await m()).camera.preset,preset);const now=JSON.stringify((await p.evaluate(()=>fightModule.view())).points);assert.notEqual(now,was,`${name}: ${preset} is another view`);was=now;}
  await p.evaluate(()=>{const g=document.querySelector('#arena canvas').getContext('webgl2');window.lost=g.getExtension('WEBGL_lose_context');lost.loseContext();});await p.waitForFunction(()=>fightModule.metrics().graphicsLost);await p.waitForTimeout(300);await p.evaluate(()=>lost.restoreContext());await p.waitForFunction(()=>!fightModule.metrics().graphicsLost,null,{timeout:180000});await idle();
  x=await m();assert.ok(x.finite&&x.characterProvider==='fight bodies'&&!x.renderError,`${name}: the picture comes back`);assert.deepEqual(await snap(),before,`${name}: and nobody lost a turn`);
  assert.deepEqual(errors,[],name);await ctx.close();
}
(async()=>{const browser=await chromium.launch({args}),only=process.argv[2];let failed=0;try{
  const jobs=RUNS.filter(([s,a])=>!only||`${s}/${a}`.includes(only));
  await Promise.all([0,1].map(async()=>{for(let j;j=jobs.shift();){const t=Date.now();try{await one(browser,...j);console.log(`ok    ${j.join('/')} (${((Date.now()-t)/1000).toFixed(0)} s)`);}catch(e){failed++;console.error(`FAIL  ${j.join('/')}\n${e.stack}`);}}}));
}finally{await browser.close();}if(failed)process.exit(1);console.log('night fight in every place: pass');})().catch(e=>{console.error(e);process.exit(1);});
