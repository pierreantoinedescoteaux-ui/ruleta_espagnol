import { unitFrame, removeFrame } from './medallion.js';
import { tagFeedback } from './feedback.js';
import { verbButton, verbPage, tableExample, familyTable, regularRules, regularModels as models } from './verb-sheet.js';
export { regularColumns } from './verb-sheet.js';
import { attemptsForm, readyForFrench } from './roulette-recall.js';
import { editVerbStart } from './verb-start.js';
import { showWall } from './verb-wall.js';
import { SUBJECTS, TENSES } from './verbs.js';
import { roster,catalogVerbs } from './verb-roster.js';
import { verbProgress, formPattern as pattern } from './verb-progress.js';
import { family } from './conjugate.js';
import { save, weakItems, itemKey } from './store.js';
import { roundLength } from './rounds.js';
import { reviewMix } from './practice-plan.js';

export const focus = {
  pres:['Présent','Pour « je », remplace -ar, -er ou -ir par -o.','hablar','je parle'],
  pret:['Passé terminé','Pour « je », ajoute -é au radical des verbes en -ar, ou -í pour -er et -ir.','hablar','j’ai parlé'],
  irA:['Futur proche','Conjugue ir au présent et garde a devant l’infinitif.','comer','je vais manger'],
  impf:['Imparfait','Pour une habitude passée, repère -aba avec -ar et -ía avec -er ou -ir.','hablar','je parlais'],
  cond:['Conditionnel','Ajoute -ía, -ías, -ía, -íamos ou -ían à l’infinitif. Les verbes comme tener utilisent le radical du futur.','viajar','je voyagerais'],
  fut:['Futur simple','Garde l’infinitif et ajoute -é, -ás, -á, -emos ou -án.','vivir','je vivrai'],
};

// A focused drill has its own family filters. The roulette's 20/40
// and notebook-only settings must not hide a relevant missed form.
const drillVerbs = st => st ? [...roster(st).all.values()] : catalogVerbs;

function select(verbs, tense, irregular, ending='all') {
  return verbs.filter(v => (ending==='all' || family(v)===ending) && pattern(v,tense).irregular===irregular);
}

export function focusPool(tense, irregular, ending='all', st) {
  return select(drillVerbs(st),tense,irregular,ending);
}

const labels={pres:'Présent',pret:'Passé',irA:'Futur proche',impf:'Imparfait',fut:'Futur',cond:'Conditionnel'};
const tenses=Object.keys(TENSES);
const irregularTenses=tenses.filter(t=>t!=='irA');

export function skillBoard(st,read=verbProgress(st)) {
  const cells=new Map();
  // A personal shortcut only affects suggestions. Never infer scores,
  // readiness, medals, lexicon knowledge or due dates from a declaration.
  const marks=st?.settings?.familiarSkills;
  const familiar=new Set(Array.isArray(marks)?marks:[]);
  const add=cell=>{
    if(familiar.has(cell.id)){
      cell.familiar=true;
      cell.skipIntro=!cell.weak;
    }
    cells.set(cell.id,cell);
  };
  for (const tense of tenses) for (const inf of Object.values(models)) add(read(inf,tense));
  for (const v of drillVerbs(st)) for (const tense of irregularTenses) {
    if (pattern(v,tense).irregular) add({...read(v.inf,tense),card:v});
  }
  // A later correct "cantas" can establish transfer but cannot repair
  // "hablas". Keep the exact key even for a regular person of tener.
  if(familiar.size){
    for(const {v,tense,f,record} of seenForms(st)){
      if(record.g===3)continue;
      const cell=cells.get(read(v.inf,tense,f)?.id);
      if(!cell?.familiar || (cell.repair && cell.repair.grade<=record.g))continue;
      cell.skipIntro=false;
      cell.repair={inf:v.inf,tense,f,grade:record.g};
    }
  }
  return cells;
}

const regularIds=tense=>Object.keys(models).map(ending=>'-'+ending+'|'+tense);
const path=['pres','pret','irA'];
const frenchProbeRank=1.7;

export function regularPlan(selection,assessment=false,ending='all') {
  const requested=new Set(Array.isArray(selection) ? selection : [selection]);
  const selected=tenses.filter(t=>requested.has(t));
  if(!selected.length || (ending!=='all' && !Object.hasOwn(models,ending)))throw new RangeError('Sélection de verbes invalide');
  if(assessment && (selected.length!==1 || ending!=='all'))throw new RangeError('Le test couvre les trois familles à un seul temps.');
  const [tense]=selected;
  const skills=selected.flatMap(t=>ending==='all' ? regularIds(t) : ['-'+ending+'|'+t]);
  const title=assessment ? 'Test' : ending==='all' ? 'Tous les réguliers' : '-'+ending.toUpperCase();
  return {tense,ending,irregular:false,skills,assessment,
    title:title+' · '+(selected.length===1 ? focus[tense][0] : selected.length+' temps')};
}

// Only an ordinary, complete regular round can share the tense picker.
// A bookmark, a partial placement or a specific verb must keep its own start.
export function regularShortcut(plan) {
  if (!plan || plan.round || plan.resume || plan.reviewAll || plan.assessment || plan.focusInf ||
      plan.irregular || plan.target || plan.ending!=='all' || !tenses.includes(plan.tense)) return;
  const ids=regularIds(plan.tense);
  if (plan.skills?.length===ids.length && ids.every(id=>plan.skills.includes(id))) return plan.tense;
}

