import { recordSwap, swapNote, verbSwap } from './verb-attribution.js';
import { rememberChoice } from './similar.js';
// Compare whole, reviewed spans. Never search a learner's text for a loose
// fragment and then infer a bad tense or a missed meaning from its position.
import { conjugate } from './conjugate.js';
import { TENSES } from './verbs.js';
import { resolveVerb, verbSense } from './verb-roster.js';
import { acceptedAccent, compareAnswer } from './correction.js';
import { sentenceCards, wordReading, observeSentence, recordContext } from './sentence-memory.js';
import { componentChange, contractionIndex, timeSpans } from './word-parts.js';
import { recordWord } from './review.js';
import { grade, itemKey } from './store.js';
import { keyFor } from './stars.js';
import { queueRepair } from './repairs.js';

const tokens=s=>Array.from(s.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu),m=>({
  raw:m[0],value:m[0].normalize('NFC').toLowerCase(),start:m.index,end:m.index+m[0].length,
}));
const signature=s=>tokens(s).map(t=>t.value).join(' ');
const negation=/^(no|nunca|jamás|tampoco|sin|nada|nadie)$/;
const pronoun=/^(yo|tú|él|ella|usted|nosotros|nosotras|ustedes|ellos|ellas|me|te|se|nos)$/;
const formKey=({inf,tense,person})=>itemKey(inf,tense,person);
const isForm=({inf,tense,person})=>resolveVerb(inf) && Object.hasOwn(TENSES,tense) &&
  Number.isInteger(person) && person>=0 && person<5;
const spelling=(actual,expected)=>{
  const diff=compareAnswer(actual,expected);
  return diff.kind==='typo';
};

// The prompt can ask about a habit with « salgo a + infinitif ». When the
// answer uses « yo siempre + infinitif » and keeps the *entire* remainder,
// show the conjugation of the learner's verb, not a spurious lapse on salir.
export function habitModel(row,text){
  if(row.inf)return;
  const line=/^Yo salgo a (\p{L}+) (.+)$/iu.exec(row.es);
  if(!line || signature(text)!==signature('Yo siempre '+line[1]+' '+line[2]))return;
  const verb=resolveVerb(line[1]);
  if(verb)return 'Yo siempre '+conjugate(verb,'pres')[0]+' '+line[2];
}

function uniqueForm(es,token){
  const {card}=wordReading({word:token.raw,before:es.slice(0,token.start),after:es.slice(token.end)});
  const verb=card && resolveVerb(card.es,card);
  return singleCell(verb,token.value);
}

function singleCell(verb,wanted){
  if(!verb || verb.inf===wanted)return;
  // Syncretic forms such as caminamos need the explicit tense from a template.
  const forms=[];
  for(const tense of Object.keys(TENSES)){
    conjugate(verb,tense).forEach((surface,person)=>{
      if(surface===wanted)forms.push({inf:verb.inf,tense,person});
    });
  }
  if(forms.length===1)return forms[0];
}

function spans(row,es,card,model){
  const slots=new Map(),occupied=new Set();
  function insert(surface,info){
    if(!surface)return;
    const words=tokens(surface);
    const at=model.flatMap((_,i)=>words.length && words.every((t,j)=>model[i+j]?.value===t.value)?[i]:[]);
    if(at.length!==1 || words.some((_,j)=>occupied.has(at[0]+j)))return;
    const i=at[0],end=i+words.length;
    for(let j=i;j<end;j++)occupied.add(j);
    const label=es.slice(model[i].start,model[end-1].end);
    slots.set(i,{...info,i,end,surface:label});
  }
  if(row.answer){
    // Example cards often test a verb through an inflected word (abro).
    // A unique paradigm cell can identify a bad ending. The example alone
    // never gives the learner an extra successful conjugation.
    const source=card?.source || card;
    const lemma=source?.es || row.headword;
    const derived=!row.inf && lemma && singleCell(resolveVerb(lemma,source),signature(row.answer));
    insert(row.answer,{primary:true,card:row.inf?undefined:card,
      form:row.inf && isForm(row)?row:derived || undefined,
      inferred:!!derived,lexical:!!derived,contrasts:row.options});
  }
  for(const support of row.support || [])insert(support.surface,support);
  for(const form of [...(row.forms || []),...Object.values(row.slots || {})]){
    if(isForm(form))insert(conjugate(resolveVerb(form.inf),form.tense)[form.person],{form});
  }
  // Keep agreement attached to its number even in a supporting time slot.
  // The temporary combination itself never acquires a review record.
  const times=new Set();
  timeSpans(es,times);
  for(const time of times)insert(time.es,{time});
  for(const [i,token] of model.entries()){
    if(occupied.has(i))continue;
    const form=uniqueForm(es,token);
    if(form)insert(token.raw,{form,inferred:true});
  }
  // Allow an explicit review of an unambiguous supporting sense. Its presence
  // in the model alone is never enough to establish a vocabulary error.
  for(const card of sentenceCards({},es).sort((a,b)=>b.es.length-a.es.length))insert(card.es,{card});
  for(const [i,t] of model.entries())if(!occupied.has(i))slots.set(i,{i,end:i+1,surface:t.raw});
  return [...slots.values()].sort((a,b)=>a.i-b.i);
}

