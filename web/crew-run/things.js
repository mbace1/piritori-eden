// The things that stand in a place, made of a few plain shapes each and drawn
// by the ink line of night3d/grade.js. What they are comes from the project's
// own drawings of the places (art/v3/scenes/): the kegs and the crates are the
// service yard's, the kiosk, the telephone box and the bollards the square's,
// the bench and the brick block the park's.
//
// `T` is three.js, lent by whoever calls, so test/things.mjs can build every
// one of them in bare node. Everything of one kind in a place is one mesh.
const TINT={wood:0x8a6844,woodDark:0x66492f,tar:0x453628,steel:0xa3acae,steelDark:0x4d565a,iron:0x23292d,stone:0x8a8f8c,granite:0x8d7f76,brick:0x8a4a36,
  cream:0xd2c6a4,paper:0xc9bd98,red:0xb23a2c,white:0xd9d4c4,yellow:0xd8a02c,green:0x3f6b52,teal:0x35646a,blue:0x3a5878,grey:0x6d7570,sand:0x9a8156,sack:0x9c927c,rubber:0x1c1f22,glass:0x1d2c36,leaf:0x54603a,rust:0x7d4a2c,ochre:0xa8752a};
const seeded=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;

/** Ground each thing takes up, [x0,x1,z0,z1] in its own frame, and how tall it
 *  is. A `hard` one fills a square and stops a shot; a `low` one stands on the
 *  line between two squares, 1.2 m of it along x. */
export const THINGS={
  kegs:{hard:true,foot:[-.45,.45,-.45,.45],high:1.16},crates:{hard:true,foot:[-.48,.48,-.48,.48],high:1.34},spool:{hard:true,foot:[-.45,.45,-.58,.58],high:1.16},
  cabinet:{hard:true,foot:[-.50,.50,-.48,.55],high:1.50},sandbag:{hard:true,foot:[-.52,.52,-.52,.52],high:1.22},fridge:{hard:true,foot:[-.52,.56,-.40,.40],high:1.46},
  podium:{hard:true,foot:[-.52,.52,-.52,.52],high:1.42},trough:{hard:true,foot:[-.52,.52,-.52,.52],high:1.40},
  logs:{low:true,foot:[-.60,.60,-.21,.21],high:.80},pallet:{low:true,foot:[-.60,.60,-.22,.22],high:.84},barrier:{low:true,foot:[-.60,.60,-.24,.24],high:1.12},sleepers:{low:true,foot:[-.61,.61,-.26,.26],high:.86},seat:{low:true,foot:[-.61,.61,-.32,.30],high:.90},
  tyres:{foot:[-.40,.45,-.40,.40],high:1.08},barrels:{foot:[-.62,.62,-.36,.36],high:.92},bollard:{foot:[-.13,.13,-.13,.13],high:.86},
  tug:{foot:[-5.52,5.52,-1.9,1.9],high:5.0},car:{foot:[-1.95,1.95,-.84,.84],high:1.40},kiosk:{foot:[-1.25,1.25,-.80,.95],high:2.95},booth:{foot:[-.48,.48,-.48,.48],high:2.42},
};

