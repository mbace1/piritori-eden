import * as T from 'three';
// What the place does, as it is SHOWN (v4.149): somebody shoved into something,
// and the tram. The rules (ground.js) have already said what happens; nothing
// here decides anything. `at` is what blow.js was lent, plus {stage, gone}.
//
// How far down each goes, where its water stands and how it sounds going in.
const INTO={water:{y:-1.75,top:-1.05,wet:1.9,sound:'splash'},steps:{y:-.62,sound:'tumble'},pit:{y:-1.12,sound:'tumble'},trough:{y:.10,top:.46,wet:.8,sound:'splash'}};
export const SAYS={water:'IN THE WATER'};
const swing=t=>t*t*(3-2*t);

export function createPlaceActs(at){
  let run=0,passing=false;
  const drop=o=>{o.traverse(n=>{n.geometry?.dispose();n.material?.dispose();});o.removeFromParent();};
  /** Water thrown up from `p` at height `top`: a crown of drops, foam, and rings going out. */
  function splash(p,top,size){
    const g=new T.Group(),n=at.calm()?10:46,drops=new T.InstancedMesh(new T.SphereGeometry(.058,8,6),new T.MeshBasicMaterial({color:0xd8ebee,transparent:true,opacity:.95,depthWrite:false,fog:false}),n),d=new T.Object3D(),go=[];drops.frustumCulled=false;g.add(drops);
    for(let i=0;i<n;i++){const a=i*2.399,k=.35+.65*Math.abs(Math.sin(i*5.3)),out=(.35+1.15*(1-k))*size;go.push([Math.cos(a)*out,(2.0+2.6*k)*Math.sqrt(size),Math.sin(a)*out,.6+.8*Math.abs(Math.cos(i*3.1))]);}
    const flat=(geometry,opacity)=>{const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xe6f1f0,transparent:true,opacity,depthWrite:false,fog:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.02;m.raycast=()=>{};g.add(m);return m;};
    const foam=flat(new T.CircleGeometry(.36*size,26),.8),rings=[0,.16,.32].map(late=>Object.assign(flat(new T.RingGeometry(.33*size,.375*size,44),0),{late}));{const q=foam.geometry.attributes.position;for(let i=1;i<q.count;i++){const k=.78+.3*Math.abs(Math.sin(i*2.3));q.setXY(i,q.getX(i)*k,q.getY(i)*k);}}
    g.position.set(p.x,top,p.z);at.world().add(g);
    return at.tween(1.15,t=>{const s=t*1.15;for(let i=0;i<n;i++){const [x,y,z,r]=go[i],h=y*s-4.9*s*s;d.position.set(x*s,h,z*s);d.scale.set(r,h<0?0:r*(1+.6*Math.abs(y-9.8*s)*.3),r);d.updateMatrix();drops.setMatrixAt(i,d.matrix);}drops.instanceMatrix.needsUpdate=true;
      foam.scale.setScalar(1+t*.7);foam.material.opacity=.8*(1-t)**1.6;for(const r of rings){const k=Math.max(0,Math.min(1,(t-r.late)/(1-r.late)));r.scale.setScalar(.7+k*2.1*(top>0?.45:1));r.material.opacity=k?.62*(1-k)**1.5:0;}
    }).catch(()=>{}).then(()=>drop(g));
  }
  /** Over the edge and in. `v.hits` says into what; he is out of it again at the end, unless he is not getting up. */
  async function into(e,b,there,d,took){
    const v=e.view,{y,top,wet,sound}=INTO[v.hits],hole=at.place(v.into),land=hole.clone().addScaledVector(d,-.44),lip=there.clone().lerp(hole,.40),sunk=v.hits==='water';
    await at.tween(.20,t=>b.group.position.lerpVectors(there,lip,t));
    b.hurt='gut';b.play('down',.95);const deep=y-(sunk?.5:0);
    const said=()=>at.callout(hole.clone().setY(1),sunk?'shove':'body',b,{...e,quiet:true,says:SAYS[v.hits],forecast:took});
    // He goes over backwards, so his feet come down short of the middle and the rest of him in it.
    const hop=v.hits==='trough'?.72:.30,peak=v.hits==='trough'?1.15:1.7,due=v.hits==='trough'?.80:.3;let hit=false,words=Promise.resolve();
    await at.tween(sunk?.62:.54,t=>{const p=b.group.position.lerpVectors(lip,land,1-(1-t)**1.6);p.y=hop*Math.sin(Math.PI*Math.min(1,t*peak))*(t*peak<1?1:0)+deep*t**2.4;if(!hit&&p.y<=(top??y*.86)&&t>due){hit=true;at.hear(sound,hole);if(top!==undefined)splash(hole,top,wet);words=said();words.catch(()=>{});}});
    if(!hit){at.hear(sound,hole);if(top!==undefined)splash(hole,top,wet);words=said();words.catch(()=>{});}
    if(sunk){b.group.visible=false;at.gone(b.id);await Promise.all([words,at.tween(.75,()=>{})]);return;}
    await Promise.all([words,at.tween(.35,()=>{})]);
    if(e.down)return;
    // He gathers himself in the middle of it, then up and out the way he came.
    // It costs him the turn after this one.
    b.play('rise',.85);const low=b.group.position.clone(),mid=hole.clone().setY(low.y);await at.tween(.85,t=>{const k=swing(Math.max(0,(t-.35)/.65));if(t<.35)b.group.position.lerpVectors(low,mid,swing(t/.35));else b.group.position.lerpVectors(mid,there,k);b.group.position.y=low.y*(1-swing(Math.min(1,Math.max(0,(t-.2)/.5))));});
    at.hear('step',there);
  }
  /** The tram: its bell, whoever is on the rails gets off them, it goes through and the next one pulls up. */
  async function tram(e){
    const car=at.stage()?.tram,mine=++run,wait=s=>at.tween(s,()=>{}),here=at.place('5,4').setY(1);
    at.hear('tram-bell',here);if(e.waits){car?.lamps(1.8);await wait(.75);at.hear('tram-bell',here);await wait(.7);car?.lamps(1);return;}
    car?.lamps(1.6);await wait(.28);
    const leaps=e.jumps.map(async(j,i)=>{const a=at.actor(j.id),from=a.group.position.clone(),to=at.place(j.to),way=to.clone().sub(from),long=Math.max(.42,Math.min(.72,way.length()*.17));await wait(i*.05);a.covered=false;a.peek=0;a.group.rotation.y=Math.atan2(way.x,way.z);a.play('dodge',long*1.35);at.hear('cloth',from);await at.tween(long,t=>{a.group.position.lerpVectors(from,to,t);a.group.position.y=.44*4*t*(1-t);});a.group.position.copy(to);at.hear('step',to,1.3);a.play('stagger',.6);});
    if(!car){await Promise.all(leaps);return;}
    const away=-32;passing=true;await wait(.16);at.hear('tram-roll',here);
    const going=at.tween(2.7,t=>{if(mine===run)car.at(car.home+(away-car.home)*t**1.9);});
    going.then(()=>{if(mine!==run)return;return at.tween(3.4,t=>{if(mine===run){car.at(car.home+34*(1-t)**2.2);car.lamps(1);}});}).catch(()=>{});
    try{await Promise.all([...leaps,wait(2.0)]);}finally{passing=false;}
  }
  return {into,tram,splash,/** Something is going by, not standing in the way. */passing:()=>passing,clear(){run++;passing=false;const car=at.stage()?.tram;car?.at(car.home);car?.lamps(1);}};
}
