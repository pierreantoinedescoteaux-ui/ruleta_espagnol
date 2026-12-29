// A goal describes the facts to draw, the decisions and how each decision
// changes the next question. Only small, per-goal indices leave this module.
import { exchangeSequence, line } from './exchange.js';
import { packs } from './free-data.js';
import { sources } from './connections.js';
import { goals } from './scenario-data.js';
import { prepareExchange } from './verb-prep.js';

const definitions=goals.flatMap(({pack,scenarios})=>scenarios.map(s=>({...s,pack})));

import { facets } from './taxonomy.js';
import { keyFor } from './stars.js';

// Keep the original indices for bookmarks even when an earlier tier or a
// narrower book excludes a term. A category is a route into a reviewed
// task, never permission to feed the task every word in the category.
export function scopedTask(def,eligible){
  if(!def.task)return def;
  const pool=def.slots[def.focusSlot];
  const allowed=(def.allowed || pool.map((_,i)=>i)).filter(i=>eligible(pool[i].source));
  return allowed.length<2?null:{...def,allowed};
}
const categories=new Map(facets.filter(f=>f.field==='category').map(f=>['facet-'+f.id,f]));
const derived=new Map();
export function scenariosFor(packId) {
  const group=categories.get(packId);
  if(!group)return definitions.filter(d=>d.pack===packId);
  if(!derived.has(packId)){
    const keys=new Set(group.items.map(keyFor));
    const matches=definitions.filter(d=>d.task).map(d=>scopedTask(d,c=>keys.has(keyFor(c)))).filter(Boolean);
    derived.set(packId,matches.map(d=>({...d,id:packId+'-'+d.id,pack:packId})));
  }
  return [...derived.get(packId)];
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
  function pair(key,pool,allowed) {
    if(allowed){
      const skip=pool.map((_,i)=>i).filter(i=>!allowed.includes(i));
      const first=draw(key,pool,skip,priority);
      return [first,draw(key+'2',pool,[...skip,indices[key]],priority)];
    }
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
  const fr=fill(v.fr,'fr',facts).replace(/\bde (?=[aeiouéèêî])/gu,'d’');
  const labels=new Map();
  for(const template of [v.es,...(v.alternatives || [])]){
    const resolved=fill(template,'es',facts);
    labels.set(normalize(resolved),resolved);
    // A substitution belongs to this exact fact, including its agreement.
    // Never combine changes or propagate a synonym into another fact.
    for(const [,key] of template.matchAll(/\{(\w+)\}/g)){
      for(const alt of facts[key]?.otherForms || []){
        const text=fill(template,'es',{...facts,[key]:{es:alt}});
        labels.set(normalize(text),text);
      }
    }
  }
  labels.delete(normalize(es));
  const option=line(es,fr,...labels.values());
  const slot=v.es.match(/^\{(\w+)\}$/);
  const note=v.note || (slot && facts[slot[1]].note);
  if(note)option.note=note.map(s=>fill(s,'es',facts));
  // Tie contractions and inflected colours to their source only inside
  // this approved reply. Never infer that every "roja" means this card.
  for(const [,key] of v.es.matchAll(/\{(\w+)\}/g)){
    const value=facts[key];
    if(value?.binding)(option.bindings??=[]).push(value.binding);
  }
  return option;
}

// Draw every slot and phrasing before turn one. Tapping help, an invalid
// answer, or restoring a session cannot silently change later questions.
export function generateScenario(def,options={}) {
  const {draw,pair,indices,priority}=sampler(options);
  const facts={};
  for (const [key,pool] of Object.entries(def.slots)) {
    const [first,other]=pair(key,pool,key===def.focusSlot?def.allowed:null);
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
  // An older bookmark has no wording index. Reconstruct its original
  // language exactly. A forced practice pair is a new scene, not a resume.
  if(def.wordings){
    const saved=options.indices;
    const replay=saved && Object.hasOwn(saved,'q0_0');
    const last=options.previous?.wording;
    const next=replay ? saved.wording ?? 0 :
      Number.isInteger(last) ? (last+1)%def.wordings.length : 0;
    indices.wording=Number.isInteger(next) && def.wordings[next] ? next : 0;
    def.wordings[indices.wording](facts);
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
      const {prompt,cue,options,grammar,select,reactions,recallFact,ambiguous}=branches.length===1?branches[0]:branches[choice];
      const prefix=response?render(response,facts):null;
      const question=render(prompt,facts);
      choice=yield {
        prompt:prefix ? line(prefix.es+' '+question.es,prefix.fr+' '+question.fr) : question,
        instruction:fill(cue,'fr',facts),options:options.map(o=>render(o,facts)),grammar,
        ...(recallFact && {recallFact}),...(ambiguous && {ambiguous}),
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
  const pack=categories.get(def.pack) || packs.find(p=>p.id===def.pack) || sources.find(s=>s.id===def.pack)?.group;
  // A dialogue about « por qué » must not award a second target hit for
  // « qué ». Supporting words still use the common sentence resolver.
  // Opposite decisions may share tokens (ya llegué / ya casi llego).
  // A bound pair grants only the selected slot, and only when spoken.
  const evidence=def.boundFocus ? {items:[]} :
    def.exactFocus ? {items:def.slots[def.focusSlot].map(item=>item.source)} : pack;
  const {scene}=prepareExchange(()=>exchangeSequence(conversation({...facts}),{pack:evidence,level:def.level}));
  // The two branches can need the same noun inside different sentences.
  // Include just the realized forms in preparation, never unused synonyms.
  for(const key of def.sharedTerms || []){
    const {es,fr}=facts[key];
    scene.requirements.lines.push({es,fr});
  }
  return Object.assign(scene,{indices,length:turns.length,forms,level:def.level});
}
