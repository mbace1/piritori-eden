import {fighterLabel} from './readability.js?v=8';
import {gunView,blendGunView} from './aim-camera.js?v=2';
import {createLoose} from './loose.js?v=4';
import {looseThings,LOOSE_NAME} from '../crew-run/layouts.js?v=12';
import {loadLocationAssets,buildLocation,locationId} from '../crew-run/locations.js?v=22';
import {mountCrew} from '../crew-run/ui.js?v=62';
import {portraitStudio} from '../crew-run/portraits.js?v=3';
import {createStreet} from './street.js?v=2';
import {EDGES,coverEdges} from './cover-edges.js?v=3';
import * as T from 'three';
import {createSession,checkpoint,restoreSession} from './session.js?v=43';
import {makeActor,updateActor,disposeActor} from './actors.js?v=11';
import {attackTargets,validMoveCells,coverStandingLine,policeAwaitingPosture} from './resolver.js?v=27';
import {LANES,totalRows,parseSlotKey} from '../js/v3/grid.js?v=2';
import {renderProfile,pixelRatioFor,limitTextures} from './render-profile.js?v=5';
import {createEdgeSmoothing} from './edge-smoothing.js?v=2';
import {buildNightCourtyard} from './environment.js?v=2';
import {buildKarhupuisto} from '../bear-path/park.js?v=22';
import {loadParkAssets} from '../bear-path/assets.js?v=6';
import {createEncounter} from '../bear-path/encounter.js?v=2';
import {mountBearPath} from '../bear-path/presentation.js?v=9';
import {fitBattleCamera,fitPeople,placeLabels} from './framing.js?v=7';
import {tacticalUI} from './tactical-ui.js?v=28';
import {routes,threats,forecast,looseBy,WEAPONS} from './tactics.js?v=19';
import {lookOf} from '../night3d/looks.js?v=1';
import {shut,lastExit,tramNow,lying,pitAt} from './ground.js?v=2';
import {createFrameClock,createPresentationClock} from './frame-clock.js?v=2';
import {next as nextTurn,coming as comingIn,ORDERS,ordersFor} from './brain.js?v=7';
import {fightPad,feel} from './fight-pad.js?v=4';
import {newPeople,castFight,nameRivals,called,calledIn,heldKind} from './people.js?v=8';
import {createQuality} from './quality.js?v=3';
import {createFightSound} from './fight-sound.js?v=9';
import {SOUNDS} from './fight-sounds.js?v=4';
import {wayOf,takeOf} from './ways.js?v=2';
import {blowView,soloView,clearTurn,lumps} from './blow-camera.js?v=5';import {clearing} from '../crew-run/things-material.js?v=3';

const isCrew=document.body.dataset.scenario==='crew-run';
// v4.96: an Act I outing wears the UI diet (crew-run/ui.js sets body.outing).
const isOuting=isCrew&&new URLSearchParams(location.search).has('outing');
let crew=null;const arenaId=locationId();let locationAssets=null,cameraPreset='tactical';
const isLab=isCrew||document.body.dataset.scenario==='arena-lab',isBear=document.body.dataset.scenario==='bear-path',isPark=isBear||isLab;
const labCount=[2,6,12].includes(Number(new URLSearchParams(location.search).get('actors')))?Number(new URLSearchParams(location.search).get('actors')):6;
if(isLab)document.body.dataset.labCount=labCount;
const scenario=isLab?'lab-'+labCount:isBear?'bear-path':'training';
let story=null,cameraPullback=false,parkAssets=null;
const ART_SAVE='piritori-bear-path-art-v1';
let artStyle='ink';try{artStyle=new URLSearchParams(location.search).get('look')||localStorage.getItem(ART_SAVE)||'ink';}catch{}
if(!['ink','cold'].includes(artStyle))artStyle='ink';
const STORY_SAVE='piritori-bear-path-preview-v1';
const $=id=>document.getElementById(id),canvas=$('scene'),area=$('arena');
let session,templates,content,manifest,busy=true,action='',auto=false,angle=.65,zoom=1,sequence=0,hidden=false;
let renderer,world,camera,highlight,ray,ground,stage,actors=new Map(),labels=new Map(),fps=0,low=false,frameCount=0,seconds=0;
let frameInfo,edgeSmoothing,layoutPaused=false,reflowTimer=0,autoTimer=0;
const leaders=new Map();
let fullLabels=false;
try{fullLabels=localStorage.getItem('piritori-c19-labels')==='full';}catch{}
const frameClock=createFrameClock(performance.now()),tagPositions=new Map();
let tagsDirty=true,sceneDirty=true,labelLayouts=0,renderedFrames=0,actorList=[];
document.fonts?.addEventListener('loadingdone',()=>{tagsDirty=true;});
const RECOVERY_KEY=isCrew?'piritori-c12-graphics':isLab?'piritori-arena-lab-c11-'+labCount:isBear?'piritori-bear-path-graphics-v1':'piritori-fight-c05-recovery';
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
const safeGraphics=isCrew&&new URLSearchParams(location.search).get('graphics')==='safe';
let renderError='';
// Real bodies (people.js), on the crew track only, and only where the browser
// has asked for them. Everything below that reads `people` is null without it,
// and the stand-in fight is then exactly the fight it was.
let people=null,framed=null,spare=null;const wantsPeople=isCrew&&!safeGraphics&&newPeople();
// The night fight (night3d/): a real lens, a lit wet yard and one film grade.
// It comes with the people and goes with them; the flat `camera` stays the plan
// of the picture and `lens` is what is looked through.
let night=null;const eye=()=>night?.lens??camera,atNight=()=>!!people&&isCrew;
// What hour it is there: the hour of the meeting it came out of (`outing.hour`).
const lookNow=()=>lookOf(arenaId,byDay());
const byDay=()=>atNight()&&(crew?.state?.().outing?.hour??new URLSearchParams(location.search).get('hour'))==='day';
const frameSize=new T.Vector2();
// A tablet is drawn at sixty while it can hold it; the smallest picture at sixty goes back to thirty (v4.132).
const tablet=touch&&Math.min(innerWidth,innerHeight)>=700;let smooth=tablet?60:0,strained=0;
const quality=wantsPeople?createQuality({touch,tablet,storage:(()=>{try{return localStorage;}catch{return null;}})()}):null;
let profile=renderProfile({touch,pixels:quality?.pixels,fps:smooth}),graphicsLost=false,graphicsPreparing=false,preparationMs=0,ready=false,raf=0,losses=0,recoveries=0,recoveryTimer=0;
const presentationClocks=new Set();
function pausePresentations(){const now=performance.now();for(const clock of presentationClocks)clock.pause(hidden||layoutPaused,now);}
class Interrupted extends Error {}
// The picture the talk left on (js/cut.js) goes when there is something here to see.
const cutTo=()=>window.piritoriCut?.end();
function loading(message){cutTo();$('loading-message').textContent=message;$('loading').hidden=false;}
function saveRecovery(){crew?.persist();try{sessionStorage.setItem(RECOVERY_KEY,JSON.stringify({fight:checkpoint(session),story:story?.checkpoint(),angle,zoom,pullback:cameraPullback}));return true;}catch{return false;}}
function saveStory(){if(!isBear||!story)return;try{localStorage.setItem(STORY_SAVE,JSON.stringify({fight:checkpoint(session),story:story.checkpoint(),angle,zoom,pullback:cameraPullback}));}catch{}}
function restartChapter(){try{localStorage.removeItem(STORY_SAVE);sessionStorage.removeItem(RECOVERY_KEY);}catch{}location.reload();}
function clearRecovery(){try{sessionStorage.removeItem(RECOVERY_KEY);}catch{}}
function lockInput(){const crewLock=graphicsLost||graphicsPreparing?',#crew-screen button,#crew-screen select':'';for(const el of document.querySelectorAll('#panel button,#panel select,#camera-tools button,#art-toggle,#again'+crewLock))el.disabled=true;}
function queueFrame(){if(!raf&&!hidden&&!graphicsLost&&ready)raf=requestAnimationFrame(tick);}
function applyProfile(){renderer.shadowMap.enabled=profile.shadows;if(templates)for(const template of templates.values())limitTextures(template.scene,profile.textureSize);fit();}
const CELL=1.17,position=cell=>{const p=parseSlotKey(cell);return new T.Vector3((p.lane-(LANES-1)/2)*CELL,0,(3.5-p.depth)*CELL);};
const all=()=>session.battle.players.concat(session.battle.enemies),selected=()=>session.battle.players.find(u=>u.id===session.battle.selectedId);
// `seen`: the picture has just shown it. In a night fight that line is for
// whoever is being read to, and not on the screen a second time.
const hint=(text,seen=false)=>{$('hint').textContent=text;$('hint').classList.toggle('seen',seen);};
// What stands loose here and can be thrown (v4.148).
const loose=isCrew?createLoose({position,world:()=>world}):null,looseName=cell=>LOOSE_NAME[looseThings(arenaId,session.battle.cover).get(cell)]??'crate';
function showLoose(){if(!loose||!world)return;const b=session.battle,u=selected(),near=!busy&&!orders&&b.status==='active'&&u?.alive&&!b.acted.includes(u.id)?looseBy(b,u.cell):null;loose.sync(b,arenaId,near,busy&&ready);}
const labUI=isLab?tacticalUI({getSession:()=>session,button,tile,edgeMark,intentLine:isCrew?intentLine:null,run,hint,refresh,aim:toggleAim,isAiming:()=>actionFocus?.kind==='gun',cancelAim:()=>{cancelFocus();fit();},brief:()=>!!night,offer:()=>crew?.offer(),auto:order=>playOut(order),looseName,street:()=>!!street}):null;
function activate(el,fn){let last=-1000;for(const name of ['pointerup','touchend','click'])el.addEventListener(name,e=>{if(el.disabled||name==='click'&&e.detail!==0)return;e.preventDefault();if(performance.now()-last<260)return;last=performance.now();fn();});}
function button(text,fn,attrs={}){const b=document.createElement('button');b.textContent=text;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);activate(b,fn);return b;}
function buildStage(){
  world=new T.Scene();if(isCrew)builtOn=groundKey(session.battle);
  renderer=new T.WebGLRenderer({canvas,context:canvas.__piritoriGL||undefined,antialias:profile.antialias,powerPreference:'default',alpha:false,stencil:false});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=profile.shadows;renderer.shadowMap.type=T.PCFSoftShadowMap;
  edgeSmoothing=createEdgeSmoothing(renderer);
  camera=new T.OrthographicCamera(-5,5,5,-5,.1,60);ray=new T.Raycaster();ground=new T.Plane(new T.Vector3(0,1,0),0);highlight=new T.Group();world.add(highlight);
  if(atNight()){const {createLens,fitNight,blendNight,createGrade}=people.night;night={lens:createLens(),fit:fitNight,blend:blendNight,grade:createGrade(renderer,{light:touch,day:byDay(),look:lookNow()})};Object.assign(people.light.keyAmount,{value:.74});people.light.lift.value=.2;people.light.rimAmount.value=.7;people.light.brush.value=0;if(byDay()){people.light.keyAmount.value=.34;people.light.lift.value=.05;people.light.rimAmount.value=.22;}people.light.keyColor.value.setRGB(...lookNow().key);}document.body.classList.toggle('night',!!night);
  stage=isCrew&&arenaId!=='park'?buildLocation(world,renderer,session.battle.cover,position,locationAssets,arenaId,{marks:crew?.state?.().outing?.marks,pits:session.battle.place?.pits,people:!!people,night:!!night,day:byDay(),light:touch}):isPark?buildKarhupuisto(world,renderer,session.battle.cover,position,parkAssets,artStyle,isLab,isCrew,night?{...people.night.place,light:touch,day:byDay()}:null,session.battle.place?.pits):buildNightCourtyard(world,renderer,session.battle.cover,position);
  if(isCrew){const studio=portraitStudio(renderer,people),DRAWN=new Set(['aatami','driver','fixer','hired','hired-b','muscle','runner','watcher']);crew.setPortraitSource(u=>{const look=people?.looks()[u.id];return DRAWN.has(look)?new URL(`../../art/v3/characters/busts/${look}${u.maxHp&&u.hp<=u.maxHp/2?'-hurt':''}.webp?v=6`,import.meta.url).href:studio(u);});}
  if(isBear)showArtStyle();
  bindGraphicsRecovery();fit();new ResizeObserver(fit).observe(area);if(night)setTimeout(measure,1200);
}
// A device that is at its smallest picture and still behind draws the mirror in
// the ground and the shadows every other time: about a quarter less to do.
let resting=false;
function drawScene(){
  if(night){resting=quality?.step===0&&!resting;renderer.shadowMap.autoUpdate=!resting;}
  if(night){night.lens.from(camera,closeness());people.light.through.value=closeness()>.35||people.staging.passing()?0:1;
    // From high up people are lit to be found; near by that would bleach them.
    if(!byDay()){const near=T.MathUtils.smoothstep(closeness(),0,1);people.light.keyAmount.value=.74-.34*near;people.light.lift.value=.2-.12*near;people.light.rimAmount.value=.7-.25*near;}
    // The haze is for what lies behind the people. From high up it lay over them as well.
    if(world.fog?.isFogExp2){world.fog.thick??=world.fog.density;world.fog.density=world.fog.thick*Math.min(1,8/night.lens.reach);}}if(!(isCrew&&safeGraphics)&&!(night&&resting))stage?.beforeRender?.(eye());
  renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.getSize(frameSize);renderer.setViewport(0,0,frameSize.x,frameSize.y);
  const draw=()=>{if(night?.grade.ok){const d=night.lens.reach,k=closeness();night.grade.focus.set(d*T.MathUtils.lerp(.60,.72,k),d*.34,d*T.MathUtils.lerp(1.45,1.22,k),d*T.MathUtils.lerp(1.5,.9,k));night.grade.draw(world,night.lens,canvas.width,canvas.height);}else renderer.render(world,eye());};
  if(people)people.staging.draw(eye(),{width:canvas.width,height:canvas.height,ratio:renderer.getPixelRatio(),span:frameInfo?.span},draw);else draw();
  // Avoid the default-framebuffer copy on the crew track. Its failure can
  // replace a valid scene with black without producing a JavaScript exception.
  edgeSmoothing.render(profile.edgeSmoothing&&!isCrew);
}
// Out of one scene's picture and into the next one's without a jump: where the camera was, and since when.
let glide=null,lastShot=null;
function setScene(){if(!night||!people||!focusEnabled||matchMedia('(prefers-reduced-motion: reduce)').matches||!crew?.state?.().outing||crew.inBattle())return;if(crew.state().phase==='aftermath')people.scenes.after(world,crew.state().last);else people.scenes.prelude(world);for(let i=0;i<30;i++)for(const a of actorList)updateActor(a,.03);sceneDirty=true;}
function fit(){
  tagsDirty=true;sceneDirty=true;
  if(!renderer)return;const w=Math.max(1,area.clientWidth),h=Math.max(1,area.clientHeight);
  let cleared=false;if(!graphicsLost){const ratio=pixelRatioFor(profile,w,h,devicePixelRatio);if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){renderer.setSize(w,h,false);cleared=true;}}
  if(people&&cameraPreset==='tactical')frameInfo=framed=framePeople(camera,0);
  else frameInfo=fitBattleCamera(camera,{width:w,height:h,angle,zoom:zoom*(1+(actionFocus?.kind==='gun'?0:actionFocus?.strength||0)*.12),lanes:LANES,rows:totalRows(),cell:CELL,tight:isCrew,elevation:cameraPreset==='overhead'?30:cameraPreset==='oblique'?7:10});
  if(actionFocus?.kind==='gun'){const shot=gunView(camera,{...actionFocus,width:w,height:h,angle});blendGunView(camera,shot,actionFocus.strength);frameInfo.span=camera.top-camera.bottom;}
  else if(['blow','solo','scene'].includes(actionFocus?.kind)){let shot=actionFocus.make?.()??actionFocus.shot??closeView(actionFocus);if(glide){const k=(performance.now()-glide.at)/900;if(k>=1||actionFocus.kind!=='scene')glide=null;else shot=people.between(glide.from,shot,k*k*(3-2*k));}lastShot=actionFocus.kind==='scene'?shot:null;(night?.blend??blendGunView)(camera,shot,actionFocus.strength);frameInfo={...frameInfo,span:camera.top-camera.bottom};}
  else if(actionFocus){const shift=actionFocus.center.clone().multiplyScalar(actionFocus.strength*.18);camera.position.add(shift);camera.lookAt(shift.clone().setY(.55));camera.updateMatrixWorld();}updateStage();updateFocusButton();
  // In a close view or a scene the squares and the controls step back.
  if(night){const deep=closeness();highlight.visible=deep<.5;document.body.classList.toggle('scene',actionFocus?.kind==='scene'&&deep>.4);}
  // A canvas that has just changed size is empty: without this, black for a frame.
  if(cleared&&people&&ready&&!graphicsLost&&!layoutPaused)drawScene();
}
// Scenery in front of a person: stand-ins get a round hole cut in it, real
// bodies show through it as printed dots, except the pair in a close view.
function updateStage(){
  if(!people){stage?.update(camera,actorList,actionFocus?.kind==='gun'?actionFocus:null);return;}
  const close=['gun','blow','solo'].includes(actionFocus?.kind)&&actionFocus.strength>.3;
  stage?.update(camera,close?[actors.get(actionFocus.id),actors.get(actionFocus.target)].filter(Boolean):[],actionFocus?.kind==='gun'?actionFocus:null);
  stage?.clearView?.(camera,close?actionFocus.from:null);
  // Whatever stands nearer than the two of them steps aside.
  const alone=actionFocus?.alone;clearing.gone.value=alone?1:close?Math.min(1,(actionFocus.strength-.3)/.6):0;
  if((close||alone)&&clearing.view.value){const look=camera.getWorldDirection(new T.Vector3()),near=[actionFocus.from,actionFocus.to].filter(Boolean).map(p=>p.x*look.x+p.z*look.z);clearing.view.value.set(look.x,0,look.z,Math.min(...near)-.45);}
}
// Who the camera keeps in view: everybody still in it, the crew on the ground,
// and while a move is being chosen, every tile it could end on.
// On a phone held sideways the goal's box and the controls take a third of the height: the pair stand between them.
const closeView=(f,turn=f.turn,lift=f.lift)=>{
  const width=Math.max(1,area.clientWidth),height=Math.max(1,area.clientHeight),low=night&&width>height&&height<520,top=low?46:0,bottom=low?Math.min(height*.24,84):0,free=height-top-bottom;
  const shot=(f.kind==='blow'?blowView:soloView)(camera,{...f,turn,lift,on:f.from,width,height:free,angle,...(low?{tall:.90}:{})});
  if(shot&&low){const unit=(shot.top-shot.bottom)/free;shot.top+=unit*top;shot.bottom-=unit*bottom;shot.span=shot.top-shot.bottom;}
  return shot;
};
// Which way round the close view is taken, once, before it opens: past the
// scenery that is standing under that view, and past everybody else.
const spot=new T.Vector3();let solid=null;
// Furniture lets a finger through to the ground under it, but not a look.
function measure(){if(solid?.of===stage)return;const furniture=[];stage?.group?.traverse(o=>{if(o.isMesh&&o.name.startsWith('things-'))furniture.push(o);});solid=Object.assign(lumps(furniture),{of:stage});}
// What stands under a view: puts the scenery into the state it has there, and says where the eye really is.
const underView=(view,others,from)=>shot=>{view.userData.depth=shot.depth??null;view.position.copy(shot.position);view.quaternion.copy(shot.quaternion);Object.assign(view,{left:shot.left,right:shot.right,top:shot.top,bottom:shot.bottom});view.updateProjectionMatrix();view.updateMatrixWorld(true);
    stage?.update(view,[],null);stage?.clearView?.(view,from);const seen=[...others];stage?.group?.traverseVisible(o=>{if(!o.isMesh||[].concat(o.material)[0].transparent)return;if(!o.name.startsWith('things-'))seen.push(o);});measure();return {things:seen,solid,eye:night?night.lens.from(view,1).position:view.position};};
