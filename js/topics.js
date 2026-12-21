import { socialRoles, socialLines } from './social.js';
import { miniature } from './topic-art.js';
import { mountVerbFilters } from './verb-filters.js';
import { eyeButton } from './known.js';
// One shelf for the vocabulary sets, places and authored conversations.
// Catalog indices are stable (also used by search and saved navigation).
import { topics, places } from './catalog.js';
import { packs } from './free-data.js';
import { venueLines } from './venue-lines.js';
import { wordGroups } from './word-building.js';
import { collections, sections, metadata } from './taxonomy.js';
import { progression } from './levels.js';
import { topicRing } from './flow-controls.js';
import { openFree } from './free.js';
import { openQuiz } from './quiz.js';
import { openRecall } from './recall.js';
import { openSprint } from './sprint.js';
import { sprintPool } from './sprint-plan.js';
import { sprintReady, practiceWords } from './review.js';
import { today } from './store.js';
import { starButton } from './stars.js';
import { verbButton } from './verb-sheet.js';
import { hasVoice, speak } from './audio.js';

const scenes = {15:'bus',16:'salsa',17:'cafe',18:'gym'};
function practicePack(group,id,scene) {
  const social=socialRoles(id,group.items);
  const rows=venueLines(scene).concat(socialLines(social));
  return {...group,id,rows,social};
}
const catalog = new Map(topics.map((group,i) => {
  const pack = packs.find(p=>p.id===group.pack);
  return [group, {
    topic:pack || practicePack(group,'theme-'+i,scenes[i]), scene:scenes[i],
    authored:!!pack,
  }];
}));
for (const group of collections) catalog.set(group,{
  topic:practicePack(group,'collection-'+group.id)
});

function add(parent,tag,text,cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (tag==='button') el.type = 'button';
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}

export function refreshTopicRings(st) {
  for (const {topic} of catalog.values()) {
    const tiles=document.querySelectorAll('.topic-card[data-free="'+topic.id+'"]');
    if (!tiles.length) continue;
    const info=progression(topic,st).info();
    for (const tile of tiles) topicRing(tile,info);
  }
}

export function mountTopics(parent,st,save) {
  parent.replaceChildren();
  parent.classList.add('topic-shelf');
  const header=add(parent,'div','','topic-heading');
  add(header,'strong','Pratique libre');
  const toggle=add(header,'button','Tout voir');
  toggle.setAttribute('aria-expanded','false');
  const strip=add(parent,'div','','topic-strip');
  const tiles=new Map();
  toggle.onclick=()=>{
    const expanded=strip.classList.toggle('expanded');
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.textContent=expanded?'Replier':'Tout voir';
    if(expanded){
      strip.replaceChildren();
      for(const [index,group] of topics.entries()){
        if(sections.has(index))add(strip,'h3',sections.get(index)[0]);
        strip.append(tiles.get(group));
      }
      add(strip,'h3','Thèmes croisés');
      for(const group of collections)strip.append(tiles.get(group));
    } else strip.replaceChildren(...tiles.values());
    strip.scrollLeft=0;
  };
  const recent=st.settings.recentTopics;
  const rank=group=>Array.isArray(recent) && recent.includes(catalog.get(group).topic.id)
    ? recent.indexOf(catalog.get(group).topic.id) : 4;
  const order=[...catalog.keys()].sort((a,b)=>rank(a)-rank(b) || a.title.localeCompare(b.title,'fr'));
  for (const group of order) {
    const entry=catalog.get(group);
    const {topic}=entry;
    const tile=add(strip,'button','','topic-card');
    tile.dataset.free=topic.id;
    tile.setAttribute('aria-haspopup','dialog');
    const badge=add(tile,'span','','topic-art');
    add(badge,'span','','topic-ring');
    tiles.set(group,tile);
    badge.append(miniature(topic.id));
    add(tile,'b',topic.id==='coffee'?'Café entre amis':topic.title);
    topicRing(tile,progression(topic,st).info());
    tile.onclick=()=>openTopic(group,st,save);
  }
}

// Search and a venue's own shortcut start the same reviewed sentence round.
export function openPractice(id,st,save,mode='mix'){
  const venue=[...catalog.values()].find(entry=>(entry.topic.id===id || entry.scene===id) && entry.topic.rows?.length);
  return venue ? openFree(venue.topic.id,st,save,mode,venue.topic) : openFree(id,st,save,mode);
}

export function hasTopic(group) { return catalog.has(group); }

