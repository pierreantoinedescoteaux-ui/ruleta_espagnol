import { filterTiles } from './choices.js';
import { subjectId, collectionId } from './goal-words.js';
import { dialogueList } from './topic-study.js';
import { openSubject, unitSwipe, pickDialogue } from './topic-view.js';
import { rememberTopic } from './next-step.js';
import { wordCue } from './word-cue.js';
import { withLibrary, libraryItems } from './library.js';
import { personalUnit, personalGroups } from './notebook.js';
import { wordHints } from './word-hints.js';
import { practicePack, relatedLists, allows, scenes, filteredLines } from './group-practice.js';
import { miniature, topicTitle } from './topic-art.js';
import { mountVerbFilters } from './verb-filters.js';
import { byFrequency, mountFrequency, showRank } from './frequency.js';
import { eyeButton, studyEntry } from './known.js';
// One shelf for the vocabulary sets, places and authored conversations.
// Catalog indices are stable (also used by search and saved navigation).
import { topics } from './catalog.js';
import { packs } from './free-data.js';
import { wordGroups } from './word-building.js';
import { collections, sections, metadata, facets } from './taxonomy.js';
import { progression, levelNames } from './levels.js';
import { topicRing } from './flow-controls.js';
import { openFree, openPlacement } from './free.js';
import { openQuiz } from './quiz.js';
import { openRecall } from './recall.js';
import { openSprint } from './sprint.js';
import { sprintAvailability, sprintMinimum } from './sprint-plan.js';
import { estimatedFromParts, practiceWords, wordStrength } from './review.js';
import { today } from './store.js';
import { starButton } from './stars.js';
import { verbButton } from './verb-sheet.js';
import { ruleButton } from './rules.js';
import { topicRule } from './rule-links.js';
import { hasVoice, speak } from './audio.js';

function groupFor(id,st){
  if(id==='mine:')return personalUnit(st.notebook.cards);
  if(id?.startsWith('mine:'))return personalGroups(st.notebook.cards).find(g=>g.id===id);

  return [...catalog.keys()].find(g=>catalog.get(g).topic.id===id) ||
    facets.find(f=>'facet-'+f.id===id);
}
export function topicEntry(id,st,save){
  const group=groupFor(id,st);
  return group && entryFor(group,st,save);
}

export function openTopicById(id,st,save,view){
  const group=groupFor(id,st);
  if(group)return openTopic(group,st,save,view);
}

function entryFor(group,st,save){
  if(catalog.has(group)){
    const entry=catalog.get(group);
    return {...entry,topic:withLibrary(entry.topic,group,st.notebook.cards)};
  }
  if(facets.includes(group)){
    const topic=practicePack(group,'facet-'+group.id);
    const parent=relatedLists(group)[0];
    if(parent){
      topic.parentTitle=parent.title;
      topic.openParent=()=>openTopic(parent,st,save);
    }
    return {topic:withLibrary(topic,group,st.notebook.cards)};
  }
  if(group.id?.startsWith('mine:'))return {topic:{...practicePack(group,group.id),artId:'theme-0'}};
}
const catalog = new Map(topics.map((group,i) => {
  const pack = packs.find(p=>p.id===group.pack);
  const topic=pack || practicePack(group,subjectId(group,i),scenes[i]);
  const title=topicTitle(topic.id,topic.title);
  return [group, {
    topic:title===topic.title?topic:{...topic,title}, scene:scenes[i],
    authored:!!pack,
  }];
}));
for (const group of collections) catalog.set(group,{
  topic:practicePack(group,collectionId(group))
});

// Only real destinations appear on the map. A collection pointing at
// an authored topic (Courir ensemble → Course à pied) shares its entrance.
export function mapTopics(st){
  const cards=st.notebook.cards;
  const units=[];
  for(const [group,{topic,authored}] of catalog){
    if(!authored && group.pack && topics.some(t=>t.pack===group.pack))continue;
    units.push({id:topic.id,title:topic.title,count:libraryItems(group,cards).length});
  }
  const own=personalUnit(cards);
  if(own)units.push({id:own.id,title:own.title,count:own.items.length});
  return units;
}

function add(parent,tag,text,cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (tag==='button') el.type = 'button';
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}