export function createThings(T){
  const flat=g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');return n;};
  /** One thing as geometry: {dull,metal,lit}, each with its paint per corner. */
  function make(name,seed=1){
    const bins={dull:[],metal:[],lit:[]},rnd=seeded(seed*9176+name.length*131);
    const add=(kind,color,g,at,turn=[0,0,0])=>{
      const e=new T.Euler(...turn),n=flat(g),c=new T.Color(TINT[color]??color).multiplyScalar(kind==='lit'?1:.88+rnd()*.24),a=new Float32Array(n.attributes.position.count*3);
      for(let i=0;i<a.length;i+=3)a.set([c.r,c.g,c.b],i);
      n.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(e),new T.Vector3(1,1,1)));n.setAttribute('color',new T.BufferAttribute(a,3));bins[kind].push(n);};
    const box=(kind,color,x,y,z,w,h,d,turn)=>add(kind,color,new T.BoxGeometry(w,h,d),[x,y,z],turn);
    const can=(kind,color,x,y,z,r,h,{top=r,seg=14,turn}={})=>add(kind,color,new T.CylinderGeometry(top,r,h,seg),[x,y,z],turn);
    const LIE=[0,0,Math.PI/2],AWAY=[Math.PI/2,0,0];
    const side=(kind,color,points,depth,x=0,y=0,z=0)=>{const s=new T.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);add(kind,color,g,[x,y,z]);};
    /** Light it as one soft skin instead of facet by facet. */
    const round=g=>{g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,sum=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<p.count;i++){const v=sum.get(key(i))??sum.set(key(i),new T.Vector3()).get(key(i));v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);}for(let i=0;i<p.count;i++){const v=sum.get(key(i)).clone().normalize();n.setXYZ(i,v.x,v.y,v.z);}};
    /** Something soft and lumpy: a ball nobody made round. */
    const lump=(kind,color,x,y,z,r,{flat:low=1,rough=.3}={})=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,by=new Map();for(let i=0;i<p.count;i++){const k=[0,1,2].map(a=>p.getComponent(i,a).toFixed(3)).join(),m=by.get(k)??by.set(k,1-rough/2+rnd()*rough).get(k);p.setXYZ(i,p.getX(i)*m,p.getY(i)*m*low,p.getZ(i)*m);}round(g);add(kind,color,g,[x,y,z],[0,rnd()*3,0]);};
    const beer=(x,y,z,color,lying=false)=>can('metal',color,x,y+(lying?.033:.06),z,.033,.12,{seg:8,turn:lying?[Math.PI/2,0,rnd()*3]:undefined});

    const keg=(x,y,z)=>{can('metal','steel',x,y+.27,z,.195,.50);for(const h of [.17,.37])can('metal','steel',x,y+h,z,.212,.045);can('metal','steel',x,y+.545,z,.185,.05);can('metal','steelDark',x,y+.572,z,.150,.006);can('metal','steel',x,y+.58,z,.045,.03);};
    const crate=(x,y,z,s,h,turn)=>{
      const c=Math.cos(turn),n=Math.sin(turn),put=(color,a,b,d,w,k,l,tilt=0,about='z')=>box('dull',color,x+a*c+d*n,y+b,z-a*n+d*c,w,k,l,about==='z'?[0,turn,0]:[0,turn,0]);
      put('wood',0,h/2,0,s-.05,h-.03,s-.05);
      for(const a of [-1,1])for(const d of [-1,1])put('woodDark',a*(s/2-.035),h/2,d*(s/2-.035),.075,h,.075);
      for(const yy of [.04,h-.04]){for(const d of [-1,1])put('woodDark',0,yy,d*(s/2-.03),s,.08,.065);for(const a of [-1,1])put('woodDark',a*(s/2-.03),yy,0,.065,.08,s);}
      // The brace across each side.
      const len=Math.hypot(s-.14,h-.14),lean=Math.atan2(h-.14,s-.14);
      for(let k=0;k<4;k++){const t=turn+k*Math.PI/2,g=new T.BoxGeometry(len,.07,.035);g.rotateZ(k%2?lean:-lean);g.translate(0,h/2,s/2-.022);add('dull','woodDark',g,[x,y,z],[0,t,0]);}
      for(let i=1;i<4;i++)put('wood',-s/2+i*s/4,h+.002,0,s/4-.02,.012,s-.10);
    };
    const poster=(color,x,y,z,w,h,turn,ink='iron')=>{const out=z<0?-1:1;box('dull',color,x,y,z,w,h,.008,[0,0,turn]);box('dull',ink,x,y+h*.24,z+out*.006,w*.74,h*.20,.004,[0,0,turn]);for(let i=0;i<3;i++)box('dull',ink,x-w*.04,y-h*(.04+i*.12),z+out*.006,w*(.62-i*.10),h*.035,.004,[0,0,turn]);};

    const wheel=(x,z)=>{can('dull','rubber',x,.30,z,.30,.17,{turn:AWAY,seg:16});can('metal','steelDark',x,.30,z+Math.sign(z)*.07,.17,.06,{turn:AWAY,seg:12});};

    ({
      kegs(){for(const x of [-.215,.215])for(const z of [-.215,.215])keg(x,0,z);keg(-.20,.575,-.17);keg(.215,.575,.03);},
      crates(){crate(0,0,0,.90,.80,.05);crate(-.06,.81,.03,.56,.50,.42);},
      spool(){for(const s of [-1,1]){can('dull','wood',s*.34,.57,0,.57,.07,{turn:LIE,seg:22});for(const z of [-.27,0,.27])box('dull','woodDark',s*.385,.57,z,.03,.92-Math.abs(z)*.9,.09);can('metal','iron',s*.40,.57,0,.07,.03,{turn:LIE,seg:10});}
        can('dull','rubber',0,.57,0,.42,.60,{turn:LIE,seg:20});for(let i=0;i<6;i++)can('dull','iron',-.25+i*.10,.57,0,.445,.055,{turn:LIE,seg:20});
        for(const z of [-.5,.5])box('dull','woodDark',0,.05,z,.86,.10,.12,[z*.7,0,0]);},
      cabinet(){box('dull','stone',0,.05,-.14,.96,.10,.56);box('dull','grey',0,.70,-.14,.94,1.20,.50);box('dull','steelDark',0,1.335,-.14,1.0,.07,.58);
        for(const s of [-1,1]){box('dull','grey',s*.23,.70,.118,.44,1.10,.02);box('dull','grey',s*.23,.70,-.398,.44,1.10,.02);box('metal','steelDark',s*.05,.72,.137,.03,.16,.03);}
        poster('paper',-.24,.84,.134,.30,.42,.04);poster('yellow',.25,.94,.134,.26,.34,-.07,'red');poster('white',.20,.55,.134,.28,.24,.05);poster('red',-.18,.80,-.414,.34,.46,-.05,'white');poster('paper',.24,.70,-.414,.30,.40,.06);
        // A rubbish sack somebody left against it.
        lump('metal','iron',.25,.16,.26,.25,{flat:.68,rough:.34});lump('metal','iron',-.10,.11,.33,.17,{flat:.66,rough:.4});beer(-.33,1.37,-.10,'blue');},
      sandbag(){const g=new T.BoxGeometry(.92,.92,.92,4,5,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.cos(y/.92*Math.PI)*.055,r=1-.10*Math.min(1,Math.abs(x*z)/.2116);p.setXYZ(i,(x+Math.sign(x)*k)*r,y,(z+Math.sign(z)*k)*r);}g.computeVertexNormals();add('dull','sack',g,[0,.46,0]);
        can('dull','sand',0,.98,0,.40,.20,{top:.05,seg:9});for(const x of [-1,1])for(const z of [-1,1]){box('dull','blue',x*.36,1.02,z*.40,.05,.30,.02,[0,0,x*.24]);}box('dull','blue',0,.60,.515,.42,.20,.012);
        box('dull','woodDark',0,.02,0,.98,.04,.98);},
      fridge(){box('dull','cream',-.20,.74,0,.62,1.40,.62);box('dull','cream',-.20,1.18,.325,.60,.48,.045);box('dull','cream',-.20,.49,.325,.60,.84,.045);box('metal','steelDark',.03,1.10,.365,.03,.24,.035);box('metal','steelDark',.03,.72,.365,.03,.28,.035);box('metal','steelDark',-.34,1.32,.352,.18,.05,.01);
        for(const x of [-.44,.04])for(const z of [-.24,.24])box('dull','iron',x,.02,z,.06,.04,.06);
        // The television on its box.
        box('dull','wood',.34,.21,.02,.38,.42,.50);box('dull','woodDark',.34,.63,.02,.40,.40,.44);box('dull','glass',.32,.65,.245,.28,.28,.02);for(const y of [.72,.62])can('metal','steel',.50,y,.245,.018,.02,{turn:AWAY,seg:8});box('metal','iron',.34,.97,-.02,.012,.30,.012,[0,0,.45]);},
      podium(){for(let i=0;i<12;i++){const w=i%2?.965:.975;box('dull',i%4===2?'rust':'brick',0,.064+i*.083,0,w,.070,w);}box('dull','stone',0,.52,0,.945,1.0,.945);box('dull','granite',0,1.065,0,1.04,.10,1.04);
        // What an evening on it leaves.
        beer(-.24,1.115,.16,'blue');beer(-.10,1.115,.28,'steel');beer(.26,1.115,-.12,'blue',true);box('dull','paper',.16,1.123,.20,.30,.016,.22,[0,.5,0]);can('dull','green',-.33,1.21,-.22,.038,.19,{seg:8});can('dull','green',-.33,1.345,-.22,.015,.09,{seg:6});},
      trough(){can('dull','stone',0,.29,0,.44,.58,{top:.50,seg:10});can('dull','granite',0,.60,0,.52,.055,{seg:10});can('dull','iron',0,.625,0,.44,.03,{seg:10});
        // A small juniper, clipped by nobody.
        [[.40,.34,.70],[.33,.34,.88],[.25,.32,1.05],[.16,.32,1.24]].forEach(([w,h,y],i)=>add('dull',i%2?'leaf':0x3f4c34,new T.ConeGeometry(w,h,9),[(rnd()-.5)*.03,y,(rnd()-.5)*.03],[0,i*.7,0]));beer(.36,.64,.24,'steel',true);},
      logs(){for(let r=0;r<5;r++)for(let i=0;i<8-(r%2);i++){const x=-.51+(r%2)*.073+i*.146,s=.066+rnd()*.010;add('dull',r%2?0x8a7355:0x6e5a44,new T.CylinderGeometry(s,s,.40,6,1,true),[x,.085+r*.132,0],[Math.PI/2,rnd()*2,0]);for(const z of [-1,1]){add('dull',r%2?0x8a7355:0x6e5a44,new T.CircleGeometry(s,6),[x,.085+r*.132,z*.200],[0,z>0?0:Math.PI,0]);add('dull',rnd()<.5?0xc9a472:0xb58c5c,new T.CircleGeometry(s*.8,6),[x,.085+r*.132,z*.206],[0,z>0?0:Math.PI,0]);}}
        for(const x of [-.585,.585])for(const z of [-.13,.13])box('dull','woodDark',x,.40,z,.05,.80,.06);},
      pallet(){for(const [z,lean,blue] of [[-.09,-.05,false],[.10,.07,true]]){const m=(a,b,d,w,h,l,color='wood')=>box('dull',color,a,.02+b*Math.cos(lean)-d*Math.sin(lean),z+b*Math.sin(lean)*-1+d,w,h,l,[-lean,0,0]);
        for(const y of [.06,.23,.40,.57,.74])m(0,y,.058,1.18,.125,.022);for(const y of [.06,.40,.74])m(0,y,-.058,1.18,.10,.022);for(const x of [-.52,0,.52]){m(x,.40,.034,.13,.80,.022,'woodDark');for(const y of [.06,.40,.74])m(x,y,-.012,.13,.10,.078,blue?'blue':'woodDark');}}},
      barrier(){for(const y of [.36,.74]){for(let i=0;i<7;i++)box('dull',i%2?'white':'red',-.505+i*.1685,y,0,.1685,.21,.035);}
        for(const x of [-.46,.46]){box('metal','steelDark',x,.46,-.03,.05,.92,.03);box('dull','rubber',x,.05,0,.16,.10,.46);}
        // The lamp on top: the one thing on a road at night that is meant to be seen.
        can('dull','iron',-.46,.94,0,.06,.05,{seg:10});can('lit','yellow',-.46,1.03,0,.085,.13,{seg:12});},
      sleepers(){[[0,.09,.12,.02],[0,.09,-.12,-.01],[.02,.27,.11,-.02],[-.01,.27,-.12,.02],[0,.45,0,.03]].forEach(([x,y,z,r])=>{box('dull','tar',x,y,z,1.18,.17,.225,[0,r,0]);for(const s of [-1,1])box('dull','woodDark',x+s*.592,y,z-s*r*.59,.006,.15,.20,[0,r,0]);});for(const x of [-.38,.38])box('metal','rust',x,.545,0,.14,.02,.20);
        // The rope off a boat.
        for(let i=0;i<3;i++)add('dull','sand',new T.TorusGeometry(.155-i*.012,.034,6,16),[.02,.575+i*.060,.0],[Math.PI/2,0,0]);},
      seat(){for(let n=0;n<4;n++)box('dull','wood',0,.45,-.13+n*.125,1.17,.045,.10);for(let n=0;n<3;n++)box('dull','wood',0,.61+n*.125,-.245-n*.018,1.17,.10,.04,[-.14,0,0]);
        for(const s of [-1,1]){box('metal','iron',s*.50,.22,.18,.05,.44,.05);box('metal','iron',s*.50,.22,-.17,.05,.44,.05);box('metal','iron',s*.50,.40,0,.05,.05,.46);box('metal','iron',s*.50,.66,-.285,.05,.48,.04,[-.14,0,0]);box('metal','iron',s*.50,.64,.02,.05,.04,.46);box('metal','iron',s*.50,.55,.22,.04,.20,.04);box('dull','stone',s*.50,.02,0,.12,.04,.54);}},
      tyres(){for(let i=0;i<4;i++)add('dull','rubber',new T.TorusGeometry(.235,.105,9,18),[(rnd()-.5)*.07,.115+i*.205,(rnd()-.5)*.07],[Math.PI/2,0,0]);add('dull','rubber',new T.TorusGeometry(.235,.105,9,18),[.10,.93,0],[Math.PI/2-.12,.12,0]);},
      barrels(){[[-.31,0,'blue'],[.31,.03,'rust']].forEach(([x,z,c])=>{can('metal',c,x,.44,z,.285,.86,{seg:16});for(const y of [.03,.30,.58,.86])can('metal',c,x,y,z,.30,.035,{seg:16});can('metal','iron',x,.884,z,.255,.01,{seg:16});can('metal','steel',x+.14,.90,z+.05,.04,.03,{seg:8});});},
      bollard(){can('metal','iron',0,.06,0,.13,.12,{seg:10});can('metal','iron',0,.42,0,.085,.66,{top:.072,seg:10});can('metal','iron',0,.74,0,.10,.04,{seg:10});add('metal','iron',new T.SphereGeometry(.085,10,8),[0,.79,0]);},
      car(){
        // A small saloon of the seventies, square and tired.
        side('dull','ochre',[[-1.88,.34],[1.90,.34],[1.92,.62],[1.84,.80],[.92,.86],[-1.12,.88],[-1.86,.82],[-1.92,.60]],1.50);
        side('dull','ochre',[[-1.16,.86],[.86,.86],[.30,1.34],[-.76,1.36]],1.30);
        side('dull','glass',[[-1.02,.90],[.72,.90],[.24,1.28],[-.70,1.30]],1.325);
        for(const x of [-.24,-.98,.70])box('dull','ochre',x,1.08,0,.05,.44,1.335,[0,0,x===-.24?0:x>0?.86:-.62]);
        for(const s of [-1,1]){box('metal','steel',1.93*s,.50,0,.07,.10,1.52);box('dull','iron',0,.36,s*.752,2.1,.07,.012);box('metal','steel',-.05,.70,s*.754,.16,.025,.02);box('metal','steel',-.92,.70,s*.754,.16,.025,.02);
          box('dull','iron',.36,.60,s*.752,.012,.46,.008);box('dull','iron',-.44,.60,s*.752,.012,.46,.008);box('dull','cream',1.915,.68,s*.54,.03,.15,.24);box('dull','red',-1.915,.68,s*.56,.03,.14,.24);
          for(const x of [-1.16,1.20])wheel(x,s*.70);}
        box('dull','iron',1.91,.67,0,.03,.12,.78);box('dull','white',1.97,.50,0,.01,.09,.40);box('dull','white',-1.97,.50,0,.01,.09,.40);},
      kiosk(){
        // Open late: a hatch with the light on, a shelf to eat at, a menu.
        box('dull','stone',0,.05,0,2.36,.10,1.5);box('dull','teal',0,.62,0,2.28,1.08,1.42);
        for(let i=0;i<9;i++)box('dull','teal',-1.02+i*.255,.62,.715,.22,1.02,.02);
        for(const x of [-1.10,1.10])for(const z of [-.67,.67])box('dull','cream',x,1.68,z,.10,1.12,.10);
        box('dull','teal',-.86,1.66,-.0,.03,1.0,1.30);box('dull','teal',0,1.66,-.69,2.1,1.0,.04);
        box('lit',0xffc27a,.0,1.70,.40,1.98,.90,.02);for(const x of [-.36,.36])box('dull','cream',x,1.68,.69,.05,1.04,.06);
        // Bottles and somebody's shelf, dark against the light.
        for(let i=0;i<9;i++)box('dull','iron',-.86+i*.21,1.40+.03*(i%3),.46,.07,.24+.06*(i%3),.05);box('dull','woodDark',0,1.86,.46,1.9,.03,.08);for(let i=0;i<7;i++)box('dull',i%2?'red':'woodDark',-.72+i*.24,1.95,.47,.12,.14,.05);
        box('dull','wood',0,1.20,.84,2.2,.05,.30);for(const x of [-.9,.9])box('metal','iron',x,1.09,.80,.04,.20,.18);
        box('lit',0xffb45c,1.165,1.66,.05,.02,.84,.80);box('dull','cream',1.18,1.66,.05,.03,.88,.04);
        box('dull','red',0,2.30,.0,2.52,.10,1.66);box('dull','cream',0,2.24,.86,2.52,.18,.05);
        side('dull','steelDark',[[-1.26,2.35],[1.26,2.35],[.60,2.78],[-.60,2.78]],1.62);
        poster('paper',-.72,.70,.735,.36,.50,.02);poster('yellow',.62,.74,.735,.42,.40,-.03,'red');can('dull','green',1.02,.30,1.02-.24,.0001,.0001);},
      booth(){box('dull','stone',0,.04,0,.94,.08,.94);for(const x of [-.41,.41])for(const z of [-.41,.41])box('dull','green',x,1.16,z,.08,2.16,.08);box('dull','green',0,.42,-.41,.78,.68,.05);for(const s of [-1,1])box('dull','green',s*.41,.42,0,.05,.68,.78);
        for(const s of [-1,1]){box('dull','green',s*.41,1.52,0,.03,.05,.78);box('dull','green',0,1.52,s*.41,.78,.05,.03);}box('dull','green',0,2.26,0,.94,.10,.94);box('lit',0xffe0b0,0,2.13,0,.88,.14,.88);side('dull','green',[[-.44,2.31],[.44,2.31],[.30,2.42],[-.30,2.42]],.88);
        box('lit',0xffd9a0,0,1.42,-.385,.74,1.24,.02);box('metal','iron',0,1.30,-.32,.30,.42,.12);box('metal','steelDark',-.04,1.34,-.25,.10,.24,.05);box('dull','yellow',.0,.98,-.28,.40,.03,.22);},
      tug(){
        // Moored along x, its bow to -x; the quay is y 0 and the water a metre down.
        const N=16,at=i=>{const u=i/N,x=-5.5+11*u,fore=Math.max(0,1-u*2.9),aft=Math.max(0,(u-.84)/.16);return {x,b:1.72*Math.sqrt(Math.max(0,1-fore**2.2))*(1-aft*aft*.28)+.02,top:.62+fore**1.5*.78+aft*.10};},rows=[[y=>y.top,1,1],[()=>-.35,1,.93],[()=>-1.30,1,.80]];
        const strip=(kind,color,a,b,out=0)=>{const pos=[];for(let i=0;i<N;i++)for(const s of [-1,1]){const p=at(i),q=at(i+1),P=(k,[y,,w])=>[k.x+(w-1)*(k.x+5.5<2?-2.2:0),y(k),s*(k.b*w+out)],A=P(p,a),B=P(q,a),C=P(p,b),D=P(q,b),f=s>0?[A,C,B,B,C,D]:[A,B,C,B,D,C];pos.push(...f.flat());}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();add(kind,color,g,[0,0,0]);};
        strip('dull','iron',rows[0],rows[1]);strip('dull','red',rows[1],rows[2]);strip('dull','cream',[y=>y.top+.05,1,1],[y=>y.top-.10,1,1],.025);
        {const pos=[];for(let i=0;i<N;i++){const p=at(i),q=at(i+1),y=k=>k.top-.16;pos.push(p.x,y(p),-p.b,p.x,y(p),p.b,q.x,y(q),-q.b,q.x,y(q),-q.b,p.x,y(p),p.b,q.x,y(q),q.b);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();add('dull','woodDark',g,[0,0,0]);const s=at(N);box('dull','iron',s.x-.02,-.3,0,.05,1.95,s.b*2);}
        // The house: cabins below, the wheelhouse on top, its windows lit.
        box('dull','white',.55,1.10,0,4.3,1.25,2.25);box('dull','teal',.55,1.75,0,4.5,.09,2.45);for(const x of [-1.05,-.15,.75,1.65])for(const z of [-1,1]){can('metal','steelDark',x,1.18,z*1.13,.20,.03,{turn:AWAY,seg:16});can('lit',0xffc27a,x,1.18,z*1.14,.145,.03,{turn:AWAY,seg:16});}
        box('dull','wood',2.45,1.03,1.13,.55,1.05,.03);
        box('dull','white',-.45,2.12,0,1.9,.66,1.85);box('dull','white',-.45,3.02,0,1.9,.16,1.85);box('lit',0xffb45c,-.45,2.69,0,1.74,.52,1.70);
        for(const x of [-1.37,-.76,-.14,.47])for(const z of [-.90,.90])box('dull','white',x,2.69,z,.09,.54,.06);for(const z of [-.32,.32])for(const x of [-1.38,.48])box('dull','white',x,2.69,z,.06,.54,.08);
        box('dull','teal',-.45,3.14,0,2.2,.09,2.15);
        // Whoever is up there.
        box('dull','iron',-.44,2.55,.86,.30,.24,.012);can('dull','iron',-.44,2.75,.86,.088,.012,{turn:AWAY,seg:12});box('dull','iron',-.44,2.825,.86,.20,.05,.014);
        can('dull','red',1.55,2.35,0,.36,1.20,{seg:14});can('dull','iron',1.55,2.86,0,.375,.26,{seg:14});can('dull','cream',1.55,2.52,0,.37,.12,{seg:14});
        can('metal','iron',-.10,4.05,0,.045,1.8,{seg:7});box('metal','iron',-.10,4.35,0,.05,.05,1.1);can('metal','iron',3.9,1.35,0,.04,1.75,{seg:7});for(const z of [-.45,.45])can('lit',0xfff0d0,-.10,4.27,z,.07,.10,{seg:8});
        // Towing bitts, rope, and the tyres down its side.
        for(const z of [-.35,.35])can('metal','iron',3.1,.72,z,.10,.55,{seg:9});box('metal','iron',3.1,.86,0,.10,.10,1.0);for(let i=0;i<3;i++)add('dull','sand',new T.TorusGeometry(.42-i*.05,.05,6,16),[4.4,.60+i*.07,-.3],[Math.PI/2,0,0]);
        for(const x of [-3.6,-2.2,-.8,.6,2.0,3.4,4.7]){const k=at((x+5.5)/11*N);for(const s of [-1,1]){add('dull','rubber',new T.TorusGeometry(.25,.09,8,14),[x,.10,s*(k.b+.07)]);box('dull','sand',x,.46,s*(k.b+.05),.03,.30,.03);}}},
    })[name]();
    const out={};
    for(const [kind,list] of Object.entries(bins)){if(!list.length)continue;const g=new T.BufferGeometry();for(const a of ['position','normal','color']){const size=list.reduce((n,p)=>n+p.attributes[a].array.length,0),arr=new Float32Array(size);let o=0;for(const p of list){arr.set(p.attributes[a].array,o);o+=p.attributes[a].array.length;}g.setAttribute(a,new T.BufferAttribute(arr,3));}out[kind]=g;}
    return out;
  }
  const mats=()=>({dull:new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35}),lit:new T.MeshStandardMaterial({vertexColors:true,color:0x241408,emissive:0xffa348,emissiveIntensity:2.2,name:'things-lit'})});
  /** Everything in `list` ([name,x,y,z,rotation]) as at most three meshes. */
  function stand(list){
    const group=new T.Group(),bins={},paint=mats();group.name='things';
    list.forEach(([name,x,y,z,r=0],i)=>{for(const [kind,g] of Object.entries(make(name,i+1))){g.applyMatrix4(new T.Matrix4().makeRotationY(r).setPosition(x,y,z));(bins[kind]??=[]).push(g);}});
    for(const [kind,parts] of Object.entries(bins)){const g=new T.BufferGeometry();for(const a of ['position','normal','color']){const arr=new Float32Array(parts.reduce((n,p)=>n+p.attributes[a].array.length,0));let o=0;for(const p of parts){arr.set(p.attributes[a].array,o);o+=p.attributes[a].array.length;}g.setAttribute(a,new T.BufferAttribute(arr,3));}
      const m=new T.Mesh(g,paint[kind]);m.name='things-'+kind;m.castShadow=kind!=='lit';m.receiveShadow=true;m.raycast=()=>{};group.add(m);parts.forEach(p=>p.dispose());}
    return group;
  }
  return {make,stand};
}
