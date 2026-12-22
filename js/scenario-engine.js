// A goal describes the facts to draw, the decisions and how each decision
// changes the next question. Only small, per-goal indices leave this module.
import { exchangeSequence, line } from './exchange.js';
import { packs } from './free-data.js';
import { sources } from './connections.js';
import { goals } from './scenario-data.js';
import { prepareExchange } from './verb-prep.js';

const definitions=goals.flatMap(({pack,scenarios})=>scenarios.map(s=>({...s,pack})));

export function scenariosFor(packId) {
  return definitions.filter(d=>d.pack===packId);
}

// Prefer a weak meaning without repeating the previous lead fact. With
// four or more values, don't just swap the previous two options either.
function sampler({previous,indices:restore,random=Math.random,weight=()=>1}) {
  const indices={};
  function draw(key,pool,skip=[],score=()=>1) {
    const available=pool.map((_,i)=>i).filter(i=>!skip.includes(i));
    if(!available.length)throw new RangeError('Empty scenario slot '+key);
    const options=available.length>1 ? available.filter(i=>i!==previous?.[key]) : available;
    let index=restore?.[key];
    if(!available.includes(index)) {
      const weights=options.map(i=>score(pool[i]));
      let pick=random()*weights.reduce((a,b)=>a+b,0);
      index=options.find((_,i)=>(pick-=weights[i])<0) ?? options.at(-1);
    }
    indices[key]=index;
    return pool[index];
  }
  function priority(item) {
    const n=weight(item.key || item.es,item.key && item.key!==item.es ? undefined : item.fr);
    return Number.isFinite(n) && n>0 ? n : 1;
  }
  function pair(key,pool) {
    const skipOld=pool.length>=4 && !restore;
    const first=draw(key,pool,skipOld?[previous?.[key+'2']]:[],priority);
    const skip=[indices[key]];
    // Allow one familiar distractor in a four-item pool. Excluding both
    // previous items would lock the player into the same two alternating pairs.
    if(pool.length>4 && !restore)skip.push(previous?.[key]);
    return [first,draw(key+'2',pool,skip,priority)];
  }
  return {indices,draw,pair,priority};
}

const fill=(text,language,facts)=>text.replace(/\{(\w+)\}/g,(_,key)=>{
  const word=facts[key]?.[language];
  if(!word)throw new TypeError('Missing scenario fact '+key);
  return word;
});
// A frame may also be an accepted alternative in another rotation.
// Keep one spelling per spoken label, or the mic sees a false ambiguity.
const normalize=s=>s.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function render(v,facts) {
  const es=fill(v.es,'es',facts);
  const fr=fill(v.fr,'fr',facts).replace(/\bde (?=un\b)/gu,'d’');
  const labels=new Map();
  for(const alt of v.alternatives || []){
    const resolved=fill(alt,'es',facts);
    labels.set(normalize(resolved),resolved);
  }
  labels.delete(normalize(es));
  return line(es,fr,...labels.values());
}

// Draw every slot and phrasing before turn one. Tapping help, an invalid
// answer, or restoring a session cannot silently change later questions.
export function generateScenario(def,options={}) {
  const {draw,pair,indices,priority}=sampler(options);
  const facts={};
  for (const [key,pool] of Object.entries(def.slots)) {
    const [first,other]=pair(key,pool);
    if(first.variants){
      // A landmark can take several relations. Never offer both choices
      // at the same landmark, even if a single noun has high priority.
      facts[key]=draw(key+'Prep',first.variants,[],priority);
      facts[key+'2']=draw(key+'Prep2',other.variants,[],priority);
    } else {
      facts[key]=first;
      facts[key+'2']=other;
    }
  }
  const turns=def.steps.map((step,i)=>(step.branches || [step]).map(({prompts,answers,grammar,...rest},j)=>{
    const key=i+'_'+j;
    const prompt=draw('q'+key,prompts);
    const options=draw('a'+key,answers);
    const form=Array.isArray(grammar)?grammar[indices['a'+key]]:grammar;
    return {...rest,prompt,options,grammar:form};
  }));
  const closing=def.end && draw('end',def.end);
  function* conversation(facts) {
    let response,choice=0;
    for (const branches of turns) {
      const {prompt,cue,options,grammar,select,reactions}=branches.length===1?branches[0]:branches[choice];
      const prefix=response?render(response,facts):null;
      const question=render(prompt,facts);
      choice=yield {
        prompt:prefix ? line(prefix.es+' '+question.es,prefix.fr+' '+question.fr) : question,
        instruction:fill(cue,'fr',facts),options:options.map(o=>render(o,facts)),grammar,
      };
      // Resolve references before assigning them, so swaps (counteroffers)
      // always use the original pair of suggestions.
      if(select)Object.assign(facts,Object.fromEntries(
        Object.entries(select).map(([key,values])=>[key,facts[values[choice]]])
      ));
      response=reactions?.[choice];
    }
    return render(closing || response,facts);
  }
  const forms=turns.flat().map(t=>t.grammar).filter((g,i,a)=>g && a.findIndex(v=>
    v && v.inf===g.inf && v.person===g.person && v.tense===g.tense)===i);
  const pack=packs.find(p=>p.id===def.pack) || sources.find(s=>s.id===def.pack)?.group;
  const {scene}=prepareExchange(()=>exchangeSequence(conversation({...facts}),{pack,level:def.level}));
  return Object.assign(scene,{indices,length:turns.length,forms,level:def.level});
}
