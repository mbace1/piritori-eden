// Whole-body poses, written for a 1.80 m person who faces +z with their right
// hand on -x. Metres and degrees; no drawing library, so Godot can read them.
//   h  hips x,y,z       hr hips yaw,pitch,roll    c chest    n head
//   l,r hands           le,re where the elbows point
//   lf,rf feet x,lift,z,yaw,pitch                w where the held thing points
const base={h:[0,.93,0],hr:[0,0,0],c:[0,0,0],n:[0,0,0],l:[.26,.92,.06],r:[-.26,.92,.06],le:[.6,-.2,-.8],re:[-.6,-.2,-.8],
  lf:[.12,0,.02,8,0],rf:[-.12,0,-.02,-8,0],w:[0,1,.2],two:0,lie:0};
const P=o=>({...base,...o});
const KEYS=['h','hr','c','n','l','r','le','re','lf','rf','w'];
// A recorded move (moves.js) carries whole turns instead of three angles, and
// says where each knee points. When either side of a blend is one, so is the blend.
const D=Math.PI/180;
const turnOf=(yaw,pitch,roll=0)=>{const [a,b,c]=[yaw,pitch,roll].map(v=>v*D/2),[cy,sy,cx,sx,cz,sz]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];return [cy*sx*cz+sy*cx*sz,sy*cx*cz-cy*sx*sz,cy*cx*sz-sy*sx*cz,cy*cx*cz+sy*sx*sz];};
const kneeOf=(f,side)=>[Math.sin(f[3]*D)+side*.12,0,Math.cos(f[3]*D)];
const TURNS=[['hq',p=>p.hq??turnOf(...p.hr)],['cq',p=>p.cq??turnOf(...p.c)],['nq',p=>p.nq??turnOf(...p.n)],['lfq',p=>p.lfq??turnOf(p.lf[3],p.lf[4])],['rfq',p=>p.rfq??turnOf(p.rf[3],p.rf[4])]];
const blendTurn=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,o=a.map((v,i)=>v*(1-t)+b[i]*t*s),n=Math.hypot(...o)||1;return o.map(v=>v/n);};
export function mix(a,b,t){
  const o={two:t<.5?a.two:b.two,lie:t<.5?a.lie:b.lie};for(const k of KEYS)o[k]=b[k].map((v,i)=>(a[k][i]??0)+(v-(a[k][i]??0))*t);
  if(a.hq||b.hq){for(const [k,of] of TURNS)o[k]=blendTurn(of(a),of(b),t);for(const [k,f,side] of [['lk','lf',1],['rk','rf',-1]]){const x=a[k]??kneeOf(a[f],side),y=b[k]??kneeOf(b[f],side);o[k]=y.map((v,i)=>x[i]+(v-x[i])*t);}}
  return o;
}