// The test can move the learner on without changing what "retained" means.
// A previous 14/15 remains useful even after a reload or a backup import.
function unfinished(board,tense){
  const cells=regularIds(tense).map(id=>board.get(id));
  const remaining=cells.filter(c=>!c.skipIntro);
  return remaining.some(c=>!c.ready || c.repair || (c.familiar && c.weak)) ||
    remaining.reduce((n,c)=>n+c.recalled,0)<5*remaining.length-1;
}
export function suggestedTense(board) {
  return path.find(tense=>unfinished(board,tense)) || path[0];
}

// Apply preferences only to automatic offers. An explicit tap on a
// family, a test or a review still uses exactly the requested selection.
function offer(plan,board){
  if(!plan?.skills || plan.assessment)return plan;
  const keep=plan.skills.filter(id=>!board.get(id)?.skipIntro);
  if(keep.length===plan.skills.length)return plan;
  if(!keep.length)return;
  const groups=new Map();
  for(const id of keep){
    const c=board.get(id);
    if(!groups.has(c.tense))groups.set(c.tense,[]);
    groups.get(c.tense).push(c.irregular?c.inf:'-'+c.ending.toUpperCase());
  }
  const title=[...groups].map(([t,labels])=>labels.join(' / ')+' · '+focus[t][0]).join(' · ');
  return {...plan,skills:keep,title};
}

function autoLesson(st,board){
  const next=path.find(tense=>unfinished(board,tense));
  if(next)return offer(regularPlan(next),board);
  const pending=[...board.values()].filter(c=>c.irregular && !c.skipIntro && (!c.ready || c.weak || c.repair));
  const exception=pending.find(c=>c.tense==='pres');
  if(exception)return verbPlan(st,exception.inf,exception.tense);
  const advanced=tenses.find(tense=>unfinished(board,tense));
  if(advanced)return offer(regularPlan(advanced),board);
  if(pending.length)return verbPlan(st,pending[0].inf,pending[0].tense);
  return reviewPlan(st) || regularPlan('pres',true);
}

// The result screen remembers the next lesson after a successful round.
// Without that bookmark, follow the core sequence, then the exceptions.
export function continueDrill(st,board=skillBoard(st)){
  const goal=st.settings.lastGoal;
  if(goal?.kind==='drill' && !goal.round && !goal.assessment && !goal.reviewAll &&
      Array.isArray(goal.skills) && goal.skills.length && goal.skills.every(id=>board.has(id)) &&
      tenses.includes(goal.tense) && ['ar','er','ir','all'].includes(goal.ending) &&
      (!goal.focusInf || roster(st).all.has(goal.focusInf)) && typeof goal.title==='string'){
    const {tense,ending,irregular,skills,focusInf,title}=goal;
    const planned=offer({tense,ending,irregular,skills,focusInf,title},board);
    if(planned)return planned;
  }
  return autoLesson(st,board);
}

export function verbPlan(st,inf,tense) {
  const v=roster(st).all.get(inf);
  if(!v || !tenses.includes(tense))return;
  const ending=family(v), irregular=pattern(v,tense).irregular;
  return {tense,ending,irregular,focusInf:inf,skills:[(irregular?inf:'-'+ending)+'|'+tense],
    title:inf+' · '+focus[tense][0]};
}

export function nextDrill(st,plan) {
  if(plan.resume || plan.reviewAll || !plan.skills?.length)return;
  const board=skillBoard(st);
  // Bypass a whole marked tense on the same route before changing verbs.
  // afterLesson only returns unmarked candidates outside the core sequence.
  let current=plan;
  for(let i=0;i<path.length;i++){
    const next=afterLesson(st,current,board);
    if(!next)return;
    const target=offer(next,board);
    if(target)return target;
    current=next;
  }
}

function afterLesson(st,plan,board){
  const cells=plan.skills.map(id=>board.get(id)).filter(Boolean);
  if(!cells.length)return;
  const first=cells[0], next=path[path.indexOf(first.tense)+1];
  if(next && path.includes(first.tense) && cells.every(c=>c.tense===first.tense)){
    if(plan.focusInf || (cells.length===1 && first.irregular))
      return verbPlan(st,plan.focusInf || first.inf,next);
    if(cells.every(c=>!c.irregular)){
      if(cells.length===3)return regularPlan(next);
      const ending=cells.length===1 ? first.ending : 'all';
      return {tense:next,ending,irregular:false,skills:cells.map(c=>'-'+c.ending+'|'+next),
        title:cells.map(c=>'-'+c.ending.toUpperCase()).join(' · ')+' · '+focus[next][0]};
    }
  }
  // After the core sequence, prefer a different verb that still needs work.
  const candidates=[...board.values()].filter(c=>c.irregular && !c.skipIntro && c.tense==='pres' &&
    c.inf!==plan.focusInf && !cells.some(current=>current.inf===c.inf));
  candidates.sort((a,b)=>Number(b.weak)-Number(a.weak) || Number(a.ready)-Number(b.ready) ||
    Number(b.seen)-Number(a.seen) || a.score-b.score);
  if(candidates.length)return verbPlan(st,candidates[0].inf,'pres');
}

