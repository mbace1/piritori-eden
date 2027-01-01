// Real people in a Night Shift fight: who is cast as whom, the switch that
// turns them on, how sharpness is found, and the bodies they are built from.
// Plain node, no browser. fight-people-browser.cjs looks at the page.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {BODIES,PEOPLE_KEY,callRivals,castFight,heightOf,newPeople} from '../fight-module/people.js';
import {STEPS,createQuality} from '../fight-module/quality.js';
import {sample,mix} from '../fight-module/body-poses.js';
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const store=(seed={})=>{const m=new Map(Object.entries(seed));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};

// ── The switch ──
// The new fight replaced the old one (owner, 2026-12-24), so it is what opens.
// Only the exact link, or the button that uses it, goes back to the stand-ins.
assert.equal(newPeople('',store()),true,'the new fight is the default');
assert.equal(newPeople('?arena=quay',store()),true,'in every place');
assert.equal(newPeople('?people=no',store()),true,'only the exact word turns it off');
{const kept=store();assert.equal(newPeople('?people=old',kept),false);assert.equal(kept.m.get(PEOPLE_KEY),'old');assert.equal(newPeople('',kept),false,'and this browser remembers');assert.equal(newPeople('?people=new',kept),true);assert.equal(newPeople('',kept),true,'until told to come back');}
{const broken={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};assert.equal(newPeople('',broken),true);assert.equal(newPeople('?people=old',broken),false,'a browser that keeps nothing can still go back');}

// ── The casting ──
const crew=[['crew-0',['blade','anchor']],['crew-1',['spotter','shooter']],['crew-2',['shooter','muscle']],['crew-3',['anchor','local']],['crew-4',['muscle','blade']],['crew-5',['courier','spotter']]].map(([id,aptitudes])=>({id,name:id,aptitudes}));
const rivals=[{id:'rival-0',role:'runner'},{id:'rival-1',role:'muscle'},{id:'rival-2',role:'watcher'},{id:'rival-3',role:'enforcer',tough:true}];
{
  const cast=castFight({crew,rivals});assert.equal(cast.size,10);
  for(const body of cast.values())assert.ok(Object.hasOwn(BODIES,body),`${body} is a body we have`);
  assert.equal(new Set(cast.values()).size,10,'nobody shares a body while there is one left');
  assert.deepEqual(crew.map(p=>cast.get(p.id)),['hired-b','watcher','fixer','driver','muscle','runner'],'the first aptitude decides, as it does in Act I');
  for(const id of ['rival-1','rival-3'])assert.ok(['heavy','bruiser','muscle'].includes(cast.get(id)),'a heavy looks like one');
  assert.deepEqual([...castFight({crew,rivals})],[...cast],'the same people every time');
  // Their name is not allowed to choose their body, nor what they carry.
  const renamed=castFight({crew:crew.map(p=>({...p,name:'Aino',equipment:'first-handgun'})),rivals});assert.deepEqual([...renamed],[...cast]);
  // Who else is out tonight changes nothing for the crew.
  const alone=castFight({crew,rivals:[]});for(const p of crew)assert.equal(alone.get(p.id),cast.get(p.id));
}
{const twins=castFight({crew:[1,2,3,4].map(n=>({id:'c'+n,aptitudes:['shooter']})),rivals:[]});assert.equal(new Set(twins.values()).size,4,'four of a trade are still four people');assert.equal(twins.get('c1'),'fixer');}
{const led=castFight({crew:[{id:'crew-9',aptitudes:['local']},{id:'aatami',aptitudes:['courier']}],rivals:[],lead:'aatami'});assert.equal(led.get('aatami'),'aatami');assert.equal(led.get('crew-9'),'hired','nobody else wears his face');}
{const crowd=castFight({crew,rivals:Array.from({length:9},(_,i)=>({id:'r'+i,role:i%2?'runner':'enforcer'}))});assert.equal(crowd.size,15);assert.ok(![...crowd.values()].includes('aatami'),'not even in a crowd');assert.ok(![...castFight({crew,rivals}).values()].includes('enforcer'),'Esa is not a stranger in a fight');for(const b of crowd.values())assert.ok(Object.hasOwn(BODIES,b),'a crowd is still cast');}

