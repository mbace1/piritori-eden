import * as T from 'three';
import {GLTFLoader} from '../vendor/jsm/loaders/GLTFLoader.js?v=1';
import {fetchPacked} from './packed.js?v=1';
import {sample,mix} from './body-poses.js?v=8';
import {loadMoves,recorded} from './moves.js?v=8';
import {wayName} from './ways.js?v=2';
import {personMaterial,inkMaterial,hiddenMaterial} from './person-look.js?v=8';
import {heightOf,heldKind} from './people.js?v=8';

// Real bodies for a fight. All of them share one 24-joint skeleton, so one set
// of whole-body poses (body-poses.js) drives every one: a pose says where the
// hips, chest, head, hands and feet are, and the limbs are solved to reach
// them. Feet stay where they are planted and a blow lands where the target is.
//
// The files come out of web/tools/build-fight-people.mjs: metres, feet on the
// floor, facing +z, fingers already closed.
const ROOT=new URL('../../art/v3/fight3d/',import.meta.url),D=Math.PI/180;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const loaded=new Map();
/** Load these bodies side by side; a body already here is not fetched again. */
export async function loadBodies(names){
  const loader=new GLTFLoader();
  // Recorded motion for all of them. Without it they fight in written poses.
  const motion=loadMoves(new URL('moves.json?v=1',ROOT).href).catch(e=>console.warn('No recorded moves; written poses play instead.',e));
  await Promise.all([...new Set(names)].filter(n=>!loaded.has(n)).map(async name=>{const gltf=await loader.parseAsync(await fetchPacked(new URL(`${name}.glb?v=6`,ROOT)),ROOT.href);loaded.set(name,prepare(gltf,name));}));
  await motion;return loaded;
}
function prepare(gltf,name){
  let mesh;gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(n=>{if(n.isSkinnedMesh)mesh=n;});
  if(!mesh)throw Error(`No skinned body in ${name}.glb`);
  const rest=new Map();mesh.skeleton.bones.forEach((b,i)=>{const m=mesh.skeleton.boneInverses[i].clone().invert(),p=V(),q=Q();m.decompose(p,q,V());rest.set(b.name,{p,q,m});});
  mesh.material.map.anisotropy=4;
  return {name,geometry:mesh.geometry,map:mesh.material.map,rest,inverses:mesh.skeleton.boneInverses,bones:mesh.skeleton.bones.map(b=>({name:b.name,parent:b.parent?.isBone?b.parent.name:null}))};
}

// A frame with x along `dir` and z leaning toward `pole`.
function basis(dir,pole){const x=dir.clone().normalize(),z=pole.clone().addScaledVector(x,-pole.dot(x));if(z.lengthSq()<1e-6)z.set(0,0,1).addScaledVector(x,-x.z);z.normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));}
const euler=(yaw,pitch,roll)=>Q().setFromEuler(new T.Euler(pitch*D,yaw*D,roll*D,'YXZ'));

const LINKS=22,LINK=.044;
function weaponMesh(kind,equipment){
  const g=new T.Group(),mat=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const add=(geo,m,x=0,y=0,z=0,rx=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=true;o.renderOrder=2;o.raycast=()=>{};g.add(o);};
  // +Y runs from the hand toward the tip; +Z is where the knuckles point.
  const rod=(r,from,to,m,x=0,z=0)=>add(new T.CylinderGeometry(r,r,to-from,9),m,x,(from+to)/2,z);
  // The one-handed things are shorter than a bat, and a chain is longer.
  if(equipment==='pipe'){rod(.0155,-.09,.46,mat(0x8b8f8c,.45,.75));rod(.021,.42,.48,mat(0x6f665c,.6,.6));}
  else if(equipment==='baton'){rod(.0145,.05,.43,mat(0x24262a,.5,.1));rod(.0185,-.09,.06,mat(0x141517,.95));}
  else if(equipment==='tire-iron'){const steel=mat(0x5c6266,.38,.85);rod(.0115,-.09,.42,steel);add(new T.CylinderGeometry(.0115,.0115,.13,9),steel,0,.445,.045,1.15);add(new T.CylinderGeometry(.021,.021,.05,9),steel,0,.468,.098,1.15);}
  else if(equipment==='chain'){const link=new T.TorusGeometry(.0225,.0062,5,9);link.scale(.72,1.12,1);const all=new T.InstancedMesh(link,mat(0x8d9396,.35,.85),LINKS);all.castShadow=true;all.frustumCulled=false;all.renderOrder=2;all.raycast=()=>{};g.add(all);g.userData.links=all;}
  else if(kind==='bat'){const line=[[0,-.09],[.021,-.09],[.021,-.075],[.0135,-.06],[.0135,.16],[.022,.36],[.031,.52],[.033,.63],[.026,.67],[0,.68]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(line,12),mat(0xb98a52,.55));add(new T.CylinderGeometry(.0165,.0165,.17,10),mat(0x1c1d20,.9),0,.02);}
  else if(kind==='knife'){add(new T.BoxGeometry(.022,.11,.030),mat(0x20242a,.7));add(new T.BoxGeometry(.006,.115,.024),mat(0xd5dde2,.25,.9),0,.112,.002);}
  else if(kind==='gun'){add(new T.BoxGeometry(.028,.10,.042),mat(0x17191c,.7),0,0,-.004,.18);add(new T.BoxGeometry(.030,.038,.175),mat(0x2a2e33,.42,.6),0,.062,.055);}
  return g;
}
const TIP={bat:.62,knife:.17,gun:.06,fists:0,pipe:.47,baton:.42,'tire-iron':.45,chain:.88};
const RING={player:0x8fc5ae,enemy:0xe3a18a};