export function drillOutcome(st,plan,grades){
  const independent=grades.filter(g=>g===3).length;
  const passed=plan.assessment ? grades.length===15 && independent>=14 :
    grades.length>0 && independent/grades.length>=.8;
  return {independent,passed,next:nextDrill(st,plan)};
}

function seenForms(st) {
  const {all}=roster(st), forms=[];
  for(const [key,record] of Object.entries(st.items)){
    const [inf,tense,index,...rest]=key.split('|'), v=all.get(inf);
    if(!v || !tenses.includes(tense) || rest.length || !/^[0-4]$/.test(index) ||
      ![0,1,2,3].includes(record?.g))continue;
    const model=pattern(v,tense), f=+index;
    forms.push({v,tense,key,f,record,exception:model.irregular && model.variants[f]});
  }
  return forms;
}

export function reviewPlan(st) {
  if(seenForms(st).length)return {reviewAll:true,title:'Réviser mes verbes'};
}

function reviewDeck(st) {
  const now=Date.now();
  const selected=reviewMix(seenForms(st),{settings:st.settings,
    weak:r=>r.record.g<3, due:r=>r.record.d<=now,
    dueAt:st.settings.reviewOrder==='due'?r=>r.record.d:undefined,
    strength:r=>(r.record.g<3 ? r.record.g*10+15 : r.record.recallDays?.length>=2 ? 100 : 60)
      -(r.exception ? 10 : 0),
    size:roundLength(st.settings)
  });
  return session(selected.map(r=>turn(r)));
}

function turn({v,tense,f,key},extra) {
  const subjects=SUBJECTS.filter(s=>s.f===f);
  return {v,tense,key,subject:subjects[Math.floor(Math.random()*subjects.length)],...extra};
}

function session(cards){
  return {len:cards.length,requeue(){},next:()=>cards.shift() || null,pending:()=>cards.slice()};
}

function priority(st,key,now) {
  const row=st?.items?.[key];
  if (!row) return 2;
  if (row.g<3) return 0;
  if (row.d<=now) return 1;
  return row.recallDays?.length>=2 ? 4 : 3;
}

// Both earlier single-filter saves and selected board cells use the same
// ranking, uniqueness and transfer policy. Only the eligible verbs change.
function formOptions(verbs,{tense,irregular,ending},target,st) {
  const options=[], counts=[0,0,0,0,0], now=Date.now();
  for (const v of verbs) {
    const model=pattern(v,tense);
    for (let f=0;f<5;f++) {
      const requested=v.inf===target?.inf && f===target.f && (!target.tense || tense===target.tense);
      // A missed regular person of an exception (hacemos) belongs to its
      // family. Keep the exceptional persons in their verb-specific cell.
      if (model.irregular && (irregular ? !model.variants[f] : !requested || model.variants[f])) continue;
      // Earlier all-family drills show model spellings unless targeted.
      if (!irregular && ending==='all' && model.variants[f] && !requested) continue;
      const key=itemKey(v.inf,tense,f);
      options.push({v,tense,f,key,rank:requested ? -1 : priority(st,key,now),tie:Math.random()});
      counts[f]++;
    }
  }
  for (const row of options) row.capacity=counts[row.f];
  return options;
}

function firstLimit(st,limit,fresh) {
  return fresh && st.settings.shortFirst!==false ? Math.min(10,limit) : limit;
}

export function practiceDeck(tense,irregular,target,ending='all',st,round) {
  const verbs=focusPool(tense,irregular,ending,st);
  const options=formOptions(verbs,{tense,irregular,ending},target,st);
  // Older Home shortcuts predate skill IDs. Apply the same cap to them.
  if(round && st){
    const fresh=!options.some(o=>st.items[o.key]);
    round={...round,limit:firstLimit(st,round.limit,fresh)};
  }
  return deal([{options,score:0,tie:0}],round);
}

// One item per ending and grammatical person. Strides of three through five
// persons visit every pair exactly once, regardless of the saved round cap.
function assessmentDeck(pools) {
  const people=[0,1,2,3,4].map(f=>({f,tie:Math.random()})).sort((a,b)=>a.tie-b.tie);
  const used=new Set(), cards=[];
  for(let i=0;i<15;i++){
    const {options}=pools[i%3], f=people[i%5].f;
    const [choice]=options.filter(r=>r.f===f).sort((a,b)=>
      used.has(a.v)-used.has(b.v) || a.rank-b.rank || a.tie-b.tie);
    used.add(choice.v);
    cards.push(turn(choice));
  }
  return session(cards);
}