// A fighting stance: left foot forward, weight low, chest turned, chin down.
const stance={h:[-.02,.86,-.02],hr:[-28,4,0],c:[-34,12,0],n:[-6,6,0],lf:[.13,0,.21,6,0],rf:[-.17,0,-.21,-48,0]};
const GUARD={
  bat:P({...stance,r:[-.27,1.13,.06],l:[-.12,1.22,.17],re:[-.8,-.6,-.4],le:[.5,-.9,.1],w:[-.10,.92,-.34],two:1}),
  knife:P({...stance,c:[-20,16,0],r:[-.20,1.10,.24],l:[.20,1.24,.30],re:[-.7,-.7,-.4],le:[.7,-.8,-.1],w:[.12,.35,.92]}),
  // One hand on it, up by the shoulder; the other one out in front.
  steel:P({...stance,r:[-.30,1.30,.02],l:[.14,1.24,.32],re:[-.8,-.6,-.4],le:[.6,-.9,.1],w:[-.12,.86,-.50]}),
  // A chain hangs: the hand is low and out, clear of the leg.
  chain:P({...stance,r:[-.40,1.10,.20],l:[.14,1.26,.32],re:[-.7,-.6,-.5],le:[.6,-.9,.1],w:[-.2,-.95,.2]}),
  fists:P({...stance,r:[-.13,1.34,.20],l:[.11,1.38,.36],re:[-.5,-1,-.1],le:[.5,-1,.1]}),
  gun:P({...stance,h:[-.02,.89,-.02],c:[-18,8,0],r:[-.17,1.02,.24],l:[.02,1.02,.26],re:[-.7,-.7,-.3],le:[.7,-.8,-.1],w:[.10,.75,.62]}),
};
const g=(kind,o)=>P({...GUARD[kind],...o});
// Each action is a few whole poses in time. `e` is how the body gets there:
// 'in' gathers speed (a swing), 'out' settles, 's' eases both ways.
const ACT={
  strike:{
    bat:[[0,GUARD.bat],
      [.34,g('bat',{h:[-.09,.84,-.10],hr:[-52,2,0],c:[-82,4,-6],n:[-4,4,0],r:[-.34,1.42,-.24],l:[-.20,1.44,-.06],re:[-.9,.1,-.5],le:[.2,-.9,.5],lf:[.12,.05,.20,4,6],w:[-.30,.72,-.62]}),'s'],
      [.44,g('bat',{h:[.03,.82,.20],hr:[4,10,0],c:[6,16,4],n:[0,6,0],r:[-.10,1.30,.50],l:[.00,1.27,.46],re:[-.9,-.2,.0],le:[.7,-.7,0],lf:[.13,0,.46,8,0],rf:[-.16,.02,-.20,-30,22],w:[.12,.18,.97]}),'in'],
      [.58,g('bat',{h:[.05,.81,.22],hr:[26,10,0],c:[62,14,6],n:[10,8,0],r:[.28,1.16,.38],l:[.34,1.18,.24],re:[-.4,-.4,.8],le:[.9,-.5,-.2],lf:[.13,0,.46,8,0],rf:[-.16,.03,-.18,-16,30],w:[.88,.05,-.40]}),'out'],
      [.72,g('bat',{h:[.03,.83,.14],hr:[12,8,0],c:[36,12,4],r:[.16,1.12,.34],l:[.24,1.16,.24],lf:[.13,0,.40,8,0],rf:[-.16,0,-.20,-30,10],w:[.70,.50,-.10]}),'s'],
      [1,GUARD.bat,'s']],
    knife:[[0,GUARD.knife],
      [.30,g('knife',{h:[-.06,.82,-.10],hr:[-44,4,0],c:[-56,18,0],r:[-.30,1.02,-.12],l:[.16,1.30,.36],w:[.10,.10,.99]}),'s'],
      [.42,g('knife',{h:[.02,.80,.24],hr:[6,12,0],c:[30,20,0],r:[-.02,1.12,.62],l:[.30,1.20,.02],lf:[.12,0,.50,6,0],rf:[-.16,.02,-.18,-30,24],w:[0,.06,1]}),'in'],
      [.55,g('knife',{h:[.02,.80,.24],hr:[6,12,0],c:[30,20,0],r:[-.02,1.14,.60],l:[.30,1.20,.02],lf:[.12,0,.50,6,0],rf:[-.16,.02,-.18,-30,24],w:[0,.14,.98]}),'out'],
      [1,GUARD.knife,'s']],
    fists:[[0,GUARD.fists],
      [.32,g('fists',{h:[-.07,.83,-.10],hr:[-48,4,0],c:[-66,10,0],r:[-.26,1.32,-.06],l:[.12,1.40,.32]}),'s'],
      [.43,g('fists',{h:[.03,.83,.20],hr:[8,8,0],c:[40,10,0],n:[4,6,0],r:[.02,1.46,.62],l:[.20,1.30,.12],lf:[.13,0,.44,6,0],rf:[-.16,.02,-.18,-24,26]}),'in'],
      [.56,g('fists',{h:[.04,.82,.21],hr:[16,8,0],c:[54,12,0],r:[.12,1.40,.52],l:[.22,1.28,.10],lf:[.13,0,.44,6,0],rf:[-.16,.02,-.18,-20,28]}),'out'],
      [1,GUARD.fists,'s']],
  },
  brace:[[0,GUARD.fists],[.18,P({h:[-.02,.80,-.08],hr:[-20,8,0],c:[-14,26,0],n:[0,18,0],r:[-.12,1.44,.28],l:[.12,1.42,.30],re:[-.6,-1,.2],le:[.6,-1,.2],lf:[.15,0,.20,8,0],rf:[-.18,0,-.24,-40,0],w:[.70,.70,.05]}),'out'],[1,P({h:[-.02,.81,-.07],hr:[-20,8,0],c:[-14,24,0],n:[0,16,0],r:[-.12,1.43,.27],l:[.12,1.41,.29],re:[-.6,-1,.2],le:[.6,-1,.2],lf:[.15,0,.20,8,0],rf:[-.18,0,-.24,-40,0],w:[.70,.70,.05]}),'s']],
  // Struck across the head and shoulder: head first, then chest, then feet.
  hit:[[0,null],[.12,P({h:[.03,.85,-.10],hr:[-8,-6,4],c:[34,-16,14],n:[62,-14,18],r:[-.34,1.16,.10],l:[.36,1.24,.16],lf:[.13,0,.18,6,0],rf:[-.16,0,-.22,-40,0],w:[-.4,.8,.3]}),'in'],
    [.40,P({h:[.05,.80,-.24],hr:[4,10,6],c:[26,18,12],n:[34,24,10],r:[-.30,1.02,.12],l:[.20,1.30,.20],lf:[.14,0,.02,10,0],rf:[-.18,0,-.46,-34,0],w:[-.4,.6,.5]}),'out'],[1,null,'s']],
  down:[[0,null],
    [.16,P({h:[.04,.84,-.14],hr:[6,-10,6],c:[30,-24,12],n:[46,-26,14],r:[-.42,1.20,.02],l:[.44,1.26,.06],lf:[.13,0,.16,6,0],rf:[-.16,0,-.24,-34,0]}),'in'],
    [.46,P({h:[.04,.46,-.34],hr:[8,-26,4],c:[22,-30,8],n:[28,-2,8],r:[-.44,.66,-.44],l:[.42,.74,-.26],re:[-.6,.2,-.6],le:[.6,.2,-.6],lf:[.18,0,.26,18,-8],rf:[-.20,0,.12,-24,0]}),'in'],
    [.68,P({h:[.02,.15,-.32],hr:[8,-72,4],c:[14,-74,6],n:[14,-58,8],r:[-.56,.12,-.62],l:[.50,.18,-.52],re:[-.6,.3,-.2],le:[.6,.3,-.2],lf:[.20,.02,.44,24,-30],rf:[-.22,0,.18,-22,-6]}),'in'],
    [1,P({h:[.02,.12,-.30],hr:[10,-86,4],c:[14,-88,6],n:[34,-84,8],r:[-.58,.06,-.56],l:[.30,.22,-.40],re:[-.6,.3,-.2],le:[.8,.1,-.2],lf:[.20,.02,.52,30,-58],rf:[-.20,0,.20,-20,-10]}),'out']],
};
// Struck somewhere else than across the head: `hurt` says where (ways.js).
ACT.hurt={head:ACT.hit,
  // A fist: only the head goes, and it comes back angry.
  face:[[0,null],[.14,P({h:[.02,.86,-.08],hr:[-18,-2,2],c:[-4,-12,6],n:[26,-30,12],r:[-.26,1.18,.18],l:[.24,1.28,.24],lf:[.13,0,.20,6,0],rf:[-.17,0,-.24,-44,0],w:[-.2,.9,.2]}),'in'],[.42,P({h:[.02,.85,-.14],hr:[-14,2,2],c:[4,2,6],n:[20,-6,10],r:[-.24,1.16,.20],l:[.18,1.40,.22],lf:[.13,0,.12,8,0],rf:[-.17,0,-.36,-40,0],w:[-.2,.9,.2]}),'out'],[1,null,'s']],
  // In the ribs: folds round it sideways, the near elbow clamped down on the place.
  side:[[0,null],[.12,P({h:[-.10,.84,-.04],hr:[-2,4,-8],c:[10,10,-26],n:[8,6,-20],r:[-.50,1.10,.18],l:[.20,1.06,.14],le:[.9,-.3,-.2],lf:[.15,0,.18,6,0],rf:[-.20,0,-.20,-40,0],w:[-.6,.6,.3]}),'in'],[.42,P({h:[-.12,.78,-.10],hr:[2,10,-6],c:[18,24,-18],n:[10,14,-10],r:[-.44,1.02,.24],l:[.12,.98,.16],le:[.9,-.3,-.2],lf:[.14,0,.10,8,0],rf:[-.26,0,-.32,-36,0],w:[-.5,.6,.4]}),'out'],[1,null,'s']],
  // In the stomach: the middle goes back, everything else goes forward over it.
  gut:[[0,null],[.12,P({h:[0,.80,-.20],hr:[-6,18,0],c:[-4,44,0],n:[-2,30,0],r:[-.18,.98,.34],l:[.18,1.00,.36],re:[-.8,-.3,-.2],le:[.8,-.3,-.2],lf:[.13,0,.22,6,0],rf:[-.17,.02,-.22,-34,14],w:[-.3,.4,.8]}),'in'],[.44,P({h:[.02,.76,-.26],hr:[-4,20,0],c:[4,46,2],n:[0,22,4],r:[-.08,.92,.22],l:[.08,.96,.22],re:[-.9,-.2,-.1],le:[.9,-.2,-.1],lf:[.14,0,.12,8,0],rf:[-.18,0,-.36,-36,0],w:[-.3,.4,.8]}),'out'],[1,null,'s']]};
