// The staging of one blow with real people (fight-module/blow.js), acted out by
// dummies with no browser. Two things the eye catches and a snapshot does not:
// whoever swings is facing whoever is hit at the moment it lands, and a turn
// cut short (the graphics go) leaves nothing displaced and nothing unhandled.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`const three=${JSON.stringify(new URL('../vendor/three.module.min.js',import.meta.url).href)};export const resolve=(s,c,n)=>s==='three'?{url:three,shortCircuit:true}:n(s,c);`));
const T=await import('three');
const {createStaging}=await import(process.env.BLOW_SOURCE||'../fight-module/blow.js');

const lost=[];process.on('unhandledRejection',e=>lost.push(e));
const facing=(a,b)=>{const d=b.group.position.clone().sub(a.group.position),want=Math.atan2(d.x,d.z),now=a.group.rotation.y;return Math.abs(Math.atan2(Math.sin(want-now),Math.cos(want-now)))*180/Math.PI;};
function scene({kind='bat',people,cut=Infinity,focus=true}){
  const actors=new Map(),world=new T.Group();let open=null,serial=0,steps=0,landed=null;
  for(const [id,side,x,z,alive] of people){
    const group=new T.Group();group.position.set(x,0,z);group.rotation.y=side==='player'?Math.PI:0;world.add(group);
    const a={id,real:true,group,kind:id==='me'?kind:'fists',mode:'idle',elapsed:0,duration:1,hold:0,down:false,covered:false,duck:0,peek:0,height:1.8,dim:{value:0},ring:{visible:true},prop:new T.Object3D(),
      play(mode,duration=.8){this.mode=mode;this.elapsed=0;this.duration=duration;this.down=mode==='down';},at(mode,t){if(this.mode===mode)this.elapsed=t*this.duration;},stop(s){this.hold=s;},tip:v=>v.set(0,1,0),unit:{id,side,alive}};
    group.add(a.prop);actors.set(id,a);group.userData.marks=on=>{a.ring.visible=on;};
  }
  const units=[...actors.values()].map(a=>a.unit),fail=()=>{throw Error('graphics lost');};
  const staging=createStaging({world:()=>world,actor:id=>actors.get(id),units:()=>units,calm:()=>false,stance:()=>{},air:()=>()=>{},hear:()=>{},later:()=>{},coverPoint:()=>new T.Vector3(),
    async tween(seconds,fn){for(let i=1,n=Math.max(1,Math.round(seconds*30));i<=n;i++){await null;if(++steps>cut)fail();fn(i/n);for(const a of actors.values())a.elapsed+=1/30;staging.tick(1/30,open);}},
    async callout(){landed={me:facing(actors.get('me'),actors.get('them'))};await null;if(steps>=cut)fail();},async tracer(){},
    focus:{open(f){open=focus?{...f,strength:f.strength??0}:null;return ++serial;},async to(v){await null;if(open)open.strength=v;},close(){open=null;},quaternion:()=>new T.Quaternion()}});
  return {staging,actors,world,landed:()=>landed};
}
const row=[['me','player',0,0,true],['near','enemy',-1.1,.2,true],['them','enemy',1.1,0,true]];
const e=(impact,down=false)=>({id:'me',target:'them',impact,down,forecast:{from:'0,0',to:'1,0',coverPoint:[0,0]}});

for(const kind of ['bat','knife','fists','gun'])for(const focus of [true,false])for(const [impact,down] of [['body',true],['body',false],['guard',false],['miss',false]]){
  // The rules are done before the blow is shown: whoever falls is already dead.
  const s=scene({kind,focus,people:row.map(p=>p[0]==='them'?[...p.slice(0,4),!down]:p)}),label=`${kind}, ${impact}${down?' and down':''}, close views ${focus?'on':'off'}`;
  await s.staging.attack(e(impact,down));
  assert.ok(s.landed().me<4,`${label}: swung ${s.landed().me.toFixed(0)}° away from who was hit`);
  assert.ok(s.actors.get('me').group.position.length()<1e-6,`${label}: back where they stood`);
  if(!down)assert.ok(s.actors.get('them').group.position.distanceTo(new T.Vector3(1.1,0,0))<1e-6,`${label}: so is the other`);
  for(let i=0;i<30;i++)s.staging.tick(1/30,null);
  assert.ok(down||facing(s.actors.get('near'),s.actors.get('me'))<4,`${label}: the others still turn to the fight`);
}
for(const kind of ['bat','gun'])for(let cut=1;cut<90;cut+=3){
  const s=scene({kind,people:row,cut});await s.staging.attack(e('body')).catch(()=>{});s.staging.clear();
  assert.ok(s.actors.get('me').group.position.length()<1e-6,`${kind}: cut at ${cut}, nobody is left mid-step`);
}
await new Promise(r=>setTimeout(r,20));
assert.equal(lost.length,0,`a turn cut short is handled (${lost.length} were not)`);
console.log(JSON.stringify({test:'fight-blow',passed:true}));