// Once most persons of every selected skill have been recalled, spend the
// follow-up on gaps, plus a check on a less-practised person. A different
// verb of the same family cannot make a new single-verb lesson shorter.
function followUpPools(st,pools,focusInf) {
  const selected=[];
  for(const pool of pools){
    const {cell,options}=pool;
    const people=cell.people.map(p=>{
      const forms=options.filter(o=>o.f===p.f).sort((a,b)=>a.rank-b.rank || a.tie-b.tie);
      const best=forms[0], item=st.items[best.key];
      const score=focusInf && !cell.irregular ?
        (item?.g===3 || item?.isolatedMiss ? 60 : 0) : p.score;
      const count=forms.reduce((n,row)=>n+(st.items[row.key]?.n || 0),0);
      // Preserve an exact lapse (even after success on another verb),
      // a requested correction, and any outstanding or due person.
      const needed=best.rank<=1 || score<60;
      return {best,forms,score,count,needed};
    });
    if(people.filter(p=>p.score>=60).length<Math.ceil(people.length*.6))return;
    people.sort((a,b)=>b.needed-a.needed || a.score-b.score || a.count-b.count || a.best.tie-b.best.tie);
    const n=people.filter(p=>p.needed).length;
    // A single newly transferable family has room for one complete pass
    // across the five persons. Keep a French cue and varied Spanish lemmas.
    const transfer=!focusInf && pools.length===1 && !cell.irregular && !cell.retained &&
      people.some(p=>p.best.rank===frenchProbeRank);
    const used=new Set();
    const keep=people.slice(0,transfer ? people.length : Math.max(2,n+1)).map(({best,forms})=>{
      const row=forms.find(r=>r.rank===best.rank && !used.has(r.v)) || best;
      used.add(row.v);
      return row;
    });
    selected.push({...pool,options:keep});
  }
  return selected;
}

function focusedDeck(st,pools,limit,focusInf) {
  const targeted=followUpPools(st,pools,focusInf);
  if(targeted)pools=targeted;
  const required=new Set(), comparisons=new Map();
  const every=[0,3,4].includes(st.settings.contrastEvery) ? st.settings.contrastEvery : 3;
  for(const {cell,options} of pools){
    for(const p of cell.people)required.add(cell.id+'|'+p.f);
    if(!cell.irregular || !every || cell.total===5)continue;
    const v=options[0].v, {tense}=cell;
    const choices=pattern(v,tense).variants.flatMap((exception,f)=>exception?[]:
      [{v,tense,f,key:itemKey(v.inf,tense,f),tie:Math.random()}]);
    const now=Date.now();
    choices.sort((a,b)=>priority(st,a.key,now)-priority(st,b.key,now) || a.tie-b.tie);
    const first=targeted ? Math.min(options.length,every-1) : choices.length===4 ? 1 : every-1;
    comparisons.set(cell.id,{choices,count:0,first});
  }
  const base=deal(pools,{limit,repeat:!targeted});
  const cards=[];
  for(let i=0;i<base.len && cards.length<limit;i++){
    const form=base.next();
    cards.push(form);
    const compare=comparisons.get(form.skill);
    if(!compare || !compare.choices.length || cards.length===limit)continue;
    if(targeted && cards.length+base.len-i-1>=limit)continue;
    // For a sole irregular person, show the contrast right after it.
    if((++compare.count-compare.first)%(every-1)!==0)continue;
    const choice=compare.choices.shift();
    if(!targeted)compare.choices.push(choice);
    cards.push(turn(choice,{contrast:true,exception:form.subject,ending:family(choice.v)}));
  }
  const session=practiceQueue(st,pools,cards,required,comparisons.size>0);
  session.targeted=!!targeted;
  return session;
}

// Rebuild the in-round retry and French recall sets from graded attempts.
// Replaying these decisions never writes grades or lexical evidence.
export function resumeDeck(st,plan,cards,attempts){
  if(!plan.skills?.length || plan.assessment || plan.reviewAll)return session(cards);
  const board=skillBoard(st), required=new Set();
  const pools=plan.skills.map(id=>({cell:board.get(id)}));
  if(pools.some(p=>!p.cell))return;
  for(const {cell} of pools)for(const p of cell.people)required.add(cell.id+'|'+p.f);
  const contrast=cards.some(c=>c.contrast) || attempts.some(c=>c.contrast);
  const deck=practiceQueue(st,pools,cards,required,contrast);
  for(const turn of attempts)deck.requeue(turn.key,turn.grade,turn);
  return deck;
}

function practiceQueue(st,pools,cards,required,hasContrast){
  const passed=new Set(),deck=session(cards);
  const learned=new Set(), retries=new Map();
  let index=0, compared=false;
  const next=deck.next;
  deck.next=()=>{
    const row=next();
    if(!row || row.contrast)return row;
    // A second independent use of a new infinitive makes a later French
    // cue possible. Prefer it only after covering the original persons.
    const retry=[...retries.values()].find(r=>r.row.skill===row.skill && index>=r.after);
    if(retry){
      retries.delete(retry.row.key);
      return retry.row;
    }
    if(index<5 || !learned.size || st.items[row.key])return row;
    const pool=pools.find(p=>p.cell.id===row.skill);
    if(!pool || pool.cell.irregular)return row;
    const choices=[...learned].filter(v=>family(v)===pool.cell.ending &&
      !pattern(v,row.tense).irregular);
    if(choices.length<2)return row;
    const f=row.subject.f;
    const fresh=choices.filter(v=>!st.items[itemKey(v.inf,row.tense,f)]);
    const eligible=fresh.length ? fresh : choices;
    const v=eligible.find(v=>readyForFrench(st,v)) || eligible[index%eligible.length];
    return {...row,v,key:itemKey(v.inf,row.tense,f)};
  };
  deck.requeue=(key,g,current)=>{
    if(!current)return;
    index++;
    if(!attemptsForm(current))return;
    if(current.contrast){compared=true;return}
    const person=current.skill+'|'+current.subject.f;
    if(g===3 && current.correct && !current.hinted){
      retries.delete(key);
      learned.add(current.v);
      if(current.prompt?.french)passed.add(person);
    }else{
      passed.delete(person);
      // Preserve coverage of the first pass, then retry the actual miss.
      retries.set(key,{after:Math.max(required.size,index+2),row:{
        v:current.v,tense:current.tense,subject:current.subject,key,skill:current.skill
      }});
    }
    return passed.size===required.size && (!hasContrast || compared);
  };
  return deck;
}

