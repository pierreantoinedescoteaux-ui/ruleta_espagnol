import { keyFor } from './stars.js';
import { targetLabel } from './target-kind.js';
import { libraryItems } from './library.js';
import { topics } from './catalog.js';
import { collections } from './taxonomy.js';
import { packs } from './free-data.js';
import { earnDay, today } from './goal-calendar.js';

// Use the map's topic IDs and the same bilingual keys as Mes mots.
// Keep membership separate from the screen or exercise a word came from.
export function subjectId(group,i){
  return packs.find(p=>p.id===group.pack)?.id || 'theme-'+i;
}
export const collectionId=group=>'collection-'+group.id;
export function subjectWords(st,id){
  const own=st.notebook?.cards || [];
  if(id==='mine:')return own;
  const group=topics.find((g,i)=>subjectId(g,i)===id) || collections.find(g=>collectionId(g)===id);
  return group ? libraryItems(group,own) : [];
}
export function goalWord(card){
  const c=card.source || card;
  return !!(c.fr && c.es && !c.base && !c.contextOnly && targetLabel(c)==='Mot');
}
export function alreadyLearned(st,card){
  const k=keyFor(card.source || card),ev=st.evidence?.[k],old=st.wordReview?.[k];
  return !!(ev?.firstWin || ev?.recognized || ev?.recalled || ev?.known || ev?.context>=3 ||
    old?.level || old?.produced || old?.choices);
}
export function wordPool(st,themes){
  const all=new Map();
  for(const id of themes)for(const c of subjectWords(st,id)){
    if(goalWord(c))all.set(keyFor(c.source || c),c);
  }
  return all;
}
export function wordPace(st,plan,day){
  const pool=plan.themes.length ? wordPool(st,plan.themes) : null;
  const wins=Object.keys(st.evidence || {}).filter(k=>st.evidence[k].firstWin===day && (!pool || pool.has(k)));
  const remaining=pool && [...pool.values()].filter(c=>!alreadyLearned(st,c));
  const total=remaining ? Math.min(plan.count,wins.length+remaining.length) : plan.count;
  return {wins,done:wins.length,total,remaining};
}
// Recognition and independent production share a first success. A later
// lapse can reopen practice, never make the same meaning new a second time.
export function firstWord(st,item,result,now){
  if(!['seen','recalled'].includes(result) || alreadyLearned(st,item) || !goalWord(item))return;
  const key=keyFor(item.source || item),date=new Date(now),day=today(date);
  const ev=st.evidence ??= {};
  (ev[key] ??= {}).firstWin=day;
  const plan=st.settings?.learningGoal;
  if(plan?.type!=='words')return;
  const {wins,total}=wordPace(st,plan,day);
  if(total && wins.length>=total && wins.includes(key))earnDay(st,date);
}
