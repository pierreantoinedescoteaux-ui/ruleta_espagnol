import { packs } from './free-data.js';
import { expandFrame } from './frames.js';
import { examples } from './free-engine.js';
import { memorySnapshot } from './memory.js';
import { keyFor } from './stars.js';
import { memoryBand, reviewPriority, needsIntro } from './review.js';
import { journeys } from './journey-data.js';
export { journeys };

const byId=id=>journeys.find(j=>j.id===id);
const catalog=id=>packs.find(p=>p.id===id);
const banks=new WeakMap();
function material(pack,name){
  const group=pack.groups.find(g=>g.aim===name);
  if(banks.has(group))return banks.get(group);
  const rows=examples(pack.id).filter(row=>row.aim===name);
  const bank=group.words.map(([fr,es,lemma=es],i)=>({
    fr,es,card:pack.items.find(c=>c.es===lemma),
    forms:group.lines.map((_,k)=>rows[k*group.words.length+i])
  }));
  banks.set(group,bank);
  return bank;
}

// Reuse the bilingual frame engine for agreement, alternate word orders,
// scoring spans and support-word attribution. Each scene has two intents.
const exchanges=new WeakMap();
function combine(pack,stage,a,b,line){
  if(!exchanges.has(stage)){
    exchanges.set(stage,stage.lines.map(([es,fr,alternate],i)=>{
      const [reply,replyFr]=stage.replies[i];
      const support=material(pack,stage.groups[0]).map(word=>({
        es:word.es,card:word.card,fr:stage.forms?.[i]?.[word.es] || word.fr
      }));
      return [...expandFrame(pack,{
        id:pack.id+'.'+stage.groups[0]+'.'+i,role:'answer',aim:stage.title,
        slots:{first:{support},second:stage.groups[1]},target:'second',
        es,fr,reply,replyFr,alternatives:alternate?[alternate]:[]
      })];
    }));
  }
  const row=exchanges.get(stage)[line].find(r=>r.slots.first.es===a.es && r.answer===b.es);
  return {...row,cue:line?stage.follow:stage.cue,pattern:line?stage.tip:stage.pattern};
}

function choosePair(items,st,cycle,now){
  // First round favours untried or weak words. On replay, rotate ties and
  // avoid repeating yesterday's exact pairs before seeing the rest.
  const start=cycle*2%items.length;
  return [...items.slice(start),...items.slice(0,start)]
    .sort((a,b)=>memoryBand(st,a.card,now)-memoryBand(st,b.card,now)).slice(0,2);
}
export function newJourney(st,id,cycle=0,now=Date.now()){
  const route=byId(id),pack=catalog(id);
  const chosen=route.stages.map(s=>s.groups.flatMap(name=>choosePair(material(pack,name),st,cycle,now).map(v=>v.es)));
  const own=new Set(pack.items.map(keyFor));
  const reviews=memorySnapshot(st,now).items.filter(c=>!own.has(keyFor(c)) && !needsIntro(st,c) &&
    memoryBand(st,c,now)===0).sort((a,b)=>reviewPriority(st,b,now)-reviewPriority(st,a,now))
    .slice(0,6).map(keyFor);
  return {id,cycle,chosen,reviews,stage:0,cursor:0,results:[],aided:false};
}

// Rebuild prompts only from catalog entries. No persisted attempts or HTML.
// A removed personal word costs only that review slot.
export function sessionPlan(st,state){
  const route=byId(state?.id);
  if(!route || !Number.isSafeInteger(state.cycle) || state.cycle<0 ||
    !Array.isArray(state.chosen) || state.chosen.length!==route.stages.length ||
    !Array.isArray(state.reviews) || state.reviews.length>6 || !Array.isArray(state.results) ||
    state.reviews.some(k=>typeof k!=='string') || new Set(state.reviews).size!==state.reviews.length ||
    !Number.isInteger(state.stage) || state.stage<0 || state.stage>=route.stages.length ||
    !Number.isInteger(state.cursor) || state.cursor<0)return;
  const pack=catalog(route.id);
  const memory=new Map(state.reviews.length ? memorySnapshot(st).items.map(c=>[keyFor(c),c]) : []);
  const stages=[];
  for(const [i,scene] of route.stages.entries()){
    const keys=state.chosen[i];
    if(!Array.isArray(keys) || new Set(keys).size!==4 || keys.length!==4)return;
    const groups=scene.groups.map(name=>material(pack,name));
    const picks=keys.map((es,n)=>groups[n<2?0:1].find(w=>w.es===es));
    if(picks.some(w=>!w?.card))return;
    const tasks=[];
    for(const key of state.reviews.slice(i*2,i*2+2)){
      const card=memory.get(key);
      tasks.push({type:'recall',card,section:'Rappel',scheduled:true,missing:!card});
    }
    const cards=picks.map(w=>w.card);
    for(const card of cards)tasks.push({type:'recall',card,section:'Mots'});
    // Alternate targets across the two groups. Each second example switches
    // both the sentence frame and the word. Conjugations use their own keys.
    for(const n of [0,2,1,3]){
      const forms=picks[n].forms;
      const row=forms[(state.cycle+n%2)%forms.length];
      const card=pack.items.find(c=>c.es===row.headword);
      tasks.push({type:'full',card,row,section:'Phrases'});
    }
    for(const n of [0,1]){
      const row=combine(pack,scene,picks[n],picks[3-n],(state.cycle+n)%2);
      tasks.push({type:'full',card:cards[3-n],row,section:'Échange'});
    }
    stages.push({scene,tasks,cards});
  }
  const {stage,cursor,results}=state;
  if(results.length>stages.length || (results[stage] || '').length!==cursor ||
    results.some((r,i)=>typeof r!=='string'||!/^[amsru]*$/.test(r) || r.length>stages[i].tasks.length))return;
  return {route,pack,state,stages};
}

