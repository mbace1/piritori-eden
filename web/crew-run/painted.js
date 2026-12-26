// The parts of a place that are pictures: what is far away or behind a door.
// Painted here on a canvas, with the same ink line as everything else, and hung
// up flat where nobody can walk round it.
const sheet=(T,w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;};
const seeded=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;

/** The workshop with its shutter up: strip lights, a car on the lift, shelves. */
export function workshop(T,x,z){
  const w=3.0,h=2.42,map=sheet(T,768,620,(c,W,H)=>{
    const ink=(n=5)=>{c.strokeStyle='#1a120c';c.lineWidth=n;c.lineJoin='round';},rect=(f,a,b,d,e,n)=>{c.fillStyle=f;c.fillRect(a,b,d,e);if(n){ink(n);c.strokeRect(a,b,d,e);}};
    const wall=c.createLinearGradient(0,0,0,H);wall.addColorStop(0,'#e0b878');wall.addColorStop(1,'#8d683f');rect(wall,0,0,W,H);
    rect('#55402c',0,H*.80,W,H*.20);ink(4);c.beginPath();c.moveTo(0,H*.80);c.lineTo(W,H*.80);c.stroke();
    for(let i=0;i<9;i++){c.globalAlpha=.25;ink(2);c.beginPath();c.moveTo(i*W/8,H*.34);c.lineTo(i*W/8,H*.80);c.stroke();}c.globalAlpha=1;
    // Strip lights.
    for(const a of [.12,.56]){rect('#fffbe6',W*a,H*.10,W*.32,14,4);}
    // Shelves, with whatever is on them.
    const rnd=seeded(77);for(const y of [.36,.50,.64]){rect('#4a3423',W*.03,H*y,W*.24,9,3);for(let a=.04;a<.25;a+=.032)rect(['#9b3b28','#3f6f78','#c9a34a','#5a4a3a','#d8ccb0'][rnd()*5|0],W*a,H*y-18-rnd()*30,W*.024,18+rnd()*28,3);}
    // Tools on their board.
    rect('#6f4f30',W*.76,H*.30,W*.20,H*.26,4);ink(6);for(let i=0;i<5;i++){c.beginPath();c.moveTo(W*(.785+i*.037),H*.34);c.lineTo(W*(.785+i*.037),H*(.42+.02*(i%3)));c.stroke();}
    // The lift and the car on it, seen from behind.
    rect('#3a5560',W*.30,H*.22,W*.035,H*.60,4);rect('#3a5560',W*.68,H*.22,W*.035,H*.60,4);rect('#2b3a40',W*.30,H*.565,W*.415,H*.028,4);
    c.fillStyle='#31281f';c.fillRect(W*.355,H*.50,W*.055,H*.075);c.fillRect(W*.605,H*.50,W*.055,H*.075);
    c.fillStyle='#8c3126';c.beginPath();c.moveTo(W*.34,H*.52);c.lineTo(W*.345,H*.40);c.lineTo(W*.385,H*.38);c.lineTo(W*.415,H*.27);c.lineTo(W*.60,H*.27);c.lineTo(W*.63,H*.38);c.lineTo(W*.67,H*.40);c.lineTo(W*.675,H*.52);c.closePath();c.fill();ink(6);c.stroke();
    c.fillStyle='#2b3338';c.beginPath();c.moveTo(W*.40,H*.375);c.lineTo(W*.425,H*.29);c.lineTo(W*.59,H*.29);c.lineTo(W*.615,H*.375);c.closePath();c.fill();ink(4);c.stroke();
    rect('#d9573a',W*.352,H*.415,W*.045,H*.035,3);rect('#d9573a',W*.618,H*.415,W*.045,H*.035,3);rect('#cfc6ae',W*.46,H*.44,W*.095,H*.032,3);rect('#8d9496',W*.345,H*.485,W*.325,H*.022,3);
    // The shutter, rolled up, and the doorway's own dark edge.
    rect('#2c3b3e',0,0,W,H*.07,5);ink(3);for(let i=1;i<4;i++){c.beginPath();c.moveTo(0,H*.07*i/4);c.lineTo(W,H*.07*i/4);c.stroke();}ink(14);c.strokeRect(0,0,W,H);
  });
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:new T.Color(0xffc890).multiplyScalar(1.15),toneMapped:false}));m.position.set(x,h/2+.01,z);m.name='painted-workshop';m.raycast=()=>{};return m;
}
/** The far shore at night: the power station and its chimney, cranes, sheds, a
 *  row of lights and what they leave on the water. */
