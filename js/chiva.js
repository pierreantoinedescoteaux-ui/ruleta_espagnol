import { route, paints, distanceTo, trip } from './tour.js';
import { hasVoice, speak } from './audio.js';
import { tagFeedback } from './feedback.js';

let state,save,previous,arrivals;
const artwork=id=>'assets/tour/'+id+'.webp';
const city=stop=>'assets/cities/'+stop.id+'.webp';
function node(parent,tag,cls,text=''){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}
function image(parent,cls,src){
  const el=node(parent,'img',cls);
  el.alt='';
  el.src=src;
  return el;
}
function button(parent,cls,label,run,text=''){
  const el=node(parent,'button',cls,text);
  el.type='button';
  el.ariaLabel=label;
  el.onclick=run;
  return el;
}
function model(parent,{paint,cargo}){
  const van=node(parent,'span','tour-van');
  image(van,'tour-paint',artwork(paint));
  if(cargo)image(van,'tour-cargo',artwork(cargo.gift));
  return van;
}

export function mountTour(st,persist){
  state=st;
  save=persist;
  const home=button(document.getElementById('home-world'),'tour-home','La chiva',openGarage);
  home.setAttribute('aria-haspopup','dialog');
  const options=document.getElementById('tour-show');
  options.onchange=()=>{state.tour.quiet=!options.checked;
    if(options.checked)state.tour.optIn=true;else delete state.tour.optIn;
    save()};
  tourLane(document.getElementById('v-play'),document.getElementById('mission'));
  tourTicket(document.querySelector('#v-done .done'),document.querySelector('#v-done .stats'));
  refreshTour();
}
export function refreshTour(){
  if(!state)return;
  const run=trip(state);
  const key=[state.xp,run.distance,run.paint,run.cargo?.id,run.discovery,run.quiet].join(':');
  if(previous===key)return;
  previous=key;
  document.getElementById('tour-show').checked=!run.quiet;
  const reached=arrivals!=null&&run.arrivals>arrivals;
  arrivals=run.arrivals;
  document.querySelectorAll('.tour-lane,.tour-home,.tour-ticket').forEach(el=>draw(el,run,reached));
}
function draw(el,run,reached=false){
  const {discovery,latest,next,remaining,quiet,night,fraction}=run;
  const lane=el.classList.contains('tour-lane');
  const home=el.classList.contains('tour-home');
  el.hidden=quiet && !el.closest('.voyage');
  if(el.hidden)return;
  const arrival=discovery&&!lane;
  const place=arrival?latest:next;
  el.dataset.night=String(night);
  el.dataset.fresh=String(arrival);
  const info=remaining+' XP avant '+next.city;
  const label=arrival?'Escale à '+place.city+' !':info;
  if(!lane)el.ariaLabel='La chiva · '+label;
  if(lane && el.childElementCount && el.dataset.model===run.paint+run.cargo?.id && !reached){
    el.dataset.stop='false';
    el.querySelector('.tour-road').style.setProperty('--km',fraction*100+'%');
    el.querySelector('.tour-km').textContent=next.city+' · dans '+remaining+' XP';
    return;
  }
  el.replaceChildren();
  if(home){
    model(el,run);
    node(el,'span','tour-flag',arrival?'★':'Dans '+remaining+' XP');
    return;
  }
  if(!lane)image(el,'tour-gift',arrival?artwork(place.gift):city(place));
  const body=node(el,'span','tour-sign');
  if(!lane)node(body,'span','tour-title',label);
  const road=node(body,'span','tour-road');
  road.style.setProperty('--km',fraction*100+'%');
  model(road,run);
  if(lane){
    el.dataset.model=run.paint+run.cargo?.id;
    const km=node(el,'span','tour-km',next.city+' · dans '+remaining+' XP');
    if(reached && el.getClientRects().length){
      el.dataset.stop='true';
      km.textContent='★ '+latest.city+' !';
      setTimeout(()=>{if(km.isConnected && el.dataset.stop==='true')draw(el,trip(state))},2400);
    }
  }
  else node(el,'span','tour-arrow','›');
}
export function tourLane(host,before=null){
  if(!state)return;
  const lane=document.createElement('div');
  lane.className='tour-lane';
  lane.setAttribute('aria-hidden','true');
  host.insertBefore(lane,before);
  draw(lane,trip(state));
}
export function tourTicket(host,before=null){
  if(!state)return;
  const ticket=button(host,'tour-ticket','La chiva',openGarage);
  ticket.setAttribute('aria-haspopup','dialog');
  if(before)host.insertBefore(ticket,before);
  draw(ticket,trip(state));
}

