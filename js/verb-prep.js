// A topic can contain hundreds of sentences using the same few forms.
// Keep the reviewed person, even when another person of that verb is irregular.
import { verbProgress } from './verb-progress.js';
import { TENSES } from './verbs.js';
import { resolveVerb, verbSense } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { sentenceCards } from './sentence-memory.js';
import { metadata } from './taxonomy.js';
import { needsMeaning, resting, wordStrength } from './review.js';
import { wordParts } from './word-parts.js';
import { itemKey } from './store.js';
import { keyFor } from './stars.js';

const order=Object.keys(TENSES);

// Preserve the exact sense of a private card. A vocabulary entry alone
// belongs in the inventory, never in a list of required dialogue skills.
export function topicForms(rows,cards,tableTense='pres',inventory=false) {
  const verbs=cards.filter(c=>(c.pos || metadata(c).pos)==='Verbe');
  const keys=new Map(cards.map(c=>[keyFor(c),c]));
  const forms=new Map(), covered=new Set();
  for(const {inf,tense,person,sense} of rows) {
    if(!inf || !tense)continue;
    const card=sense ? keys.get(sense) : verbs.find(c=>c.es===inf);
    if(!card)continue;
    forms.set([inf,tense,person,sense].join('|'),{inf,tense,person,card:card.es===inf?card:undefined});
    covered.add(card);
  }
  if(inventory)for(const card of verbs){
    if(!covered.has(card))forms.set(keyFor(card),{inf:card.es,tense:tableTense,card});
  }
  return [...forms.values()];
}

const rank={weak:0,guided:1,new:2,recalled:3,retained:4};
const byNeed=(a,b)=>a.ready-b.ready || a.irregular-b.irregular ||
  rank[a.state]-rank[b.state] || a.score-b.score || order.indexOf(a.tense)-order.indexOf(b.tense);

function targetsFor(st,forms) {
  const read=verbProgress(st);
  const targets=[];
  for(const {inf,tense,person,card:source,example} of forms){
    const verb=resolveVerb(inf,source);
    if(!verb)continue;
    const card=source || verbSense(st,verb);
    // Inventory-only infinitives have no imposed subject. Include both
    // transferable and exceptional skills when that tense has both.
    for(const f of person==null ? [0,1,2,3,4] : [person]){
      const skill=read(inf,tense,f);
      if(!skill)continue;
      const {state}=skill.people.find(p=>p.f===+f);
      targets.push({...skill,person:+f,state,card,fr:card?.fr || verb.fr,...(example && {example})});
    }
  }
  return targets;
}

export function verbPlan(st,forms) {
  const targets=targetsFor(st,forms).sort(byNeed);
  const rows=new Map(), gaps=new Map(), meanings=new Map();
  for(const row of targets) {
    const key=(row.card ? keyFor(row.card) : row.inf)+'|'+row.id;
    if(!rows.has(key))rows.set(key,row);
    if(!row.ready && !gaps.has(row.id))gaps.set(row.id,row);
    if(row.ready && row.fr && (!row.card || needsMeaning(st,row.card)) && !meanings.has(row.inf)){
      meanings.set(row.inf,row);
    }
  }
  for(const row of gaps.values())meanings.delete(row.inf);
  return {rows:[...rows.values()],gaps:[...gaps.values()],meanings:[...meanings.values()]};
}

// Rehearse the target, contrast two other subjects, and keep any
// additional exceptional or weak people ahead of familiar forms.
export function practiceOrder({person,people}) {
  const other=people.filter(p=>p.f!==person).sort((a,b)=>rank[a.state]-rank[b.state]).map(p=>p.f);
  return [...new Set([person,...other,0,1,3])].slice(0,3);
}

const words=text=>' '+text.toLowerCase().normalize().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
// Only use a reviewed form if it actually occurs in an allowed player line.
// A cue on the other speaker's line or on a distractor is not a requirement.
function playerLines({grammar,options,target},forms,lines) {
  const answers=target==null ? options : [options[target]];
  for(const option of answers)if(option?.es && option.fr)lines.set(option.es,option.fr);
  if(!grammar)return;
  const {inf,tense,person}=grammar;
  const verb=resolveVerb(inf);
  const form=verb && Object.hasOwn(TENSES,tense) && conjugate(verb,tense)[person];
  if(!form)return;
  const key=[inf,tense,person].join('|');
  for(const option of answers){
    if(!option?.es || !option.fr || !words(option.es).includes(words(form)))continue;
    if(!forms.has(key))forms.set(key,{grammar,examples:[]});
    forms.get(key).examples.push({es:option.es,fr:option.fr,form});
  }
}