export function harbour(T,z){
  const map=sheet(T,2048,300,(c,W,H)=>{
    const rnd=seeded(311),sea=H*.86,sky=c.createLinearGradient(0,0,0,sea);sky.addColorStop(0,'rgba(5,8,14,0)');sky.addColorStop(.6,'rgba(20,30,46,.85)');sky.addColorStop(1,'rgba(62,50,48,1)');c.fillStyle=sky;c.fillRect(0,0,W,sea);
    const dark='#0c1119',box=(x,w,h,f=dark)=>{c.fillStyle=f;c.fillRect(x,sea-h,w,h);},lamp=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
    for(let x=0;x<W;){const w=40+rnd()*110,h=20+rnd()*46;box(x,w,h,rnd()<.5?'#121a26':'#0f1620');for(let i=0;i<w/16;i++)if(rnd()<.4){c.fillStyle=rnd()<.8?'#e39a45':'#8fb4d8';c.fillRect(x+6+i*15,sea-h+8+(rnd()*3|0)*11,5,6);}x+=w+rnd()*14;}
    // The power station: one big block, one tall chimney with its red lights.
    box(860,250,112);box(905,150,138);c.fillStyle=dark;c.beginPath();c.moveTo(1044,sea);c.lineTo(1052,sea-226);c.lineTo(1070,sea-226);c.lineTo(1080,sea);c.fill();for(const y of [222,150,80])lamp(1061,sea-y,4,'#ff5a3c');for(let i=0;i<7;i++){c.fillStyle='#d98f3e';c.fillRect(880+i*30,sea-84,14,7);}
    // Cranes, their arms over the water.
    c.strokeStyle=dark;c.lineWidth=7;for(const [x,s] of [[420,1],[590,-1],[1330,1],[1540,-1]]){c.beginPath();c.moveTo(x-20,sea);c.lineTo(x,sea-120);c.lineTo(x+20,sea);c.moveTo(x,sea-112);c.lineTo(x+s*92,sea-184);c.moveTo(x,sea-112);c.lineTo(x-s*34,sea-126);c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(x+s*92,sea-184);c.lineTo(x+s*92,sea-96);c.moveTo(x,sea-150);c.lineTo(x+s*92,sea-184);c.stroke();c.lineWidth=7;lamp(x+s*92,sea-187,4,'#ff5a3c');}
    c.fillStyle='#0a1119';c.fillRect(0,sea,W,H-sea);for(let i=0;i<90;i++){const x=rnd()*W;c.globalAlpha=.25+rnd()*.5;c.fillStyle=rnd()<.8?'#d98f3e':'#7f9fc4';c.fillRect(x,sea+2,2+rnd()*3,8+rnd()*26);}c.globalAlpha=1;
  });
  const m=new T.Mesh(new T.PlaneGeometry(150,22),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false,color:new T.Color(1,1,1).multiplyScalar(.8)}));m.position.set(6,22*.36-1.0,z);m.name='painted-harbour';m.raycast=()=>{};return m;
}
/** A name painted on a hull. */
export function plate(T,text,x,y,z,turn=0){
  const map=sheet(T,256,80,(c,W,H)=>{c.fillStyle='#ddd4bc';c.font='600 66px "Barlow Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H/2+4);});
  const m=new T.Mesh(new T.PlaneGeometry(1.25,.39),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.8}));m.position.set(x,y,z);m.rotation.y=turn;m.name='painted-name';m.raycast=()=>{};return m;
}

