import {createState, choiceStatus, chooseEncounter, advanceSchedule} from '../js/v3/state.js?v=17';
import {previewJourney, commitJourney} from '../js/v3/journey.js?v=1';
import {loadGameData} from '../js/v3/content.js?v=2';

const $ = s => document.querySelector(s);
const image = file => '../../art/v3/'+file;
const getData = async () => Promise.all([loadGameData(),fetch('../../map/kallio-streets-v1.json').then(r=>r.json())]);
getData().then(([data, streets]) => {
  const {content,anchors} = data;
  let state=createState(content), result=null, trip=null;
  const card=$('section'), sheet=$('#map');
  const label=id=>anchors.get(id).label;
  const next=()=>content.schedule[state.scheduleIndex+(result?1:0)];
  const target=()=>state.scheduleIndex===2&&result ? state.selectedAnchor : next()?.anchor_id ?? state.selectedAnchor;
  const names=['The first purchase','The first sale','Jaska’s receipt'];
  const captions=[['−€45 · 1 pack','+1 intel · Kello','−1 Piritori Independents'],['+€68 · −1 pack','+€55 · −1 pack · +1 intel','Lower local pressure'],['+300 mk · Jaska +1','+300 mk · Jaska −1','Jaska +2']];
  const roads=new Map();
  for(const road of streets.roads){
    if(!roads.has(road.tier)) roads.set(road.tier,new Path2D());
    const path=roads.get(road.tier);
    road.shape.forEach(([lat,lon],i)=>path[i?'lineTo':'moveTo'](60+(lon-24.934)*55340/2.35,920-(lat-60.176)*111320/2.35));
  }
  function draw(canvas,large){
    const c=canvas.getContext('2d'), size=canvas.width=canvas.height=large?1000:240;
    c.scale(size/1000,size/1000);
    c.fillStyle='#13222d';c.fillRect(0,0,1000,1000);
    const from=state.selectedAnchor,to=target();
    const ids=previewJourney(state,data,to).path || [from];
    const points=ids.map(id=>anchors.get(id).board);
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    const width=Math.max(425,Math.max(...xs)-Math.min(...xs)+290,Math.max(...ys)-Math.min(...ys)+240);
    const z=1000/width;
    c.translate(500,500);c.scale(z,z);c.translate(-(Math.max(...xs)+Math.min(...xs))/2,-(Math.max(...ys)+Math.min(...ys))/2);
    for(const [tier,path] of roads){
      c.strokeStyle=tier==='minor'?'#324451':tier==='mid'?'#53605e':'#847963';
      c.lineWidth=tier==='minor'?1.5:3.5;c.stroke(path);
    }
    for(const {board:{x,y}} of anchors.values()){
      c.fillStyle='#a49c81';c.beginPath();c.arc(x,y,6/z,0,7);c.fill();
    }
    for(const [i,{x,y}] of points.entries()){
      if(i && i<points.length-1 && !large)continue;
      c.beginPath();c.arc(x,y,(i===0?large?22:47:i===points.length-1?large?22:47:10)/z,0,7);
      c.fillStyle=i===0?'#84ebd4':'#ffb357';c.fill();c.strokeStyle='#10171c';c.lineWidth=5/z;c.stroke();
      if(large && (!i||i===points.length-1)){
        c.font='bold '+36/z+'px sans-serif';c.textAlign='center';c.lineWidth=10/z;
        const text=label(ids[i]),xx=Math.min(Math.max(x, (Math.max(...xs)+Math.min(...xs))/2-330/z),(Math.max(...xs)+Math.min(...xs))/2+330/z);
        c.strokeText(text,xx,y-40/z);c.fillText(text,xx,y-40/z);
      }
    }
  }
  function showMap(){
    trip=previewJourney(state,data,target());
    card.inert=true;$("#mini").inert=true;sheet.hidden=false;sheet.scrollTop=0;
    sheet.innerHTML='<div><small>Piritori / Kallio 01</small><h1>Street map</h1></div><canvas></canvas><div><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><small>Here · '+label(state.selectedAnchor)+'</small>'+
      (trip.ok?'<h1>Next · '+label(target())+'</h1><p>'+trip.path.map(label).join(' → ')+'</p>':'<p>You are here.</p>')+
      (trip.ok&&!result?'<button class="gold">Walk · 30% of this block</button>':'')+'<button id="back">← Back to '+(trip.ok&&!result?'route':'meeting')+'</button></div>';
    draw($('#map canvas'),true);
    $('#back').onclick=closeMap;
    if($('#map .gold')) $('#map .gold').onclick=walk;
    $('#map button').focus({preventScroll:true});
  }
  function closeMap(){card.inert=false;$("#mini").inert=false;sheet.hidden=true;$('#mini').focus({preventScroll:true});}
  function walk(){
    if(!commitJourney(state,data,trip).ok)return;
    card.inert=false;$("#mini").inert=false;sheet.hidden=true;render();
  }
  function render(){
    sheet.hidden=true;
    const n=state.scheduleIndex, slot=content.schedule[n], encounter=data.encounters.get(slot.encounter_id);
    const away=state.selectedAnchor!==slot.anchor_id;
    $('header').innerHTML='<div><small>Piritori / 01</small><b>'+label(state.selectedAnchor)+'</b></div><div><small>Day '+slot.day+' · '+slot.block+'</small><b>€'+state.cash+' · '+state.intel+' INTEL</b></div>';
    if(!away){
      $('#plate').src=image(data.art.get(encounter.scene_asset_id).file);
      const rig=data.artManifest.assets.find(a=>a.id===(n===2?'cutin-jaska-rig-v01':'cutin-aatami-rig-v01'));
      const [w,h]=rig.dimensions;
      $('#actor').style.aspectRatio=w+'/'+h;
      $('#actor').innerHTML=rig.members.filter(m=>['torso','head'].includes(m.part)).map(m=>'<img alt="" src="'+image(m.file)+'" style="left:'+100*m.x/w+'%;top:'+100*m.y/h+'%;width:'+100*m.w/w+'%">').join('');
    }
    draw($('#mini canvas'),false);
    if(away){
      trip=previewJourney(state,data,target());
      card.innerHTML='<small>Next meeting</small><h1>'+label(target())+'</h1><p>'+trip.path.map(label).join(' → ')+'</p><button class="gold">Walk · 30% of this block</button><button>Check the map</button>';
      card.querySelector('.gold').onclick=walk;
      card.lastElementChild.onclick=showMap;
    }else if(result){
      card.innerHTML='<small>'+label(slot.anchor_id)+' · '+(n+1)+' / 3</small><h1>'+result.label+'</h1><p>'+result.forecast+'</p><p>'+captions[n][encounter.choices.indexOf(result)]+'</p><button class="gold">'+(n===2?'End of preview · Play again':'Plan next walk →')+'</button>';
      card.lastElementChild.onclick=()=>{
        if(n===2)state=createState(content);else advanceSchedule(state,data);
        result=null;render();
      };
    }else{
      card.innerHTML='<small>Act I · 0'+(n+1)+' / 03</small><h1>'+names[n]+'</h1><p>'+encounter.opening+'</p>';
      encounter.choices.forEach((choice,i)=>{
        const btn=document.createElement('button'), status=choiceStatus(choice,state,data);
        btn.disabled=!status.ok;
        btn.innerHTML=choice.label+'<span>'+(status.ok?captions[n][i]:'Requires a pack')+'</span>';
        btn.onclick=()=>{if(chooseEncounter(state,encounter,choice,data).ok){result=choice;render();}};
        card.append(btn);
      });
    }
    card.scrollTop=0;
  }
  $('#mini').onclick=showMap;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)closeMap();});
  render();
}).catch(e=>{console.error(e);$('section').textContent='Kallio could not load. Reload to try again.';});