// How many of these points a scene's picture would hide behind something.
function hides(shot,points){const {things,eye,solid:full}=underView(spare??=camera.clone(),[],null)(shot),way=new T.Vector3(),ray=new T.Raycaster();let n=0;for(const p of points){way.copy(eye).sub(p);const far=way.length();ray.set(p,way.normalize());ray.near=.25;ray.far=far;if(full?.blocks(p,way,far)||ray.intersectObjects(things,false).length)n++;}return n;}
function clearView(f){
  const view=spare??=camera.clone(),mine=f.kind==='solo'?[f.subject]:[f.id,f.target],spots=f.kind==='solo'?[f.from]:[f.from,f.to];
  const others=actorList.filter(a=>a.group.visible&&!a.down&&!mine.includes(a.id)).map(a=>a.touch);for(const o of others)o.updateWorldMatrix(true,false);
  const ready=underView(view,others,f.from);
  return clearTurn((turn,lift)=>closeView(f,turn,lift),ready,spots.flatMap(p=>[[0,1.5,0,1.6],[.3,1,.1,.7],[-.3,1,-.1,.7],[-.1,.9,.3,.7],[.1,.9,-.3,.7],[0,.35,0,.5],...(f.fall?[[f.fall.x*.7,.35,f.fall.z*.7,1],[f.fall.x*.35,.7,f.fall.z*.35,1]]:[])].map(([x,y,z,weight])=>[p.clone().add(spot.set(x,y,z)),weight])),f.kind==='solo');
}
// A rival who falls in this turn stays in the picture until it has been played.
let standing=new Set();
// Not in the yard (any more). When the police end a night fight, the rivals
// still on their feet have run as well. The rules do not say where they went.
const away=u=>!!(u.waiting||u.evacuated&&!(u.sent&&busy&&seen&&!seen.get(u.id)?.out)||u.wet&&!busy||night&&!busy&&u.side==='enemy'&&u.alive&&session.battle.mission?.end==='police');
function peoplePoints(){
  const seen=all().filter(u=>!away(u)&&(u.alive||u.side==='player'||busy&&standing.has(u.id))).map(u=>actors.get(u.id)?.group.position||position(u.cell)),u=selected();
  if(action==='move'&&!busy&&u?.alive)for(const cell of routes(session.battle,u).keys())seen.push(position(cell));
  const m=session.battle.mission,cell=m?.targetCell;if(cell&&!m.targetId&&!m.recovered)seen.push(position(cell));
  return seen;
}
const framePeople=(view,ease)=>(night?night.fit:fitPeople)(view,{points:peoplePoints(),inset:night&&insets(),width:Math.max(1,area.clientWidth),height:Math.max(1,area.clientHeight),angle,zoom,lanes:LANES,rows:totalRows(),cell:CELL,last:framed,ease});
// Ease the window after them, by the clock and not by the frame, so the board
// is at rest as soon on a slow phone. Under a close view it follows on
// a spare camera, so coming back out of it lands on the right picture.
function follow(dt){
  if(!people||cameraPreset!=='tactical'||!framed||actionFocus&&actionFocus.strength<1)return;
  const was=framed,ease=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-5*dt);
  if(actionFocus){framed=framePeople(spare??=camera.clone(),ease);return;}
  framed=framePeople(camera,ease);frameInfo=framed;
  if(Math.hypot(framed.cx-was.cx,framed.cy-was.cy,framed.span-was.span)>1e-4)tagsDirty=sceneDirty=true;
}
const coming=b=>{const c=comingIn(b);return c.text?{...c,text:calledIn(c.text,b.enemies)}:c;};
const unitTag=u=>called(u)||((u.side==='player'?'J':'R')+(u.modelId.includes('f02')||u.id.includes('f02')?'2':'1'));
// What you can do stands round whoever's go it is (street.js, v4.155).
let street=null;
function mountStreet(){
  if(!night||!isCrew||street)return;
  const box=id=>{const a=actors.get(id),r=area.getBoundingClientRect(),feet=project(a.group.position),head=project(a.real?a.crown():a.group.position.clone().setY(a.down?.45:1.9)),h=Math.max(1,feet.y-head.y),w=a.down?h*1.6:h*.46;return {x:r.x+(feet.x+head.x)/2-w/2,y:r.y+head.y,w,h:h+4};};
  $('roster').hidden=false;street=createStreet({area,button,run,box,ui:labUI,cellAt:cell=>{const r=area.getBoundingClientRect(),p=project(position(cell));return {x:r.x+p.x,y:r.y+p.y};},
    state:()=>({b:session.battle,u:selected(),action,preview:labUI.previewed(),free:crew.inBattle()&&!busy&&!orders&&session.battle.status==='active'&&!graphicsLost&&!layoutPaused&&!session.battle.mission?.police?.arrived,threats:crew.inBattle()&&!busy&&!orders&&session.battle.status==='active'&&!session.battle.mission?.police?.arrived?labUI.coming():[]})});
  refresh();
}
// How much of each edge of the picture the controls lie over, and how far into
// a close view it is.
// The deepest they have been in this fight, so the picture does not jump when
// a line of text comes or goes.
let deepest={key:'',bottom:0};
function insets(){const r=area.getBoundingClientRect();if(document.body.classList.contains('facing'))return r.width>r.height?{top:20,bottom:r.height*.40,left:0}:{top:44,bottom:r.height*.47,left:0};const low=(street?$('roster'):$('panel')).getBoundingClientRect(),high=$('mission-bar').getBoundingClientRect(),shown=crew?.inBattle(),key=[Math.round(r.width),Math.round(r.height),shown].join();if(deepest.key!==key)deepest={key,bottom:0};const card=!shown&&crew?.state?.().outing&&document.querySelector('#crew-content h2')?.getBoundingClientRect(),sheet=card?.height&&$('crew-screen').getBoundingClientRect(),aside=sheet&&r.width>r.height&&sheet.left>r.left+r.width*.25,most=card?.height&&!aside?Math.max(20,Math.min(r.height*.45,r.bottom-card.top+8)):Math.min(r.height*(r.height<520&&r.width>r.height?.2:.30),Math.max(12,shown?r.bottom-low.top:20));deepest.bottom=Math.max(deepest.bottom,most);/* On a wide picture the words stand in the corners; the middle is free. */return {top:r.width>r.height*1.3?r.height<520?street&&shown?40:66:34:Math.max(12,shown?street&&low_(r)?44:high.bottom-r.top:50),bottom:street&&shown&&r.width>r.height?low_(r)?8:24:deepest.bottom,left:aside?sheet.left-r.right:street&&shown&&r.width>r.height?Math.max(0,low.right-r.left+6):0};}
// On a phone held sideways the controls keep to the corners, and the middle is the fight's from edge to edge.
const low_=r=>r.width>r.height&&r.height<560;
function closeness(){return ['gun','blow','solo','scene'].includes(actionFocus?.kind)?actionFocus.strength:0;}
// One line under the picture while a scene plays; the answer takes it away.
function sayLine(text){const p=document.createElement('p');p.className='scene-line';p.setAttribute('role','status');p.textContent=text||'';if(text)area.append(p);return ()=>p.remove();}
function project(at){if(night)night.lens.from(camera,closeness());const p=at.clone().project(eye());return {x:(p.x+1)*area.clientWidth/2,y:(1-p.y)*area.clientHeight/2};}
function layoutTags(){
  // Standing bodies keep the same tag anchors. Avoid DOM measurements and the
  // collision search until camera/layout, label content or an actor changes.
  let changed=tagsDirty;
  for(const a of actorList){const p=a.group.position,old=tagPositions.get(a.id);
    if(!old||old.x!==p.x||old.y!==p.y||old.z!==p.z||old.down!==a.down)changed=true;
  }
  if(!changed)return;
  tagsDirty=false;labelLayouts++;
  for(const a of actorList){const p=a.group.position;let old=tagPositions.get(a.id);
    if(!old){old={};tagPositions.set(a.id,old);}Object.assign(old,{x:p.x,y:p.y,z:p.z,down:a.down});
  }
  const rect=area.getBoundingClientRect(),w=rect.width,h=rect.height;
  const obstacles=['roundbar','camera-tools','perf',...(isBear?['art-toggle']:[]),...(night?['mission-bar']:[])].map(id=>{const b=$(id).getBoundingClientRect();return {x:b.x-rect.x,y:b.y-rect.y,width:b.width,height:b.height};}).filter(b=>b.y+b.height>0&&b.y<h&&b.x+b.width>0&&b.x<w);
  const focusIds=!['gun','blow','solo','scene'].includes(actionFocus?.kind)||actionFocus.strength<=(night?.12:.9)?null:actionFocus.kind==='scene'?[]:actionFocus.kind==='solo'?[actionFocus.subject]:[actionFocus.id,actionFocus.target];
  for(const u of all()){const visible=!focusIds||focusIds.includes(u.id);labels.get(u.id).style.visibility=visible?'':'hidden';leaders.get(u.id).style.visibility=visible?'':'hidden';}
  const items=all().filter(u=>!away(u)&&(!focusIds||focusIds.includes(u.id))).map(u=>{const a=actors.get(u.id),el=labels.get(u.id),head=project(a.real?a.crown().add(new T.Vector3(0,night?.06:.24,0)):a.group.position.clone().add(new T.Vector3(0,a.down?.45:2.15,0))),feet=project(a.group.position),radius=Math.max(8,h/frameInfo.span*.32);const tall=Math.max(1,feet.y-head.y),person=night&&!a.down?{head:{x:head.x-tall*.10,y:head.y+tall*.10,width:tall*.20,height:tall*.19},body:{x:head.x-tall*.15,y:head.y+tall*.29,width:tall*.30,height:tall*.5},feet:{x:feet.x-tall*.12,y:feet.y-tall*.02,width:tall*.24,height:tall*.06}}:null;return {id:u.id,person,anchor:head,width:el.offsetWidth,height:el.offsetHeight,body:night||isLab&&labCount>6?null:{x:feet.x-radius,y:head.y+4,width:radius*2,height:Math.max(0,feet.y-head.y-4)}};});
  if(isCrew){const el=labels.get('@exit'),line=leaders.get('@exit');const anchor=project(position('2,0').lerp(position('3,0'),.5).setY(.12)),covered=night&&anchor.y>(street?innerWidth>innerHeight?$('utility-actions'):$('roster'):$('panel')).getBoundingClientRect().top-area.getBoundingClientRect().top+16,away=!!focusIds||covered;el.hidden=away;line.style.display=away?'none':'';if(!away){items.push({id:'@exit',anchor,width:el.offsetWidth,height:el.offsetHeight,body:null});}const tram=labels.get('@tram');if(tram&&!tram.hidden){const b=session.battle,row=b.place.rails[0],taken=new Set([...all().filter(u=>u.alive&&!u.evacuated||u.waiting).map(u=>u.cell),...b.cover.keys()]),
    // Where nobody stands in front of it: a body covers what is behind it.
    clear=x=>[0,1].reduce((n,dx)=>n+[row-2,row-1,row].filter(y=>taken.has(`${x+dx},${y}`)).length,0),lane=[3,1,2,0,4].reduce((a,x)=>clear(x)<clear(a)?x:a),at=project(position(`${lane},${row}`).add(new T.Vector3(CELL*.5,.05,CELL*.32)));tram.style.visibility=focusIds?'hidden':'';if(!focusIds)items.push({id:'@tram',anchor:at,width:tram.offsetWidth,height:tram.offsetHeight,body:null});}}
  for(const item of placeLabels(items,w,h,obstacles)){const el=labels.get(item.id),line=leaders.get(item.id);el.style.transform=`translate(${item.x}px,${item.y}px)`;const lx=Math.max(item.x+4,Math.min(item.x+item.width-4,item.anchor.x)),ly=item.y+item.height;line.setAttribute('x1',lx);line.setAttribute('y1',ly);line.setAttribute('x2',Math.max(2,Math.min(w-2,item.anchor.x)));line.setAttribute('y2',Math.max(2,Math.min(h-2,item.anchor.y)));line.setAttribute('opacity',Math.hypot(lx-item.anchor.x,ly-item.anchor.y)>11?'.72':'.35');}
  street?.place();
}
// Faces over the ground (crew-run/face-talk.js): one of theirs and Aatami, before the first turn and when they take the way out.
let faceTalk=null;
function loadFaceTalk(){if(!isCrew||!people||!crew.state().outing)return;faceTalk=import('../crew-run/face-talk.js?v=9').then(m=>m.createFaceTalk({area,load:()=>Promise.all([import('../js/v3/content.js?v=12').then(c=>c.loadFaces()),fetch('../../content/talks-v1.json').then(r=>{if(!r.ok)throw Error('No words');return r.json();})]),murmur:(hz,vowel)=>{if(voice?.on)import('../js/v3/sound.js?v=8').then(s=>s.murmur(hz,vowel));},where:id=>{const a=actors.get(id);return a?.group.visible?project(a.group.position.clone().setY(a.height+.32)):null;},tone:byDay()?[1,1,1]:[.90,.86,.90],blow:()=>{if(voice?.on)import('../js/v3/sound.js?v=8').then(s=>s.thud());},act:id=>{const a=actors.get(id);if(!a||a.down)return;a.play('talk',1.3);later(1300,()=>{if(!a.down)a.play('idle');});}})).then(talk=>{const said=facesFor('lines',talk);if(said)talk.warm(said.them.face);return talk;}).catch(()=>null);}
// Who says it: somebody of theirs who is standing there. `null` when nobody can, and then the fight simply goes on.
function facesFor(which,talk){const lead=content.protagonist?.id,outing=crew?.state().outing,words=outing&&talk?.words(outing);if(!words?.[which])return null;const roster=crew.state().crew||[],known=new Set(roster.map(p=>p.id)),up=u=>{const a=actors.get(u.id);return !!a&&!a.down&&a.group.visible;},them=talk.who({crew:[...roster,...session.battle.players.filter(p=>!known.has(p.id))],rivals:session.battle.enemies.map(u=>({...u,alive:up(u)})),lead,want:words.want});return them&&{lead,lines:words[which],them:{...them,called:them.face===words.want?words.called:null}};}
async function facesSay(which){const lead=content.protagonist?.id;if(actors.get(lead)?.down!==false)return;const talk=await Promise.race([Promise.resolve(faceTalk),new Promise(r=>setTimeout(r,1500,null))]),said=talk&&facesFor(which,talk);if(said)await talk.speak(said.lines,said.them,{lead});}
// The picture goes dark for a moment between the last thing that happened and what came of it (v4.153).
const dip=on=>{area.classList.toggle('dip',on);return new Promise(r=>setTimeout(r,on?240:0));};
async function openFight(){const ticket=sequence;busy=true;hurry=false;refresh();try{await people.scenes.opening(world);if(ticket===sequence)await facesSay('lines');}catch(e){if(!(e instanceof Interrupted))throw e;}if(ticket!==sequence||graphicsLost)return;busy=hurry=false;refresh();}
// The place is built once, and what it does is built into it. Only a fight saved before v4.149 differs.
let builtOn=null;const groundKey=b=>(b.place?.id??'')+(b.place?.lay??'');
function replaceCrewSession(next){if(builtOn!==null&&builtOn!==groundKey(next.battle)){location.reload();return;}sequence++;faceTalk?.then(t=>t?.stop());glide=actionFocus?.kind==='scene'&&lastShot?{from:lastShot,at:performance.now()}:null;cancelFocus();auto=false;orders=onHold=null;told.clear();session=next;busy=false;action='';hint('');labUI?.cancel();if(ready){framed=null;people?.recast();people?.scenes.clear();rebuildActors();fit();refresh();if(night&&crew.inBattle()&&next.battle.round===1&&!next.history?.length)openFight();}}
function rebuildActors(){tagsDirty=true;people?.staging.clear();tagPositions.clear();for(const a of actors.values())disposeActor(a);actors.clear();$('labels').replaceChildren();labels.clear();leaders.clear();const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('label-leaders');svg.setAttribute('aria-hidden','true');$('labels').append(svg);for(const u of all()){const a=people?people.body(u,world):makeActor({placeholder:true},u,world);if(people)a.calm=!crew.inBattle();a.group.position.copy(position(u.cell));a.group.visible=!away(u);a.group.rotation.y=u.side==='player'?Math.PI:0;if(isLab)coverStance(a,u.cell);if(!u.alive){a.play('down');a.elapsed=1;updateActor(a,0);if(people)a.at('down',1);a.fallen=true;}actors.set(u.id,a);const el=document.createElement('div');el.className='actor-label '+(u.side==='enemy'?'enemy':'');el.dataset.unit=u.id;el.hidden=away(u);el.setAttribute('role','img');const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('stroke',u.side==='enemy'?'#e3a18a':'#8fc5ae');line.setAttribute('stroke-width','1');svg.append(line);leaders.set(u.id,line);$('labels').append(el);labels.set(u.id,el);}
  standHolds();if(night)for(const a of actors.values())if(a.fallen)people.staging.lying(a);
  if(isCrew){const el=document.createElement('div');el.id='exit-marker';el.className='exit-marker';el.setAttribute('role','img');el.textContent=isOuting?'EXIT':`EXIT · A1–${lastExit(session.battle)}1`;const cost=document.createElement('small');cost.textContent=isOuting?'EXTRACT':'EXTRACT · 1 ACTION';el.append(cost);el.setAttribute('aria-label','South exit, the nearest row. Extract each fighter here for one Action.');$('labels').append(el);labels.set('@exit',el);const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('stroke','#b6e1d9');line.setAttribute('stroke-width','1.5');svg.append(line);leaders.set('@exit',line);if(session.battle.place?.rails){const tram=document.createElement('div');tram.className='exit-marker tram-marker';tram.hidden=true;$('labels').append(tram);labels.set('@tram',tram);const none=line.cloneNode();none.style.display='none';svg.append(none);leaders.set('@tram',none);}}
  actorList=[...actors.values()];}