function openGarage(){
  const run=trip(state),prefs=state.tour;
  const panel=node(document.body,'dialog','tour-garage');
  panel.ariaLabel='La chiva';
  const header=node(panel,'div','tour-top');
  node(header,'h2','','La chiva');
  node(header,'span','',state.xp+' XP');
  button(header,'tour-close','Fermer',()=>panel.close(),'×');
  const content=node(panel,'div','tour-scroll');
  const scene=node(content,'div','tour-scene');
  scene.dataset.city=run.next.id;
  scene.dataset.night=String(run.night);
  const sign=node(scene,'div','tour-destination');
  node(sign,'span','','Tour '+(run.lap+1)+(run.night?' · Nuit':''));
  node(sign,'strong','',run.next.city);
  node(sign,'span','',run.remaining+' XP à gagner');
  image(scene,'tour-city',city(run.next));
  node(scene,'div','tour-asphalt');
  const vehicle=node(scene,'div','tour-vehicle');
  const paintsRow=node(content,'div','tour-paints');
  const title=node(paintsRow,'strong','');
  const swatches=paints.map(p=>{
    const left=p.xp-state.xp;
    const b=button(paintsRow,'tour-swatch',p.label+(left>0?' · encore '+left+' XP':''),()=>{
      if(left>0){title.textContent=p.label+' · encore '+left+' XP';return}
      prefs.paint=p.id;
      commit();
    });
    b.style.setProperty('--swatch',p.color);
    if(left>0){
      b.dataset.locked='';
      b.textContent=p.xp+' XP';
    }
    return b;
  });
  const head=node(content,'div','tour-count');
  node(head,'strong','','Souvenirs');
  node(head,'span','',Math.min(route.length,run.arrivals)+' / '+route.length);
  const stops=node(content,'div','tour-stops');
  const detail=node(content,'section','tour-story');
  detail.setAttribute('aria-live','polite');
  if(run.arrivals<route.length*2)node(content,'span','tour-milestone',
    run.lap?'Une phrase à écouter à chaque escale de nuit.':'Après les six villes, cap sur la tournée de nuit !');
  const alert=node(content,'div','tour-alert');
  alert.setAttribute('role','status');
  let selected=run.latest||run.next;
  const tabs=route.map((place,i)=>{
    const got=i<run.arrivals;
    const b=button(stops,'tour-stop',place.city+(got?' · '+place.fr:' · à découvrir'),()=>{
      selected=place;
      showStory();
    });
    image(b,'',got?artwork(place.gift):city(place));
    if(!got)b.dataset.wait='';
    if(run.arrivals>route.length+i)b.dataset.evening='';
    return b;
  });
  function showStory(){
    tagFeedback(panel,{section:'chiva',topic:selected.id});
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(route[i]===selected)));
    detail.replaceChildren();
    const i=route.indexOf(selected);
    if(i>=run.arrivals){
      if(selected!==run.next)node(detail,'strong','',selected.city+' · dans '+(distanceTo(i)-run.distance)+' XP');
      node(detail,'p','','La chiva, c’est le bus coloré des routes de Colombie. Gagne des XP en pratiquant pour rapporter un souvenir de chaque ville.');
      return;
    }
    const roof=trip(state).cargo;
    const visitedAtNight=run.arrivals>route.length+i;
    const top=node(detail,'div','tour-note');
    const phrase=node(top,'div','');
    node(phrase,'small','',selected.city+(visitedAtNight?' · De nuit':''));
    const word=node(phrase,'strong','');
    node(word,'span','',selected.es).lang='es';
    word.append(' · '+selected.fr);
    if(hasVoice())button(top,'tour-hear','Écouter en espagnol',()=>speak(visitedAtNight?[selected.es,selected.evening]:selected.es,state.settings.rate),'Écouter');
    node(detail,'p','',selected.detail);
    if(visitedAtNight){
      node(detail,'strong','tour-line',selected.evening).lang='es';
      node(detail,'span','',selected.translation);
    }
    const pinned=selected.id===prefs.pin;
    const toggle=button(detail,'tour-equip',pinned?'Revenir au dernier souvenir':'Garder sur le toit',()=>{
      prefs.pin=prefs.pin===selected.id?'':selected.id;
      commit();
      detail.querySelector('.tour-equip').focus({preventScroll:true});
    },pinned?'Épinglé · Détacher':roof===selected?'Garder sur le toit':'Mettre sur le toit');
    toggle.setAttribute('aria-pressed',String(pinned));
  }
  function render(){
    vehicle.replaceChildren();
    model(vehicle,trip(state));
    swatches.forEach((b,i)=>{
      const active=paints[i].id===prefs.paint;
      b.setAttribute('aria-pressed',String(active));
      if(active)title.textContent=paints[i].label;
    });
    showStory();
  }
  function commit(){
    alert.textContent=save()?'':'Impossible de sauvegarder. Exporte ta progression.';
    render();
  }
  if(run.discovery){
    prefs.read=run.arrivals;
    commit();
  }else render();
  panel.addEventListener('close',()=>{window.speechSynthesis?.cancel();panel.remove()},{once:true});
  panel.showModal();
}
