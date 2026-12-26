// The basic parts the things of a place are made of (things.js). Owner,
// 2026-12-26: "Please don't make too low poly assets that down grade the
// style", and "There's lots of lights and reflection in there so very low poly
// don't work as well there". So nothing here has a knife edge or a facet: a
// lamp finds the rounding of an edge, and a curve is a curve.
//
// A part is plain numbers, {p,n,i,w}: corners, the way the light leaves them,
// triangles, and how worn each corner is (0..1, the paint gone off an edge).
// No three.js and no canvas, so test/shapes.mjs measures them in bare node.
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const part=()=>({p:[],n:[],i:[],w:[]});
const corner=(s,p,n,w=0)=>{s.p.push(...p);s.n.push(...n);s.w.push(w);return s.w.length-1;};
/** Quad a b c d, turned so that its face looks the way its corners' light does. */
function quad(s,a,b,c,d){tri(s,a,b,c);tri(s,a,c,d);}
function tri(s,a,b,c){
  const at=k=>s.p.slice(k*3,k*3+3),f=cross(sub(at(b),at(a)),sub(at(c),at(a)));if(Math.hypot(...f)<1e-12)return;
  const n=[0,1,2].map(k=>s.n[a*3+k]+s.n[b*3+k]+s.n[c*3+k]);dot(f,n)<0?s.i.push(a,c,b):s.i.push(a,b,c);
}

/** A box whose edges have been knocked off by `b` metres. The light runs over
 *  the edge instead of stopping at it, and the paint has gone there. */
export function block(w,h,d,b=.012){
  const s=part(),half=[w/2,h/2,d/2];b=Math.min(b,Math.min(w,h,d)*.24);const id={};
  // Every corner of the box belongs to three faces: one point on each.
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1])for(let k=0;k<4;k++){
    const u=(axis+1)%3,v=(axis+2)%3,at=[0,0,0],n=[0,0,0],su=k&1?1:-1,sv=k&2?1:-1,o=[0,0,0];o[axis]=sign;o[u]=su;o[v]=sv;
    at[axis]=sign*half[axis];at[u]=su*(half[u]-b);at[v]=sv*(half[v]-b);n[axis]=sign;id[`${o}/${axis}`]=corner(s,at,n);
  }
  const at=(o,axis)=>id[`${o}/${axis}`];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const u=(axis+1)%3,v=(axis+2)%3,o=(a,c)=>{const q=[0,0,0];q[axis]=sign;q[u]=a;q[v]=c;return at(q,axis);};quad(s,o(-1,-1),o(1,-1),o(1,1),o(-1,1));}
  // The knocked-off edges have corners of their own, so they can be worn.
  const again=k=>corner(s,s.p.slice(k*3,k*3+3),s.n.slice(k*3,k*3+3),1);
  for(let axis=0;axis<3;axis++){const u=(axis+1)%3,v=(axis+2)%3;for(const a of [-1,1])for(const c of [-1,1]){const o=e=>{const q=[0,0,0];q[axis]=e;q[u]=a;q[v]=c;return q;};quad(s,again(at(o(-1),u)),again(at(o(1),u)),again(at(o(1),v)),again(at(o(-1),v)));}}
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])tri(s,...[0,1,2].map(axis=>again(at([x,y,z],axis))));
  return s;
}

/** A box with properly round edges of radius `r`: a refrigerator, a cabin. */
export function soft(w,h,d,r=.05,steps=r<.016?1:r<.045?2:3){
  const s=part(),half=[w/2,h/2,d/2];r=Math.min(r,Math.min(w,h,d)*.49);
  // Along one side: round the corner, across the flat, round the next corner.
  const line=[];for(let k=0;k<=steps;k++)line.push([-1,-Math.PI/4*(1-k/steps)]);for(let k=0;k<=steps;k++)line.push([1,Math.PI/4*k/steps]);
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    const u=(axis+1)%3,v=(axis+2)%3,grid=line.map(([su,au])=>line.map(([sv,av])=>{
      const n=[0,0,0],at=[0,0,0];n[axis]=sign;n[u]=Math.tan(au);n[v]=Math.tan(av);const m=unit(n);
      at[axis]=sign*(half[axis]-r)+m[axis]*r;at[u]=su*(half[u]-r)+m[u]*r;at[v]=sv*(half[v]-r)+m[v]*r;return corner(s,at,m);}));
    for(let a=0;a<line.length-1;a++)for(let c=0;c<line.length-1;c++)quad(s,grid[a][c],grid[a+1][c],grid[a+1][c+1],grid[a][c+1]);
  }
  return s;
}