function reset(mode=$('loadout').value){if(isCrew)return;if(isBear&&story){restartChapter();return;}if(graphicsLost||graphicsPreparing||!ready)return;sequence++;cancelFocus();fit();auto=false;clearRecovery();session=createSession(content,mode,scenario);rebuildActors();busy=false;action='';labUI?.cancel();$('result').hidden=true;hint(isLab?'Move + Act in either order. Inspect a destination or attack before confirming.':'Choose a fighter, then an action. One action each round.');refresh();}

/** The one thing to know before choosing: what they are about to do, or that everybody has gone (v4.132). */
function sayComing(b,u){
  const line=$('coming');if(!line)return;const on=isOuting&&night&&!busy&&!orders&&b.status==='active'&&b.plans&&!action&&!labUI.previewed()&&!($('hint').textContent&&!$('hint').classList.contains('seen'))&&!document.body.classList.contains('police-asking');
  line.hidden=!on;if(!on)return;const left=b.players.filter(p=>here(p)&&!(b.acted.includes(p.id)&&b.moved.includes(p.id))),c=coming(b);
  line.dataset.how=!left.length?'done':c.fatal?'fatal':c.calm?'calm':'hit';line.textContent=!left.length?'Everybody has gone. End the round.':c.text;
}
function clearHighlights(){for(const o of [...highlight.children]){o.geometry.dispose();o.material.dispose();highlight.remove(o);}}
function tile(cell,color,opacity=.22,thin=false,barred=false){const p=position(cell),m=new T.Mesh(new T.PlaneGeometry(CELL*.9,CELL*.9),new T.MeshBasicMaterial({color,transparent:true,opacity:night?opacity*(byDay()?.55:.36):opacity,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.copy(p).setY(isCrew?.065:.025);highlight.add(m);
  if(isCrew){if(night&&thin){
    // The way out is an arrow off the board, never a filled square: a filled square is one you can walk to.
    m.material.opacity*=.35;const w=CELL*.24,d=CELL*.15,t=CELL*.085,shape=new T.Shape([[-w,-d],[0,d],[w,-d],[w,-d+t],[0,d+t],[-w,-d+t]].map(q=>new T.Vector2(...q)));
    for(const at of [-.16,.10]){const arrow=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xa9ebe6,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));arrow.rotation.x=Math.PI/2;arrow.position.copy(m.position);arrow.position.y+=.008;arrow.position.z+=CELL*at;highlight.add(arrow);}
    return;}const h=CELL*.45,outline=new T.LineLoop(new T.BufferGeometry().setFromPoints([new T.Vector3(-h,0,-h),new T.Vector3(h,0,-h),new T.Vector3(h,0,h),new T.Vector3(-h,0,h)]),new T.LineBasicMaterial({color,transparent:true,opacity:night?.8:.95,depthWrite:false,fog:false,toneMapped:false}));outline.position.copy(m.position).y+=.008;highlight.add(outline);
    // A square that costs something is crossed out as well as red: not everybody sees the red.
    if(barred){const k=h*.42,cross=new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(-k,0,-k),new T.Vector3(k,0,k),new T.Vector3(k,0,-k),new T.Vector3(-k,0,k)]),outline.material.clone());cross.position.copy(outline.position);highlight.add(cross);}}
}
// The rails, for as long as the tram has a say in the fight: a band across the
// board the way it will go, pale while it waits and lit in the round it leaves.
let bandShape=null;
function railsMark(b){
  const label=labels.get('@tram');if(label)label.hidden=true;if(!b.place?.rails||busy||b.status!=='active'||crew&&!crew.inBattle())return;
  const now=tramNow(b),held=!!lying(b),hot=now&&!held,[a,z]=[position('0,'+b.place.rails[0]),position('5,'+b.place.rails.at(-1))],zc=(a.z+z.z)/2,color=hot?0xffb23e:0xd8c89a,add=(g,opacity,y)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));m.rotation.x=Math.PI/2;m.position.set(0,y,zc);m.raycast=()=>{};highlight.add(m);};
  add(new T.PlaneGeometry(LANES*CELL,CELL*2),hot?.15:.045,.036);
  if(!bandShape){bandShape=[];const s=.20,t=.10;for(let i=0;i<6;i++){const x=(i-2.5)*CELL;bandShape.push(new T.Shape([[x+s,-.34],[x-s*.6,0],[x+s,.34],[x+s-t*1.6,.34],[x-s*.6-t*1.6,0],[x+s-t*1.6,-.34]].map(q=>new T.Vector2(...q))));}}
  add(new T.ShapeGeometry(bandShape),hot?.62:.20,.040);
  for(const s of [-1,1]){const edge=new T.PlaneGeometry(LANES*CELL,.045);edge.translate(0,s*CELL,0);add(edge,hot?.75:.28,.041);}
  if(label){label.hidden=false;label.classList.toggle('hot',hot);label.textContent=held?'TRAM · WAITING':now?'TRAM · END OF ROUND':b.place.leaves===b.round+1?'TRAM · NEXT ROUND':`TRAM · ROUND ${b.place.leaves}`;tagsDirty=true;}
}
function intentLine(from,to,color=0xc87563){
  const a=position(from).setY(.10),b=position(to).setY(.10);if(a.distanceTo(b)<.1)return;
  const direction=b.clone().sub(a).normalize(),end=b.clone().addScaledVector(direction,-.23),start=a.clone().addScaledVector(direction,.3);
  const line=new T.Line(new T.BufferGeometry().setFromPoints([start,end]),new T.LineDashedMaterial({color,dashSize:.16,gapSize:.12,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));line.computeLineDistances();highlight.add(line);
  const side=new T.Vector3(-direction.z,0,direction.x),tip=end.clone().addScaledVector(direction,.14),back=end.clone().addScaledVector(direction,-.12),v=[tip,back.clone().addScaledVector(side,.09),back.clone().addScaledVector(side,-.09)];
  const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v.flatMap(p=>p.toArray()),3));highlight.add(new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false,toneMapped:false})));
}
function refresh(){showLoose();
  tagsDirty=true;sceneDirty=true;document.body.classList.toggle('resolving',busy);
  if(!session||!ready)return;if(isCrew)$('crew-picker').disabled=busy||graphicsLost||layoutPaused;if(graphicsLost||graphicsPreparing||layoutPaused){lockInput();return;}for(const el of document.querySelectorAll('#camera-tools button,#again'))el.disabled=false;if(isBear)$('art-toggle').disabled=busy;if(story){story.render();if(!story.isBattle())return;}const b=session.battle,u=selected(),ended=b.status!=='active',canAct=!busy&&!ended&&u?.alive&&!b.acted.includes(u.id);
  if(!(night&&busy&&seen))$('round').textContent='ROUND '+String(b.round).padStart(2,'0');$('phase').textContent=busy?'RESOLVING':ended?'COMPLETE':'JADE · YOUR TURN';
  const focused=document.activeElement?.dataset.unitid;$('roster').replaceChildren();
  for(const p of b.players){const el=button('',()=>select(p.id),{'data-unitid':p.id,'aria-pressed':String(p.id===u?.id)});el.innerHTML=`<span class="identity">${unitTag(p)} · ${p.name}<small>${WEAPONS[p.equipment]?.name||''} · ${b.acted.includes(p.id)?'ACTION USED':p.alive?'READY':'DOWN'}</small>${skillNames(p).length?`<small class="knows">Knows: ${skillNames(p).join(', ')}</small>`:''}</span><span class="stats">HP ${p.hp}/${p.maxHp}<br>Guard ${p.guard}</span>`;el.disabled=busy||ended||!p.alive||b.acted.includes(p.id);$('roster').append(el);}
  if(focused)$('roster').querySelector(`[data-unitid="${focused}"]`)?.focus({preventScroll:true});
  for(const el of document.querySelectorAll('[data-action]')){el.disabled=!canAct||(el.dataset.action==='item'&&!u.itemIds.includes('training-bandage'));el.setAttribute('aria-pressed',String(action===el.dataset.action));}
  for(const id of ['end','talk','withdraw','auto','showcase','restart','loadout'])$(id).disabled=busy||(ended&&!['restart','loadout','showcase'].includes(id));
  $('talk').disabled=busy||ended||b.round<2; $('auto').textContent='Auto: '+(auto?'on':'off');$('auto').setAttribute('aria-pressed',String(auto));
  $('choices').replaceChildren();$('choices').hidden=!canAct||!['move','attack'].includes(action);clearHighlights();
  if(!isLab&&canAct&&action==='move')for(const cell of validMoveCells(b,u)){tile(cell,0x8ecbaf);const p=parseSlotKey(cell);$('choices').append(button(`${String.fromCharCode(65+p.lane)}${p.depth+1}`,()=>run('move',cell),{'data-cell':cell,'aria-label':`Move to ${String.fromCharCode(65+p.lane)}${p.depth+1}`}));}
  if(!isLab&&canAct&&action==='attack'){const targets=attackTargets(b,u);for(const target of b.enemies.filter(v=>v.alive)){const valid=targets.some(v=>v.id===target.id),el=button(`${unitTag(target)} · ${target.name} · HP ${target.hp}/${target.maxHp} · G ${target.guard} · ${valid?(target.guard?'break guard':'hit condition'):'out of reach / blocked'}`,()=>run('attack',target.id),{'data-target':target.id});el.disabled=!valid;$('choices').append(el);if(valid)tile(target.cell,0xe9a38b,.30);}}
  if(isLab)labUI.render(action,busy);railsMark(b);
  sayComing(b,u);
  const threatViews=isOuting&&b.plans?threats(b).views.filter(v=>v.valid&&v.type==='attack'):[];
  for(const p of all()){
    const el=labels.get(p.id),a=actors.get(p.id),view=fighterLabel(b,p,{targetId:labUI?.targetId(),full:!isLab||fullLabels});
    el.classList.toggle('active',view.selected);el.classList.toggle('targeted',view.targeted);el.classList.toggle('objective',isCrew&&view.objective);el.classList.toggle('down',!(busy&&seen?.get(p.id)||p).alive);el.dataset.detail=view.detail;
    {const says=calledIn(view.description,b.enemies);el.setAttribute('aria-label',says);el.title=says;}el.hidden=away(p);leaders.get(p.id).style.display=el.hidden?'none':'';a.group.visible=!(night&&busy&&seen?.has(p.id)?seen.get(p.id).out:away(p));
    el.replaceChildren();const identity=document.createElement('b');identity.textContent=night&&p.side==='player'?p.name.split(' ')[0]:unitTag(p);if(!(view.badge==='HELP'&&p.label==='SOS'))el.append(identity);
    if(isCrew&&view.badge){const badge=document.createElement('em');badge.className='objective-badge';badge.textContent=view.badge;el.append(badge);}
    // v4.96: in an outing the rivals' plans are not written out with names;
    // what is coming at a fighter is on their own tag: the odds and the damage
    // of one swing, or how many and how much, and whether it can put them down.
    if(isOuting&&b.players.includes(p)&&p.alive&&!p.evacuated){const at=b.mission?.police?.arrived?[]:threatViews.filter(v=>v.target===p.id),hp=at.reduce((n,v)=>n+v.hpDamage,0);if(at.length){const badge=document.createElement('em');badge.className='threat-badge';badge.textContent=`${at.length===1?`${at[0].chance}%`:`${at.length}×`} −${hp}${hp>=p.hp?night?' · could fall':' · MAY FALL':''}`;el.append(badge);el.dataset.threat=badge.textContent;}else delete el.dataset.threat;}
    const stats=document.createElement('small');if(p.alive){for(const value of [`${p.hp}/${p.maxHp}`,`G${p.guard}`]){const span=document.createElement('span');span.textContent=value;stats.append(span);}}else stats.textContent='DOWN';el.append(stats);if(night)nightMarks(el,p,view);
    a.ring.material.opacity=p.alive?1:.25;a.ring.material.transparent=true;
    // Theirs let their hands down once they would take the way out.
    if(people&&!a.staged)a.calm=!crew.inBattle()||p.side==='enemy'&&crew.willing();
    a.inFront?.(!!(p.alive&&(view.selected||view.targeted)));
    a.group.userData.turn?.(!!(p.alive&&!p.evacuated&&p.side==='player'&&view.selected&&!ended));
    if(isLab){a.ring.scale.setScalar(view.selected||view.targeted?1.18:1);a.ring.material.color.setHex(view.targeted?0xffd28a:view.selected?0xe7f3d0:p.side==='enemy'?0xe3a18a:0x8fc5ae);}
  }
  $('log').replaceChildren(...b.log.slice(0,12).map(s=>{const li=document.createElement('li');li.textContent=calledIn(s,b.enemies);return li;}));
  refreshPolice();
  {const law=b.mission?.police;stage?.police?.(!law||law.resolved&&!night?0:law.arrived?1:law.afterRound!==null?.3:0,law?.y===0?1:-1);}
  if(crew){crew.render(busy,busy&&!!seen,acting);street?.render();if(!crew.inBattle())lockInput();}
  if(ended&&!busy&&!story&&!crew){$('result').hidden=false;$('result-title').textContent=({win:'JADE HOLDS THE YARD',loss:'RUST HOLDS THE YARD',withdraw:'CREW WITHDREW',partial:'TRUCE REACHED'})[b.result];$('result-text').textContent=`${b.round} rounds. ${all().filter(v=>!v.alive).length} downed. Training only: no campaign changes.`;}
}

