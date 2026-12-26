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
