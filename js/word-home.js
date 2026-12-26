import { shell, openExpress } from './free.js';
import { newTargets } from './guided-pass.js';
import { openTopicById, topicEntry } from './topics.js';
import { unitPath, chapters } from './unit-path.js';
import { progression } from './levels.js';
import { dialogueList } from './topic-study.js';
import { topicArt } from './topic-art.js';
import { tagFeedback } from './feedback.js';

// Use the same order and bilingual IDs as the path. One discovery round
// stays on one shelf, starting at its first tier that still has new words.
export function wordShelves(st){
  return unitPath(st).filter(u=>u.kind==='topic').map(({id,title,city})=>{
    const {topic}=topicEntry(id,st);
    const available=newTargets(st,topic.items);
    const progress=progression(topic,st);
    const rank=c=>progress.rankOf?.(c) || 1;
    const tier=available.reduce((n,c)=>Math.min(n,rank(c)),4);
    return {id,title,city,tier,fresh:available.filter(c=>rank(c)===tier)};
  });
}

// Reuse each subject’s actual picker. Empty and vocabulary-only topics
// never get a speculative conversation button.
export function conversationShelves(st){
  const rows=[];
  for(const unit of unitPath(st)){
    if(unit.kind!=='topic')continue;
    const {topic}=topicEntry(unit.id,st);
    const defs=dialogueList(topic,progression(topic,st));
    if(defs.length)rows.push({...unit,count:defs.length,art:topicArt(topic.artId || unit.id)});
  }
  const recent=st.settings.recentTopics;
  const rank=r=>Array.isArray(recent) && recent.includes(r.id)?recent.indexOf(r.id):Infinity;
  return rows.sort((a,b)=>rank(a)-rank(b));
}
export function conversationMenu(host,rows,open){
  host.replaceChildren();
  for(const row of rows){
    const button=document.createElement('button');
    const image=document.createElement('img');
    image.alt='';
    image.src=row.art;
    button.dataset.say=row.id;
    button.append(image,document.createTextNode(row.title));
    button.onclick=()=>open(row.id);
    host.append(button);
  }
}

// Introduce the foundations of a new topic before expanding advanced
// vocabulary on a shelf already visited. Explicit choices always win.
export function firstShelf(rows){
  return rows.filter(r=>r.fresh.length).sort((a,b)=>a.tier-b.tier)[0];
}

export function openWordHome(st,save,memory){
  const {dialog,body}=shell('Mots','word-home');
  const rows=wordShelves(st);
  const suggested=firstShelf(rows);
  const recent=rows.find(row=>row.id===st.settings.wordTheme);
  const pick=recent?.fresh.length?recent:suggested || recent;
  body.innerHTML=`
    <section class="word-theme">
      <label for="word-unit">Thème</label>
      <select id="word-unit"></select>
      <button class="quiz-next word-fast">Apprendre vite</button>
      <div class="word-routes">
        <button class="word-recall">De mémoire</button>
        <button class="word-guided">Parcours guidé</button>
      </div>
      <small class="word-hint"></small>
    </section>
    <button class="word-review">Réviser mes mots</button>
    <button class="word-infinitives">Sens des verbes <span>›</span></button>
    <button class="word-library">Voir le lexique <span aria-hidden="true">›</span></button>`;
  const get=sel=>body.querySelector(sel);
  const select=get('select');
  for(const [i,title] of chapters.entries()){
    const group=document.createElement('optgroup');
    group.label=title;
    for(const row of rows.filter(r=>r.city===i).sort((a,b)=>a.title.localeCompare(b.title,'fr'))){
      group.append(new Option(row.title,row.id));
    }
    if(group.childElementCount)select.append(group);
  }
  if(pick)select.value=pick.id;
  const chosen=()=>rows.find(row=>row.id===select.value);
  const fast=get('.word-fast'),recall=get('.word-recall');
  select.onchange=event=>{
    const {id,fresh}=chosen();
    if(event){st.settings.wordTheme=id;save()}
    tagFeedback(dialog,{topic:id,mode:'words'});
    fast.disabled=recall.disabled=!fresh.length;
    fast.textContent=fresh.length?'Quiz · nouveaux mots':'Aucun nouveau mot';
    get('.word-hint').textContent=fresh.length
      ? 'Parcours guidé · quiz → rappel → dialogue si disponible.'
      : 'Le parcours reste accessible pour ce thème.';
  };
  select.onchange();
  const back=()=>openWordHome(st,save,memory);
  const open=fn=>()=>{const row=chosen();dialog.close();fn(row)};
  function source(row){
    const {topic}=topicEntry(row.id,st);
    return {id:row.id,title:row.title,back,talk:dialogueList(topic,progression(topic,st)).length>0};
  }
  fast.onclick=open(row=>openExpress(row.fresh,'words',st,save,source(row)));
  recall.onclick=open(row=>openExpress(row.fresh,'recall',st,save,source(row)));
  get('.word-guided').onclick=open(row=>openTopicById(row.id,st,save,'guided'));
  get('.word-review').onclick=open(()=>memory.review(back));
  get('.word-infinitives').onclick=open(()=>memory.reviewVerbs(back));
  get('.word-library').onclick=open(()=>memory.openWords({back}));
  dialog.showModal();
  return dialog;
}