// Over each head in a night fight: health and guard as marks to count, and
// while a target is being chosen, the odds against everybody who has any.
// While a turn plays, a head shows what has been SEEN to happen to it, not what
// the rules already know: the bar drops when the bat lands.
let seen=null,acting=null;
function nightMarks(el,p,view){
  if(busy&&seen?.has(p.id))p={...p,...seen.get(p.id)};
  if(p.alive){const marks=document.createElement('span');marks.className='marks';marks.setAttribute('aria-hidden','true');for(const [name,value,most]of [['hp',p.hp,p.maxHp],['guard',p.guard,p.guard]]){if(!most)continue;const bar=document.createElement('i');bar.className=name;bar.style.setProperty('--n',most);bar.style.setProperty('--v',value);marks.append(bar);}el.append(marks);}
  const b=session.battle,u=selected();if(busy||action!=='attack'||p.side!=='enemy'||!p.alive||!u?.alive)return;
  const f=forecast(b,u,p),odds=document.createElement('em');odds.className='odds'+(f.valid?'':' no');const step=f.valid?null:labUI.stepUp(u,p);const flies=!f.valid&&!step&&labUI.throws(u,p);if(step||flies)odds.className='odds step';odds.textContent=f.valid?`${f.chance}% · −${f.hpDamage||f.guardDamage}${f.hpDamage?'':' guard'}`:step?`${step.f.chance}% · step up`:flies?'−1 · throw':'too far';el.append(odds);
  // What the place would do to him, if he were shoved.
  const lands=labUI.lands(u,p);if(lands){const into=document.createElement('em');into.className='odds step';into.textContent=lands;odds.after(into);if(!f.valid&&!step&&!flies)odds.remove();}
  // Hurt, and none of his near: he would go if he was told to.
  else if(labUI.goes(u,p)){const go=document.createElement('em');go.className='odds step go';go.textContent='would go';odds.after(go);if(!f.valid&&!step&&!flies)odds.remove();}
}
function refreshPolice(){
  const panel=$('police-panel');if(!panel)return;const b=session.battle,pending=policeAwaitingPosture(b);panel.hidden=!pending;if(!pending)return;
  panel.replaceChildren();const title=document.createElement('h3');title.textContent='POLICE AT THE '+(b.policeEntryDepth===0?'CREW’S':'OPPOSITION’S')+' END';
  const text=document.createElement('p'),fallen=b.players.filter(u=>!u.alive);text.textContent='The fight stops for your answer. '+(fallen.length?`${fallen.length} crew down. Backing off leaves them behind. Helping may cost the rescuer too.`:'Your crew is still standing. Clear the park before anyone is taken.');
  panel.append(title,text,button('Back off',()=>run('police','BACK_OFF'),{'data-police':'BACK_OFF'}),button('Help your friends',()=>run('police','HELP_FRIENDS'),{'data-police':'HELP_FRIENDS'}));
  for(const el of document.querySelectorAll('[data-action],#end,#talk,#withdraw,#auto'))el.disabled=true;
  for(const el of panel.querySelectorAll('button'))el.disabled=busy||graphicsLost||layoutPaused;
  $('choices').hidden=true;clearHighlights();
}

// What somebody has learned, by name (v4.152). The words are content's.
const skillName=id=>content.skills?.find(k=>k.id===id)?.label??'',skillNames=u=>session?.battle.know?(u.skills||[]).map(skillName).filter(Boolean):[];
// It did something just now: its name over the head of whoever knows it.
const saysKnown=e=>(e.knew||[]).map(({id,skill},row)=>{const a=actors.get(id),says=skillName(skill).toUpperCase();return a&&says?impactEffect(a.group.position.clone().setY((a.height||1.5)*.9),'shove',a,{...e,id,down:false,soft:true,quiet:true,known:true,row,says}).catch(()=>{}):null;});
function closeCrewPicker(){
  if(!isCrew)return;const roster=$('roster'),picker=$('crew-picker'),hadFocus=roster.contains(document.activeElement);
  roster.hidden=!street;picker.setAttribute('aria-expanded','false');if(hadFocus)picker.focus({preventScroll:true});
}
function select(id){if(crew&&!crew.inBattle())return;if(story&&!story.isBattle())return;if(busy||graphicsLost||layoutPaused||!ready)return;session.command('select',id);crew?.persist();closeCrewPicker();action='';labUI?.cancel();hint(isCrew?'':isLab?'Move + Act in either order. Rust plans are shown below.':'Choose Attack, Move, Brace or Bandage.');refresh();}
function choose(name){if(crew&&!crew.inBattle())return;if(story&&!story.isBattle())return;if(busy||graphicsLost||layoutPaused||!ready||session.battle.status!=='active')return;closeCrewPicker();labUI?.cancel();if(['brace','item','reload'].includes(name)){run(name);return;}if(street&&name==='attack'){const best=labUI.bestHit(selected());if(best?.only){strikeTap(session.battle.enemies.find(v=>v.id===best.id));return;}}action=action===name?'':name;hint(night?name==='move'?'Choose a square. Red is where they can hit you.':'Choose a rival.':isLab?'Choose a destination or target to inspect, then confirm.':name==='move'?'Tap a green cell, or choose its coordinate below. Reposition spends this action.':'Choose a highlighted opponent. Cover and weapon lanes determine reach.');refresh();}
// How fast a turn is acted out. A tap while it plays hurries the rest of it.
let speed=1,hurry=false;const SPEEDS=[1,1.5,2],pace=()=>people?hurry?6:orders?Math.max(1.5,speed):speed:1;
try{const kept=Number(localStorage.getItem('piritori-fight-speed'));if(SPEEDS.includes(kept))speed=kept;}catch{}
function tween(seconds,fn){const ticket=sequence,clock=createPresentationClock(performance.now());clock.pause(hidden||layoutPaused,performance.now());presentationClocks.add(clock);let taken=0,elapsed=0;return new Promise((resolve,reject)=>{function tick(now){if(ticket!==sequence||graphicsLost){presentationClocks.delete(clock);reject(new Interrupted());return;}const total=clock.take(now);elapsed+=(total-taken)*pace();taken=total;fn(Math.min(1,elapsed/seconds));if(elapsed<seconds)requestAnimationFrame(tick);else{presentationClocks.delete(clock);resolve();}}requestAnimationFrame(tick);});}
async function moveVisual(id,to){const a=actors.get(id),from=a.group.position.clone(),dest=typeof to==='string'?position(to):to;const d=dest.clone().sub(from);if(d.length()<.01)return;a.group.rotation.y=Math.atan2(d.x,d.z);a.play('walk');const duration=(a.bakedMotion||a.placeholder)?Math.max(.5,d.length()/1.45):Math.min(1.3,Math.max(.5,d.length()*.2));a.bakedMotion?.setWalkSpeed(d.length()/duration);a.setWalkSpeed?.(d.length()/duration);const foot=footfalls(a);await tween(duration,t=>{a.group.position.lerpVectors(from,dest,t);foot(t*d.length());});a.play('idle');}
async function gesture(id,mode,duration=.75){const a=actors.get(id);a.play(mode,duration);hear(GESTURE_SOUND[mode],a.group.position);if(mode==='down')later(duration*.8,()=>hear('fall',a.group.position));await tween(duration,()=>{});if(mode!=='down')a.play('idle');}
// What a fight sounds like (fight-sounds.js). Every sound hangs on the moment it
// is seen, in both kinds of body, and `hear` places it where it is on screen.
// A hurried turn keeps its blows and its shots and lets the footwork go by.
const voice=isCrew?createFightSound():null,IN_A_HURRY=/^(hit-|guard|wall|shot|fall|sirens)/;
// Where across the picture a sound is, -1 to 1. A real lens throws whatever is
// level with it or behind it to a nonsense place, so those only have a side.
function sideOf(at){const e=eye(),p=at.clone().applyMatrix4(e.matrixWorldInverse),x=e.isPerspectiveCamera&&p.z>-1?p.x:p.applyMatrix4(e.projectionMatrix).x;return T.MathUtils.clamp(x,-1,1)||0;}
function hear(name,at,level=1){if(isCrew&&!hidden&&name&&pace()<=2.5)feel(name);if(!voice||!name||hidden||pace()>2.5&&!IN_A_HURRY.test(name))return;const across=at&&camera?sideOf(at):0;voice.play(name,{across,level});}
const armOf=a=>heldKind(a?.unit.equipment);
/** The air a swing moves: called with how far through `seconds` of wind-up it
 *  is, and heard just early enough to be loudest as the swing arrives. */