/** Turned on a lathe about y: `line` is its outline, [radius, height] from the
 *  bottom up. Where the outline bends by more than `sharp` it keeps an edge. */
export function turned(line,seg=24,sharp=.75){
  const s=part(),flat=line.slice(1).map(([r,y],k)=>unit([y-line[k][1],-(r-line[k][0]),0]));
  for(let k=0;k<line.length-1;k++){
    if(Math.hypot(line[k+1][0]-line[k][0],line[k+1][1]-line[k][1])<1e-6)continue;
    const mine=flat[k],with_=j=>flat[j]&&dot(flat[j],mine)>sharp?unit([flat[j][0]+mine[0],flat[j][1]+mine[1],0]):mine,ends=[[line[k],with_(k-1)],[line[k+1],with_(k+1)]];
    const rings=ends.map(([[r,y],n])=>Array.from({length:seg+1},(_,j)=>{const a=j/seg*Math.PI*2,c=Math.cos(a),z=Math.sin(a);return corner(s,[r*c,y,r*z],[n[0]*c,n[1],n[0]*z]);}));
    for(let j=0;j<seg;j++)quad(s,rings[0][j],rings[0][j+1],rings[1][j+1],rings[1][j]);
  }
  return s;
}
/** A round thing `h` high standing on y -h/2, its two rims taken off. */
export function can(r,h,top=r,seg=0){
  const big=Math.max(r,top),b=Math.min(.012,big*.22,h*.24);seg||=big<.03?10:big<.08?14:big<.2?20:big<.36?28:36;
  return turned([[0,-h/2],[Math.max(0,r-b),-h/2],[r,-h/2+b],[top,h/2-b],[Math.max(0,top-b),h/2],[0,h/2]],seg,.9);
}

/** Bent along `path`: a handle, a leg, a rope. `r` is a radius or, for a
 *  rope, how far out it is at (part of the way along, angle round it). */