// Out of the way: the weight drops back and the head leaves the line.
ACT.dodge=[[0,null],[.22,P({h:[.14,.80,-.20],hr:[-6,-8,-8],c:[18,-20,-20],n:[-6,-2,-14],r:[-.26,1.22,.16],l:[.22,1.26,.16],re:[-.7,-.8,0],le:[.7,-.8,0],lf:[.16,0,.10,12,0],rf:[-.10,0,-.40,-30,8]}),'out'],[.55,P({h:[.14,.80,-.20],hr:[-6,-8,-8],c:[14,-16,-18],n:[-4,0,-12],r:[-.24,1.24,.18],l:[.20,1.28,.18],re:[-.7,-.8,0],le:[.7,-.8,0],lf:[.16,0,.10,12,0],rf:[-.10,0,-.40,-30,8]}),'s'],[1,null,'s']];
ACT.rise=[[0,ACT.down.at(-1)[1]],[.34,ACT.down[2][1],'s'],[.62,P({h:[.02,.62,-.10],hr:[10,34,0],c:[10,44,0],n:[6,20,0],l:[.24,.70,.24],r:[-.24,.62,.22],lf:[.14,0,.20,8,0],rf:[-.17,0,-.24,-24,20]}),'s'],[1,null,'s']];
ACT.item=[[0,null],[.2,P({h:[0,.62,-.04],hr:[-6,14,0],c:[0,34,0],n:[0,30,0],r:[-.10,.78,.34],l:[.10,.80,.36],lf:[.16,0,.22,8,0],rf:[-.16,.02,-.26,-10,42]}),'s'],[.8,P({h:[0,.62,-.04],hr:[-6,14,0],c:[4,36,0],n:[4,32,0],r:[-.06,.84,.32],l:[.12,.76,.38],lf:[.16,0,.22,8,0],rf:[-.16,.02,-.26,-10,42]}),'s'],[1,null,'s']];
ACT.talk=[[0,null],[.3,P({h:[0,.92,0],c:[-6,2,0],r:[-.34,1.20,.30],l:[.24,.95,.08]}),'s'],[.7,P({h:[0,.92,0],c:[6,2,0],r:[-.30,1.28,.34],l:[.24,.95,.08]}),'s'],[1,null,'s']];
// A thing goes from hand to hand: the right hand out in front, low and close,
// the eyes on it, and back again.
const REACH=P({h:[0,.925,.02],hr:[4,2,0],c:[10,6,0],n:[4,20,0],r:[-.03,1.08,.46],l:[.25,.93,.06],re:[-.5,-.9,-.3],lf:[.13,0,.08,14,0],rf:[-.13,0,-.05,-18,0],w:[-.1,-.95,.28]});
ACT.give=[[0,null],[.32,REACH,'s'],[.66,REACH],[1,null,'s']];
// Both hands flat against somebody and the weight behind them; a bat goes across.
const COCK={h:[-.04,.80,-.14],hr:[-16,8,0],c:[-10,18,0],n:[0,6,0],r:[-.16,1.24,.20],l:[.16,1.24,.22],re:[-.8,-.8,-.2],le:[.8,-.8,-.2]};
const PUSH={h:[.01,.80,.22],hr:[-4,16,0],c:[2,24,0],n:[0,0,0],r:[-.15,1.34,.60],l:[.15,1.34,.60],re:[-.8,-.7,-.1],le:[.8,-.7,-.1],lf:[.13,0,.48,6,0],rf:[-.16,.03,-.26,-22,32]};
const pushing=(kind,w,two=0)=>[[0,GUARD[kind]],[.28,P({...stance,...COCK,w,two}),'s'],[.44,P({...stance,...PUSH,w,two}),'in'],[.62,P({...stance,...PUSH,h:[.02,.80,.24],w,two}),'out'],[1,GUARD[kind],'s']];
ACT.shove={bat:pushing('bat',[.98,.16,.05],1),knife:pushing('knife',[.35,.90,-.10]),fists:pushing('fists',[0,1,.2]),gun:pushing('gun',[.30,.92,-.10])};
// Whoever is shoved: folded over the hands, then arms out, one foot after the other.
ACT.stagger=[[0,null],[.16,P({h:[0,.84,-.16],hr:[0,14,0],c:[4,34,0],n:[4,30,0],r:[-.30,1.06,.44],l:[.30,1.10,.44],re:[-.8,-.3,.1],le:[.8,-.3,.1],lf:[.13,0,.24,6,0],rf:[-.16,.06,-.22,-24,20],w:[-.3,.5,.8]}),'out'],
  [.46,P({h:[.03,.84,-.20],hr:[-10,-10,4],c:[-16,-14,8],n:[-6,8,4],r:[-.52,1.22,.10],l:[.50,1.30,.14],re:[-.6,-.6,-.3],le:[.6,-.6,-.3],lf:[.15,.09,.10,10,-14],rf:[-.18,0,-.52,-34,0],w:[-.7,.6,.3]}),'s'],
  [.74,P({h:[-.02,.82,-.12],hr:[-20,4,0],c:[-24,14,2],n:[-4,8,0],r:[-.40,1.08,.20],l:[.36,1.20,.26],lf:[.13,0,.16,6,0],rf:[-.17,0,-.34,-40,0],w:[-.4,.8,.2]}),'out'],[1,null,'s']];
