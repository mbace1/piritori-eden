import {createState, choiceStatus, chooseEncounter, advanceSchedule} from '../js/v3/state.js?v=17';
import {previewJourney, commitJourney} from '../js/v3/journey.js?v=1';
import {loadGameData} from '../js/v3/content.js?v=2';
import {createActors} from '../js/v3/scene-club-actors.js?v=2';
import {buildStreets, walkRoute, along} from './streets.js?v=1';

const $ = s => document.querySelector(s);
const image = file => '../../art/v3/'+file;
const json = file => fetch('../../'+file).then(r=>r.json());
const getData = async () => Promise.all([loadGameData(),json('map/kallio-streets-v1.json'),json('content/places-v1.json')]);
getData().then(async ([data, streets, {places}]) => {
  const {content,anchors} = data;
  let state=createState(content), result=null, trip=null, walking=null, armed=0, graph=null;
  const card=$('section'), sheet=$('#map'), stage=$('#actor');
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  new ResizeObserver(()=>$('main').style.setProperty('--card',card.offsetHeight+'px')).observe(card);
  // One person on screen at a time, the one speaking (owner, 9 November).
  const people=createActors(stage,{aatami:'side',partner:'jaska'});
  await people.ready;
  const show=(who,clip)=>{stage.dataset.who=who;people.setSpeaker(who);people.play(who,clip);};
  const board=id=>anchors.get(id).board;
  const plateOf=id=>places.find(p=>p.anchor===id&&p.plate)?.plate;
  const routeOf=ids=>walkRoute(graph??=buildStreets(streets.roads),ids.map(board));
  function line(c,points,width,colour){c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.lineWidth=width;c.strokeStyle=colour;c.stroke();}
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
  function base(c,z){
    for(const [tier,path] of roads){
      c.strokeStyle=tier==='minor'?'#324451':tier==='mid'?'#53605e':'#847963';
      c.lineWidth=(tier==='minor'?1.5:3.5)*Math.max(1,.6/z);c.stroke(path);
    }
  }
  /** The corner map while he walks: it follows the dot along real streets. */
  function drawWalk(canvas,route,k){
    const c=canvas.getContext('2d'),size=canvas.width=canvas.height=360,z=size/300,{at,walked}=along(route,k);
    c.fillStyle='#13222d';c.fillRect(0,0,size,size);
    c.translate(size/2,size/2);c.scale(z,z);c.translate(-at[0],-at[1]);c.lineCap=c.lineJoin='round';
    base(c,z);line(c,route.points,7,'#ffb35766');line(c,walked,7,'#ffb357');
    const [ex,ey]=route.points.at(-1);
    for(const [x,y,r,f] of [[ex,ey,11,'#ffb357'],[...at,12,'#84ebd4']]){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();c.strokeStyle='#10171c';c.lineWidth=4;c.stroke();}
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
    base(c,1);
    if(ids.length>1){c.lineCap=c.lineJoin='round';line(c,routeOf(ids).points,(large?7:16)/z,'#ffb357');}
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
    sheet.innerHTML='<div><small>Piritori / Kallio 02</small><h1>Street map</h1></div><canvas></canvas><div><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><small>Here · '+label(state.selectedAnchor)+'</small>'+
      (trip.ok?'<h1>Next · '+label(target())+'</h1><p>'+trip.path.map(label).join(' → ')+'</p>':'<p>You are here.</p>')+
      (trip.ok&&!result?'<button class="gold">Walk · 30% of this block</button>':'')+'<button id="back">← Back to '+(trip.ok&&!result?'route':'meeting')+'</button></div>';
    draw($('#map canvas'),true);
    $('#back').onclick=closeMap;
    if($('#map .gold')) $('#map .gold').onclick=walk;
    $('#map button').focus({preventScroll:true});
  }
  function closeMap(){card.inert=false;$("#mini").inert=false;sheet.hidden=true;$('#mini').focus({preventScroll:true});}
  /** The rules move him once, first (journey.js). What follows is only shown. */
  function walk(){
    const ids=trip.path;
    if(walking||!commitJourney(state,data,trip).ok)return;
    card.inert=false;sheet.hidden=true;
    if(calm.matches)return render();
    const route=routeOf(ids), ms=Math.min(9000,Math.max(4500,route.total*2.35*7)), start=performance.now();
    const stops=ids.map((id,i)=>({id,at:route.stops[i],plate:plateOf(id)}));
    // A place with no picture of its own keeps the last street you were in.
    let plate='',street=null,passed=-1;
    const strips=[$('#plate'),$('#plate2')]; let front=0;
    walking={end:()=>{cancelAnimationFrame(walking.raf);walking=null;stage.classList.remove('walking');strips.forEach((s,i)=>{s.style.objectPosition='';s.style.opacity=i?0:1;});$('main').classList.remove('on-foot');$('#mini').inert=false;render();}};
    $('main').classList.add('on-foot');stage.classList.add('walking');$('#mini').inert=true;show('aatami','idle');
    card.innerHTML='<small>On foot · 30% of this block</small><h1></h1><ol class="stops">'+stops.map(s=>'<li>'+label(s.id)+'</li>').join('')+'</ol><button>Hurry →</button>';
    card.scrollTop=0;card.lastElementChild.onclick=()=>walking?.end();
    const step=now=>{
      if(!walking)return;
      const k=Math.min(1,(now-start)/ms), here=stops.findLastIndex(s=>k>=s.at-.001);
      // The picture changes half way to the next place.
      const near=stops.reduce((a,b)=>Math.abs(b.at-k)<Math.abs(a.at-k)?b:a), want=near.plate??street;
      if(want&&want!==plate){
        if(plate)front=1-front; plate=street=want;
        strips[front].src=image(data.art.get(want).file);strips[front].dataset.since=k;
        strips[front].style.opacity=1;strips[1-front].style.opacity=0;
      }
      for(const s of strips)s.style.objectPosition=Math.min(96,8+(k-(s.dataset.since??0))*150)+'% 50%';
      drawWalk($('#mini canvas'),route,k);
      if(here!==passed){passed=here;card.querySelector('h1').textContent=here<stops.length-1?'To '+label(stops[here+1].id):label(stops.at(-1).id);card.querySelectorAll('li').forEach((li,i)=>li.classList.toggle('done',i<=here));}
      if(k>=1)return walking.end();
      walking.raf=requestAnimationFrame(step);
    };
    walking.raf=requestAnimationFrame(step);
  }
  function render(){
    sheet.hidden=true;
    const n=state.scheduleIndex, slot=content.schedule[n], encounter=data.encounters.get(slot.encounter_id);
    const away=state.selectedAnchor!==slot.anchor_id;
    $('header').innerHTML='<div><small>Piritori / 02</small><b>'+label(state.selectedAnchor)+'</b></div><div><small>Day '+slot.day+' · '+slot.block+'</small><b>€'+state.cash+' · '+state.intel+' INTEL</b></div>';
    if(!away){
      $('#plate').src=image(data.art.get(encounter.scene_asset_id).file);
      const speaker=n===2&&!result?'jaska':'aatami';
      show(speaker,n===2||result?'talk':'idle');
    }
    draw($('#mini canvas'),false);
    armed=performance.now()+300;
    if(away){
      show('aatami','idle');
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
        btn.onclick=()=>{if(performance.now()<armed)return;if(chooseEncounter(state,encounter,choice,data).ok){result=choice;render();}};
        card.append(btn);
      });
    }
    card.scrollTop=0;
  }
  $('#mini').onclick=()=>walking||showMap();
  document.addEventListener('keydown',e=>{if(e.key==='Escape')walking?walking.end():!sheet.hidden&&closeMap();});
  render();
  // Joining the streets takes a moment; do it while the first scene is read.
  setTimeout(()=>{graph??=buildStreets(streets.roads);},500);
  window.__kallio={get state(){return state;},get walking(){return Boolean(walking);},people,routeOf};
}).catch(e=>{console.error(e);$('section').textContent='Kallio could not load. Reload to try again.';});
