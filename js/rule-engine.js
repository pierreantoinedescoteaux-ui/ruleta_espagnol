import {decisionFor} from './grammar-context.js';
import {drillExchange,drillTurn} from './grammar-drills.js';
import {noteRule} from './grammar-memory.js';
// Evidence belongs to one transfer task, independent of vocabulary and XP.
import { checkWord, evidenceFor, reviewPriority } from './review.js';
import { paceBounds, pref, canOfferGrammarBonus } from './learning-policy.js';
import { exchangeFor } from './grammar-use.js';
import { ruleWord } from './rule-words.js';

const safe = id => /^[a-z0-9][a-z0-9-]{0,63}$/.test(id) && !Object.hasOwn(Object.prototype,id);
const record = o => !!o && typeof o==='object' && !Array.isArray(o);
export function validRules(map){
  return record(map) && Object.entries(map).every(([id,entries])=>safe(id) && record(entries) &&
    Object.entries(entries).every(([key,v])=>safe(key) && record(v) &&
      ['tries','guided','solo','written','misses'].every(k=>Number.isSafeInteger(v[k]) && v[k]>=0) &&
      (v.date===undefined || typeof v.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date)) &&
      (v.recent===undefined || Array.isArray(v.recent) && v.recent.length<=12 && v.recent.every(n=>Number.isInteger(n) && n>=0 && n<=4294967295)) &&
      (v.forms===undefined || id==='uses' && key==='mente' && Array.isArray(v.forms) &&
        v.forms.length<=4096 && v.forms.every(f=>typeof f==='string' && /^[a-záéíóúüñ]{1,56}mente$/u.test(f))) &&
      (v.scaffold===undefined || typeof v.scaffold==='boolean') &&
      (v.window===undefined || typeof v.window==='string' && /^[01]{1,5}$/.test(v.window)) &&
      typeof v.weak==='boolean' && Array.isArray(v.days) && v.days.length<=2 &&
      v.days.every(day=>typeof day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(day))));
}

// The reviewed sentence supplies the context for a transformation as well.
// Only blank a unique, exact word. Leave the catalog and progress IDs intact.
export function ruleExercise(item){
  if(item.prompt.includes('___'))return item;
  const hits=[...item.es.matchAll(/\p{L}+/gu)].filter(m=>m[0].toLowerCase()===item.answer);
  if(hits.length!==1)return item;
  const {index}=hits[0];
  return {...item,prompt:item.es.slice(0,index)+'___'+item.es.slice(index+item.answer.length)};
}

// One moving window per pattern, held on its latest independent item so
// the existing validated rule backup stays self-contained. Never use XP.
function history(rows){
  return Object.values(rows || {}).find(row=>row.window)?.window || '';
}
export const adaptiveRule=lesson=>lesson.type==='usage' || lesson.id==='para';

