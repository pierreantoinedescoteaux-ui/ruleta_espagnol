// One pointer to an attempted activity. Resolve it against today's catalog,
// never persisted titles, URLs, callbacks or a stored learner response.
import { flowModes, allows } from './group-practice.js';
import { progression } from './levels.js';
import { keyFor } from './stars.js';
import { evidenceFor } from './review.js';
import { lessons } from './rule-data.js';
import { ruleGroups } from './rule-engine.js';

export function rememberTopic(st,pack,mode,selection){
  // A review, filtered list or placement detour must not overwrite the
  // original goal or silently reopen an unfiltered list.
  if(pack.reviewOnly || pack.practiceItems || pack.id.startsWith('mine:'))return;
  st.settings.lastGoal={kind:'topic',id:pack.id,mode,selection:mode==='mix'?[...selection]:[]};
}

export function topicPlan(st,entry,goal){
  if(!entry)return;
  const {topic,authored}=entry;
  const {cards}=progression(topic,st).scope();
  if(!cards.length)return;
  const available=m=>typeof m==='string' && Object.hasOwn(flowModes,m) && (authored || allows(topic,cards,m));
  const mode=available(goal.mode)?goal.mode:'mix';
  const selected=mode==='mix' && Array.isArray(goal.selection)
    ? [...new Set(goal.selection.filter(m=>typeof m==='string' && m!=='mix' && available(m)))] : [];
  return {topic,authored,mode,selected};
}

export function rulePlan(goal){
  if(goal?.kind!=='rules')return;
  if(goal.mixed===true)return {title:'Règles mélangées'};
  const lesson=lessons.find(l=>l.id===goal.lesson);
  if(lesson)return {lesson,title:lesson.short || lesson.title};
  const group=ruleGroups.find(g=>g.id===goal.group);
  if(group)return {group,title:group.title};
}

// Take a small number of scheduled reviews from the same eligible pool.
// Only practice targets with real dated evidence count. Favourites alone
// and unrelated items from Mémoire never displace the chosen activity.
export function dueTarget(st,cards,used,now=Date.now()){
  let best,earliest=Infinity;
  for(const card of cards){
    if(used.has(card))continue;
    const row=st.wordReview?.[keyFor(card)];
    if(!row || row.due>now || row.due>=earliest || row.missed || evidenceFor(st,card).missed)continue;
    best=card;
    earliest=row.due;
  }
  return best;
}