export function drillDeck(st,plan) {
  if(plan.reviewAll)return reviewDeck(st);
  if(plan.assessment)plan=regularPlan(plan.tense,true);
  const {tense,irregular,target,ending,skills,resume}=plan;
  // A brief detour from a topic still returns after at most five forms.
  const round=resume ? undefined : {limit:roundLength(st.settings),repeat:true};
  if (!Array.isArray(skills) || !skills.length) return practiceDeck(tense,irregular,target,ending,st,round);
  const all=drillVerbs(st), board=skillBoard(st);
  const pools=[];
  for (const id of new Set(skills)) {
    const cell=board.get(id);
    if (!cell) continue;
    const {inf,tense,irregular,ending,score}=cell;
    const specific=plan.focusInf && all.find(v=>v.inf===plan.focusInf && family(v)===ending && !pattern(v,tense).irregular);
    const verbs=irregular ? all.filter(v=>v.inf===inf) : specific ? [specific] : select(all,tense,false,ending);
    const focus=target || (!specific && !plan.assessment && cell.repair);
    const wanted=focus && all.find(v=>v.inf===focus.inf);
    if (!irregular && wanted && family(wanted)===ending && !verbs.includes(wanted)) verbs.push(wanted);
    const options=formOptions(verbs,cell,focus,st);
    // Repeat the actual weak person first. Reusing a new infinitive is
    // useful after a lapse, but it must not displace the missed form.
    for (const row of options) {
      const state=cell.people.find(p=>p.f===row.f)?.state;
      if (row.rank>=2 && (state==='weak' || state==='guided')) row.rank=1.5;
      if (row.rank===2 && state==='retained') row.rank=3.5;
    }
    // In a large family an all-new draw would almost never revisit a
    // meaning. Bring back a familiar lemma and a developing one on new
    // people. Exact errors and due forms keep their higher priority.
    if (!irregular) {
      const seen=new Set(options.filter(r=>st.items[r.key]?.g===3).map(r=>r.v));
      const french=new Set([...seen].filter(v=>cell.ready && readyForFrench(st,v)));
      for (const group of [french,new Set([...seen].filter(v=>!french.has(v)))]) {
        const candidates=options.filter(r=>r.rank>=2 && group.has(r.v))
          .sort((a,b)=>a.rank-b.rank || a.tie-b.tie);
        if (candidates.length) candidates[0].rank=group===french ? frenchProbeRank : 1.8;
      }
    }
    if (options.length) pools.push({cell,options,score:cell.repair || cell.weak ? -1 : score,tie:Math.random()});
  }
  if (!pools.length) {
    if (Object.hasOwn(focus,tense) && focusPool(tense,irregular,ending,st).length)
      return practiceDeck(tense,irregular,target,ending,st,round);
    return practiceDeck('pres',false,null,'all',st,round);
  }
  if(plan.assessment)return assessmentDeck(pools);
  if(!resume){
    // Shorten the first encounter with one tense, including a combined
    // family lesson. Intentional mixes, reviews and tests keep their size.
    const first=new Set(pools.map(p=>p.cell.tense)).size===1 && pools.every(({cell,options})=>
      plan.focusInf ? !options.some(o=>st.items[o.key]) : !cell.seen);
    return focusedDeck(st,pools,firstLimit(st,round.limit,first),plan.focusInf);
  }
  return deal(pools);
}

