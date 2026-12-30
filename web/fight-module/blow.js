import * as T from 'three';
import {personLight} from './person-look.js?v=7';
import {createPlaceActs} from './place-acts.js?v=1';
import {wayOf,takeOf,nextTake,HEIGHT} from './ways.js?v=1';

// How one swing or one shot is SHOWN with real bodies: turn to face, a close
// view, a step in, contact, a held beat, the fall, and back to the board.
// Nothing here decides anything. The rules have already said who was hit; this
// file is told and acts it out.
//
// `at` is what main.js lends it: {world, actor, units, tween, focus:{open, to,
// close}, stance, tracer, callout, calm, air, hear, later}. What a blow did is said over the head
// of whoever took it, never in the panel: a new line there would resize the
// picture on the very frame it lands.
// What is different from one weapon to the next is in ways.js.
const LANDS=.44,SHOT=.75,FIRES=.39;
// How long a knockdown takes, and how far into it the paving is.
const FALLS=1.05,GROUND=.62,SHOVE=.82;
// Seconds both bodies are held still when it lands, and how far a body is
// shoved. A knockdown gets half as much again.
const HELD={body:.13,guard:.07},SHOVED={body:.20,guard:.08},JOLT={body:.65,guard:.4},SOFTER={held:.55,shoved:.45,jolt:.6};

const THROW=1.35,TAKES=.20,LETS=.60;