// What people have pasted up, read or painted on things (things.js): one
// picture, cut up. Every name, band and business on it is made up.
const CUT={gig:[0,0,300,420],gig2:[300,0,300,420],cat:[600,0,210,300],menu:[810,0,214,300],move:[600,300,270,190],sand:[0,420,420,290],news:[420,490,400,280],plate:[0,710,360,83],grill:[0,800,1024,83]};
export const POSTER=Object.fromEntries(Object.entries(CUT).map(([k,[x,y,w,h]])=>[k,[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024]]));
export function posters(T){
  return sheet(T,1024,1024,c=>{
    const rnd=seeded(909),say=(t,x,y,size,f,{font='Impact, "Arial Narrow", sans-serif',turn=0,wide,align='center'}={})=>{c.save();c.translate(x,y);c.rotate(turn);c.font=`${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=f;c.fillText(t,0,0,wide);c.restore();};
    // Paper: not one flat colour, creased where it was folded, stained by the rain.
    const paper=(k,f,draw)=>{const [x,y,w,h]=CUT[k];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle=f;c.fillRect(0,0,w,h);draw(w,h);
      c.globalAlpha=.10;for(let i=0;i<5;i++){c.strokeStyle=i%2?'#fff':'#1a120c';c.lineWidth=1+rnd()*2;c.beginPath();const a=rnd()*w;c.moveTo(a,0);c.lineTo(a+(rnd()-.5)*40,h);c.stroke();}
      for(let i=0;i<14;i++){const a=rnd()*w,b=rnd()*h,r=14+rnd()*w*.28,g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(70,48,24,.9)');g.addColorStop(1,'rgba(70,48,24,0)');c.fillStyle=g;c.globalAlpha=.10+rnd()*.10;c.fillRect(0,0,w,h);}
      c.globalAlpha=.35;c.strokeStyle='#3a2a18';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2);c.restore();};
    paper('gig','#d8c79c',(w,h)=>{c.fillStyle='#a52f22';c.beginPath();c.arc(w/2,h*.40,w*.36,0,7);c.fill();c.fillStyle='#17120f';// a tram coming at you, and its wire
      c.beginPath();c.moveTo(w*.30,h*.62);c.lineTo(w*.33,h*.27);c.quadraticCurveTo(w*.5,h*.20,w*.67,h*.27);c.lineTo(w*.70,h*.62);c.fill();c.fillStyle='#e8c56a';c.fillRect(w*.37,h*.31,w*.26,h*.13);for(const a of [.38,.62]){c.beginPath();c.arc(w*a,h*.54,11,0,7);c.fill();}c.strokeStyle='#17120f';c.lineWidth=4;c.beginPath();c.moveTo(w*.5,h*.23);c.lineTo(w*.5,0);c.stroke();
      say('VIIMEINEN VUORO',w/2,h*.72,42,'#17120f',{wide:w*.88});say('PE 24.10.  KLO 22',w/2,h*.82,27,'#a52f22',{wide:w*.8});say('KELLARI, VAASANKATU',w/2,h*.90,21,'#17120f',{wide:w*.8});});
    paper('gig2','#1f3f47',(w,h)=>{c.fillStyle='#d9a441';for(let i=0;i<11;i++){c.save();c.translate(w*.5,h*.98);c.rotate((i-5)*.19);c.fillRect(-9,-h*1.1,18,h);c.restore();}c.fillStyle='#e9dcc0';c.beginPath();c.ellipse(w*.5,h*.42,w*.23,h*.20,0,0,7);c.fill();c.fillStyle='#1f3f47';for(const a of [.42,.58]){c.beginPath();c.arc(w*a,h*.40,13,0,7);c.fill();}c.lineWidth=8;c.strokeStyle='#1f3f47';c.beginPath();c.arc(w*.5,h*.46,24,.3,2.8);c.stroke();
      say('MARRASKUU',w/2,h*.13,58,'#e9dcc0',{wide:w*.86});say('TANSSIT',w/2,h*.74,64,'#a52f22',{wide:w*.8});say('LAUANTAISIN',w/2,h*.88,34,'#e9dcc0',{wide:w*.8});});
    paper('cat','#dcd6c6',(w,h)=>{say('KADONNUT',w/2,h*.11,40,'#1a1613',{wide:w*.88});c.fillStyle='#8f897c';c.fillRect(w*.12,h*.20,w*.76,h*.46);c.fillStyle='#1c1916';c.beginPath();c.ellipse(w*.5,h*.54,w*.20,h*.13,0,0,7);c.fill();c.beginPath();c.arc(w*.5,h*.38,w*.125,0,7);c.fill();for(const a of [-1,1]){c.beginPath();c.moveTo(w*(.5+a*.11),h*.36);c.lineTo(w*(.5+a*.105),h*.26);c.lineTo(w*(.5+a*.03),h*.31);c.fill();}c.fillStyle='#d9c24a';for(const a of [.455,.545]){c.beginPath();c.ellipse(w*a,h*.375,5,7,0,0,7);c.fill();}
      say('MUSTA KISSA, MIRRI',w/2,h*.74,18,'#1a1613',{font:'bold Arial, sans-serif',wide:w*.8});say('LÖYTÖPALKKIO',w/2,h*.81,18,'#a52f22',{font:'bold Arial, sans-serif',wide:w*.8});c.strokeStyle='#1a1613';c.lineWidth=2;for(let i=0;i<9;i++){c.beginPath();c.moveTo(w*(i+1)/9,h*.87);c.lineTo(w*(i+1)/9,h);c.stroke();}});
    paper('menu','#2a2622',(w,h)=>{say('GRILLI',w/2,h*.12,48,'#e4b04a',{wide:w*.8});[['MAKKARA','2,50'],['LIHIS','3,00'],['PERUNAT','2,20'],['KAHVI','1,20'],['LIMU','1,50']].forEach(([a,b],i)=>{say(a,w*.09,h*(.30+i*.125),24,'#e9dcc0',{align:'left',wide:w*.52});say(b,w*.91,h*(.30+i*.125),24,'#e9dcc0',{align:'right',wide:w*.3});});say('AUKI MYÖHÄÄN',w/2,h*.92,20,'#d06a4a',{wide:w*.8});});
    paper('move','#d9a93a',(w,h)=>{say('MUUTTOAPUA',w/2,h*.24,46,'#1a1613',{wide:w*.88});say('PAKU JA KAKSI MIESTÄ',w/2,h*.52,23,'#1a1613',{font:'bold Arial, sans-serif',wide:w*.84});say('KYSY KIOSKILTA',w/2,h*.76,26,'#a52f22',{wide:w*.8});});
    paper('sand','#a99d84',(w,h)=>{c.strokeStyle='#27405c';c.lineWidth=9;c.strokeRect(24,24,w-48,h-48);say('HIEKKA',w/2,h*.38,96,'#27405c',{wide:w*.76});say('1000 KG',w/2,h*.70,58,'#27405c',{wide:w*.6});});
    paper('news','#cfc6b0',(w,h)=>{say('KALLION SANOMAT',w/2,h*.10,38,'#1a1613',{font:'bold Georgia, serif',wide:w*.9});c.fillStyle='#1a1613';c.fillRect(14,h*.17,w-28,3);say('SADE JATKUU',w*.33,h*.27,38,'#1a1613',{font:'bold Georgia, serif',wide:w*.56});c.fillStyle='#8b8474';c.fillRect(w*.66,h*.21,w*.30,h*.34);c.fillStyle='#5a5448';c.fillRect(w*.66,h*.42,w*.30,h*.13);for(let col=0;col<4;col++)for(let i=0;i<17;i++){const y=h*(col<3?.36:.59)+i*10;if(y>h-14)break;c.fillStyle='rgba(30,24,18,.62)';c.fillRect(16+col*w*.245,y,w*.215*(i%6===5?.6:1),4);}});
    paper('plate','#e6e2d6',(w,h)=>{c.strokeStyle='#15181b';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);say('KRH-203',w/2,h*.54,66,'#15181b',{font:'bold "Arial Narrow", Arial, sans-serif',wide:w*.80});});
    paper('grill','#8e2a20',(w,h)=>{for(const [t,x] of [['GRILLI',.17],['KAHVI',.5],['GRILLI',.83]])say(t,w*x,h*.54,62,'#f0dfb4',{wide:w*.24});c.fillStyle='#f0dfb4';for(const x of [.335,.665]){c.beginPath();c.arc(w*x,h*.5,9,0,7);c.fill();}});
  });
}
