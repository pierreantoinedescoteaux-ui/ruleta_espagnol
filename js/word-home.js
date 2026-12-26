import { shell, openExpress } from './free.js';
import { newTargets } from './guided-pass.js';
import { openTopicById, topicEntry } from './topics.js';
import { unitPath } from './unit-path.js';
import { progression } from './levels.js';
import { tagFeedback } from './feedback.js';

// Use the same order and bilingual IDs as the path. One discovery round
// stays on one shelf, starting at its first tier that still has new words.
export function wordShelves(st){
  return unitPath(st).filter(u=>u.kind==='topic').map(({id,title})=>{
    const {topic}=topicEntry(id,st);
    const available=newTargets(st,topic.items);
    const progress=progression(topic,st);
    const rank=c=>progress.rankOf?.(c) || 1;
    const tier=available.reduce((n,c)=>Math.min(n,rank(c)),4);
    return {id,title,tier,fresh:available.filter(c=>rank(c)===tier)};
  });
}

export function openWordHome(st,save,memory){
  const {dialog,body}=shell('Mots','word-home');
  const rows=wordShelves(st);
  const pick=rows.find(r=>r.fresh.length);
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
    <button class="word-library">Voir le lexique <span aria-hidden="true">›</span></button>`;
  const get=sel=>body.querySelector(sel);
  const select=get('select');
  for(const row of rows)select.add(new Option(row.title,row.id));
  if(pick)select.value=pick.id;
  const chosen=()=>rows[select.selectedIndex];
  const fast=get('.word-fast'),recall=get('.word-recall');
  select.onchange=()=>{
    const {id,fresh}=chosen();
    tagFeedback(dialog,{topic:id,mode:'words'});
    fast.disabled=recall.disabled=!fresh.length;
    fast.textContent=fresh.length?'Quiz · nouveaux mots':'Aucun nouveau mot';
    get('.word-hint').textContent=fresh.length
      ? 'Parcours guidé · quiz → rappel → dialogue si disponible.'
      : 'Le parcours reste accessible pour ce thème.';
  };
  select.onchange();
  const open=fn=>()=>{dialog.close();fn(chosen())};
  fast.onclick=open(row=>openExpress(row.fresh,'words',st,save));
  recall.onclick=open(row=>openExpress(row.fresh,'recall',st,save));
  get('.word-guided').onclick=open(row=>openTopicById(row.id,st,save,'guided'));
  get('.word-review').onclick=open(()=>memory.review());
  get('.word-library').onclick=open(()=>memory.openWords());
  dialog.showModal();
  return dialog;
}
