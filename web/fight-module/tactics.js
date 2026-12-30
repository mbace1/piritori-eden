import {coverEdges,coverProtection,crossesCoverEdge} from './cover-edges.js?v=3';
import {FALL,pitAt,byPit,shut,onRails,tramNow,sweep} from './ground.js?v=2';
// C laboratory rules. The C.17 campaign adapter supplies build fields, while
// this resolver remains deterministic and separate from the authored resolver.
// What each thing in a hand DOES (COMBAT.md 5.2: an item changes what you can
// do). `pierce` is how much guard a blow goes past; `over` reaches past a body
// in the way; a `magazine` is loud, and every shot brings the police nearer.
// `guard` is what a person holding it starts a fight with. The accuracy here
// is the lab's; an Act I outing has its own (run.js RULES.accuracy). `does` is
// the one line a player reads, here so the words and the rule stay together.
export const WEAPONS={
  'hands':{name:'Bare hands',range:1,damage:2,accuracy:100,guard:1,does:'Nothing to hit with and nothing to block with.'},
  'baseball-bat':{name:'Bat',range:1,damage:3,accuracy:100,guard:2,does:'Hits hard. Blocks well.'},
  'tire-iron':{name:'Tire iron',range:1,damage:3,accuracy:100,guard:1,does:'Hits as hard as a bat and lands more often.'},
  'pipe':{name:'Pipe',range:1,damage:2,accuracy:100,guard:1,does:'Light. Lands nearly every time.'},
  'baton':{name:'Baton',range:1,damage:2,accuracy:100,guard:2,does:'Light. Lands often. Blocks well.'},
  'chain':{name:'Chain',range:2,damage:3,accuracy:100,guard:1,over:true,does:'Reaches two tiles, past whoever is in front.'},
  'folding-knife':{name:'Knife',range:1,damage:2,accuracy:100,guard:1,pierce:4,does:'Goes past a guard.'},
  'first-handgun':{name:'Handgun',range:6,damage:3,accuracy:90,guard:1,magazine:4,does:'Shoots across the yard. Every shot brings the police nearer.'},
  'lifted-handgun':{name:'Handgun',range:6,damage:3,accuracy:90,guard:1,magazine:4,does:'Shoots across the yard. Every shot brings the police nearer.'}
};
const xy=c=>c.split(',').map(Number),key=(x,y)=>`${x},${y}`;
const distance=(a,b)=>{const [x,y]=xy(a),[u,v]=xy(b);return Math.abs(x-u)+Math.abs(y-v);};
const units=b=>b.players.concat(b.enemies),alive=b=>units(b).filter(u=>u.alive);
export const weapon=u=>WEAPONS[u.equipment];
export const coordinate=c=>{const [x,y]=xy(c);return String.fromCharCode(65+x)+(y+1);};
export const coverName=(b,c)=>b.cover.get(c)?.hardBlock?'Full cover':coverEdges(b,c).length?'Partial cover':'Exposed';
export function routes(b,u,origin=u.cell){
  // A unit moves four tiles unless it says otherwise: `reach` is set by the
  // campaign (v4.89: whoever carries the take in a getaway moves fewer).
  const occupied=new Set(alive(b).filter(v=>v.id!==u.id).map(v=>v.cell)),found=new Map([[origin,[]]]),queue=[origin],reach=u.reach??4;
  for(const cell of queue){const path=found.get(cell);if(path.length>=reach)continue;const [x,y]=xy(cell);
    for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){const nx=x+dx,ny=y+dy,n=key(nx,ny);
      if(nx<0||nx>=6||ny<0||ny>=8||found.has(n)||occupied.has(n)||shut(b,n)||crossesCoverEdge(b,cell,n))continue;
      found.set(n,[...path,n]);queue.push(n);
    }
  }return found;
}
// Supercover DDA includes both side cells at an exact corner: no diagonal shots
// through touching walls. The target and shooter are excluded from blockers.
export function sightCells(from,to){
  let [x,y]=xy(from);const [tx,ty]=xy(to),dx=tx-x,dy=ty-y,sx=Math.sign(dx),sy=Math.sign(dy),ax=Math.abs(dx),ay=Math.abs(dy);
  let ix=0,iy=0;const cells=[];
  while(ix<ax||iy<ay){const a=(1+2*ix)*ay,b=(1+2*iy)*ax;
    if(a===b){if(sx&&sy)cells.push(key(x+sx,y),key(x,y+sy));x+=sx;y+=sy;ix++;iy++;}
    else if(a<b){x+=sx;ix++;}else{y+=sy;iy++;}cells.push(key(x,y));
  }return [...new Set(cells)].filter(c=>c!==from&&c!==to);
}
export function forecast(b,u,target,from=u?.cell){
  const w=u&&weapon(u),fail=reason=>({valid:false,reason,chance:0,hpDamage:0,guardDamage:0,from,to:target?.cell});
  if(!u?.alive||!target?.alive||u.side===target.side)return fail('No opposing target');
  if(w.magazine&&u.ammo<1)return fail('Reload required');
  if(distance(from,target.cell)>w.range)return fail('Out of range');
  const blockers=new Set(w.over?[]:alive(b).filter(v=>v.id!==u.id&&v.id!==target.id).map(v=>v.cell));
  const blocked=sightCells(from,target.cell).find(c=>b.cover.get(c)?.hardBlock||blockers.has(c));
  if(blocked)return {...fail('Line blocked'),blocked};
  // A battle may carry its own accuracy table (v4.90: Act I outings, where a
  // blow can miss); the lab keeps the weapon's own number.
  const base=b.accuracy?.[u.equipment]??w.accuracy,sure=b.know?Math.max(0,Number(u.wits)||0)*5+(alive(b).some(v=>v.id!==u.id&&v.side===u.side&&distance(v.cell,from)===1&&knows(b,v,'call-it'))?10:0)-(knows(b,target,'watch-the-hands')?15:0):0;
  const wall=w.magazine?coverProtection(b,from,target.cell):null,partial=!!wall&&!knows(b,u,'steady-hand'),damage=w.damage+Math.max(0,Number(u.harmBonus)||0),guardDamage=target.held?0:Math.min(target.guard,Math.max(0,damage-(w.pierce||0)-(!w.magazine&&knows(b,u,'in-the-gap')?1:0))),shrugs=damage>guardDamage&&!target.shrugged&&knows(b,target,'shrug');
  return {valid:true,reason:'Clear',from,to:target.cell,base,chance:b.know?Math.max(5,Math.min(100,base-(partial?25:0)+sure)):base-(partial?25:0),damage,guardDamage,hpDamage:Math.min(target.hp,Math.max(0,damage-guardDamage-(shrugs?1:0))),...(shrugs?{shrugs}:{}),cover:partial?'partial':'exposed',coverEdge:wall?.edge??null,coverPoint:wall?.point??null,flanked:!!w.magazine&&!partial&&coverEdges(b,target.cell).length>0};
}
/** SHOVE (COMBAT.md §9.11; design/BATTLE_OPTIONS.md 1). Whoever stands next to
 *  you goes one step straight back. No dice. With something solid behind him, or
 *  somebody, he stays and it hurts: 1, and guard does not help; whoever he falls
 *  against takes 1 as well, on either side. He keeps the plan he announced, from
 *  where he stands now: planView says what is left of it. */
