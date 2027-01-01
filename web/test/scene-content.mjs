import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const c=JSON.parse(await read('../../content/era1-slice-v1.json'));
const m=JSON.parse(await read('../../map/kallio-era1-2003-v1.json'));
const a=JSON.parse(await read('../../art/v3/manifest.json'));
const ids=new Set(c.encounters.map(e=>e.id));
for(const v of c.optional_visits??[]){
 assert(!ids.has(v.id),'Unique visit id');ids.add(v.id);
 assert(c.encounters.some(e=>e.id===v.requires_encounter),'Authored introduction');
 assert(c.chapters.some(ch=>ch.index===v.chapter),'Real chapter');
 assert(m.sites.some(s=>s.id===v.site_id),'Real site');
 assert(a.assets.some(x=>x.id===v.scene_asset_id),'Registered room');
 assert(v.choices.length>=2,'Two authored answers plus leave');
 assert.equal(new Set(v.choices.map(x=>x.id)).size,v.choices.length);
 for(const ch of v.choices)assert(ch.effects.every(e=>e.startsWith('memory:')),'Short visits only record memories');
}
const app=await read('../js/v3/app.js?v=109');
assert(app.includes('cast3d-jaska-v01')&&a.assets.some(x=>x.id==='cast3d-jaska-v01'),'Registered speaker');
// Arvo is the drawing the owner picked, reading (v4.143): every piece of him is there, and small.
const reader=await read('../js/v3/newsreader.js');assert(app.includes('newsreader.js')&&app.includes('data-speaker="arvo"'),'Arvo reads the news');
for(const piece of ['studio','arvo','shut','say1','say2','say3']){const bytes=await readFile(new URL(`../../art/v3/presenter/arvo/${piece}.webp`,import.meta.url));assert(bytes.length>500&&bytes.length<200e3,`${piece}: ${bytes.length}`);}
assert(reader.includes('prefers-reduced-motion'),'and he can sit still');
// Toko is redrawn from his own first drawing and stands in his bar, live (owner, 2026-12-28: "Redraw Toko, but as
// close to original as possible"; "Run it real time"). Every meeting with him is in that room, and so is his own screen.
const talks=JSON.parse(await read('../../content/talks-v1.json'));
assert.equal(talks.people.toko.face,'toko');assert(app.includes("stagePicture('toko-bar'")&&app.includes("stage: 'toko-bar'"),'his screen is his bar');
assert(c.encounters.concat(c.optional_visits??[]).filter(e=>e.participants?.includes('toko')).every(e=>talks.talks[e.id].stage==='toko-bar'),'Every Toko scene is his bar');
assert((await read('../index.html')).includes('ACT I · v4.156'));
assert((await read('../js/v3/app.js')).includes("const APP_VERSION = 'v4.156';"), 'the playtest notes name the version being played');
const fight=await read('../fight-module/main.js');
assert(!fight.includes('loadFighters('),'playable fight routes never load candidate meshes');
assert(fight.includes('makeActor({placeholder:true},u,world)'),'playable fight routes always build stand-ins');
// One stand-in runtime: the three pages ask for the same main.js token (a
// literal here went stale the first time the module moved, v4.75).
const runtimeToken=(await read('../fight-module/index.html')).match(/main\.js\?v=(\d+)/)?.[1];
assert(runtimeToken,'fight-module names its runtime token');
for(const page of ['../fight-module/index.html','../bear-path/index.html','../arena-lab/index.html']){
  assert((await read(page)).includes(`main.js?v=${runtimeToken}`),'shared stand-in runtime cache token');
}
// Waist-up cut-ins (cutin-stage.js): every speaker the player knows is a registered rig with the pieces it draws.
const {CUTINS}=await import('../js/v3/cutin-stage.js');
for(const [who,cast] of Object.entries(CUTINS)){
 const rig=a.assets.find(x=>x.id===cast.rig);
 assert(rig&&rig.kind==='cutin-rig',`${who}: registered cut-in rig`);
 for(const part of ['torso','head'])assert(rig.members.some(x=>x.part===part)&&rig.rig.pivots[part],`${who}: ${part} piece and pivot`);
 assert(Object.keys(rig.rig.lids).every(l=>rig.members.some(x=>x.part===l)),`${who}: eyelids are pieces`);
}
assert(app.includes("get('cutin')"),'?cutin= debug entry');
assert((await read('../crew-run/startup.js')).includes(`main.js?v=${runtimeToken}`),'Night Shift uses the shared stand-in runtime');
console.log('PASS: optional visit content, chapter/site/art links, memory-only effects, registered speakers, cut-in rigs and release marker');

