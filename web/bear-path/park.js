import {EDGES} from '../fight-module/cover-edges.js?v=3';
import {createThings} from '../crew-run/things.js?v=4';
import {dress,PITS} from '../crew-run/layouts.js?v=12';
import * as T from 'three';
import {developmentLook} from './development-look.js?v=7';

// D009: Ink & Stone and Cold Street are compared prototypes, not final approval.
// They share geometry and encounter anchors; switching only changes art state.
// Physical staging is compressed fiction, not a survey of the real park.
export function buildKarhupuisto(world,renderer,cover,position,assets,initialStyle='ink',development=false,directed=false,night=null,pits=null){
  if(!assets?.bear||!assets?.ground)throw Error('The park assets did not load.');
  world.background=new T.Color('#101d25');world.fog=new T.Fog('#172832',19,45);
  renderer.toneMappingExposure=1;
  const group=new T.Group();group.name='Karhupuisto';world.add(group);
  const geometries={box:new T.BoxGeometry(1,1,1),round:new T.IcosahedronGeometry(1,2),
    trunk:new T.CylinderGeometry(.7,1,1,12),rod:new T.CylinderGeometry(1,1,1,10),
    canopy:new T.PlaneGeometry(2,2),leaf:new T.IcosahedronGeometry(1,0)};
  const palette={stone:0x79796d,granite:0x594b4d,plinth:0x40292a,iron:0x293e3d,wood:0x644b32,
    soil:0x303b30,grass:0x4a5739,bark:0x483d30,gold:0x94753b,ochre:0x665d34,
    olive:0x3f5036,plaster:0x667176,brick:0x675c51,night:0x223239,window:0x152b32,
    trim:0x465354,leaf:0x987641,cream:0xd0b87e,wet:0x314650,rust:0x7e5038,
    scar:0x9a8770,parcel:0xb39c70,poster:0xabaa95,tram:0x315a4b};
  const mats=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='wet'?.34:.94,metalness:k==='iron'?.2:0})]));
  mats.glow=new T.MeshBasicMaterial({color:0xffdb88});
  mats.lit=new T.MeshStandardMaterial({color:0x987848,emissive:0xc08b43,emissiveIntensity:.8,roughness:1});
  const bins=new Map(),dummy=new T.Object3D();
  function shape(kind,material,x,y,z,sx,sy,sz,rz=0,ry=0){
    const key=kind+':'+material;if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({x,y,z,sx,sy,sz,rz,ry});
  }
  const box=(m,x,y,z,w,h,d,ry=0)=>shape('box',m,x,y,z,w,h,d,0,ry);
  const round=(m,x,y,z,w,h,d,rz=0,ry=0)=>shape('round',m,x,y,z,w,h,d,rz,ry);
  let seed=82731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};

  const hemisphere=new T.HemisphereLight(0x9db8ce,0x293b39,1.15);world.add(hemisphere);
  const sky=new T.DirectionalLight(0x9abbcf,1.4);sky.position.set(-4,9,7);world.add(sky);
  const lamps=[];
  // Ground albedo has no baked lights. Runtime upload is capped at 1024².
  const groundMaterial=new T.MeshStandardMaterial({map:assets.ground,color:0x85999b,roughness:.92});
  const grainStrength={value:.32};
  groundMaterial.onBeforeCompile=shader=>{shader.uniforms.parkGrain=grainStrength;shader.fragmentShader='uniform float parkGrain;\n'+shader.fragmentShader.replace('#include <map_fragment>','vec3 parkBaseColor=diffuseColor.rgb;\n#include <map_fragment>\ndiffuseColor.rgb=mix(parkBaseColor*.15,diffuseColor.rgb,parkGrain)*1.5;');};
  groundMaterial.customProgramCacheKey=()=>'park-gravel-blend-v1';
  const ground=new T.Mesh(new T.PlaneGeometry(40,44),groundMaterial);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;group.add(ground);
  // Small code-authored wear maps: directional strokes, broad chips, no random
  // full-screen grain. Every instance shares these same material/texture objects.
  function wearMap(wood=false){const c=document.createElement('canvas');c.width=256;c.height=128;const cx=c.getContext('2d');cx.fillStyle='#c5c4b9';cx.fillRect(0,0,256,128);
    for(let i=0;i<38;i++){cx.globalAlpha=.09+rand()*.16;cx.fillStyle=i%3?'#4d514b':'#f8edd6';const x=rand()*256,y=rand()*128;cx.fillRect(x,y,wood?20+rand()*130:8+rand()*40,wood?1+rand()*3:2+rand()*12);}
    cx.globalAlpha=.30;cx.fillStyle='#f5ebd2';cx.fillRect(0,1,256,2);cx.globalAlpha=.25;cx.fillStyle='#333e3d';cx.fillRect(0,124,256,4);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;}
  const woodMap=wearMap(true),masonryMap=wearMap();mats.wood.map=woodMap;
  for(const key of ['stone','granite','plaster','brick'])mats[key].map=masonryMap;
  // Cut foliage cards have irregular leaf silhouettes, rather than solid
  // polygon balloons. One small shared texture; alpha test keeps depth stable.
  const foliageCanvas=document.createElement('canvas');foliageCanvas.width=foliageCanvas.height=256;
  const fc=foliageCanvas.getContext('2d');
  for(let i=0;i<125;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.82,s=6+rand()*13;
    fc.fillStyle=['#87916b','#c7c499','#dfce91','#63774f'][i%4];fc.save();fc.translate(x,y);fc.rotate(rand()*6.28);fc.beginPath();fc.moveTo(-s,0);fc.lineTo(-s*.3,-s*.7);fc.lineTo(s*.55,-s*.46);fc.lineTo(s,0);fc.lineTo(0,s*.62);fc.closePath();fc.fill();fc.restore();}
  if(directed){
    // Larger asymmetric leaf clusters read as painted masses from overview;
    // sparse warm top edges, dark undersides, rather than evenly scattered dots.
    fc.clearRect(0,0,256,256);
    for(let i=0;i<94;i++){const angle=rand()*Math.PI*2,radius=Math.sqrt(rand())*100;
      const x=128+Math.cos(angle)*radius,y=128+Math.sin(angle)*radius*.80,size=11+rand()*13;
      const lit=y<110&&i%3!==0;fc.fillStyle=lit?['#dcc792','#c7b878','#b5b679'][i%3]:['#758665','#607563','#8b9567'][i%3];
      fc.save();fc.translate(x,y);fc.rotate(angle*.3);fc.beginPath();fc.moveTo(-size,0);fc.lineTo(-size*.7,-size*.4);fc.lineTo(-size*.08,-size*.65);fc.lineTo(size*.6,-size*.3);fc.lineTo(size,.16*size);fc.lineTo(size*.2,size*.62);fc.lineTo(-size*.4,size*.5);fc.closePath();fc.fill();
      if(lit){fc.strokeStyle='#e1d39b';fc.globalAlpha=.30;fc.lineWidth=1.5;fc.beginPath();fc.moveTo(-size*.7,-size*.3);fc.lineTo(-size*.08,-size*.53);fc.lineTo(size*.55,-size*.25);fc.stroke();fc.globalAlpha=1;}fc.restore();
    }
  }
  const foliageTexture=new T.CanvasTexture(foliageCanvas);foliageTexture.colorSpace=T.SRGBColorSpace;
  for(const name of ['gold','ochre','olive'])mats[name+'Foliage']=new T.MeshLambertMaterial({color:name==='gold'?0xe4c38a:name==='ochre'?0xc2b294:0xd3e0cf,map:foliageTexture,alphaTest:.45,side:T.DoubleSide,emissive:0x4c5634,emissiveIntensity:.15});
  mats.wet.transparent=true;mats.wet.opacity=.22;mats.wet.depthWrite=false;mats.wet.roughness=.85;
  // Municipal street beyond the park, framing buildings and a tram-stop edge.
  box('night',0,-.08,-12.4,38,.12,5);box('stone',0,.03,-9.85,36,.18,.2);
  for(const x of [-1.4,.1])box('iron',0,.001,-12+x,38,.025,.045);
  for(let i=0;i<7;i++)box('stone',-10+i*1.3,.012,-12.5,.55,.022,2.6);
  for(let block=0;block<5;block++){
    const x=-14+block*6.5,h=7+rand()*2;
    box(block%2?'brick':'plaster',x,h/2,-17,6.4,h,2.5);
    box('stone',x,.45,-15.65,6.4,.9,.28);box('trim',x,h,-15.65,6.6,.18,.45);
    box('stone',x,h-.28,-15.60,6.5,.10,.30);box('trim',x,h+.12,-16.6,6.6,.15,3);
    for(const y of [2.7,4.85])box('stone',x,y,-15.59,6.45,.09,.23);
    for(const dx of [-3.04,3.04]){box('stone',x+dx,h/2,-15.57,.20,h,.30);shape('rod','iron',x+dx-.1,h/2,-15.37,.035,h,.035);}
    box('trim',x,.88,-15.49,1.03,1.78,.23);box('night',x,.83,-15.33,.83,1.62,.04);
    box('iron',x+.26,.78,-15.26,.035,.22,.07);
    for(let floor=0;floor<3;floor++)for(let col=0;col<4;col++){
      const wx=x-2.25+col*1.5,wy=1.7+floor*2.15;
      box('trim',wx,wy,-15.67,.94,1.44,.18);
      box(rand()>.74?'lit':'window',wx,wy,-15.55,.71,1.2,.07);
      box('trim',wx,wy,-15.47,.045,1.21,.05);box('trim',wx,wy-.04,-15.45,.73,.045,.05);
      box('stone',wx,wy-.77,-15.43,1.08,.085,.30);box('stone',wx,wy+.76,-15.49,1.05,.13,.24);
    }
  }
  // A quiet static tram gives city context. No invented route or service claim.
  const tx=7.8,tz=-12.4;
  if(!directed){
  box('tram',tx,.88,tz,7.1,1.55,1.6);box('cream',tx,1.9,tz,7.1,.35,1.6);box('iron',tx,2.13,tz,7.2,.12,1.7);
  for(let n=0;n<7;n++){const x=tx-2.9+n*.94;box('trim',x,1.53,tz+.82,.81,.92,.04);box(n===0||n===6?'window':'lit',x,1.53,tz+.845,.66,.74,.025);}
  box('cream',tx,.80,tz+.82,6.8,.055,.04);
  for(const x of [tx-2.4,tx+2.4])shape('round','night',x,.24,tz,.39,.26,.68);
  shape('rod','iron',tx,2.63,tz,.025,1.05,.025,.55);shape('rod','iron',tx+.48,2.63,tz,.025,1.05,.025,-.55);
  box('iron',tx+.24,3.10,tz,1,.04,.1);}
  box('iron',0,directed?4.52:3.15,tz,38,.02,.025);

  function bed(x,z,w,d){
    box('soil',x,.08,z,w,.16,d);
    for(const side of [-1,1]){box('stone',x+side*w/2,.18,z,.14,.36,d+.15);box('stone',x,.18,z+side*d/2,w,.36,.14);}
    const count=Math.round(w*d*7);for(let i=0;i<count;i++){
      const px=x+(rand()-.5)*(w-.15),pz=z+(rand()-.5)*(d-.15);
      for(const angle of [0,Math.PI/2])shape('canopy',i%4?'oliveFoliage':'ochreFoliage',px,.33+rand()*.16,pz,.24+rand()*.13,.23+rand()*.16,1,0,angle);
    }
  }
  bed(-5.7,-.5,1.9,5.8);bed(5.9,-2,1.6,6);bed(-3.1,-7.6,3.4,1.5);bed(3.7,-7.6,4,1.5);
  // Low perimeter leaves the approach/escape lane open at the camera edge.
  for(const side of [-1,1]){
    for(let n=0;n<19;n++)box('iron',side*7.6,.57,-8+n*.8,.045,1.15,.045);
    for(const y of [.35,.89])box('iron',side*7.6,y,-.8,.045,.045,14.6);
  }
  function bench(x,z,angle=0){
    // Furniture geometry is authored around the exact cover anchor when used.
    for(let n=0;n<4;n++)box('wood',x,.46,z+(n-1.5)*.13,1.75,.07,.105,angle);
    for(let n=0;n<3;n++)box('wood',x,.77+n*.12,z-.29,1.75,.095,.07,angle);
    for(const side of [-1,1]){box('iron',x+side*.66,.26,z,.075,.48,.5);box('iron',x+side*.66,.76,z-.31,.07,.67,.07);
      box('iron',x+side*.66,.71,z,.065,.065,.55);box('iron',x+side*.66,.57,z+.23,.06,.30,.06);
      box('iron',x+side*.66,.055,z,.15,.06,.65);
      for(const y of [.76,.90,1.02])round('iron',x+side*.67,y,z-.246,.027,.027,.012);
      box('scar',x+side*.48,.505,z+.06,.23,.009,.035);}
  }
  bench(-5.7,3.5);bench(5.6,3.8);bench(3.6,-6.6);
  const bearCell=[...cover].find(([,v])=>v.propId==='bear-plinth')?.[0]||(development?'2,9':'2,6');
  const bp=position(bearCell),bx=bp.x,bz=bp.z-.66;
  // Two steps of the same red granite as the bear, as in the park and in the talks.
  box('plinth',bx,.24,bz,1.95,.48,1.12);box('plinth',bx,.63,bz,1.64,.32,.94);
  const bear=assets.bear,bounds=new T.Box3().setFromObject(bear),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=1.36/size.x;
  bear.scale.setScalar(scale);bear.position.set(bx-center.x*scale,.77-bounds.min.y*scale,bz-center.z*scale);bear.name='Karhupuisto carved bear';group.add(bear);
  bear.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material=o.material.clone();}});
  const benchCell=[...cover].find(([,v])=>v.propId==='park-bench')?.[0]||(development?'0,9':'1,6'),bb=position(benchCell);
  bench(bb.x-.3,bb.z-.55);
  box('parcel',bb.x-.3,.64,bb.z-.51,.42,.28,.27);box('wood',bb.x-.3,.785,bb.z-.51,.035,.013,.28);box('wood',bb.x-.3,.65,bb.z-.365,.035,.27,.008);
  if(development)for(const [cell,v] of cover){const p=position(cell);
    if(directed){}else if(v.hardBlock){box('granite',p.x,.68,p.z,.91,1.36,.91);box('stone',p.x,1.38,p.z,1.0,.07,1.0);box('iron',p.x,.32,p.z+.46,.40,.08,.02);}
    else{const [dx,dy]=EDGES[v.edge],x=p.x+dx*.585,z=p.z-dy*.585;box('granite',x,.34,z,dx?.22:1.17,.68,dx?1.17:.22);box('stone',x,.71,z,dx?.26:1.20,.06,dx?1.20:.26);}
  }
  // v4.121: a fight in the park is fought round its benches and its brick
  // blocks (crew-run/things.js, after the drawing of the square with the block).
  const things=directed?createThings(T).stand([['tram',tx-1.3,0,tz,0],...dress('park',cover).map(([name,cell,edge])=>{const p=position(cell),[dx,dy]=edge?EDGES[edge]:[0,0];return [name,p.x+dx*.585,0,p.z-dy*.585,edge&&dx?Math.PI/2:0];}),...Object.entries(pits??{}).map(([cell,kind])=>{const p=position(cell);return [PITS[kind],p.x,0,p.z,0];})]):null;
  if(things)group.add(things);
  // Graded cross-path edges, patched apron and drain stay outside actor cells.
  for(const side of [-1,1])for(let i=0;i<14;i++)box('stone',side*4.48,.027,-8+i*1.12,.14,.055,1.08);
  box('stone',.9,.02,6.15,3.25,.035,1.7);box('night',1.8,.045,6.04,.87,.035,.49);
  for(let i=0;i<10;i++)box('iron',1.43+i*.083,.068,6.04,.03,.018,.43);
  for(const x of [-.72,2.54]){box('stone',x,.46,6.75,.42,.9,.42);box('granite',x,.95,6.75,.5,.10,.5);}
  // Contact shadows remain present on devices where real shadows are disabled.
  const contactMat=new T.MeshBasicMaterial({color:0x091a1e,transparent:true,opacity:.17,depthWrite:false});
  for(const [x,z,w,d] of [[bx,bz,2.12,1.4],[bb.x-.3,bb.z-.55,2.0,.87],[-5.7,3.5,2,.85],[5.6,3.8,2,.85],[3.6,-6.6,2,.85]]){const s=new T.Mesh(new T.CircleGeometry(1,20),contactMat);s.rotation.x=-Math.PI/2;s.scale.set(w*.61,d*.69,1);s.position.set(x,.012,z);group.add(s);}

  function tree(x,z,height=5.3){
    shape('trunk','bark',x,height*.45,z,.27,height*.9,.27,.035*(rand()-.5));
    for(let n=0;n<3;n++)shape('trunk','scar',x+.13,height*.28+n*.8,z-.16,.025,.35,.035,.14);
    for(const side of [-1,1])shape('trunk','bark',x+side*.32,height*.68,z,.1,height*.38,.1,-side*.45);
    for(let i=0;i<18;i++){const a=rand()*6.28,r=rand()*1.4,px=x+Math.cos(a)*r,py=height-.3+rand()*1.3,pz=z+Math.sin(a)*r;
      for(const rotation of [a,a+Math.PI/2])shape('canopy',i%3===0?'goldFoliage':i%3===1?'ochreFoliage':'oliveFoliage',px,py,pz,.85+rand()*.4,.65+rand()*.45,1,rand()*.25,rotation);
    }
  }
  const trees=[[-8,-7,6],[-7,-3,5.8],[-8,4,6.2],[8,-6,6.4],[8,1,5.4],[-3,-9,6],[3,-9.6,6.5],[9,7,6.6]];for(const [x,z,h] of trees)tree(x,z,h);
  // Tall thin things a camera must not end up behind (night3d/scenes.js).
  const standing=trees.map(([x,z])=>[x,z]);
  // Sparse fallen leaves frame routes, rather than adding micro-noise everywhere.
  for(let i=0;i<160;i++){
    const side=i%2?1:-1,x=side*(4.3+rand()*3.4),z=-8+rand()*15;
    shape('leaf',i%3?'leaf':'ochre',x,.035,z,.08+rand()*.12,.014,.04+rand()*.06,0,rand()*6.28);
  }
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const glowCtx=glowCanvas.getContext('2d'),grad=glowCtx.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,directed?'rgba(255,226,159,.9)':'rgba(255,210,126,.5)');grad.addColorStop(.25,directed?'rgba(245,184,78,.28)':'rgba(245,187,88,.18)');grad.addColorStop(1,'rgba(255,190,84,0)');glowCtx.fillStyle=grad;glowCtx.fillRect(0,0,64,64);
  const glowTexture=new T.CanvasTexture(glowCanvas),glowMaterial=new T.SpriteMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffdc9a});
  for(const [i,[x,z]] of [[-4.7,1.2],[4.8,-2.1],[-5.5,-6.7],[5.9,5.8]].entries()){
    shape('rod','iron',x,1.8,z,.055,3.6,.055);shape('trunk','iron',x,.27,z,.15,.54,.15);shape('rod','iron',x,.05,z,.21,.1,.21);box('iron',x,3.64,z,.34,.12,.34);
    shape('trunk','iron',x,3.78,z,.14,.23,.14);shape('rod','iron',x,3.94,z,.027,.17,.027);
    box('glow',x,3.46,z,.19,.28,.19);box('iron',x,3.3,z,.31,.075,.31);
    for(const dx of [-.12,.12])for(const dz of [-.12,.12])box('iron',x+dx,3.46,z+dz,.025,.30,.025);
    const glow=new T.Sprite(glowMaterial);glow.visible=!night;glow.position.set(x,3.47,z);glow.scale.set(directed?2.2:1.4,directed?2.2:1.4,1);group.add(glow);
    if(i<2){const light=new T.SpotLight(development&&i===1?0x8bc5db:0xffd3a0,development?77:63,17,1.0,.86,1.45);light.position.set(x,3.65,z);light.target.position.set(x*.18,0,z*.3);
      light.castShadow=i===0;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.04;world.add(light,light.target);lamps.push(light);}
    if(i===3)for(let n=0;n<4;n++){box(n%2?'poster':'cream',x,.65+n*.20,z+.06,.14,.16,.015);box('night',x,.65+n*.20,z+.072,.07,.013,.003);}
  }
  // Only authored inspectables receive hotspots; bins and signs remain scenery.
  for(const [x,z] of [[-5,4.9],[5.2,5.1]]){shape('trunk','iron',x,.42,z,.27,.8,.27);shape('rod','night',x,.84,z,.245,.025,.245);}
  box('iron',-7.8,1.6,-10.3,.065,3.2,.065);box('cream',-7.8,2.7,-10.3,.53,.72,.09);box('olive',-7.8,2.9,-10.23,.42,.24,.035);
  // Small wet patches reflect the palette, without an HDR reflection buffer.
  for(let i=0;i<9;i++)round('wet',-4+rand()*8,.007,-6+rand()*12,.4+rand()*.65,.012,.12+rand()*.22);
  for(const [key,items] of bins){const [kind,material]=key.split(':'),mesh=new T.InstancedMesh(geometries[kind],mats[material],items.length);
    items.forEach((o,i)=>{dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.sx,o.sy,o.sz);dummy.rotation.set(0,o.ry,o.rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
    mesh.castShadow=!['glow','lit','wet'].includes(material);mesh.receiveShadow=true;group.add(mesh);
  }
  const particles=new Float32Array(32*3),bases=[];for(let i=0;i<32;i++)bases.push([rand()*16-8,rand()*5,rand()*20-10]);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(particles,3));
  const points=new T.Points(pg,new T.PointsMaterial({color:0xc9a357,size:.045,transparent:true,opacity:.55,depthWrite:false}));group.add(points);
  let clock=0,currentStyle;
  const palettes={ink:{stone:0xaaa38b,granite:0x76635a,iron:0x213d3d,wood:0xb48049,soil:0x283a30,grass:0x59633d,bark:0x403b30,plaster:0x789094,brick:0x797c71,night:0x182e36,window:0x102b36,trim:0x526d70,leaf:0xc09243,cream:0xd2b877,scar:0xb19a6b,wet:0x274a52},
    cold:{stone:0x939e9b,granite:0x777879,iron:0x2e4143,wood:0x736858,soil:0x333f38,grass:0x465342,bark:0x4b4f49,plaster:0x9ba5a4,brick:0x838d8e,night:0x30424a,window:0x1a343e,trim:0x6d7c7e,leaf:0x81754c,cream:0xaea994,scar:0x858b7e,wet:0x59727a}};
  function setStyle(style){
    currentStyle=style==='cold'?'cold':'ink';const cold=currentStyle==='cold';
    for(const [name,color] of Object.entries(palettes[currentStyle]))mats[name].color.setHex(color);
    for(const name of ['stone','granite','bark']){mats[name].flatShading=!cold;mats[name].needsUpdate=true;}
    groundMaterial.color.setHex(cold?0x879baa:0xb9b198);groundMaterial.roughness=cold?.80:.96;grainStrength.value=cold?.85:.65;
    world.background.set(cold?'#17252f':'#12252b');world.fog.color.set(cold?'#293d49':'#17353e');world.fog.near=cold?23:19;
    hemisphere.color.setHex(cold?0xadcae2:0x93b9c3);hemisphere.groundColor.setHex(cold?0x3e4c51:0x343d30);hemisphere.intensity=cold?1.4:1.1;
    sky.color.setHex(cold?0xb7d0e7:0xa9c7cc);sky.intensity=cold?1.5:1.3;renderer.toneMappingExposure=cold?.97:1.05;
    for(const [i,light] of lamps.entries()){light.color.setHex(development?(i===1?0x8bc5db:0xffd3a0):cold?0xffd9aa:0xffbd6d);light.intensity=development?77:cold?46:73;}
    for(const [i,name] of ['gold','ochre','olive'].entries()){mats[name+'Foliage'].color.setHex((cold?[0x929879,0x777e64,0x5e7864]:[0xf4b953,0xc8a661,0x8ca267])[i]);mats[name+'Foliage'].emissiveIntensity=cold?.05:.13;}
    mats.wet.opacity=cold?.25:.09;points.material.color.setHex(cold?0x9b9274:0xddad55);
    bear.traverse(o=>{if(!o.isMesh)return;o.material.roughness=.86;o.material.color.setHex(0x7f7c7a);o.material.needsUpdate=true;});
  }
  setStyle(initialStyle);
  if(directed){
    // C.13: painted-night stage / cut-card command deck. One sodium key,
    // cool sky fill, quiet dark perimeter, warm windows: Art Bible 6 / 8 / 12.
    hemisphere.color.setHex(0x789db7);hemisphere.groundColor.setHex(0x17232b);hemisphere.intensity=.54;
    sky.color.setHex(0x9cb9cf);sky.intensity=.9;sky.position.set(-3,9,5);
    world.background.set('#0d1820');world.fog.color.set('#102737');world.fog.near=19;world.fog.far=46;
    renderer.toneMappingExposure=1.03;
    mats.plaster.color.setHex(0x717775);mats.brick.color.setHex(0x746356);mats.trim.color.setHex(0x3c5157);
    mats.stone.color.setHex(0x9e9480);mats.granite.color.setHex(0x69554c);mats.wood.color.setHex(0xae7540);mats.wood.roughness=.66;
    mats.lit.emissive.setHex(0xd09535);mats.lit.emissiveIntensity=1.05;
    mats.goldFoliage.color.setHex(0xd4a252);mats.ochreFoliage.color.setHex(0x947946);mats.oliveFoliage.color.setHex(0x64806c);
    for(const name of ['goldFoliage','ochreFoliage','oliveFoliage']){mats[name].emissiveIntensity=.065;mats[name].emissive.setHex(name==='goldFoliage'?0x6d4820:0x233b34);}
    lamps[0].color.setHex(0xffcd85);lamps[0].intensity=168;lamps[0].angle=.86;
    lamps[1].color.setHex(0x8bbccf);lamps[1].intensity=83;
    // No new shadow maps: a restrained window spill and ground wash describe
    // the visible practicals even on the mobile profile.
    const rim=new T.PointLight(0xffbf68,95,14,2);rim.position.set(-5.5,3.47,-6.7);world.add(rim);
    groundMaterial.color.setHex(0x54615e);grainStrength.value=.36;
    points.material.opacity=.24;
  }
  // A night fight (night3d/): wet slabs that hold the lamps, rain, long shadows
  // out of a work lamp at the tram stop, and the bear lit from in front.
  function nightPark(){
    const {nightLight,nightAir,wetFloor,MIRROR,light,day,lookOf}=night,look=lookOf('park',day),still=matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const posts=[[-4.7,3.5,1.2,0],[4.8,3.5,-2.1,0],[-5.5,3.5,-6.7,0],[5.9,3.5,5.8,0]],beams=[{at:[-1.6,3.7,-9.4],to:[.3,-.3,1.2],color:0xffa850,power:150,angle:.62,shadow:true,halo:2.4},{at:[bx+1.5,.25,bz+2.6],to:[bx,1.7,bz],color:0xffc27a,power:26,reach:7,angle:.6}];
    standing.push(...posts.map(([x,,z])=>[x,z]));
    for(const o of [hemisphere,sky,...lamps])o.removeFromParent();for(const o of [...world.children])if(o.isPointLight)o.removeFromParent();
    group.remove(ground);const wet=wetFloor(renderer,world,{light,box:[-20,20,-22,22],surface:look.surface,look,sky:day?look.back:null});group.add(wet.mesh);groundMaterial.dispose();
    for(const [k,m] of Object.entries(mats)){if(m.envMapIntensity!==undefined)m.envMapIntensity=.12;if(k.endsWith('Foliage'))m.emissiveIntensity=.03;}
    mats.lit.color.setHex(0x2a1a0c);mats.lit.emissive.setHex(0xff9136);mats.lit.emissiveIntensity=1.9;mats.glow.color.setHex(0xffd08a).multiplyScalar(4);mats.wet.visible=false;
    if(day){mats.lit.color.setHex(0x35434b);mats.lit.emissiveIntensity=0;mats.glow.color.setHex(0xcfcab8);for(const [k,c] of Object.entries({plaster:0xb0a58e,brick:0x9a6a55,stone:0xa39c8c,granite:0x8a6e62,wood:0x9a6b3f,grass:0x6b7444,soil:0x4d4433,trim:0x6f7d78,cream:0xcfc3a5,iron:0x2d373a}))mats[k].color.setHex(c);}
    const shows=new Set([mats.lit,mats.glow,mats.plaster,mats.brick,mats.cream,mats.tram,mats.granite]),casts=new Set([mats.granite,mats.wood,mats.bark,mats.stone,mats.iron]);
    group.traverse(o=>{if(!o.isMesh)return;if(shows.has(o.material))o.layers.enable(MIRROR);if(o.isInstancedMesh)o.castShadow=casts.has(o.material);});bear.traverse(o=>o.layers.enable(MIRROR));for(const m of things?.children??[]){m.layers.enable(MIRROR);m.material.envMapIntensity=.12;}
    // A crown between you and the fight thins out to nothing, leaf by leaf; hedges, and trees beyond the fight, stay whole.
    const thin={value:0};for(const name of ['goldFoliage','ochreFoliage','oliveFoliage']){const m=mats[name];m.onBeforeCompile=s=>{s.uniforms.uThin=thin;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vHigh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 high=vec4(position,1.);\n#ifdef USE_INSTANCING\nhigh=instanceMatrix*high;\n#endif\nvHigh=(modelMatrix*high).y;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHigh;uniform float uThin;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uThin>0.&&vHigh>2.){float left=smoothstep(uThin-2.4,uThin+.6,vViewPosition.z);if(left<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711056,.00583715)))))discard;}');};m.customProgramCacheKey=()=>'piritori-crown-1';m.needsUpdate=true;}
    const lit=nightLight(world,{lamps:posts,beams,power:.55,light,day,look}),air=nightAir(world,group,{lamps:posts,beams,light,still,seed:11,day,look});points.visible=false;
    return {update(){},recover(){},police:lit.police,beforeRender:camera=>{thin.value=camera.reach>9?camera.reach:0;wet.reflect(camera);},tick(dt){wet.tick(dt);air.tick(dt);lit.tick(dt);},metrics:()=>({look:'lantern noir',floor:wet.metrics(),lights:lit.lights.length})};
  }
  const lab=night?nightPark():development?developmentLook(world,renderer,group,groundMaterial,mats,directed):null;
  return {name:'Karhupuisto · Bear Path',group,setStyle,metrics:()=>({lights:lamps.map(l=>({color:l.color.getHex(),intensity:l.intensity})),development:lab?.metrics(),style:currentStyle,bearTriangles:assets.triangles,assetBytes:assets.bytes,groundSize:[assets.ground.image.width,assets.ground.image.height],bearBounds:new T.Box3().setFromObject(bear).getSize(new T.Vector3()).toArray()}),standing,landmarks:{bear:new T.Vector3(bx,1.8,bz),exit:new T.Vector3(1.2,.1,6.1),contact:new T.Vector3(.4,1.8,-1.8),note:new T.Vector3(-5.6,1,3.5)},
    police:lab?.police,out:[[-3.2,-8.6],[-6.5,-11.6]],beforeRender:lab?.beforeRender,recover:()=>lab?.recover(),update:(camera,actors,focus)=>lab?.update(camera,actors,focus),tick(dt=0){clock+=dt;if(night)lab.tick(dt);for(let i=0;i<bases.length;i++){const [x,y,z]=bases[i];particles[i*3]=x+Math.sin(clock*.23+i)*.45;particles[i*3+1]=(y-clock*.10+100)%5;particles[i*3+2]=z+Math.sin(clock*.18+i)*.3;}pg.attributes.position.needsUpdate=true;},
    aftermath(outcome){points.material.opacity=outcome==='peaceful'?.25:.45;}
  };
}