function airOf(a,seconds){const name=wayOf(a).air,lead=SOUNDS[name]?.lead||0;let gone=false;return t=>{if(!gone&&seconds*(1-t)/pace()<=lead){gone=true;hear(name,a.group.position);}};}
/** A foot down every stride of a walk; called with the metres covered. */
function footfalls(a){const stride=a.real?.775:.68;let last=-1;return metres=>{const n=Math.floor(metres/stride+.01);if(n>last){last=n;hear('step',a.group.position,a.unit.side==='player'?1:.8);}};}
function later(seconds,fn){tween(seconds,()=>{}).then(fn,()=>{});}
const GESTURE_SOUND={brace:'cloth',item:'bandage',reload:'reload',rise:'cloth'};
function spark(at){const g=new T.Group();world.add(g);for(let i=0;i<8;i++){const o=new T.Mesh(new T.BoxGeometry(.027,.027,.027),new T.MeshBasicMaterial({color:i%2?0xd8c090:0xb7c6ae}));g.add(o);}tween(.3,t=>g.children.forEach((o,i)=>{o.position.copy(at).add(new T.Vector3(Math.sin(i*4)*t*.45,Math.sin(t*Math.PI)*.4,Math.cos(i*4)*t*.45));})).catch(e=>{if(!(e instanceof Interrupted))console.error(e);}).finally(()=>{g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});g.removeFromParent();});}
async function attackVisual(id,targetId){const a=actors.get(id),target=actors.get(targetId);if(!a||!target)return;const home=a.group.position.clone(),goal=target.group.position.clone(),d=goal.clone().sub(home).normalize(),ranged=a.unit.equipment.includes('handgun');a.group.rotation.y=Math.atan2(d.x,d.z);
  if(!ranged&&home.distanceTo(goal)>1.2)await moveVisual(id,goal.clone().addScaledVector(d,-.92));
  a.play(ranged?'shoot':'strike',.85);await tween(.4,()=>{});spark(goal.clone().setY(1.15));target.play('hit',.45);await tween(.45,()=>{});target.play('idle');a.play('idle');
  if(!ranged&&a.group.position.distanceTo(home)>.01)await moveVisual(id,home);
}
let actionFocus=null,focusEnabled=false,focusSerial=0,aimPose=null;
// With real people the close views are the fight, so they start on.
const focusKey=wantsPeople?'piritori-people-focus':'piritori-c10-focus';
try{focusEnabled=wantsPeople?localStorage.getItem(focusKey)!=='off':localStorage.getItem(focusKey)==='on';}catch{focusEnabled=wantsPeople;}
function cancelFocus(){if(aimPose){const a=actors.get(aimPose.id);if(a){a.group.rotation.y=aimPose.rotation;a.peek=0;a.play('idle');}aimPose=null;}focusSerial++;actionFocus=null;tagsDirty=true;/* At once, not with the next picture: on a slow phone that is half a second later. */for(const el of [...labels.values(),...leaders.values()])el.style.visibility='';updateFocusButton();}
function updateFocusButton(){if($('aim-preview')){$('aim-preview').textContent=actionFocus?.kind==='gun'?'Overview':'Aim view';$('aim-preview').setAttribute('aria-pressed',String(actionFocus?.kind==='gun'));}area.dataset.camera=actionFocus?.kind==='gun'?'aim':'overview';if($('actioncam')){$('actioncam').textContent='FOCUS '+(focusEnabled?'ON':'OFF');$('actioncam').setAttribute('aria-pressed',String(focusEnabled));}}
// Both looks are one button apart, in VIEW, which every fight shows.
const lookButton=(name,want,id)=>button(name,()=>{newPeople('?people='+want);const url=new URL(location.href);url.searchParams.delete('people');location.replace(url);},{id});
if(isCrew&&!safeGraphics&&!wantsPeople)$('camera-panel').append(lookButton('New look','new','people-new'));
if(wantsPeople){
  $('camera-menu').textContent=isCrew?'VIEW':'VIEW · TRIAL';for(const n of document.querySelectorAll('#loading *'))if(!n.children.length)n.textContent=n.textContent.replace('procedural stand-ins','Kallio at night');
  const paint=()=>{pick.textContent=`Pace: ${speed}×`;},pick=button('',()=>{speed=SPEEDS[(SPEEDS.indexOf(speed)+1)%SPEEDS.length];try{localStorage.setItem('piritori-fight-speed',String(speed));}catch{}paint();},{id:'fight-pace','aria-label':'How fast turns are played'});paint();
  $('camera-panel').append(pick,lookButton('Old look','old','people-old'));
}
// The same switch as the city's (Act I · pause), so off is off in both.
if(voice){
  const control=button('',()=>{voice.toggle();paintSound();},{id:'fight-sound'}),paintSound=()=>{control.textContent='Sound: '+(voice.on?'on':'off');control.setAttribute('aria-pressed',String(voice.on));};paintSound();$('camera-panel').append(control);
  for(const type of ['pointerup','touchend','keydown'])window.addEventListener(type,()=>voice.wake(),{capture:true,passive:true});
}
if(isLab){const control=button('',()=>{fullLabels=!fullLabels;try{localStorage.setItem('piritori-c19-labels',fullLabels?'full':'focused');}catch{}paintLabelControl();refresh();},{id:'label-mode','aria-label':'Show all fighter statistics','aria-pressed':String(fullLabels)});function paintLabelControl(){control.textContent='Labels: '+(fullLabels?'all stats':'focused');control.setAttribute('aria-pressed',String(fullLabels));}paintLabelControl();($('camera-panel')||$('camera-tools')).append(control);updateFocusButton();activate($('actioncam'),()=>{cancelFocus();focusEnabled=!focusEnabled;try{localStorage.setItem(focusKey,focusEnabled?'on':'off');}catch{}updateFocusButton();fit();});}
function aimState(id,target){
  const a=actors.get(id),b=actors.get(target);if(!a||!b||!a.unit.equipment.includes('handgun'))return null;
  return {kind:'gun',id,target,from:a.group.position.clone(),to:b.group.position.clone(),strength:0};
}
async function animateFocus(to,token,duration=.30){
  if(!actionFocus)return;const from=actionFocus.strength;
  const step=t=>{if(token===focusSerial&&actionFocus){actionFocus.strength=T.MathUtils.lerp(from,to,t);fit();}};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)step(1);else await tween(duration,step);
}
function toggleAim(target){
  if(busy||graphicsLost||layoutPaused)return;
  const token=++focusSerial;
  if(actionFocus?.kind==='gun'){cancelFocus();fit();return;}
  actionFocus=aimState(selected()?.id,target);if(!actionFocus)return;
  const a=actors.get(actionFocus.id),direction=actionFocus.to.clone().sub(actionFocus.from);aimPose={id:a.id,rotation:a.group.rotation.y};a.group.rotation.y=Math.atan2(direction.x,direction.z);a.peek=1;a.play('grip');
  animateFocus(1,token).catch(e=>{if(!(e instanceof Interrupted))console.error(e);});updateFocusButton();
}
async function focusAction(id,target){
  const held=actionFocus?.kind==='gun'&&actionFocus.id===id&&actionFocus.target===target;
  const token=++focusSerial;
  if(!held&&(!focusEnabled||matchMedia('(prefers-reduced-motion: reduce)').matches||area.clientWidth<600||area.clientHeight<280))return ()=>{};
  const a=actors.get(id),b=actors.get(target);if(!a||!b)return ()=>{};
  if(!held)actionFocus=isCrew?aimState(id,target):null;
  if(!actionFocus){const center=a.group.position.clone().add(b.group.position).multiplyScalar(.5);center.y=0;actionFocus={center,strength:0};}
  await animateFocus(1,token);
  return async()=>{if(token!==focusSerial||!actionFocus)return;await animateFocus(0,token,.28);if(token===focusSerial){cancelFocus();fit();}};
}
async function routeVisual(id,path){
  if(!path?.length)return;const a=actors.get(id),points=[a.group.position.clone(),...path.map(position)],lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i])),length=lengths.reduce((a,b)=>a+b,0);
  a.covered=false;a.peek=0;a.play('walk');a.setWalkSpeed?.(2.1);const foot=footfalls(a);
  await tween(length/2.1,t=>{let distance=t*length,index=0;foot(distance);while(index<lengths.length-1&&distance>lengths[index])distance-=lengths[index++];const direction=points[index+1].clone().sub(points[index]);a.group.rotation.y=Math.atan2(direction.x,direction.z);a.group.position.lerpVectors(points[index],points[index+1],Math.min(1,distance/lengths[index]));});a.play('idle');coverStance(a,path.at(-1));
}
function coverStance(a,cell){
  a.covered=coverEdges(session.battle,cell).length>0;a.peek=0;
  if(a.covered&&!a.down){const [dx,dy]=EDGES[coverEdges(session.battle,cell)[0].edge];a.group.rotation.y=Math.atan2(dx,-dy);}
}
function edgeMark(cell,edge,color,opacity){
  const [dx,dy]=EDGES[edge],p=position(cell),m=new T.Mesh(new T.PlaneGeometry(dx?.09:CELL,dx?CELL:.09),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.copy(p).add(new T.Vector3(dx*CELL*.5,.04,-dy*CELL*.5));highlight.add(m);
}
// The lower edge of the goal's box, if this is beneath it: nothing is said behind it.
const under=x=>{const box=night&&$('mission-bar').getBoundingClientRect();return box&&box.height&&x>box.left-60&&x<box.right+60?box.bottom:-Infinity;};
async function impactEffect(at,kind,target,e){
  if(night&&seen?.has(target.id)){const was=seen.get(target.id);if(kind==='body'||kind==='guard'){was.hp=Math.max(0,was.hp-(kind==='body'?e.forecast.hpDamage:0));was.guard=Math.max(0,was.guard-e.forecast.guardDamage);was.alive=!e.down;}refresh();}
  const arm=armOf(actors.get(e.id));if(!e.quiet&&kind!=='shove')hear(kind==='body'?arm==='gun'?'hit-gun':takeOf(actors.get(e.id)).hit:kind==='guard'?'guard':kind==='cover'?'wall':arm==='gun'?'miss-gun':'miss',at,e.down&&kind==='body'?1.12:1);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,colors={body:0xe8b291,guard:0x99d9df,cover:0xc6b392,miss:0x8ea2ab,shove:0xd8c9a4},color=colors[kind];
  const geometry=new T.BoxGeometry(.045,.045,.045),material=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}),chips=new T.InstancedMesh(geometry,material,reduced||e.soft?0:10),dummy=new T.Object3D();chips.frustumCulled=false;world.add(chips);
  const ring=target.real?null:new T.Mesh(new T.RingGeometry(.09,.12,24),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}));if(ring){ring.position.copy(at);ring.quaternion.copy(camera.quaternion);world.add(ring);}
  const label=document.createElement('div');label.className='combat-callout '+(e.known?'known':kind);label.textContent=kind==='body'?`−${e.forecast.hpDamage} HP${e.forecast.guardDamage?` / −${e.forecast.guardDamage} G`:''}`:kind==='guard'?`GUARD −${e.forecast.guardDamage}`:kind==='cover'?'COVER':kind==='shove'?e.says??'BACK':'MISS';label.style.opacity='0';area.append(label);
  try{await tween(e.known?1.3:reduced?.45:.6,t=>{
    const opacity=1-t*t;material.opacity=opacity;if(ring){ring.material.opacity=opacity;ring.scale.setScalar(reduced?1:1+t*(kind==='body'?3:2));}
    for(let i=0;i<chips.count;i++){const angle=i*2.399;dummy.position.copy(at).add(new T.Vector3(Math.cos(angle)*t*.48,Math.sin(angle)*t*.32+t*.22-t*t*.3,Math.sin(angle*1.7)*t*.32));dummy.rotation.set(t*i,t*3,0);dummy.scale.setScalar(1-t*.7);dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);}chips.instanceMatrix.needsUpdate=true;
    const tag=labels.get(target.id).getBoundingClientRect(),rect=area.getBoundingClientRect();label.style.left=Math.max(65,Math.min(rect.width-65,tag.x-rect.x+tag.width/2))+'px';label.style.top=Math.max(38,under(tag.x+tag.width/2)+30-rect.y,tag.y-rect.y-5-(e.row||0)*30)+'px';label.style.opacity=String(t<.6?1:(1-t)/.4);
  });}finally{geometry.dispose();material.dispose();chips.removeFromParent();if(ring){ring.geometry.dispose();ring.material.dispose();ring.removeFromParent();}label.remove();}
}
async function shotEffect(a,to){
  const from=new T.Vector3();a.muzzle.getWorldPosition(from);hear('shot',from);
  const geometry=new T.BufferGeometry().setFromPoints([from,to]),material=new T.LineBasicMaterial({color:0xffdf99,transparent:true,opacity:.95,depthWrite:false}),line=new T.Line(geometry,material);world.add(line);
  const flash=new T.Mesh(new T.OctahedronGeometry(.095),new T.MeshBasicMaterial({color:0xffedb5,transparent:true,depthWrite:false}));flash.position.copy(from);world.add(flash);
  try{await tween(.12,t=>{material.opacity=1-t;flash.scale.setScalar(1-t);});}finally{geometry.dispose();material.dispose();line.removeFromParent();flash.geometry.dispose();flash.material.dispose();flash.removeFromParent();}
}
async function tacticalAttack(e){
  if(people)return people.staging.attack(e);
  const a=actors.get(e.id),target=actors.get(e.target),d=target.group.position.clone().sub(a.group.position),home=a.group.position.clone();
  coverStance(a,e.forecast.from);coverStance(target,e.forecast.to);a.group.rotation.y=Math.atan2(d.x,d.z);
  const returnCamera=await focusAction(e.id,e.target),ranged=a.unit.equipment.includes('handgun'),kind=e.impact;
  try{
    // Rising over a low wall is presentation only; it cannot alter shot odds.
    if(a.covered&&ranged){a.play('grip');await tween(.18,t=>{a.peek=t;});}
    a.play(ranged?'shoot':'strike',.85);
    const air=ranged?null:airOf(a,.32);await tween(ranged?.30:.32,t=>{air?.(t);if(!ranged)a.group.position.copy(home).addScaledVector(d.clone().normalize(),Math.sin(t*Math.PI*.5)*.16);});
    let at=target.group.position.clone().setY(kind==='body'?1.15-(target.duck||0):kind==='guard'?1.35-(target.duck||0):1.0);
    if(kind==='cover'){const [x,y]=e.forecast.coverPoint;at.set((x-(LANES-1)/2)*CELL,.60,(3.5-y)*CELL);}
    else if(kind==='miss')at.add(new T.Vector3(.5,0,.24));
    if(e.hit){target.group.rotation.y=Math.atan2(-d.x,-d.z);target.play(kind==='guard'?'brace':'hit',.6);}
    hint(`${called(a.unit)} → ${called(target.unit)}: ${kind==='body'?`${e.forecast.hpDamage} HP / ${e.forecast.guardDamage} guard`:kind==='guard'?'GUARD':kind==='cover'?'WALL STOPPED SHOT':'MISS'}`);
    await Promise.all([ranged?shotEffect(a,at):Promise.resolve(),impactEffect(at,kind,target,e),tween(.30,t=>{if(!ranged)a.group.position.lerpVectors(home.clone().addScaledVector(d.clone().normalize(),.16),home,t);})]);
    a.group.position.copy(home);a.play('idle');if(a.peek)await tween(.18,t=>{a.peek=1-t;});coverStance(a,e.forecast.from);
    if(e.down)await gesture(e.target,'down',.7);else {target.play('idle');coverStance(target,e.forecast.to);}
  }finally{a.peek=0;await returnCamera();}
}

