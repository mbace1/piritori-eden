import * as T from 'three';
import {shotFrom} from '../fight-module/blow-camera.js?v=5';
import {round} from './round.js?v=1';
import {endingOf,standsHow} from './endings.js?v=2';
import {skin,tube,curve,ring,soft} from '../crew-run/shapes.js?v=1';
// The moments round a night fight that are not blows: how it opens, how a side
// that has had enough leaves, and what the police look like coming in. Like
// blow.js, nothing here decides anything; the rules are done before it starts.
//
// `at` is what main.js lends it: {actor, units, tween, position, blocked, size,
// view, focus:{open,to,close}, hear, calm, say, outing, arch}.
//
// The way a fight opens is the way its door already says it does (content/
// doors-v1.json): a deal that goes bad starts as the deal. Owner, 2026-12-25:
// "More like drug deal gone wrong. Card table is fun but not usual in the rain".
const RUN=2.9,WALK=1.6,swing=t=>t*t*(3-2*t),turnTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

/** Part of the way from one shot to another. */
export const blendShots=(a,b,t)=>({position:a.position.clone().lerp(b.position,t),quaternion:a.quaternion.clone().slerp(b.quaternion,t),...Object.fromEntries(['left','right','top','bottom',...(a.depth&&b.depth?['depth']:[])].map(k=>[k,a[k]+(b[k]-a[k])*t]))});
export function createScenes(at){
  let part=null;const window_=()=>{const v=at.view();return part?{...v,width:v.width*(1-part.right),height:v.height*(1-part.bottom)}:v;};
  const middle=list=>list.reduce((m,a)=>m.add(a.group.position),new T.Vector3()).multiplyScalar(1/list.length);
  const box=(p,r,low,high)=>[-r,r].flatMap(x=>[-r,r].flatMap(z=>[low,high].map(y=>new T.Vector3(p.x+x,y,p.z+z))));
  /** A picture of `people` from the side of `from`, `lift` metres up, `aside`
   *  metres off the line and `tall` of the frame filled. */
  function picture(people,from,{lift,aside,back,tall,wide,low=-.05,high=2.05}){
    const {camera,width,height}=window_(),centre=middle(people).setY(.9),way=centre.clone().sub(from).setY(0).normalize(),side=new T.Vector3(-way.z,0,way.x);
    const eye=way.multiplyScalar(-back).addScaledVector(side,aside).setY(lift);
    return shotFrom(camera,centre,eye,people.flatMap(a=>box(a.group.position,.55,low,high)),{width,height,tall,wide});
  }
  const between=blendShots;
  /** How far off the line to stand so that nobody in the picture is behind somebody else. */
  function apart(people,from){
    const centre=middle(people),way=centre.clone().sub(from).setY(0).normalize(),side=new T.Vector3(-way.z,0,way.x);let best=3.4,most=-1;
    for(const aside of [3.4,1.6,-1.6,-3.4,5,-5]){const look=way.clone().multiplyScalar(7.5).addScaledVector(side,-aside).normalize(),across=new T.Vector3(-look.z,0,look.x),xs=people.map(a=>a.group.position.dot(across)).sort((a,b)=>a-b);
      const gap=Math.min(1.1,...xs.slice(1).map((x,i)=>x-xs[i]));if(gap>most+.08){most=gap;best=aside;}}
    return best;
  }

  /** A picture made for what the card leaves free, and then the rest of the window round it. It is measured for
   *  the free part, not squeezed into it, so nobody comes out thin or stout. */
  const freed=make=>{const {bottom=0,right=0}=at.free?.()??{};part={right,bottom};let shot;try{shot=make();}finally{part=null;}return {...shot,right:shot.left+(shot.right-shot.left)/(1-right),bottom:shot.top-(shot.top-shot.bottom)/(1-bottom)};};

  // ── Before it starts ──
  // The page opens on the people the talk was with, at their height, and the card with the job lies under them
  // (v4.132). Nothing has been decided yet: nobody has turned round, and a deal is still a deal. `free` is how much
  // of the picture the card leaves. Pressing Fight builds everybody again where the fight begins, and `opening`
  // goes on from this picture.
  function prelude(world){
    const side=v=>at.units().filter(u=>u.side===v&&u.alive&&!u.waiting).map(u=>at.actor(u.id)),rivals=side('enemy'),crew=side('player'),outing=at.outing();if(!rivals.length||!crew.length||!outing)return null;
    bare();unseen.clear();const free=freed;
    if(outing.turned){const m=gather(world,outing.turned,rivals,crew);for(const a of m.others)hide(a);if(m.bag){m.lead.play('item',2);m.lead.at('item',.35);m.lead.stop(1e6);}
      return at.focus.open({kind:'scene',strength:1,make:()=>free(()=>twoShot(m.spot,m.view,m.side,m.pair,{back:Math.min(4.6,m.back),aside:m.back*.2,lift:.6,tall:.72,wide:.84,low:.1,high:m.bag?1.4:1.95}))});}
    const them=middle(rivals);let ours=middle(crew);if(ours.z<them.z)ours=them.clone().add(new T.Vector3(1.2,0,4));
    // They were talking to him a moment ago: they stand as they stood, looking at him.
    const spoke=outing.kind==='mission';rivals.forEach(a=>{a.covered=false;a.staged=a.calm=true;a.play('idle');const to=(spoke?ours:them).clone().sub(a.group.position);if(to.lengthSq()>.05)a.group.rotation.y=Math.atan2(to.x,to.z);});const aside=apart(rivals,ours)*.6;
    // Seen from where his own stand, so they are not in it.
    crew.forEach(hide);
    return at.focus.open({kind:'scene',strength:1,make:()=>free(()=>picture(rivals,ours,{lift:1.5,aside,back:5,tall:.62,wide:.86,high:2.0}))});
  }

  // ── A deal that goes wrong ──
  // It opens on what was going on, which is the door's own kind: a sale is a
  // handover, a pickup is somebody bent over a bag, anything else is talk. Then
  // the others step out, and everybody ends up where the fight starts.
  const REACHES=6,things=new T.Group();
  function thing(size,color,at_){const o=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color,roughness:.7}));o.castShadow=true;o.raycast=()=>{};if(at_)o.position.copy(at_);things.add(o);return o;}
  /** A sports bag that has been on a few trains: canvas gone slack over what is
   *  in it, webbing sewn round it that ends in the two handles. */
  function sack(p,turn){
    const g=new T.Group(),cloth=new T.MeshStandardMaterial({color:0x2b3b48,roughness:.86}),dark=new T.MeshStandardMaterial({color:0x18222b,roughness:.8}),web=new T.MeshStandardMaterial({color:0xa79a78,roughness:.78}),metal=new T.MeshStandardMaterial({color:0xb9b3a4,roughness:.32,metalness:.85});
    const put=(part,m,at_=[0,0,0],turn_=[0,0,0])=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(part.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(part.n,3));q.setIndex([...part.i]);const o=new T.Mesh(q,m);o.position.set(...at_);o.rotation.set(...turn_);g.add(o);return o;};
    // Its body, end to end: round at the top, flat where it stands, sagging in between.
    const L=.285,N=22,M=30,hull=(x,a)=>{const k=Math.abs(x)/L,slack=1-.055*Math.cos(x*13)-.10*Math.max(0,k-.86)/.14,c=Math.cos(a),s_=Math.sin(a),fold=.006*Math.sin(a*5+x*31)*Math.max(0,s_);return [x+(k>.99?0:.008*Math.sin(a*3)*k),Math.max(.004,.132+(.130*slack+fold)*s_*(s_>0?1.02:1.08)),(.128*slack+fold)*Math.sign(c)*Math.abs(c)**.82];};
    put(skin(Array.from({length:N+1},(_,n)=>Array.from({length:M},(_,k)=>hull((n/N*2-1)*L,k/M*Math.PI*2))),{wrap:true,inside:[0,.13,0],sharp:.2}),cloth);
    for(const e of [-1,1]){const rim=Array.from({length:M},(_,k)=>hull(e*L,k/M*Math.PI*2));put(skin([rim,rim.map(([x,y,z])=>[x+e*.010,.13+(y-.13)*.72,z*.72]),rim.map(([x])=>[x+e*.014,.13,0])],{wrap:true,inside:[0,.13,0],sharp:.2}),dark);put(tube(rim,.0062,{seg:7,closed:true}),web);}
    // The zip along the top, half an inch of it open, and its tag.
    put(soft(.50,.006,.022,.003),dark,[0,.262,0]);put(soft(.016,.006,.012,.002),metal,[.21,.268,0]);put(soft(.034,.004,.009,.0018),metal,[.231,.264,.006],[0,.4,-.25]);
    // Webbing up each side, and on as a handle; the two are held together.
    for(const z of [-1,1]){const side=x=>[[x,-.001,z*.03],[x,.004,z*.088],[x,.034,z*.126],[x,.09,z*.139],[x,.17,z*.135],[x,.235,z*.098]],path=[...side(-.125),[-.115,.300,z*.055],[-.075,.365,z*.026],[0,.392,z*.014],[.075,.365,z*.026],[.115,.300,z*.055],...side(.125).reverse()];
      const strap=tube(curve(path,5),.0105,{seg:8});put(strap,web);for(const x of [-.125,.125])put(ring(.013,.0028,{seg:14,round:6}),metal,[x,.236,z*.103],[Math.PI/2-.5*z,0,0]);}
    put(tube([[-.052,.383,0],[-.03,.391,0],[.03,.391,0],[.052,.383,0]],.024,{seg:12}),dark);
    g.userData.grip=.391;g.traverse(o=>{o.castShadow=true;o.raycast=()=>{};});g.position.copy(p);g.rotation.y=turn+Math.PI/2;things.add(g);return g;}
  const palm=(a,out)=>{const h=a.bones.get('RightHand'),f=a.bones.get('RightForeArm');h.getWorldPosition(out);return out.addScaledVector(out.clone().sub(f.getWorldPosition(new T.Vector3())).normalize(),.10);};
  /** Where two people meet: on open floor, side by side as the camera sees
   *  them, with what the place is known for behind them (the bear, the boat)
   *  and nothing standing between them and the camera. */
  function meeting(near,half=.55){
    const sight=at.sight?.(),open=(p,way,ks)=>ks.filter(k=>!at.open(p.clone().addScaledVector(way,k))).length;let best=null;
    for(let x=-2.8;x<=2.81;x+=.35)for(let z=-4.9;z<=3.21;z+=.35){
      const p=new T.Vector3(x,0,z),view=(sight?sight.clone().sub(p):new T.Vector3(0,0,-1)).setY(0),far=view.length(),side=new T.Vector3(-view.normalize().z,0,view.x);
      if(open(p,side,[-half-.25,-.5,0,.5,half+.25]))continue;
      const lane=(half>.55?[-half,-half/2,0,half/2,half]:[-.55,0,.55]).reduce((n,k)=>n+open(p.clone().addScaledVector(side,k),view,[-.6,-1.2,-1.8,-2.4,-2.8])+open(p.clone().addScaledVector(side,k),view,[-3.2,-3.8])*.2,0),behind=sight?[-.3,0,.3].reduce((n,k)=>n+open(p.clone().addScaledVector(side,k),view,[.7,1.1,1.5,1.9,2.3]),0):0,posts=(at.standing?.()??[]).filter(([x,z])=>{const o=new T.Vector3(x,0,z).sub(p),back=-o.dot(view),across=o.dot(side);return back>.2&&back<6.6&&across>-.9&&across<back*.32+.9;}).length,cost=(sight?Math.abs(far-3.4)*.6:0)+lane*.8+behind*.5+posts*4+p.distanceTo(near)*.2+(half>.55?Math.max(0,p.z-view.z*4.6-4.2)*1.2:0);if(!best||cost<best.cost)best={p,view,side,cost};
    }
    return best??{p:near.clone(),view:new T.Vector3(0,0,-1),side:new T.Vector3(1,0,0)};
  }
  /** The same two-shot from `back` metres, a little to one side. */
  function twoShot(spot,view,side,people,{back,aside,lift,tall,wide,low,high}){
    const {camera,width,height}=window_(),eye=view.clone().multiplyScalar(-back).addScaledVector(side,aside).setY(lift);
    const shot=shotFrom(camera,spot.clone().setY(1.05),eye,people.flatMap(a=>box(a.group.position,.36,low,high)),{width,height,tall,wide});shot.depth=eye.length();return shot;
  }
  /** Not here yet. Shrinking somebody leaves their outline hanging in the air
   *  and `visible` belongs to the game, so they are taken off the camera's
   *  layers, shadow and reflection with them, and put back as they were. */
  const unseen=new Map();
  const hide=a=>{if(unseen.has(a))return;const was=[];a.group.traverse(o=>{was.push([o,o.layers.mask]);o.layers.mask=0;});unseen.set(a,was);};
  const show=a=>{for(const [o,mask] of unseen.get(a)??[])o.layers.mask=mask;unseen.delete(a);};
  /** Where one of the others comes from: from behind the bear where there is
   *  one; in from the sides when they stand between you and the way out;
   *  otherwise back along the way they would run. First point first. */
  function arrive(a,i,cutOff,view,side){
    const u=at.units().find(v=>v.id===a.id),[lanes,rows]=at.size(),from=a.group.position.clone(),sight=cutOff?null:at.behind?.(),along=cells=>[from,...cells.slice(1).map(at.position)];let points;
    if(sight){
      const flank=from.clone().sub(sight).dot(side)>0?1:-1,by=(across,deep)=>sight.clone().addScaledVector(side,flank*across).addScaledVector(view,deep).setY(0),corner=by(1.45,-.3);
      let near=null,least=Infinity;for(let y=0;y<rows;y++)for(let x=0;x<lanes;x++){const c=`${x},${y}`,d=at.blocked(c)?Infinity:at.position(c).distanceTo(corner);if(d<least){least=d;near=c;}}
      points=[...along(wayOut(u.cell,c=>c===near)),corner,by(1.4,.9),by(i*.7,1.1)];
    }else if(cutOff){const cells=wayOut(u.cell,(c,x)=>x===0||x===lanes-1),end=at.position(cells.at(-1)??u.cell);points=[...along(cells),end.clone().add(new T.Vector3(end.x>0?1.9:-1.9,0,0))];}
    else{const out=route(a.id,i);let left=REACHES;points=[out[0]];for(let k=0;k<out.length-1&&left>0;k++){const d=out[k].distanceTo(out[k+1]),cut=Math.min(d,left);points.push(out[k].clone().lerp(out[k+1],d?cut/d:0));left-=cut;}}
    return points.reverse();
  }
  /** The meeting itself: who, where, how they stand and the two pictures of
   *  it. `turned` goes on from here, and web/tools/build-door-pictures.cjs
   *  photographs it for the screen where the choice is made. */
  function gather(world,kind,rivals,crew){
    const lead=crew.find(a=>a.id==='aatami')??crew[0],met=(at.outing()?.rivals??[]).find(r=>!r.tough&&r.role!=='watcher')?.id,bag=kind==='pickup',hand=kind==='sale';
    const other=bag?null:rivals.find(a=>a.id===met)??rivals.at(-1),pair=other?[lead,other]:[lead],others=rivals.filter(a=>a!==other),all=[...rivals,...crew];
    const homes=new Map(all.map(a=>[a,{p:a.group.position.clone(),r:a.group.rotation.y}])),home=a=>homes.get(a),ours=middle(crew),theirs=middle(rivals);
    const {p:spot,view,side}=meeting(ours.clone().lerp(theirs,.5)),way=side.clone().multiplyScalar(home(lead).p.clone().sub(other?home(other).p:theirs).dot(side)>0?-1:1);
    const toward=(a,p)=>Math.atan2(p.x-a.group.position.x,p.z-a.group.position.z),smooth=(a,b,s)=>swing(Math.max(0,Math.min(1,(s-a)/(b-a))));
    // Nobody is fighting yet: no rings, nothing in anybody's hands.
    for(const a of all){a.staged=a.bare=true;a.calm='easy';a.covered=false;a.prop.visible=false;a.play('talk',.01);a.play('idle');}
    const ready=a=>{a.calm=a.bare=false;};
    lead.group.position.copy(spot).addScaledVector(way,bag?-.34:-.47);
    if(other){other.group.position.copy(spot).addScaledVector(way,.47);other.group.rotation.y=toward(other,lead.group.position);}
    lead.group.rotation.y=toward(lead,other?other.group.position:spot);
    if(bag)sack(spot,lead.group.rotation.y);
    world.add(things);
    // Whoever came with him stands a little behind him, out of the way of the camera.
    crew.filter(a=>a!==lead).forEach((a,i)=>{
      const by=[1.5,1.9,1.2,2.4].flatMap(d=>[.5,1.1,-.3,-1].map(k=>lead.group.position.clone().addScaledVector(way,-d-i*.8).addScaledVector(view,k))).find(p=>at.open(p)&&crew.every(b=>b===a||b.group.position.distanceTo(p)>.7));
      if(by){a.group.position.copy(by);a.group.rotation.y=toward(a,spot);}});
    // The camera stands in front of whatever is in the way, not behind it.
    const room=[2.4,2.8,3.2,3.6,4,4.4,4.8,5.2].find(d=>[-.6,0,.6,1.2].some(k=>!at.open(spot.clone().addScaledVector(view,-d).addScaledVector(side,k)))),back=Math.max(2.5,(room??5.5)-.5);
    const near=twoShot(spot,view,side,pair,{back,aside:back*.3,lift:.75,tall:.50,wide:.84,low:bag?-.05:.3,high:bag?1.5:1.95}),close=twoShot(spot,view,side,pair,{back:Math.min(4.6,back),aside:back*.14,lift:.45,tall:.56,wide:.94,low:bag?-.05:.6,high:bag?1.35:1.92});
    return {lead,other,pair,others,all,home,ours,theirs,spot,view,side,way,bag,hand,smooth,ready,near,close,back};
  }
  async function turned(world,kind,rivals,crew,line){
    const {lead,other,pair,others,all,home,ours,theirs,spot,view,side,bag,hand,smooth,ready,near,close}=gather(world,kind,rivals,crew);
    let pack=null,notes=null;
    if(hand){pack=thing([.10,.045,.14],0x7a5b38);notes=thing([.07,.012,.14],0xc07a3c);}
    if(bag)lead.play('item',2.4);
    // Everybody's way to where the fight starts: `keys` from where they are now.
    // The others come out from where they would run to.
    const SWAP=1.02,TURN=bag?1.5:2.0,trips=[];
    const trip=(a,points,after,pace,back=false)=>{const legs=points.slice(1).map((p,k)=>p.distanceTo(points[k])),total=legs.reduce((n,v)=>n+v,0);trips.push({a,points,legs,total,start:TURN+after,pace,back,end:TURN+after+total/pace});};
    // Round what is standing there. His own square may have low cover on it, and is his.
    const probe=new T.Vector3(),free=a=>(x,z)=>Math.abs(x-home(a).p.x)<.72&&Math.abs(z-home(a).p.z)<.72||at.open(probe.set(x,0,z)),far=points=>points.length>2||points[0].distanceTo(points[1])>2;
    const past=(a,points)=>{const keep=points.filter((p,i)=>!i||i===points.length-1||free(a)(p.x,p.z)),way=[keep[0].clone()];for(let i=1;i<keep.length;i++)for(const p of round(keep[i-1],keep[i],free(a)).slice(1))way.push(new T.Vector3(p.x,0,p.z));return way;},walk=a=>past(a,[a.group.position.clone(),home(a).p.clone()]);
    others.forEach((a,i)=>{const points=past(a,arrive(a,i,ours.z<theirs.z,view,side)),total=points.slice(1).reduce((n,p,j)=>n+p.distanceTo(points[j]),0);hide(a);a.group.position.copy(points[0]);trip(a,points,i*.25,Math.max(1.7,Math.min(3.4,total/2.1)));});
    crew.filter(a=>a!==lead).forEach((a,i)=>{if(a.group.position.distanceTo(home(a).p)>.2){const way=walk(a);trip(a,way,.15+i*.15,far(way)?RUN:1.6,!far(way));}});
    for(const a of pair){const way=walk(a);trip(a,way,a===lead?.30:.55,far(way)?RUN:1.6,!far(way));}
    const END=Math.max(...trips.map(r=>r.end))+.3;
    // Then everybody at once, wherever they have got to, from the side the fight is seen from.
    const back=ours.clone().sub(theirs).setY(0).normalize();if(back.z<.5)back.set(.3,0,1).normalize();back.multiplyScalar(8.5).setY(3.9);
    const wide=()=>{const {camera,width,height}=window_(),seen=all.filter(a=>a.group.scale.x>.5),shot=shotFrom(camera,middle(seen).setY(.9),back,seen.flatMap(a=>box(a.group.position,.5,-.05,2.05)),{width,height,tall:.56,wide:.84});shot.depth=back.length();return shot;};
    const token=at.focus.open({kind:'scene',shot:near,strength:1}),once=new Set(),first=(k,fn)=>{if(!once.has(k)){once.add(k);fn();}},p1=new T.Vector3(),p2=new T.Vector3();
    let hush=()=>{},foot=0;
    try{
      await at.tween(END,t=>{const s=t*END;
        // Pack against money, or words.
        if(hand&&s>.30)first('give',()=>{lead.play('give',1.5);other.play('give',1.5);at.hear('cloth',spot);});
        if(!hand&&other){if(s>.15)first('a',()=>lead.play('talk',1.1));if(s>1.15)first('b',()=>other.play('talk',1));}
        if(hand){const k=smooth(SWAP,SWAP+.16,s);palm(lead,p1);palm(other,p2);pack.position.lerpVectors(p1,p2,k);notes.position.lerpVectors(p2,p1,k);pack.rotation.y=notes.rotation.y=lead.group.rotation.y;if(s>1.75)pack.visible=notes.visible=false;}
        // The ones he said were not there.
        if(s>=TURN){
          first('turn',()=>{hush=at.say(line);at.hear('cloth',theirs);for(const a of others){ready(a);show(a);}for(const a of crew)if(a!==lead)ready(a);});
          let heard=false;for(const r of trips){
            const d=(s-r.start)*r.pace,{a}=r;if(d<=0)continue;
            if(d>=r.total){first(r,()=>{a.group.position.copy(home(a).p);a.play('idle');});a.group.rotation.y+=turnTo(a.group.rotation.y,home(a).r)*.2;continue;}
            first(a,()=>{ready(a);a.setWalkSpeed(r.back?-r.pace:r.pace);a.play('walk');});heard=true;
            let k=0,left=d;while(k<r.legs.length-1&&left>r.legs[k])left-=r.legs[k++];const p=r.points[k],q=r.points[k+1];a.group.position.lerpVectors(p,q,r.legs[k]?left/r.legs[k]:1);
            if(!r.back)a.group.rotation.y+=turnTo(a.group.rotation.y,Math.atan2(q.x-p.x,q.z-p.z))*.3;
          }
          if(heard&&s>foot){foot=s+.29;at.hear('step',theirs,.7);}
        }
        at.focus.shot(s<TURN?between(near,close,smooth(0,TURN,s)):between(close,wide(),smooth(TURN+.15,TURN+1.5,s)),token);
      });
      hush();for(const a of all)a.staged=false;await at.focus.to(0,token,.75);
    }finally{hush();at.focus.close(token);for(const a of all){a.stop(0);ready(a);a.staged=false;show(a);a.setWalkSpeed(1.45);a.play('talk',.01);a.play('idle');a.group.position.copy(home(a).p);a.group.rotation.y=home(a).r;}bare();}
  }
  /** Hold the meeting for a photograph: Aatami and whoever he came to see, and
   *  nobody else, because the crew is a different one in every campaign.
   *  Straight on, so what stands behind them stands between them. */
  function meet(world,kind,frame={}){
    const side=v=>at.units().filter(u=>u.side===v&&u.alive).map(u=>at.actor(u.id)),m=gather(world,kind,side('enemy'),side('player'));
    for(const a of m.all)if(!m.pair.includes(a))hide(a);
    // His hands go in and out of the bag, over and over; every four seconds he is back where he began.
    if(m.bag){const a=m.lead,go=a.update;let t=0;a.play('item',2);a.at('item',.35);a.update=dt=>{t+=dt;const w=t*Math.PI/2;a.elapsed=a.duration*(.33+.15*Math.sin(w*2)+.05*Math.sin(w*5))-dt;go.call(a,dt);};}
    const shot=twoShot(m.spot,m.view,m.side,m.pair,{back:Math.min(4.8,m.back),aside:.15,lift:.7,tall:.74,wide:.6,low:0,high:m.bag?1.4:1.95,...frame});
    return at.focus.open({kind:'scene',shot,strength:1});
  }
  // ── After it ──
  // The result lies under a picture too (v4.153), as the job does before it: at their height, and it says how it
  // went before the card does. The place is yours: whoever comes home, each standing the way they came out of it,
  // with the ones they put down behind them. It is not yours: the ones who have it now, and whoever lies there. The
  // police: nobody. It is made from the receipt alone, so a page opened again tomorrow shows the same.
  function after(world,last){
    if(!last?.changes)return null;bare();unseen.clear();
    const how=new Map(last.changes.map(c=>[c.id,c.campaignEffect])),units=at.units(),of=list=>list.map(u=>at.actor(u.id)),mine=units.filter(u=>u.side==='player'),them=units.filter(u=>u.side==='enemy'&&!u.waiting);
    const {crew,rivals,fallen}=endingOf(last,mine,them),group=of(crew),stood=of(rivals),lying=of(fallen),shown=[...group,...stood,...lying];
    for(const u of units){const a=at.actor(u.id);a.staged=true;a.covered=false;a.fallen=false;a.rest=null;if(shown.includes(a))a.group.visible=true;else hide(a);}
    const {p:spot,view,side}=meeting(middle(shown.length?shown:of(units)),Math.min(1.35,.55+.3*Math.max(0,Math.max(group.length,stood.length)-1))),toward=Math.atan2(-view.x,-view.z),put=(a,across,deep)=>a.group.position.copy(spot).addScaledVector(side,across).addScaledVector(view,deep);
    const stand=(a,rest,turn=0)=>{a.rest=rest;a.calm=true;a.bare=group.includes(a);a.play('talk',.01);a.play('idle');a.group.rotation.y=toward+turn;};
    const lie=(a,across,deep,way)=>{put(a,across,deep);a.group.rotation.y=toward+way;a.play('down',1);a.at('down',1);a.fallen=true;};
    if(group.length){
      // One who had to be carried hangs on somebody who can stand: beside him, nearer than strangers stand.
      const line=standsHow(crew,how).map(([u,rest])=>[u,rest,rest==='lean'?.44:.80]);
      const width=line.reduce((n,[,,gap],i)=>n+(i?gap:0),0);let x=-width/2;
      line.forEach(([u,rest,gap],i)=>{x+=i?gap:0;const a=at.actor(u.id),pair=rest==='bear'||rest==='lean';put(a,x,pair?0:(i%2?.18:-.05));stand(a,rest,pair?0:x*-.22);});
      lying.slice(0,2).forEach((a,i)=>lie(a,i?-1.5:1.35,i?2.9:1.5,i?1.05:-1.05));lying.slice(2).forEach(hide);
    }else{
      lying.slice(0,2).forEach((a,i)=>lie(a,i?.42:-.42,i?.35:.2,Math.PI+(i?.5:-.5)));lying.slice(2).forEach(hide);
      stood.slice(0,3).forEach((a,i)=>{const n=Math.min(3,stood.length),x=(i-(n-1)/2)*1.0;put(a,x,lying.length?1.0+(i%2)*.3:(i%2)*.35);stand(a,null,x*-.18);});stood.slice(3).forEach(hide);
    }
    const seen=group.length?group:stood.slice(0,3),also=group.length?[]:lying.slice(0,2).flatMap(a=>[{group:{position:a.group.position}},{group:{position:a.crown().setY(0)}}]),room=[2.4,2.8,3.2,3.6,4,4.4,4.8,5.2].find(d=>[-.6,0,.6,1.2].some(k=>!at.open(spot.clone().addScaledVector(view,-d).addScaledVector(side,k)))),back=Math.max(2.6,Math.min(4.8,(room??5.5)-.4));
    // Past whatever stands in the way: the nearest place to stand from which everybody is seen.
    const check=[...seen.flatMap(a=>[.35,1,1.6].map(y=>a.group.position.clone().setY(y))),...also.map(a=>a.group.position.clone().setY(.25))];let from=[back,.12],least=Infinity;const began=performance.now();
    const none={group:{position:spot}},low=also.length?-.05:.1,shotOf=(b,k)=>freed(()=>twoShot(spot,view,side,[...(seen.length?seen:[none]),...also],{back:b,aside:b*k,lift:seen.length?also.length?.95:.55:1.1,tall:seen.length?.68:.5,wide:.84,low,high:1.95}));
    if(check.length&&at.hides)for(const b of [back,back*.8,back*.62,2.2])for(const k of [.12,-.12,.4,-.4,.7,-.7]){
      const cost=(back-b)*.25+Math.abs(k)*.5;if(cost>=least||least<Infinity&&performance.now()-began>250)continue;
      const n=at.hides(shotOf(b,k),check)+cost;if(n<least){least=n;from=[b,k];}}
    return at.focus.open({kind:'scene',strength:1,from:spot.clone(),to:spot.clone(),alone:true,make:()=>shotOf(...from)});
  }
  function bare(){things.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.();});things.removeFromParent();things.clear();}

  async function opening(world){
    const rivals=at.units().filter(u=>u.side==='enemy'&&u.alive&&!u.waiting).map(u=>at.actor(u.id)),crew=at.units().filter(u=>u.side==='player'&&u.alive).map(u=>at.actor(u.id));
    if(!rivals.length||!crew.length||at.calm())return;
    if(at.outing()?.turned)return turned(world,at.outing().turned,rivals,crew,at.outing().opening);
    let ours=middle(crew);const them=middle(rivals),outing=at.outing()||{},homes=rivals.map(a=>a.group.rotation.y);
    // Yours are on the far side when they have to get out past them; the
    // picture is still taken from where the fight is seen.
    if(ours.z<them.z)ours=them.clone().add(new T.Vector3(1.2,0,4));
    // Turned in on their own business, unless it is a talk that has just ended.
    const aside=apart(rivals,ours);
    rivals.forEach((a,i)=>{const in_=(outing.kind==='mission'?ours:them).clone().sub(a.group.position);a.covered=false;a.staged=a.calm=true;a.play('idle');if(in_.lengthSq()>.05)a.group.rotation.y=Math.atan2(in_.x,in_.z);});
    const near=picture(rivals,ours,{lift:1.5,aside,back:7.5,tall:.50,wide:.92,high:2.0}),far=picture(rivals,ours,{lift:2.5,aside:1.2,back:9.5,tall:.42,wide:.80});
    const token=at.focus.open({kind:'scene',shot:near,strength:1}),hush=at.say(outing.opening);
    try{
      await at.tween(1.25,t=>at.focus.shot(between(near,far,.45*swing(t)),token));
      const up=rivals.map((a,i)=>i*.16);
      let began=new Set(),turned=new Set();
      await at.tween(1.55,t=>{const s=t*1.55;at.focus.shot(between(near,far,.45+.55*swing(t)),token);
        rivals.forEach((a,i)=>{
          if(s>=up[i]&&!began.has(i)){began.add(i);a.stop(0);a.calm=false;a.play('idle');}
          const k=Math.max(0,Math.min(1,(s-up[i]-.35)/.6)),from=a.group.rotation.y;if(k>0){if(!turned.has(i)){turned.add(i);a.turnFrom=from;}a.group.rotation.y=a.turnFrom+turnTo(a.turnFrom,homes[i])*swing(k);}
        });
      });
      hush();
      await at.focus.to(0,token,.75);
    }finally{hush();at.focus.close(token);rivals.forEach((a,i)=>{a.stop(0);a.calm=a.staged=false;a.play('idle');a.group.rotation.y=homes[i];});}
  }

  // ── The ones still standing leave ──
  // Round what is in the way. Theirs go to the far edge and out through the
  // passage; yours go back the way they came.
  function wayOut(cell,goal){
    const [lanes,rows]=at.size(),start=cell,from=new Map([[start,null]]),queue=[start];let end=null;
    while(queue.length){const c=queue.shift(),[x,y]=c.split(',').map(Number);if(typeof goal==='number'?y===goal:goal(c,x,y)){end=c;break;}
      for(const [dx,dy] of [[0,goal?1:-1],[x<lanes/2?1:-1,0],[x<lanes/2?-1:1,0],[0,goal?-1:1]]){const n=`${x+dx},${y+dy}`;if(x+dx<0||x+dx>=lanes||y+dy<0||y+dy>=rows||from.has(n)||at.blocked(n))continue;from.set(n,c);queue.push(n);}}
    const path=[];for(let c=end;c;c=from.get(c))path.unshift(c);return path;
  }
  function route(id,i){
      const arch=at.arch(),a=at.actor(id),u=at.units().find(v=>v.id===id),ours=u.side==='player',cells=wayOut(u.cell,ours?0:at.size()[1]-1),points=[a.group.position.clone(),...cells.slice(1).map(at.position)],last=points.at(-1).clone();
      if(ours)points.push(last.clone().add(new T.Vector3(0,0,3.6)));else if(at.out?.())points.push(...at.out().map(([x,z])=>new T.Vector3(x,0,z)));else if(arch)points.push(new T.Vector3(arch[0]+(i%2?.45:-.45),0,arch[2]+3.4),new T.Vector3(arch[0]+(i%2?.3:-.3),0,arch[2]+.6));else points.push(last.clone().add(new T.Vector3(last.x>0?1.4:-1.4,0,-3.2)));
      return points;
  }
  /** Shoulder to shoulder with whoever has him. */
  const beside=(a,f)=>{const y=a.group.rotation.y;f.group.position.copy(a.group.position).add(new T.Vector3(Math.cos(y)*.44,0,-Math.sin(y)*.44));f.group.rotation.y=y;};
  /** Somebody of ours lies there and somebody standing is about to go: he goes back for them, gets them up, and the
   *  two of them go together. Returns who has whom. */
  async function fetch(ids){
    const pairs=new Map(),up=ids.map(at.actor).filter(a=>!a.down),lying=ids.map(at.actor).filter(a=>a.down);
    for(const f of lying){const free=up.filter(a=>!pairs.has(a));if(!free.length)break;pairs.set(free.reduce((m,a)=>a.group.position.distanceTo(f.group.position)<m.group.position.distanceTo(f.group.position)?a:m),f);}
    if(!lying.length)return pairs;
    const both=[...pairs].flat(),token=at.focus.open({kind:'scene',strength:0,shot:picture(both.length?both:lying,middle(lying).add(new T.Vector3(.8,0,5)),{lift:2.1,aside:1.6,back:6.5,tall:.46,wide:.84})});
    const trips=[...pairs].map(([a,f])=>{const from=a.group.position.clone(),way=f.group.position.clone().sub(from).setY(0),d=Math.max(0,way.length()-.62);way.normalize();return {a,f,from,to:from.clone().addScaledVector(way,d),d,face:Math.atan2(way.x,way.z),was:a.group.rotation.y};}),long=Math.max(.45,...trips.map(r=>r.d/RUN));
    for(const r of trips){r.a.covered=false;if(r.d>.25){r.a.play('walk');r.a.setWalkSpeed?.(RUN);}}
    await Promise.all([at.focus.to(1,token,.45),at.tween(long,t=>{for(const r of trips){const k=Math.min(1,t*long/Math.max(.3,r.d/RUN));r.a.group.position.lerpVectors(r.from,r.to,k);r.a.group.rotation.y=r.was+turnTo(r.was,r.face)*swing(Math.min(1,t*3));if(k>=1&&r.a.mode==='walk')r.a.play('item',1.2);}})]);
    for(const r of trips)if(r.a.mode!=='item')r.a.play('item',1.2);
    for(const f of lying){f.play('rise',1.15);at.hear('cloth',f.group.position);}
    await at.tween(1.15,()=>{});for(const f of lying)f.fallen=false;
    for(const [a,f] of pairs){beside(a,f);a.rest='bear';f.rest='lean';a.play('idle');f.play('idle');}
    pairs.shot=both.length?at.focus.now?.():null;return pairs;
  }
  async function leave(ids,pace=RUN,before=null){
    const pairs=before?new Map():await fetch(ids);before??=pairs.shot;const had=new Set(pairs.values());ids=ids.filter(id=>!had.has(at.actor(id)));
    const SLOW=1.5,speed=r=>pairs.has(r.a)?SLOW:pace;
    const runs=ids.map((id,i)=>{const a=at.actor(id),ours=at.units().find(v=>v.id===id).side==='player',points=route(id,i);
      const lengths=points.slice(1).map((p,k)=>p.distanceTo(points[k]));return {a,ours,points,lengths,total:lengths.reduce((n,v)=>n+v,0),wait:i*.22};});
    // Both sides gone: a breath on what is left behind.
    const seen=runs.filter(r=>r.ours===runs[0].ours),longest=Math.max(...seen.map(r=>r.wait+r.total/speed(r)))+(seen.length<runs.length?.35:0);for(const r of runs){r.a.covered=false;r.a.play(r.ours||pace!==RUN?'idle':'yield',.6);}
    // Seen from behind the ones who stayed, as wide as it takes to see them go.
    // If both sides go, it is the first of them that is watched, and whoever they leave.
    const {camera,width,height}=window_(),stay=at.units().filter(u=>u.alive&&!u.evacuated&&!ids.includes(u.id)).map(u=>at.actor(u.id)),ends=seen.map(r=>{/* The first five metres of it: whoever runs, runs out of the picture. */let left=5;for(let i=0;i<r.lengths.length;i++){if(r.lengths[i]>=left)return r.points[i].clone().lerp(r.points[i+1],left/r.lengths[i]);left-=r.lengths[i];}return r.points.at(-1);}),centre=[...seen.map(r=>r.points[0]),...ends].reduce((m,p)=>m.add(p),new T.Vector3()).multiplyScalar(.5/seen.length),toward=runs[0].ours?1:-1;
    const left=seen.length<runs.length?at.units().filter(u=>!u.evacuated&&!u.waiting&&!ids.includes(u.id)&&(u.side==='player')===seen[0].ours).map(u=>[at.actor(u.id),u.alive]):[];
    const shot=shotFrom(camera,centre.clone().setY(.9),new T.Vector3(1.6,5.2,-toward*9),[...[...seen.map(r=>r.points[0]),...ends].flatMap(p=>box(p,.5,0,2.1)),...stay.slice(0,2).flatMap(a=>box(a.group.position,.4,0,1.9)),...left.flatMap(([a,up])=>box(a.group.position,up?.5:1.2,0,up?2:.5))],{width,height,tall:.60,wide:width>600?.78:.88});
    const token=at.focus.open({kind:'scene',shot:before??shot,strength:before?1:0});
    if(before)await at.tween(.7,t=>at.focus.shot(between(before,shot,swing(t)),token));else await at.focus.to(1,token,.45);let foot=0;
    await at.tween(longest,t=>{const s=t*longest;for(const r of runs){let d=Math.max(0,s-r.wait)*speed(r),i=0;const with_=pairs.get(r.a);if(d<=0)continue;if(r.a.mode!=='walk')for(const a of with_?[r.a,with_]:[r.a]){a.play('walk');a.setWalkSpeed?.(speed(r));}if(d>=r.total){r.a.group.visible=false;if(with_)with_.group.visible=false;continue;}while(i<r.lengths.length-1&&d>r.lengths[i])d-=r.lengths[i++];
        const way=r.points[i+1].clone().sub(r.points[i]),turn=Math.atan2(way.x,way.z);r.a.group.position.lerpVectors(r.points[i],r.points[i+1],Math.min(1,d/r.lengths[i]));r.a.group.rotation.y+=turnTo(r.a.group.rotation.y,turn)*.35;if(with_)beside(r.a,with_);}
      if(s>foot){foot=s+(pace===WALK?.5:.27);at.hear('step',runs[0].a.group.position,.7);}});
    for(const r of runs)r.a.group.visible=false;for(const f of had)f.group.visible=false;for(const a of [...pairs].flat())a.rest=null;
    if(at.over?.())return;/* the picture of how it ended comes next, out of the dark */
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
  return {prelude,opening,after,meet,leave,offer,clear:bare};
}