export function selectedJourney(st){
  const id=st.settings.sessionId;
  return byId(id) || byId(st.settings.lastGoal?.id) || journeys[0];
}
export function journeyFor(st,id){
  const saved=st.settings.sessions?.[id];
  return saved?.id===id ? sessionPlan(st,saved) : undefined;
}
export function scoreScene(plan,index){
  const result=plan.state.results[index] || '';
  const {tasks}=plan.stages[index];
  return {spoken:tasks.filter((t,i)=>t.type==='full' && result[i]==='r').length,
    recalled:tasks.filter((t,i)=>t.type==='recall' && result[i]==='r').length,
    missed:tasks.filter((t,i)=>result[i]==='m' && !t.missing),skipped:result.split('s').length-1,
    ungraded:result.split('u').length-1,helped:result.split('a').length-1};
}

export function sceneDone(plan,index){
  return plan.state.results[index]?.length===plan.stages[index].tasks.length;
}
export const complete=plan=>!!plan && plan.stages.every((_,i)=>sceneDone(plan,i));
export function nextScene(plan){
  for(let step=1;step<=plan.stages.length;step++){
    const i=(plan.state.stage+step)%plan.stages.length;
    if(!sceneDone(plan,i))return i;
  }
}

// A detour is not a skip. Each visited scene keeps its own result prefix,
// card introduction and help status, even at cursor zero.
export function selectScene(plan,index){
  const {state}=plan;
  if(!Number.isInteger(index) || !plan.stages[index] || index===state.stage)return;
  const bookmarks={...state.bookmarks};
  bookmarks[state.stage]={aided:!!state.aided,previewed:!!state.previewed};
  while(state.results.length<index)state.results.push('');
  state.stage=index;
  state.cursor=state.results[index]?.length || 0;
  state.aided=!!bookmarks[index]?.aided;
  state.previewed=!!bookmarks[index]?.previewed;
  delete bookmarks[index];
  state.bookmarks=bookmarks;
}

// Schedule one fresh combination per scene. Keep the weaker exchange's
// target and pair it with the other familiar detail. Never save free text.
export function queueReturn(plan,i,day){
  if(!sceneDone(plan,i))return;
  const {state}=plan;
  const scores=state.results[i].slice(-2);
  const n=['m','a','u','r'].map(code=>scores.indexOf(code)).find(j=>j>=0);
  if(n===undefined)return;
  const keys=state.chosen[i];
  const item={first:keys[1-n],second:keys[3-n],line:(state.cycle+n)%2,day};
  state.returns={...state.returns,[i]:item};
}

// Also recognize old Rumba checkpoints, whose exchange dates are unknown.
// Do not invent a study date, or requeue already recalled scenes.
export function returnTasks(plan,day,immediate=false){
  const {pack,state,stages}=plan;
  const tasks=[];
  for(const [i,{scene}] of stages.entries()){
    if(!state.returns?.[i])queueReturn(plan,i,'');
    const item=state.returns?.[i];
    if(!item || item.done || typeof item.day!=='string' || ![0,1].includes(item.line))continue;
    if(immediate ? !sceneDone(plan,i) || (!complete(plan) && i!==state.stage) : item.day>=day)continue;
    const [first,second]=scene.groups.map((g,n)=>material(pack,g).find(w=>w.es===(n?item.second:item.first)));
    if(!first || !second)continue;
    const row=combine(pack,scene,first,second,item.line);
    // Only for an open intention. A translation or conjugation exercise
    // still requires its exact person, target form and meaning.
    const details={first:first.es,second:second.es,action:scene.actions?.[second.es]};
    const alternatives=scene.open?.[item.line]?.map(pattern=>pattern
      .replace(/\{(first|second|action)\}/g,(_,slot)=>details[slot])
      .replace(/(^|[.!?] )([¿¡]?)(\p{Ll})/gu,(_,prefix,mark,c)=>prefix+mark+c.toUpperCase()));
    if(alternatives)row.alternatives=[...row.alternatives || [],...alternatives];
    const intent=scene.goals[item.line]+' · '+row.slots.first.fr+' · '+row.slots.second.fr;
    tasks.push({type:'full',card:second.card,row,section:scene.title,intent,item});
  }
  return tasks;
}

export function finishReturn(item,outcome,day){
  if(outcome==='skip')return;
  // A same-day warm-up still leaves the spaced retrieval available.
  if(outcome==='right' && item.day<day)item.done=true;
  item.day=day;
  item.aided=false;
  item.line=1-item.line;
}