export function shoveView(b,u,target,from=u?.cell){
  const fail=reason=>({valid:false,reason,from,at:target?.cell});
  if(!u?.alive||!target?.alive||u.side===target.side)return fail('No opposing target');
  if(distance(from,target.cell)!==1)return fail('Out of reach');
  if(crossesCoverEdge(b,from,target.cell))return fail('A wall between you');
  const [x,y]=xy(from),[tx,ty]=xy(target.cell),nx=tx*2-x,ny=ty*2-y,to=key(nx,ny),more=knows(b,u,'shoulder')?1:0,out={valid:true,reason:'Clear',from,at:target.cell,to,hits:null,other:null,hpDamage:Math.min(more,target.hp)};
  if(nx<0||nx>=6||ny<0||ny>=8)return fail('Nowhere for him to go');
  // Into what the place has to fall into (ground.js), unless a low wall is in the way.
  const pit=pitAt(b,to);if(pit&&!crossesCoverEdge(b,target.cell,to)){const f=FALL[pit];return {...out,to:target.cell,hits:pit,into:to,hpDamage:f.out?target.hp:Math.min(f.hp+more,target.hp),lost:!!f.lost};}
  if(shut(b,to)||crossesCoverEdge(b,target.cell,to))return {...out,to:target.cell,hits:'wall',hpDamage:1+more};
  const other=alive(b).find(v=>v.id!==u.id&&v.cell===to);
  return other?{...out,to:target.cell,hits:'person',other:other.id,hpDamage:1+more}:out;
}
/** THROW (design/BATTLE_OPTIONS.md 2). A battle may list the cells that have a
 *  loose thing on top (`b.loose`, always a cell of full cover). Whoever stands
 *  beside one can throw it, once: three squares, nothing and nobody in between.
 *  No dice. It takes 1, guard first, and he stays where he is until his next
 *  turn: he keeps his plan but not the steps in it. */
