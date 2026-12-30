// The things that stand in a place. What they are comes from the project's own
// drawings of the places (art/v3/scenes/): the kegs and the crates are the
// service yard's, the kiosk, the telephone box and the bollards the square's,
// the bench and the brick block the park's.
//
// Owner, 2026-12-26: "Please don't make too low poly assets that down grade the
// style. There's lots of lights and reflection in there so very low poly don't
// work as well there." So they are made of the parts in shapes.js, whose edges
// are worn and whose curves are curves, and every paint says how a lamp lies on
// it: old wood takes no light, a wet sack and a car take all of it.
//
// `T` is three.js, lent by whoever calls, so test/things.mjs can build every
// one of them in bare node. Everything of one kind in a place is one mesh.
import {block,soft,turned,can,tube,curve,ring,skin,cut,ball,stack,tile,spikes,sack} from './shapes.js?v=1';
import {thingsMaterial} from './things-material.js?v=3';
import {posters,POSTER} from './painted.js?v=1';
const TINT={wood:0x8a6844,woodDark:0x66492f,birch:0xa89d8a,bark:0x5b4a3b,cutWood:0xa98a62,tar:0x3c3026,steel:0xa3acae,steelDark:0x4d565a,iron:0x23292d,stone:0x8a8f8c,granite:0x8d7f76,brick:0x7c4838,mortar:0x74695e,
  cream:0xd2c6a4,paper:0xc9bd98,red:0xa8362a,white:0xd9d4c4,yellow:0xd8a02c,green:0x3f6b52,tram:0x2f6a4c,tramCream:0xd6bd80,teal:0x35646a,blue:0x3a5878,grey:0x6d7570,sand:0x9a8156,sack:0x9c927c,rubber:0x1c1f22,plastic:0x15181b,glass:0x18242f,leaf:0x3f5131,leafDark:0x25331f,rust:0x7d4a2c,ochre:0xa8752a,chrome:0xc4cacb,rope:0xa08a5e};
/** How a lamp lies on it: [how rough, how much like metal, how much weather shows]. */
const FEEL={dull:[.84,0,1],paint:[.50,.05,1],metal:[.36,.45,.7],gloss:[.20,.05,.30],glass:[.08,.1,.1],wet:[.26,0,.3]};
const seeded=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;

/** Ground each thing takes up, [x0,x1,z0,z1] in its own frame, and how tall it
 *  is. A `hard` one fills a square and stops a shot; a `low` one stands on the
 *  line between two squares, 1.2 m of it along x. */
export const THINGS={
  kegs:{hard:true,foot:[-.45,.45,-.45,.45],high:1.16},crates:{hard:true,foot:[-.48,.48,-.48,.48],high:1.34},spool:{hard:true,foot:[-.45,.45,-.58,.58],high:1.16},
  cabinet:{hard:true,foot:[-.50,.50,-.48,.55],high:1.50},sandbag:{hard:true,foot:[-.52,.52,-.52,.52],high:1.22},fridge:{hard:true,foot:[-.52,.56,-.40,.40],high:1.46},
  podium:{hard:true,foot:[-.52,.52,-.52,.52],high:1.42},trough:{hard:true,foot:[-.52,.52,-.52,.52],high:1.40},
  logs:{low:true,foot:[-.61,.61,-.21,.21],high:.80},pallet:{low:true,foot:[-.60,.60,-.22,.22],high:.84},barrier:{low:true,foot:[-.60,.60,-.24,.24],high:1.12},sleepers:{low:true,foot:[-.61,.61,-.26,.26],high:.86},seat:{low:true,foot:[-.61,.61,-.32,.30],high:.90},
  // What there is to fall into (v4.149, fight-module/ground.js). `deep` is how far down it goes.
  cellar:{foot:[-.585,.585,-.585,.585],high:.52,deep:1.40},workpit:{foot:[-.585,.585,-.585,.66],high:.10,deep:1.30},basin:{foot:[-.56,.56,-.56,.56],high:.98},
  tyres:{foot:[-.40,.45,-.40,.40],high:1.08},barrels:{foot:[-.62,.62,-.36,.36],high:.92},bollard:{foot:[-.13,.13,-.13,.13],high:.86},
  mooring:{foot:[-.24,.24,-.24,.24],high:.56},
  // Small enough to pick up and throw (v4.148).
  beercase:{small:true,foot:[-.21,.21,-.16,.16],high:.32},pot:{small:true,foot:[-.23,.23,-.23,.23],high:.50},bucket:{small:true,foot:[-.18,.18,-.18,.18],high:.36},bundle:{small:true,foot:[-.22,.22,-.17,.17],high:.27},keg:{small:true,foot:[-.23,.23,-.23,.23],high:.59},
  // A car up on blocks, along the board: it takes three squares and stands a little off them.
  wreck:{foot:[-.64,1.18,-2.00,2.00],high:1.62},drum:{foot:[-.32,.32,-.32,.32],high:1.08},
  tug:{foot:[-5.56,5.56,-1.92,1.92],high:5.0},car:{foot:[-1.98,1.98,-.86,.86],high:1.42},kiosk:{foot:[-1.27,1.27,-.86,1.00],high:2.80},booth:{foot:[-.48,.48,-.48,.48],high:2.42},
  tram:{foot:[-3.72,6.2,-1.26,1.26],high:4.6},
};
export const KINDS=['solid','lit','paper'];

