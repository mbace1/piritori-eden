// Every weapon hits in its own way (fight-module/ways.js), and every one the rules
// know has one.   node web/test/ways.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAYS,wayName,wayOf,takeOf,nextTake,HEIGHT,FALL} from '../fight-module/ways.js';
const root=new URL('../../',import.meta.url),rules=readFileSync(new URL('web/fight-module/tactics.js',root),'utf8'),moves=JSON.parse(readFileSync(new URL('art/v3/fight3d/moves.json',root),'utf8')).moves;
const LANDS=+readFileSync(new URL('web/fight-module/blow.js',root),'utf8').match(/LANDS=([.\d]+)/)[1];
const known=[...rules.slice(rules.indexOf('export const WEAPONS={'),rules.indexOf('const xy=')).matchAll(/^ {2}'([\w-]+)':\{/gm)].map(m=>m[1]).filter(n=>!n.includes('handgun'));
assert.ok(known.length>=7,'the rules name their weapons');
for(const n of known)assert.ok(n==='hands'||wayName(n)!=='fists',`${n} is not swung like an empty hand`);
const said=Object.entries(WAYS).map(([n,w])=>[n,`${w.swing}/${w.hit}/${w.mark}/${w.held}`]);assert.equal(new Set(said.map(s=>s[1])).size,said.length,'no two ways are the same');
for(const [n,w] of Object.entries(WAYS)){
  assert.ok(w.reach>.7&&w.reach<1.7&&w.swing>.6&&w.swing<1.2,`${n}: a swing somebody can follow`);
  for(const [clip,line,where] of w.takes){
    const m=moves[clip];assert.ok(m,`${n}: ${clip} is recorded`);assert.ok(line.some(p=>p[0]===LANDS),`${n}: ${clip} says which frame touches`);
    assert.ok(line.at(-1)[1]<=(m.frames.length-1)/m.fps+.02,`${n}: ${clip} is that long`);assert.ok(line.every((p,i)=>!i||p[0]>line[i-1][0]&&p[1]>line[i-1][1]),`${n}: ${clip} only goes forward`);
    assert.ok(HEIGHT[where]&&moves[FALL[where]],`${n}: ${where} is a place on a body, with a fall`);
  }
}
const a={unit:{equipment:'hands'},kind:'fists',take:4};assert.equal(nextTake(a).clip,takeOf({...a,take:5}).clip,'what is asked for before a swing is the swing that comes');
assert.equal(wayOf({unit:{},kind:'fists'}),WAYS.fists);
console.log(JSON.stringify({test:'ways',weapons:known.length,passed:true}));