// A fistful of coat (v4.151): the left hand has him by the collar at arm's length,
// the right keeps what it was holding, low and back. It stays like this until
// somebody lets go, so both of these end where they are held.
const GRIP={...stance,h:[.02,.84,.10],hr:[-20,8,0],c:[-24,10,-4],n:[4,2,0],l:[.05,1.36,.56],le:[.8,-.6,-.1],lf:[.13,0,.36,4,0],rf:[-.18,0,-.28,-44,8]};
const taking=(kind,r,re,w)=>[[0,GUARD[kind]],[.30,P({...stance,...COCK,r,re,l:[.10,1.26,.24],w,two:0}),'s'],[.52,P({...GRIP,h:[.02,.84,.16],l:[.05,1.36,.62],r,re,w,two:0}),'in'],[1,P({...GRIP,r,re,w,two:0}),'out']];
ACT.grab={bat:taking('bat',[-.38,1.04,-.04],[-.8,-.3,-.5],[-.30,.90,-.35]),knife:taking('knife',[-.30,1.02,.06],[-.8,-.5,-.4],[.1,.45,.88]),fists:taking('fists',[-.24,1.24,.02],[-.8,-.6,-.3],[0,1,.2]),gun:taking('gun',[-.28,1.00,.10],[-.8,-.5,-.4],[.05,.35,.93])};
// And whoever is held: pulled up and off balance, a hand on the wrist that has him.
ACT.held=[[0,null],[.40,null],[.52,P({h:[0,.88,.06],hr:[-10,-4,0],c:[-14,16,4],n:[0,-14,0],r:[-.34,1.10,.18],l:[.24,1.18,.34],re:[-.8,-.5,-.2],le:[.8,-.5,-.1],lf:[.12,.03,.14,8,8],rf:[-.16,0,-.20,-34,14],w:[-.3,.8,.4]}),'in'],
  [1,P({h:[.01,.87,-.06],hr:[-14,-6,2],c:[-16,-6,6],n:[-10,-6,4],r:[-.36,1.06,.12],l:[.02,1.27,.36],re:[-.8,-.5,-.3],le:[.9,-.6,0],lf:[.15,0,.20,8,0],rf:[-.18,0,-.32,-38,6],w:[-.35,.85,.25]}),'out']];