// An exchange is a separate opportunity. Never let it fill in a gap's score,
// extend a retry loop, or interrupt a learner who needs more support.
function allowBonus(settings){
  return canOfferGrammarBonus(settings) && pref(settings,'grammarBonus');
}
export function conversationTask(st,lesson,day){
  const first=exchangeFor(lesson);
  if(!first)return;
  const row=st.ruleProgress?.[lesson.id]?.[first.item.id];
  // The second reply changes the context. Never count it on the same day.
  if(day && row?.solo && !row.weak && row.days.some(d=>d<day))return exchangeFor(lesson,'later');
  return first;
}
export function finalExchange(st,round,independent,day,scope){
  const band=st.settings?.paceBand;
  if(!allowBonus(st.settings) || round.some(t=>t.retry || t.item.partner) || independent.length<2)return;
  const [low]=paceBounds(band);
  if(100*independent.length<low*round.filter(t=>!t.guided).length)return;
  if(scope)return drillExchange(st,round,scope,day);
  const options=[...new Set(independent.filter(adaptiveRule))].map(l=>conversationTask(st,l,day)).filter(Boolean);
  const score=({item,lesson})=>{
    const row=st.ruleProgress?.[lesson.id]?.[item.id];
    return row?.weak?-1:row?.tries || 0;
  };
  return options.filter(({lesson,item})=>{
    const row=st.ruleProgress?.[lesson.id]?.[item.id];
    return !row?.solo || row.weak;
  }).sort((a,b)=>score(a)-score(b))[0];
}
export function grammarTurn(st,task){
  const {item,lesson,guided,retry}=task;
  if(item.partner)return {stage:'exchange',item:{...item,answer:item.es,accept:item.replies}};
  const support=task.mode && task.mode!=='auto'?task.mode:pref(st.settings,'grammarSupport');
  if(!retry && support==='guided')return {stage:'choice',item};
  if(!adaptiveRule(lesson))return {stage:support==='recall'?'recall':'normal',item};
  const rows=st.ruleProgress?.[lesson.id];
  const recent=history(rows);
  const band=st.settings?.paceBand;
  const [low,high]=paceBounds(band);
  const pct=100*recent.replaceAll('0','').length/(recent.length || 1);
  const adapt=band!=='off' && !retry;
  // A successful guided answer always gets a chance to transfer.
  const lastGuided=Object.values(rows || {}).some(row=>row.scaffold);
  // Evidence from another unit can replace the first guided model and
  // accelerate a simple form. Preserve this lesson’s own recent failures.
  const shared=st.ruleProgress?.uses?.[decisionFor(lesson,item)];
  if(adapt && support==='auto' && shared && !rows?.[item.id] &&
    !recent){
    if(shared.weak)return drillTurn(st,{...task,guided:false});
    if(shared.solo && pref(st.settings,'grammarFast'))return drillTurn(st,{...task,guided:false});
  }
  if(support==='auto' && (guided || (adapt && (recent.length===5 && pct<low || recent.length<5 && recent.endsWith('00')) && !lastGuided)))return {stage:'choice',item};
  if(adapt && recent.length>=3 && pct>high && !rows[item.id]?.weak){
    return {stage:'phrase',item:{...item,...item.transfer}};
  }
  return {stage:'recall',item};
}

export function assessRule(item,input,spoken=false) {
  const solutions=[item.answer,...(item.accept||[])];
  if(item.id==='lieux-aller')solutions.push('Mañana voy a Bogotá','Mañana yo voy a Bogotá','Yo voy a Bogotá mañana');
  // Only allow explicit subjects where the verb unambiguously supplies one.
  if(/^(Voy|Vengo|Estoy|Vivo|Salgo|Veo|Trabajo|Espero|Llegué|Pienso|Sueño|Empiezo|Cuento|Necesito|Pagué|Paso) /u.test(item.es))
    solutions.push('yo '+item.es);
  if(item.es.startsWith('Vamos '))solutions.push('nosotros '+item.es,'nosotras '+item.es);
  // Optional articles on an isolated noun must not double the article in a sentence.
  if(item.prompt.includes('___'))solutions.push(item.es);
  const results=solutions.map(es=>checkWord(input,{es}));
  if(results.includes('exact'))return 'exact';
  if(results.includes('accent'))return spoken?'exact':'accent';
  return 'miss';
}

export function registerRule(st,{lesson,item},result,{aided=false,spoken=false,day}) {
  noteRule(st,lesson,item,result==='exact',{day,aided});
  const rows=((st.ruleProgress??={})[lesson.id]??={});
  const v=rows[item.id]??={tries:0,guided:0,solo:0,written:0,misses:0,weak:false,days:[]};
  if(adaptiveRule(lesson)){
    const recent=history(rows);
    for(const row of Object.values(rows)){
      delete row.scaffold;
      if(!aided)delete row.window;
    }
    if(aided)v.scaffold=true;
    else v.window=(recent+(result==='exact'?'1':'0')).slice(-5);
  }
  v.tries++;
  if(result!=='exact'){
    v.weak=true;
    v.misses++;
    return 0;
  }
  if(aided){
    v.guided++;
    return 2;
  }
  v.solo++;
  if(!spoken)v.written++;
  v.weak=false;
  if(v.days.length<2 && !v.days.includes(day))v.days.push(day);
  return 5;
}