// The plain figures only gesture; the real ones take hold of him, or point him out.
const holdVisual=e=>people?people.staging.grab(e):gesture(e.id,'strike',.6);
const goVisual=e=>people?people.staging.tell(e):gesture(e.id,'talk',.9);
const heldNow=()=>new Map(all().filter(u=>u.held&&u.alive).map(u=>[u.id,u.held])),standHolds=()=>{if(people)people.staging.holds(heldNow());};
async function throwVisual(e){
  if(people)return people.staging.toss(e);
  const v=e.view,target=actors.get(e.target);await gesture(e.id,'strike',.5);showLoose();
  await Promise.all([gesture(e.target,e.down?'down':'hit',.6),impactEffect(target.group.position.clone().setY(1.1),v.hpDamage?'body':'guard',target,{...e,quiet:true,forecast:{hpDamage:v.hpDamage,guardDamage:v.guardDamage}})]);
}
async function shoveVisual(e){
  if(people)return people.staging.shove(e);
  const v=e.view,o=v.other,target=actors.get(e.target),took={...e,quiet:true,forecast:{hpDamage:v.hpDamage,guardDamage:0}};await gesture(e.id,'strike',.5);
  if(v.into){await moveVisual(e.target,position(v.into));if(v.hits==='water')target.group.visible=false;else if(!e.down)await moveVisual(e.target,position(v.to));}
  else if(!v.hits)await moveVisual(e.target,position(v.to));
  else await Promise.all([gesture(e.target,e.down?'down':'hit',.6),impactEffect(target.group.position.clone().setY(1.1),'body',target,took),...(o?[gesture(o,e.otherDown?'down':'hit',.6),impactEffect(actors.get(o).group.position.clone().setY(1.1),'body',actors.get(o),{...took,target:o,down:e.otherDown})]:[])]);
}
async function presentTactical(record){
  // The tram goes before anybody else does anything.
  for(const e of record.events)if(e.type==='tram'){if(people)await people.staging.tram(e);else for(const j of e.jumps)await moveVisual(j.id,position(j.to));}
  // At night a side that breaks runs for it together, once the blow is over.
  const said=[],gone=night?record.events.filter(e=>e.type==='extract').map(e=>e.id):[];
  for(const e of record.events){if(e.type==='tram'||e.type==='extract'&&gone.includes(e.id))continue;if(night&&e.target&&e.id&&e.id!==e.target){acting={by:e.id,at:e.target,chance:e.type==='attack'?e.forecast?.chance:null};refresh();}if(e.type==='help'){await gesture(e.id,'item',.5);await gesture(e.target,'rise',.7);}else if(e.type==='extract'){if(actors.get(e.id).down)await gesture(e.id,'rise',.7);await moveVisual(e.id,actors.get(e.id).group.position.clone().add(new T.Vector3(0,0,1.7)));actors.get(e.id).group.visible=false;}else if(e.type==='arrive'){const a=actors.get(e.id);a.group.visible=true;if(seen?.has(e.id))seen.get(e.id).out=false;a.group.position.copy(position(a.unit.cell)).add(new T.Vector3(0,0,-1.5));await moveVisual(e.id,position(a.unit.cell));}else if(e.type==='offer'){if(!night)await gesture(e.id,'talk',.9);}else if(e.type==='move')await routeVisual(e.id,e.path);else if(e.type==='attack'){await tacticalAttack(e);people?.staging.regrip();}else if(e.type==='shove')await shoveVisual(e);else if(e.type==='throw')await throwVisual(e);else if(e.type==='grab')await holdVisual(e);else if(e.type==='go'){await goVisual(e);if(people&&night){await people.scenes.leave([e.target],2.2);if(seen?.has(e.target))seen.get(e.target).out=true;}else await moveVisual(e.target,actors.get(e.target).group.position.clone().add(new T.Vector3(0,0,-1.7)));actors.get(e.target).group.visible=false;}else if(e.type==='hold'){hint(`${called(actors.get(e.id).unit)}: ${night?e.reason.replace(/^Route blocked; /,''):e.reason}.`);await tween(.25,()=>{});}else await gesture(e.id,e.type,.65);said.push(...saysKnown(e));}
  if(night&&record.type==='police')gone.push(...session.battle.enemies.filter(u=>u.alive&&!u.evacuated&&!u.waiting).map(u=>u.id));
  // Aatami is never left lying: whoever still stands takes him along.
  if(night&&gone.length&&record.type==='withdraw'){const lead=content.protagonist?.id;if(actors.get(lead)?.down&&!gone.includes(lead))gone.push(lead);}
  const spoke=record.events.find(e=>e.type==='offer');
  if(gone.length){if(spoke){/* Whoever's turn it was, Aatami says it if he can stand. */const lead=content.protagonist?.id,says=actors.get(lead)?.down===false?lead:spoke.id;await facesSay('yes');await people.scenes.offer(says,gone);}else await people.scenes.leave(gone);for(const id of gone)if(seen?.has(id))seen.get(id).out=true;}
  if(!isCrew&&record.type==='withdraw')await Promise.all(session.battle.players.filter(u=>u.alive).map(u=>moveVisual(u.id,actors.get(u.id).group.position.clone().add(new T.Vector3(0,0,2.2)))));
  acting=null;await Promise.all(said);if(people)await people.staging.release(heldNow());
  for(const u of all()){const a=actors.get(u.id);if(u.alive&&record.type!=='withdraw')a.group.position.copy(position(u.cell));coverStance(a,u.cell);}
  standHolds();
}

async function present(record){
  const {type,actor,value,before,after,events}=record;
  if(isLab){await presentTactical(record);return;}
  if(type==='move')await moveVisual(actor,value);
  else if(type==='attack')await attackVisual(actor,value);
  else if(['brace','item'].includes(type))await gesture(actor,type);
  else if(type==='talk')await Promise.all(session.battle.players.filter(u=>u.alive).map(u=>gesture(u.id,'talk')));
  else if(type==='withdraw')await Promise.all(session.battle.players.filter(u=>u.alive).map(u=>moveVisual(u.id,actors.get(u.id).group.position.clone().add(new T.Vector3(0,0,2.2)))));
  else if(['end','auto'].includes(type)&&events.length){for(const e of events){if(e.type==='move')await moveVisual(e.id,e.to);else if(e.type==='attack')await attackVisual(e.id,e.target);else await gesture(e.id,'brace');}}
  else if(type==='auto'){for(const next of after.units){const old=before.units.find(v=>v.id===next.id);if(old.cell!==next.cell)await moveVisual(next.id,next.cell);}for(const next of after.units){const old=before.units.find(v=>v.id===next.id);if(old.hp>next.hp||old.guard>next.guard)await gesture(next.id,'hit',.4);}}
  for(const next of after.units){const old=before.units.find(v=>v.id===next.id);if(old.alive&&!next.alive)await gesture(next.id,'down',.7);}
  for(const u of all()){if(!u.alive)continue;const a=actors.get(u.id);if(type!=='withdraw')a.group.position.copy(position(u.cell));a.group.visible=!away(u);a.group.rotation.y=u.side==='player'?Math.PI:0;if(isLab)coverStance(a,u.cell);}
}
async function run(type,value){if(crew&&!crew.inBattle())return;if(story&&!story.isBattle())return;if(busy||graphicsLost||layoutPaused||!ready)return;if(type==='police'){auto=false;onHold??=orders;orders=null;}const up=people&&all().filter(u=>u.alive).map(u=>u.id),law=session.battle.mission?.police,called=law?.afterRound??null,here=!!law?.arrived,was=night?new Map(all().map(u=>[u.id,{hp:u.hp,guard:u.guard,alive:u.alive,out:!!(u.waiting||u.evacuated)}])):null,result=session.command(type,value);if(!result.ok){hint(result.message||'That action is not available yet.');return;}const ticket=sequence;if(up)standing=new Set(up);seen=was;acting=null;hurry=false;crew?.commit(session);saveStory();busy=true;action='';if(night)hint('');labUI?.cancel(type==='attack');refresh();try{await present(result.record);}catch(e){if(!(e instanceof Interrupted))throw e;}if(ticket!==sequence||graphicsLost)return;busy=hurry=false;people?.dress();{const law=session.battle.mission?.police;if(law&&(law.arrived&&!here||(law.afterRound??null)!==null&&called===null))hear('sirens',null,law.arrived?1.7:1);}if(story&&session.battle.status!=='active')story.complete(session.result());saveStory();hint(session.battle.log[0],true);if(isOuting&&night&&people&&session.battle.status!=='active'){busy=true;/* until there is a result to look at */await dip(true);if(ticket!==sequence||graphicsLost)return;busy=false;refresh();setScene();dip(false);return;}refresh();await handOver();if(auto&&!orders&&session.battle.status==='active')autoTimer=setTimeout(()=>{if(auto&&!busy&&ticket===sequence)run('auto');},600);}
async function showcase(){if(busy||graphicsLost||layoutPaused||!ready)return;const ticket=sequence;auto=false;busy=true;action='';refresh();const starts=new Map([...actors].map(([id,a])=>[id,a.group.position.clone()])),baked=[...actors.values()].every(a=>a.bakedMotion);try{for(const mode of ['idle','walk','strike','shoot','brace','item','talk','hit','grip','down']){hint(`ACTION REHEARSAL · ${mode.toUpperCase()} · ${'stand-in motion'}`);if(mode==='walk'&&(baked||isLab)){const headings=new Map([...actors].map(([id,a])=>[id,a.group.rotation.y]));await Promise.all([...actors].map(([id,a])=>moveVisual(id,starts.get(id).clone().add(new T.Vector3(0,0,1).applyQuaternion(a.group.quaternion).multiplyScalar(.9)))));await Promise.all([...actors].map(([id])=>moveVisual(id,starts.get(id))));for(const [id,a] of actors)a.group.rotation.y=headings.get(id);continue;}for(const a of actors.values()){a.down=false;a.play(mode,1.15);}await tween(1.15,t=>{if(mode==='walk')for(const [id,a] of actors)a.group.position.copy(starts.get(id)).add(new T.Vector3(.45*Math.sin(t*Math.PI),0,0));});}}catch(e){if(!(e instanceof Interrupted))throw e;}if(ticket!==sequence||graphicsLost)return;reset();hint('Rehearsal complete. Fresh battle ready.');}

