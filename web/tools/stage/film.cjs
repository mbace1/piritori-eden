// node film.cjs place face mark-of frames dt [spit|talk]  → s/f<n>.png : a person on a live place, stepped frame by frame
const { chromium } = require('playwright'),fs=require('fs');const [place,face,like,N,dt,what,w=411,h=600]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await(await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/stage.json*',async r=>{const j=await(await r.fetch()).json();for(const v of Object.values(j.views))if(v.marks?.[like])v.marks[face]=v.marks[like];j.tall[face]=j.tall[like];if(j.shots?.talk?.across)j.shots.talk.across[face]=j.shots.talk.across[like];r.fulfill({json:j})});
await p.route('**/web/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><style>.talk-layer,.stage-canvas{position:absolute;inset:0;width:100%;height:100%}</style><div id=h style="position:relative;width:100vw;height:100vh"></div>'}));
await p.goto('http://localhost:8791/web/blank.html');
const I=await p.evaluate(async({place,face,N,dt,what,lead})=>{const {createStage}=await import('./js/v3/stage.js?film');const url=q=>'../art/v3/'+q,people={[face]:await(await fetch(url(`stages/people/${face}/figure.json`))).json()};window.S=await createStage({place,url,people});
S.mount(document.getElementById('h'));S.show([[face,'left']],face,'talk');for(let i=0;i<200&&!(S.debug.ready&&S.debug.frames>6);i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,1500));window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,120));
let T=performance.now(),Q=[];performance.now=()=>T;window.setTimeout=(f,ms=0)=>{Q.push([T+ms,f]);return Q.length;};window.clearTimeout=()=>{};const run=d=>{const end=T+d*1000;for(;;){Q.sort((a,b)=>a[0]-b[0]);if(!Q.length||Q[0][0]>end)break;const[q,f]=Q.shift();T=Math.max(T,q);f();}T=end;};const l=document.createElement('p');document.body.append(l);if(what==='spit')S.act(face,'spit');if(what==='talk'){l.textContent='Thin. I like thin. Thin men eat fast and come back. Are you eating, or did you come for me?';S.say(l,184);}
for(let i=0;i<lead*2;i++){run(.5);S.debug.step(.5);}
const o=[];for(let i=0;i<+N;i++){run(+dt);o.push(S.debug.step(+dt));}return o;},{place,face,N,dt,what,lead:+(process.env.LEAD||0)});
I.forEach((d,i)=>fs.writeFileSync(`s/f${i}.png`,Buffer.from(d.split(',')[1],'base64')));await b.close()})()
