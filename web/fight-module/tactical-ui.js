import {coverEdges,coverDescription} from './cover-edges.js?v=3';
import {called} from './people.js?v=8';
import {routes,forecast,shoveView,throwView,looseBy,threats,coordinate,coverName,weapon} from './tactics.js?v=17';
import {onRails,tramNow} from './ground.js?v=1';
import {ORDERS,ordersFor,stepUp} from './brain.js?v=4';

export function tacticalUI({getSession,button,tile,edgeMark,intentLine,run,hint,refresh,aim,isAiming,cancelAim,brief=()=>false,offer=()=>null,auto=()=>{},looseName=()=>'crate'}){
  let preview=null;
  const $=id=>document.getElementById(id);
  function pick(type,value,cell){cancelAim?.();preview={type,value,cell};refresh();$('commit-preview')?.focus({preventScroll:true});}
  // What a shove would do, in the words on the card. It is the plan in the
  // picture that matters, so it says whose attack is off.
  const shoveOf=(b,u,t)=>getSession().shove?shoveView(b,u,t):{valid:false};
  const reaches=(u,t)=>{const b=getSession().battle;return forecast(b,u,t).valid||shoveOf(b,u,t).valid;};
  const FALLS={steps:'down the cellar steps',pit:'into the pit',trough:'into the trough'},onto=(b,s)=>!s.hits&&tramNow(b)&&onRails(b,s.to);
  /** Where a shove would put him, in a word over his head: only when the place has something to say about it. */
  const lands=(u,t)=>{const b=getSession().battle,s=shoveOf(b,u,t);return !s.valid?null:s.into?`shove · ${s.hits}`:onto(b,s)?'shove · rails':null;};
  function shoveWords(b,t,s){
    if(s.hits==='water')return `Shove ${called(t)} into the water: he is out of the fight.`;
    if(s.into)return `Shove ${called(t)} ${FALLS[s.hits]}: −${s.hpDamage} HP, past any guard${t.hp>s.hpDamage?', and it costs him his next turn':''}.`;
    if(onto(b,s))return `Shove ${called(t)} onto the rails. The tram goes when the round ends: he has to jump, and it costs him his next turn.`;
    const name=id=>{const p=b.players.find(v=>v.id===id);return p?p.name.split(' ')[0]:called(b.enemies.find(v=>v.id===id));},plan=cell=>threats(b,cell&&{id:t.id,cell}).views.find(v=>v.id===t.id),now=plan(),then=plan(s.to);
    const off=now?.valid&&now.type==='attack'&&!(then.valid&&then.type==='attack')&&t.hp>s.hpDamage;
    return `Shove ${called(t)} ${s.hits==='wall'?`against something hard: −${s.hpDamage} HP`:s.hits==='person'?`into ${name(s.other)}: −${s.hpDamage} HP each`:'back a step'}${off?`${s.hits?'. T':', and t'}he attack on ${name(now.target)} is off`:''}.`;
  }
  const throwOf=(b,u,t)=>b.loose?throwView(b,u,t):{valid:false};
  const throws=(u,t)=>throwOf(getSession().battle,u,t).valid;
  function throwWords(b,t,w){
    const now=threats(b).views.find(v=>v.id===t.id),then=threats(b,{id:t.id,halted:true}).views.find(v=>v.id===t.id),off=now?.valid&&now.type==='attack'&&!(then.valid&&then.type==='attack')&&t.hp>w.hpDamage,at=b.players.find(v=>v.id===now?.target),m=b.mission,loud=m?.police?(m.police.afterRound===null?' It is loud: police +1.':''):m&&!m.arrival?' It is loud: pressure +1.':'';
    return `Throw the ${looseName(w.thing)} at ${called(t)}: ${w.hpDamage?`−${w.hpDamage} HP`:`−${w.guardDamage} guard`}${t.hp>w.hpDamage?`, and it stops him where he is${off?`. The attack on ${at?.name.split(' ')[0]} is off`:''}`:''}.${loud}`;
  }
  function cancel(retainAim=false){preview=null;if(!retainAim)cancelAim?.();}
  function render(action,busy){
    const b=getSession().battle,u=b.players.find(v=>v.id===b.selectedId),enabled=!busy&&b.status==='active'&&u?.alive;
    const moveReady=enabled&&!b.moved.includes(u.id),actReady=enabled&&!b.acted.includes(u.id);
    for(const el of document.querySelectorAll('[data-action]')){const a=el.dataset.action;el.disabled=a==='move'?!moveReady:!actReady||a==='reload'&&(!u.maxAmmo||u.ammo===u.maxAmmo)||a==='item'&&(!u.itemIds.length||u.hp===u.maxHp);}
    for(const el of document.querySelectorAll('#roster button')){const p=b.players.find(v=>v.id===el.dataset.unitid);el.disabled=busy||b.status!=='active'||!p.alive;
      el.querySelector('small').textContent=`${weapon(p).name}${p.maxAmmo?` ${p.ammo}/${p.maxAmmo}`:''} · ${p.alive?`MOVE ${b.moved.includes(p.id)?'—':'✓'}  ACT ${b.acted.includes(p.id)?'—':'✓'}${p.carrying?` · CARRIES IT (${p.reach??4})`:''}`:'DOWN'}`;
    }
    const choices=$('choices');choices.replaceChildren();choices.hidden=!enabled||!['move','attack'].includes(action)||(document.body.dataset.scenario==='crew-run'&&!!preview);
    if(enabled&&action==='move'&&moveReady)for(const [cell,path] of routes(b,u)){if(!path.length)continue;
      // In the night fight a square says what standing on it costs (v4.132): nobody reaches you there, or they do.
      if(brief()){const t=threats(b,{id:u.id,cell}).totals[u.id];tile(cell,t?.hp?0xff6f55:t?.guard?0xf0b14f:0x52dcc8,t?.hp?.42:.5,false,!!t?.hp);}else tile(cell,0x77b9ba,.15);choices.append(button(coordinate(cell),()=>pick('move',cell),{'data-cell':cell,'aria-label':`Preview move to ${coordinate(cell)} · ${coverName(b,cell)}`}));}
    if(enabled&&action==='attack'&&actReady)for(const t of b.enemies.filter(v=>v.alive)){const f=forecast(b,u,t),near=shoveOf(b,u,t).valid,far=throwOf(b,u,t).valid,el=button(`${called(t)} · ${!f.valid&&(near||far)?near?'shove':'throw':f.valid?`${f.chance}% · ${f.hpDamage} HP + ${f.guardDamage} guard`:f.reason}`,()=>pick('attack',t.id),{'data-target':t.id});el.disabled=!f.valid&&!near&&!far;choices.append(el);}
    const card=$('tactical-preview');card.replaceChildren();card.hidden=!preview||!enabled;
    let destination=null;
    if(preview&&enabled){let text,valid=false,yes=true,push=null,toss=null;
      if(preview.type==='move'){
        const path=routes(b,u).get(preview.value);valid=moveReady&&!!path?.length;
        if(valid){destination={id:u.id,cell:preview.value};for(const [i,c] of path.entries()){tile(c,0x81c8d0,.25);intentLine?.(i?path[i-1]:u.cell,c,0x79cdd5);}
          const shots=b.enemies.filter(v=>v.alive).map(t=>({t,f:forecast(b,u,t,preview.value)})).filter(v=>v.f.valid);
          text=`${coordinate(u.cell)} → ${path.map(coordinate).join(' → ')} · ${path.length}/${u.reach??4} steps. ${coverDescription(b,preview.value)} ${actReady?`Action remains. Attacks here: ${shots.map(({t,f})=>`${called(t)} ${f.chance}%`).join(', ')||'none'}.`:'Action already used.'}`;
          // The night fight says only what the picture cannot (owner, 2026-10-26).
          if(brief()){const risk=threats(b,destination).totals[u.id];text=`${coverEdges(b,preview.value).length?'Behind cover.':'In the open.'}${actReady?shots.length?` From here: ${shots.map(({t,f})=>`${called(t)} ${f.chance}%`).join(', ')}.`:' Nobody in reach.':''}${risk?.hp?` They can take up to ${risk.hp} health.`:risk?' They only get your guard.':' Nobody can hit you there.'}`;const thing=actReady&&b.loose?looseBy(b,preview.value):null;if(thing)text+=` A ${looseName(thing)} to throw.`;}}
      }else if(preview.type==='charge'){
        // He is out of reach, but not out of reach of somebody who takes a few steps.
        const t=b.enemies.find(v=>v.id===preview.value),f=forecast(b,u,t,preview.cell),path=routes(b,u).get(preview.cell);valid=moveReady&&actReady&&f.valid&&!!path?.length;
        if(valid){destination={id:u.id,cell:preview.cell};for(const [i,c] of path.entries()){tile(c,0x81c8d0,.25);intentLine?.(i?path[i-1]:u.cell,c,0x79cdd5);}tile(t.cell,0xf9b870,.6);const risk=threats(b,destination).totals[u.id];
          text=`${f.chance}% to hit ${called(t)}: ${[f.hpDamage&&`−${f.hpDamage} health`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ')}. ${risk?.hp?`They can take up to ${risk.hp} back.`:'Nobody can hit you there.'}`;const w=throwOf(b,u,t);if(w.valid)toss=throwWords(b,t,w);}
      }else if(preview.type==='auto'){valid=true;yes=false;const orders=ordersFor(b);text='Auto. They fight by themselves until you stop them, or until something needs you.';for(const [i,id] of orders.entries()){const el=button(ORDERS[id].name,()=>{cancel();auto(id);},{class:'order',id:i?`order-${id}`:'commit-preview'}),says=document.createElement('small');says.textContent=ORDERS[id].says;el.append(says);card.append(el);}
      }else if(preview.type==='offer'){const o=offer();valid=actReady&&!!o;text=o?.text;yes=!!o?.takes;
      }else{const t=b.enemies.find(v=>v.id===preview.value),f=forecast(b,u,t),s=shoveOf(b,u,t),w=throwOf(b,u,t);if(actReady&&w.valid){toss=throwWords(b,t,w);tile(t.cell,0xf9b870,.6);if(!f.valid){valid=true;yes=false;}}if(actReady&&s.valid){push=shoveWords(b,t,s);if(!s.hits||s.into){tile(s.into??s.to,0xd8b25a,.34);intentLine?.(t.cell,s.into??s.to,0xd8b25a);}if(!f.valid){valid=true;yes=false;tile(t.cell,0xf9b870,.6);}}if(actReady&&f.valid){valid=true;tile(t.cell,0xf9b870,.6);text=`${u.label} → ${called(t)}: ${f.chance}% to hit; ${f.hpDamage} HP + ${f.guardDamage} guard if hit. ${f.cover==='partial'?`${f.coverEdge.toUpperCase()} cover: −25 points. `:f.flanked?'FLANKED: cover gives no protection. ':''}${moveReady?'Movement remains available.':'Movement used.'}`;
        if(valid&&brief())text=`${f.chance}% to hit ${called(t)}: ${[f.hpDamage&&`−${f.hpDamage} health`,f.guardDamage&&`−${f.guardDamage} guard`].filter(Boolean).join(', ')}.${f.cover==='partial'?' Their cover costs you 25%.':f.flanked?' You are past their cover.':''}`;}}
      if(valid){const target=preview.value,shoving=()=>{cancel();run('shove',target);};for(const line of [toss,push,text])if(line){const p=document.createElement('p');p.textContent=line;card.prepend(p);}if(preview.type==='attack'&&u.equipment.includes('handgun')&&aim)card.append(button(isAiming()?'Overview':'Aim view',()=>aim(preview.value),{id:'aim-preview','aria-pressed':String(isAiming()),'aria-label':'Toggle gun aiming view'}));if(yes)card.append(button({move:brief()?'Go there':'Confirm move',offer:'Offer it',charge:u.equipment.includes('handgun')?'Step up and shoot':'Step up and hit'}[preview.type]??(push||toss?u.equipment.includes('handgun')?'Shoot':'Hit':'Confirm attack'),()=>{const p=preview;if(!p)return;/* the second tap of a double one */cancel(p.type==='attack');if(p.type==='charge')Promise.resolve(run('move',p.cell)).then(()=>run('attack',p.value));else run(p.type,p.value);},{id:'commit-preview'}));if(push)card.append(button('Shove',shoving,{id:yes?'shove-preview':'commit-preview'}));if(toss)card.append(button('Throw',()=>{cancel();run('throw',target);},{id:yes||push?'throw-preview':'commit-preview'}));card.append(button(yes||push||toss||preview.type==='auto'?'Cancel':'Back',()=>{cancel();refresh();}));}
      else {cancel();card.hidden=true;}
    }
    const danger=threats(b,destination),panel=$('enemy-plans');panel.replaceChildren();
    const summary=document.createElement('p'),total=danger.totals[u?.id];
    summary.textContent=`ENEMY PLANS · ${destination?'AFTER PREVIEWED MOVE':'CURRENT POSITIONS'} · ${u?.label}: ${total?`${total.attacks} attacks, up to ${total.hp} HP + ${total.guard} guard damage${total.hp>=u.hp?' · POTENTIALLY LETHAL':''}`:'no planned hits'}`;
    if(intentLine)summary.textContent=total?`${document.body.classList.contains('outing')?'Up to':`${u.name}: up to`} ${total.hp} HP / ${total.guard} guard at risk${destination?' after this move':''}${total.hp>=u.hp?' · MAY FALL':''}`:'ENEMY PLANS · '+(destination?'AFTER THIS MOVE':'THIS ROUND');
    summary.hidden=!!intentLine&&!total&&!destination;panel.append(summary);
    for(const v of danger.views){const enemy=b.enemies.find(p=>p.id===v.id);if(!enemy.alive)continue;const t=b.players.find(p=>p.id===v.target);
      const text=`${called(enemy)} · ${v.path.length?`→ ${coordinate(v.to)} · `:''}${v.type==='attack'?`tracks ${t?.label} · ${v.valid?`${v.chance}% · ${v.hpDamage} HP + ${v.guardDamage} guard${v.cover==='partial'?' · COVER':v.flanked?' · FLANKED':''}`:v.reason+' — CANCELLED'}`:v.reason}`;
      const p=document.createElement('div');p.className='enemy-plan '+(!v.valid?'cancelled':'');p.textContent=intentLine?`${called(enemy)} → ${v.type==='attack'?t?.name.split(' ')[0]||'—':coordinate(v.to)} · ${v.valid&&v.type==='attack'?`${v.chance}% · ${v.hpDamage} HP / ${v.guardDamage} guard`:v.reason}`:text;panel.append(p);
      if(v.valid){tile(v.to,0xdb946f,.19);if(v.type==='attack'){const targetCell=destination?.id===t.id?destination.cell:t.cell;tile(targetCell,0xf07862,.20);intentLine?.(v.to,targetCell,0xce765c);}}
    }
    for(const [c,cover] of b.cover){if(cover.hardBlock)tile(c,0x8dacc6,.18);else edgeMark(c,cover.edge,0xe4ce92,.65);}
    $('tactical-legend').textContent='Blue: full cover / blocks route & sight · Gold edge: low cover / −25 points across it; sides exposed; walk around · Red: planned danger';
  }
  return {pick,cancel,render,reaches,throws,lands,previewed:()=>preview,targetId:()=>['attack','charge'].includes(preview?.type)?preview.value:null,stepUp:(u,t)=>brief()?stepUp(getSession().battle,u,t):null,confirm:()=>{if(preview)$('commit-preview')?.click();}};
}
