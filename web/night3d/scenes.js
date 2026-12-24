import * as T from 'three';
import {shotFrom} from '../fight-module/blow-camera.js?v=2';
// The moments round a night fight that are not blows: how it opens, how a side
// that has had enough leaves, and what the police look like coming in. Like
// blow.js, nothing here decides anything; the rules are done before it starts.
//
// `at` is what main.js lends it: {actor, units, tween, position, blocked, size,
// view, focus:{open,to,close}, hear, calm, say, outing, arch}.
//
// The way a fight opens is the way its door already says it does (content/
// doors-v1.json): the card players in the courtyard stand up.
const SEATED=new Set(['hit-courtyard-ledger']);
const RUN=2.9,WALK=1.6,swing=t=>t*t*(3-2*t),turnTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

export function createScenes(at){
  const middle=list=>list.reduce((m,a)=>m.add(a.group.position),new T.Vector3()).multiplyScalar(1/list.length);
  const box=(p,r,low,high)=>[-r,r].flatMap(x=>[-r,r].flatMap(z=>[low,high].map(y=>new T.Vector3(p.x+x,y,p.z+z))));
  /** A picture of `people` from the side of `from`, `lift` metres up, `aside`
   *  metres off the line and `tall` of the frame filled. */
  function picture(people,from,{lift,aside,back,tall,wide,low=-.05,high=2.05}){
    const {camera,width,height}=at.view(),centre=middle(people).setY(.9),way=centre.clone().sub(from).setY(0).normalize(),side=new T.Vector3(-way.z,0,way.x);
    const eye=way.multiplyScalar(-back).addScaledVector(side,aside).setY(lift);
    return shotFrom(camera,centre,eye,people.flatMap(a=>box(a.group.position,.55,low,high)),{width,height,tall,wide});
  }
  const between=(a,b,t)=>({position:a.position.clone().lerp(b.position,t),quaternion:a.quaternion.clone().slerp(b.quaternion,t),...Object.fromEntries(['left','right','top','bottom'].map(k=>[k,a[k]+(b[k]-a[k])*t]))});

  // ── They were doing something before you came ──
  const cards=new T.Group();
  function deal(world,where){
    cards.clear();const back=new T.MeshStandardMaterial({color:0xcfc4aa,roughness:.6}),face=new T.MeshStandardMaterial({color:0xb8402f,roughness:.6}),shape=new T.PlaneGeometry(.075,.105);
    for(let i=0;i<14;i++){const c=new T.Mesh(shape,i%3?back:face),a=i*2.4,r=.10+.045*i%.42;c.position.set(where.x+Math.cos(a)*r,.016+i*.0006,where.z+Math.sin(a)*r);c.rotation.set(-Math.PI/2,0,a*1.7);c.raycast=()=>{};cards.add(c);}
    world.add(cards);
  }
  function seat(world,a){const s=new T.Mesh(new T.BoxGeometry(.38,.40,.34),new T.MeshStandardMaterial({color:0x7d2a20,roughness:.55}));s.position.copy(a.group.position).add(new T.Vector3(0,.20,-.06).applyAxisAngle(new T.Vector3(0,1,0),a.group.rotation.y)).setY(.20);s.rotation.y=a.group.rotation.y;s.castShadow=true;s.raycast=()=>{};world.add(s);return s;}

  async function opening(world){
    const rivals=at.units().filter(u=>u.side==='enemy'&&u.alive&&!u.waiting).map(u=>at.actor(u.id)),crew=at.units().filter(u=>u.side==='player'&&u.alive).map(u=>at.actor(u.id));
    if(!rivals.length||!crew.length||at.calm())return;
    const ours=middle(crew),them=middle(rivals),outing=at.outing()||{},seated=SEATED.has(outing.door),homes=rivals.map(a=>a.group.rotation.y),seats=[];
    // Turned in on their own business.
    rivals.forEach((a,i)=>{const in_=them.clone().sub(a.group.position);a.covered=false;a.calm=true;a.play('idle');if(in_.lengthSq()>.05)a.group.rotation.y=Math.atan2(in_.x,in_.z);if(seated){a.play('stand',.9);a.at('stand',0);a.stop(99);seats.push(seat(world,a));}});
    if(seated)deal(world,them);
    const near=picture(rivals,ours,{lift:1.5,aside:3.4,back:7.5,tall:.50,wide:.92,high:seated?1.6:2.0}),far=picture(rivals,ours,{lift:2.5,aside:1.2,back:9.5,tall:.42,wide:.80});
    const token=at.focus.open({kind:'scene',shot:near,strength:1}),hush=at.say(outing.opening);
    try{
      await at.tween(1.25,t=>at.focus.shot(between(near,far,.45*swing(t)),token));
      const up=rivals.map((a,i)=>i*.16);
      if(seated)at.hear('cloth',them);
      let began=new Set(),turned=new Set();
      await at.tween(1.55,t=>{const s=t*1.55;at.focus.shot(between(near,far,.45+.55*swing(t)),token);
        rivals.forEach((a,i)=>{
          if(s>=up[i]&&!began.has(i)){began.add(i);a.stop(0);if(seated){a.play('stand',.9);seats[i].userData.kick=true;}else a.calm=false,a.play('idle');}
          const k=Math.max(0,Math.min(1,(s-up[i]-.35)/.6)),from=a.group.rotation.y;if(k>0){if(!turned.has(i)){turned.add(i);a.turnFrom=from;}a.group.rotation.y=a.turnFrom+turnTo(a.turnFrom,homes[i])*swing(k);}
          if(seated&&s>up[i]+.9&&a.mode==='stand'){a.calm=false;a.play('idle');}
        });
      });
      hush();
      await at.focus.to(0,token,.75);
    }finally{hush();at.focus.close(token);rivals.forEach((a,i)=>{a.stop(0);a.calm=false;a.play('idle');a.group.rotation.y=homes[i];});for(const s of seats){s.geometry.dispose();s.material.dispose();s.removeFromParent();}}
  }

  // ── The ones still standing leave ──
  // Round what is in the way. Theirs go to the far edge and out through the
  // passage; yours go back the way they came.
  function wayOut(cell,goal){
    const [lanes,rows]=at.size(),start=cell,from=new Map([[start,null]]),queue=[start];let end=null;
    while(queue.length){const c=queue.shift(),[x,y]=c.split(',').map(Number);if(y===goal){end=c;break;}
      for(const [dx,dy] of [[0,goal?1:-1],[x<lanes/2?1:-1,0],[x<lanes/2?-1:1,0],[0,goal?-1:1]]){const n=`${x+dx},${y+dy}`;if(x+dx<0||x+dx>=lanes||y+dy<0||y+dy>=rows||from.has(n)||at.blocked(n))continue;from.set(n,c);queue.push(n);}}
    const path=[];for(let c=end;c;c=from.get(c))path.unshift(c);return path;
  }
  async function leave(ids,pace=RUN,before=null){
    const arch=at.arch(),runs=ids.map((id,i)=>{const a=at.actor(id),u=at.units().find(v=>v.id===id),ours=u.side==='player',cells=wayOut(u.cell,ours?0:at.size()[1]-1),points=[a.group.position.clone(),...cells.slice(1).map(at.position)],last=points.at(-1).clone();
      if(ours)points.push(last.clone().add(new T.Vector3(0,0,3.6)));else if(at.out?.())points.push(...at.out().map(([x,z])=>new T.Vector3(x,0,z)));else if(arch)points.push(new T.Vector3(arch[0]+(i%2?.45:-.45),0,arch[2]+3.4),new T.Vector3(arch[0]+(i%2?.3:-.3),0,arch[2]+.6));else points.push(last.clone().add(new T.Vector3(last.x>0?1.4:-1.4,0,-3.2)));
      const lengths=points.slice(1).map((p,k)=>p.distanceTo(points[k]));return {a,ours,points,lengths,total:lengths.reduce((n,v)=>n+v,0),wait:i*.22};});
    // Both sides gone: a breath on what is left behind.
    const seen=runs.filter(r=>r.ours===runs[0].ours),longest=Math.max(...seen.map(r=>r.wait+r.total/pace))+(seen.length<runs.length?1.2:0);for(const r of runs){r.a.covered=false;r.a.play(r.ours||pace===WALK?'idle':'hit',.5);}
    // Seen from behind the ones who stayed, as wide as it takes to see them go.
    // If both sides go, it is the first of them that is watched, and whoever they leave.
    const {camera,width,height}=at.view(),stay=at.units().filter(u=>u.alive&&!u.evacuated&&!ids.includes(u.id)).map(u=>at.actor(u.id)),ends=seen.map(r=>r.points.at(-1)),centre=[...seen.map(r=>r.points[0]),...ends].reduce((m,p)=>m.add(p),new T.Vector3()).multiplyScalar(.5/seen.length),toward=runs[0].ours?1:-1;
    const left=seen.length<runs.length?at.units().filter(u=>!u.evacuated&&!u.waiting&&!ids.includes(u.id)&&(u.side==='player')===seen[0].ours).map(u=>[at.actor(u.id),u.alive]):[];
    const shot=shotFrom(camera,centre.clone().setY(.9),new T.Vector3(1.6,5.2,-toward*9),[...[...seen.map(r=>r.points[0]),...ends].flatMap(p=>box(p,.5,0,2.1)),...stay.slice(0,2).flatMap(a=>box(a.group.position,.4,0,1.9)),...left.flatMap(([a,up])=>box(a.group.position,up?.5:1.2,0,up?2:.5))],{width,height,tall:.60,wide:.94});
    const token=at.focus.open({kind:'scene',shot:before??shot,strength:before?1:0});
    if(before)await at.tween(.7,t=>at.focus.shot(between(before,shot,swing(t)),token));else await at.focus.to(1,token,.45);let foot=0;
    await at.tween(longest,t=>{const s=t*longest;for(const r of runs){let d=Math.max(0,s-r.wait)*pace,i=0;if(d<=0)continue;if(r.a.mode!=='walk'){r.a.play('walk');r.a.setWalkSpeed?.(pace);}if(d>=r.total){r.a.group.visible=false;continue;}while(i<r.lengths.length-1&&d>r.lengths[i])d-=r.lengths[i++];
        const way=r.points[i+1].clone().sub(r.points[i]),turn=Math.atan2(way.x,way.z);r.a.group.position.lerpVectors(r.points[i],r.points[i+1],Math.min(1,d/r.lengths[i]));r.a.group.rotation.y+=turnTo(r.a.group.rotation.y,turn)*.35;}
      if(s>foot){foot=s+(pace===WALK?.5:.27);at.hear('step',runs[0].a.group.position,.7);}});
    for(const r of runs)r.a.group.visible=false;
    await at.focus.to(0,token,.5);at.focus.close(token);
  }

  // ── They are offered the way out, and take it ──
  // One of yours says it. Theirs stand down, whoever is on the ground gets up,
  // and they walk: nobody runs from an offer.
  async function offer(id,ids){
    const speaker=at.actor(id),theirs=ids.map(at.actor),up=theirs.filter(a=>!a.down),fallen=theirs.filter(a=>a.down),them=middle(up.length?up:theirs),home=speaker.group.position.clone();
    const facing=(a,p)=>Math.atan2(p.x-a.group.position.x,p.z-a.group.position.z),behind=home.clone().addScaledVector(home.clone().sub(them).setY(0).normalize(),2);
    const shot=picture([speaker,...theirs],behind,{lift:2.3,aside:2.8,back:8.5,tall:.56,wide:.90}),token=at.focus.open({kind:'scene',shot,strength:0});
    speaker.covered=false;speaker.play('talk',1.5);at.hear('cloth',speaker.group.position);
    const from=speaker.group.rotation.y,to=facing(speaker,them),turns=up.map(a=>[a,a.group.rotation.y,facing(a,home)]);
    await Promise.all([at.focus.to(1,token,.6),at.tween(1.6,t=>{const s=t*1.6;speaker.group.rotation.y=from+turnTo(from,to)*swing(Math.min(1,s/.4));
      // It lands: the hands come down.
      if(s>.8)for(const [a,was,will] of turns){if(!a.stoodDown){a.stoodDown=a.calm=true;a.covered=false;a.play('talk',.01);a.play('idle');}a.group.rotation.y=was+turnTo(was,will)*swing(Math.min(1,(s-.8)/.6));}})]);
    speaker.play('idle');
    if(fallen.length){
      for(const a of fallen){a.play('rise',1.5);at.hear('cloth',a.group.position);}
      const by=up.map(a=>[a,fallen.reduce((m,f)=>f.group.position.distanceToSquared(a.group.position)<m.group.position.distanceToSquared(a.group.position)?f:m)]);
      await at.tween(1.6,()=>{for(const [a,near] of by)a.group.rotation.y+=turnTo(a.group.rotation.y,facing(a,near.group.position))*.08;});
      for(const a of fallen){a.fallen=false;a.calm=true;a.play('idle');}
    }else await at.tween(.4,()=>{});
    await leave(ids,WALK,shot);
  }
  return {opening,leave,offer,clear(){cards.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.();});cards.removeFromParent();cards.clear();}};
}