// Each selected skill gets a turn before any gets a second. Prioritize
// weak or due forms, then rarer persons and distinct verbs.
function deal(pools,{limit=5,repeat=false}={}) {
  pools.sort((a,b)=>a.score-b.score || a.tie-b.tie);
  // A short mixed round must not spend every available turn on its weakest
  // tense. Keep the highest-priority pool first, then vary both dimensions.
  if(pools.every(p=>p.cell && !p.cell.irregular) && new Set(pools.map(p=>p.cell.tense)).size>1){
    const times=new Set(), endings=new Set();
    for(let i=0;i<pools.length;i++){
      const remaining=pools.slice(i).filter(p=>!times.has(p.cell.tense));
      if(!remaining.length)break;
      const first=remaining.find(p=>!endings.has(p.cell.ending)) || remaining[0];
      pools.splice(pools.indexOf(first),1);
      pools.splice(i,0,first);
      times.add(first.cell.tense);
      endings.add(first.cell.ending);
    }
  }
  const used=new Set(), persons=new Set(), cards=[];
  // When two to four regular groups alternate, replaying the first five
  // persons in order gives each group all five before any pair repeats.
  const rotate=repeat && pools.length>1 && pools.length<5 && pools.every(p=>p.cell && !p.cell.irregular);
  // Only recycle after every selected form has appeared.
  const total=pools.reduce((n,p)=>n+p.options.length,0);
  const refill=repeat && total>0 && total<limit && pools.map(p=>p.options.slice());
  while (cards.length<limit && pools.some(p=>p.options.length)) {
    for (const {options,cell} of pools) {
      if (cards.length===limit) break;
      if (!options.length) continue;
      if (persons.size===5) persons.clear();
      const desired=rotate ? cards[cards.length%5]?.subject.f : undefined;
      options.sort((a,b)=>(desired===undefined ? 0 : (a.f!==desired)-(b.f!==desired)) ||
        (a.rank<0 || b.rank<0 || (!repeat && (a.rank===0 || b.rank===0)) ? a.rank-b.rank : 0) ||
        persons.has(a.f)-persons.has(b.f) || a.rank-b.rank || a.capacity-b.capacity ||
        used.has(a.v)-used.has(b.v) || a.tie-b.tie);
      const choice=options.shift(), {v,f}=choice;
      used.add(v);
      persons.add(f);
      cards.push(turn(choice,cell ? {skill:cell.id} : {}));
    }
    if (refill && cards.length<limit && cards.length%total===0) {
      persons.clear();
      const last=cards.at(-1).key;
      pools.forEach((pool,i)=>{
        pool.options=refill[i].map(r=>({...r,rank:r.key===last ? 5 : r.rank,tie:Math.random()}));
      });
    }
  }
  return session(cards);
}

function element(tag,content,cls) {
  const node=document.createElement(tag);
  if (content!=null) node.textContent=content;
  if (cls) node.className=cls;
  return node;
}

export function compareFamilies(plan){
  if(!plan || plan.reviewAll || plan.focusInf || plan.resume || plan.assessment)return false;
  if(!plan.skills?.length)return plan.irregular===false && plan.ending==='all';
  return plan.skills.filter(id=>id.startsWith('-')).length>1;
}

function primer(panel,cell) {
  const {inf,tense,irregular,card,person:preferred}=cell;
  const page=verbPage(inf,tense);
  const heading=element('div',null,'study-title');
  heading.append(element('strong',focus[tense][0]));
  heading.append(verbButton(inf,{tense,label:inf,card,compare:cell.endings.length>1}));
  const rule=irregular ? page.rule : regularRules[tense];
  const details=element('details',null,'conjugation');
  const summary=element('summary');
  summary.append(element('span','Tableau'),element('span',cell.score+' %'));
  details.append(summary,element('p',rule));
  details.open=!cell.ready || cell.weak;
  const people=element('div',null,'verb-people');
  const names={weak:'À revoir',guided:'Avec aide',recalled:'Rappelé',retained:'Ancré',new:'À voir'};
  for (const p of cell.people) {
    const subject=page.rows[p.f].subject;
    const pronoun=element('span',subject.split(' / ')[0],p.state);
    pronoun.setAttribute('aria-label',subject+' · '+names[p.state]);
    pronoun.title=names[p.state];
    people.append(pronoun);
  }
  panel.append(heading,people,details);
  const table=irregular ? element('table') : familyTable(tense,inf,cell.endings);
  if(irregular){
    table.lang='es';
    const header=table.createTHead().insertRow();
    header.append(element('th',''),element('th',inf));
    const body=table.createTBody();
    for (const {subject,kind,prefix,mark,suffix} of page.rows) {
      const row=body.insertRow();
      row.append(element('th',subject.split(' / ')[0]));
      row.insertCell().append(prefix,element('b',mark,'verb-'+kind),suffix);
    }
  }
  const person=preferred ?? cell.people.find(p=>p.state==='weak')?.f ?? cell.people[0].f;
  const {es,fr}=tableExample(inf,tense,person,card);
  const phrase=element('strong',es);
  phrase.lang='es';
  details.append(table,phrase,element('div',fr));
}

// One comparison table per tense. Keep weak or new patterns expanded
// together so no one has to discover a carousel before a mixed round.
function prepare(panel,cells) {
  panel.replaceChildren();
  const groups=new Map();
  for(const cell of cells){
    const id=cell.irregular ? cell.id : cell.tense;
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(cell);
  }
  for (const group of groups.values()) {
    const article=element('article');
    const cell=group[0];
    const combined={...cell,ready:group.every(c=>c.ready),weak:group.some(c=>c.weak),
      endings:group.map(c=>models[c.ending])};
    if (group.length>1) {
      combined.score=Math.min(...group.map(c=>c.score));
      combined.people=cell.people.map((p,i)=>group.map(c=>c.people[i])
        .sort((a,b)=>Number(b.state==='weak')-Number(a.state==='weak') || a.score-b.score)[0]);
    }
    primer(article,combined);
    panel.append(article);
  }
}