// Preview two legal paths using the same draw as the live conversation.
// Leave branch-specific help on the turn itself. Neither copy commits.
export function prepareExchange(make,random=Math.random) {
  const draw=[];
  function start() {
    let i=0;
    return make(()=>{
      if (i===draw.length) draw.push(random());
      return draw[i++];
    });
  }
  const scene=start();
  function sample(last) {
    const copy=start(), forms=new Map(), lines=new Map();
    for(let n=0;n<12 && copy.turn;n++) {
      const {options,target}=copy.turn;
      playerLines(copy.turn,forms,lines);
      if(!copy.choose(target ?? (last ? options.length-1 : 0)))break;
    }
    return {forms,lines};
  }
  const first=sample(false), last=sample(true);
  const forms=[];
  for(const [key,{grammar,examples}] of first.forms){
    if(!last.forms.has(key))continue;
    const example=examples.find(o=>last.lines.get(o.es)===o.fr) || examples[0];
    forms.push({...grammar,example});
  }
  const lines=[...first.lines].filter(([es,fr])=>last.lines.get(es)===fr).map(([es,fr])=>({es,fr}));
  scene.requirements={forms,lines};
  return {scene,forms:forms.map(({example,...grammar})=>grammar)};
}

// Keep a phrase together when its reviewed translation already covers a
// shorter term from that line. Exclude dictionary questions and unsupported
// verb senses. A short form of an unrelated meaning can share its spelling.
function vocabulary(st,lines,forms) {
  const skip=new Set(['sí',...forms.map(f=>f.inf)]);
  const cards=new Map();
  for(const {es:text,fr} of lines) {
    const terms=sentenceCards(st,text,{translation:fr}).filter(c=>{
      if(skip.has(c.es) || !c.fr || c.fr.includes('?'))return false;
      if(forms.some(f=>f.example && words(c.es).includes(words(f.example.form))))return false;
      // « Manejar » in « manejar el estrés » means gérer.
      // An unannotated infinitive needs support from both sides of the line.
      if(metadata(c).pos==='Verbe' &&
        !(words(text).includes(words(c.es)) && words(fr).includes(words(c.fr))))return false;
      return true;
    });
    for(const c of terms){
      const term=words(c.es.replace(/^(?:el|la|los|las|un|una) /,''));
      if(terms.some(other=>other!==c && (wordParts(other).some(part=>keyFor(part)===keyFor(c)) ||
        other.es.length>c.es.length && words(other.es).includes(term))))continue;
      if(needsMeaning(st,c) && wordStrength(st,c)<60)cards.set(keyFor(c),c);
    }
  }
  return [...cards.values()];
}

// A declaration about « quiero » cannot grade querer or its other people.
// Reuse placement intervals, keeping this key out of the graded verb ledger.
export const formKey=({inf,tense,person})=>'form:'+itemKey(inf,tense,person);

export function dialoguePlan(st,scene) {
  const {forms=[],lines=[]}=scene?.requirements || {};
  const familiar=st.settings?.familiarSkills;
  const rows=targetsFor(st,forms).filter(row=>{
    if(!row.example?.form || row.ready || ['recalled','retained'].includes(row.state))return false;
    if(row.state==='new' && Array.isArray(familiar) && familiar.includes(row.id))return false;
    row.placement={id:formKey(row),es:row.example.form,fr:[row.inf,row.fr].filter(Boolean).join(' · ')};
    return !resting(st,row.placement);
  }).sort((a,b)=>order.indexOf(a.tense)-order.indexOf(b.tense));
  const terms=vocabulary(st,lines,forms);
  return {rows,terms};
}

// Only the exposed senses and conjugations lose independent recall. Retain
// keys across a reload, never the phrase, typed response or recording.
export function previewKeys({rows,terms}){
  const keys=terms.flatMap(c=>[c,...wordParts(c)]).map(keyFor);
  for(const row of rows){
    keys.push(formKey(row));
    if(row.card)keys.push(keyFor(row.card));
  }
  return [...new Set(keys)];
}

export function dialogueReady(st,scene) {
  const {rows,terms}=dialoguePlan(st,scene);
  return !rows.length && !terms.length;
}