function candidates(part){
  const forms=part.form && resolveVerb(part.form.inf);
  const verbs=forms?[forms.inf,...Object.keys(TENSES).flatMap(t=>conjugate(forms,t))]:[];
  return [[part.surface,'exact'],...verbs.map(s=>[s,'error']),
    ...(part.contrasts||[]).map(s=>[s,'error']),...(part.forms||[]).map(s=>[s,'agreement'])];
}

// A finite, ordered alignment. Only authored replacements and known
// inflections may change the length of a span. An unknown clause invalidates
// automatic negatives, without hiding the pieces available for manual review.
export function answerParts(row,text,card,es=row.es,st){
  if(!text || !es || text.length>600 || es.length>500)return;
  const model=tokens(es),attempt=tokens(text);
  if(model.length<2 || !attempt.length || model.length>65)return;
  const contracted=contractionIndex(attempt,model);
  if(contracted>=0){
    const a=attempt[contracted],b=attempt[contracted+1];
    attempt.splice(contracted,2,{raw:text.slice(a.start,b.end),value:a.value+' el',start:a.start,end:b.end});
  }
  const parts=spans(row,es,card,model);
  // « Nada » may be an explicit form of nadar. Only the authored verb
  // slot can override a polarity check. Preserve negation everywhere else.
  const polarity=words=>words.filter((t,i)=>negation.test(t.value) &&
    !(t.value==='nada' && parts.some(p=>!p.inferred && p.form?.inf==='nadar' &&
      model[p.i].value==='nada' && p.i===i))).map(t=>t.value).join(' ');
  if(polarity(model)!==polarity(attempt))return;
  // Align a single omitted word only if the entire remainder agrees and
  // the gap is unique. Do not shift the blame onto every following word.
  const gaps=model.length===attempt.length+1 ? model.flatMap((_,i)=>
    attempt.every((t,j)=>t.value===model[j+(j>=i?1:0)].value)?[i]:[]) : [];
  let cursor=0;
  for(const part of parts){
    const {i,end,surface}=part;
    const matches=candidates(part).map(([s,kind])=>({words:tokens(s),kind})).filter(({words})=>
      words.length && words.every((word,j)=>word.value===attempt[cursor+j]?.value));
    const valid=matches.find(m=>m.kind==='exact') || matches.sort((a,b)=>b.words.length-a.words.length)[0];
    const omitted=gaps.length===1 && gaps[0]>=i && gaps[0]<end;
    // In « voy a ir », the first word is itself a form of ir. Prefer
    // another complete near-future form over matching just the auxiliary.
    const requested=part.lexical && part.card ? {...part.form,card:part.card.source || part.card} : part.form;
    const full=end-i>1 && requested && valid?.kind!=='exact' &&
      verbSwap(st,requested,attempt.slice(cursor,cursor+end-i).map(t=>t.raw).join(' '));
    const length=omitted ? end-i-1 : full ? end-i : valid?.words.length || end-i;
    const actual=attempt.slice(cursor,cursor+length);
    part.actual=actual.map(t=>t.raw).join(' ');
    part.kind=omitted ? (part.form && !length ? 'error' : 'unknown') : valid?.kind || (actual.length===length && spelling(part.actual,surface)?'slip':'unknown');
    // The learner accepts missing stress marks, even when the unaccented
    // token is also a different cell (llegó → llego). Do this before swaps.
    if(!omitted && part.kind!=='exact' && acceptedAccent(part.actual,surface)){
      part.kind='slip';
      part.accent=true;
    }
    if(part.form && !omitted && !part.accent && part.kind!=='exact'){
      part.swap=full || verbSwap(st,requested,part.actual);
      if(part.swap)part.kind=part.swap.kind==='uncertain'?'unknown':'error';
    }
    if(part.kind!=='exact'){
      if(pronoun.test(model[i].value) || pronoun.test(actual[0]?.value))return;
      const offsets=omitted ? [model[gaps[0]]] : model.slice(i,end).filter((t,j)=>t.value!==actual[j]?.value);
      // A repair is always one token from the original bilingual model.
      const focus=part.card?.source || part.card || part.time;
      const token=offsets.length===1 && (omitted || actual.length===end-i) && offsets[0];
      if(token)part.repair={expectedWord:token.raw,expectedRange:[token.start,token.end]};
      if(focus && !part.form && signature(focus.es)===signature(surface)){
        const index=token ? model.indexOf(token)-i : undefined;
        const change=componentChange(focus,part.actual,index);
        if(change){
          Object.assign(part,change);
          // Only a unique gap with the entire remainder intact is certain.
          if(omitted && (part.primary || part.time))part.kind='error';
        }
      }
      if(part.time)part.card=part.component;
    }
    cursor+=length;
  }
  const changes=parts.filter(p=>p.kind!=='exact');
  // A second isolated difference need not erase an intact anchor. Require
  // fixed lengths and an unchanged content word before comparing two or more.
  const anchored=parts.some(p=>p.kind==='exact' && (p.form || p.card || p.time));
  const aligned=cursor===attempt.length && (changes.length===1 && (attempt.length===model.length || gaps.length===1)
    || changes.length>1 && anchored && parts.every(p=>tokens(p.actual).length===p.end-p.i));
  const clear=cursor===attempt.length && !changes.some(p=>p.kind==='unknown');
  if(!changes.length && !clear)return;
  const target=parts.find(p=>p.primary);
  for(const part of changes){
    // A missing stress accent in a mixed answer cannot become a second
    // penalty when the learner confirms a different problem.
    part.review=clear && !part.accent?part.kind:'ignore';
    if(part.form){
      const sense=part.lexical && part.card ? part.card.source || part.card :
        verbSense(st || {},resolveVerb(part.form.inf));
      if(sense)part.meaning=sense;
    }
  }
  return {es,fr:row.fr,parts,changes,target,clear,aligned};
}