export function createStaging(at){
  let jolt=null,sweeping=null,fighting=null,bursts=[];const trail=[];let ribbon=null;
  const flat=v=>v.setY(0),facing=d=>Math.atan2(d.x,d.z),near=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const swing=t=>t*t*(3-2*t),acts=createPlaceActs(at);

  // ── What is drawn besides the people ──
  function star(points,inner,outer){const s=new T.Shape();for(let i=0;i<points*2;i++){const a=i/points*Math.PI,r=i%2?inner:outer*(.72+.28*Math.abs(Math.sin(i*2.3)));i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}return new T.ShapeGeometry(s);}
  // Where it lands: a flat inked burst, on screen for a quarter of a second.
  // A bat makes a big one, a fist a round one, a knife a line, a chain three in a row.
  const slit=(long,wide)=>{const s=new T.Shape();s.moveTo(-long,0);s.quadraticCurveTo(0,wide,long,0);s.quadraticCurveTo(0,-wide,-long,0);return new T.ShapeGeometry(s);};
  const MARK={star:k=>star(9,.46*k,k),big:k=>star(11,.52*k,k),thump:k=>star(14,.74*k,.92*k),cut:k=>slit(1.5*k,.34*k),lash:k=>star(8,.46*k,k)};
  function burst(where,kind,size,quaternion,mark='star'){
    if(kind==='body'&&mark==='lash'){const across=new T.Vector3(.55,.8,0).normalize().applyQuaternion(quaternion);for(const [i,k] of [[-1,.5],[0,.8],[1,.6]])burst(where.clone().addScaledVector(across,i*size*.72),kind,size*k,quaternion);return;}
    const shape=MARK[kind==='body'?mark:'star'];
    const g=new T.Group(),colours=[[1.16,0x0a0705],[1,kind==='body'?0xd9482f:kind==='cover'?0xb7aa92:0x86b9bd],[.58,0xf7e8c6]];
    colours.forEach(([k,color],i)=>{const o=new T.Mesh(shape(size*(mark==='cut'&&kind==='body'?.4+.6*k:k)),new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));o.position.z=i*.004;o.renderOrder=20+i;o.raycast=()=>{};g.add(o);});
    g.position.copy(where);g.quaternion.copy(quaternion);g.rotateZ(mark==='cut'?-.62:.3);at.world().add(g);bursts.push({g,t:0});
  }
  const clear=o=>{o.traverse(n=>{n.geometry?.dispose();n.material?.dispose();});o.removeFromParent();};
  // What the weapon leaves in the air: a pale ribbon that dies almost at once.
  function sweep(dt){
    const a=sweeping;for(const p of trail)p.life-=dt*(a?.hold>0?.15:1);while(trail.length&&trail[0].life<=0)trail.shift();
    if(a&&a.mode==='strike'&&!(a.hold>0)){const t=a.elapsed/a.duration;if(t>.385&&t<.60){a.group.updateMatrixWorld(true);const tip=a.tip(new T.Vector3());const root=a.prop.getWorldPosition(new T.Vector3()).lerp(tip,.45),last=trail[trail.length-1],pivot=a.group.position.clone().setY(1.25);
      // A swing goes round, however few pictures of it there are: fill in the
      // arc between two of them instead of ruling a straight line across it.
      const round=(from,to,k)=>{const u=from.clone().sub(pivot),v=to.clone().sub(pivot),l=T.MathUtils.lerp(u.length(),v.length(),k);u.normalize();return pivot.clone().addScaledVector(u.applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(u,v.normalize()),k)),l);};
      if(last&&last.tip.distanceTo(tip)>.12)for(let i=1;i<7;i++)trail.push({tip:round(last.tip,tip,i/7),root:round(last.root,root,i/7),life:.13-dt*(1-i/7)});
      trail.push({tip,root,life:.13});}}
    if(ribbon)ribbon.visible=trail.length>1;if(trail.length<2)return;
    if(!ribbon){ribbon=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xf4dfb8,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}));ribbon.frustumCulled=false;ribbon.raycast=()=>{};}
    if(ribbon.parent!==at.world())at.world().add(ribbon);
    const points=[],index=[],n=trail.length;trail.forEach((p,i)=>{const r=p.tip.clone().lerp(p.root,i/(n-1));points.push(...p.tip.toArray(),...r.toArray());if(i)index.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);});
    ribbon.geometry.dispose();ribbon.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)).setIndex(index);
  }

  // Where somebody goes down: away from the blow, unless there is a crate there,
  // and then to whichever side is clear. Nobody's head ends up inside a wall.
  function fallWay(b,d){
    const from=b.group.position,others=at.units().map(u=>at.actor(u.id)).filter(a=>a&&a!==b&&a.group.visible).map(a=>a.group.position);
    let best=d,least=Infinity;for(const turn of [0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1]){const way=d.clone().applyAxisAngle(new T.Vector3(0,1,0),turn);let cost=Math.abs(turn)*.25;
      for(const r of [.55,1.1,1.65]){const p=from.clone().addScaledVector(way,r);if(at.open&&!at.open(p))cost+=3;if(others.some(o=>o.distanceTo(p)<.45))cost+=1;}
      if(cost<least){least=cost;best=way;}}
    return best;
  }
  function goesDown(b,way){const from=b.group.rotation.y,by=near(from,facing(way.clone().negate()));at.tween(.42,t=>{b.group.rotation.y=from+by*swing(t);}).catch(()=>{});}

  // ── The two actions ──
  // Contact: the exact frame it lands on, held, with everything at once.
  async function land(a,b,e,kind,where,d,quaternion,way=d){
    // How hard: the weapon's own numbers on a body, and about half of them on a guard.
    const w=a.kind==='gun'?null:wayOf(a),hard=(name,plain)=>!w?plain[kind]||0:kind==='body'?w[name]:kind==='guard'?w[name]*SOFTER[name]:0;
    const calm=at.calm(),there=b.group.position.clone(),big=e.down?1.35:1,held=calm?0:hard('held',HELD)*big,push=hard('shoved',SHOVED)*big,jar=hard('jolt',JOLT);
    if(kind==='body')b.hurt=w?takeOf(a).where:'gut';
    if(kind==='body')b.play(e.down?'down':'hit',e.down?FALLS:.62);
    if(e.down)goesDown(b,way);
    if(kind!=='miss')burst(where.clone().addScaledVector(d,-.12),kind,(kind!=='body'||!w?.20:w.size)*big,quaternion,w?.mark);
    a.stop(held);b.stop(held);if(!calm&&jar)jolt={power:e.down?Math.max(.7,Math.min(1.15,jar*1.5)):jar,t:0};
    if(e.down)at.later(held+FALLS*GROUND,()=>at.hear('fall',there));
    // (Waited for below; if the graphics go before that, nobody is left asking.)
    const words=Promise.resolve(at.callout(where,kind,b,e));words.catch(()=>{});await at.tween(held+.01,()=>{});
    const shoved=there.clone().addScaledVector(d,push);
    await Promise.all([words,at.tween(.42,t=>b.group.position.lerpVectors(there,shoved,1-(1-t)**3))]);
    if(e.down)await at.tween(.45,()=>{});
    return {there,shoved};
  }
  function settle(a,b,e){a.play('idle');at.stance(a,e.forecast.from);if(!e.down){b.play('idle');at.stance(b,e.forecast.to);}}
  function faceOff(a,b,d,seconds=.34){
    const turn=(x,way)=>{const from=x.group.rotation.y,by=near(from,facing(way));return k=>{x.group.rotation.y=from+by*k;};},turns=[turn(a,d)];if(!b.down)turns.push(turn(b,d.clone().negate()));
    return at.tween(seconds,t=>{for(const f of turns)f(swing(t));});
  }

  async function blow(e){
    const a=at.actor(e.id),b=at.actor(e.target),home=a.group.position.clone(),there=b.group.position.clone(),d=flat(there.clone().sub(home)),gap=d.length(),kind=e.impact;d.normalize();
    fighting=[a.id,b.id];a.covered=b.covered=false;a.play('idle');const step=home.clone().addScaledVector(d,Math.max(0,gap-nextTake(a).reach)),SWING=wayOf(a).swing;
    const token=at.focus.open({kind:'blow',id:e.id,target:e.target,from:step.clone(),to:there.clone(),fall:e.down?fallWay(b,d):null}),way=e.down?fallWay(b,d):d;
    try{
      await Promise.all([at.focus.to(1,token,.34),faceOff(a,b,d)]);
      a.play('strike',SWING);sweeping=a;trail.length=0;if(kind==='guard')b.play('brace',.8);
      let gone=false,stepped=false;const air=at.air(a,SWING*LANDS);await at.tween(SWING*LANDS,t=>{air(t);if(t>.5&&!stepped){stepped=true;at.hear('step',a.group.position);}a.group.position.lerpVectors(home,step,swing(Math.max(0,(t-.35)/.65)));if(kind==='miss'&&t>.78&&!gone){gone=true;b.play('dodge',.7);}});
      a.at('strike',LANDS);
      const where=there.clone().addScaledVector(d,kind==='miss'?-.04:-.14).setY(b.height*(kind==='body'?HEIGHT[takeOf(a).where]:kind==='miss'?.94:.79));
      const after=await land(a,b,e,kind,where,d,at.focus.quaternion(),way);
      at.hear('step',a.group.position,.8);
      await Promise.all([at.focus.to(0,token,.34),at.tween(.34,t=>{const k=swing(t);a.group.position.lerpVectors(step,home,k);if(!e.down)b.group.position.lerpVectors(after.shoved,there,k);})]);
    }finally{sweeping=fighting=null;a.group.position.copy(home);if(!e.down)b.group.position.copy(there);at.focus.close(token);}
    settle(a,b,e);
  }

  // A shove: both hands, and he goes back a step, or as far as whatever is
  // behind him lets him.
  async function shove(e){
    const v=e.view,a=at.actor(e.id),b=at.actor(e.target),o=v.other?at.actor(v.other):null,home=a.group.position.clone(),there=b.group.position.clone(),d=flat(there.clone().sub(home)),gap=d.length(),calm=at.calm();d.normalize();
    const far=v.into?at.place(v.into):v.hits?there.clone().addScaledVector(d,v.hits==='wall'?.24:.46):at.place(v.to),step=home.clone().addScaledVector(d,Math.max(0,gap-.70)),took={hpDamage:v.hpDamage,guardDamage:0};
    fighting=[a.id,b.id,...(o?[o.id]:[])];a.covered=b.covered=false;a.play('idle');
    const token=at.focus.open({kind:'blow',id:e.id,target:e.target,other:v.other,from:step.clone(),to:there.clone().lerp(far,v.into?1.25:.6),fall:e.down?d:null});
    try{
      await Promise.all([at.focus.to(1,token,.34),faceOff(a,b,d)]);
      a.play('shove',SHOVE);let stepped=false;await at.tween(SHOVE*LANDS,t=>{if(t>.5&&!stepped){stepped=true;at.hear('step',a.group.position);}a.group.position.lerpVectors(home,step,swing(Math.max(0,(t-.3)/.7)));});
      a.at('shove',LANDS);b.play('stagger',.80);at.hear('shove',there);const held=calm?0:.05;a.stop(held);b.stop(held);await at.tween(held+.01,()=>{});
      const steps=[.30,.72];const back=(seconds,ease)=>at.tween(seconds,t=>{if(!v.hits&&steps.length&&t>=steps[0]){steps.shift();at.hear('step',b.group.position);}b.group.position.lerpVectors(there,far,ease(t));});
      if(v.into)await acts.into(e,b,there,d,took);
      else if(!v.hits){const words=Promise.resolve(at.callout(there.clone().lerp(far,.5).setY(b.height*.8),v.hpDamage?'body':'shove',b,{...e,down:e.down&&!!v.hpDamage,quiet:true,forecast:took}));words.catch(()=>{});
        // A shoulder can finish it (v4.152): he goes back, and does not get up.
        if(v.hpDamage)at.hear('hit-fists',there,.8);if(e.down)at.later(.18,()=>{b.hurt='gut';b.play('down',FALLS);goesDown(b,d);at.later(FALLS*GROUND,()=>at.hear('fall',far));});
        await Promise.all([words,back(.50,t=>1-(1-t)**2)]);if(e.down)await at.tween(.45,()=>{});}
      else{
        await back(.15,t=>t);const where=far.clone().addScaledVector(d,.16).setY(b.height*.62);
        burst(where,'body',.24,at.focus.quaternion());at.hear(v.hits==='wall'?'fall':'hit-fists',where,.9);if(!calm)jolt={power:e.down||e.otherDown?1:.7,t:0};
        b.hurt='side';b.play(e.down?'down':'hit',e.down?FALLS:.62);if(e.down)goesDown(b,d);
        if(o){o.covered=false;o.hurt='gut';o.play(e.otherDown?'down':'hit',e.otherDown?FALLS:.62);}
        if(e.down||e.otherDown)at.later(FALLS*GROUND,()=>at.hear('fall',far));
        await Promise.all([at.callout(where,'body',b,{...e,quiet:true,forecast:took}),...(o?[at.callout(where,'body',o,{...e,quiet:true,target:o.id,down:e.otherDown,forecast:{...took,hpDamage:1}})]:[])]);
        if(e.down||e.otherDown)await at.tween(.45,()=>{});
      }
      await Promise.all([at.focus.to(0,token,.34),at.tween(.34,t=>{const k=swing(t);a.group.position.lerpVectors(step,home,k);if(v.hits&&!v.into&&!e.down)b.group.position.lerpVectors(far,there,k);})]);
    }finally{fighting=null;a.group.position.copy(home);if(!e.down)b.group.position.copy(v.hits?there:far);at.focus.close(token);}
    a.play('idle');at.stance(a,v.from);if(!e.down){b.play('idle');at.stance(b,v.to);}if(o&&!e.otherDown){o.play('idle');at.stance(o,o.unit.cell);}
  }

  // Who has hold of whom, as long as it lasts (v4.151). The one holding stands
  // an arm's length off instead of a square away; both keep the pose the taking
  // hold ended in. `hold` is told by the rules and only draws the difference.
  const ARM=.90,grips=new Map();
  const spotBy=(a,b)=>{const there=at.place(b.unit.cell),d=flat(at.place(a.unit.cell).sub(there)).normalize();return there.addScaledVector(d,ARM);};
  function gripping(a,b){const d=flat(b.group.position.clone().sub(a.group.position)).normalize();a.covered=b.covered=false;a.group.rotation.y=facing(d);b.group.rotation.y=facing(d.negate());
    for(const [x,mode] of [[a,'grab'],[b,'held']])if(x.mode!==mode){x.play(mode,.7);x.elapsed=.7;}}
  function holds(pairs){
    grips.clear();for(const [id,by] of pairs){const a=at.actor(by),b=at.actor(id);if(!a?.real||!b?.real)continue;grips.set(id,by);b.group.position.copy(at.place(b.unit.cell));a.group.position.copy(spotBy(a,b));gripping(a,b);}
  }
  const standing=(id,by)=>{const a=at.actor(by),b=at.actor(id);return a?.real&&b?.real&&!a.down&&!b.down?[a,b]:null;};
  /** Somebody has just swung out of a hold: it is still a hold. */
  function regrip(){for(const [id,by] of grips){const two=standing(id,by);if(two)gripping(...two);}}
  /** Let go, and a step back to where each of them belongs. */
  async function release(pairs){
    const back=[];for(const [id,by] of [...grips])if(pairs.get(id)!==by){grips.delete(id);for(const x of [at.actor(id),at.actor(by)])if(x&&!x.down&&x.group.visible){x.play('idle');back.push([x,x.group.position.clone(),at.place(x.unit.cell)]);}}
    if(back.length)await at.tween(.26,t=>{for(const [x,from,to] of back)x.group.position.lerpVectors(from,to,swing(t));});
  }
  async function grab(e){
    const a=at.actor(e.id),b=at.actor(e.target),home=a.group.position.clone(),there=b.group.position.clone(),d=flat(there.clone().sub(home)).normalize(),to=spotBy(a,b),calm=at.calm(),HOLD=.95;
    fighting=[a.id,b.id];a.covered=b.covered=false;a.play('idle');
    const token=at.focus.open({kind:'blow',id:e.id,target:e.target,from:to.clone(),to:there.clone(),fall:null});
    try{
      await Promise.all([at.focus.to(1,token,.34),faceOff(a,b,d)]);
      a.play('grab',HOLD);b.play('held',HOLD);let stepped=false;
      await at.tween(HOLD*.52,t=>{if(t>.6&&!stepped){stepped=true;at.hear('step',a.group.position);}a.group.position.lerpVectors(home,to,swing(Math.min(1,t/.92)));});
      a.at('grab',.52);b.at('held',.52);at.hear('grab',there);if(!calm){a.stop(.06);b.stop(.06);}
      // Pulled up on his toes, half a hand's width, and set down again.
      const words=Promise.resolve(at.callout(there.clone().setY(b.height*.8),'shove',b,{...e,down:false,soft:true,says:'HELD',forecast:{hpDamage:0,guardDamage:0}}));words.catch(()=>{});
      await Promise.all([words,at.tween(HOLD*.48,t=>b.group.position.copy(there).addScaledVector(d,-.07*Math.sin(Math.PI*Math.min(1,t*1.3))))]);
      await at.focus.to(0,token,.34);
    }finally{fighting=null;a.group.position.copy(to);b.group.position.copy(there);grips.set(b.id,a.id);at.focus.close(token);}
  }
  // Two words and an arm toward the street. Leaving is scenes.js's.
  async function tell(e){
    const a=at.actor(e.id),b=at.actor(e.target),home=a.group.position.clone(),there=b.group.position.clone(),d=flat(there.clone().sub(home)).normalize();
    fighting=[a.id,b.id];a.covered=b.covered=false;a.play('idle');const token=at.focus.open({kind:'blow',id:e.id,target:e.target,from:home.clone(),to:there.clone(),fall:null});
    try{
      await Promise.all([at.focus.to(1,token,.34),faceOff(a,b,d)]);
      a.play('tell',1.5);await at.tween(1.5*.50,()=>{});
      const words=Promise.resolve(at.callout(there.clone().setY(b.height*.8),'shove',b,{...e,down:false,soft:true,says:'HE GOES',forecast:{hpDamage:0,guardDamage:0}}));words.catch(()=>{});
      b.play('yield',1.5);at.later(.30,()=>at.hear('step',there));await Promise.all([words,at.tween(.95,t=>b.group.position.copy(there).addScaledVector(d,.30*swing(Math.min(1,t*1.8))))]);
      await at.focus.to(0,token,.30);
    }finally{fighting=null;at.focus.close(token);}
    a.play('idle');at.stance(a,a.unit.cell);
  }

  // Something thrown: off whatever it stood on, up over the head, across, and to bits.
  async function toss(e){
    const v=e.view,a=at.actor(e.id),b=at.actor(e.target),home=a.group.position.clone(),there=b.group.position.clone(),d=flat(there.clone().sub(home)),calm=at.calm(),kind=v.hpDamage?'body':'guard',down=e.down?fallWay(b,d.clone().normalize()):null;d.normalize();
    const held=at.loose.at(v.thing),stood=held?.position.clone()??home.clone().setY(1.2),reach=flat(stood.clone().sub(home)).normalize(),c=held?.userData.centre??new T.Vector3(),spot=new T.Vector3();
    fighting=[a.id,b.id];a.covered=b.covered=false;a.play('idle');at.stance(b,v.to);b.covered=false;
    const token=at.focus.open({kind:'blow',id:e.id,target:e.target,from:home.clone(),to:there.clone(),fall:down});
    try{
      const turn=way=>{const from=a.group.rotation.y,by=near(from,facing(way));return k=>{a.group.rotation.y=from+by*k;};};
      const to=turn(reach);await Promise.all([at.focus.to(1,token,.34),at.tween(.30,t=>{to(swing(t));a.group.position.copy(home).addScaledVector(reach,.17*swing(t));})]);
      a.play('throw',THROW);const thing=at.loose.take(v.thing)??held;await at.tween(THROW*TAKES,()=>{});a.at('throw',TAKES);at.hear('cloth',home);
      // It goes with the hands, and the body comes round under it.
      const grab=a.grasp(new T.Vector3()),off=stood.clone().add(c).sub(grab),round=turn(d);
      const carry=k=>{if(!thing)return;a.group.updateMatrixWorld(true);a.grasp(spot).addScaledVector(off,1-k);thing.position.copy(spot).sub(c);thing.position.y+=k*.06;};
      await at.tween(THROW*(LETS-TAKES),t=>{round(swing(Math.min(1,t/.62)));a.group.position.copy(home).addScaledVector(reach,.17*(1-swing(Math.min(1,t/.62))));carry(swing(Math.min(1,t*3)));});a.at('throw',LETS);carry(1);
      at.hear('swing-stick',home);
      const from=thing?.position.clone()??home.clone().setY(1.7),where=there.clone().addScaledVector(d,-.16).setY(b.height*(kind==='body'?.72:.79)),flight=Math.max(.20,from.distanceTo(where)/9.5),spin=thing?.rotation.x??0;
      if(kind==='guard')at.later(Math.max(0,flight-.16),()=>{});b.group.rotation.y=facing(d.clone().negate());b.play('brace',.8);
      await at.tween(flight,t=>{if(!thing)return;thing.position.lerpVectors(from,where.clone().sub(c),t);thing.position.y+=.34*Math.sin(Math.PI*t)*Math.min(1,flight/.3);thing.rotation.x=spin+t*3.4;});
      at.hear('smash',where);if(thing)at.loose.smash(thing,where,d);
      const after=await land({kind:'gun',stop:s=>a.stop(s)},b,{...e,quiet:true,forecast:{hpDamage:v.hpDamage,guardDamage:v.guardDamage}},kind,where,d,at.focus.quaternion(),down??d);
      b.group.position.copy(after.shoved);await Promise.all([at.focus.to(0,token,.34),at.tween(.34,t=>{if(!e.down)b.group.position.lerpVectors(after.shoved,there,swing(t));})]);
    }finally{fighting=null;a.group.position.copy(home);if(!e.down)b.group.position.copy(there);at.focus.close(token);}
    a.play('idle');at.stance(a,v.from);if(!e.down){b.play('idle');at.stance(b,v.to);}
  }

  // A shot is two pictures: who fires, then who it was fired at. The street
  // between them can be the length of the board, and on a phone one picture of
  // both would make two dots of them.
  async function shot(e){
    const a=at.actor(e.id),b=at.actor(e.target),there=b.group.position.clone(),d=flat(there.clone().sub(a.group.position)).normalize(),kind=e.impact,down=e.down?fallWay(b,d):null;
    fighting=[a.id,b.id];at.stance(a,e.forecast.from);at.stance(b,e.forecast.to);const hidden=a.covered;
    const view=(on,way,fall=null)=>({kind:'solo',id:e.id,target:e.target,subject:on.id,from:on.group.position.clone(),way,line:d,fall,strength:1});
    let token=at.focus.open(view(a,d));
    try{
      a.play('grip',.3);a.group.rotation.y=facing(d);if(!b.covered)faceOff(a,b,d,.3).catch(()=>{});
      await at.tween(.42,t=>{if(hidden)a.peek=Math.max(a.peek,Math.min(1,t*2.2));});
      a.play('shoot',SHOT);await at.tween(SHOT*(FIRES-.12),()=>{});a.at('shoot',FIRES);
      const where=there.clone().addScaledVector(d,-.14).setY((kind==='miss'?.98:.72)*b.height-(b.duck||0));
      if(kind==='miss')where.addScaledVector(new T.Vector3(-d.z,0,d.x),.34);else if(kind==='cover')where.copy(at.coverPoint(e.forecast.coverPoint)).setY(.6);
      if(kind==='guard')b.play('brace',.7);else if(kind!=='body'&&!b.covered)b.play('dodge',.7);
      if(!at.calm())jolt={power:.5,t:0};await Promise.all([at.tracer(a,where),at.tween(.2,()=>{})]);
      token=at.focus.open(view(b,d.clone().negate(),down));
      const after=await land(a,b,e,kind,where,d,at.focus.quaternion(),down||d);
      if(!e.down)await at.tween(.2,t=>b.group.position.lerpVectors(after.shoved,there,swing(t)));
    }finally{fighting=null;a.peek=0;if(!e.down)b.group.position.copy(there);at.focus.close(token);}
    settle(a,b,e);
  }

  return {
    /** Somebody who was down before the picture was drawn. */
    lying(a){const way=fallWay(a,new T.Vector3(0,0,a.unit.side==='enemy'?-1:1));a.group.rotation.y=facing(way.negate());},
    attack:e=>at.actor(e.id).kind==='gun'?shot(e):blow(e),
    shove,toss,grab,tell,holds,regrip,release,tram:acts.tram,passing:acts.passing,
    /** Every frame: who looks at whom, who is dimmed, what is still in the air. */
    tick(dt,focus){
      const pair=['gun','blow','solo'].includes(focus?.kind)&&focus.strength>.3?[focus.id,focus.target,...(focus.other?[focus.other]:[])]:null,units=at.units(),seen=units.filter(u=>u.alive&&!u.waiting&&!u.evacuated);
      // Somebody standing right in front of the two steps out of the picture.
      const deep=pair&&at.focus.quaternion?new T.Vector3(0,0,-1).applyQuaternion(at.focus.quaternion()):null,two=deep&&pair.map(id=>at.actor(id)?.group.position).filter(Boolean),front=two?.length?Math.min(...two.map(p=>p.dot(deep))):0;
      for(const u of units){const a=at.actor(u.id);if(!a?.real)continue;
        let away=false;if(two?.length&&!pair.includes(a.id)&&focus.strength>.55){const p=a.group.position;if(p.dot(deep)<front-.25)away=two.some(q=>p.clone().sub(q).addScaledVector(deep,-p.clone().sub(q).dot(deep)).setY(0).length()<1.05);}
        if(a.away!==away){a.away=away;a.group.scale.setScalar(away?.0001:1);}
        a.dim.value=T.MathUtils.damp(a.dim.value,pair&&!pair.includes(a.id)?1:0,16,dt);a.group.userData.marks(!pair&&!a.staged);
        // Nobody stands with their back to a fight: turn to the nearest rival.
        // The two in the blow keep facing each other: the rules have already
        // counted whoever falls as fallen, so "nearest standing" is not them.
        if(a.calm||a.mode!=='idle'||a.covered||a.down||fighting?.includes(a.id))continue;
        let best=null,far=Infinity;for(const v of seen){if(v.side===u.side)continue;const n=at.actor(v.id).group.position.distanceToSquared(a.group.position);if(n<far){far=n;best=at.actor(v.id);}}
        if(best){const now=a.group.rotation.y,to=facing(best.group.position.clone().sub(a.group.position));a.group.rotation.y=now+near(now,to)*(1-Math.exp(-6*dt));}
      }
      sweep(dt);bursts=bursts.filter(b=>{b.t+=dt/.24;const t=b.t;if(t>=.6){clear(b.g);return false;}b.g.scale.setScalar(t<.3?.55+t*1.7:1.06+(t-.3)*.3);return true;});
      if(jolt&&(jolt.t+=dt)>.32)jolt=null;
    },
    /** Draw one frame, with the camera shaken if something has just landed. */
    draw(camera,{width,height,ratio,span},render){
      personLight.view.value.set(width,height);personLight.line.value=Math.max(1,1.25*ratio*Math.min(2.2,Math.max(1,9/(span||11))));
      if(!jolt)return render();
      const eye=camera.position.clone(),left=1-jolt.t/.32,size=(camera.top-camera.bottom)*.012*jolt.power*left*left;
      camera.position.add(new T.Vector3(Math.sin(jolt.t*92)*size,Math.cos(jolt.t*71)*size*.7,0).applyQuaternion(camera.quaternion));
      try{render();}finally{camera.position.copy(eye);}
    },
    /** The fight was replaced or the graphics went: drop whatever is mid-air. */
    clear(){jolt=sweeping=fighting=null;trail.length=0;if(ribbon)ribbon.visible=false;for(const b of bursts)clear(b.g);bursts=[];},
  };
}