export const THROW_REACH=3;
export const looseBy=(b,cell)=>(b.loose||[]).find(c=>distance(c,cell)===1&&!crossesCoverEdge(b,cell,c))??null;
export function throwView(b,u,target,from=u?.cell){
  const fail=reason=>({valid:false,reason,from,to:target?.cell});
  if(!u?.alive||!target?.alive||u.side===target.side)return fail('No opposing target');
  const thing=looseBy(b,from);if(!thing)return fail('Nothing to throw');
  if(distance(from,target.cell)>THROW_REACH)return fail('Out of range');
  const people=new Set(alive(b).filter(v=>v.id!==u.id&&v.id!==target.id).map(v=>v.cell)),blocked=sightCells(from,target.cell).find(c=>b.cover.get(c)?.hardBlock||people.has(c));
  if(blocked)return {...fail('Line blocked'),blocked};
  const n=knows(b,u,'the-yard')?2:1,guardDamage=Math.min(n,target.guard);return {valid:true,reason:'Clear',from,to:target.cell,thing,guardDamage,hpDamage:Math.min(target.hp,n-guardDamage)};
}
/** HOLD (design/BATTLE_OPTIONS.md 4). Whoever stands next to him takes hold of him.
 *  No dice. Neither of them steps this round, and while it lasts a blow on him goes
 *  past his guard. He can still hit whoever is in reach of where he stands. It ends
 *  with the round, or when either of them goes down or is moved. */
export function holdView(b,u,target,from=u?.cell){
  const fail=reason=>({valid:false,reason,from,at:target?.cell});
  if(!u?.alive||!target?.alive||u.side===target.side)return fail('No opposing target');
  if(distance(from,target.cell)!==1)return fail('Out of reach');
  if(crossesCoverEdge(b,from,target.cell))return fail('A wall between you');
  if(target.held)return fail('Somebody has him already');
  return {valid:true,reason:'Clear',from,at:target.cell};
}
/** Whoever is held by somebody no longer standing next to them is free. */
export function loosen(b){for(const u of units(b))if(u.held){const by=units(b).find(v=>v.id===u.held);if(!u.alive||!by?.alive||distance(u.cell,by.cell)!==1)delete u.held;}}
/** TELL HIM TO GO (BATTLE_OPTIONS.md 5). Hurt, and none of his friends near: he
 *  listens, and leaves with whatever he has on him. No dice and no noise. A tough
 *  one does not listen. */