// ── Sharpness ──
{
  const phone=createQuality({touch:true,storage:store()});assert.equal(phone.pixels,STEPS[3],'a phone starts sharp enough that an edge is not a staircase');
  assert.equal(phone.sample(30,30),null);assert.equal(phone.sample(30,30),null);assert.equal(phone.sample(30,30),STEPS[4],'three steady readings: one step up');
  assert.equal(phone.sample(15,30),null,'one slow reading is not a slow phone');assert.equal(phone.sample(15,30),STEPS[3]);
  for(let i=0;i<12;i++)assert.equal(phone.sample(30,30),null,'a step that failed is not tried again tonight');
  for(let i=0;i<40;i++)phone.sample(2,30);assert.equal(phone.pixels,STEPS[0],'never below the smallest');assert.equal(phone.lost(),STEPS[0]);
  const kept=store(),desk=createQuality({storage:kept});for(let i=0;i<60;i++)desk.sample(60,60);assert.equal(desk.pixels,STEPS.at(-1));assert.equal(createQuality({storage:kept}).pixels,STEPS.at(-1),'the next fight starts where this one ended');
  assert.equal(createQuality({touch:true,storage:kept}).pixels,STEPS[4],'but a phone keeps its own ceiling');
  for(const junk of ['','x','-4','99','1.5'])assert.ok(STEPS.includes(createQuality({storage:store({'piritori-fight-sharpness':junk})}).pixels),`a damaged setting (${junk}) is survived`);
}

// ── The poses ──
{
  const finite=p=>Object.values(p).flat(3).every(v=>typeof v!=='number'||Number.isFinite(v));let seen=0;
  for(const mode of ['idle','walk','strike','shoot','grip','brace','hit','down','dodge','rise','item','talk'])for(const kind of ['bat','knife','gun','fists'])for(let t=0;t<=1.0001;t+=.05){
    const a={mode,kind,elapsed:t,duration:1,time:3+t,walkSpeed:1.45,coverBlend:t,peek:1-t,calm:false,down:mode==='down',hold:0},p=sample(a);
    assert.ok(finite(p)&&finite(mix(p,sample({...a,elapsed:0}),.5)),`${mode}/${kind} at ${t.toFixed(2)}`);seen++;
  }
  assert.ok(seen>900);
}

// ── The files ──
{
  const made=JSON.parse(read('art/v3/fight3d/people.json')),bodies=made.bodies??made.people??made;
  const names=Object.keys(BODIES).sort();
  for(const name of names){
    const bytes=readFileSync(new URL(`art/v3/fight3d/${name}.glb`,root));assert.equal(bytes.toString('ascii',0,4),'glTF');assert.ok(bytes.length<1.1e6,`${name}.glb is small enough for a phone`);
    const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));assert.equal(json.skins[0].joints.length,24,'one shared skeleton');
    assert.ok(heightOf(name)>1.6&&heightOf(name)<2);
    const entry=JSON.parse(read('art/v3/manifest.json')).assets.find(a=>a.id===`fight3d-${name}`);assert.ok(entry,`${name} is in the art register`);
    assert.equal(entry.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(entry.file,`fight3d/${name}.glb`);assert.notEqual(entry.approval_status,'approved','only the owner approves a person');
  }
  assert.ok(bodies);
  execFileSync(process.execPath,[fileURLToPath(new URL('web/tools/build-fight-people.mjs',root)),'--check'],{stdio:'pipe'});
}
// A stranger is called by what you see of them, never by a letter and a number that is also a button on a controller (v4.145).
{
  const every=Object.keys(BODIES).map(b=>({id:b})),calls=callRivals(every,new Map(every.map(r=>[r.id,r.id])));
  assert.equal(new Set(calls.values()).size,every.length,'no two bodies are called the same');
  for(const [id,name]of calls){assert.notEqual(name,'Stranger',`${id} has something you can call them by`);assert.ok(!/^[LR]\d/.test(name)&&name.length<=12,`${name} fits over a head`);}
  assert.deepEqual([...callRivals([{id:'a'},{id:'b'}],new Map([['a','heavy'],['b','heavy']])).values()],['Beard','Beard 2'],'two of a kind are told apart');
}
// Loaded twice under two names, a module's state splits: one token each.
{
  const files=['web/fight-module/main.js','web/fight-module/tactical-ui.js','web/fight-module/body.js','web/fight-module/blow.js','web/fight-module/blow-camera.js','web/crew-run/startup.js','web/crew-run/ui.js','web/crew-run/portraits.js','web/crew-run/locations.js','web/bear-path/park.js'],tokens=new Map();
  for(const f of files)for(const [,path,v] of read(f).matchAll(/['"](?:\.{1,2}\/)+(?:[\w-]+\/)*([\w-]+\.js)\?v=(\d+)['"]/g)){const was=tokens.get(path);assert.ok(!was||was===v,`${path} is asked for as v=${was} and v=${v}`);tokens.set(path,v);}
}
console.log(JSON.stringify({test:'fight-people',passed:true,bodies:Object.keys(BODIES).length}));