export function openTopic(group,st,save) {
  const entry=catalog.get(group);
  const {topic,scene}=entry;
  // Keep the same shelf for everyone. Bring the last three choices within
  // reach next time, with no permanent featured topics.
  const recent=st.settings.recentTopics;
  st.settings.recentTopics=[topic.id,...(Array.isArray(recent)?recent:[]).filter(id=>id!==topic.id)].slice(0,3);
  save();
  if(entry.authored) return openFree(topic.id,st,save);

  let progress=progression(topic,st);
  const modal=add(document.body,'dialog','','lex-quiz topic-hub');
  modal.setAttribute('aria-label',topic.title);
  const header=add(modal,'header');
  add(header,'strong',topic.title).prepend(miniature(topic.id));
  const close=add(header,'button','×');
  close.setAttribute('aria-label','Fermer');
  close.onclick=()=>modal.close();
  const body=add(modal,'div','','quiz-body');
  const levels=add(body,'select','','flow-level');
  levels.setAttribute('aria-label','Niveau de pratique');
  for(const [i,title] of ['Libre','1 · Découverte','2 · Pratique','3 · Maîtrise'].entries()) {
    levels.add(new Option(title,String(i)));
  }
  levels.onchange=()=>{
    status.textContent='';
    progress.choose(Number(levels.value));
    save();
    refreshTopicRings(st);
    draw();
  };
  const verbs=topic.items.filter(item=>metadata(item).pos==='Verbe');
  const filters=mountVerbFilters(verbs.length>=3?body:null,topic.items,()=>draw());
  const status=add(body,'p','','topic-status');
  status.setAttribute('role','status');
  const panel=add(body,'div','','topic-panel');

  function draw() {
    panel.replaceChildren();
    const info=progress.info();
    const scope=progress.scope();
    const {level,priority}=scope;
    const filtered=filters.active();
    const cards=filtered ? filters.filter() : scope.cards;
    levels.hidden=filtered;
    if(filtered)add(panel,'small',cards.length?'Tous niveaux · '+cards.length+' verbe'+(cards.length>1?'s':''):'Aucun verbe avec ces filtres.');
    if(!cards.length)return;
    levels.value=String(level);
    const stage=info.stages[(level || info.recommended || 3)-1];
    const summary=add(panel,'details','','topic-progress');
    summary.hidden=filtered;
    add(summary,'summary',stage.mastered+' / '+stage.total+' sans aide · Progrès');
    if (!level) add(summary,'p','En libre, les mots du prochain niveau comptent pour le valider.');
    const goal=Math.ceil(stage.total*(stage.level===1 ? .8 : .85));
    add(summary,'p',stage.earned?'Niveau validé !':'Essaie les '+stage.total+' fiches et retrouve au moins '+goal+' réponses sans indice.');
    if(!stage.earned) {
      add(summary,'p',stage.covered+' / '+stage.total+' fiches essayées.');
      if (stage.level>1) add(summary,'p',stage.days+' / 3 jours de réussite sans aide en mode De mémoire.');
      if (stage.level>info.recommended) add(summary,'p','Valide d’abord le niveau '+info.recommended+'.');
    }
    const actions=add(panel,'div','','topic-actions');
    function attempt(type,item,outcome) {
      if (progress.info().level!==level) return;
      if (progress.record({type,targets:[item],outcome,day:today()})) {
        status.textContent='¡Bravo! Niveau '+stage.level+' validé.';
      }
      save();
      if (modal.open) draw();
      refreshTopicRings(st);
    }
    const mix=add(actions,'button','Mix','topic-mix');
    function launch(mode) {
      if(!filtered)modal.close();
      const pack=filtered ? {...topic,practiceItems:cards,tableTense:filters.state().tense,rows:[],social:[]} : topic;
      const round=openFree(topic.id,st,save,mode,pack);
      if(filtered)round.addEventListener('close',()=>{
        progress=progression(topic,st);
        draw();
        panel.querySelector('.topic-mix')?.focus({preventScroll:true});
      });
    }
    mix.onclick=()=>launch('mix');
    if(!filtered && topic.social?.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2))add(actions,'button','Dialogue','topic-talk').onclick=()=>launch('talk');
    if(!filtered && topic.rows?.length) add(actions,'button','Phrases','topic-phrases').onclick=()=>launch('gap');
    const pool=sprintPool(cards);
    if(pool.length>=4) {
      const quiz=add(actions,'button','Quiz','topic-quiz');
      quiz.onclick=()=>openQuiz({title:topic.title,items:pool},st,save,attempt);
    }
    const recall=add(actions,'button','De mémoire','topic-recall');
    recall.onclick=()=>{
      const pending=cards.filter(c=>priority(c)>0);
      const queue=practiceWords(st,pending.length ? pending : cards).sort((a,b)=>priority(b)-priority(a));
      openRecall(st,save,queue,false,attempt);
    };
    if(pool.length>=4) {
      const ready=sprintPool(cards.filter(c=>sprintReady(st,c)));
      const sprint=add(actions,'button','Sprint','topic-sprint');
      sprint.onclick=()=>openSprint({title:topic.title,items:cards},st,save,
        (item,right)=>attempt('sprint',item,right?'right':'miss'),attempt);
      if(ready.length<4) add(panel,'small','Échauffement Sprint · '+ready.length+' / 4 mots familiers');
    } else {
      add(panel,'small','Quiz et Sprint dès 4 mots distincts.'+(filtered?' Élargis les filtres.':level?' Essaie le niveau Libre.':''));
    }
    if(scene && !filtered) {
      const place=places.find(p=>p.slug===scene);
      const link=add(panel,'a','Phrases et dialogue · '+place.label+' ›','topic-scene');
      link.href='#situations/'+scene;
      link.onclick=()=>modal.close();
    }
    add(panel,'h3',cards.length+' fiches');
    for (const item of cards) {
      const row=add(panel,'details','','topic-word');
      const title=add(row,'summary');
      const copy=add(title,'span','','word-copy');
      add(copy,'b',item.es).lang='es';
      add(copy,'span',item.fr);
      if(progress.weak(item))add(copy,'small','À revoir');
      title.append(eyeButton(st,save,item,wordGroups.includes(group)));
      if(item.example) add(row,'p',item.example).lang='es';
      if(item.translation) add(row,'p',item.translation);
      const tools=add(row,'div');
      tools.append(starButton(item));
      if(hasVoice()) add(tools,'button','Écouter').onclick=()=>speak(item.es,st.settings.rate);
      const table=verbButton(item.es,{tense:filters.state().tense || 'pres'});
      if(!table.disabled) tools.append(table);
    }
  }
  modal.onclose=()=>{
    window.speechSynthesis?.cancel();
    modal.remove();
    document.dispatchEvent(new Event('reviewchange'));
  };
  draw();
  modal.showModal();
  return modal;
}