export function makeBody(template,unit,world){
  const group=new T.Group(),body=new T.Group();group.add(body);world.add(group);group.userData.unitId=unit.id;
  const {rest}=template,at=n=>rest.get(n).p,bones=new Map(),height=heightOf(template.name);
  for(const b of template.bones){const o=new T.Bone();o.name=b.name;bones.set(b.name,o);}
  for(const b of template.bones){const o=bones.get(b.name),r=rest.get(b.name);(b.parent?bones.get(b.parent):body).add(o);if(b.parent)rest.get(b.parent).m.clone().invert().multiply(r.m).decompose(o.position,o.quaternion,o.scale);else{o.position.copy(r.p);o.quaternion.copy(r.q);}}
  const skeleton=new T.Skeleton([...bones.values()],template.inverses.map(m=>m.clone())),dim={value:0};
  const layer=(material,order)=>{const o=new T.SkinnedMesh(template.geometry,material);o.bind(skeleton,new T.Matrix4());o.frustumCulled=false;o.renderOrder=order;o.raycast=()=>{};body.add(o);return o;};
  const mesh=layer(personMaterial(template.map,unit.side,dim),2);mesh.castShadow=mesh.receiveShadow=true;
  const ink=layer(inkMaterial(unit.side,dim),2),hidden=layer(hiddenMaterial(unit.side),1);
  // The one whose turn it is, and the one being aimed at, show through other people too: they are drawn after them.
  let shown=false;const quiet=hidden.material.color.getHex(),inFront=on=>{if(on===shown)return;shown=on;hidden.renderOrder=on?3:1;mesh.renderOrder=ink.renderOrder=on?4:2;hidden.material.color.setHex(on?unit.side==='player'?0xb4e8dc:0xffd28a:quiet);};
  // A tap is tested against one plain shape, not thirteen thousand triangles.
  const touch=new T.Mesh(new T.CylinderGeometry(.40,.40,height+.1,8),new T.MeshBasicMaterial());touch.visible=false;touch.position.y=height/2;body.add(touch);
  const flat=(geometry,color,opacity,y)=>{const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:true,opacity}));o.rotation.x=-Math.PI/2;o.position.y=y;o.raycast=()=>{};group.add(o);return o;};
  const ring=flat(new T.RingGeometry(.34,.375,40),RING[unit.side==='player'?'player':'enemy'],.85,.022),shadow=flat(new T.CircleGeometry(.42,24),0x03070b,.5,.013);
  // Whose turn it is: an amber plate on the ground, the colour of the one lit button.
  const plate=flat(new T.CircleGeometry(.47,40),0xffb64d,.38,.016),rim=flat(new T.RingGeometry(.43,.50,48),0xffc766,1,.024);plate.visible=rim.visible=false;let myTurn=false,marksOn=true;const drawMarks=()=>{plate.visible=rim.visible=marksOn&&myTurn;ring.visible=marksOn&&!myTurn;};group.userData.turn=on=>{myTurn=on;drawMarks();};group.userData.marks=on=>{marksOn=on;drawMarks();};
  const kind=heldKind(unit.equipment),prop=weaponMesh(kind,unit.equipment),muzzle=new T.Object3D();muzzle.position.set(0,.062,.15);prop.add(muzzle);group.add(prop);
  const arm=[at('RightArm').distanceTo(at('RightForeArm')),at('RightForeArm').distanceTo(at('RightHand'))],leg=[at('RightUpLeg').distanceTo(at('RightLeg')),at('RightLeg').distanceTo(at('RightFoot'))];
  // Poses are written for a 1.80 m person: hips .95, shoulders 1.46, arm .53.
  // An arm that hangs, hangs from its own shoulder (v4.154): on a broad back the hands
  // of a narrower one pulled the elbows out and the shoulders up.
  const low=([,y,z])=>Math.max(0,Math.min(1,(1.05-y)/.12))*Math.max(0,Math.min(1,(.20-Math.abs(z))/.08));
  const hangs=([x,y,z],from)=>{const out=Math.abs(from)/armK+.05,k=low([x,y,z]);return x*from>0&&Math.abs(x)<out?x+(Math.sign(from)*out-x)*k:x;};
  const ankle=at('RightFoot').y,legK=at('Hips').y/.95,armK=(arm[0]+arm[1])/.53,lift=at('RightArm').y-1.46*legK;
  // How each hand rests in the file: which way the fingers and the palm lie.
  // Most bodies hold their arms straight out; one holds them lower.
  const hands={};for(const side of ['Left','Right']){const fingers=at(side+'Hand').clone().sub(at(side+'ForeArm')).normalize(),thumb=V(0,0,1).addScaledVector(fingers,-fingers.z).normalize(),palm=V(0,-1,0).addScaledVector(fingers,fingers.y).normalize();hands[side]={turn:basis(fingers,thumb).invert(),grip:fingers.clone().multiplyScalar(.085*armK).addScaledVector(palm,.028*armK)};}

  const a={id:unit.id,unit,group,body,ring,shadow,prop,muzzle,bones,mesh,touch,kind,height,look:template.name,
    // `placeholder` asks one thing of main.js: that the actor moves itself.
    placeholder:true,real:true,dim,inFront,grip:kind==='bat'?{bat:'bat',chain:'chain'}[wayName(unit.equipment,kind)]??'steel':kind,hurt:null,mode:'idle',elapsed:0,duration:1,down:false,covered:false,coverBlend:0,peek:0,duck:0,walkSpeed:1.45,hold:0,calm:false,bare:false,staged:false,take:(((unit.appearanceSeed??unit.id.length*7)>>>0)%9)*7,
    time:((unit.appearanceSeed??unit.id.length*7)>>>0)%9};
  let loose=null,before=null,current=null,from=null,blend=1,dropped=null;const turned=new Map(),toBody=new T.Matrix4();
  function set(name,delta){const o=bones.get(name);if(!o)return;const q=delta.clone().multiply(rest.get(name).q),up=o.parent?.isBone?turned.get(o.parent.name):null;turned.set(name,q);o.quaternion.copy(up?up.clone().invert().multiply(q):q);}
  const now=name=>bones.get(name).getWorldPosition(V()).applyMatrix4(toBody);
  // Two bones to a target, bent toward the pole. Returns the lower bone's way.
  function limb(upper,lower,end,[l1,l2],target,pole,restPole){
    const root=now(upper),d=target.clone().sub(root),dist=T.MathUtils.clamp(d.length(),Math.abs(l1-l2)+.02,(l1+l2)*.998),axis=d.normalize(),reach=root.clone().addScaledVector(axis,dist);
    const side=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize(),along=(l1*l1-l2*l2+dist*dist)/(2*dist),mid=root.clone().addScaledVector(axis,along).addScaledVector(side,Math.sqrt(Math.max(0,l1*l1-along*along)));
    set(upper,basis(mid.clone().sub(root),side).multiply(basis(at(lower).clone().sub(at(upper)),restPole).invert()));bones.get(upper).updateMatrixWorld(true);
    set(lower,basis(reach.clone().sub(mid),side).multiply(basis(at(end).clone().sub(at(lower)),restPole).invert()));bones.get(lower).updateMatrixWorld(true);
    return reach.sub(mid).normalize();
  }
  function apply(p){
    group.updateMatrixWorld(true);toBody.copy(body.matrixWorld).invert();
    const turn=(q,e)=>q?Q().fromArray(q):euler(...e),hipsQ=turn(p.hq,p.hr),chestQ=turn(p.cq,p.c),headQ=turn(p.nq,p.n),hips=bones.get('Hips');
    hips.position.set(p.h[0],p.h[1]*legK,p.h[2]);set('Hips',hipsQ);
    set('Spine02',hipsQ.clone().slerp(chestQ,.34));set('Spine01',hipsQ.clone().slerp(chestQ,.68));set('Spine',chestQ);
    set('neck',chestQ.clone().slerp(headQ,.5));for(const n of ['Head','head_end','headfront'])set(n,headQ);
    // With the arm down the collarbone comes down too, or the shoulder is a coat hanger's.
    for(const [side,to] of [['Left',p.l],['Right',p.r]])set(side+'Shoulder',chestQ.clone().multiply(Q().setFromAxisAngle(V(0,0,-Math.sign(at(side+'Arm').x)),.3*low(to))));hips.updateMatrixWorld(true);
    const held=V(...p.w).normalize();
    for(const [side,to,pole] of [['Left',p.l,p.le],['Right',p.r,p.re]]){
      const way=limb(side+'Arm',side+'ForeArm',side+'Hand',arm,V(hangs(to,at(side+'Arm').x)*armK,to[1]*legK+lift,to[2]*armK),V(...pole),V(0,0,-1));
      // A held thing runs along the thumb; an empty hand follows the forearm.
      if(prop.visible&&kind!=='fists'&&(side==='Right'||p.two>.5)){const fingers=way.clone().addScaledVector(held,-way.dot(held));if(fingers.lengthSq()<.02)fingers.set(0,0,1).addScaledVector(held,-held.z);set(side+'Hand',basis(fingers,held).multiply(hands[side].turn));}
      else set(side+'Hand',turned.get(side+'ForeArm').clone().multiply(rest.get(side+'ForeArm').q.clone().invert()));
      if(side==='Right'){
        bones.get('RightHand').updateMatrixWorld(true);const q=turned.get('RightHand').clone().multiply(rest.get('RightHand').q.clone().invert());
        prop.position.copy(now('RightHand')).add(hands.Right.grip.clone().applyQuaternion(q)).add(body.position);
        const z=way.addScaledVector(held,-way.dot(held));if(z.lengthSq()<.01)z.set(0,1,0).addScaledVector(held,-held.y);z.normalize();prop.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(held.clone().cross(z),held,z));
      }
    }
    for(const [side,f,kneeAt,footQ] of [['Left',p.lf,p.lk,p.lfq],['Right',p.rf,p.rk,p.rfq]]){
      const yaw=f[3]*D,knee=kneeAt?V(...kneeAt):V(Math.sin(yaw)+(side==='Left'?.12:-.12),0,Math.cos(yaw));if(p.lie>.5&&!kneeAt)knee.applyQuaternion(hipsQ);
      limb(side+'UpLeg',side+'Leg',side+'Foot',leg,V(f[0]*legK,ankle+f[1]*legK,f[2]*legK),knee,V(0,0,1));const q=footQ?Q().fromArray(footQ):euler(f[3],f[4],0);set(side+'Foot',q);set(side+'ToeBase',q);
    }
  }
  a.play=(mode,duration=.8)=>{if(mode===a.mode&&(mode==='idle'||mode==='walk'))return;from=current;blend=0;a.mode=mode;a.elapsed=0;a.duration=duration;a.down=mode==='down';if(['strike','down'].includes(mode))a.take=a.take+1;prop.visible=!a.bare&&!['throw','item','talk','tell','yield','rise','stand','give'].includes(mode);
    // Whatever they were holding leaves their hand when they go down.
    dropped=mode==='down'?{at:prop.position.clone(),turn:prop.quaternion.clone(),t:0,side:a.take%2?1:-1}:null;};
  a.setWalkSpeed=v=>{a.walkSpeed=v;};
  /** Exactly this far into what they are doing: the frame a blow lands on. */
  a.at=(mode,t)=>{if(a.mode===mode){a.elapsed=t*a.duration;blend=1;a.update(0);}};
  /** Hold still for a moment. Whoever was struck shakes; nobody else moves. */
  a.stop=seconds=>{a.hold=seconds;};
  /** Where the tag hangs: over the feet, or over the head of someone down. */
  a.crown=()=>{const p=bones.get('Head').getWorldPosition(V()),y=p.y+height-at('Head').y;return a.down?p.setY(Math.max(.3,y-.1)):group.position.clone().setY(group.position.y+Math.max(y,.9));};
  /** Between the two hands: where something held in both is. */
  a.grasp=out=>out.copy(bones.get('LeftHand').getWorldPosition(V())).add(bones.get('RightHand').getWorldPosition(V())).multiplyScalar(.5);
  a.tip=out=>loose?out.copy(loose[LINKS-1]):out.set(0,TIP[unit.equipment]??TIP[kind],0).applyMatrix4(prop.matrixWorld);
  a.update=dt=>{
    if(a.hold>0){a.hold-=dt;body.position.x=a.hold>0&&['hit','down','brace'].includes(a.mode)?Math.sin(a.hold*150)*.018:0;return;}
    body.position.x=0;a.elapsed+=dt;a.time+=dt;a.coverBlend=T.MathUtils.damp(a.coverBlend,a.covered&&a.mode!=='walk'&&!a.down?1:0,14,dt);
    const next=recorded(a)??sample(a);
    if(blend<1){blend=Math.min(1,blend+dt/.11);current=from?mix(from,next,blend*blend*(3-2*blend)):next;}else current=next;
    a.duck=.26*a.coverBlend*(1-a.peek);apply(current);if(dropped)fallAway(dt);hang(dt);hidden.visible=dim.value<.5&&!a.down&&!a.staged;
    shadow.position.set(current.h[0]*.6,.013,current.h[2]*.6);
    const flatOut=a.down&&a.elapsed>a.duration*.6;touch.rotation.x=flatOut?-Math.PI/2:0;touch.position.set(0,flatOut?.3:height/2,flatOut?-height*.45:0);
  };
  // A chain hangs from the hand and lags behind it, and runs out straight in the
  // middle of a swing. Every link is a point that falls, then is pulled back to
  // the one above it.
  function hang(dt){
    const links=prop.userData.links;if(!links||!prop.visible||group.scale.x<.5)return;prop.updateWorldMatrix(true,false);
    const hand=prop.getWorldPosition(V()),way=V(0,1,0).applyQuaternion(prop.getWorldQuaternion(Q())),t=a.elapsed/a.duration,at_=a.mode==='strike'?T.MathUtils.smoothstep(t,.33,.43)*(1-T.MathUtils.smoothstep(t,.52,.62)):0,k=a.mode==='strike'?T.MathUtils.smoothstep(t,.36,.43)*(1-T.MathUtils.smoothstep(t,.50,.62)):0;
    if(!loose||loose[0].distanceTo(hand)>.8){loose=Array.from({length:LINKS},(_,i)=>hand.clone().add(V(0,-i*LINK,0)));before=loose.map(p=>p.clone());}
    const n=Math.min(6,Math.ceil(dt*90)),h=n?dt/n:0;
    for(let s=0;s<n;s++){for(let i=1;i<LINKS;i++){const p=loose[i],q=before[i],v=p.clone().sub(q).multiplyScalar(.965);q.copy(p);p.add(v);p.y-=9.8*h*h;}loose[0].copy(hand);
      for(let i=1;i<LINKS;i++){const p=loose[i];p.sub(loose[i-1]).setLength(LINK).add(loose[i-1]);if(p.y<.02)p.y=.02;}}
    loose[0].copy(hand);if(at_>0)way.lerp(V(0,-.06,1).transformDirection(group.matrixWorld),at_).normalize();if(k>0)for(let i=1;i<LINKS;i++)loose[i].lerp(hand.clone().addScaledVector(way,i*LINK),k);
    const inside=prop.matrixWorld.clone().invert(),m=new T.Matrix4(),up=V(0,1,0),local=loose.map(p=>p.clone().applyMatrix4(inside));
    for(let i=0;i<LINKS;i++){const a_=local[Math.max(0,i-1)],b_=local[Math.min(LINKS-1,i+1)],d=b_.clone().sub(a_);if(d.lengthSq()<1e-8)d.copy(up);links.setMatrixAt(i,m.compose(local[i],Q().setFromUnitVectors(up,d.normalize()).multiply(Q().setFromAxisAngle(up,i%2?Math.PI/2:0)),V(1,1,1)));}
    links.instanceMatrix.needsUpdate=true;
  }
  // It drops, bounces once and lies beside them.
  function fallAway(dt){
    const d=dropped;d.t+=dt;const t=d.t,floor=kind==='bat'?.034:.02,ground=Math.sqrt(Math.max(.01,(d.at.y-floor)/4.9)),after=t-ground,y=after<0?d.at.y-4.9*t*t:floor+Math.max(0,after*(1.1-4.9*after)),k=Math.min(1,t/ground);
    prop.position.set(d.at.x+d.side*.42*k,Math.max(floor,y),d.at.z+.18*k);
    prop.quaternion.copy(d.turn).slerp(Q().setFromEuler(new T.Euler(Math.PI/2,0,d.side*.9)),k*k);
  }
  a.dispose=()=>{for(const o of [mesh,ink,hidden])o.material.dispose();skeleton.dispose();for(const o of [ring,shadow,touch,plate,rim]){o.geometry.dispose();o.material.dispose();}prop.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group.removeFromParent();};
  /** Exactly this pose, for a test or a sheet. */
  a.show=p=>{apply(p);group.updateMatrixWorld(true);};
  a.update(0);return a;
}
