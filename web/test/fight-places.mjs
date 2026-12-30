// The five places as they are fought in and as they look (v4.150): the cover is
// each place's own, nobody starts or arrives on it, everywhere can be walked to,
// and a fight saved before it still stands on the squares it was fought on.
import assert from 'node:assert/strict';
import {LAY,GROUND,groundOf,groundCover,eastOf} from '../fight-module/ground.js';
import {LOOKS,lookOf} from '../night3d/looks.js';
import {dress,looseThings,COVER} from '../crew-run/layouts.js';
import {THINGS} from '../crew-run/things.js';

let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++;};
const PLACES=['courtyard','street','quay','yard','park'];
const base=new Map([...['0,3','5,4','2,6'].map(c=>[c,{hardBlock:true,softBlock:false}]),...[['1,3','north'],['4,4','south'],['3,1','east'],['1,6','west']].map(([c,edge])=>[c,{softBlock:true,hardBlock:false,edge}])]);
// Where people stand at the first bell, whichever way the fight goes, and where help or the police come in.
const TAKEN=['1,1','2,1','3,1','1,4','2,4','1,5','2,5','4,5','1,6','4,6','3,4','2,3','1,2','2,2','4,2','4,1','3,5'];
const STEP={north:[0,1],south:[0,-1],east:[1,0],west:[-1,0]};
const seen=new Set();
for(const place of PLACES){
  const cover=groundCover(place,base,1),ground=groundOf(place,1),pits=ground.pits??{},hard=[...cover].filter(([,v])=>v.hardBlock).map(([c])=>c),low=[...cover].filter(([,v])=>v.softBlock);
  const plan=JSON.stringify([[...hard].sort(),low.map(([c,v])=>c+v.edge).sort()]);ok(!seen.has(plan),`${place} is laid out like another place`);seen.add(plan);
  ok(hard.length>=2&&low.length>=3,`${place} has ${hard.length} full and ${low.length} low: nothing to fight around`);
  for(const [c] of cover){const [x,y]=c.split(',').map(Number);ok(x>=0&&x<6&&y>=0&&y<8&&!pits[c],`${place}: cover on ${c}`);}
  for(const c of TAKEN)ok(!hard.includes(c)&&!pits[c],`${place}: somebody starts on ${c}, and something stands there`);
  const east=eastOf(place,1);ok(!hard.includes(east)&&!pits[east],`${place}: the one to fetch lies on ${east}`);
  if(ground.rails)for(const c of hard)ok(!ground.rails.includes(+c[2]),`${place}: ${c} stands on the rails`);
  // Every free square can be walked to from the way out.
  const edge=(a,b)=>low.some(([c,v])=>{const [x,y]=c.split(',').map(Number),n=`${x+STEP[v.edge][0]},${y+STEP[v.edge][1]}`;return c===a&&n===b||c===b&&n===a;});
  const reach=new Set(['2,0']),todo=['2,0'];while(todo.length){const c=todo.pop(),[x,y]=c.split(',').map(Number);for(const [dx,dy] of Object.values(STEP)){const n=`${x+dx},${y+dy}`;if(x+dx<0||x+dx>5||y+dy<0||y+dy>7||hard.includes(n)||pits[n]||reach.has(n)||edge(c,n))continue;reach.add(n);todo.push(n);}}
  ok(reach.size===48-hard.length-Object.keys(pits).length,`${place}: ${48-hard.length-Object.keys(pits).length-reach.size} squares cannot be walked to`);
  // Everything that stands there is a thing we have; what is throwable stands on something.
  for(const [name] of dress(place,cover))ok(THINGS[name]||COVER[place].hard.includes(name)||COVER[place].low.includes(name),`${place}: no such thing as ${name}`);
  const loose=looseThings(place,cover);ok(loose.size>=1,`${place}: nothing to throw`);for(const c of loose.keys())ok(!cover.get(c).bare,`${place}: something loose on ${c}`);
  // And a fight from before 4.150: the old squares, less what a pit replaces.
  const was=groundCover(place,base);ok(!('lay' in groundOf(place)),`${place}: an old fight has a new layout`);
  for(const c of base.keys())ok(GROUND[place].pits?.[c]||was.has(GROUND[place].cover?.[c]??c),`${place}: an old fight lost ${c}`);
}
ok(LAY.yard.hard.filter(([,m])=>m?.as==='wreck').length===1,'one car up on blocks in the yard');

// The looks.
const surface=new Set(),air=new Set();
for(const place of PLACES)for(const day of [false,true]){
  const l=lookOf(place,day);surface.add(l.surface);air.add(JSON.stringify([day,l.rain,l.mist,l.fog,l.key]));
  for(const k of ['back','fog','rain','mist','leaves','surface','wet','tint','shade','shine','key',day?'sun':'moon'])ok(l[k]!==undefined,`${place}: no ${k}`);
  // People and their marks have to stay readable: no light on a face so tinted or so dark that the drawing goes.
  ok(Math.min(...l.key)>=.55&&Math.max(...l.key)<=1,`${place}: a face lit ${l.key}`);
  ok(l.fog[1]<=.04,`${place}: fog hides the far end of the board`);
}
ok(surface.size===5,'two places share a ground');ok(air.size===10,'two places share their weather and light');
ok(Object.keys(LOOKS).length===5&&lookOf('nowhere').surface==='cobbles','a place nobody has drawn gets the courtyard');
console.log(`fight-places: ${checks} checks — five layouts, five grounds, ten lights`);