// An open choice has no default 'wrong' meaning. Only offer a correction
// when one reviewed line is identifiable. Never use the partner's prompt.
export function dialogueParts(turn,text,st){
  const matches=new Map();
  const allowed=turn.options.flatMap((option,index)=>turn.target==null || turn.target===index?[index]:[]);
  for(const index of allowed){
    const option=turn.options[index];
    for(const es of [option.es,...option.alternatives || []]){
      const plan=answerParts({...option,es,forms:turn.grammar?[turn.grammar]:[]},text,undefined,undefined,st);
      if(plan?.clear && !plan.changes.length)return;
      // Omission can align with two answers even if only one of their
      // verbs has an unambiguous inflection. Neither can then be blamed.
      if(plan?.clear || plan?.aligned)matches.set(signature(es),{...plan,index});
    }
  }
  if(matches.size>1)return;
  const [unique]=matches.values();
  if(unique?.clear || allowed.length===1 && unique)return unique;
  if(allowed.length!==1)return;
  const [index]=allowed;
  const plan=answerParts({...turn.options[index],forms:turn.grammar?[turn.grammar]:[]},text,undefined,undefined,st);
  if(plan?.changes.length)return {...plan,index};
}

// Scope partial credit to the intersection of the intended and supplied
// senses. A changed support such as rojo for rojos cannot also earn a
// successful production under its canonical label in the very same turn.
export function observeMatches(st,plan,text,{helped,...context}={}){
  if(!text?.trim() || (!plan.clear && !plan.aligned))return;
  const omit=new Set(helped);
  const exclude=context.exclude;
  if(exclude)omit.add(typeof exclude==='string'?exclude:keyFor(exclude.source || exclude));
  for(const part of plan.changes){
    for(const card of [part.card,part.affected,part.meaning]){
      if(card)omit.add(keyFor(card.source || card));
    }
  }
  // A malformed frame can make the prose reader lose the clock entirely.
  // Intact reviewed constituents keep their original senses. Count each once
  // even if the same number or noun also occurs in the surrounding sentence.
  for(const part of plan.changes)for(const card of part.intact || []){
    if(omit.has(keyFor(card)))continue;
    recordContext(st,card);
    omit.add(keyFor(card));
  }
  observeSentence(st,plan.es,{...context,kind:'context',matched:text,helped:omit});
}

