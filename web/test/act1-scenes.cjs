const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
// Toko stands in his bar, live (v4.125). Jaska is the drawing of him, talking (v4.119,
// talk.js; before that the waist-up cut-in). Arvo is the drawing of him, reading (newsreader.js, v4.143).
const ready=p=>p==='toko'?'.talk-figure.staged[data-face="toko"].here':p==='jaska'?'.talk-figure[data-face="jaska"].here':`[data-speaker="${p}"][data-status="ready"]`;
const drawn=p=>p==='toko'?'.talk-figure.staged[data-face="toko"]':p==='jaska'?'.talk-figure[data-face="jaska"]':'.arvo-speaker .news-man';
const skip=async page=>{if(await page.locator('[data-action="talk-skip"]').count())await page.locator('[data-action="talk-skip"]').tap();};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:process.platform==='win32'?{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{for(const width of [412,1180]){
 const page=await browser.newPage({viewport:{width,height:width===412?915:820},hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.PIRITORI_TEST_URL || 'http://127.0.0.1:8781/web/'));
 for(const [person,index,mode] of [['jaska',2,'encounter'],['toko',5,'encounter'],['arvo',4,'news']]) {
 await page.evaluate(async({index,mode})=>{const {createState,SAVE_KEY}=await import('./js/v3/state.js');const c=await(await fetch('../content/era1-slice-v1.json')).json();const s=createState(c);s.scheduleIndex=index;s.mode=mode;const slot=c.schedule[index];s.selectedAnchor=slot.anchor_id??slot.scene.anchor_id;if(slot.scene)s.doors={offers:{},taken:{[index]:{template:slot.scene.encounter_id,anchor:slot.scene.anchor_id,encounterId:slot.scene.encounter_id}}};localStorage.setItem(SAVE_KEY,JSON.stringify(s));},{index,mode});
 await page.reload();
 await page.getByRole('button',{name:/^Go on/}).click();
 if(mode==='encounter'){await page.locator('.talk-paper').waitFor();await skip(page);}
 await page.locator(ready(person)).waitFor({timeout:30000});
 await page.waitForTimeout(700);
 // v4.116: a choice is cream ink on a dark card (it was the other way round). Both halves are held, or a card that lost its face would pass.
 if(mode==='encounter') assert.deepEqual(await page.locator('.choice-card:not([disabled])').first().evaluate(el=>[getComputedStyle(el.querySelector('strong')).color,getComputedStyle(el).backgroundColor]),['rgb(241, 230, 204)','rgb(34, 49, 71)'],'Cream ink on the dark choice face');
 await page.screenshot({path:path.resolve(process.env.PIRITORI_CAPTURE_DIR || '.',`act1-${person}-${width}.png`),fullPage:true});
 assert.equal(await page.locator(drawn(person)).count(),1);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 console.log('READY',person,width);
 }
 for(const person of ['jaska','toko']) {
 await page.evaluate(async person=>{const {createState,SAVE_KEY}=await import('./js/v3/state.js');const c=await(await fetch('../content/era1-slice-v1.json')).json();const map=await(await fetch('../map/kallio-era1-2003-v1.json')).json();const v=c.optional_visits.find(v=>v.participants.includes(person));const s=createState(c);s.scheduleIndex=6;s.choices[v.requires_encounter]='met';s.selectedAnchor=map.sites.find(x=>x.id===v.site_id).anchorId;localStorage.setItem(SAVE_KEY,JSON.stringify(s));},person);
 await page.reload();await page.getByRole('button',{name:/^Go on/}).click();
 // v4.116: who is here is asked in the place itself, one tap in from the map.
 await page.locator('[data-action="open-place"]').tap();
 await page.locator('[data-action="open-visit"]').tap();
 await skip(page);await page.locator(ready(person)).waitFor();
 await page.reload();await page.getByRole('button',{name:/^Go on/}).click();
 // His lines again, the choice, what Aatami says, and what comes back: then the way out.
 await skip(page);await page.locator('[data-action="choose"]:not([disabled])').first().tap();
 for(let i=0;i<4&&await page.locator('[data-action="talk-on"]').count();i++)await page.locator('[data-action="talk-on"]').tap();
 await page.locator('[data-action="leave-visit"]',{hasText:'Go on'}).tap();
 // The way out is the map after a reload. Look in the place again: only there can the visit still be offered.
 await page.locator('[data-action="open-place"]').tap();await page.locator('.place-layout').waitFor();
 assert.equal(await page.locator('[data-action="open-visit"]').count(),0,'The visit is over');
 // The place is live, so there is a stage; nobody stands on it, but Toko behind his own counter (v4.128).
 const left=person==='toko'?1:0;await page.waitForFunction(([q,n])=>document.querySelectorAll(q).length===n,['.talk-layer .staged',left],{timeout:15000}).catch(()=>{});   // he comes when his drawing has loaded
 assert.equal(await page.locator(drawn(person)).count(),left,'Speaker disposed on leaving');assert.equal(await page.locator('.talk-layer .staged').count(),left,'and nobody is left talking');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('piritori-to-eden:v3')));
 assert.equal(saved.scheduleIndex,6);assert.equal(saved.cash,160);assert.equal(saved.intel,0);
 console.log('VISIT + RELOAD + LEAVE',person,width);
 }
 assert.deepEqual(errors,[]);await page.close();}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});