for(const el of document.querySelectorAll('[data-action]'))activate(el,()=>choose(el.dataset.action));
activate($('end'),()=>run('end'));activate($('talk'),()=>run('talk'));activate($('withdraw'),()=>run('withdraw'));activate($('auto'),()=>{if(graphicsLost||graphicsPreparing||!ready)return;auto=!auto;refresh();if(auto&&!busy)run('auto');});activate($('restart'),()=>reset());activate($('again'),()=>reset());activate($('showcase'),showcase);$('loadout').addEventListener('change',()=>reset());activate($('help'),()=>$('help-dialog').showModal());
activate($('download'),()=>{const blob=new Blob([JSON.stringify(story?{...story.result(),battle:session.result()}:session.result(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='piritori-fight-module-result.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
function showArtStyle(){const label=artStyle==='ink'?'Ink & Stone':'Cold Street';$('art-toggle').textContent=label+' ↔';$('art-toggle').setAttribute('aria-label',label+': switch art direction');document.body.dataset.look=artStyle;}
if(isBear)activate($('art-toggle'),()=>{if(busy||graphicsLost||layoutPaused||!ready)return;artStyle=artStyle==='ink'?'cold':'ink';stage.setStyle(artStyle);showArtStyle();try{localStorage.setItem(ART_SAVE,artStyle);const url=new URL(location.href);url.searchParams.set('look',artStyle);history.replaceState(null,'',url);}catch{}});
activate($('rotate'),()=>{cancelFocus();angle+=Math.PI/4;fit();});activate($('zoomout'),()=>{cancelFocus();zoom=Math.max(.7,zoom-.15);fit();});activate($('zoomin'),()=>{cancelFocus();zoom=Math.min(1.7,zoom+.15);fit();});activate($('resetcam'),()=>{cancelFocus();angle=homeAngle();zoom=1;cameraPreset='tactical';for(const b of document.querySelectorAll('[data-camera-preset]'))b.setAttribute('aria-pressed',String(b.dataset.cameraPreset===cameraPreset));fit();});
if(isCrew){
 activate($('camera-menu'),()=>{const panel=$('camera-panel');panel.hidden=!panel.hidden;$('camera-menu').setAttribute('aria-expanded',String(!panel.hidden));tagsDirty=true;});
 activate($('crew-picker'),()=>{const roster=$('roster');roster.hidden=!roster.hidden;$('crew-picker').setAttribute('aria-expanded',String(!roster.hidden));});
 for(const button of document.querySelectorAll('[data-camera-preset]'))activate(button,()=>{cancelFocus();cameraPreset=button.dataset.cameraPreset;angle=cameraPreset==='oblique'?-.62:cameraPreset==='overhead'?.05:homeAngle();zoom=1;for(const b of document.querySelectorAll('[data-camera-preset]'))b.setAttribute('aria-pressed',String(b===button));fit();});
}
// Who a tap on the picture is for, at night. People stand behind one another, so
// it goes to whoever's middle line, or whose marks, it lands nearest: a tap on
// the head behind your own shoulder is that head. Never further than a thumb.
// Over a square you can walk to, only the body itself counts, or a rival you
// can hit: a tag that hangs over the square does not take the tap.
function walkable(){const u=selected(),at=new T.Vector3();return !!u?.alive&&!session.battle.moved.includes(u.id)&&!!ray.ray.intersectPlane(ground,at)&&!!routes(session.battle,u).get(`${Math.round(at.x/CELL+(LANES-1)/2)},${Math.round(3.5-at.z/CELL)}`)?.length;}
function tapped(x,y,square){
  const r=area.getBoundingClientRect(),px=x-r.left,py=y-r.top;let best=null,least=30;const who=selected(),canHit=who?.alive&&!session.battle.acted.includes(who.id),wide=Math.max(10,r.height/frameInfo.span*.32);
  for(const u of all()){if(u.waiting||u.evacuated||!u.alive)continue;const a=actors.get(u.id),head=project(a.crown?a.crown():a.group.position.clone().setY(1.8)),feet=project(a.group.position),tag=labels.get(u.id).getBoundingClientRect();
    const dx=feet.x-head.x,dy=feet.y-head.y,t=T.MathUtils.clamp(((px-head.x)*dx+(py-head.y)*dy)/(dx*dx+dy*dy||1),0,1),line=Math.hypot(px-head.x-dx*t,py-head.y-dy*t);if(square&&line>wide&&!(canHit&&u.side==='enemy'&&labUI.reaches(who,u)))continue;
    const on=!square&&tag.width&&x>=tag.left-6&&x<=tag.right+6&&y>=tag.top-8&&y<=tag.bottom+6,d=(on?Math.min(14,line):line)-(u.side==='enemy'&&canHit?5:0);if(d<least){best=u;least=d;}}
  return best;
}
function boardTap(x,y){if(crew&&!crew.inBattle())return;if(people&&busy){hurry=true;return;}if(busy||graphicsLost||layoutPaused||!ready)return;const rect=canvas.getBoundingClientRect(),p=new T.Vector2((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);if(night)night.lens.from(camera,closeness());ray.setFromCamera(p,eye());if(night&&action!=='move'){const u=tapped(x,y,!action&&walkable());if(u){if(u.side==='player')select(u.id);else if(action==='attack'&&labUI.targetId()===u.id)labUI.confirm();else strikeTap(u);return;}const thing=!(!action&&walkable())&&looseTap(x,y);if(thing){aboutLoose(thing);return;}}if(action==='move'){const at=new T.Vector3();if(ray.ray.intersectPlane(ground,at)){const cell=`${Math.round(at.x/CELL+(LANES-1)/2)},${Math.round(3.5-at.z/CELL)}`;if(isCrew)stepTap(cell);else if(isLab){if(routes(session.battle,selected()).has(cell))labUI.pick('move',cell);}else run('move',cell);}return;}const hit=night?null:ray.intersectObjects([...actors.values()].map(a=>a.body),true)[0];if(!hit){const at=new T.Vector3();if(isCrew&&!action&&ray.ray.intersectPlane(ground,at))stepTap(`${Math.round(at.x/CELL+(LANES-1)/2)},${Math.round(3.5-at.z/CELL)}`);return;}let node=hit.object;while(node&&!node.userData.unitId)node=node.parent;if(!node)return;const u=all().find(v=>v.id===node.userData.unitId);if(story&&!story.isBattle()){story.tapActor(u.id);return;}if(u.side==='player')select(u.id);else if(action==='attack'){if(isLab&&isCrew&&labUI.targetId()===u.id)labUI.confirm();else if(isLab)labUI.pick('attack',u.id);else run('attack',u.id);}else if(isCrew)strikeTap(u);else hint('Choose Attack first, then a highlighted opponent.');}
// Night Shift: tap a rival to see the odds, or a square to see the way there;
// tap it again to do it.
function aboutLoose(cell){const name=looseName(cell);hint(`${name[0].toUpperCase()+name.slice(1)}. Throw it from beside it, up to three squares.`);}
function looseTap(x,y){const r=area.getBoundingClientRect(),near=(session.battle.loose??[]).map(cell=>{const o=loose?.at(cell),p=o&&project(o.position.clone().setY(o.position.y+.18));return {cell,d:p?Math.hypot(x-r.left-p.x,y-r.top-p.y):Infinity};}).sort((a,b)=>a.d-b.d)[0];return near?.d<24?near.cell:null;}
function stepTap(cell){const b=session.battle,u=selected();if(b.loose?.includes(cell)){aboutLoose(cell);return;}if(!u?.alive||b.status!=='active'||b.moved.includes(u.id)||!routes(b,u).get(cell)?.length)return;const kept=labUI.previewed();if(kept?.type==='move'&&kept.value===cell){labUI.confirm();return;}action='move';hint('');labUI.pick('move',cell);}
// ── Auto (v4.132) ──
// They fight by themselves, by the same head the hints use (brain.js), one command at a time through `run`, so it is the
// same fight, saved the same way, and it can be taken over between any two blows. It gives the fight back whenever
// there is a decision in it that is the player's: the police, a way out they would take, somebody about to go down.
// `onHold` is how they were fighting when it was given back: one press and they carry on the same way. Told to stop, they forget it.
let orders=null,onHold=null;const told=new Set();
function endAuto(why='',who=''){if(!orders)return;const said=why&&why!==coming(session.battle).text;onHold=why?orders:null;orders=null;auto=false;if(who&&!session.battle.moved.includes(who)&&!session.battle.acted.includes(who))session.command('select',who);hint(said?why:'');refresh();}
function needsYou(b){
  const law=b.mission?.police;if(law?.arrived&&!law.resolved)return 'This one is yours.';
  if(b.acted.length||b.moved.length)return null;
  if(crew.willing()&&!told.has('willing')){told.add('willing');return 'They have had enough. You can offer them the way out, or finish it.';}
  const c=coming(b);if(c.fatal&&!told.has(c.id)){told.add(c.id);return {text:c.text,who:c.id};}
  return null;
}
async function playOut(order){
  if(busy||!inFight()||graphicsLost)return;const ticket=sequence;orders=order;onHold=null;auto=true;action='';labUI.cancel();hint('');refresh();
  while(orders&&ticket===sequence&&inFight()&&!graphicsLost){
    if(layoutPaused||busy||hidden||document.querySelector('dialog[open]')){await new Promise(r=>setTimeout(r,120));continue;}
    const b=session.battle,why=needsYou(b);if(why){endAuto(why.text??why,why.who);return;}
    const n=nextTurn(b,{order,canShove:session.shove,canHold:session.hold}),was=session.history.length;
    if(n){if(b.selectedId!==n.id){session.command('select',n.id);refresh();}await run(n.type,n.value);}else await run('end');
    if(session.history.length===was&&!busy){endAuto();return;}   // nothing happened: never go round for ever
  }
  if(ticket===sequence)endAuto();
}
/** When somebody has done all they can, the next one who has not is up. */
async function handOver(){
  const b=session.battle,u=selected();if(!isOuting||orders||b.status!=='active'||!u||here(u)&&!(b.moved.includes(u.id)&&b.acted.includes(u.id)))return;
  const n=b.players.find(p=>here(p)&&!(b.moved.includes(p.id)&&b.acted.includes(p.id)));if(n){session.command('select',n.id);crew?.persist();refresh();}
}
function strikeTap(target){const b=session.battle,u=selected();if(!u?.alive||b.status!=='active'||b.acted.includes(u.id)){if(u?.alive&&b.status==='active')hint(`${u.name.split(' ')[0]} has already acted this round.`);return;}if(action!=='attack'){action='attack';hint('');}if(labUI.reaches(u,target))labUI.pick('attack',target.id);else{const at=labUI.stepUp(u,target);if(at)labUI.pick('charge',target.id,at.cell);else if(labUI.throws(u,target)||labUI.goes(u,target))labUI.pick('attack',target.id);else{labUI.cancel();hint(b.moved.includes(u.id)?`${called(target)} is out of reach from here.`:`${called(target)} is too far to reach this round.`);refresh();}}}
let down=null,lastTap=0;canvas.addEventListener('pointerdown',e=>{if(graphicsLost||graphicsPreparing||layoutPaused||!ready)return;down={id:e.pointerId,x:e.clientX,y:e.clientY,angle};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(down&&down.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>9){cancelFocus();angle=down.angle+(e.clientX-down.x)*.006;fit();}});canvas.addEventListener('pointerup',e=>{if(!down)return;const tap=Math.hypot(e.clientX-down.x,e.clientY-down.y)<9;down=null;lastTap=performance.now();if(tap)boardTap(e.clientX,e.clientY);});canvas.addEventListener('pointercancel',()=>{down=null;});canvas.addEventListener('touchend',e=>{if(performance.now()-lastTap<300)return;const t=e.changedTouches[0];if(t&&!down){e.preventDefault();boardTap(t.clientX,t.clientY);}},{passive:false});canvas.addEventListener('wheel',e=>{e.preventDefault();if(graphicsLost||graphicsPreparing||layoutPaused||!ready)return;cancelFocus();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.7,1.7);fit();},{passive:false});
window.addEventListener('keydown',e=>{if(graphicsLost||graphicsPreparing||layoutPaused||!ready)return;if(document.querySelector('dialog[open]'))return;if(story?.key(e.key))return;if(crew&&!crew.inBattle())return;if(e.key==='Escape'){action='';labUI?.cancel();refresh();return;}if(e.target.matches('select,input')||(e.key==='Enter'&&e.target.matches('button,a,summary')))return;const key=e.key.toLowerCase();if(/^[1-6]$/.test(key)&&session.battle.players[Number(key)-1])select(session.battle.players[Number(key)-1].id);if({a:'attack',m:'move',b:'brace',i:'item',r:'reload'}[key])choose({a:'attack',m:'move',b:'brace',i:'item',r:'reload'}[key]);if(e.key==='Enter'){e.preventDefault();run('end');}});
// What a stick points at: a frame round one square, on the ground, in the light
// of the lamp. Its own, so that drawing the squares again never takes it away.
const pointer=new T.Group();pointer.visible=false;{const h=CELL*.47,a=CELL*.17,t=.07,m=new T.MeshBasicMaterial({color:0x5fe0ea,depthWrite:false,depthTest:false,transparent:true,toneMapped:false,fog:false});for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const [w,d,x,z] of [[a,t,h-a/2,h],[t,a,h,h-a/2]]){const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(sx*x,.09,sz*z);o.renderOrder=3;o.raycast=()=>{};pointer.add(o);}
  const lit=new T.Mesh(new T.PlaneGeometry(CELL*.94,CELL*.94),m.clone());lit.material.opacity=.16;lit.rotation.x=-Math.PI/2;lit.position.y=.085;lit.renderOrder=2;lit.raycast=()=>{};pointer.add(lit);}
const here=u=>u.alive&&!u.waiting&&!u.evacuated,inFight=()=>!!crew?.inBattle()&&session.battle.status==='active'&&ready;
const crewPad=isCrew?fightPad({
  fighting:inFight,busy:()=>busy||auto,auto(){$('auto-fight')?.click();},hurry(){hurry=true;},wake(){voice?.wake();},angle:()=>angle,
  mark(cell){if(!pointer.parent)world.add(pointer);const on=!!cell,at=on?position(cell):pointer.position;if(pointer.visible===on&&pointer.position.x===at.x&&pointer.position.z===at.z)return;pointer.position.copy(at);pointer.visible=on;sceneDirty=true;},
  has(cell){const p=parseSlotKey(cell);return p.lane>=0&&p.lane<LANES&&p.depth>=0&&p.depth<totalRows();},home:()=>selected()?.cell??'2,2',
  taken:cell=>all().some(u=>here(u)&&u.cell===cell),aimed:()=>labUI.targetId(),
  settled(cell){const p=labUI.previewed();return p?.type==='move'?p.value===cell:p?.type==='attack'?session.battle.enemies.find(v=>v.id===p.value)?.cell===cell:false;},
  at(cell){const u=all().find(v=>here(v)&&v.cell===cell);if(u&&u.side==='player')select(u.id);else if(u)strikeTap(u);else{const s=selected();if(s&&session.battle.moved.includes(s.id))hint(`${s.name.split(' ')[0]} has already moved this round.`);else if(s&&!routes(session.battle,s).get(cell)?.length)hint('Too far to walk this round.');else stepTap(cell);}},
  strike(id){strikeTap(session.battle.enemies.find(v=>v.id===id));},
  rivals(){const u=selected(),far=v=>{const [a,b]=v.cell.split(','),[c,d]=u.cell.split(',');return Math.abs(a-c)+Math.abs(b-d);};return u?session.battle.enemies.filter(here).sort((a,b)=>labUI.reaches(u,b)-labUI.reaches(u,a)||far(a)-far(b)):[];},
  next(way){const team=session.battle.players.filter(here),i=team.findIndex(p=>p.id===selected()?.id);if(team.length)select(team[(i+way+team.length)%team.length].id);},
  cancel(){if(street?.back())return;const open=action||labUI?.previewed();action='';labUI?.cancel();hint('');refresh();if(!open&&street&&!street.special()&&inFight()&&!busy)hint('Nothing special from here. Get next to somebody first.');},
  end(){const el=$('end');if(el.disabled||!el.getClientRects().length)return;if(el.classList.contains('ready')||document.activeElement===el)el.click();else{el.focus({preventScroll:true});hint('Somebody can still do something. Again ends the turn.');}},
  turn(by){cancelFocus();angle+=by;fit();},zoom(by){cancelFocus();zoom=T.MathUtils.clamp(zoom*Math.exp(by),.7,1.7);fit();},
}):null;
let padPrevious=[],padAt=0;function controller(now){if(layoutPaused)return;if(isCrew){crewPad(now);return;}const p=navigator.getGamepads?.()[0];if(!p)return;const fresh=i=>p.buttons[i]?.pressed&&!padPrevious[i];if(voice&&p.buttons.some((b,i)=>fresh(i)))voice.wake();const modal=document.querySelector('dialog[open]')||document.querySelector('.face-off:not(.leaving)');const controls=[...document.querySelectorAll('button,select,summary,a')].filter(e=>!e.disabled&&e.getClientRects().length&&!e.closest('[hidden]')&&(!modal||modal.contains(e)));if(now-padAt>170&&(fresh(13)||fresh(15)||fresh(12)||fresh(14))){const step=fresh(13)||fresh(15)?1:-1,index=controls.indexOf(document.activeElement);controls[(index+step+controls.length)%controls.length]?.focus();padAt=now;}if(fresh(0))document.activeElement?.click();if(fresh(1)){if(modal)modal.close?modal.close():modal.querySelector('.face-skip').click();else{story?.key('Escape');action='';labUI?.cancel();refresh();}}if(fresh(6)||fresh(7)){cancelFocus();zoom=T.MathUtils.clamp(zoom+(fresh(7)?.15:-.15),.7,1.7);fit();}padPrevious=p.buttons.map(v=>v.pressed);}
matchMedia('(orientation:landscape)').addEventListener('change',()=>{
  if(!ready)return;cancelFocus();layoutPaused=true;pausePresentations();down=null;clearTimeout(reflowTimer);clearTimeout(autoTimer);refresh();
  reflowTimer=setTimeout(()=>{layoutPaused=false;pausePresentations();fit();frameClock.reset(performance.now());refresh();if(auto&&!orders&&!busy&&!graphicsLost)run('auto');},280);
});
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;pausePresentations();frameClock.reset(performance.now());frameCount=seconds=0;if(hidden){cancelAnimationFrame(raf);raf=0;}else queueFrame();});
activate($('reload-graphics'),()=>{if(graphicsLost||busy){const stored=saveRecovery();$('loading-detail').textContent=stored?'Reloading the saved turn…':'This browser cannot retain the turn across a reload.';location.reload();}});
function bindGraphicsRecovery(){
  // Registered AFTER Three's listeners: Three rebuilds its GL resources first.
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();if(graphicsLost)return;graphicsLost=true;cancelFocus();losses++;sequence++;auto=false;busy=true;down=null;cancelAnimationFrame(raf);raf=0;
    const stored=saveRecovery();lockInput();$('result').hidden=true;$('labels').hidden=true;
    loading('Graphics paused. Restoring the scene…');$('loading-detail').textContent=stored?'Your current turn is saved in this tab.':'Your current turn is held while this page stays open.';
    $('reload-graphics').hidden=true;clearTimeout(recoveryTimer);recoveryTimer=setTimeout(()=>{if(graphicsLost){loading('The browser has not restored graphics yet.');$('reload-graphics').textContent=stored?'Reload saved fight':'Reload game';$('reload-graphics').hidden=false;}},5000);
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    const restorationStarted=performance.now();
    clearTimeout(recoveryTimer);graphicsLost=false;recoveries++;profile=renderProfile({touch,recovered:true,pixels:quality?.lost()});low=true;
    if(templates)for(const template of templates.values())limitTextures(template.scene,profile.textureSize);
    if(cameraPullback){zoom=1;cameraPullback=false;}applyProfile();stage?.recover?.();frameClock.reset(performance.now());frameCount=seconds=0;
    if(ready){rebuildActors();prepareGraphics(restorationStarted).then(ok=>{if(ok)resumeGraphics();}).catch(e=>{if(!graphicsLost){loading('Graphics could not be prepared. Reload the saved fight.');$('reload-graphics').hidden=false;console.error(e);}});}
  });
}
function resumeGraphics(){busy=false;action='';labUI?.cancel();if(story?.isBattle()&&session.battle.status!=='active')story.complete(session.result());saveStory();$('labels').hidden=false;$('loading').hidden=true;$('reload-graphics').hidden=true;for(const el of document.querySelectorAll('#camera-tools button,#again'))el.disabled=false;refresh();clearRecovery();hint('Graphics restored. Your turn is unchanged; lighter rendering is active.');queueFrame();}
async function prepareGraphics(start=performance.now()){
  const ticket=sequence;graphicsPreparing=true;busy=true;lockInput();
  loading('Preparing restored graphics…');
  try{
    if(!(isCrew&&safeGraphics))stage?.beforeRender?.(eye());
    await renderer.compileAsync(world,eye());
    if(ticket!==sequence||graphicsLost)return false;
    drawScene();
    preparationMs=performance.now()-start;warmupFrames=2;frameCount=seconds=0;fps=0;frameClock.reset(performance.now());
    return true;
  }finally{if(ticket===sequence)graphicsPreparing=false;}
}
let warmupFrames=2,fpsSamples=0;
function tick(now){
  raf=0;if(hidden||graphicsLost||graphicsPreparing||!ready)return;queueFrame();
  if(renderedFrames)cutTo();   // there is a picture under it now, and nothing may move for a while
  // Native input keeps polling even while a menu reuses its last GPU frame.
  controller(now);
  // Keep the last scene behind crew planning, the roster and modal dialogs.
  // Redraw on a selection or resize, but leave scrolling and input free of
  // continuous GPU work while the player is reading these controls.
  const stillMenu=crew&&!busy&&(!crew.inBattle()&&actionFocus?.kind!=='scene'||!street&&!$('roster').hidden||document.querySelector('dialog[open]'));
  if(stillMenu&&!sceneDirty){frameClock.reset(now);frameCount=seconds=0;return;}
  const sample=frameClock.take(now,profile.fps);if(!sample)return;
  sceneDirty=false;
  const {real,dt}=sample;
  for(const a of actorList)updateActor(a,layoutPaused?0:dt*pace());
  if(people&&!layoutPaused){people.staging.tick(dt*pace(),actionFocus);loose?.tick(dt*pace());follow(Math.min(.5,real));}
  if(!story||story.isBattle())layoutTags();story?.layout();
  stage?.tick?.(layoutPaused||matchMedia('(prefers-reduced-motion: reduce)').matches?0:dt);
  updateStage();
  // Context loss can precede the DOM event while a shader is being linked.
  // Three then receives null driver info logs. Only suppress that lost-context
  // race; normal shader/render faults still surface. The recovery event rebuilds.
  try{if(renderer.getContext().isContextLost())return;drawScene();}
  catch(e){if(!renderer.getContext().isContextLost()){renderError=e.message;busy=true;graphicsPreparing=true;lockInput();loading('The scene could not be drawn.');$('loading-detail').textContent=renderError;$('reload-graphics').textContent='Retry graphics';$('reload-graphics').hidden=false;console.error(e);}return;}
  renderedFrames++;
  if(warmupFrames>0){warmupFrames--;return;}
  frameCount++;seconds+=real;
  if(seconds>2){
    fps=Math.round(frameCount/seconds*10)/10;fpsSamples++;
    if(quality){const pixels=busy?null:quality.sample(fps,profile.fps);if(smooth&&!busy){strained=quality.step<=1&&fps<48?strained+1:0;if(strained>2){smooth=0;profile.fps=30;}}if(pixels){profile=renderProfile({touch,pixels,fps:smooth});applyProfile();drawScene();/* a canvas is wiped when its size changes: without this the player sees one black picture */}}
    else if(fps<22&&!low){low=true;profile=renderProfile({touch:true});applyProfile();drawScene();}
    $('perf').textContent=`${isCrew?'C.19 · FIELD CLARITY':isLab?'C.19 · MOVE + ACT':isBear?'C.08':'C.06'} · ${fps} FPS · ${renderer.info.render.calls} draws · ${profile.name}`;
    tagsDirty=true;frameCount=0;seconds=0;
  }
}
// The bodies come with the fight. If any of them cannot be had, the fight is
// played by the stand-ins: a missing picture never costs anybody a turn.
async function loadPeople(){
  try{
    const [{loadBodies,makeBody},{createStaging},{personLight},{createLens,fitNight,blendNight},{createGrade},{createScenes,blendShots},place]=await Promise.all([import('./body.js?v=20'),import('./blow.js?v=18'),import('./person-look.js?v=8'),import('../night3d/lens.js?v=5'),import('../night3d/grade.js?v=9'),import('../night3d/scenes.js?v=11'),import('../night3d/night.js?v=7')]);
    const cast=()=>{const roster=crew.state().crew||[],known=new Set(roster.map(p=>p.id));const parts=castFight({crew:[...roster,...session.battle.players.filter(p=>!known.has(p.id))],rivals:session.battle.enemies,lead:content.protagonist?.id});
      // In a fight from the story a stranger is called by what you see of them. The rules never read a label.
      if(isCrew)nameRivals(session.battle.enemies,parts);
      return parts;};
    let roles=cast(),late=false;const bodies=await loadBodies(roles.values()),template=id=>bodies.get(roles.get(id))||bodies.values().next().value;
    const lent={world:()=>world,actor:id=>actors.get(id),units:all,tween,callout:impactEffect,tracer:shotEffect,stance:coverStance,place:position,air:airOf,hear,later,
      calm:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,open:p=>{for(const cell of [...session.battle.cover.keys(),...Object.keys(session.battle.place?.pits??{})]){const c=position(cell);if(Math.abs(p.x-c.x)<CELL*.5+.12&&Math.abs(p.z-c.z)<CELL*.5+.12)return false;}return Math.abs(p.x)<LANES*CELL/2+.3;},
      loose,stage:()=>stage,gone:id=>{if(seen?.has(id))seen.get(id).out=true;labels.get(id).hidden=true;leaders.get(id).style.display='none';tagsDirty=true;},coverPoint:([x,y])=>new T.Vector3((x-(LANES-1)/2)*CELL,0,(3.5-y)*CELL),
      focus:{open(f){if(!focusEnabled){cancelFocus();return focusSerial;}const held=actionFocus?.kind===f.kind&&actionFocus.id===f.id&&actionFocus.target===f.target?actionFocus.strength:0;actionFocus={...f,strength:f.strength??held,...clearView(f)};fit();return ++focusSerial;},
        to:(v,token,seconds)=>actionFocus?animateFocus(v,token,seconds):tween(seconds,()=>{}),close(token){if(token===focusSerial){cancelFocus();fit();}},quaternion:()=>camera.quaternion,shot(shot,token){if(token===focusSerial&&actionFocus?.kind==='scene'){actionFocus.shot=shot;fit();}}}},staging=createStaging(lent);
    const scenes=createScenes({...lent,position,blocked:cell=>shut(session.battle,cell),size:()=>[LANES,totalRows()],view:()=>({camera,width:Math.max(1,area.clientWidth),height:Math.max(1,area.clientHeight)}),free:()=>{const card=document.querySelector('#crew-content h2')?.closest('article,section,#crew-content')?.getBoundingClientRect(),r=area.getBoundingClientRect();if(!card?.height)return {};return r.width>r.height?{right:Math.min(.6,Math.max(0,(r.right-card.left)/r.width))}:{bottom:Math.min(.6,Math.max(0,(r.bottom-card.top)/r.height))};},outing:()=>crew.state().outing,arch:()=>stage?.arch??null,out:()=>stage?.out??null,sight:()=>stage?.landmarks?.bear??stage?.sight??null,behind:()=>stage?.landmarks?.bear??null,standing:()=>stage?.standing??[],say:sayLine,
      hides,over:()=>isOuting&&session.battle.status!=='active',focus:{...lent.focus,now:()=>actionFocus?.shot??null,open(f){cancelFocus();actionFocus=f;const token=++focusSerial;fit();return token;}}});
    people={night:{createLens,fitNight,blendNight,createGrade,place},staging,scenes,between:blendShots,body:(u,scene)=>makeBody(template(u.id),u,scene),figure:(u,scene)=>roles.has(u.id)?makeBody(template(u.id),{...u,side:'player'},scene):null,light:personLight,
      // Somebody new may need a body that is still on its way: they wear
      // another until it is here, and change between turns.
      recast(){roles=cast();if([...roles.values()].every(n=>bodies.has(n)))return;loadBodies(roles.values()).then(()=>{late=true;people?.dress();},()=>{});},
      dress(){if(!late||busy||graphicsLost||!ready)return;late=false;rebuildActors();refresh();setScene();},looks:()=>Object.fromEntries(roles)};
  }catch(e){console.warn('The new people could not be loaded; stand-ins play this fight.',e);people=null;}
}
// Straight up the board on a tall phone, corner-on where there is width.
function homeAngle(){return people&&area.clientWidth<area.clientHeight?.3:.65;}
async function boot(){
  let saved;try{saved=JSON.parse(sessionStorage.getItem(RECOVERY_KEY));}catch{}if(!saved&&isBear){try{saved=JSON.parse(localStorage.getItem(STORY_SAVE));}catch{}}if(isCrew)saved=null;if(saved)profile=renderProfile({recovered:true});
  [content,manifest]=await Promise.all(['../../content/era1-slice-v1.json','../../art/v3/manifest.json?v=11'].map(p=>fetch(p).then(r=>{if(!r.ok)throw Error('Data failed '+r.status);return r.json();})));
  session=createSession(content,isBear?'melee':'mixed',scenario);let restored=false;if(saved){try{session=restoreSession(content,saved.fight);if(session.scenario!==scenario)throw Error('Wrong scene save');angle=Number.isFinite(saved.angle)?saved.angle:.65;zoom=T.MathUtils.clamp(Number.isFinite(saved.zoom)?saved.zoom:1,.7,1.7);restored=true;}catch{clearRecovery();saved=null;session=createSession(content,isBear?'melee':'mixed',scenario);}}
  if(isBear&&saved){try{if(!saved.story)throw Error('Incomplete scene save');const state=createEncounter(content,saved.story).state;if(state.phase!=='battle'&&state.choice!=='hold-path'&&session.history.length)throw Error('Mismatched scene save');if(state.phase==='aftermath'&&state.choice==='hold-path'&&session.battle.status==='active')throw Error('Mismatched outcome');if(saved.pullback)zoom=1;}catch{saved=null;restored=false;session=createSession(content,'melee',scenario);clearRecovery();try{localStorage.removeItem(STORY_SAVE);}catch{}}}
  if(isCrew){crew=mountCrew({content,button,replaceSession:replaceCrewSession,getSession:()=>session,refresh,run,tile,pick:type=>{if(busy||graphicsLost||layoutPaused||!ready)return;action='';hint('');labUI.pick(type);},getAuto:()=>orders,onHold:()=>onHold,setAuto:v=>v?playOut(v):endAuto()});session=crew.initial();}
  $('loadout').value=session.mode;[templates,parkAssets,locationAssets]=await Promise.all([Promise.resolve(new Map()),isPark&&(!isCrew||arenaId==='park')?loadParkAssets(manifest,profile):null,isCrew&&arenaId!=='park'?loadLocationAssets(profile):null,wantsPeople?loadPeople():null]);if(people)angle=homeAngle();buildStage();for(const template of templates.values())limitTextures(template.scene,profile.textureSize);rebuildActors();ready=true;mountStreet();loadFaceTalk();setScene();
  if(isBear){
    story=mountBearPath({content,renderer,world,stage,actors:()=>actors,project,fit,position,
      battle:()=>session.battle,locked:()=>busy||graphicsLost||layoutPaused,save:saveStory,restart:restartChapter,
      beginBattle:async()=>{const cameraTicket=sequence;cameraPullback=true;busy=true;refresh();saveStory();const from=zoom;try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await tween(.65,t=>{zoom=T.MathUtils.lerp(from,1,t*t*(3-2*t));fit();});else{zoom=1;fit();}}catch(e){if(!(e instanceof Interrupted))throw e;}if(cameraTicket===sequence&&!graphicsLost){cameraPullback=false;busy=false;refresh();saveStory();}},
      calmAftermath:()=>{for(const a of actors.values())if(a.unit.alive)a.play('idle');}
    },saved?.story);
    window.bearPath={snapshot:()=>story.checkpoint(),result:()=>story.result()};
    if(!saved){zoom=1.22;fit();}
  }
  if(crew){
  window.crewRun={snapshot:()=>crew.state()};
  for(const [id,value]of [['graphics-safe','safe'],['graphics-auto','auto']])activate($(id),()=>{crew.persist();const url=new URL(location.href);if(value==='safe')url.searchParams.set('graphics','safe');else url.searchParams.delete('graphics');location.assign(url.href);});
  $('help-dialog').addEventListener('toggle',()=>{if($('help-dialog').open)$('graphics-status').textContent=`C.19 · ${safeGraphics?'safe':'direct'} rendering · ${canvas.width} × ${canvas.height} · ${renderedFrames} frames\nWebGL ${graphicsLost?'lost':'active'}${renderError?'\n'+renderError:''}`;});
}
  window.fightModule={still(w=560){try{drawScene();const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*canvas.height/canvas.width);c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.84);}catch{return null;}},pointer:()=>pointer.visible?`${Math.round(pointer.position.x/CELL+(LANES-1)/2)},${Math.round(3.5-pointer.position.z/CELL)}`:null,meeting:(kind,frame)=>people?.scenes.meet?.(world,kind,frame),snapshot:()=>session.snapshot(),think:order=>nextTurn(session.battle,{order}),heard:()=>voice?.heard||[],view:()=>({frame:frameInfo,points:all().map(u=>({id:u.id,head:project(actors.get(u.id).group.position.clone().add(new T.Vector3(0,2.15,0))),feet:project(actors.get(u.id).group.position),within:[...session.battle.cover.keys()].some(cell=>{if(cell===u.cell)return false;const c=position(cell),g=actors.get(u.id).group.position;return actors.get(u.id).group.scale.x>.5&&Math.abs(g.x-c.x)<CELL*.4&&Math.abs(g.z-c.z)<CELL*.4;})})),cells:Array.from({length:LANES*totalRows()},(_,i)=>{const cell=`${i%LANES},${Math.floor(i/LANES)}`;return {cell,...project(position(cell)),head:project(position(cell).setY(2.3))};})}),metrics:()=>({scenario,graphicsMode:safeGraphics?'safe':isCrew?'direct':'standard',renderError,environment:stage.metrics?.(),camera:{preset:cameraPreset,mode:actionFocus?.kind||'overview',strength:actionFocus?.strength||0,ids:['gun','blow','solo'].includes(actionFocus?.kind)?[actionFocus.id,actionFocus.target]:[],enabled:focusEnabled},story:story?.checkpoint().state,layoutPaused,fps,fpsSamples,graphicsPreparing,preparationMs,renderedFrames,labelLayouts,edgeSmoothing:edgeSmoothing.metrics(),draws:renderer.info.render.calls,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,models:actors.size,characterProvider:people?'fight bodies':'development stand-ins',looks:people?.looks(),sharpness:quality?.step,...(people&&{hurried:hurry,heads:Object.fromEntries(actorList.map(a=>[a.id,+a.bones.get('Head').getWorldPosition(new T.Vector3()).y.toFixed(2)]))}),bones:[...actors.values()].map(a=>a.bones.size),busy,graphicsLost,losses,recoveries,profile:profile.name,pixelRatio:renderer.getPixelRatio(),drawingBuffer:[canvas.width,canvas.height],shadows:renderer.shadowMap.enabled,antialias:renderer.getContextAttributes()?.antialias,textureSizes:[...templates.values()].map(t=>{const sizes=new Set();t.scene.traverse(n=>{for(const mat of [].concat(n.material||[]))for(const v of Object.values(mat))if(v?.isTexture)sizes.add(v.image?.width+'x'+v.image?.height);});return [...sizes];}),mode:session.mode,history:session.history.map(r=>({type:r.type,actor:r.actor,value:r.value})),finite:[...actors.values()].every(a=>a.placeholder&&!a.real?Array.from(a.mesh.instanceMatrix.array).every(Number.isFinite):[...a.bones.values()].every(b=>b.matrixWorld.elements.every(Number.isFinite)))})};
  if(graphicsLost){lockInput();return;}if(recoveries){resumeGraphics();return;}busy=false;if(story?.isBattle()&&session.battle.status!=='active')story.complete(session.result());refresh();$('loading').hidden=true;clearRecovery();saveStory();if(restored)hint('Saved turn restored. Lighter rendering is active.');frameClock.reset(performance.now());frameCount=seconds=0;queueFrame();
}
boot().catch(e=>{loading('Unable to load fight: '+e.message);lockInput();console.error(e);});
