// One pointer to an attempted activity. Resolve it against today's catalog,
// never persisted titles, URLs, callbacks or a stored learner response.
import { flowModes, allows } from './group-practice.js';
import { eligibleWord,readPass,selectBatch } from './guided-pass.js';
import { progression } from './levels.js';
import { keyFor } from './stars.js';
import { evidenceFor, reviewDate } from './review.js';
import { lessons } from './rule-data.js';
import { drillGroup } from './grammar-drills.js';
import { ruleGroups } from './rule-engine.js';

// Early guided passes used the ordinary topic bookmark for their dialogue.
// Recover them even if a later manual exercise changed that one pointer.
function guidedGoal(settings,id){
  const stored=settings.topicBookmarks?.[id];
  const goal=stored?.id===id?stored:settings.lastGoal?.id===id?settings.lastGoal:null;
  if(goal?.kind==='topic' && goal.guided===true)return goal;
  const pass=settings.activePasses?.[id];
  const mode=settings.sceneBookmarks?.[id]?.kind==='pass' ? 'talk' :
    Array.isArray(pass?.cards) && pass.cards.length && ['words','recall'].includes(pass.mode) ? pass.mode : null;
  if(mode)return {kind:'topic',id,mode,guided:true,selection:[]};
}

export function rememberTopic(st,pack,mode,selection,guided=false,linear){
  // A review, filtered list or placement detour must not overwrite the
  // original goal or silently reopen an unfiltered list.
  if(pack.reviewOnly || pack.practiceItems || pack.id.startsWith('mine:'))return;
  const {settings}=st;
  if(!guided){
    if(guidedGoal(settings,pack.id))return;
    // Keep an exploratory conversation as a fallback only in the learner's
    // current tier. A visit to a later level is not a request to move there.
    const scene=mode==='talk' && settings.manualScenes?.[pack.id];
    if(scene && scene.level!==(progression(pack,st).info().level || 3))return;
  }
  const goal={kind:'topic',id:pack.id,mode,...(typeof linear==='boolean'?{linear}:{}),...(guided?{guided:true}:{}),selection:mode==='mix'?[...selection]:[]};
  settings.topicBookmarks={...settings.topicBookmarks,[pack.id]:goal};
  const home=settings.lastGoal;
  if(guided || home?.kind!=='topic' || !guidedGoal(settings,home.id))settings.lastGoal=goal;
}

export function topicPlan(st,entry,goal){
  if(!entry)return;
  const {topic,authored}=entry;
  goal=guidedGoal(st.settings,topic.id) || goal;
  if(!goal)return;
  const {cards,level}=progression(topic,st).scope();
  if(!cards.length)return;
  const available=m=>typeof m==='string' && Object.hasOwn(flowModes,m) && (authored || allows(topic,cards,m,level));
  const mode=available(goal.mode)?goal.mode:'mix';
  const selected=mode==='mix' && Array.isArray(goal.selection)
    ? [...new Set(goal.selection.filter(m=>typeof m==='string' && m!=='mix' && available(m)))] : [];
  // Old saved named dialogues live in sceneBookmarks. Only new manual
  // conversations have an independent draft in manualScenes.
  const manual=mode==='talk' && st.settings.manualScenes?.[topic.id];
  if(manual && !goal.guided && manual.level!==(level || 3))
    return {topic,authored,mode:'words',selected:[],guided:true};
  return {topic,authored,mode,selected,...(typeof goal.linear==='boolean'?{linear:goal.linear}:{}),...(goal.guided===true ? {guided:true} : manual?{manual:true}:{})};
}

// Home promises something playable. Use the same pool as the guided round,
// including a pass still waiting for an answer. Looking ahead must never
// award Bronze or consume a real draw.
export function homeTopicPlan(st,entry,goal){
  const plan=topicPlan(st,entry,goal);
  if(!plan?.guided || !['words','recall'].includes(plan.mode))return plan;
  const {topic,mode}=plan;
  const progress=progression(topic,st);
  const saved=st.settings.activePasses?.[topic.id];
  if(saved)progress.resumePass(saved.level);
  else{
    const {level,stages}=progress.info();
    if(level===1 && stages[0].ready)progress.explore(2);
  }
  const scope=progress.scope();
  const pass=readPass(st,topic.id,scope,mode);
  if(pass && (pass.rolling || pass.cursor===pass.cards.length ||
    pass.cards.slice(pass.cursor).some(c=>eligibleWord(st,c,mode))))return plan;
  for(const stage of [mode,mode==='words'?'recall':'words']){
    if(selectBatch(st,scope,{onlyReview:stage==='recall',random:()=>0}).length)return {...plan,mode:stage};
  }
}

export function rulePlan(goal){
  if(goal?.kind!=='rules')return;
  if(goal.mixed===true)return {title:'Règles mélangées'};
  const lesson=lessons.find(l=>l.id===goal.lesson);
  if(lesson)return {lesson,title:lesson.short || lesson.title};
  const group=ruleGroups.find(g=>g.id===goal.group) || drillGroup(goal.group);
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
    const due=reviewDate(st,card);
    if(due==null || due>now || due>=earliest || row?.missed || evidenceFor(st,card).missed)continue;
    best=card;
    earliest=due;
  }
  return best;
}