export function createThings(T){
  const ears=(outline,holes)=>T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),holes);
  /** One thing as geometry: {solid,lit,paper}, each with its paint per corner. */
  function make(name,seed=1){
    const bins={solid:[],lit:[],paper:[]},rnd=seeded(seed*9176+name.length*131);let where=new T.Matrix4();const paint=c=>new T.Color(TINT[c]??c);
    const place=(at,turn=[0,0,0])=>where.clone().multiply(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(new T.Euler(...turn)),new T.Vector3(1,1,1)));
    /** Work inside something that stands at `at`, turned. */
    const within=(at,turn,fn)=>{const was=where;where=place(at,turn);fn();where=was;};
    /** Put a part down. `ends`: another paint for the faces that look along its z. */
    const add=(feel,color,s,at=[0,0,0],turn,{ends,bare=1.22,shade=.24}={})=>{
      const m=place(at,turn),spin=new T.Matrix3().getNormalMatrix(m),kind=feel==='lit'?'lit':'solid',tone=kind==='lit'?1:1-shade/2+rnd()*shade,c=paint(color).multiplyScalar(tone),e=ends!==undefined?paint(ends).multiplyScalar(.9+rnd()*.2):c,N=s.w.length,out={p:new Float32Array(N*3),n:new Float32Array(N*3),c:new Float32Array(N*3),f:new Float32Array(N*3),i:s.i},v=new T.Vector3(),[rough,metal,weather]=FEEL[feel]??[1,0,0];
      for(let k=0;k<N;k++){
        v.fromArray(s.p,k*3).applyMatrix4(m).toArray(out.p,k*3);v.fromArray(s.n,k*3).applyMatrix3(spin).normalize().toArray(out.n,k*3);
        const q=Math.abs(s.n[k*3+2])>.9?e:c,w=1+s.w[k]*(bare-1);out.c.set([q.r*w,q.g*w,q.b*w],k*3);out.f.set([rough-s.w[k]*.08,metal,weather],k*3);}
      bins[kind].push(out);};
    const box=(feel,color,x,y,z,w,h,d,{turn,b,...more}={})=>add(feel,color,block(w,h,d,b),[x,y,z],turn,more);
    const round=(feel,color,x,y,z,r,h,{top=r,seg,turn,...more}={})=>add(feel,color,can(r,h,top,seg),[x,y,z],turn,more);
    const LIE=[0,0,Math.PI/2],AWAY=[Math.PI/2,0,0];
    const flat=(feel,color,outline,depth,at,turn,b)=>add(feel,color,cut(outline,depth,ears,b),at,turn);
    const pipe=(feel,color,path,r,o)=>add(feel,color,tube(path.length>2&&path.length<16?curve(path):path,r,o));
    const oblong=(w,h,r,k=4)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([x,y],q)=>Array.from({length:k+1},(_,i)=>{const a=(q+i/k)*Math.PI/2;return [x*(w/2-r)+Math.cos(a)*r,y*(h/2-r)+Math.sin(a)*r];}));
    /** A sheet of paper somebody pasted up, one of the pictures of painted.js. */
    const sheet=(what,x,y,z,w,h,turn=0,back=false)=>{const m=place([x,y,z],[0,back?Math.PI:0,turn]),[u0,v0,u1,v1]=POSTER[what],n=6,out={p:[],n:[],c:[],f:[],u:[],i:[]},v=new T.Vector3(),spin=new T.Matrix3().getNormalMatrix(m),lift=rnd()*.5+.5;
      for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){const s=a/n-.5,t=b/n-.5,curl=.022*lift*Math.max(0,(s+t)*1.6-.95)**1.5;v.set(s*w,t*h,curl+.002).applyMatrix4(m);out.p.push(v.x,v.y,v.z);v.set(-curl*2,-curl*2,1).applyMatrix3(spin).normalize();out.n.push(v.x,v.y,v.z);out.c.push(.86,.86,.86);out.f.push(.86,0,.6);out.u.push(u0+(u1-u0)*a/n,v0+(v1-v0)*b/n);if(a<n&&b<n){const k=a*(n+1)+b;out.i.push(k,k+n+1,k+n+2,k,k+n+2,k+1);}}
      bins.paper.push(out);};
    const rag=(x,y,z,r,o)=>within([x,y,z],[0,rnd()*6,0],()=>add('wet','plastic',sack(r,rnd,o)));
    const beer=(x,y,z,color,lying=false)=>add('metal',color,turned([[0,0],[.024,0],[.033,.012],[.033,.104],[.027,.118],[.025,.122],[.022,.119],[0,.119]],14),lying?[x,y+.033,z]:[x,y,z],lying?[Math.PI/2,0,rnd()*3]:undefined);
    const bottle=(feel,color,x,y,z,h=.29)=>add(feel,color,turned([[0,0],[.033,0],[.037,.008],[.037,h*.56],[.032,h*.66],[.014,h*.78],[.013,h*.94],[.016,h*.95],[.016,h],[0,h]],14),[x,y,z]);
    const bolt=(x,y,z,r=.012,turn=AWAY)=>add('metal','iron',turned([[r,0],[r*.72,.011],[0,.013]],6),[x,y,z],turn);

    const keg=(x,y,z)=>within([x,y,z],[0,rnd()*3,0],()=>{
      add('metal','steel',turned([[.17,.006],[.194,0],[.201,.012],[.201,.052],[.187,.068],[.187,.148],[.207,.172],[.207,.188],[.187,.212],[.187,.342],[.207,.366],[.207,.382],[.187,.406],[.187,.476],[.201,.494],[.201,.556],[.194,.568],[.182,.566],[.172,.515],[0,.513]],24));
      add('metal','steelDark',turned([[.052,.512],[.052,.532],[.040,.544],[.022,.546],[.018,.536],[0,.536]],16));for(const a of [0,Math.PI])within([0,.527,0],[0,a,0],()=>add('dull','iron',block(.105,.026,.006,.002),[0,0,.2005]));});
    const crate=(x,y,z,s,h,turn)=>within([x,y,z],[0,turn,0],()=>{
      const n=Math.max(4,Math.round(h/.155)),b=.007;box('dull','iron',0,h/2,0,s-.09,h-.05,s-.09);
      for(let k=0;k<4;k++)within([0,0,0],[0,k*Math.PI/2,0],()=>{
        for(let i=0;i<n;i++)box('dull','wood',(rnd()-.5)*.006,.012+(i+.5)*(h-.024)/n,s/2-.040,s-.10,(h-.024)/n-.009,.020,{b});
        box('dull','woodDark',s/2-.036,h/2,s/2-.036,.070,h,.070,{b:.009});
        for(const yy of [.046,h-.046])box('dull','woodDark',0,yy,s/2-.016,s-.075,.084,.030,{b});
        const len=Math.hypot(s-.15,h-.18),lean=Math.atan2(h-.18,s-.15);within([0,h/2,s/2-.018],[0,0,k%2?lean:-lean],()=>box('dull','woodDark',0,0,0,len-.05,.072,.026,{b}));
        for(const a of [-1,1])for(const yy of [.046,h-.046])bolt(a*(s/2-.10),yy,s/2-.001,.008);});
      for(let i=0;i<5;i++)box('dull','wood',-s/2+.02+(i+.5)*(s-.04)/5,h+.004,0,(s-.04)/5-.010,.020,s-.03,{b});for(const a of [-1,1])box('dull','woodDark',0,h+.020,a*(s/2-.13),s-.05,.018,.07,{b:.005});});
    const tyre=(x,y,z,turn=[0,0,0],seg=28,k=1)=>add('dull','rubber',turned([[.205,-.055],[.215,-.080],[.245,-.098],[.295,-.098],[.327,-.082],[.340,-.055],[.340,-.012],[.330,-.006],[.330,.006],[.340,.012],[.340,.055],[.327,.082],[.295,.098],[.245,.098],[.215,.080],[.205,.055],[.198,0],[.205,-.055]].map(([r,h])=>[r*k,h*k]),seg,.55),[x,y,z],turn);
    const wheel=(x,z,out)=>{within([x,.30,z],[Math.PI/2*out,0,0],()=>{tyre(0,0,0,[0,0,0],20,.88);add('metal','chrome',turned([[0,-.02],[.18,-.02],[.183,.052],[.170,.066],[.150,.052],[.10,.055],[.075,.078],[0,.088]],18));for(let i=0;i<5;i++){const a=i*1.2566;round('dull','iron',Math.cos(a)*.122,.056,Math.sin(a)*.122,.016,.006,{seg:8});}});};

    ({
      beercase(){
        // Twenty-four of them, in yellow plastic, a hand hole at each end.
        const w=.40,d=.30,h=.27;box('gloss','yellow',0,.012,0,w,.024,d,{b:.004});for(const s of [-1,1]){for(const [y,k] of [[.055,.062],[.135,.05],[.245,.05]])box('gloss','yellow',0,y,s*(d/2-.009),w,k,.018,{b:.004});for(const [y,k] of [[.075,.10],[.250,.04]])box('gloss','yellow',s*(w/2-.009),y,0,.018,k,d-.03,{b:.004});
          for(const x of [-.185,-.062,.062,.185])box('gloss','yellow',x,h/2,s*(d/2-.005),.022,h,.014,{b:.003});for(const z of [-.12,.12])box('gloss','yellow',s*(w/2-.005),h/2,z,.014,h,.05,{b:.003});}
        for(let i=0;i<6;i++)for(let j=0;j<4;j++)if(rnd()>.12)bottle('glass',rnd()<.8?'green':'woodDark',-.155+i*.062,.025,-.097+j*.0645,.262+rnd()*.004);},
      pot(){
        // A heather somebody put out in September; by now it is mostly brown.
        add('dull','rust',turned([[0,0],[.115,0],[.125,.01],[.155,.19],[.172,.195],[.176,.205],[.176,.240],[.168,.248],[.152,.246],[.148,.215],[0,.212]],28));add('dull',0x2a221b,turned([[.148,.214],[.09,.226],[0,.230]],16));
        const list=[];for(let k=0;k<150;k++){const u=rnd()*Math.PI*2,r=.13*Math.sqrt(rnd()),l=.085+rnd()*.055;list.push([[Math.cos(u)*r,.215,Math.sin(u)*r],[Math.cos(u)*(r+.075*rnd()),.215+l,Math.sin(u)*(r+.075*rnd())],.010+rnd()*.006]);}
        add('dull','leafDark',spikes(list.slice(0,60),[0,.2,0]));add('dull',0x5c4447,spikes(list.slice(60),[0,.2,0]));},
      bucket(){
        add('gloss','white',turned([[0,0],[.128,0],[.134,.006],[.158,.285],[.166,.290],[.167,.302],[.160,.308],[.151,.300],[.146,.262],[0,.262]],30));for(const y of [.235,.262])add('gloss','white',ring(.158,.006,{seg:30}),[0,y,0]);
        add('gloss','blue',turned([[.1405,.075],[.1505,.190],[.149,.190],[.139,.075]],30));for(let i=0;i<7;i++){const a=rnd()*6.28,l=.03+rnd()*.07;add('gloss','cream',soft(.016+rnd()*.012,l,.010,.005),[Math.cos(a)*.157,.285-l/2,Math.sin(a)*.157],[0,-a+Math.PI/2,0]);}
        pipe('metal','steel',Array.from({length:12},(_,k)=>{const t=k/11*Math.PI;return [Math.cos(t)*.168,.27+Math.sin(t)*.045,Math.sin(t)*.115];}),.004,{seg:6});},
      bundle(){
        for(let i=0;i<11;i++)box('dull',i%3?'paper':'white',(rnd()-.5)*.014,.011+i*.0205,(rnd()-.5)*.014,.38,.0195,.28,{b:.004,turn:[0,(rnd()-.5)*.05,0]});within([0,.2275,0],[-Math.PI/2,0,.02],()=>sheet('news',0,0,0,.37,.27));
        for(const [w,d,x] of [[.012,.292,0],[.392,.012,0]])box('dull','rope',x,.2335,0,w,.008,d,{b:.002});for(const s of [-1,1]){box('dull','rope',0,.115,s*.147,.012,.232,.008,{b:.002});box('dull','rope',s*.197,.115,0,.008,.232,.012,{b:.002});}for(const s of [-1,1])add('dull','rope',ring(.022,.005),[s*.022,.243,0],[0,0,s*.3]);},
      keg(){keg(0,0,0);},
      kegs(){for(const x of [-.225,.225])for(const z of [-.225,.225])keg(x,0,z);keg(-.20,.57,-.17);keg(.215,.57,.03);},
      crates(){crate(0,0,0,.90,.80,.05);crate(-.06,.83,.03,.56,.48,.42);},
      spool(){
        const chord=(y0,y1,r)=>{const up=[],down=[],x=y=>Math.sqrt(Math.max(0,r*r-y*y));for(let i=0;i<=5;i++){const y=y0+(y1-y0)*i/5;up.push([x(y),y]);down.unshift([-x(y),y]);}return [...up,...down];};
        for(const s of [-1,1]){for(let i=0;i<6;i++)flat('dull','wood',chord(-.565+i*.1883+.004,-.565+(i+1)*.1883-.004,.57),.055,[s*.355,.575,0],[0,Math.PI/2,0],.008);
          for(const z of [-.24,.24])box('dull','woodDark',s*.388,.575,z,.024,.92,.10);round('metal','iron',s*.398,.575,0,.075,.022,{turn:LIE});add('metal','iron',ring(.045,.012),[s*.405,.575,0],LIE);
          for(const [y,z] of [[.30,.24],[.85,.24],[.30,-.24],[.85,-.24]])bolt(s*.402,y,z,.016,LIE);}
        // The cable, turn beside turn, and its end hanging out.
        const wound=[[0,-.325]];for(let i=0;i<10;i++){const y=-.325+(i+.5)*.065;for(const a of [-1.25,-.5,.5,1.25])wound.push([.408+Math.cos(a)*.034,y+Math.sin(a)*.0325]);}wound.push([0,.325]);
        add('paint','rubber',turned(wound,34,.35),[0,.575,0],LIE,{bare:1});pipe('paint','rubber',[[.10,.62,.43],[.11,.40,.46],[.13,.18,.49],[.16,.055,.47],[.24,.034,.42],[.30,.034,.34]],.027,{seg:10});
        for(const z of [-.46,.46])flat('dull','woodDark',[[-.44,0],[.44,0],[.44,.03],[.40,.12],[-.40,.12],[-.44,.03]],.09,[0,0,z],[0,0,0],.008);},
      cabinet(){
        box('dull','stone',0,.05,-.14,.97,.10,.57,{b:.016});add('paint','grey',soft(.94,1.18,.50,.018),[0,.69,-.14]);
        flat('paint','steelDark',[[-.30,0],[.30,0],[.30,.035],[.24,.085],[-.24,.085],[-.30,.035]],1.0,[0,1.285,-.14],[0,Math.PI/2,0],.010);
        for(const f of [1,-1])within([0,0,-.14],[0,f>0?0:Math.PI,0],()=>{for(const s of [-1,1]){
          add('paint','grey',soft(.445,1.08,.024,.010),[s*.232,.70,.256]);for(const y of [.30,.70,1.10])round('metal','steelDark',s*.452,y,.268,.013,.075);
          for(let i=0;i<5;i++)box('paint','steelDark',s*.232,.235+i*.032,.270,.30,.012,.016,{turn:[-.6,0,0],b:.003});}
          add('metal','steel',soft(.036,.150,.020,.009),[.052,.74,.274]);pipe('metal','steel',[[.052,.79,.284],[.052,.785,.305],[.052,.72,.309],[.052,.685,.302]],.009);});
        sheet('gig',-.245,.86,.134,.30,.42,.035);sheet('cat',.255,.95,.134,.23,.32,-.06);sheet('move',.17,.56,.134,.27,.19,.05);sheet('gig2',.20,.84,-.414,.31,.43,.04,true);sheet('cat',-.21,.80,-.414,.22,.31,-.07,true);
        // Rubbish somebody left against it.
        rag(.25,0,.285,.215,{high:1.42});rag(-.11,0,.335,.165,{high:1.35});beer(-.33,1.37,-.10,'blue');},
      sandbag(){
        // A cubic metre of sand for the slippery days: woven cloth, bulging, its four loops slack.
        const seg=56,rows=16,wob=[rnd()*6,rnd()*6,rnd()*6],shape=(u,v)=>{const c=Math.cos(u),s=Math.sin(u),k=(Math.abs(c)**5+Math.abs(s)**5)**(-.2),belly=1+.075*Math.sin(Math.PI*v**.8)-.035*v,fold=.010*Math.sin(9*u+wob[0]+v*3)*(Math.abs(v-.5)*2)**2+.012*Math.sin(4*u+wob[1]+v*6)+.008*Math.abs(Math.sin(13*u+wob[2]-v*5))*v;return .452*k*(belly+fold);};
        add('dull','sack',skin(Array.from({length:rows+4},(_,a)=>{const v=Math.min(1,a/rows),lip=Math.max(0,a-rows);return Array.from({length:seg},(_,j)=>{const u=j/seg*Math.PI*2,r=a===0?shape(u,0)*.94:lip?shape(u,1)*(1-.045*lip):shape(u,v);return [Math.cos(u)*r,.03+(a===0?0:.90*v)+(lip?[0,.018,.004,-.05][lip]:0)+.014*Math.sin(3*u+wob[1])*v,Math.sin(u)*r];});}),{wrap:true,sharp:.1,inside:[0,.45,0]}),undefined,undefined,{shade:.12});
        add('dull','sand',skin(Array.from({length:8},(_,a)=>Array.from({length:30},(_,j)=>{const u=j/30*Math.PI*2,r=.44*(1-a/7),h=1-(a/7);return [Math.cos(u)*r,.90+.20*(1-h*h)+.018*(1-(1-h)**4)*Math.sin(3*u+a*.5),Math.sin(u)*r];})),{wrap:true,sharp:0,inside:[0,.5,0]}));
        for(const x of [-1,1])for(const z of [-1,1]){const droop=rnd()*.05;pipe('dull','blue',[[x*.42,.74,z*.26],[x*.43,.93,z*.27],[x*.39,1.08-droop,z*.28],[x*.33,1.13-droop,z*.33],[x*.27,1.08-droop,z*.39],[x*.26,.93,z*.43],[x*.25,.74,z*.42]],(t,a)=>.007+.017*Math.abs(Math.cos(a)),{seg:10});}
        sheet('sand',0,.55,.494,.52,.36,.02);box('dull','woodDark',0,.02,0,.98,.04,.98);},
      fridge(){
        add('gloss','cream',soft(.62,1.38,.56,.055,4),[-.20,.73,-.03]);add('gloss','cream',soft(.605,.455,.075,.035),[-.20,1.175,.300]);add('gloss','cream',soft(.605,.835,.075,.035),[-.20,.500,.300]);box('dull','iron',-.20,.932,.27,.58,.024,.06,{b:.004});
        for(const [y0,y1] of [[1.02,1.24],[.62,.86]])pipe('metal','chrome',[[.045,y0,.330],[.045,y0+.012,.362],[.045,y0+.05,.370],[.045,y1-.05,.370],[.045,y1-.012,.362],[.045,y1,.330]],.013,{seg:10});
        add('metal','chrome',soft(.17,.040,.012,.010),[-.36,1.33,.342]);for(const x of [-.45,.05])for(const z of [-.22,.20])round('dull','iron',x,.022,z,.028,.044);
        // The television on its box.
        within([.345,0,.0],[0,-.10,0],()=>{const w=.38,d=.46;for(let i=0;i<3;i++)for(const [a,b,c,e] of [[0,d/2-.01,w,0],[0,-d/2+.01,w,0],[w/2-.01,0,d-.03,1],[-w/2+.01,0,d-.03,1]])box('dull','wood',a,.075+i*.135,b,e?.018:c,.120,e?c:.018,{b:.006});box('dull','iron',0,.20,0,w-.05,.38,d-.05);
          add('gloss','woodDark',soft(.42,.37,.36,.035),[-.005,.60,-.02]);add('dull','iron',soft(.30,.285,.03,.045),[-.045,.605,.158]);add('glass','glass',ball(.17,(x,y,z)=>Math.min(1,.145/(Math.abs(x)+1e-6)*.95,.128/(Math.abs(y)+1e-6))*(z>0?1:.6),28,16),[-.045,.605,.115],undefined,{shade:.05});
          for(const y of [.695,.625])add('metal','chrome',turned([[0,0],[.021,0],[.021,.012],[.017,.022],[0,.022]],16),[.152,y,.160],AWAY);for(let i=0;i<5;i++)box('dull','iron',.152,.475+i*.018,.161,.055,.007,.006,{b:.002});
          for(const [x,l] of [[-.16,.42],[.13,.34]])pipe('metal','chrome',[[0,.785,-.05],[x,.785+l*.92,-.08]],.004,{seg:6});add('dull','iron',ball(.035,()=>1,16,8),[0,.785,-.05]);});},
      podium(){
        box('dull','mortar',0,.505,0,.940,1.01,.940,{b:.004});const H=.0835;
        for(let f=0;f<4;f++)within([0,0,0],[0,f*Math.PI/2,0],()=>{for(let r=0;r<12;r++){const o=r%2,wide=o?[.118,.234,.234,.234,.118]:[.234,.234,.234,.234];let x=-.482;for(const w of wide){add('dull',rnd()<.12?'rust':rnd()<.16?0x6d3a2e:'brick',tile(w-.012,H-.013,.007),[x+w/2+.007,.010+(r+.5)*H,.482+(rnd()-.5)*.006],undefined,{shade:.42});x+=w+.007;}}});
        box('dull','granite',0,1.062,0,1.035,.105,1.035,{b:.022});
        // What an evening on it leaves.
        beer(-.24,1.115,.16,'blue');beer(-.10,1.115,.28,'steel');beer(.26,1.115,-.12,'blue',true);within([.16,1.117,.20],[-Math.PI/2,0,.5],()=>sheet('news',0,0,0,.30,.21));bottle('glass','green',-.33,1.115,-.22,.28);},
      trough(){
        add('dull','stone',turned([[0,0],[.425,0],[.440,.015],[.488,.50],[.515,.515],[.520,.53],[.520,.60],[.510,.612],[.445,.612],[.435,.60],[.425,.52],[0,.53]],40));add('dull',0x2a221b,skin(Array.from({length:5},(_,a)=>Array.from({length:26},(_,j)=>{const u=j/26*Math.PI*2,r=.43*(1-a/4);return [Math.cos(u)*r,.545+.03*(a/4)+.012*Math.sin(5*u+a*2),Math.sin(u)*r];})),{wrap:true,sharp:0,inside:[0,0,0]}));
        // A small juniper, clipped by nobody: a dark heart and its needles in sprays.
        const girth=y=>.36*Math.sqrt(Math.max(0,1-((y-.50)/.90)**1.7))*(.9+.1*Math.sin(y*19));add('dull','leafDark',turned([[.05,.52],[.05,.60],...Array.from({length:7},(_,k)=>{const y=.60+k*.105;return [girth(y)*.74,y];}),[0,1.32]],18,.2));
        for(const shade_ of ['leaf','leafDark','leaf']){const list=[];for(let k=0;k<190;k++){const y=.60+.70*rnd()**1.15,u=rnd()*Math.PI*2,r=girth(y)*(.70+rnd()*.10),l=.085+rnd()*.055,a=[Math.cos(u)*r,y,Math.sin(u)*r],o=Math.min(.505,r+l*.62);list.push([a,[Math.cos(u+(rnd()-.5)*.35)*o,Math.min(1.395,y+l*.95),Math.sin(u+(rnd()-.5)*.35)*o],.017+rnd()*.010]);}add('dull',shade_,spikes(list,[0,.75,0]),undefined,undefined,{bare:1.5});}
        beer(.36,.55,.24,'steel',true);},
      logs(){
        // Birch for somebody's sauna: whole ones, halves and quarters, bark and all.
        const log=(x,y,r,kind,long)=>{const a0=rnd()*6.28,n=kind?8:13,bump=[rnd()*6,rnd()*6],R=a=>r*(1+.07*Math.sin(2*a+bump[0])+.045*Math.sin(5*a+bump[1])),o=kind?[[0,0],...Array.from({length:n},(_,k)=>{const a=k/(n-1)*(kind===1?Math.PI:Math.PI*.62);return [Math.cos(a)*R(a)*1.12,Math.sin(a)*R(a)*1.12];})].map(([p,q])=>[p,q-(kind===1?r*.45:r*.5)]):Array.from({length:n},(_,k)=>{const a=k/n*Math.PI*2;return [Math.cos(a)*R(a),Math.sin(a)*R(a)];});
          add('dull',kind?'cutWood':rnd()<.62?'birch':'bark',cut(o,long,ears,.007),[x,y,(rnd()-.5)*.018],[0,0,kind?(Math.floor(rnd()*4)*1.57+.2):a0],{ends:'cutWood',shade:.34});
          if(!kind)for(const z of [-1,1])add('dull',0x8a5f38,turned([[r*.30,0],[r*.24,.005],[0,.006]],8),[x,y,z*(long/2+.0005)],[z*Math.PI/2,0,0]);};
        for(let r=0;r<5;r++)for(let i=0;i<8-(r%2);i++)log(-.505+(r%2)*.072+i*.1443,.078+r*.131,.063+rnd()*.007,rnd()<.42?1+Math.floor(rnd()*2):0,.36+rnd()*.03);
        for(const s of [-1,1])for(const z of [-.13,.13])box('dull','woodDark',s*.583,.40,z,.046,.80,.055);},
      pallet(){for(const [z,lean,blue] of [[-.09,-.05,false],[.10,.07,true]])within([0,.02,z],[-lean,0,0],()=>{const b=.006,m=(x,y,d,w,h,l,color='wood')=>box('dull',color,x,y,d,w,h,l,{b});
        for(const y of [.055,.23,.405,.58,.745])m((rnd()-.5)*.012,y,.058,1.17,.118,.020);for(const y of [.055,.405,.745])m(0,y,-.056,1.17,.096,.020);for(const x of [-.52,0,.52]){m(x,.40,.036,.10,.80,.020,'woodDark');for(const y of [.055,.405,.745])m(x,y,-.010,.12,.096,.072,blue?'blue':'woodDark');}
        if(blue)for(const x of [-.52,0,.52])for(const y of [.055,.23,.405,.58,.745])for(const o of [-.03,.03])bolt(x+o,y+o*.6,.0685,.006);});},
      barrier(){
        for(const y of [.36,.74]){add('paint','white',soft(1.18,.205,.034,.010),[0,y,0]);for(const f of [1,-1])for(let i=0;i<4;i++){const x=-.46+i*.30;flat('paint','red',[[x-.075,-.094],[x+.075,-.094],[x+.135,.094],[x-.015,.094]].map(([p,q])=>[Math.max(-.58,Math.min(.58,p*f+(f<0?.06:0))),q]),.004,[0,y,f*.0185],undefined,.001);}}
        for(const x of [-.46,.46]){pipe('metal','steel',[[x,.06,-.045],[x,.50,-.045],[x,.90,-.045]],.021,{seg:12});for(const y of [.36,.74])add('metal','steelDark',soft(.075,.050,.050,.010),[x,y,-.040]);add('dull','rubber',stack([[0,-.09,.09,.23,.03],[.05,-.09,.09,.23,.03],[.095,-.06,.06,.17,.03],[.10,-.045,.045,.10,.02]],{lid:true}),[x,0,0]);}
        // The lamp on top: the one thing on a road at night that is meant to be seen.
        add('dull','iron',turned([[0,0],[.075,0],[.08,.01],[.08,.05],[.065,.06],[0,.06]],24),[-.46,.895,0]);add('lit','yellow',turned([[.066,0],[.082,.02],[.088,.06],[.080,.105],[.052,.135],[0,.146]],24,.3),[-.46,.955,0]);for(const a of [0,1.571])add('dull','iron',tube(Array.from({length:11},(_,k)=>{const t=k/10*Math.PI;return [Math.cos(t)*.098,Math.sin(t)*.150,0];}),.005,{seg:6}),[-.46,.950,0],[0,a,0]);},
      sleepers(){
        [[0,.09,.12,.02],[0,.09,-.12,-.01],[.02,.265,.11,-.02],[-.01,.265,-.12,.02],[0,.44,0,.03]].forEach(([x,y,z,r])=>within([x,y,z],[0,r,0],()=>{add('dull','tar',block(1.17,.165,.222,.020),undefined,undefined,{shade:.34,bare:1.6});for(let i=0;i<3;i++)box('dull',0x1d1712,(rnd()-.5)*.5,(rnd()-.5)*.10,.1105,.30+rnd()*.35,.006,.004,{b:.001,turn:[0,0,(rnd()-.5)*.03]});for(const s of [-1,1])for(let i=0;i<2;i++)box('dull',0x1d1712,s*.585,(rnd()-.5)*.05,(rnd()-.5)*.10,.004,.10,.005,{b:.001,turn:[(rnd()-.5)*1.2,0,0]});}));
        for(const x of [-.38,.38]){box('metal','rust',x,.532,0,.15,.018,.21,{b:.005});for(const z of [-.07,.07])add('metal','rust',turned([[.020,0],[.022,.012],[.016,.022],[0,.024]],8),[x,.541,z]);}
        // The rope off a boat, laid down in its own coil.
        const coil=[];for(let k=0;k<=96;k++){const t=k/96,a=t*Math.PI*2*3.4;coil.push([Math.cos(a)*(.165-.018*t),.568+t*.165,Math.sin(a)*(.165-.018*t)]);}coil.push([.02,.70,.10],[.10,.66,.20],[.14,.56,.232],[.15,.44,.238],[.155,.33,.236]);pipe('dull','rope',coil,(t,a)=>.0285+.0045*Math.cos(3*a+t*330),{seg:12});},
      seat(){
        for(let n=0;n<4;n++)box('dull','wood',0,.45,-.13+n*.122,1.17,.040,.100,{b:.012});for(let n=0;n<3;n++)box('dull','wood',0,.60+n*.122,-.243-n*.018,1.17,.100,.034,{turn:[-.14,0,0],b:.012});
        for(const s of [-1,1]){const x=s*.47,r=.0215,o={seg:12};
          pipe('metal','iron',[[x,.02,-.235],[x,.16,-.205],[x,.30,-.180],[x,.42,-.195],[x,.56,-.258],[x,.72,-.284],[x,.88,-.306]],r,o);pipe('metal','iron',[[x,.02,.245],[x,.15,.215],[x,.29,.205],[x,.41,.215]],r,o);pipe('metal','iron',[[x,.415,-.20],[x,.405,0],[x,.410,.225]],r,o);
          pipe('metal','iron',[[x,.60,-.268],[x,.655,-.20],[x,.668,-.02],[x,.660,.15],[x,.625,.222],[x,.555,.238],[x,.49,.228],[x,.42,.21]],.018,o);
          for(const z of [-.235,.245])add('dull','stone',turned([[0,0],[.052,0],[.055,.01],[.050,.035],[.03,.042],[0,.042]],16),[x,0,z]);
          for(let n=0;n<4;n++)bolt(x,.473,-.13+n*.122,.010,[0,0,0]);}},
      tyres(){for(let i=0;i<4;i++)tyre((rnd()-.5)*.07,.102+i*.198,(rnd()-.5)*.07);tyre(.09,.918,0,[Math.PI,.4,.13]);},
      barrels(){[[-.31,0,'blue'],[.31,.03,'rust']].forEach(([x,z,c])=>within([x,0,z],[0,rnd()*6,0],()=>{
        add('metal',c,turned([[0,.02],[.272,.02],[.278,0],[.290,.002],[.293,.014],[.286,.028],[.283,.05],[.283,.27],[.297,.288],[.297,.302],[.283,.32],[.283,.56],[.297,.578],[.297,.592],[.283,.61],[.283,.83],[.288,.852],[.294,.866],[.289,.880],[.277,.880],[.272,.862],[0,.862]],34),undefined,undefined,{shade:.16});
        add('metal','steelDark',turned([[.036,.862],[.036,.878],[.030,.884],[0,.884]],14),[.15,0,.05]);add('metal','steelDark',turned([[.020,.862],[.020,.874],[0,.876]],12),[-.17,0,-.04]);}));},
      drum(){
        // The one they keep a fire in: burnt at the top, holes knocked round the foot.
        add('metal','rust',turned([[0,.10],[.268,.10],[.276,0],[.290,.002],[.293,.014],[.283,.05],[.283,.27],[.297,.288],[.297,.302],[.283,.32],[.283,.56],[.297,.578],[.297,.592],[.283,.61],[.283,.80],[.290,.852],[.296,.868],[.289,.880],[.270,.876],[.262,.80],[.258,.60],[0,.58]],30),undefined,undefined,{shade:.22});
        for(let i=0;i<7;i++){const a=i*.8976;add('lit',0xff7a28,soft(.075,.055,.012,.005),[Math.sin(a)*.284,.17,Math.cos(a)*.284],[0,a,0]);}
        for(const [x,z,a,t] of [[-.08,.05,.3,.5],[.10,-.04,1.4,-.45],[.02,.10,2.4,.35]])add('dull','woodDark',can(.028,.62,.022,7),[x,.78,z],[t*.6,a,t]);},
      wreck(){within([.35,.17,0],[0,Math.PI/2,0],()=>this.car());for(const x of [-.23,.93])for(const z of [-1.0,1.0])for(let i=0;i<2;i++)box('dull','stone',x,.085+i*.16,z+(i?.02:0),.38,.15,.20,{b:.012});tyre(-.24,.10,1.62);},
      bollard(){add('paint','iron',turned([[0,0],[.125,0],[.128,.012],[.122,.05],[.108,.085],[.090,.11],[.083,.14],[.080,.30],[.074,.62],[.072,.66],[.090,.675],[.094,.69],[.090,.705],[.066,.72],[.062,.735],[.078,.76],[.084,.785],[.078,.815],[.058,.840],[.030,.853],[0,.857]],24));},
      mooring(){
        // What a boat is tied to, worn bright where the rope goes round.
        add('metal','iron',turned([[0,0],[.215,0],[.220,.010],[.215,.035],[.175,.055],[.140,.085],[.122,.14],[.114,.24],[.120,.315],[.150,.350],[.190,.372],[.205,.400],[.200,.432],[.165,.462],[.090,.482],[0,.488]],26));for(let i=0;i<6;i++)bolt(Math.cos(i*1.047)*.188,.040,Math.sin(i*1.047)*.188,.016,[0,0,0]);
        const turns=[];for(let k=0;k<=64;k++){const t=k/64,a=t*Math.PI*2*2.6;turns.push([Math.cos(a)*.145,.16+t*.115,Math.sin(a)*.145]);}pipe('dull','rope',turns,(t,a)=>.024+.004*Math.cos(3*a+t*230),{seg:9});},
      car(){
        // A small saloon of the seventies, square and tired, and wet.
        const R=.345,axle=[-1.16,1.20],under=x=>{let y=.235;for(const a of axle){const d=Math.abs(x-a);if(d<R)y=Math.max(y,.30+Math.sqrt(R*R-d*d));}return y;},deck=x=>x>.90?.862-(x-.90)*.085:x<-1.10?.880-(-1.10-x)*.075:.872,wide=x=>.752*(1-.075*Math.max(0,Math.abs(x)-1.25)**1.6);
        const xs=new Set([-1.905,-1.88,-1.80,-1.64,1.905,1.88,1.80,1.68,-.10,.25,.60,-.45,-.70]);for(const a of axle)for(let k=0;k<=12;k++)xs.add(+(a-R*Math.cos(k/12*Math.PI)).toFixed(4));for(const a of axle)for(const s of [-1,1])xs.add(+(a+s*(R+.004)).toFixed(4));
        const line=[...xs].sort((a,b)=>a-b),half=(x,y0,yd,w)=>[[y0,w-.018],[y0+(.52-Math.min(.52,y0))*.6,w-.004],[Math.max(y0+.004,.52),w],[Math.max(y0+.008,.655),w+.004],[Math.max(y0+.012,.675),w-.008],[yd-.050,w-.030],[yd-.016,w-.050],[yd,w-.095],[yd+.014,w*.52],[yd+.020,0]],row=(x,k=1)=>{const l=half(x,under(x),deck(x),wide(x)),mid=.56;return [...l.map(([y,z])=>[x,mid+(y-mid)*k,z*k]),...l.slice(0,-1).reverse().map(([y,z])=>[x,mid+(y-mid)*k,-z*k])];};
        const nose=(x,to)=>row(x).map(p=>[to,p[1]*.985+.008,p[2]*.985]);
        add('gloss','ochre',skin([nose(line[0],-1.925).map(([x])=>[x,.56,0]),nose(line[0],-1.925),...line.map(x=>row(x)),nose(line.at(-1),1.925),nose(line.at(-1),1.925).map(([x])=>[x,.56,0])],{sharp:.72,inside:[0,.5,0]}),undefined,undefined,{shade:.08});
        for(const a of axle){round('dull','iron',a,.32,0,R-.006,1.36,{turn:AWAY,seg:20});for(const s of [-1,1]){wheel(a,s*.655,s);add('gloss','ochre',tube(Array.from({length:15},(_,k)=>{const t=k/14*Math.PI;return [a-Math.cos(t)*R,.30+Math.sin(t)*R,s*.752];}),.010,{seg:8}),undefined,undefined,{shade:.08});}}
        // The glass house, its pillars and the roof.
        const g=(y,o=0)=>{const t=(y-.875)/.425;return [y,-1.10+.36*t+o,.88-.56*t-o,.655-.085*t-o,.075];};add('glass','glass',stack([g(.86),g(1.0),g(1.16),g(1.30)],{turns:4}),undefined,undefined,{shade:.04});
        add('gloss','ochre',stack([g(1.270,-.012),g(1.300,-.010),[1.330,-.735,.300,.555,.075],[1.360,-.69,.255,.505,.09],[1.378,-.58,.14,.38,.12],[1.385,-.42,-.02,.18,.12]],{lid:true,sharp:.3}),undefined,undefined,{shade:.08});
        const post=(x0,x1,s,r)=>add('gloss','ochre',tube([[x0,.868,s*.650],[(x0+x1)/2,1.085,s*.612],[x1,1.305,s*.566]],(t,a)=>r*(1+.35*Math.abs(Math.cos(a))),{seg:10}),undefined,undefined,{shade:.08});
        for(const s of [-1,1]){post(.835,.285,s,.020);post(-.20,-.205,s,.022);post(-1.035,-.70,s,.038);pipe('metal','chrome',[[.88,.874,s*.660],[-1.09,.882,s*.662]],.008,{seg:8});
          pipe('metal','chrome',[[1.80,.665,s*.752],[0,.668,s*.760],[-1.80,.665,s*.750]],.0085,{seg:8});for(const x of [.42,-.20,-.80])box('dull','iron',x,.56,s*(.7535),.007,.56,.006,{b:.001});for(const x of [-.08,-.70])add('metal','chrome',soft(.135,.022,.022,.009),[x,.762,s*.744]);
          add('metal','chrome',ball(.055,(x,y)=>Math.abs(y)>.6?.75:1,16,10),[.70,.955,s*.745]);pipe('metal','chrome',[[.70,.90,s*.70],[.70,.935,s*.735]],.008,{seg:6});box('dull','iron',.02,.262,s*.735,1.62,.05,.03);}
        for(const s of [-1,1]){pipe('metal','chrome',[[s*1.70,.475,-.775],[s*1.87,.475,-.768],[s*1.945,.475,-.70],[s*1.958,.475,-.35],[s*1.960,.475,0],[s*1.958,.475,.35],[s*1.945,.475,.70],[s*1.87,.475,.768],[s*1.70,.475,.775]],(t,a)=>.024+.026*Math.abs(Math.sin(a)),{seg:12});}
        within([1.978,.475,0],[0,Math.PI/2,0],()=>sheet('plate',0,0,.006,.40,.092));within([-1.978,.475,0],[0,-Math.PI/2,0],()=>sheet('plate',0,0,.006,.40,.092));
        within([1.926,.685,0],[0,Math.PI/2,0],()=>{add('dull','iron',soft(1.30,.185,.020,.012),[0,0,.002]);for(let i=0;i<5;i++)box('metal','chrome',0,-.062+i*.031,.014,.70,.008,.010,{b:.002});for(const s of [-1,1])for(const x of [.44,.565]){add('metal','chrome',ring(.066,.010,{seg:24}),[s*x,0,.016],AWAY);add('gloss','white',turned([[0,0],[.060,0],[.050,.020],[.028,.032],[0,.036]],22,.2),[s*x,0,.006],AWAY);}});
        within([-1.926,.690,0],[0,-Math.PI/2,0],()=>{for(const s of [-1,1]){add('metal','chrome',soft(.325,.150,.016,.018),[s*.50,0,0]);add('gloss','red',soft(.185,.125,.030,.014),[s*.555,0,.006]);add('gloss','yellow',soft(.058,.125,.030,.014),[s*.425,0,.006]);add('gloss','white',soft(.050,.125,.030,.014),[s*.367,0,.006]);}});
        for(const [z,a] of [[-.30,.30],[.22,.30]])pipe('dull','iron',[[.90,.905,z],[.80,.965,z+.12],[.70,1.035,z+a]],.006,{seg:6});pipe('metal','rust',[[-1.80,.235,.42],[-1.955,.225,.42]],.020,{seg:10});},
      kiosk(){
        // Open late: a hatch with the light on, a shelf to eat at, a menu.
        box('dull','stone',0,.05,0,2.36,.10,1.5,{b:.02});box('paint','teal',0,.62,0,2.268,1.08,1.415);
        for(let i=0;i<14;i++)box('paint','teal',-1.053+i*.162,.62,.700,.150,1.05,.026,{b:.008});for(const s of [-1,1])for(let i=0;i<8;i++)box('paint','teal',s*1.128,.62,-.595+i*.170,.026,1.05,.158,{b:.008});for(let i=0;i<14;i++)box('paint','teal',-1.053+i*.162,1.15,-.700,.150,2.08,.026,{b:.008});
        for(const x of [-1.10,1.10])for(const z of [-.67,.67])box('paint','cream',x,1.68,z,.10,1.12,.10,{b:.014});box('paint','teal',-.86,1.66,0,.03,1.0,1.30);
        add('lit',0xffc27a,soft(1.98,.90,.02,.01),[0,1.70,.40]);for(const x of [-.36,.36])box('paint','cream',x,1.68,.69,.05,1.04,.06,{b:.010});
        // Bottles and somebody's shelf, dark against the light.
        for(let i=0;i<10;i++)bottle('dull','iron',-.88+i*.195,1.225,.50,.26+.05*((i*7)%3));box('dull','woodDark',0,1.86,.48,1.9,.028,.10);for(let i=0;i<8;i++)i%3?add('dull',i%2?'red':'woodDark',can(.045,.13),[-.76+i*.215,1.94,.48]):add('dull','woodDark',soft(.13,.15,.07,.012),[-.76+i*.215,1.95,.48]);
        box('dull','wood',0,1.20,.84,2.2,.045,.30,{b:.014});for(const x of [-.9,0,.9])pipe('metal','iron',[[x,1.175,.95],[x,1.08,.88],[x,1.00,.735]],.013,{seg:8});add('metal','chrome',turned([[0,0],[.035,0],[.038,.09],[.030,.10],[0,.10]],16),[.62,1.225,.86]);add('gloss','red',turned([[0,0],[.026,0],[.026,.11],[.010,.135],[.006,.16],[0,.16]],14),[.72,1.225,.88]);add('gloss','yellow',turned([[0,0],[.026,0],[.026,.11],[.010,.135],[.006,.16],[0,.16]],14),[.79,1.225,.86]);
        add('lit',0xffb45c,soft(.02,.84,.80,.008),[1.150,1.66,.05]);for(const z of [-.38,.05,.48])box('paint','cream',1.165,1.66,z,.03,.90,.045,{b:.008});for(const y of [1.21,2.11])box('paint','cream',1.165,y,.05,.03,.05,.90,{b:.008});
        box('paint','red',0,2.290,.04,2.50,.10,1.70,{b:.016});add('paint','cream',soft(2.50,.20,.040,.014),[0,2.225,.905]);sheet('grill',0,2.225,.9265,2.10,.17);
        add('paint','steelDark',stack([[2.335,-1.26,1.26,.86,.03],[2.37,-1.26,1.26,.86,.03],[2.70,-.66,.66,.32,.03],[2.74,-.60,.60,.27,.03]],{lid:true}),[0,0,.0]);round('metal','steelDark',.38,2.70,-.10,.07,.18);
        sheet('menu',-.72,.70,.716,.38,.53,.01);sheet('gig2',.64,.74,.716,.30,.42,-.03);},
      booth(){
        box('dull','stone',0,.04,0,.94,.08,.94,{b:.016});for(const x of [-.41,.41])for(const z of [-.41,.41])box('paint','green',x,1.16,z,.075,2.16,.075,{b:.014});box('paint','green',0,.42,-.41,.76,.68,.045);for(const s of [-1,1]){box('paint','green',s*.41,.42,0,.045,.68,.76);add('paint','green',soft(.018,.50,.56,.008),[s*.436,.42,0]);}
        for(const s of [-1,1]){for(const y of [1.14,1.52,1.90])box('paint','green',s*.41,y,0,.028,.036,.76,{b:.008});for(const y of [1.14,1.52,1.90])if(s<0||y>1.8)box('paint','green',0,y,s*.41,.76,.036,.028,{b:.008});}
        add('paint','green',stack([[2.215,-.47,.47,.47,.03],[2.305,-.47,.47,.47,.03],[2.33,-.44,.44,.44,.04],[2.385,-.32,.32,.32,.06],[2.41,-.16,.16,.16,.06]],{lid:true,sharp:.4}));add('lit',0xffe0b0,soft(.885,.13,.885,.012),[0,2.140,0]);
        add('lit',0xffd9a0,soft(.74,1.24,.02,.008),[0,1.42,-.385]);
        // The telephone: a coin box, a hook with its receiver, and the cord.
        add('paint','iron',soft(.30,.42,.12,.024),[0,1.30,-.32]);add('metal','steelDark',soft(.24,.16,.012,.008),[.02,1.23,-.256]);for(let i=0;i<12;i++)round('gloss','cream',.0+(i%3)*.036,1.445-Math.floor(i/3)*.030,-.257,.011,.010,{turn:AWAY,seg:10});add('metal','chrome',soft(.05,.012,.010,.004),[.10,1.45,-.256]);
        pipe('dull',0x101315,[[-.105,1.215,-.235],[-.108,1.24,-.215],[-.108,1.33,-.208],[-.108,1.42,-.215],[-.105,1.445,-.235]],.019,{seg:10});for(const y of [1.215,1.445])add('dull',0x101315,ball(.031,()=>1,14,8),[-.105,y,-.240]);pipe('metal','steel',Array.from({length:46},(_,k)=>{const t=k/45,a=t*60;return [-.105+.16*Math.sin(t*Math.PI)*0+.10*t+Math.cos(a)*.010,1.19-.30*Math.sin(t*Math.PI)*.8,-.235+Math.sin(a)*.010];}),.004,{seg:5});
        box('paint','yellow',0,.98,-.28,.42,.026,.22,{b:.008});within([.02,.995,-.27],[-Math.PI/2,0,.06],()=>sheet('news',0,0,.012,.26,.18));sheet('cat',.0,.44,-.436,.26,.36,.03,true);},
      tram(){
        // Number 3, green and cream, its front to -x. What people ride in this story,
        // so it is the size of one: 2.4 m wide and a step up from the street.
        const X0=-3.55,X1=6.1,lv=(y,nose,hw,r=.34)=>[y,X0+nose,X1,hw,r];
        add('gloss','tram',stack([lv(.36,.09,1.13),lv(.40,.05,1.165),lv(.62,.02,1.18),lv(1.26,0,1.19),lv(1.30,.002,1.188)],{turns:7}),undefined,undefined,{shade:.05});
        add('gloss','tramCream',stack([lv(1.30,.0,1.196),lv(1.37,.0,1.196),lv(1.385,.004,1.186),lv(1.90,.05,1.17),lv(2.44,.13,1.135),lv(2.50,.14,1.13)],{turns:7}),undefined,undefined,{shade:.05});
        add('paint','grey',stack([lv(2.50,.12,1.15),lv(2.54,.12,1.15),lv(2.66,.19,1.08),lv(2.80,.34,.90,.4),lv(2.90,.62,.60,.4),lv(2.93,.95,.30,.28)],{turns:7,lid:true,sharp:.3}),undefined,undefined,{shade:.05});
        box('dull','iron',(X0+X1)/2+.2,.31,0,X1-X0-.7,.16,2.0);
        for(const x of [-2.15,-.95,3.5,4.7]){for(const s of [-1,1]){round('metal','steelDark',x,.33,s*.74,.33,.12,{turn:AWAY});round('metal','iron',x,.33,s*.815,.10,.06,{turn:AWAY});}}for(const x of [-1.55,4.1])for(const s of [-1,1])add('paint','iron',soft(1.9,.16,.10,.03),[x,.36,s*.90]);
        // Windows along the side: rubber, glass with the light on, a pane that slides, and who is on it.
        const lean=.060,W=(x,w,h,y,side,dark)=>within([x,y,side*(1.166-(y-1.90)*.062)],[-lean*side,side>0?0:Math.PI,0],()=>{flat('dull','iron',oblong(w+.075,h+.075,.09),.020,[0,0,.004],undefined,.006);flat(dark?'glass':'lit',dark?'glass':0xffbe74,oblong(w,h,.065),.012,[0,0,.013],undefined,.003);if(!dark&&w>.7){box('paint','cream',0,h*.22,.022,w-.02,.026,.010,{b:.004});for(let n=rnd()<.34?0:rnd()<.3?2:1;n>0;n--){const at=(n>1?-.24:.10)+(rnd()-.5)*.26,hat=rnd()<.4,k0=.88+rnd()*.22,up=(rnd()-.5)*.09,look=(rnd()-.5)*.05,q=([a,b])=>[Math.max(-w*.49,Math.min(w*.49,at+a*k0)),Math.max(-h*.485,b*k0+up)];flat('dull',0x2a1a10,[...Array.from({length:14},(_,k)=>{const a=k/13*Math.PI;return [look+Math.cos(a)*(hat?.112:.102),-.085+Math.sin(a)*.122];}),[look-.105,-.115],[look-.055,-.165],[-.19,-.225],[-.235,-.46],[.235,-.46],[.19,-.225],[look+.055,-.165]].map(q),.004,[0,0,.0205+n*.002],undefined,.001);}}});
        for(const side of [1,-1]){const doors=side>0?[-2.72,1.62]:[];for(const x of side>0?[-1.585,-.545,.495,2.86,3.93,5.00]:[-2.35,-1.27,-.19,.89,1.97,3.05,4.13,5.21])W(x,.93,.86,1.94,side);
          // Folding doors, two leaves each, a step under them.
          for(const d of doors){within([d,1.36,side*1.172],[-.020*side,0,0],()=>{flat('dull','iron',oblong(1.24,1.98,.06),.030,[0,.02,.004],undefined,.006);for(const l of [-1,1]){add('gloss','tram',soft(.575,1.90,.030,.012),[l*.296,.01,.012],undefined,{shade:.05});flat('dull','iron',oblong(.415,1.52,.06),.012,[l*.296,.10,.027],undefined,.004);flat('lit',0xffc684,oblong(.365,1.47,.045),.010,[l*.296,.10,.031],undefined,.003);}pipe('metal','chrome',[[-.052,-.30,.045],[-.052,-.27,.062],[-.052,.22,.062],[-.052,.25,.045]],.011,{seg:8});});box('metal','steelDark',d,.335,side*1.12,1.16,.035,.20,{b:.008});}
          pipe('gloss','tramCream',[[X0+.42,.80,side*1.190],[X1-.1,.80,side*1.190]],.012,{seg:8});}
        // Its face: the driver's glass, the number over it, two lamps, a bumper.
        within([X0-.006,1.93,0],[0,-Math.PI/2,0],()=>{within([0,0,-.055],[-.115,0,0],()=>{flat('dull','iron',oblong(1.90,1.02,.16,6),.020,[0,0,.004],undefined,.006);flat('glass',0x2c2013,oblong(1.82,.94,.13,6),.012,[0,0,.013],undefined,.003);flat('dull',0x120c08,[...Array.from({length:12},(_,k)=>{const a=k/11*Math.PI;return [.36+Math.cos(a)*.10,-.02+Math.sin(a)*.17];}),[.30,-.09],[.13,-.17],[.10,-.45],[.62,-.45],[.59,-.17],[.42,-.09]],.004,[0,0,.0215],undefined,.001);for(const s of [-1,1])pipe('dull','iron',[[s*.18,-.46,.030],[s*.44,-.10,.034],[s*.62,.12,.032]],.009,{seg:6});});
          add('dull','iron',soft(1.16,.27,.10,.03),[0,.700,-.13],[-.2,0,0]);within([0,.700,-.070],[-.2,0,0],()=>{const n=[[-.055,.075],[-.02,.092],[.028,.088],[.048,.055],[.030,.018],[-.008,.004],[.034,-.012],[.056,-.050],[.034,-.088],[-.02,-.095],[-.058,-.074]];add('lit',0xffc060,tube(n.map(([a,b])=>[a*1.05-.38,b*1.05,0]),.0145,{seg:8}));// K A L L I O, each letter the lines it is written with.
            const K=[[[0,-1],[0,1]],[[1,1],[.06,0],[1,-1]]],A=[[[0,-1],[.5,1],[1,-1]],[[.2,-.35],[.8,-.35]]],L=[[[0,1],[0,-1],[.85,-1]]],I=[[[0,-1],[0,1]]],O=[[[.5,1],[.08,.7],[0,0],[.08,-.7],[.5,-1],[.92,-.7],[1,0],[.92,.7],[.5,1]]];
            [[K,-.17],[A,-.06],[L,.055],[L,.155],[I,.26],[O,.315]].forEach(([word,x])=>word.forEach(line=>add('lit',0xffc060,tube(line.map(([a,b])=>[x+a*.078,b*.066,0]),.0105,{seg:8}))));});});
        for(const z of [-.66,.66])within([X0-.004,.86,z],[0,0,Math.PI/2],()=>{add('metal','chrome',turned([[.115,-.02],[.150,-.01],[.152,.020],[.128,.034],[.118,.022]],28));add('lit',0xfff0d0,turned([[0,.028],[.06,.026],[.118,.012],[.118,0],[0,0]].reverse(),26,.2));});
        for(const z of [-.90,.90])within([X0+.05,.86,z],[0,0,Math.PI/2],()=>add('gloss','yellow',turned([[0,0],[.055,0],[.050,.03],[0,.045]],18,.3)));
        add('gloss','iron',tube([[X0+.34,.50,-1.175],[X0+.10,.50,-1.06],[X0-.035,.50,-.80],[X0-.06,.50,0],[X0-.035,.50,.80],[X0+.10,.50,1.06],[X0+.34,.50,1.175]],(t,a)=>.035+.055*Math.abs(Math.sin(a)),{seg:12}));
        for(const s of [-1,1]){pipe('dull','iron',[[X0+.20,2.30,s*1.10],[X0-.06,2.28,s*1.17],[X0-.10,2.10,s*1.175]],.013,{seg:8});add('gloss','iron',soft(.06,.30,.17,.026),[X0-.11,1.98,s*1.155]);}
        // On the roof: boxes, and the arm that reaches for the wire.
        add('paint','grey',soft(1.7,.24,1.1,.05),[3.6,3.00,0]);add('paint','grey',soft(.9,.18,.9,.05),[-1.55,2.96,0]);for(const z of [-.42,.42]){round('gloss','cream',.55,2.98,z,.05,.16);round('gloss','cream',1.55,2.98,z,.05,.16);}box('metal','iron',1.05,3.07,0,1.25,.05,1.05,{b:.01});
        for(const z of [-.36,.36]){pipe('metal','iron',[[.60,3.10,z],[1.72,3.72,z*.72],[.86,4.40,z*.60]],.021,{seg:8});}pipe('metal','iron',[[1.72,3.72,-.27],[1.72,3.72,.27]],.018,{seg:8});pipe('metal','steel',[[.86,4.38,-.62],[.86,4.45,-.44],[.86,4.47,0],[.86,4.45,.44],[.86,4.38,.62]],.018,{seg:8});},
      cellar(){
        // Stone steps down to a cellar with its light on. The railing went for scrap; its feet are still there.
        const H=.51,D=1.36,n=6,rise=.155,run=.165;
        for(const s of [-1,1]){box('dull','brick',s*(H+.03),-D/2,0,.06,D,1.14,{b:.004});box('dull','brick',0,-D/2,s*(H+.03),1.02,D,.06,{b:.004});}
        for(const s of [-1,1])for(let r=0;r<5;r++)for(let i=0;i<4;i++)box('dull',rnd()<.2?'rust':'brick',s*(H-.004),-.13-r*.235,-.38+i*.255+(r%2)*.06,.018,.20,.232,{b:.006});
        for(let r=0;r<2;r++)for(let i=0;i<4;i++)box('dull','brick',-.375+i*.25,-.10-r*.08,-H+.004,.235,.066,.018,{b:.005});
        for(let i=0;i<n;i++){const y=-.13-i*rise,z=-H+run*(i+.5);box('dull',i<2?'stone':i<4?0x9a8a70:0xb08a58,0,(y-D)/2,z,1.0,y+D,run,{b:.012,shade:.12});box('dull',i<2?0xa5aaa4:0xc09a66,0,y+.004,z+run/2-.018,1.0,.022,.030,{b:.006});}
        box('dull',0xa97b48,0,-D+.01,.47,1.0,.02,.10);
        // The bulb down there, in its cage, and the door it is over.
        add('lit',0xffc06a,soft(.02,.60,.20,.008),[H-.012,-.98,.36]);box('paint','teal',H-.016,-.98,.24,.03,.64,.03,{b:.006});box('paint','teal',H-.016,-.98,.48,.03,.64,.03,{b:.006});
        for(const s of [-1,1]){add('lit',0xffcf86,ball(.045,()=>1,14,10),[s*(H-.075),-.40,.22]);for(const a of [-.05,0,.05])pipe('metal','iron',[[s*H,-.33,.22+a],[s*(H-.10),-.33,.22+a*.9],[s*(H-.135),-.40,.22+a*.8],[s*(H-.10),-.47,.22+a*.9],[s*H,-.47,.22+a]],.006,{seg:6});}
        // Granite round the top, worn where people turned.
        for(const s of [-1,1]){box('dull','granite',s*.545,.026,0,.08,.075,1.17,{b:.016,bare:1.5});box('dull','granite',0,.026,s*.545,1.02,.075,.08,{b:.016,bare:1.5});}
        for(const x of [-1,1])for(const z of [-1,1]){const h=z<0?.38+rnd()*.06:.12+rnd()*.10;round('metal','iron',x*.545,.06+h/2,z*.545,.017,h,{seg:10});round('metal','iron',x*.545,.068,z*.545,.034,.018,{seg:12});if(z<0)add('metal','iron',ball(.026,()=>1,10,8),[x*.545,.06+h,z*.545]);}
        beer(-.32,-.28,-.27,'blue',true);bottle('glass','green',.36,-.435,-.12,.27);},
      workpit(){
        // The pit you stand in to get under a car: steel round the edge, painted so that nobody walks into it.
        const H=.51,D=1.26;
        for(const s of [-1,1]){box('dull','stone',s*(H+.03),-D/2,0,.06,D,1.14,{b:.004});box('dull','stone',0,-D/2,s*(H+.03),1.02,D,.06,{b:.004});box('wet','plastic',s*(H-.002),-D+.16,0,.012,.32,1.0,{b:.002});}
        box('dull',0x6a5f50,0,-.42,-H+.008,1.0,.05,.016,{b:.003});box('dull',0x6a5f50,0,-.82,-H+.008,1.0,.05,.016,{b:.003});
        box('wet',0x100f10,0,-D+.012,0,1.02,.024,1.02,{b:.002});
        for(const s of [-1,1])for(let i=0;i<7;i++){const c=i%2?0x15181a:'yellow',w=1.17/7,at=-.585+w*(i+.5);box('paint',c,at,.014,s*.545,w-.003,.045,.08,{b:.006,bare:1.6});if(i&&i<6)box('paint',c,s*.545,.014,at,.08,.045,w-.003,{b:.006,bare:1.6});}
        // The ladder, a lamp on its hook, a tray of old oil, and a rag.
        for(const x of [.12,.40])box('metal','steel',x,-D/2+.06,-H+.075,.035,D+.02,.035,{b:.008});for(let i=0;i<5;i++)round('metal','steel',.26,-.14-i*.23,-H+.075,.014,.28,{turn:LIE,seg:10});
        within([-H+.07,-.44,-.12],[0,0,.12],()=>{add('lit',0xffe2a8,soft(.055,.30,.07,.02),[0,0,0]);for(const y of [-.17,.17])add('paint','red',soft(.075,.05,.09,.018),[0,y,0]);pipe('metal','iron',[[0,.19,0],[0,.25,0],[-.04,.28,0]],.007,{seg:6});});
        add('metal','steelDark',turned([[0,0],[.17,0],[.20,.07],[.21,.075],[.19,.07],[.165,.02],[0,.02]],24),[-.14,-D+.03,.16]);add('wet',0x0a0808,turned([[0,0],[.18,0]].map(([r,h])=>[r,h+.045]).reverse(),24),[-.14,-D+.03,.16]);
        add('dull','red',soft(.20,.012,.14,.006),[.30,.045,.545],[0,.4,0]);box('dull','red',.31,-.05,H-.012,.12,.16,.012,{b:.005});},
      basin(){
        // An old granite trough: horses once, pigeons now. The tap over it still runs.
        add('dull','granite',turned([[0,.02],[.36,0],[.385,.012],[.40,.07],[.42,.10],[.505,.34],[.525,.40],[.545,.41],[.548,.50],[.535,.515],[.455,.515],[.445,.50],[.425,.36],[.34,.22],[0,.20]],44),undefined,undefined,{bare:1.5});
        add('glass',0x24434c,turned([[.448,.435],[.20,.438],[0,.438]],40),undefined,undefined,{shade:.04});
        for(const r of [.10,.17,.25])add('glass',0x5f8890,ring(r,.0045,{seg:34}),[-.02,.440,-.16]);
        // Leaves on the water and what somebody left on the edge.
        for(let i=0;i<9;i++){const a=rnd()*6.28,r=.12+rnd()*.28;add('dull',i%3?'ochre':'yellow',soft(.050+rnd()*.03,.006,.030+rnd()*.012,.003),[Math.cos(a)*r,.445,Math.sin(a)*r],[0,rnd()*6,0]);}
        beer(.44,.515,.22,'blue');
        // The post, its spout, and the thread of water.
        box('dull','granite',0,.46,-.485,.17,.92,.14,{b:.02,bare:1.5});box('dull','stone',0,.945,-.485,.21,.06,.18,{b:.018});pipe('metal','chrome',[[0,.76,-.42],[0,.775,-.32],[0,.765,-.22],[0,.72,-.18]],.017,{seg:12});add('glass',0xa9c6cc,can(.0065,.275,.009,8),[0,.578,-.176]);},
      tug(){
        // Moored along x, its bow to -x; the quay is y 0 and the water a metre down.
        const N=30,at=u=>{const x=-5.5+11*u,fore=Math.max(0,1-u*2.9),aft=Math.max(0,(u-.84)/.16);return {x,b:1.72*Math.sqrt(Math.max(0,1-fore**2.2))*(1-aft*aft*.28)+.015,top:.62+fore**1.5*.78+aft*.10,fore};};
        const row=(u,ys)=>{const k=at(u),l=ys.map(([t,w])=>[k.x+(1-w)*(u<.35?2.6*(1-u/.35):0),t(k),k.b*w]);return l;};
        const plate_=(feel,color,ys)=>{for(const s of [-1,1])add(feel,color,skin(Array.from({length:N+1},(_,i)=>row(i/N,ys).map(([x,y,z])=>[x,y,z*s])),{inside:[0,-.3,0],sharp:.55}),undefined,undefined,{shade:.05});const end=row(1,ys);add(feel,color,skin([end.map(([x,y,z])=>[x,y,z]),end.map(([x,y,z])=>[x+.04,y,0]),end.map(([x,y,z])=>[x,y,-z])],{inside:[0,-.3,0],sharp:.3}),undefined,undefined,{shade:.05});};
        plate_('gloss','iron',[[k=>k.top,1],[k=>k.top*.55,.992],[k=>.05,.975],[()=>-.35,.935]]);plate_('gloss','red',[[()=>-.35,.935],[()=>-.80,.885],[()=>-1.30,.80]]);
        for(const [dy,r,c] of [[.02,.052,'cream'],[-.20,.034,'rubber']])for(const s of [-1,1])pipe('paint',c,Array.from({length:N+1},(_,i)=>{const k=at(i/N);return [k.x,k.top+dy,s*(k.b*.998+.012)];}),r,{seg:9});
        add('dull','woodDark',skin(Array.from({length:N+1},(_,i)=>{const k=at(i/N);return [-1,-.5,0,.5,1].map(q=>[k.x,k.top-.16+.02*(1-q*q),q*k.b]);}),{inside:[0,-5,0],sharp:.2}));for(let i=-6;i<=6;i++)box('dull','iron',.7,.475,i*.22,7.4,.006,.010,{b:.001});
        // The house: cabins below, the wheelhouse on top, its windows lit.
        add('gloss','white',soft(4.3,1.25,2.25,.07),[.55,1.10,0],undefined,{shade:.05});add('paint','teal',soft(4.52,.09,2.47,.035),[.55,1.75,0]);
        for(const x of [-1.05,-.15,.75,1.65])for(const z of [-1,1]){add('metal','chrome',ring(.172,.028,{seg:26}),[x,1.18,z*1.132],AWAY);add('lit',0xffc27a,can(.165,.02,.165,24),[x,1.18,z*1.128],AWAY);for(let i=0;i<6;i++)bolt(x+Math.cos(i*1.047)*.172,1.18+Math.sin(i*1.047)*.172,z*1.160,.009);}
        add('gloss','wood',soft(.56,1.06,.035,.02),[2.32,1.02,1.128]);round('metal','chrome',2.14,1.0,1.158,.022,.03,{turn:AWAY});add('metal','chrome',ring(.10,.014,{seg:22}),[2.32,1.32,1.148],AWAY);
        const house=(y,h,o=0)=>stack([[y,-1.40-o,.50+o,.925+o,.12],[y+h,-1.40-o,.50+o,.925+o,.12]],{turns:4});add('gloss','white',house(1.78,.66),undefined,undefined,{shade:.05});add('gloss','white',house(2.93,.17),undefined,undefined,{shade:.05});add('lit',0xffb45c,house(2.42,.53,-.035));
        for(const z of [-1,1])for(const x of [-1.27,-.70,-.18,.37])box('gloss','white',x,2.69,z*.905,.075,.56,.055,{b:.012});for(const x of [-1.385,.485])for(const z of [-.55,-.18,.18,.55])box('gloss','white',x,2.69,z,.055,.56,.060,{b:.012});for(const y of [2.435,2.945])add('gloss','white',house(y-.02,.04,.012),undefined,undefined,{shade:.05});
        add('paint','teal',stack([[3.09,-1.56,.66,1.08,.14],[3.13,-1.58,.68,1.10,.14],[3.18,-1.54,.64,1.06,.14],[3.215,-1.2,.3,.7,.14]],{lid:true,sharp:.4}));
        // Whoever is up there.
        flat('dull','iron',[...Array.from({length:14},(_,k)=>{const a=k/13*Math.PI;return [Math.cos(a)*.088,.10+Math.sin(a)*.115];}),[-.05,.045],[-.17,-.02],[-.20,-.26],[.20,-.26],[.17,-.02],[.05,.045]],.012,[-.44,2.67,.886],undefined,.002);box('dull','iron',-.44,2.815,.886,.22,.024,.016,{b:.006});
        add('gloss','red',turned([[.37,0],[.365,.10],[.335,1.10],[.35,1.12],[.35,1.17],[.33,1.18],[.27,1.17],[.27,1.0],[0,1.0]],34),[1.55,1.80,0]);add('gloss','iron',turned([[.348,.88],[.336,1.105],[.36,1.115],[.36,1.18],[.33,1.19]],34),[1.55,1.80,0]);add('gloss','cream',turned([[.361,.56],[.357,.70],[.350,.70]],34),[1.55,1.80,0]);pipe('metal','chrome',[[1.13,1.82,.12],[1.14,2.5,.12],[1.15,3.0,.12]],.028,{seg:10});
        pipe('paint','iron',[[-.10,3.18,0],[-.10,4.92,0]],.036,{seg:12});pipe('paint','iron',[[-.10,4.35,-.55],[-.10,4.35,.55]],.024,{seg:10});for(const z of [-.45,.45]){add('metal','iron',can(.075,.03),[-.10,4.33,z]);add('lit',0xfff0d0,turned([[.05,0],[.066,.02],[.066,.11],[.04,.14],[0,.145]],18,.4),[-.10,4.18,z]);}pipe('paint','iron',[[3.9,.48,0],[3.9,2.2,0]],.034,{seg:10});for(const a of [-1,1])pipe('dull','iron',[[-.10,4.85,0],[a>0?3.9:-4.7,a>0?2.18:1.32,0]],.007,{seg:5});
        // Rails, a ring to throw, bitts, rope, and the tyres down the side it is moored by.
        for(const s of [-1,1]){pipe('paint','white',[[-3.3,1.55,s*1.20],[-2.9,1.55,s*1.40],[-1.7,1.52,s*1.45]],.019,{seg:8});for(const [x,z] of [[-3.3,1.20],[-2.5,1.43],[-1.7,1.45]])pipe('paint','white',[[x,.55,s*z],[x,1.55,s*z]],.016,{seg:8});}
        within([-.45,2.08,.945],[Math.PI/2,0,0],()=>{for(let k=0;k<8;k++){const a0=k*Math.PI/4;add('gloss',k%2?'red':'white',tube(Array.from({length:6},(_,j)=>{const a=a0+j/5*Math.PI/4;return [Math.cos(a)*.21,0,Math.sin(a)*.21];}),.050,{seg:10}),undefined,undefined,{shade:.06});}});
        for(const z of [-.35,.35])add('paint','iron',turned([[0,0],[.12,0],[.10,.04],[.095,.46],[.13,.48],[.13,.54],[.11,.56],[0,.56]],18),[3.1,.46,z]);round('paint','iron',3.1,.84,0,.05,1.0,{turn:AWAY});
        const coil=[];for(let k=0;k<=110;k++){const t=k/110,a=t*Math.PI*2*3.2;coil.push([4.4+Math.cos(a)*(.42-.06*t),.51+t*.20,-.3+Math.sin(a)*(.42-.06*t)]);}pipe('dull','rope',coil,(t,a)=>.040+.006*Math.cos(3*a+t*420),{seg:10});
        for(const x of [-3.6,-2.2,-.8,.6,2.0,3.4,4.7]){const k=at((x+5.5)/11);within([x,.10,k.b+.075],[Math.PI/2,0,0],()=>tyre(0,0,0,[0,0,0],18,.86));pipe('dull','rope',[[x,k.top+.02,k.b-.02],[x,k.top-.02,k.b+.07],[x,.34,k.b+.10]],.014,{seg:6});}},
    })[name]();
    const out={};
    for(const [kind,list] of Object.entries(bins))if(list.length)out[kind]=join(list,kind==='paper');
    return out;
  }
  /** Many parts as one piece of geometry. */
  function join(list,paper){
    const g=new T.BufferGeometry(),sizes={p:['position',3],n:['normal',3],c:['color',3],f:['feel',3],...(paper?{u:['uv',2]}:{}),...(list[0]?.h?{h:['home',2]}:{})};
    for(const [k,[name,size]] of Object.entries(sizes)){const arr=new Float32Array(list.reduce((n,s)=>n+s[k].length,0));let o=0;for(const s of list){arr.set(s[k],o);o+=s[k].length;}g.setAttribute(name,new T.BufferAttribute(arr,size));}
    const total=g.attributes.position.count,index=new (total>65535?Uint32Array:Uint16Array)(list.reduce((n,s)=>n+s.i.length,0));let o=0,from=0;for(const s of list){for(let k=0;k<s.i.length;k++)index[o+k]=s.i[k]+from;o+=s.i.length;from+=s.p.length/3;}g.setIndex(new T.BufferAttribute(index,1));return g;
  }
  /** Everything in `list` ([name,x,y,z,rotation]) as at most three meshes. Far
   *  and big things, a tram, a boat, stand where no lamp throws their shadow
   *  anywhere anybody sees: `shadows` false. */
  function stand(list,shadows=true){
    const group=new T.Group(),bins={},paint=thingsMaterial(T,posters,list.some(([n])=>THINGS[n].deep));group.name='things';
    list.forEach(([name,x,y,z,r=0],i)=>{for(const [kind,g] of Object.entries(make(name,i+1))){g.applyMatrix4(new T.Matrix4().makeRotationY(r).setPosition(x,y,z));const a=g.attributes;(bins[kind]??=[]).push({p:a.position.array,n:a.normal.array,c:a.color.array,f:a.feel.array,...(a.uv?{u:a.uv.array}:{}),h:Float32Array.from({length:a.position.count*2},(_,k)=>k%2?z:x),i:g.index.array});}});
    for(const [kind,parts] of Object.entries(bins)){const m=new T.Mesh(join(parts,kind==='paper'),paint[kind]);m.name='things-'+kind;m.castShadow=shadows&&kind==='solid';m.receiveShadow=true;m.raycast=()=>{};group.add(m);}
    return group;
  }
  return {make,stand};
}