export function openDrill(st,start,preset,suggested=[],saved,mapUnit) {
  const dialog=document.getElementById('drill'), read=verbProgress(st);
  removeFrame(dialog);
  let board=skillBoard(st,read);
  const weak=weakItems(st).find(item=>Object.hasOwn(focus,item.tense));
  const request=preset?.inf ? read(preset.inf,preset.tense,preset.person) :
    !preset && weak ? read(weak.inf,weak.tense,weak.f) : null;
  if (request) {
    request.person=preset ? preset.person : weak.f;
    request.card=roster(st).all.get(request.inf);
  }
  const suggestion=request && board.has(request.id) ? request : [...board.values()]
    .filter(c=>c.irregular===!!preset?.irregular && (!preset?.tense || c.tense===preset.tense) &&
      (!preset?.ending || preset.ending==='all' || c.ending===preset.ending))
    .sort((a,b)=>a.ready-b.ready || a.score-b.score)[0] || board.values().next().value;
  let irregular=suggestion.irregular, automatic=!preset?.inf;
  const restored=preset?.skills?.filter?.(id=>board.has(id));
  const chosen=new Set(restored?.length ? restored : [suggestion.id]);
  if (restored?.length) automatic=false;
  dialog.innerHTML = `<form method="dialog"><button aria-label="Fermer">‹</button><h2>Verbes</h2></form>
    <section class="wall"></section>
    <section class="composer">
    <div class="families" role="group" aria-label="Régularité"><button>Réguliers</button><button>Irréguliers</button></div>
    <div class="skill-board" role="group" aria-label="Sélection des verbes et des temps"></div>
    <div class="selection"><details><summary>Mes scores</summary>
      <p>Une forme de mémoire vaut 60 % de sa part. Retrouve-la un autre jour pour les 40 % restants.
      Pour dépasser 50 % en régulier, utilise au moins deux verbes. Pour les irréguliers, seules les formes particulières comptent.</p>
    </details><button>Effacer</button></div>
    <div class="primers" aria-live="polite"></div><button class="big go">Pratiquer</button></section>`;
  const get=sel=>dialog.querySelector(sel);
  const host=get('.wall'), composer=get('.composer');
  function title(text,back) {
    tagFeedback(dialog,{section:back?'detail':'wall'});
    get('h2').textContent=text;
    const button=get('form button');
    button.classList.toggle('wall-back',Boolean(back));
    button.setAttribute('aria-label',back?'Retour · '+text:'Fermer');
    button.onclick=back ? event=>{event.preventDefault();back();} : null;
    dialog.scrollTop=0;
  }
  function wall() {
    composer.hidden=true;
    host.hidden=false;
    const review=reviewPlan(st);
    const next=saved?.drill || continueDrill(st,board);
    const options={title,study,compose,suggested,preferred:suggestedTense(board),
      next:next && {regular:!saved?.drill && regularShortcut(next),
        label:saved?.drill?'Reprendre':'Séance conseillée',detail:(next.title || focus[next.tense]?.[0] || 'Verbes')+
        (saved?.drill?' · '+saved.n+'/'+saved.len:''),run:()=>{dialog.close();start(next,saved)}},
      editStart:()=>editVerbStart(host,board,{
        title,back:wall,tenseName:t=>focus[t][0],
        nextFor:ids=>{
          const preview=skillBoard({...st,settings:{...st.settings,familiarSkills:ids}},read);
          return {next:saved?.drill || continueDrill(st,preview),preview};
        },
        interrupted:!!saved?.drill,
        test:t=>begin(regularPlan(t,true)),
        apply:ids=>{
          if(!save({...st,settings:{...st.settings,familiarSkills:ids}},{staged:true}))return false;
          st.settings.familiarSkills=ids;
          board=skillBoard(st,read);
          document.dispatchEvent(new Event('verb-start-changed'));
          wall();
          return true;
        }
      }),
      review:review ? ()=>begin(review) : null,
      playRegular:(selected,ending)=>begin(regularPlan(selected,false,ending)),
      startRegular:(selected,back,test,ending)=>test ? begin(regularPlan(selected,true)) :
        preparePlan(regularPlan(selected,false,ending),back),
      startVerb:(inf,tense,back)=>preparePlan(verbPlan(st,inf,tense),back)};
    showWall(host,st,board,options);
    return options;
  }
  function begin(plan) {
    dialog.close();
    start(plan);
  }
  function preparePlan(plan,back){
    const cells=plan.skills.map(id=>board.get(id)).filter(Boolean);
    if(!cells.length)return wall();
    if(plan.focusInf && !cells[0].irregular){
      cells[0]={...cells[0],inf:plan.focusInf,card:roster(st).all.get(plan.focusInf)};
    }
    study(cells,plan.title,back,plan);
  }
  function study(cells,name,back,plan) {
    composer.hidden=true;
    host.hidden=false;
    host.replaceChildren();
    title(name,back);
    tagFeedback(dialog,{section:'lesson',skill:cells.map(c=>c.id).join('|')});
    prepare(host,cells);
    const label=plan?.fromMap && saved?.drill ? 'Reprendre · '+saved.n+'/'+saved.len :
      !plan && cells.length>1?'Réviser · '+cells.length+' temps':'Pratiquer';
    const go=element('button',label,'big go');
    go.onclick=()=>plan ? begin(plan) : launch(cells);
    host.append(go);
  }
  function compose(back) {
    host.hidden=true;
    host.replaceChildren();
    composer.hidden=false;
    title(back?'Mélanger':'Verbes',back);
    tagFeedback(dialog,{section:'composer'});
    draw();
  }
  const families=dialog.querySelectorAll('.families button'), grid=get('.skill-board');
  function toggle(ids) {
    if (automatic) chosen.clear();
    automatic=false;
    const remove=ids.every(id=>chosen.has(id));
    for (const id of ids) {
      if (remove) chosen.delete(id);
      else chosen.add(id);
    }
    update();
  }
  let groups=[];
  function pick(text,ids,description,cls='group') {
    const button=element('button',text,cls);
    button.setAttribute('aria-label',description);
    button.onclick=()=>toggle(ids);
    groups.push({button,ids});
    grid.append(button);
    return button;
  }
  function draw() {
    grid.replaceChildren();
    groups=[];
    grid.classList.toggle('irregular',irregular);
    const cells=[...board.values()].filter(c=>c.irregular===irregular);
    const rows=irregular ? [...new Set(cells.map(c=>c.inf))] : tenses;
    const columns=irregular ? irregularTenses : Object.keys(models);
    grid.style.setProperty('--tenses',columns.length);
    grid.append(element('span',irregular?'Verbe':'Temps','corner'));
    for (const col of columns) {
      const ids=cells.filter(c=>(irregular ? c.tense : c.ending)===col).map(c=>c.id);
      const label=irregular ? labels[col] : '-'+col.toUpperCase();
      const short={pres:'Prés.',pret:'Passé',impf:'Imp.',fut:'Fut.',cond:'Cond.'};
      const button=pick(irregular?short[col]:label,ids,label,'group column');
      if (!irregular) button.dataset.ending=col;
    }
    for (const name of rows) {
      const ids=cells.filter(c=>(irregular ? c.inf : c.tense)===name).map(c=>c.id);
      const label=irregular ? name : labels[name];
      const row=pick(label,ids,label,'group row');
      if (!irregular) row.dataset.tense=name;
      for (const col of columns) {
        const id=irregular ? name+'|'+col : '-'+col+'|'+name;
        const c=board.get(id);
        if (!c) {grid.append(element('span','—','empty'));continue}
        const text=c.score+' %';
        const what=irregular ? c.inf : '-'+c.ending.toUpperCase();
        const button=pick(c.seen?text:'',[id],what+' · '+focus[c.tense][0]+' · '+text,'skill');
        button.classList.toggle('unseen',!c.seen);
        button.dataset.skill=id;
        button.classList.toggle('ready',c.ready);
        button.style.setProperty('--score',text.replace(' ',''));
      }
    }
    update();
    const active=grid.querySelector('.skill[aria-pressed="true"]');
    if (active && irregular) grid.scrollTop=active.offsetTop-48;
    else grid.scrollTop=0;
  }
  function selection() {
    return [...chosen].map(id=>request?.id===id ? request : board.get(id));
  }
  function update() {
    for (const {button,ids} of groups) button.setAttribute('aria-pressed',ids.every(id=>chosen.has(id)));
    const cells=selection();
    families.forEach((button,i)=>{
      const count=cells.filter(c=>c.irregular===!!i).length;
      button.textContent=(i?'Irréguliers':'Réguliers')+(count && !automatic ? ' · '+count : '');
      button.setAttribute('aria-pressed',irregular===!!i);
    });
    get('.selection button').disabled=!cells.length;
    get('.composer .go').disabled=!cells.length;
    get('.composer .go').textContent=cells.length>1 ? 'Pratiquer · '+cells.length+' sélections' : 'Pratiquer';
    prepare(get('.primers'),cells);
  }
  families.forEach((button,i)=>button.onclick=()=>{
    irregular=!!i;
    if (automatic) {
      chosen.clear();
      chosen.add(suggestion.irregular===irregular ? suggestion.id : [...board.values()].find(c=>c.irregular===irregular).id);
    }
    draw();
  });
  get('.selection button').onclick=()=>{automatic=false;chosen.clear();update()};
  function launch(cells){
    if (!cells.length) return;
    const {tense,irregular,ending,inf}=cells[0];
    const title=cells.length>1 ? 'Verbes · '+cells.length+' sélections' : focus[tense][0]+' · '+(irregular ? inf : '-'+ending.toUpperCase());
    const target=request && cells.some(c=>c.id===request.id) ? {inf:request.inf,tense:request.tense,
      f:preset?.person ?? (preset ? 0 : weak?.f)} : undefined;
    dialog.close();
    start({tense,irregular,ending,target,skills:cells.map(c=>c.id),title});
  }
  get('.composer .go').onclick=()=>launch(selection());
  if (preset?.lesson && restored?.length)preparePlan(preset,preset.fromMap ? null : wall);
  else if (preset?.placement) wall().editStart();
  else if (preset) compose();
  else wall();
  if(mapUnit)unitFrame(dialog,mapUnit.medal,null,mapUnit.irregular?mapUnit.inf.slice(0,2).toUpperCase():'-'+mapUnit.ending.toUpperCase());
  dialog.showModal();
}

export function needsPrimer(st,plan) {
  if (!plan?.skills?.length || plan.assessment || plan.reviewAll) return false;
  const board=skillBoard(st);
  return plan.skills.some(id=>{
    const c=board.get(id);
    return c && (!c.ready || c.weak);
  });
}
