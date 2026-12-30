// The fight's sounds, measured rather than heard: nobody at the gate has ears.
//   node web/test/fight-sound.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOUNDS} from '../fight-module/fight-sounds.js';
import {render,RATE} from '../fight-module/synth.js';
import {WAYS} from '../fight-module/ways.js';
const AIR=[...new Set(Object.values(WAYS).map(w=>w.air))],HITS=[...new Set(Object.values(WAYS).flatMap(w=>w.takes.map(t=>t[3]??w.hit)))];
let passed=0;const ok=(name,fn)=>{fn();passed++;console.log('  ok   '+name);};
const db=v=>20*Math.log10(Math.max(v,1e-9));
/** The loudest twentieth of a second, as a phone would play it: what sits under
 *  about 300 Hz hardly leaves a phone, so it hardly counts. */
function loudness(d){
  let x=d;for(const hz of [400,120]){const k=Math.exp(-2*Math.PI*hz/RATE),y=new Float32Array(x.length);let before=0,out=0;for(let i=0;i<x.length;i++){out=k*(out+x[i]-before);before=x[i];y[i]=out;}x=y;}
  const w=Math.round(.05*RATE);let best=0;for(let i=0;i+w<x.length;i+=w>>2){let e=0;for(let j=i;j<i+w;j++)e+=x[j]*x[j];best=Math.max(best,e/w);}return db(Math.sqrt(best));
}
const takes=Object.entries(SOUNDS).flatMap(([name,s])=>Array.from({length:s.takes||1},(_,i)=>[name,i,render(name,s,i)])),loud={};
for(const [name,,d] of takes)(loud[name]??=[]).push(loudness(d));
const level=n=>loud[n].reduce((a,b)=>a+b)/loud[n].length;

ok('every sound is finite, starts and ends in silence, and never clips',()=>{for(const [name,i,d] of takes){let peak=0;for(const v of d){assert.ok(Number.isFinite(v),name);peak=Math.max(peak,Math.abs(v));}assert.ok(peak<=1&&peak>.05,`${name} ${i} peaks at ${peak}`);assert.ok(Math.abs(d[0])<.35&&Math.abs(d.at(-1))<.002,`${name} ${i} ends in a click (${d.at(-1)})`);}});
ok('the same recipe is the same sound every time, and another take is another sound',()=>{assert.deepEqual(render('step',SOUNDS.step,1),render('step',SOUNDS.step,1));assert.notDeepEqual(render('step',SOUNDS.step,1),render('step',SOUNDS.step,2));});
ok('takes of one sound are as loud as each other',()=>{for(const [n,v] of Object.entries(loud))assert.ok(Math.max(...v)-Math.min(...v)<3.5,`${n}: ${v.map(x=>x.toFixed(1))}`);});
ok('the gun is over everything, a hit over a guard, a guard over the air, a step under all of it',()=>{
  const hits=[...HITS,'hit-gun'].map(level),air=[...AIR,'miss'].map(level);
  for(const n of Object.keys(SOUNDS))if(n!=='shot')assert.ok(level('shot')>level(n)+3,`${n} ${level(n).toFixed(1)} against the gun's ${level('shot').toFixed(1)}`);
  assert.ok(Math.min(...hits)>level('guard')+.5,'a hit over a guard');assert.ok(level('guard')>Math.max(...air),'a guard over a swing');
  assert.ok(level('hit-bat')>=Math.max(...hits),'the bat is the heaviest blow');assert.ok(level('step')<Math.min(...hits,level('guard'),level('fall'))-8,'steps stay under the fight');
});
ok('a swing is loudest as it arrives, not before',()=>{for(const n of AIR){const d=render(n,SOUNDS[n]),w=Math.round(.03*RATE);let best=0,at=0;for(let i=0;i+w<d.length;i+=32){let e=0;for(let j=i;j<i+w;j++)e+=d[j]*d[j];if(e>best){best=e;at=(i+w/2)/RATE;}}assert.ok(Math.abs(at-SOUNDS[n].lead)<.035,`${n} peaks at ${at.toFixed(3)}, lead ${SOUNDS[n].lead}`);}});
ok('all of it is small and quick to make',()=>{const bytes=takes.reduce((n,[,,d])=>n+d.length*2,0);assert.ok(bytes<1.8e6,`${(bytes/1024).toFixed(0)} KB`);for(const [n,,d] of takes)assert.ok(d.length/RATE<({sirens:5,'tram-roll':3.4}[n]??1.8),`${n} lasts ${(d.length/RATE).toFixed(2)} s`);});
ok('every sound the fight asks for exists, and every sound here is asked for',()=>{
  const code=['main','blow','place-acts'].map(f=>readFileSync(new URL(`../fight-module/${f}.js`,import.meta.url),'utf8')).join('\n'),asked=new Set([...code.matchAll(/sound:'([\w-]+)'/g)].map(m=>m[1]));
  for(const [,n] of code.matchAll(/hear\('([\w-]+)'/g))asked.add(n);for(const [,body] of code.matchAll(/GESTURE_SOUND=\{([^}]+)\}/g))for(const [,n] of body.matchAll(/:'([\w-]+)'/g))asked.add(n);
  for(const n of ['guard','wall','miss','miss-gun'])assert.ok(code.includes(`'${n}'`),n),asked.add(n);for(const n of [...AIR,...HITS,'hit-gun'])asked.add(n);
  assert.deepEqual([...asked].sort(),Object.keys(SOUNDS).sort());
});
console.log(`fight sound: ${passed} checks pass; heard levels ${Object.keys(SOUNDS).map(n=>`${n} ${level(n).toFixed(0)}`).join(', ')}`);
