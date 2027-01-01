// The shove (v4.118) as a player meets it: beside a rival the card offers both,
// says in words what each does, and one touch does it. Three fights played from
// the start, one of each kind, and one of them with the plain figures.
//   CREW_RUN_URL=http://127.0.0.1:8783/web/crew-run/ node web/test/shove-browser.cjs [back|wall|person|plain]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{touchCell,touchPerson,pickCrew}=require('./on-the-board.cjs');
const base=process.env.CREW_RUN_URL||'http://127.0.0.1:8783/web/crew-run/',out=process.env.NIGHT_OUTPUT||'';if(out)fs.mkdirSync(out,{recursive:true});
const args=['--enable-unsafe-swiftshader',...(process.env.PIRITORI_SOFTWARE_RENDERER==='1'?['--use-angle=swiftshader']:[])],dpr=Number(process.env.ARENA_LAB_DPR||.5);
const early=[['select','crew-0'],['move','1,3'],['end'],['end'],['select','crew-0']];
const RUNS={
  back:{size:[390,844,true],route:[['end'],['select','crew-0'],['move','2,3']],on:'rival-1',words:/^Shove\nBack a step\./,to:'4,3',hurt:{}},
  wall:{size:[1280,800],route:[...early,['move','1,5']],on:'rival-0',words:/^Shove\nAgainst something hard: −1 health/,hurt:{'rival-0':1}},
  person:{size:[844,390,true],route:[...early,['move','3,3']],on:'rival-1',words:/^Shove\nInto .+: −1 health each/,hurt:{'rival-1':1},other:1},
  throw:{size:[390,844,true],route:[['end'],['select','crew-0'],['move','1,3']],on:'rival-0',act:'Throw',words:/^Throw the beer crate\n−1 guard, and he stays put/,guard:1,hurt:{}},
  // Hold him, and tell him to go (v4.151).
  hold:{size:[390,844,true],route:[['end'],['select','crew-0'],['move','2,3']],on:'rival-1',act:'Hold',words:/^Hold\nHe stays put this round\./,held:true,hurt:{}},
  // What the place has to fall into (v4.149).
  pit:{size:[390,844,true],arena:'yard',route:[['select','crew-1'],['move','3,2'],['end'],['select','crew-1'],['move','1,2'],['end'],['select','crew-0'],['move','2,3']],on:'rival-0',words:/^Shove\nInto the pit: −\d health, past his guard/,by:2,hurt:{'rival-0':1}},
  water:{size:[844,390,true],arena:'quay',route:[['select','crew-0'],['move','1,2'],['end'],['select','crew-0'],['move','1,4'],['end'],['select','crew-0'],['move','1,6'],['end'],['select','crew-0'],['move','3,7']],on:'rival-3',words:/^Shove\nInto the water\. He is out of the fight/,gone:true,hurt:{'rival-3':1}},
  plain:{size:[390,844,true],query:'&people=old',route:[...early,['move','1,5']],on:'rival-0',words:/Against something hard/,hurt:{'rival-0':1}},
};
async function one(browser,name){
  const {size:[width,height,touch],query='',route,on,words,to,hurt,other,act='Shove',guard,arena='courtyard',by=1,gone,held}=RUNS[name],ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:!!touch,isMobile:!!touch}),p=await ctx.newPage(),errors=[];ctx.setDefaultTimeout(90000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errors.push(m.text());});
  const idle=()=>p.waitForFunction(()=>window.fightModule&&!fightModule.metrics().busy&&!fightModule.metrics().layoutPaused,null,{timeout:90000}),tap=async sel=>{const el=typeof sel==='string'?p.locator(sel):sel;await el.scrollIntoViewIfNeeded();await el[touch?'tap':'click']();},snap=()=>p.evaluate(()=>fightModule.snapshot());
  await p.goto(`${base}?arena=${arena}${query}`);await idle();await tap('#crew-deploy');await idle();
  assert.equal((await p.evaluate(()=>fightModule.metrics())).characterProvider==='fight bodies',name!=='plain',`${name}: the figures asked for`);
  for(const [type,value] of route){
    if(type==='select')await pickCrew(p,tap,value);else if(type==='end')await tap('#end');
    else{if(await p.locator('[data-action="move"]').getAttribute('aria-pressed')!=='true')await tap('[data-action="move"]');await touchCell(p,value);await tap('#commit-preview');}
    await idle();
  }
  // Owner, 25 December: "a character name is on many lines". One line, on every phone, whoever it is.
  if(name==='back'){for(const [w,h] of [[320,568],[360,740],[412,915],[740,360]])for(const who of [null,'Konstantin Abdirahman']){
    await p.setViewportSize({width:w,height:h});await idle();if(who)await p.evaluate(who=>{document.querySelector('#roster .roster-name').textContent=who;},who);
    const box=await p.evaluate(()=>{const h=document.querySelector('#roster .roster-name'),r=document.createRange();r.selectNodeContents(h);const lines=new Set([...r.getClientRects()].map(q=>Math.round(q.top))),shown=s=>[...document.querySelectorAll(s)].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect()),clash=shown('#roster button').some(y=>shown('#utility-actions button').some(x=>x.left<y.right-1&&x.right>y.left+1&&x.top<y.bottom-1&&x.bottom>y.top+1));return {lines:lines.size,w:h.clientWidth,clash};});
    assert.ok(box.lines===1&&box.w>=50&&!box.clash,`${w}x${h}: ${who||'the name'} is on one line, clear of the buttons (${JSON.stringify(box)})`);
    if(out&&!who)await p.screenshot({path:`${out}/name-${w}.png`});
  }await p.setViewportSize({width,height});await idle();}
  const before=await snap(),hp=Object.fromEntries(before.units.map(u=>[u.id,u.hp])),cell=before.units.find(u=>u.id===on).cell;
  if(await p.locator('[data-action="attack"]').getAttribute('aria-pressed')!=='true')await tap('[data-action="attack"]');await touchPerson(p,on);
  const card=p.locator('#tactical-preview'),said=await card.locator('.verb').evaluateAll(es=>es.map(e=>(e.getAttribute('aria-label')?.replace('. ','\n')??e.innerText).trim().replace(/\n+/g,'\n'))),whose=(await card.locator('p').first().innerText()).split(':')[0];assert.ok(said.some(t=>words.test(t)),`${name}: the card says what it does: ${said}`);if(act==='Shove')assert.match(said[0],/^Hit\n\d+%: −/,`${name}: and what the blow does`);
  assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('end')).backgroundImage),'none',`${name}: one yellow button at a time`);
  const names=(await card.getByRole('button').allInnerTexts()).map(t=>t.trim().split('\n')[0]);if(act==='Shove')assert.deepEqual(names.filter(n=>!/^Throw|^Tell/.test(n)),['Hit','Shove','Hold','Cancel'],name);else assert.ok(names.some(n=>n.startsWith(act)),names.join());
  for(const b of await card.getByRole('button').all()){const r=await b.boundingBox();assert.ok(r.height>=44&&r.width>=44&&r.x>=0&&r.x+r.width<=width&&r.y+r.height<=height,`${name}: a finger fits on every choice (${await b.innerText()} ${JSON.stringify(r)})`);}
  assert.deepEqual(await snap(),before,`${name}: reading it costs nothing`);if(out)await p.screenshot({path:`${out}/shove-${name}-card.png`});
  await tap(card.locator(`[data-verb=${act.toLowerCase()}]`));await idle();
  const after=await snap(),of=id=>after.units.find(u=>u.id===id);
  assert.equal(of(on).cell,to||cell,`${name}: where he ends up`);assert.ok(after.acted.includes('crew-0'),name);if(guard){const was=before.units.find(u=>u.id===on);assert.deepEqual([was.guard-of(on).guard,before.loose.length-after.loose.length],[guard,1],`${name}: the guard, and one thing fewer`);}
  const lost=after.units.filter(u=>u.hp<hp[u.id]);assert.equal(lost.length,Object.keys(hurt).length+(other||0),`${name}: who is hurt`);for(const u of lost)assert.equal(hp[u.id]-u.hp,gone?hp[u.id]:Math.min(by,hp[u.id]),`${name}: ${u.id} loses ${gone?'all':by}`);if(gone){assert.ok(of(on).wet&&!of(on).alive,`${name}: out of the fight`);assert.ok(!(await p.locator('#labels .actor-label:visible').allInnerTexts()).some(t=>t.includes(whose)),`${name}: and his name is not left on the water`);}for(const id of Object.keys(hurt))assert.ok(lost.some(u=>u.id===id),`${name}: ${id}`);
  if(held){assert.equal(of(on).held,'crew-0',`${name}: held`);assert.ok(after.moved.includes('crew-0'),`${name}: and whoever holds him stays there`);const apart=await p.evaluate(()=>{const v=fightModule.view().points,a=v.find(q=>q.id==='crew-0'),b=v.find(q=>q.id==='rival-1'),c=fightModule.view().cells,x=c.find(q=>q.cell==='2,3'),y=c.find(q=>q.cell==='3,3');return Math.hypot(a.feet.x-b.feet.x,a.feet.y-b.feet.y)/Math.hypot(x.x-y.x,x.y-y.y);});assert.ok(apart<1,`${name}: an arm's length apart, not a square (${apart})`);}
  // Everybody is drawn where the rules say they are.
  const off=await p.evaluate(()=>{const v=fightModule.view(),s=fightModule.snapshot();return v.points.filter(q=>{const u=s.units.find(u=>u.id===q.id),c=u&&u.alive&&v.cells.find(c=>c.cell===u.cell);return c&&!s.units.some(v=>v.held===u.id)&&Math.hypot(c.x-q.feet.x,c.y-q.feet.y)>14;}).map(q=>q.id);});assert.deepEqual(off,[],`${name}: nobody stands beside their square`);
  if(out)await p.screenshot({path:`${out}/shove-${name}-after.png`});
  await p.reload();await idle();assert.deepEqual(await snap(),after,`${name}: and it is still so after a reload`);assert.deepEqual(errors,[],name);await ctx.close();
}
// The tram (v4.149): it says when it goes, whoever is on the rails is off them, and it is not there twice.
async function tram(browser){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:dpr,hasTouch:true,isMobile:true}),p=await ctx.newPage(),errors=[];ctx.setDefaultTimeout(60000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errors.push(m.text());});
  const idle=()=>p.waitForFunction(()=>window.fightModule&&!fightModule.metrics().busy&&!fightModule.metrics().layoutPaused,null,{timeout:90000}),tap=async sel=>(typeof sel==='string'?p.locator(sel):sel).tap(),snap=()=>p.evaluate(()=>fightModule.snapshot());
  await p.goto(`${base}?arena=street`);await idle();await tap('#crew-deploy');await idle();const sign=p.locator('.tram-marker'),line=()=>p.locator('.coming-line, #coming').first().textContent();
  assert.match(await sign.textContent(),/TRAM · (END OF ROUND|WAITING)/);const first=await snap();if(out)await p.screenshot({path:`${out}/tram-before.png`});
  await pickCrew(p,tap,'crew-0');await tap('[data-action="move"]');await touchCell(p,'2,4');await tap('#commit-preview');await idle();assert.equal((await snap()).units.find(u=>u.id==='crew-0').cell,'2,4');
  await tap('#end');await idle();const after=await snap(),u=after.units.find(u=>u.id==='crew-0'),waits=first.units.some(u=>!u.alive&&!u.waiting&&!u.evacuated&&['4','5'].includes(u.cell[2]));
  if(waits)assert.equal(u.cell,'2,4','somebody lies on the rails: it waits');else{assert.ok(!['4','5'].includes(u.cell[2]),`off the rails: ${u.cell}`);assert.ok(after.moved.includes(u.id)&&after.acted.includes(u.id),'and that was the next turn');assert.equal(await sign.textContent(),'TRAM · NEXT ROUND');}
  if(out)await p.screenshot({path:`${out}/tram-after.png`});await p.reload();await idle();assert.deepEqual(await snap(),after,'and it is still so after a reload');assert.deepEqual(errors,[]);await ctx.close();
}
(async()=>{const browser=await chromium.launch({args}),only=process.argv[2],jobs=[...Object.keys(RUNS),'tram'].filter(n=>!only||n===only);let failed=0;try{
  await Promise.all([0,1].map(async()=>{for(let j;j=jobs.shift();){const t=Date.now();try{await (j==='tram'?tram(browser):one(browser,j));console.log(`ok    ${j} (${((Date.now()-t)/1000).toFixed(0)} s)`);}catch(e){failed++;console.error(`FAIL  ${j}\n${e.stack}`);}}}));
}finally{await browser.close();}if(failed)process.exit(1);console.log('shove, in the browser: pass');})().catch(e=>{console.error(e);process.exit(1);});