export function tube(path,r,{seg=8,closed=false}={}){
  const s=part(),N=path.length,far=typeof r==='function'?r:()=>r,go=path.map((p,k)=>unit(sub(path[closed?(k+1)%N:Math.min(N-1,k+1)],path[closed?(k-1+N)%N:Math.max(0,k-1)])));
  let up=Math.abs(go[0][1])>.9?[1,0,0]:[0,1,0];const rings=[],raw=[];
  for(let k=0;k<N;k++){const t=go[k],side=unit(cross(t,up));up=unit(cross(side,t));raw.push([path[k],side,up]);}
  // A ring closes on itself, so whatever it has twisted on the way round is shared out.
  if(closed){const [,,u0]=raw[0],[,sN,uN]=raw[N-1],twist=Math.atan2(dot(u0,sN),dot(u0,uN));raw.forEach((q,k)=>{const a=twist*k/N,c=Math.cos(a),z=Math.sin(a),[,sd,u]=q;q[1]=[0,1,2].map(j=>sd[j]*c-u[j]*z);q[2]=[0,1,2].map(j=>u[j]*c+sd[j]*z);});}
  raw.forEach(([p,side,u],k)=>rings.push(Array.from({length:seg},(_,j)=>{const a=j/seg*Math.PI*2,n=[0,1,2].map(q=>side[q]*Math.cos(a)+u[q]*Math.sin(a)),e=far(k/(closed?N:N-1),a);return corner(s,p.map((v,q)=>v+n[q]*e),n);})));
  for(let k=0;k<(closed?N:N-1);k++)for(let j=0;j<seg;j++){const a=rings[k],b=rings[(k+1)%N];quad(s,a[j],a[(j+1)%seg],b[(j+1)%seg],b[j]);}
  if(!closed)for(const [k,way] of [[0,-1],[N-1,1]]){const n=go[k].map(v=>v*way),mid=corner(s,path[k],n),rim=rings[k].map(q=>corner(s,s.p.slice(q*3,q*3+3),n));for(let j=0;j<seg;j++)tri(s,mid,rim[j],rim[(j+1)%seg]);}
  return typeof r==='function'?crease(s,-1):s;
}
/** A line through these points without a corner in it, `per` steps between two. */
export function curve(points,per=3){
  const out=[],at=k=>points[Math.max(0,Math.min(points.length-1,k))];
  for(let k=0;k<points.length-1;k++)for(let j=0;j<per;j++){const t=j/per,[a,b,c,d]=[at(k-1),at(k),at(k+1),at(k+2)];out.push(b.map((v,q)=>.5*(2*v+(c[q]-a[q])*t+(2*a[q]-5*v+4*c[q]-d[q])*t*t+(3*v-a[q]-3*c[q]+d[q])*t*t*t)));}
  out.push([...points.at(-1)]);return out;
}
export const ring=(R,r,{seg=28,round=r<.02?8:12,twist}={})=>tube(Array.from({length:seg},(_,k)=>{const a=k/seg*Math.PI*2;return [Math.cos(a)*R,0,Math.sin(a)*R];}),twist??r,{seg:round,closed:true});

/** A skin over rows of points, every row as long as the next: a hull, a car.
 *  `out` says which way is out, a point inside it. */
export function skin(rows,{wrap=false,sharp=.6,inside=[0,0,0]}={}){
  const s=part(),ids=rows.map(r=>r.map(p=>corner(s,p,sub(p,inside)))),M=rows[0].length;
  // One way round for the whole skin, whichever way it folds: most of it looks away from `inside`.
  let out=0;const P=k=>s.p.slice(k*3,k*3+3);
  for(let a=0;a<rows.length-1;a++)for(let c=0;c<(wrap?M:M-1);c++){const q=[ids[a][c],ids[a+1][c],ids[a+1][(c+1)%M],ids[a][(c+1)%M]];for(const t of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){const [u,v,w]=t.map(P),f=cross(sub(v,u),sub(w,u));if(Math.hypot(...f)<1e-12)continue;out+=dot(f,sub(u,inside));s.i.push(...t);}}
  if(out<0)for(let k=0;k<s.i.length;k+=3)[s.i[k+1],s.i[k+2]]=[s.i[k+2],s.i[k+1]];
  return crease(s,sharp);
}
/** Light every corner by the faces round it that lean the same way (their
 *  angle's cosine above `sharp`). `s.i` already looks outward. */
export function crease(s,sharp=.6){
  const out=part(),faces=[],by=new Map(),key=k=>`${Math.round(s.p[k*3]*2e4)},${Math.round(s.p[k*3+1]*2e4)},${Math.round(s.p[k*3+2]*2e4)}`;
  for(let k=0;k<s.i.length;k+=3){const t=s.i.slice(k,k+3),[a,b,c]=t.map(q=>s.p.slice(q*3,q*3+3)),big=cross(sub(b,a),sub(c,a)),f={t,big,n:unit(big)};faces.push(f);for(const q of t){const l=by.get(key(q));l?l.push(f):by.set(key(q),[f]);}}
  const made=new Map();
  for(const f of faces)out.i.push(...f.t.map(q=>{const n=[0,0,0];for(const g of by.get(key(q)))if(dot(g.n,f.n)>=sharp)for(let j=0;j<3;j++)n[j]+=g.big[j];const u=unit(n),name=`${key(q)}/${u.map(v=>v.toFixed(2))}`;let id=made.get(name);if(id===undefined)made.set(name,id=corner(out,s.p.slice(q*3,q*3+3),u,s.w[q]));return id;}));
  return out;
}