export function addTopicRing(button,group,st){
  const topic=catalog.get(group)?.topic;
  if(!topic)return;
  button.dataset.ring=topic.id;
  topicRing(button,progression(topic,st).info());
}
export function refreshTopicRings(st) {
  for (const {topic} of catalog.values()) {
    const tiles=document.querySelectorAll('.topic-card[data-free="'+topic.id+'"],[data-ring="'+topic.id+'"]');
    if (!tiles.length) continue;
    const info=progression(topic,st).info();
    for (const tile of tiles) topicRing(tile,info);
  }
}

export function mountTopics(parent,st,save) {
  parent.replaceChildren();
  parent.classList.add('topic-shelf');
  const header=add(parent,'div','','topic-heading');
  add(header,'strong',parent.id==='free-topics'?'Thèmes':'Pratique libre');
  const toggle=add(header,'button','Tout voir');
  toggle.setAttribute('aria-expanded','false');
  const search=add(parent,'input','','tile-search');
  search.type='search';
  search.placeholder='Chercher un thème…';
  search.setAttribute('aria-label','Filtrer les thèmes');
  search.hidden=true;
  const strip=add(parent,'div','','topic-strip');
  const empty=add(parent,'p','Aucun thème trouvé.');
  empty.setAttribute('role','status');
  empty.hidden=true;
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
      search.hidden=false;
      filterTiles(search,strip,empty);
      // The shelf often starts near the bottom edge of a phone.
      header.scrollIntoView({block:'start'});
    } else {
      strip.replaceChildren(...tiles.values());
      search.value='';
      search.hidden=true;
      search.oninput();
    }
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
  const facet=facets.find(f=>'facet-'+f.id===id);
  const group=facet || [...catalog.keys()].find(g=>{
    const entry=catalog.get(g);
    return (entry.topic.id===id || entry.scene===id) && (entry.authored || entry.topic.rows?.length);
  });
  const venue=group && entryFor(group,st,save);
  if(venue && mode==='talk' && dialogueList(venue.topic,progression(venue.topic,st)).length)
    return openTopic(group,st,save,'talk');
  return venue ? openTopic(group,st,save,{plan:{mode,manual:true}}) : openFree(id,st,save,mode);
}

export function hasTopic(group) { return catalog.has(group) || facets.includes(group) || group?.id?.startsWith('mine:'); }