export function ruleStats(st,lesson) {
  const rows=st.ruleProgress?.[lesson.id]||{};
  const practiced=lesson.items.filter(i=>rows[i.id]?.tries);
  const active=practiced.filter(i=>rows[i.id].solo && !rows[i.id].weak);
  const weak=practiced.filter(i=>rows[i.id].weak).length+(allowBonus(st.settings)?['-dialogo','-rappel'].filter(key=>rows[lesson.id+key]?.weak).length:0);
  const bases=new Set(active.map(i=>i.base || i.id));
  const days=new Set(active.flatMap(i=>rows[i.id].days));
  const applies=bases.size>=2 && active.some(i=>i.kind==='regular');
  const boundary=active.some(i=>i.kind==='limit');
  const retained=!adaptiveRule(lesson) || (!weak && active.length>=4);
  const level=applies && boundary && days.size>=2 && retained ? 3 : applies ? 2 : practiced.length ? 1 : 0;
  return {level,weak,practiced:practiced.length,active:active.length,boundary};
}

export function shuffled(values,rand=Math.random){
  const copy=values.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

// Alternate the *meaning* of a contrast. Singular and plural locations
// use the same construction. So do two ongoing actions with different verbs.
function contrast(lesson,item){
  if(lesson.type==='construction')return item.kind;
  if(['contrast','usage'].includes(lesson.type))return item.answer==='están'?'está':item.answer;
}
function prefer(pool,test){
  const matches=pool.filter(test);
  return matches.length ? matches : pool;
}

// Introduce each pattern once. Prefer an untouched example after the model,
// vary the decision on the next turn and revisit mistakes without the model.
export function ruleRound(st,lesson,rand=Math.random,size=5) {
  const rows=st.ruleProgress?.[lesson.id]||{};
  const stats=ruleStats(st,lesson);
  const attempts=i=>rows[i.id]?.tries||0;
  const items=shuffled(lesson.items,rand).sort((a,b)=>attempts(a)-attempts(b));
  const order=[];
  const boundary=lesson.type==='construction' ? 1 : size===5 ? 3 : 2;
  while(order.length<size && items.length){
    const index=order.length;
    let pool=prefer(items,i=>!i.base || !order.some(t=>t.item.base===i.base));
    if(!index){
      pool=prefer(pool,i=>rows[i.id]?.weak);
      if(adaptiveRule(lesson))pool=prefer(pool,i=>st.ruleProgress?.uses?.[decisionFor(lesson,i)]?.weak);
    }
    const least=attempts(pool[0]);
    pool=pool.filter(i=>attempts(i)===least);
    const kind=index===boundary && !order.some(t=>t.item.kind==='limit')?'limit':'regular';
    pool=prefer(pool,i=>i.kind===kind);
    const prior=order.map(t=>contrast(lesson,t.item));
    pool=prefer(pool,i=>!prior.includes(contrast(lesson,i)));
    if(index)pool=prefer(pool,i=>contrast(lesson,i)!==prior.at(-1));
    const item=pool[0];
    const guided=!index && (lesson.type==='usage' ? !stats.practiced :
      !stats.active && !rows[item.id]?.weak);
    items.splice(items.indexOf(item),1);
    order.push({lesson,item,guided:pref(st.settings,'grammarSupport')==='recall'?false:guided});
  }
  return order;
}

export function mixedRound(st,lessons,rand=Math.random){
  const ready=lessons.filter(l=>ruleStats(st,l).level>=2);
  if(ready.length<2)return [];
  const queues=shuffled(ready,rand).map(l=>ruleRound(st,l,rand).sort((a,b)=>{
    const score=t=>{
      const record=st.ruleProgress[l.id][t.item.id];
      return record?.weak ? -1 : record?.solo || 0;
    };
    return score(a)-score(b);
  }));
  const out=[];
  for(let i=0;i<5;i++)out.push(queues[i%queues.length].shift());
  return out;
}

// Both forms must already be reviewed. Suggestions are scoped to the
// selected cards and never grant evidence to a related form.
export function suggestedRelative(st,lesson,links,scope){
  if(ruleStats(st,lesson).level<2)return;
  const visible=new Set(scope);
  for(const [base,target] of links){
    const known=evidenceFor(st,base);
    const next=evidenceFor(st,target);
    if(visible.has(target) && (known.recalled || known.known) && !known.missed &&
        !next.shown && !next.known)return target;
  }
}

// The two entry points are views over individual lesson records. Keep a
// light transfer check for productive patterns and more turns for contrasts.
export const ruleGroups=[
  {id:'usage',title:'Grammaire en phrase',types:['usage','contrast'],size:8},
  {id:'tricks',title:'Astuces',types:['bridge','derive'],size:5},
  {id:'context',title:'Choisir en contexte',types:['construction','contrast'],size:8}
];
export function groupRound(st,lessons,group,rand=Math.random){
  const ranked=shuffled(lessons.filter(l=>group.id==='usage'?adaptiveRule(l):group.types.includes(l.type)),rand).map(lesson=>{
    const s=ruleStats(st,lesson);
    const attempts=lesson.items.reduce((n,i)=>n+(st.ruleProgress?.[lesson.id]?.[i.id]?.tries||0),0);
    return {lesson,attempts,priority:s.weak ? -1 : s.level*10+s.practiced};
  });
  if(!ranked.length)return [];
  const leastPlayed=(a,b)=>a.attempts-b.attempts;
  ranked.sort((a,b)=>a.priority-b.priority || leastPlayed(a,b));
  // Reserve at least two turns per pattern. Keep the highest priority
  // lesson and rotate the others so repeated misses cannot hide new ones.
  const capacity=Math.max(1,group.id==='usage'?3:Math.floor(group.size/2));
  const selected=ranked.length<=capacity ? ranked :
    [ranked[0],...ranked.slice(1).sort(leastPlayed).slice(0,capacity-1)];
  const queues=selected.map(({lesson},i)=>ruleRound(st,lesson,rand,
    Math.floor(group.size/selected.length)+Number(i<group.size%selected.length)));
  // Practise a second example while the pattern is fresh, then revisit it
  // after a different rule. A focused sheet draws from the same rotation.
  return queues.flatMap(q=>q.splice(0,2)).concat(queues.flat());
}

// A failed transformation can guide the next *selection* of words, never
// its grade. Retain the exact underlying sense and skip proven words.
export function ruleVocabulary(st,tasks){
  const cards=[],focus=new Set();
  for(const {lesson,item} of tasks){
    const row=st.ruleProgress?.[lesson.id]?.[item.id];
    const card=ruleWord(lesson,item);
    if(!card || cards.includes(card))continue;
    const e=evidenceFor(st,card);
    if(!e.missed && (e.recalled || e.known))continue;
    if(row?.weak)focus.add(card);
    cards.push(card);
  }
  // Keep the existing review order inside each tier.
  const priority=card=>reviewPriority(st,card)+(focus.has(card)?10:0);
  return {cards,focus,priority};
}

// A different real verb in the right construction can be a vocabulary
// confusion. Do not infer proficiency from an incorrect answer.
export function otherBase(task,input,catalog){
  const {lesson,item}=task;
  if(lesson.type!=='construction' || !item.base)return;
  return catalog.find(c=>c.base && c.base!==item.base && c.kind===item.kind &&
    (checkWord(input,{es:c.answer})==='exact' ||
      checkWord(input,{es:item.prompt.replace('___',c.answer)})==='exact'));
}

// A known pattern with a live mistake outranks a new one. Rotate on
// first success, with the rule book as an explicit way to choose a lesson.
export function nextRule(st,lessons){
  return lessons.map(lesson=>({lesson,...ruleStats(st,lesson)})).sort((a,b)=>
    b.weak-a.weak || a.level-b.level || a.practiced-b.practiced)[0];
}