// He has had enough: both hands up and open in front of him, and a step back.
ACT.yield=[[0,null],[.26,P({h:[0,.90,-.10],hr:[-6,-4,0],c:[-6,-2,0],n:[-4,4,0],r:[-.26,1.30,.30],l:[.26,1.30,.30],re:[-.8,-.8,0],le:[.8,-.8,0],lf:[.13,.05,.12,10,-8],rf:[-.15,0,-.22,-20,0],w:[-.6,.6,.3]}),'out'],[.70,P({h:[0,.91,-.06],hr:[-4,-2,0],c:[-4,0,0],n:[4,10,2],r:[-.27,1.33,.27],l:[.27,1.33,.27],re:[-.8,-.8,0],le:[.8,-.8,0],lf:[.13,0,-.02,12,0],rf:[-.15,0,-.22,-20,0],w:[-.6,.6,.3]}),'s'],[1,null,'s']];
// The way out, pointed at: the arm goes from him to the street and stays there a moment.
const way=(r,o={})=>P({h:[0,.92,.02],hr:[-6,2,0],c:[-10,4,0],n:[0,4,0],l:[.25,.94,.05],r,re:[-.6,-.8,-.1],lf:[.13,0,.12,8,0],rf:[-.14,0,-.10,-20,0],w:[-.2,-.9,.3],...o});
ACT.tell=[[0,null],[.18,way([-.12,1.40,.44],{n:[0,6,0]}),'s'],[.34,way([-.12,1.42,.50],{n:[0,8,0]}),'s'],[.52,way([-.60,1.46,.20],{c:[-30,2,-3],n:[-14,2,0]}),'in'],[.84,way([-.60,1.48,.20],{c:[-30,2,-3],n:[-4,4,0]}),'s'],[1,null,'s']];
// Something off the top of whatever is beside you, up over the head and away:
// both hands on it from .20 to .60 (blow.js lets it go there).
ACT.throw=[[0,null],[.20,P({...stance,h:[0,.88,.06],hr:[0,8,0],c:[0,16,0],n:[0,8,0],r:[-.17,1.38,.50],l:[.17,1.38,.50],re:[-.9,-.5,0],le:[.9,-.5,0]}),'s'],[.44,P({...stance,h:[0,.84,-.10],hr:[-6,-10,0],c:[-8,-22,0],n:[0,-4,0],r:[-.17,1.84,.02],l:[.17,1.84,.02],re:[-1,.1,.4],le:[1,.1,.4],lf:[.13,.05,.30,6,-10],rf:[-.17,0,-.26,-40,0]}),'s'],
  [.52,P({...stance,h:[0,.85,-.12],hr:[-6,-14,0],c:[-8,-28,0],n:[0,-6,0],r:[-.17,1.82,-.10],l:[.17,1.82,-.10],re:[-1,.1,.4],le:[1,.1,.4],lf:[.13,.07,.36,6,-14],rf:[-.17,0,-.28,-40,0]}),'s'],
  [.60,P({...stance,h:[0,.84,.12],hr:[0,14,0],c:[2,20,0],n:[0,0,0],r:[-.17,1.74,.46],l:[.17,1.74,.46],re:[-.9,.1,.2],le:[.9,.1,.2],lf:[.13,0,.44,6,0],rf:[-.17,.03,-.26,-24,30]}),'in'],[.72,P({...stance,h:[0,.80,.20],hr:[0,22,0],c:[4,38,0],n:[0,4,0],r:[-.20,1.10,.58],l:[.20,1.10,.58],lf:[.13,0,.46,6,0],rf:[-.17,.06,-.24,-20,40]}),'out'],[1,null,'s']];
