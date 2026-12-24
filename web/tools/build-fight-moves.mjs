#!/usr/bin/env node
/**
 * Fight moves — turns recorded human motion into the poses a fight plays.
 *
 *   node web/tools/build-fight-moves.mjs <folder with the source .glb files>   build
 *   node web/tools/build-fight-moves.mjs --check                              is the shipped file the recorded one
 *
 * One small file (art/v3/fight3d/moves.json) moves all ten bodies. The clips
 * are by Quaternius (quaternius.com), CC0 1.0: free to use, change and ship. The source files are not kept here; each
 * character's .glb goes in the folder under the name in KIT. Every clip is
 * read off its own skeleton with plain maths, scaled to a 1.80 m person, and
 * written as what web/fight-module/body-poses.js already understands: where
 * the hips, hands and feet are and which way everything is turned.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from '../vendor/three.module.min.js';

const ROOT = new URL('../../', import.meta.url), OUT = new URL('art/v3/fight3d/moves.json', ROOT), RECORD = new URL('art/v3/fight3d/moves.source.json', ROOT);
// name, whose skeleton, clip, frames a second, first second used
const JOBS = [
  ['fall', 'adv', 'Death', 24], ['fall-hard', 'sol', 'Death', 24], ['fall-slow', 'rog', 'Death', 24],
  ['bat-over', 'wor', 'Man_SwordSlash', 24], ['bat-side', 'adv', 'Sword_Slash', 24],
  ['stab', 'rog', 'Dagger_Attack', 24], ['stab-lunge', 'rog', 'Dagger_Attack2', 24],
  ['punch', 'adv', 'Punch_Right', 24], ['punch-low', 'wor', 'Man_Punch', 24], ['kick', 'adv', 'Kick_Right', 24],
  ['run', 'adv', 'Run', 24], ['walk', 'adv', 'Walk', 24], ['stand', 'wor', 'Man_Standing', 24], ['idle', 'adv', 'Idle_Neutral', 12], ['rise', 'rog', 'Roll', 24, .64],
];

if (process.argv[2] === '--check') {
  const bytes = readFileSync(OUT), row = JSON.parse(readFileSync(RECORD, 'utf8')), moves = JSON.parse(bytes);
  if (row?.sha256 !== createHash('sha256').update(bytes).digest('hex') || row.bytes !== bytes.length) throw Error('moves.json is not the recorded file');
  const missing = JOBS.map(j => j[0]).filter(n => !moves.moves[n]?.frames.length); if (missing.length) throw Error('moves missing: ' + missing);
  console.log(`fight moves: ${JOBS.length} moves, ${bytes.length} bytes, as recorded`); process.exit(0);
}
const SRC = process.argv[2]; if (!SRC) { console.error('Which folder are the source .glb files in?'); process.exit(1); }

// ── A .glb's skeleton and clips, without a renderer ──
function readGlb(file) { const b = readFileSync(file), n = b.readUInt32LE(12); return { json: JSON.parse(b.subarray(20, 20 + n)), bin: b.subarray(20 + n + 8) }; }
function build(f){const{json:j,bin}=readGlb(f);const nodes=j.nodes.map(n=>{const o=new T.Object3D();o.name=n.name;if(n.matrix){new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);}else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);}return o;});
j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));const root=new T.Object3D();for(const i of j.scenes[j.scene||0].nodes)root.add(nodes[i]);root.updateMatrixWorld(true);
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type];const off=(v.byteOffset||0)+(a.byteOffset||0);const out=new Float32Array(a.count*n);const st=v.byteStride||n*4;for(let k=0;k<a.count;k++)for(let c=0;c<n;c++)out[k*n+c]=bin.readFloatLE(off+k*st+c*4);return out;};
const joints=j.skins[0].joints.map(i=>nodes[i]);const inv=j.skins[0].inverseBindMatrices!==undefined?acc(j.skins[0].inverseBindMatrices):null;
return{j,bin,nodes,root,acc,joints,inv};}
function rig(file,meshAxes=null){const g=build(file);g.by=new Map(g.nodes.map(n=>[n.name,n]));
 // bind world rotation/position from the inverse bind matrices, turned into model axes
 const C=meshAxes||new T.Quaternion();g.bind=new Map();const m=new T.Matrix4();
 g.joints.forEach((o,i)=>{m.fromArray(g.inv,i*16).invert();const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();m.decompose(p,q,s);p.applyQuaternion(C);q.premultiply(C);g.bind.set(o.name,{p,q});});
 g.rest=g.nodes.map(n=>({n,p:n.position.clone(),q:n.quaternion.clone(),s:n.scale.clone()}));
 g.reset=()=>{for(const r of g.rest){r.n.position.copy(r.p);r.n.quaternion.copy(r.q);r.n.scale.copy(r.s);}};
 g.clips=new Map();for(const a of g.j.animations||[]){const ch=a.channels.map(c=>{const s=a.samplers[c.sampler];return{node:g.nodes[c.target.node],path:c.target.path,t:g.acc(s.input),v:g.acc(s.output),mode:s.interpolation||'LINEAR'};});g.clips.set(a.name.split('|').pop(),{ch,dur:Math.max(...ch.map(c=>c.t[c.t.length-1]))});}
 const A=new T.Quaternion(),B=new T.Quaternion();
 g.sample=(clip,time)=>{g.reset();for(const c of g.clips.get(clip).ch){const n=c.path==='rotation'?4:3,cub=c.mode==='CUBICSPLINE';let i=0;while(i<c.t.length-1&&c.t[i+1]<=time)i++;const k=Math.min(i+1,c.t.length-1),sp=c.t[k]-c.t[i],u=c.mode==='STEP'||sp<=0?0:Math.min(1,Math.max(0,(time-c.t[i])/sp));const at=x=>cub?(x*3+1)*n:x*n;
  if(n===4){A.fromArray(c.v,at(i));B.fromArray(c.v,at(k));c.node.quaternion.copy(A.slerp(B,u)).normalize();}else{const o=c.path==='scale'?c.node.scale:c.node.position;o.set(...[0,1,2].map(z=>c.v[at(i)+z]*(1-u)+c.v[at(k)+z]*u));}}g.root.updateMatrixWorld(true);};
 g.wq=name=>g.by.get(name).getWorldQuaternion(new T.Quaternion());g.wp=name=>g.by.get(name).getWorldPosition(new T.Vector3());return g;}


// ── From that skeleton to ours ──
const X=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),D=180/Math.PI;
const KIT={adv:['quat-adventurer',X,S=>`Wrist.${S}`,'Torso','Chest'],wor:['quat-worker',X,S=>`Palm.${S}`,'Abdomen','Torso'],rog:['quat-rogue',X,S=>`Fist.${S}`,'Abdomen','Torso'],sol:['quat-soldier',X,S=>`Middle1.${S}`,'Abdomen','Torso']};
const names=f=>({hips:'Hips',chest:KIT[f][4],head:'Head',up:S=>`UpperLeg.${S}`,lo:S=>`LowerLeg.${S}`,ft:S=>`Foot.${S}`,ar:S=>`UpperArm.${S}`,fo:S=>`LowerArm.${S}`,ha:KIT[f][2],S:['L','R']});
const rigs={};for(const f of new Set(JOBS.map(j=>j[1])))rigs[f]=rig(`${SRC}/${KIT[f][0]}.glb`,KIT[f][1]);
// The person the poses are written for: 1.80 m, hips at .95 (body.js).
const body=rig(new URL('art/v3/cast3d/driver-v01.glb',ROOT)),B=k=>body.bind.get(k).p,k0=.95/B('Hips').y,at=k=>B(k).clone().multiplyScalar(k0),LEG=at('LeftUpLeg').distanceTo(at('LeftLeg'))+at('LeftLeg').distanceTo(at('LeftFoot')),ARM=.53,ANKLE=at('LeftFoot').y;
const chain=['Spine02','Spine01','Spine'],r=(v,n=3)=>+v.toFixed(n)||0,A=(v,n)=>v.toArray().map(x=>r(x,n));
function bake(f,clip,{fps=30,from=0,to=null,still=false}={}){
  const g=rigs[f],n=names(f),[L,R]=n.S,dur=g.clips.get(clip).dur,end=to??dur,N=Math.max(2,Math.round((end-from)*fps)+1);
  g.sample(clip,0);const leg=g.wp(n.up(L)).distanceTo(g.wp(n.lo(L)))+g.wp(n.lo(L)).distanceTo(g.wp(n.ft(L))),k=LEG/leg,arm=g.wp(n.ar(L)).distanceTo(g.wp(n.fo(L)))+g.wp(n.fo(L)).distanceTo(g.wp(n.ha(L)));
  const flr=Math.min(g.wp(n.ft(L)).y,g.wp(n.ft(R)).y),mid0=g.wp(n.hips).setY(0),out=[];
  const delta=b=>g.wq(b).multiply(g.bind.get(b).q.clone().invert());
  // Rest directions in the source, so a hand and a foot know which way they lie.
  const bindDir=(a,b)=>g.bind.get(b).p.clone().sub(g.bind.get(a).p).normalize();
  const thumb=S=>{const x=bindDir(n.fo(S),n.ha(S));return V(0,0,1).addScaledVector(x,-x.z).normalize();};
  for(let i=0;i<N;i++){
    g.sample(clip,Math.min(dur,from+i/fps));const p=b=>g.wp(b).sub(mid0).setY(g.wp(b).y-flr).multiplyScalar(k);
    const hq=delta(n.hips),cq=delta(n.chest),nq=delta(n.head),pel=p(n.up(L)).add(p(n.up(R))).multiplyScalar(.5);pel.y+=ANKLE;
    const h=pel.clone().sub(at('LeftUpLeg').add(at('RightUpLeg')).multiplyScalar(.5).sub(at('Hips')).applyQuaternion(hq));
    // Where the shoulders of OUR body are in this pose; the hands hang from them.
    const joint=side=>{let q=[hq.clone().slerp(cq,.34),hq.clone().slerp(cq,.68),cq],o=h.clone().add(at('Spine02').sub(at('Hips')).applyQuaternion(hq));o.add(at('Spine01').sub(at('Spine02')).applyQuaternion(q[0])).add(at('Spine').sub(at('Spine01')).applyQuaternion(q[1])).add(at(side+'Arm').sub(at('Spine')).applyQuaternion(q[2]));return o;};
    const row={h:A(h),hq:A(hq,4),cq:A(cq,4),nq:A(nq,4)};
    for(const [S,key,side] of [[L,'l','Left'],[R,'r','Right']]){
      const sh=g.wp(n.ar(S)),el=g.wp(n.fo(S)),ha=g.wp(n.ha(S)),way=ha.clone().sub(sh),ratio=Math.min(.985,way.length()/arm),dir=way.normalize();
      const pole=el.clone().sub(sh);pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<1e-5)pole.set(0,-.3,-1);pole.normalize();
      const J=joint(side),rest=at(side+'Arm');// body.js puts targets on its own shoulder height: 1.46 in these numbers
      const to=J.clone().addScaledVector(dir,ratio*ARM);to.y+=1.46-rest.y;row[key]=A(to);row[key+'e']=A(pole,2);
      const kn=g.wp(n.lo(S)),up=g.wp(n.up(S)),fo=g.wp(n.ft(S)),line=fo.clone().sub(up).normalize(),bend=kn.sub(up);bend.addScaledVector(line,-bend.dot(line));if(bend.lengthSq()<1e-5)bend.set(0,0,1).applyQuaternion(delta(n.up(S)));bend.normalize();
      const f0=p(n.ft(S)),fq=delta(n.ft(S));row[key+'f']=[r(f0.x),r(f0.y),r(f0.z)];row[key+'k']=A(bend,2);row[key+'fq']=A(fq,3);
      if(key==='r')row.w=A(thumb(S).applyQuaternion(delta(n.ha(S))),3);
    }
    out.push(row);
  }
  return {fps,frames:out,dur:end-from};
}
const moves={};for(const [name,f,clip,fps,from=0] of JOBS)moves[name]=bake(f,clip,{fps,from});
// Flat numbers: one list a frame, in this order.
const ORDER=['h','hq','cq','nq','l','le','r','re','w','lf','lk','lfq','rf','rk','rfq'],text=JSON.stringify({about:'Whole-body moves for a fight, from recorded clips by Quaternius (quaternius.com), CC0 1.0. Built by web/tools/build-fight-moves.mjs.',order:ORDER.map(k=>[k,moves[JOBS[0][0]].frames[0][k].length]),moves:Object.fromEntries(Object.entries(moves).map(([n,m])=>[n,{fps:m.fps,frames:m.frames.map(x=>ORDER.flatMap(k=>x[k]))}]))});
writeFileSync(OUT,text);
// Where it came from, beside the file. It is not in the art register: that list
// takes only what the owner has approved, and nobody has approved these yet.
const record={file:'moves.json',built_by:'web/tools/build-fight-moves.mjs',sources:[{by:'Quaternius',site:'quaternius.com',licence:'CC0 1.0'}],review_status:'not-owner-approved',production_status:'playable-test-only',sha256:createHash('sha256').update(text).digest('hex'),bytes:Buffer.byteLength(text),clips:Object.fromEntries(JOBS.map(j=>[j[0],KIT[j[1]][0]+' / '+j[2]]))};
writeFileSync(RECORD,JSON.stringify(record,null,2)+'\n');console.log('fight moves:',JOBS.length,'moves,',record.bytes,'bytes');
