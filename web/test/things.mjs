// What people hide behind (crew-run/things.js, v4.121), built in bare node with
// the game's own three.js. The rules decide where cover is; this holds the
// picture to them: a thing never grows out of its square, a shot is stopped by
// something tall enough to stop it, and no place is left without its own.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {THINGS,createThings} from '../crew-run/things.js';
import {COVER,LAYOUTS,dress} from '../crew-run/layouts.js';

const kit=createThings(T),SQUARE=1.17,KIT={bin:'hard',wall:'low'};
const most={};let checks=0;const ok=(cond,msg)=>{assert.ok(cond,msg);checks++;};
const measure=parts=>{const box=new T.Box3();let corners=0;for(const g of Object.values(parts)){g.computeBoundingBox();box.union(g.boundingBox);corners+=g.index.count/3;
  for(const a of ['position','normal','color','feel'])ok(g.attributes[a].array.every(Number.isFinite),`a ${a} is not a number`);}return {box,corners};};

for(const [name,t] of Object.entries(THINGS)){
  for(const seed of [1,2,3]){
    const {box:{min,max},corners}=measure(kit.make(name,seed)),[x0,x1,z0,z1]=t.foot;
    ok(min.x>=x0-.02&&max.x<=x1+.02&&min.z>=z0-.02&&max.z<=z1+.02,`${name} is wider than it says: x ${min.x.toFixed(2)}..${max.x.toFixed(2)}, z ${min.z.toFixed(2)}..${max.z.toFixed(2)}`);
    ok(max.y<=t.high+.02,`${name} is ${max.y.toFixed(2)} m tall, not ${t.high}`);
    if(t.deep)ok(min.y>=-t.deep-.02&&min.y<-.3,`${name} goes ${min.y.toFixed(2)} m down, not ${-t.deep}`);
    else if(!['tug','tram'].includes(name))ok(min.y>=-.03&&min.y<=.05,`${name} does not stand on the ground (${min.y.toFixed(2)})`);
    ok(corners<=({tug:28000,tram:22000,car:17000,wreck:17000}[name]??8000),`${name} has ${corners} triangles; a phone draws the whole place`);most[name]=corners;
  }
  // Two of a kind are not twins, and the same one is always the same.
  const [a,b,c]=[1,2,1].map(s=>Object.values(kit.make(name,s))[0].attributes.color.array.slice(0,600).join());
  ok(a===c,`${name} is different every time it is built`);if(!['tug','car','kiosk','tram','booth'].includes(name))ok(a!==b,`${name} is always the same one`);
}
for(const [place,kinds] of Object.entries(COVER)){
  ok(LAYOUTS[place]||place==='park',`${place} is not a place`);
  for(const [kind,names] of Object.entries(kinds)){
    ok(names.length>0,`${place} has no ${kind} cover`);
    for(const name of names){
      if(KIT[name]){ok(KIT[name]===kind,`${place}: ${name} is not ${kind} cover`);continue;}
      const t=THINGS[name];ok(t?.[kind],`${place}: ${name} is not ${kind} cover`);const {box:{min,max}}=measure(kit.make(name));
      // Hard cover fills a square and hides a crouching person; low cover
      // stands on the line, clear of the people on both sides of it.
      if(kind==='hard')ok(max.x-min.x<=SQUARE&&max.z-min.z<=SQUARE&&max.x-min.x>=.8&&max.y>=1.1,`${place}: ${name} does not fill its square`);
      else ok(max.x-min.x>=1.1&&max.x-min.x<=1.25&&max.z-min.z<=.65&&max.y>=.68&&max.y<=1.15,`${place}: ${name} does not stand on a line`);
    }
  }
}
// The rules' cover, piece for piece: nothing added, nothing lost, turns taken.
const cover=new Map([[1,{hardBlock:true}],[2,{hardBlock:true}],[3,{edge:'north'}],[4,{edge:'east'}],[5,{edge:'west'}]]);
for(const place of Object.keys(COVER)){
  const out=dress(place,cover);assert.deepEqual(out.map(o=>[o[1],o[2]]),[[1,null],[2,null],[3,'north'],[4,'east'],[5,'west']],`${place} moved the cover`);checks++;
  if(COVER[place].hard.length>1)ok(out[0][0]!==out[1][0],`${place}: the same thing twice in a row`);
}
ok(dress('nowhere',cover).length===cover.size,'an unknown place has no cover');
// A place is at most three meshes of it, whatever stands there.
const group=kit.stand([['kegs',0,0,0,0],['barrier',2,0,0,1],['kiosk',5,0,0,0],['tug',9,0,0,0]]);
ok(group.children.length===3,`things take ${group.children.length} draws`);ok(group.children.every(m=>m.name.startsWith('things-')),'a mesh of things has no name');
console.log(`things: ${checks} checks passed — ${Object.keys(THINGS).length} things keep to their squares; every place has its own cover`);
console.log(Object.entries(most).map(([n,v])=>`${n} ${v}`).join(', '));