export function applyParts(st,plan,{repairs,assisted=false,dialogue=false,helped}={}){
  const seen=new Set();
  const {es,fr,parts,clear}=plan;
  for(const part of parts){
    const {review,form}=part;
    const card=part.repairOnly?undefined:part.component || part.card;
    if(part.localized && (assisted || [part.card,part.affected].some(c=>c && helped?.has(keyFor(c.source || c)))))continue;
    if(part.kind==='exact'){
      // Correct supporting words get context in observeMatches(). Do not
      // promote an inferred verb, a choice, or a sentence seen with help.
      if(!form || part.inferred || !clear || assisted || dialogue)continue;
    } else if(!review || review==='ignore')continue;
    if(part.accent)continue;
    const meaning=part.meaning || (form && helped?.size && verbSense(st,resolveVerb(form.inf)));
    if(meaning && helped?.has(keyFor(meaning)))continue;
    const lexical=part.swap?.target || (review==='meaning' && meaning);
    const key=lexical?keyFor(lexical):form?formKey(form):card?keyFor(card.source || card):null;
    if(key && (seen.has(key) || helped?.has(key)))continue;
    if(key)seen.add(key);
    if(part.swap){
      if(review==='error')recordSwap(st,part.swap,{assisted,helped});
      continue;
    }
    if(review==='meaning' && meaning){
      if(!assisted)recordWord(st,meaning,'miss');
      continue;
    }
    if(form && (review==='error' || part.kind==='exact')){
      grade(st,key,review==='error'?0:3,{count:false});
      continue;
    }
    if(card){
      if(!assisted && review==='error')rememberChoice(st,card,part.actual);
      recordWord(st,card,review==='error'?'miss':'corrected');
    }
    if(part.repair)queueRepair(st,es,part.repair,fr,repairs);
  }
}

// A correction can only reduce a penalty or select a review. It cannot
// manufacture an independent success. Nothing here persists learner text.
// One editable decision per aligned difference. If an entirely different
// reply cannot be aligned, ask only about the intended answer as a whole.
export function reviewAnswer(parent,result){
  const plan=result.parts;
  if(plan && (plan.clear || plan.aligned)){
    const box=showParts(parent,plan);
    if(box){plan.reviewed=true;return box;}
  }
  if(!result.uncertain && !result.comparison?.pronoun && result.comparison?.kind!=='typo')return;
  const slip=result.comparison.kind==='typo';
  const part={surface:slip && result.comparison.expectedWord || result.expected,kind:slip?'slip':'error',whole:true};
  const box=showParts(parent,{changes:[part]});
  const update=()=>{result.review=part.review};
  box.addEventListener('change',update);
  update();
  return box;
}

export function showParts(parent,plan){
  const box=document.createElement('div');
  box.className='answer-parts';
  const tip=document.createElement('small');
  tip.textContent='Ajuste la correction si besoin.';
  box.append(tip);
  for(const part of plan.changes){
    if(part.accent || (!part.whole && !part.repair && !part.card && !part.form))continue;
    const label=document.createElement('label');
    const word=document.createElement('span');
    word.lang='es';
    word.textContent=part.form ? part.surface : part.repair?.expectedWord || part.componentSurface || part.surface;
    if(part.swap)word.textContent+=' · '+swapNote(part.swap);
    const select=document.createElement('select');
    const distinguish=part.meaning && !part.swap;
    if(distinguish)word.textContent+=' · '+part.meaning.fr;
    const choices=[['ignore','Réponse valable'],['slip','Petite faute'],['error',distinguish?'Conjugaison':'À revoir']];
    if(distinguish)choices.push(['meaning','Sens du verbe']);
    for(const [key,name] of choices)
      select.add(new Option(name,key));
    function paint(){
      part.review=select.value;
      label.dataset.review=part.review;
    }
    select.value=['agreement','slip'].includes(part.kind)?'slip':'error';
    select.onchange=paint;
    paint();
    label.append(word,select);
    box.append(label);
  }
  if(box.children.length>1){
    parent.append(box);
    return box;
  }
}
