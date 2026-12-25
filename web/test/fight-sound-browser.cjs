// The fight heard on the page: every blow sounds as it lands, in both kinds of
// body; one switch silences it, and it is the city's switch.
//   CREW_RUN_URL=http://127.0.0.1:8783/web/crew-run/ node web/test/fight-sound-browser.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.CREW_RUN_URL||'http://127.0.0.1:8783/web/crew-run/',args=['--enable-unsafe-swiftshader',...(process.env.PIRITORI_SOFTWARE_RENDERER==='1'?['--use-angle=swiftshader']:[])];
const idle=p=>p.waitForFunction(()=>window.fightModule&&!fightModule.metrics().busy&&!fightModule.metrics().layoutPaused,null,{timeout:120000});
async function fight(browser,query){
  const ctx=await browser.newContext({viewport:{width:412,height:780},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+query);await idle(p);
  assert.equal(await p.evaluate(()=>fightModule.heard().length),0,'nothing before the first touch');
  // Every label over a head is a blow landing: note when each one appears.
  await p.evaluate(()=>{window.landed=[];new MutationObserver(all=>{for(const m of all)for(const n of m.addedNodes)if(n.classList?.contains('combat-callout'))landed.push({kind:n.classList[1],at:performance.now()});}).observe(document.getElementById('arena'),{childList:true});});
  await p.locator('#crew-deploy').tap();await idle(p);
  for(let i=0;i<4;i++){if(await p.evaluate(()=>fightModule.snapshot().status!=='active'||fightModule.snapshot().units.length===0))break;const end=p.locator('#end');if(!await end.isVisible()||!await end.isEnabled())break;await end.tap();await p.waitForTimeout(300);await idle(p);}
  const {heard,landed}=await p.evaluate(()=>({heard:fightModule.heard(),landed}));
  assert.ok(landed.length>=2,`some blows landed (${landed.length})`);
  const names=/^(hit-|guard|wall|miss)/,contacts=heard.filter(h=>names.test(h.name));
  assert.equal(contacts.length,landed.length,`one sound a blow: ${contacts.map(c=>c.name)} / ${landed.map(l=>l.kind)}`);
  landed.forEach((l,i)=>{const c=contacts[i];assert.ok(Math.abs(c.at-l.at)<120,`${c.name} ${(c.at-l.at).toFixed(0)} ms from its word`);
    assert.match(c.name,{body:/^hit-/,guard:/^guard$/,cover:/^wall$/,miss:/^miss/}[l.kind]);
    // What came before it, since the last blow: a swing through the air, or the
    // gun. By order and not by the clock, because a slow machine draws it slowly.
    const before=heard.slice(i?heard.indexOf(contacts[i-1])+1:0,heard.indexOf(c)).filter(h=>/^(swing-|shot)/.test(h.name)).at(-1);assert.ok(before,`${c.name} came out of nowhere`);
    assert.equal(/gun|wall/.test(c.name)||before.name==='shot',before.name==='shot');});
  assert.ok(heard.some(h=>h.name==='step'),'feet are heard');assert.ok(heard.every(h=>Math.abs(h.across)<=1&&Number.isFinite(h.across)));
  return {ctx,p,errors,heard,landed};
}
(async()=>{
  const browser=await chromium.launch({headless:true,args});
  try{
    for(const query of ['?people=old','']){
      const {ctx,p,errors,heard,landed}=await fight(browser,query);
      console.log(`  ok   ${query||'as it opens'}: ${landed.length} blows, ${heard.length} sounds: ${[...new Set(heard.map(h=>h.name))].join(' ')}`);
      if(!query){
        // The switch: off is off at once, kept, and the same one the city reads.
        await p.locator('#camera-menu').tap();const s=p.locator('#fight-sound');assert.match(await s.innerText(),/on/);await s.tap();assert.match(await s.innerText(),/off/);
        assert.equal(await p.evaluate(()=>localStorage.getItem('piritori-to-eden:sound')),'off');
        await p.reload();await idle(p);const n=await p.evaluate(()=>fightModule.heard().length),end=p.locator('#end');if(await end.isVisible()&&await end.isEnabled()){await end.tap();await p.waitForTimeout(300);await idle(p);}
        assert.equal(await p.evaluate(()=>fightModule.heard().length),n,'and stays off');console.log('  ok   one switch, kept, shared with the city');
      }
      assert.deepEqual(errors,[]);await ctx.close();
    }
    console.log('fight sound on the page: pass');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