const AIM=P({...stance,h:[-.02,.88,.02],hr:[-34,4,0],c:[-30,6,0],n:[-2,4,0],r:[-.06,1.42,.54],l:[.03,1.38,.46],re:[-.8,-.7,0],le:[.8,-.8,0],w:[0,.98,-.16],two:0});
ACT.grip=[[0,AIM],[1,AIM]];
ACT.shoot=[[0,AIM],[.34,AIM],[.39,P({...AIM,c:[-33,1,0],n:[-4,0,0],r:[-.06,1.49,.47],l:[.03,1.44,.40],w:[0,.90,-.46]}),'in'],[.62,AIM,'out'],[1,AIM]];
ACT.reload=[[0,AIM],[.25,P({...AIM,r:[-.14,1.16,.28],l:[.06,1.00,.20],n:[-4,24,0],w:[.2,.9,.3]}),'s'],[.6,P({...AIM,r:[-.14,1.16,.28],l:[-.08,1.10,.28],n:[-4,24,0],w:[.2,.9,.3]}),'s'],[1,GUARD.gun,'s']];
// How somebody stands when it is over (v4.153): `a.rest` says which. A hand on
// the ribs; hands on the knees, getting the breath back; and two together, the
// one who cannot walk alone (`lean`) on the left of the one who has him (`bear`).
const REST={
  hurt:P({h:[.04,.90,-.02],hr:[-4,4,-4],c:[-2,15,6],n:[4,16,0],r:[.12,1.07,.19],l:[.27,.93,.05],re:[-.8,-.5,.3],lf:[.14,0,.03,12,0],rf:[-.13,0,.08,-14,0]}),
  spent:P({h:[0,.82,-.20],hr:[0,30,0],c:[0,52,0],n:[0,24,0],r:[-.18,.60,.17],l:[.18,.60,.17],re:[-.9,.1,-.2],le:[.9,.1,-.2],lf:[.17,0,.05,14,0],rf:[-.17,0,.00,-14,0]}),
  lean:P({h:[-.05,.87,-.01],hr:[4,6,-5],c:[4,18,-10],n:[8,32,-12],r:[-.58,1.50,-.02],l:[.20,.94,.12],re:[-.1,.5,-1],le:[.6,-.3,-.7],lf:[.10,.03,-.06,14,18],rf:[-.13,0,.06,-6,0]}),
  bear:P({h:[.02,.91,0],hr:[0,4,2],c:[-4,8,4],n:[10,4,0],r:[-.17,1.40,.14],l:[.42,1.00,-.13],re:[-.7,-.9,0],le:[.4,-.5,-1],lf:[.13,0,.10,8,0],rf:[-.16,0,-.08,-14,0]}),
};
export const POSES={GUARD,ACT,REST};