/** An outline cut out of something `depth` thick, its edges taken off. `ears`
 *  is three.js's ShapeUtils.triangulateShape. The outline goes anticlockwise. */
export function cut(outline,depth,ears,b=.012){
  const N=outline.length,area=outline.reduce((n,[x,y],k)=>{const [u,v]=outline[(k+1)%N];return n+x*v-u*y;},0);if(area<0)outline=[...outline].reverse();
  const way=outline.map(([x,y],k)=>{const [u,v]=outline[(k+1)%N],l=Math.hypot(u-x,v-y)||1;return [(v-y)/l,-(u-x)/l];});
  const inner=outline.map(([x,y],k)=>{const a=way[(k-1+N)%N],c=way[k],m=[a[0]+c[0],a[1]+c[1]],l=Math.max(.35,(m[0]*c[0]+m[1]*c[1]));return [x-m[0]/l*b,y-m[1]/l*b];});
  const s=part(),z=depth/2;
  for(const side of [1,-1]){const ids=inner.map(([x,y])=>corner(s,[x,y,side*z],[0,0,side]));for(const [a,c,d] of ears(inner,[]))tri(s,ids[a],ids[c],ids[d]);}
  for(let k=0;k<N;k++){const j=(k+1)%N,[nx,ny]=way[k],near=q=>{const o=way[q];return o[0]*nx+o[1]*ny>.75?unit([o[0]+nx,o[1]+ny,0]):[nx,ny,0];},n0=near((k-1+N)%N),n1=near(j);
    quad(s,corner(s,[...outline[k],-z+b],n0),corner(s,[...outline[j],-z+b],n1),corner(s,[...outline[j],z-b],n1),corner(s,[...outline[k],z-b],n0));
    for(const side of [1,-1])quad(s,corner(s,[...outline[k],side*(z-b)],n0,1),corner(s,[...outline[j],side*(z-b)],n1,1),corner(s,[...inner[j],side*z],[0,0,side],1),corner(s,[...inner[k],side*z],[0,0,side],1));}
  return s;
}

/** A ball pushed about by `shape(x,y,z)` → how far out that direction goes. */
export function ball(r,shape=()=>1,seg=24,rows=14){
  const grid=Array.from({length:rows+1},(_,a)=>{const v=Math.PI*(a/rows);return Array.from({length:seg},(_,c)=>{const u=c/seg*Math.PI*2,d=[Math.sin(v)*Math.cos(u),-Math.cos(v),Math.sin(v)*Math.sin(u)],k=r*shape(...d);return d.map(q=>q*k);});});
  return skin(grid,{wrap:true,sharp:-1});
}
/** The triangles' own measure of which way round they are: positive when shut and facing out. */
export const volume=s=>{let v=0;for(let k=0;k<s.i.length;k+=3){const [a,b,c]=[0,1,2].map(j=>s.p.slice(s.i[k+j]*3,s.i[k+j]*3+3));v+=dot(a,cross(b,c))/6;}return v;};

/** Something built up in storeys, each a rectangle with round corners:
 *  [height, x0, x1, half its width, corner radius]. A roof, a cabin, a tram. */