export const GO={hurt:.5,alone:1,reach:3};
export function goView(b,u,target,from=u?.cell){
  const fail=reason=>({valid:false,reason,from,at:target?.cell});
  if(!u?.alive||!target?.alive||u.side===target.side)return fail('No opposing target');
  if(distance(from,target.cell)>GO.reach)return fail('Out of reach');
  if(target.tough)return fail('He does not scare');
  if(knows(b,u,'reasonable')?target.hp>=target.maxHp:target.hp>target.maxHp*GO.hurt)return fail('Not hurt enough');
  if(!knows(b,u,'loud')&&alive(b).some(v=>v.id!==target.id&&v.side===target.side&&distance(v.cell,target.cell)<=GO.alone))return fail('His friends are near');
  return {valid:true,reason:'Clear',from,at:target.cell};
}
/** What somebody has learned (v4.152; the words are content, the rules are here). An outing
 *  saved before that does not say `know`, and replays as it was. */
/** The most points one person can put into one thing. */
export const PERK_MOST=2;
export const knows=(b,u,id)=>!!b.know&&!!u?.skills?.includes(id);
export const targets=(b,u,from=u.cell)=>b.enemies.filter(v=>forecast(b,u,v,from).valid);
function copyBattle(b){return {...structuredClone({...b,cover:undefined}),cover:b.cover};}
function legalPath(b,u,path){let at=u.cell;for(const c of path){if(distance(at,c)!==1||shut(b,c)||crossesCoverEdge(b,at,c)||alive(b).some(v=>v.id!==u.id&&v.cell===c))return false;at=c;}return path.length<=Math.max(4,u.reach??4);}
// How far it really is from every square to this one, walls and fences counted.
// A friend standing in the way is as good as three more steps, so somebody
// stuck behind one goes round instead of standing there all fight (v4.132).
export const IN_THE_WAY=3;
export function walking(b,u,goal){
  const friends=new Set(alive(b).filter(v=>v.side===u.side&&v.id!==u.id).map(v=>v.cell)),far=new Map([[goal,0]]),open=[goal];
  while(open.length){
    let at=0;for(let i=1;i<open.length;i+=1)if(far.get(open[i])<far.get(open[at]))at=i;
    const cell=open.splice(at,1)[0],[x,y]=xy(cell),cost=far.get(cell)+1+(friends.has(cell)?IN_THE_WAY:0);
    for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){const nx=x+dx,ny=y+dy,n=key(nx,ny);
      if(nx<0||nx>=6||ny<0||ny>=8||shut(b,n)||crossesCoverEdge(b,cell,n)||cost>=(far.get(n)??Infinity))continue;
      if(!far.has(n))open.push(n);far.set(n,cost);
    }
  }return far;
}
// They know the place too: they would rather not end up on the rails with the tram
// about to go, or beside something to fall into. They still will, for a blow.
const wary=(b,to)=>!b.place?0:b.place.rails?(b.round===b.place.leaves-1&&onRails(b,to)?5:0):byPit(b,to)?2:0;
export function choosePlan(b,u,{canMove=true}={}){
  const opponents=alive(b).filter(v=>v.side!==u.side),w=weapon(u);
  if(w.magazine&&!u.ammo)return {id:u.id,type:'reload',path:[],to:u.cell};
  let best=null;const ways=b.mission?new Map(opponents.map(v=>[v.id,walking(b,u,v.cell)])):null;
  for(const [to,path] of (canMove?routes(b,u):new Map([[u.cell,[]]])))for(const target of opponents){const f=forecast(b,u,target,to),d=f.valid||!ways?distance(to,target.cell):ways.get(target.id).get(to)??distance(to,target.cell)+20;
    const score=(f.valid?100+f.hpDamage*3+f.chance/10:0)-d*(b.mission&&!f.valid?1.3:.6)-path.length*.8+(w.magazine&&coverProtection(b,target.cell,to)?4:0)-wary(b,to);
    if(!best||score>best.score)best={id:u.id,type:f.valid?'attack':path.length?'advance':'hold',target:target.id,aim:target.cell,path,to,score};
  }return best||{id:u.id,type:'hold',path:[],to:u.cell};
}
function planRound(b){const projected=copyBattle(b);b.plans=[];for(const u of projected.enemies.filter(v=>v.alive)){const plan=choosePlan(projected,u);b.plans.push(plan);u.cell=plan.to;}}
// Intent previews and resolution consume the same stored plans. They never
// silently choose a new target when the player breaks an announced attack.
export function planView(b,plan){
  const u=units(b).find(v=>v.id===plan.id),target=units(b).find(v=>v.id===plan.target);
  if(!u?.alive)return {...plan,valid:false,reason:'Attacker down'};
  if(u.lost)return {...plan,path:[],to:u.cell,valid:false,reason:u.lost==='tram'?'Jumps clear of the tram':'Is getting his breath back'};
  if(plan.type==='attack'&&!target?.alive)return {...plan,valid:false,reason:'No opposing target'};
  // Keep the committed target and route, but stop at the first blocked step.
  // The preview uses this same truncated route as the eventual enemy turn.
  let path=u.halted||u.held?[]:plan.path;
  if(!legalPath(b,u,path)){
    path=[];
    for(const cell of plan.path){const next=[...path,cell];if(!legalPath(b,u,next))break;path=next;}
  }
  const to=path.at(-1)??u.cell;
  const shortened=path.length!==plan.path.length;
  if(shortened && plan.type!=='attack')return {...plan,path,to,valid:true,reason:path.length?'Route blocked; moves as far as possible':'Route blocked; holds'};
  if(plan.type!=='attack')return {...plan,valid:true,reason:plan.type==='reload'?'Reloads':plan.type==='advance'?'Moves; no attack planned':'Holds'};
  const result=forecast(b,u,target,to);
  if(shortened&&!result.valid)return {...plan,...result,path,to,type:path.length?'advance':plan.type,valid:!!path.length,reason:path.length?'Route blocked; advances without attack':'Route blocked; target out of reach'};
  return {...plan,...result,path,to,aim:target?.cell,target:plan.target};
}
export function threats(b,preview=null){
  const sim=copyBattle(b),totals={},views=[];
  if(preview){const u=units(sim).find(v=>v.id===preview.id);if(u){if(preview.halted)u.halted=true;if(preview.lost)u.lost=preview.lost;if(preview.held)u.held=preview.held;if(preview.cell)u.cell=preview.cell;}}
  if(tramNow(sim))sweep(sim);loosen(sim);
  for(const plan of b.plans){const v=planView(sim,plan);views.push(v);if(!v.valid)continue;
    const u=units(sim).find(n=>n.id===v.id);u.cell=v.to;
    if(v.type==='attack'){const target=units(sim).find(n=>n.id===v.target),total=totals[target.id]??={hp:0,guard:0,attacks:0};
      total.hp+=v.hpDamage;total.guard+=v.guardDamage;total.attacks++;target.guard-=v.guardDamage;target.hp-=v.hpDamage;if(v.shrugs)target.shrugged=true;
      // Keep target standing for combined worst-case damage; never consume RNG.
    }
  }return {views,totals};
}
export function createTacticalSession(battle,mode,scenario,data,options={}){
  Object.assign(battle,{tactical:true,moved:[],acted:[],plans:[],rng:104729,cover:new Map()});
  for(const c of ['0,3','5,4','2,6'])battle.cover.set(c,{hardBlock:true,softBlock:false,propId:'lab-full',effect:'blocks movement and sight'});
  for(const [c,edge] of [['1,3','north'],['4,4','south'],['3,1','east'],['1,6','west']])battle.cover.set(c,{softBlock:true,hardBlock:false,edge,propId:'lab-partial',effect:'Facing edge: -25 percentage points gun accuracy; walk around'});
  for(const u of units(battle)){u.ammo=weapon(u).magazine??null;u.maxAmmo=u.ammo;}
  options.prepare?.(battle);
  const history=[];
  const snapshot=()=>structuredClone({rules:options.rules||'c11-v1',...(battle.mission?{mission:battle.mission}:{}),...(battle.loose?{loose:[...battle.loose]}:{}),...(battle.place?.rails?{tram:battle.place.leaves}:{}),round:battle.round,status:battle.status,result:battle.result,selectedId:battle.selectedId,moved:battle.moved,acted:battle.acted,plans:battle.plans,rng:battle.rng,units:units(battle),log:battle.log.slice(0,18)});
  const log=s=>battle.log.unshift(s),finish=()=>{if(options.finish){options.finish(battle);return;}if(!battle.enemies.some(u=>u.alive)||!battle.players.some(u=>u.alive)){battle.status='complete';battle.result=battle.players.some(u=>u.alive)?'win':'loss';}};
  function attack(u,target,events){const f=forecast(battle,u,target);if(!f.valid)return false;
    battle.rng=(Math.imul(battle.rng,1664525)+1013904223)>>>0;const roll=battle.rng/4294967296*100,hit=roll<f.chance,impact=hit?(f.hpDamage?'body':'guard'):f.cover==='partial'&&roll<f.base?'cover':'miss';
    if(weapon(u).magazine)u.ammo--;if(hit){target.hp-=f.hpDamage;target.guard-=f.guardDamage;target.alive=target.hp>0;}
    // What was learned and did something just now, for the picture to say.
    const knew=[],know=(who,skill)=>knew.push({id:who.id,skill});
    if(hit&&f.shrugs){target.shrugged=true;know(target,'shrug');}
    if(!hit&&u.guard>0&&knows(battle,target,'patterns')){u.guard=0;know(target,'patterns');}
    const quiet=!!weapon(u).magazine&&!u.shot&&knows(battle,u,'hold-fire');if(quiet){u.shot=true;know(u,'hold-fire');}
    if(!target.alive&&knows(battle,u,'quick-hands'))know(u,'quick-hands');
    events.push({type:'attack',id:u.id,target:target.id,hit,impact,forecast:f,down:!target.alive,...(quiet?{quiet}:{}),...(knew.length?{knew}:{})});
    log(`${u.label} → ${target.label}: ${hit?`${f.hpDamage} HP, ${f.guardDamage} guard`:impact==='cover'?'wall stopped the shot':'miss'} (${f.chance}%).`);finish();return true;
  }
  function shove(u,target,events){const f=shoveView(battle,u,target);if(!f.valid)return false;
    const other=units(battle).find(v=>v.id===f.other);target.cell=f.to;
    for(const [v,n] of [[target,f.hpDamage],[other,other?1:0]])if(v&&n){v.hp-=n;v.alive=v.hp>0;}
    delete target.held;if(f.hits==='water')target.wet=true;if(f.lost&&target.alive)target.lost=f.hits;
    events.push({type:'shove',id:u.id,target:target.id,view:f,down:!target.alive,otherDown:!!other&&!other.alive});
    log(`${u.label} shoves ${target.label}${f.hits==='water'?' into the water':f.into?` into the ${f.hits==='steps'?'cellar steps':f.hits}: ${f.hpDamage} HP`:f.hits==='wall'?' against something hard: 1 HP':f.hits==='person'?` into ${other.label}: 1 HP each`:` back to ${coordinate(f.to)}`}${knows(battle,u,'shoulder')&&!f.into?', and it hurts':''}.`);finish();return true;
  }
  function hold(u,target,events){const f=holdView(battle,u,target);if(!f.valid)return false;
    target.held=u.id;const knew=target.guard>0&&knows(battle,u,'hold-them-there')?[{id:u.id,skill:'hold-them-there'}]:null;if(knew)target.guard=0;if(!battle.moved.includes(u.id))battle.moved.push(u.id);
    events.push({type:'grab',id:u.id,target:target.id,...(knew?{knew}:{})});log(`${u.label} holds ${target.label}: he cannot step, and his guard is no use.`);return true;
  }
  function tellToGo(u,target,events){const f=goView(battle,u,target);if(!f.valid)return false;
    Object.assign(target,{alive:false,fled:true,evacuated:true,sent:true});const left=knows(battle,u,'split-the-difference');if(left)target.left=true;
    events.push({type:'go',id:u.id,target:target.id,...(left?{knew:[{id:u.id,skill:'split-the-difference'}]}:{})});log(`${u.label} tells ${target.label} to go, and he goes.`);finish();return true;
  }
  function throwing(u,target,events){const f=throwView(battle,u,target);if(!f.valid)return false;
    battle.loose=battle.loose.filter(c=>c!==f.thing);target.guard-=f.guardDamage;target.hp-=f.hpDamage;target.alive=target.hp>0;if(target.alive)target.halted=true;
    events.push({type:'throw',id:u.id,target:target.id,view:f,down:!target.alive,...(knows(battle,u,'everyone-knows')?{quiet:true,knew:[{id:u.id,skill:'everyone-knows'}]}:{})});
    log(`${u.label} throws something at ${target.label}: ${[f.hpDamage&&`${f.hpDamage} HP`,f.guardDamage&&`${f.guardDamage} guard`].filter(Boolean).join(', ')}${target.alive?', and it stops him where he is':''}.`);finish();return true;
  }
  function move(u,path,events){if(!path.length||!legalPath(battle,u,path))return false;u.cell=path.at(-1);events.push({type:'move',id:u.id,to:u.cell,path:[...path]});return true;}
  function enemyTurn(events){
    if(tramNow(battle)){const t=sweep(battle),called=id=>units(battle).find(v=>v.id===id).label;events.push({type:'tram',...t});
      log(t.waits?`The tram rings and waits: ${called(t.waits)} is on the rails.`:`The tram goes through.${t.jumps.length?` ${t.jumps.map(j=>called(j.id)).join(', ')} jump${t.jumps.length===1?'s':''} clear.`:''}`);loosen(battle);}
    for(const plan of battle.plans){if(battle.status!=='active')break;const u=battle.enemies.find(v=>v.id===plan.id),v=planView(battle,plan);
      if(!v.valid){if(u?.alive){log(`${u.label}: ${v.reason}; plan cancelled.`);events.push({type:'hold',id:u.id,reason:v.reason});}continue;}
      move(u,v.path,events);loosen(battle);
      if(v.type==='attack')attack(u,battle.players.find(t=>t.id===plan.target),events);
      if(plan.type==='reload'){u.ammo=u.maxAmmo;events.push({type:'reload',id:u.id});log(`${u.label} reloads.`);}
      if(plan.type==='hold'){events.push({type:'hold',id:u.id,reason:'Holds position'});log(`${u.label} holds position.`);}
    }
    const late=battle.players.filter(u=>u.alive&&u.lost).map(u=>u.id);for(const u of units(battle)){delete u.halted;delete u.lost;delete u.held;}
    if(battle.status==='active'){battle.round++;battle.acted=[...late];battle.moved=[...late];planRound(battle);log(`Round ${battle.round}: new enemy plans revealed.`);}
  }
  function command(type,value){
    if(battle.status!=='active')return {ok:false};const u=battle.players.find(v=>v.id===battle.selectedId);
    if(options.reject?.(type))return {ok:false};
    if(type==='select'){const next=battle.players.find(v=>v.id===value&&v.alive);if(!next)return {ok:false};battle.selectedId=value;return {ok:true};}
    const before=snapshot(),events=[],actionUsed=battle.acted.includes(u?.id);let ok=false;
    // A mission's free command belongs to the crew, not to one person's
    // action budget (Act I v4.74: the answer to the police).
    if(options.free?.includes(type)){if(!options.action(battle,u,type,value,events))return {ok:false};options.after?.(battle,type,events);finish();const record={type,value,actor:u?.id,before,after:snapshot(),events};history.push(record);return {ok:true,record};}
    const isAction=['attack','brace','item','reload',...(options.shove?['shove']:[]),...(battle.loose?['throw']:[]),...(options.hold?['hold','go']:[]),...(options.actions||[])].includes(type);
    if(isAction&&(!u?.alive||actionUsed))return {ok:false,message:'Action already used. Movement is separate.'};
    if(options.actions?.includes(type))ok=options.action(battle,u,type,value,events);
    else if(type==='move'&&u?.alive&&!battle.moved.includes(u.id)){const path=routes(battle,u).get(value);ok=!!path&&move(u,path,events);if(ok){battle.moved.push(u.id);log(`${u.label} moved to ${coordinate(value)}. ${actionUsed?'Action used.':'Action ready.'}`);}}
    else if(type==='attack')ok=attack(u,battle.enemies.find(v=>v.id===value),events);
    else if(type==='shove'&&options.shove)ok=shove(u,battle.enemies.find(v=>v.id===value),events);
    else if(type==='throw'&&battle.loose)ok=throwing(u,battle.enemies.find(v=>v.id===value),events);
    else if(type==='hold'&&options.hold)ok=hold(u,battle.enemies.find(v=>v.id===value),events);
    else if(type==='go'&&options.hold)ok=tellToGo(u,battle.enemies.find(v=>v.id===value),events);
    else if(type==='brace'){ok=true;u.guard=Math.min(4,u.guard+2);const by=knows(battle,u,'wall')?battle.players.filter(v=>v.alive&&v.id!==u.id&&v.guard<4&&distance(v.cell,u.cell)===1):[];for(const v of by)v.guard++;events.push({type:'brace',id:u.id,...(by.length?{knew:[{id:u.id,skill:'wall'}]}:{})});log(`${u.label} braces: guard ${u.guard}.${by.length?` ${by.map(v=>v.label).join(', ')}: 1 guard more.`:''}`);}
    else if(type==='reload'&&u.maxAmmo&&u.ammo<u.maxAmmo){u.ammo=u.maxAmmo;ok=true;events.push({type:'reload',id:u.id});log(`${u.label} reloads. Movement stays available.`);}
    else if(type==='item'&&u.itemIds.includes('training-bandage')&&u.hp<u.maxHp){u.hp=Math.min(u.maxHp,u.hp+2);u.itemIds=u.itemIds.slice(1);ok=true;events.push({type:'item',id:u.id});log(`${u.label} bandages +2 HP.`);}
    else if(type==='end'){enemyTurn(events);ok=true;}
    else if(type==='auto'){for(const actor of battle.players.filter(v=>v.alive)){if(battle.status!=='active')break;const p=choosePlan(battle,actor,{canMove:!battle.moved.includes(actor.id)});
      if(!battle.moved.includes(actor.id)&&move(actor,p.path,events))battle.moved.push(actor.id);
      if(!battle.acted.includes(actor.id)){if(p.type==='attack')attack(actor,battle.enemies.find(v=>v.id===p.target),events);else if(p.type==='reload'){actor.ammo=actor.maxAmmo;events.push({type:'reload',id:actor.id});}else{actor.guard=Math.min(4,actor.guard+2);events.push({type:'brace',id:actor.id});}battle.acted.push(actor.id);}}
      if(battle.status==='active')enemyTurn(events);ok=true;
    }else if(type==='withdraw'||type==='talk'&&battle.round>=2){battle.status='complete';battle.result=type==='withdraw'?'withdraw':'partial';ok=true;log(type==='withdraw'?(options.withdrawText||'Crew withdrew. No campaign cost.'):'Training truce.');}
    if(!ok)return {ok:false,message:'Unavailable: check route, range, ammo and action budget.'};
    // Quick hands keep the action; whoever is out of the way gets the step back.
    const did=events.find(e=>e.id===u?.id);
    if(isAction&&!(type==='attack'&&did?.down&&knows(battle,u,'quick-hands')))battle.acted.push(u.id);
    if(['attack','shove','throw'].includes(type)&&battle.moved.includes(u.id)&&knows(battle,u,'out-of-the-way')){battle.moved=battle.moved.filter(id=>id!==u.id);(did.knew??=[]).push({id:u.id,skill:'out-of-the-way'});}
    options.after?.(battle,type,events);finish();loosen(battle);
    if(options.replan?.(battle,type,events)&&battle.status==='active')planRound(battle);
    const record={type,value,actor:u?.id,before,after:snapshot(),events};history.push(record);return {ok:true,record};
  }
  planRound(battle);log('Move + Act in either order. Rust follows its announced route until blocked and never changes targets.');
  return {battle,data,mode,scenario,history,command,snapshot,shove:!!options.shove,hold:!!options.hold,result:()=>({schema_version:1,encounter:scenario,result:battle.result,training:true,campaign_effects:[],actions:history.map(({type,value})=>({type,value}))})};
}