const ease={in:t=>t*t,out:t=>1-(1-t)*(1-t),s:t=>t*t*(3-2*t)};
function walk(a){
  // One stride covers what the feet cover, so nothing slides: the planted
  // foot moves back at exactly the speed the body moves forward.
  const run=a.walkSpeed>1.7,stride=run?1.55:1.15,phase=((a.elapsed*a.walkSpeed/stride)%1+1)%1,G=GUARD[a.kind],o=P({w:G.w,two:0});
  const foot=(p,x)=>{const duty=run?.40:.58,half=stride*duty/2;if(p<duty){const k=p/duty;return [x,0,half-2*half*k,x>0?6:-6,k>.7?(k-.7)*90:-14*(1-Math.min(1,k*5))];}const k=(p-duty)/(1-duty),e=k*k*(3-2*k);return [x,Math.sin(Math.PI*k)*(run?.26:.13),-half+2*half*e,x>0?6:-6,(run?46:28)*(1-k)-16*k];};
  o.lf=foot(phase,.09);o.rf=foot((phase+.5)%1,-.09);
  const s=Math.sin(phase*Math.PI*2),c2=Math.cos(phase*Math.PI*4);
  o.h=[s*.018,(run?.87:.905)-c2*(run?.03:.018),0];o.hr=[Math.cos(phase*Math.PI*2)*9,run?10:4,s*2];o.c=[-Math.cos(phase*Math.PI*2)*12,run?18:8,0];o.n=[0,run?4:2,0];
  const sw=Math.cos(phase*Math.PI*2)*(run?.26:.17);
  o.l=[.23,run?1.12:.98,.10-sw];o.le=[.5,-.4,-1];o.re=[-.5,-.4,-1];
  o.r=a.kind==='bat'?[-.25,run?1.06:.98,.08+sw*.6]:[-.23,run?1.12:.98,.10+sw];
  if(a.kind==='bat')o.w=[-.05,.55,.80];
  if(a.rest){const q=REST[a.rest];for(const k of ['c','n','l','r','le','re'])o[k]=q[k];o.h=[o.h[0]+q.h[0]*.5,o.h[1]-(a.rest==='bear'?0:.03),0];}
  return o;
}
export function sample(a){
  const guard=GUARD[a.grip??a.kind],breath=Math.sin(a.time*1.9),sway=Math.sin(a.time*.83);
  const calm=a.calm,rest=REST[a.rest];
  let idle=rest?P({...rest,h:[rest.h[0]+sway*.008,rest.h[1]+breath*(a.rest==='spent'?.012:.004),rest.h[2]],c:[rest.c[0],rest.c[1]+breath*(a.rest==='spent'?2.6:1.2),rest.c[2]],n:[rest.n[0]+sway*3,rest.n[1],rest.n[2]]}):calm?P({h:[sway*.012,.925,0],hr:[-6,0,0],c:[-4+sway*2,2+breath*.6,0],n:[sway*8,2,0],lf:[.13,0,.05,14,0],rf:[-.13,0,-.03,-18,0],w:[-.1,-.95,.28]}):
    P({...guard,h:[guard.h[0]+sway*.016,guard.h[1]+breath*.008,guard.h[2]],c:[guard.c[0]+sway*2.5,guard.c[1]+breath*1.2,0],r:[guard.r[0],guard.r[1]+breath*.012,guard.r[2]],l:[guard.l[0],guard.l[1]+breath*.012,guard.l[2]]});
  if(a.coverBlend>.001){const k=a.coverBlend*(1-a.peek),low=P({...idle,h:[-.02,.60,-.06],hr:[-24,18,0],c:[-20,30,0],n:[0,-2,0],r:[-.20,.92,.26],l:[.14,.98,.30],lf:[.16,0,.20,10,0],rf:[-.17,.03,-.28,-20,38]});idle=mix(idle,low,k);}
  if(a.mode==='idle')return idle;
  if(a.mode==='walk')return walk(a);
  let keys=a.mode==='hit'?ACT.hurt[a.hurt]??ACT.hit:ACT[a.mode];if(!keys)return idle;if(!Array.isArray(keys))keys=keys[a.kind]||keys.fists;
  const t=Math.min(1,a.elapsed/a.duration);let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;
  const [t0,p0]=keys[i],[t1,p1,e='s']=keys[i+1],k=Math.max(0,Math.min(1,(t-t0)/(t1-t0)));
  return mix(p0||idle,p1||idle,ease[e](k));
}