export function stack(levels,{sharp=.6,turns=4,lid=false}={}){
  const loop=([y,x0,x1,hw,r])=>{r=Math.max(.001,Math.min(r,hw-.001,(x1-x0)/2-.001));const out=[];for(const [cx,cz,a0] of [[x1-r,hw-r,0],[x0+r,hw-r,1],[x0+r,-hw+r,2],[x1-r,-hw+r,3]])for(let k=0;k<=turns;k++){const a=(a0+k/turns)*Math.PI/2;out.push([cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]);}return out;};
  const rows=levels.map(loop),mid=l=>{const y=l[0],x=(l[1]+l[2])/2;return rows[0].map(()=>[x,y,0]);};if(lid)rows.push(mid(levels.at(-1)));
  // Turned the right way by the outline itself, whatever the storeys do.
  const s=part(),M=rows[0].length,ids=rows.map(r=>r.map(p=>corner(s,p,[0,1,0])));
  for(let a=0;a<rows.length-1;a++)for(let c=0;c<M;c++){const d=(c+1)%M,q=[ids[a][c],ids[a+1][c],ids[a+1][d],ids[a][d]];for(const t of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){const [u,v,w]=t.map(k=>s.p.slice(k*3,k*3+3));if(Math.hypot(...cross(sub(v,u),sub(w,u)))>1e-10)s.i.push(...t);}}
  return crease(s,sharp);
}
/** The front of a brick or a tile: its face and the four edges you can see. */
export function tile(w,h,b=.006){
  const s=part(),f=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>corner(s,[x*(w/2-b),y*(h/2-b),0],[0,0,1]));quad(s,...f);
  for(const [a,c,n] of [[0,1,[0,-1,0]],[1,2,[1,0,0]],[2,3,[0,1,0]],[3,0,[-1,0,0]]]){const at=k=>[[-1,-1],[1,-1],[1,1],[-1,1]][k],P=(k,o)=>[at(k)[0]*(w/2-(o?0:b)),at(k)[1]*(h/2-(o?0:b)),o?-b:0];quad(s,corner(s,P(a,0),[0,0,1],1),corner(s,P(c,0),[0,0,1],1),corner(s,P(c,1),n,1),corner(s,P(a,1),n,1));}
  return s;
}
/** Many small spikes, [foot, tip, how thick]: a juniper, a fur hat. They are
 *  lit as the one soft thing they make up, `from` its middle. */
export function spikes(list,from=null){
  const s=part();for(const [a,b,r] of list){const t=unit(sub(b,a)),u=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),v=cross(t,u),feet=[0,1,2].map(k=>{const q=k*2.0944;return [0,1,2].map(j=>a[j]+(u[j]*Math.cos(q)+v[j]*Math.sin(q))*r);}),soft_=from?unit(sub(a,from)):null;
    for(let k=0;k<3;k++){const p=feet[k],q=feet[(k+1)%3],n=soft_??unit(cross(sub(q,p),sub(b,p)));const f=cross(sub(q,p),sub(b,p)),mid=[0,1,2].map(j=>(p[j]+q[j])/2-a[j]),out=dot(f,mid)>0,ids=[p,q,b].map((c,j)=>corner(s,c,n,j===2?1:0));s.i.push(...(out?ids:[ids[0],ids[2],ids[1]]));}}
  return s;
}
/** A full sack, tied at the neck: `r` across, folds running up to the knot. */
export function sack(r,rnd,{high=1.1,neck=true}={}){
  const seg=44,line=[[0,0],[.55,0],[.86,.03],[1,.14],[1.04,.30],[.99,.48],[.86,.66],[.66,.82],[.42,.94],[.20,1.02],...(neck?[[.09,1.07],[.085,1.10],[.15,1.17],[.20,1.24],[.12,1.23],[0,1.13]]:[[0,1.04]])],a=[rnd()*7,rnd()*7,rnd()*7,rnd()*7],folds=7+Math.floor(rnd()*3);
  const rows=line.map(([q,y],k)=>Array.from({length:seg},(_,j)=>{const u=j/seg*Math.PI*2,v=Math.min(1,y),gather=Math.min(1,v*v*1.1),c=1+gather*.16*(Math.abs(Math.sin(folds/2*u+a[0]+Math.sin(v*5+a[1])*.5))-.55)+(1-gather*.6)*(.055*Math.sin(2*u+a[1])+.045*Math.sin(3*u+a[2]+v*4)+.028*Math.abs(Math.sin(5*u+a[3]-v*7)));return [Math.cos(u)*q*c*r,y*r*high*(k&&k<9?1+.05*Math.sin(2*u+a[3]):1),Math.sin(u)*q*c*r];}));
  return skin(rows,{wrap:true,sharp:.2,inside:[0,r*high*.5,0]});
}
