import * as T from 'three';
// The lens a night fight is seen through. Everything that decides what is in
// the picture (framing.js, blow-camera.js, a drag, a zoom) still speaks of one
// flat window: where it stands and how many metres it is across. This turns
// that window into a real lens with depth, so near is big and far is small,
// and the thing the window was fitted to keeps exactly its size on screen.
const WIDE=27,TALL=33,CLOSE=40,EYE=.8;
export function createLens(){
  const lens=new T.PerspectiveCamera(WIDE,1,.35,90),right=new T.Vector3(),up=new T.Vector3(),way=new T.Vector3(),at=new T.Vector3();
  lens.top=lens.bottom=0;lens.reach=15;
  /** Take over the flat window of `flat`. `close` 0..1 is how far into a close
   *  view it is: closer views stand nearer, which is what gives them weight. */
  lens.from=(flat,close=0)=>{
    const span=flat.top-flat.bottom,aspect=(flat.right-flat.left)/span;
    lens.quaternion.copy(flat.quaternion);right.set(1,0,0).applyQuaternion(flat.quaternion);up.set(0,1,0).applyQuaternion(flat.quaternion);way.set(0,0,-1).applyQuaternion(flat.quaternion);
    at.copy(flat.position).addScaledVector(right,(flat.left+flat.right)/2).addScaledVector(up,(flat.top+flat.bottom)/2);
    // A picture that knows how far its people are says so (`depth`); otherwise
    // it is wherever the middle of the window meets chest height.
    const depth=flat.userData.depth??(way.y<-.05?(at.y-EYE)/-way.y:12);at.addScaledVector(way,depth);
    lens.fov=T.MathUtils.lerp(aspect<1?TALL:WIDE,CLOSE,close*close*(3-2*close));lens.aspect=aspect;lens.reach=span/2/Math.tan(lens.fov*Math.PI/360);
    lens.position.copy(at).addScaledVector(way,-lens.reach);lens.top=span/2;lens.bottom=-span/2;
    lens.near=Math.max(.2,Math.min(1.2,lens.reach*.08),flat.userData.cut?lens.reach-flat.userData.cut:0);lens.updateProjectionMatrix();lens.updateMatrixWorld(true);return lens;
  };
  return lens;
}
// What a flat window has in its middle, at chest height.
function middle(view,out){
  const way=new T.Vector3(0,0,-1).applyQuaternion(view.quaternion);
  out.copy(view.position).addScaledVector(new T.Vector3(1,0,0).applyQuaternion(view.quaternion),(view.left+view.right)/2).addScaledVector(new T.Vector3(0,1,0).applyQuaternion(view.quaternion),(view.top+view.bottom)/2);
  return out.addScaledVector(way,view.depth??(way.y<-.05?(out.y-EYE)/-way.y:12));
}
/** Part of the way from the window `camera` has now to a close one. It swings
 *  round what is being looked at: blending where the camera stands and where it
 *  points separately lets the people slide out of the picture on the way. */
export function blendNight(camera,view,amount){
  if(!view)return;const t=amount*amount*(3-2*amount);if(t<=0)return;
  if(t>=1){camera.position.copy(view.position);camera.quaternion.copy(view.quaternion);for(const k of ['left','right','top','bottom'])camera[k]=view[k];camera.userData.depth=view.depth??null;}
  else{
    const aspect=(camera.right-camera.left)/(camera.top-camera.bottom),at=middle(camera,new T.Vector3()).lerp(middle(view,new T.Vector3()),t),span=Math.exp(T.MathUtils.lerp(Math.log(camera.top-camera.bottom),Math.log(view.top-view.bottom),t));
    camera.quaternion.slerp(view.quaternion,t);camera.position.copy(at).addScaledVector(new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion),-BACK);
    camera.left=-span*aspect/2;camera.right=span*aspect/2;camera.top=span/2;camera.bottom=-span/2;camera.userData.depth=BACK;
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
// Looked down on a little more steeply on a tall phone, where people stand
// behind one another.
const LOW=33,HIGH=38,BACK=15,spare=createLens(),seen=new T.Vector3();
/** Everybody in `points` inside the free part of the picture. `inset` is how
 *  much of each edge, in pixels, the controls lie over. Same answer shape as
 *  framing.js fitPeople, and the same easing. */
export function fitNight(camera,{points,width,height,angle,zoom,lanes,rows,cell,last=null,ease=1,inset={top:70,bottom:120,left:0}}){
  const aspect=width/height,DOWN=aspect<1?HIGH:LOW,low=aspect>1&&height<520,room=low?.5:.75,edgeX=lanes*cell/2+.1,edgeZ=rows*cell/2+.1,within=(v,m)=>Math.max(-m,Math.min(m,v)),corners=[];camera.userData.depth=null;
  camera.position.set(Math.sin(angle)*BACK,.55+BACK*Math.tan(DOWN*Math.PI/180),Math.cos(angle)*BACK);camera.lookAt(0,.55,0);camera.updateMatrixWorld(true);
  // Beside a card there is less room: what hangs over the front of the place (a tree's crown) is left out of the picture.
  camera.userData.cut=inset.left<0?7.3:0;
  for(const p of points.length?points:[new T.Vector3()])for(const dx of [-room,room])for(const dz of [-room,room])for(const y of [0,2.1])corners.push(new T.Vector3(within(p.x+dx,edgeX),y,within(p.z+dz,edgeZ)));
  // How far the controls push the middle of the free picture up or down.
  const goal={cx:0,cy:0,overviewSpan:0,top:inset.top,bottom:inset.bottom,left:inset.left||0/* less than none: the right of the picture is taken */},free=Math.max(.35,1-(inset.top+inset.bottom)/height),wide=1-Math.abs(goal.left)/width,least=aspect<1?8.4:low?5.8:7.6;
  let cx=0,cy=0,span=11;const window=(x,y,s,edge=goal)=>{const mid=y+(edge.top-edge.bottom)*s/(2*height);x-=edge.left*s*aspect/(2*width);Object.assign(camera,{left:x-s*aspect/2,right:x+s*aspect/2,top:mid+s/2,bottom:mid-s/2});};
  for(let i=0;i<5;i++){
    window(cx,cy,span);spare.from(camera);let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(const c of corners){seen.copy(c).project(spare);x0=Math.min(x0,seen.x);x1=Math.max(x1,seen.x);y0=Math.min(y0,seen.y);y1=Math.max(y1,seen.y);}
    const mid=(inset.bottom-inset.top)/height;cx+=((x0+x1)/2-goal.left/width)*span*aspect/2;cy+=((y0+y1)/2-mid)*span/2;span=Math.max(least,span*Math.max((x1-x0)/2/(.95*wide),(y1-y0)/2/free));
  }
  // The edges glide too, so the picture opens up as the first card goes away.
  Object.assign(goal,{cx,cy,overviewSpan:span});const key=[width,height,angle,zoom].join(),from=last?.key===key?last.eased:goal,eased=Object.fromEntries(Object.keys(goal).map(k=>[k,from[k]+(goal[k]-from[k])*ease]));
  const shown=eased.overviewSpan/zoom;window(eased.cx,eased.cy,shown,eased);camera.updateProjectionMatrix();
  return {overviewSpan:eased.overviewSpan,span:shown,zoom,angle,elevation:DOWN,aspect,safeInset:{top:inset.top,bottom:inset.bottom,side:0},key,eased,cx:eased.cx,cy:eased.cy};
}