export function openTopic(group,st,save,view='overview') {
  const linked=topicRule(group.title);
  const entry=entryFor(group,st,save);
  const {topic,scene}=entry;
  // From Parler, browsing a menu must not create a unit visit or change the learner's credit.
  if(view?.chooser){
    const pack=scene?{...topic,scene}:topic;
    return pickDialogue(pack,st,progression(pack,st),
      def=>openTopic(group,st,save,{dialogue:def.id,preview:def.preview,back:view.back}),
      ()=>openTopic(group,st,save,'guided'));
  }
  // Keep the same shelf for everyone. Bring the last three choices within
  // reach next time, with no permanent featured topics.
  const recent=st.settings.recentTopics;
  const shelfId=topic.artId || topic.id;
  if(!topic.id.startsWith('mine:') && (!group.field || topic.openParent))st.settings.recentTopics=[shelfId,...(Array.isArray(recent)?recent:[]).filter(id=>id!==shelfId)].slice(0,3);
  save();
  // Aliases such as Courir ensemble resolve to the same topic and bookmark.
  const owner=!entry.authored && group.pack && topics.find(t=>t.pack===group.pack);
  if(owner && group!==owner)return openTopic(owner,st,save,view);
  if(view!=='advanced'){
    const source=scene ? {...entry,topic:{...topic,scene}} : entry;
    return openSubject(source,st,save,{view,visit:target=>openTopic(target,st,save),advanced:()=>openTopic(group,st,save,'advanced'),
      tools:(body,modal)=>mountRelated(body,group,next=>{modal.close();openTopic(next,st,save)})});
  }
  if(entry.authored)return openFree(topic.id,st,save,'mix',null,{manual:true});
  if(scene)return openFree(topic.id,st,save,'mix',{...topic,scene},{manual:true});

  let progress=progression(topic,st);
  const modal=add(document.body,'dialog','','lex-quiz topic-hub');
  modal.setAttribute('aria-label',topic.title);
  const header=add(modal,'header');
  add(header,'strong',topic.title).prepend(miniature(topic.artId || topic.id));
  const close=add(header,'button','×');
  close.setAttribute('aria-label','Fermer');
  close.onclick=()=>modal.close();
  const body=add(modal,'div','','quiz-body');
  if(linked)body.append(ruleButton(st,save,linked,'Pratiquer la règle'));
  mountRelated(body,group,next=>{modal.close();openTopic(next,st,save)});
  const bar=add(body,'div','','topic-filters');
  const levels=add(bar,'select','','flow-level');
  levels.setAttribute('aria-label','Niveau de pratique');
  for(const [i,title] of levelNames.entries()) {
    levels.add(new Option(title,String(i)));
  }
  levels.onchange=()=>{
    status.textContent='';
    progress.explore(Number(levels.value));
    refreshTopicRings(st);
    draw();
  };
  const all=topic.items.concat(topic.extraWords || []);
  const verbs=all.filter(item=>metadata(item).pos==='Verbe');
  const redraw=()=>{draw();body.scrollTop=0};
  const filters=mountVerbFilters(verbs.length>=3?bar:null,all,redraw);
  const frequency=topic.id==='theme-7' && mountFrequency(bar,redraw);
  if(frequency)bar.after(frequency.parentNode.querySelector('small'));
  const status=add(body,'p','','topic-status');
  status.setAttribute('role','status');
  const panel=add(body,'div','','topic-panel');

  function draw() {
    panel.replaceChildren();
    const info=progress.info();
    const scope=progress.scope();
    const {level,priority}=scope;
    const filtered=filters.active() || !!frequency.value;
    const cards=filtered ? byFrequency(filters.filter(),frequency.value) : scope.cards;
    levels.hidden=filtered;
    if(filtered)add(panel,'small',cards.length?'Tous niveaux · '+cards.length+' verbe'+(cards.length>1?'s':''):'Aucun verbe avec ces filtres.');
    if(!cards.length)return;
    levels.value=String(level);
    const stage=info.stages[(level || info.recommended || 3)-1];
    const summary=add(panel,'details','','topic-progress');
    summary.hidden=filtered;
    const heading=add(summary,'summary');
    heading.setAttribute('aria-live','polite');
    const explanation=add(summary,'div');
    // Keep this book, its scroll position and the open explanation intact.
    // Bronze includes prior knowledge. Later levels require local production.
    function showProgress(current){
      const s=current.stages[stage.level-1];
      const bronze=s.level===1;
      heading.textContent=s.mastered+' / '+s.total+(bronze?' fiches acquises':' sans aide');
      explanation.replaceChildren();
      if(!level)add(explanation,'p','En libre, les mots du prochain niveau comptent pour le valider.');
      add(explanation,'p','La coche indique ton estimation. Le score tient aussi compte de tes réponses dans les autres unités.');
      if(bronze)add(explanation,'p','Dès 60 %, un mot sans erreur en attente compte pour le bronze.');
      const goal=Math.ceil(s.total*(bronze ? .8 : .85));
      if(s.earned){add(explanation,'p','Niveau validé !');return}
      add(explanation,'p',bronze?'Objectif : '+goal+' fiches acquises. Essaie aussi les autres fiches.':'Essaie les '+s.total+' fiches et retrouve au moins '+goal+' réponses sans indice.');
      add(explanation,'p',s.covered+' / '+s.total+(bronze?' fiches couvertes.':' fiches essayées.'));
      if(!bronze)add(explanation,'p',s.days+' / 3 jours de réussite sans aide en mode De mémoire.');
      if(s.level>current.recommended)add(explanation,'p','Valide d’abord le niveau '+current.recommended+'.');
    }
    showProgress(info);
    function placed(){
      progress.placement();
      const current=progress.info();
      if(current.level!==level)progress.explore(level);
      showProgress(current);
      save();
    }
    const tenses=filters.values('tense');
    const pack=filtered ? {...topic,practiceItems:cards,tableTense:tenses[0],
      rows:filteredLines(topic,cards,tenses,filters.values('pattern')),social:[]} : topic;
    const test=add(panel,'button','Tester mes acquis','placement-start');
    test.setAttribute('aria-haspopup','dialog');
    test.onclick=()=>{
      const check=openPlacement(pack,st,save,progress,launch);
      check.addEventListener('close',()=>{
        if(modal.open)draw();
        refreshTopicRings(st);
      });
    };
    const actions=add(panel,'div','','topic-actions');
    function attempt(type,item,outcome) {
      if (progress.info().level!==level) return;
      if(type==='words' || type==='recall')rememberTopic(st,pack,type,[]);
      if (progress.record({type,targets:[item],outcome,day:today()})) {
        status.textContent='¡Bravo! Niveau '+stage.level+' validé.';
      }
      save();
      if (modal.open) draw();
      refreshTopicRings(st);
    }
    const mix=add(actions,'button','Mix','topic-mix');
    function launch(mode,selection=pack) {
      if(!filtered)modal.close();
      const round=openFree(topic.id,st,save,mode,selection,{manual:true,level});
      unitSwipe(round);
      if(filtered)round.addEventListener('close',()=>{
        progress=progression(topic,st);
        draw();
        panel.querySelector('.topic-mix')?.focus({preventScroll:true});
      });
    }
    if(filtered && tenses.length)mix.textContent='Infinitifs';
    mix.onclick=()=>launch(filtered && tenses.length?'recall':'mix');
    if(!filtered && allows(topic,cards,'talk',level))add(actions,'button','Dialogue','topic-talk').onclick=()=>launch('talk');
    if(allows(pack,cards,'gap')) add(actions,'button','Phrases','topic-phrases').onclick=()=>launch('gap');
    if(filtered && tenses.length && !pack.rows.length)add(panel,'small','Pas encore de phrase vérifiée pour ce temps.');
    const {pool,ready,available,timed}=sprintAvailability(cards,st);
    if(available) {
      const quiz=add(actions,'button','Quiz','topic-quiz');
      quiz.onclick=()=>openQuiz({title:topic.title,items:pool},st,save,attempt);
    }
    const recall=add(actions,'button','De mémoire','topic-recall');
    recall.onclick=()=>{
      const pending=cards.filter(c=>priority(c)>0);
      const queue=practiceWords(st,pending.length ? pending : cards).sort((a,b)=>priority(b)-priority(a));
      openRecall(st,save,queue,false,attempt);
    };
    if(available) {
      const sprint=add(actions,'button','Sprint','topic-sprint');
      sprint.onclick=()=>openSprint({title:topic.title,items:cards},st,save,
        (item,right)=>attempt('sprint',item,right?'right':'miss'),attempt);
      if(!timed) add(panel,'small','Échauffement Sprint · '+ready.length+' / '+sprintMinimum+' sans aide');
    } else {
      add(panel,'small','Quiz et Sprint dès '+sprintMinimum+' mots distincts.'+(filtered?' Élargis les filtres.':level?' Essaie le niveau Libre.':''));
    }
    if(level && !filtered && topic.extraWords?.length) {
      const more=add(panel,'button','Libre · +'+topic.extraWords.length+' fiches','topic-recall');
      more.onclick=()=>{levels.value='0';levels.onchange();};
    }
    add(panel,'h3',cards.length+' fiches');
    for (const item of cards) {
      const row=add(panel,'details','','topic-word');
      const title=add(row,'summary');
      const copy=add(title,'span','','word-copy');
      const label=add(copy,'b',item.es);
      label.lang='es';
      const gender=wordHints(item,{compact:true});
      if(gender)label.append(gender);
      add(copy,'span',wordCue(item).prompt);
      if(frequency.value)showRank(copy,item);
      const rule=wordGroups.includes(group);
      const score=rule?null:add(copy,'small','','word-score');
      function refresh(){
        if(!score)return;
        const value=wordStrength(st,item);
        const weak=progress.weak(item);
        score.hidden=!value && !weak;
        score.textContent=value+' %'+(estimatedFromParts(st,item,value)?' · estimation':'')+(weak?' · À revoir':'');
        score.classList.toggle('needs-review',weak);
      }
      studyEntry(row,st,save,item,refresh);
      title.append(eyeButton(st,rule?save:placed,item,rule,refresh));
      if(item.example) add(row,'p',item.example).lang='es';
      if(item.translation) add(row,'p',item.translation);
      const tools=add(row,'div');
      tools.append(starButton(item));
      if(hasVoice()) add(tools,'button','Écouter').onclick=()=>speak(item.es,st.settings.rate);
      const table=verbButton(item.es,{card:item,tense:filters.tenseFor(item) || 'pres'});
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

export function mountRelated(parent,group,open){
  const lists=relatedLists(group);
  if(lists.length<2)return;
  const strip=add(parent,'div','','topic-children');
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Sous-thèmes');
  // Keep the active child beside its parent even on a narrow screen.
  const [root,...children]=lists;
  if(group!==root)children.sort((a,b)=>Number(b===group)-Number(a===group));
  for(const [i,list] of [root,...children].entries()){
    const label=i ? list.title : group===list?'Tous':'‹ '+list.title;
    const chip=add(strip,'button',label);
    if(group===list)chip.setAttribute('aria-current','true');
    else chip.onclick=()=>open(list);
  }
}
