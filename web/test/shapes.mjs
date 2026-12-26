// The basic parts things are made of (crew-run/shapes.js), measured in bare
// node: shut, facing out, the size they were asked for, and round. Owner,
// 2026-12-26: "Please don't make too low poly assets that down grade the style".
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {block,soft,turned,can,tube,ring,skin,cut,ball,volume,stack,tile,spikes,sack} from '../crew-run/shapes.js';
let checks=0;const ok=(cond,msg)=>{assert.ok(cond,msg);checks++;},near=(a,b,by,msg)=>ok(Math.abs(a-b)<=by,`${msg}: ${a.toFixed(4)}, not ${b.toFixed(4)}`);
const size=s=>[0,1,2].map(k=>{const v=s.p.filter((_,i)=>i%3===k);return Math.max(...v)-Math.min(...v);});
/** Every edge has two faces, so there is no hole a lamp shines through. */
const shut=s=>{const at=k=>[0,1,2].map(j=>Math.round(s.p[k*3+j]*1e5)).join(),edges=new Map();for(let k=0;k<s.i.length;k+=3)for(let j=0;j<3;j++){const a=at(s.i[k+j]),b=at(s.i[k+(j+1)%3]);if(a===b)continue;const e=a<b?`${a}|${b}`:`${b}|${a}`;edges.set(e,(edges.get(e)??0)+(a<b?1:-1));}return [...edges.values()].every(v=>v===0);};
/** The sharpest turn of the light between two neighbouring triangles, in degrees. */
const steepest=s=>{let worst=0;for(let k=0;k<s.i.length;k+=3){const n=[0,1,2].map(j=>s.n.slice(s.i[k+j]*3,s.i[k+j]*3+3));for(const [a,b] of [[0,1],[1,2],[2,0]])worst=Math.max(worst,Math.acos(Math.max(-1,Math.min(1,n[a].reduce((t,v,q)=>t+v*n[b][q],0)))));}return worst*180/Math.PI;};
const ears=(o,h)=>T.ShapeUtils.triangulateShape(o.map(p=>new T.Vector2(...p)),h);
const parts={
  block:[block(1,.5,.3,.01),[1,.5,.3],.15],soft:[soft(.6,1.4,.62,.05),[.6,1.4,.62],.5208],can:[can(.3,.8),[.6,.8,.6],Math.PI*.09*.8],
  turned:[turned([[0,0],[.2,0],[.25,.1],[.2,.5],[0,.5]],24),[.5,.5,.5],null],tube:[tube([[0,0,0],[0,.5,0],[.2,.7,0],[.5,.7,0]],.02),null,null],
  ring:[ring(.4,.1),[1,.2,1],2*Math.PI**2*.4*.01],rope:[ring(.2,.03,{seg:48,twist:(t,a)=>.03+.004*Math.cos(3*a+t*60)}),null,null],
  stack:[stack([[0,-1,1,.5,.1],[1,-1,1,.5,.1],[1.1,-.9,.9,.4,.1]],{lid:true}),[2,1.1,1],null],sack:[sack(.25,()=>.4),null,null],
  cut:[cut([[-1,0],[1,0],[.6,.5],[-.6,.5]],.4,ears),[2,.5,.4],.32],ball:[ball(.5),[1,1,1],Math.PI/6],
};
for(const [name,[s,want,vol]] of Object.entries(parts)){
  ok(s.p.length===s.n.length&&s.w.length*3===s.p.length,`${name}: corners and light do not match`);ok(s.p.every(Number.isFinite)&&s.n.every(Number.isFinite),`${name}: not a number`);
  for(let k=0;k<s.n.length;k+=3)assert.ok(Math.abs(Math.hypot(s.n[k],s.n[k+1],s.n[k+2])-1)<1e-3,`${name}: light of the wrong length`);checks++;
  ok(volume(s)>0,`${name} is inside out`);ok(name==='stack'||shut(s),`${name} has a hole in it`);
  if(want)size(s).forEach((v,k)=>near(v,want[k],want[k]*.03,`${name}, side ${k}`));if(vol)near(volume(s),vol,vol*.06,`${name}, volume`);
}
// Round is round: no step of light a lamp would draw as a facet.
for(const [name,s,most] of [['a keg',turned([[0,0],[.2,0],[.21,.02],[.21,.5],[0,.5]],28),91],['a ball',ball(.4),40],['a hose',ring(.3,.05),40]])ok(steepest(s)<=most,`${name}: the light turns ${steepest(s).toFixed(0)} degrees in one step`);
ok(steepest(ball(.4))<20,`a ball: ${steepest(ball(.4)).toFixed(0)}`);
// A knocked-off edge is worn, a face is not.
{const s=block(1,1,1);ok(s.w.some(v=>v===1)&&s.w.filter(v=>!v).length===24,'a block has no worn edge');}
ok(tile(.2,.07).n[2]===1,'a tile does not face you');ok(spikes([[[0,0,0],[0,.1,0],.01]]).i.length===9,'a spike has three sides');
ok(skin([[[0,0,0],[1,0,0]],[[0,0,1],[1,0,1]]],{inside:[.5,-1,.5]}).n[1]>.99,'a skin faces away from what is inside it');
console.log(`shapes: ${checks} checks passed — shut, facing out, the size asked for, and round`);
