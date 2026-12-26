// All projections use the existing save. Resolving a recall clears its miss
// immediately, even if the next spaced review is still due later today.
import { keyFor } from './stars.js';
import { studyCards } from './study-cards.js';
import { recordWord, evidenceFor, availableWord } from './review.js';
import { repairModel } from './repairs.js';
import { weakItems } from './store.js';

export function mistakes(st) {
  const forms = weakItems(st);
  const repairs = st.repairs;
  const words = [];
  const catalog = studyCards(st);
  for (const [key,review] of Object.entries(st.wordReview)) {
    if (!(st.evidence[key]?.missed ?? review.missed)) continue;
    const card = catalog.get(key);
    if (card && availableWord(st,card)) words.push(card);
  }
  words.sort((a,b)=>st.wordReview[keyFor(a)].due-st.wordReview[keyFor(b)].due);
  return {forms,repairs,words,total:forms.length+repairs.length+words.length};
}

// Older versions queued both a vocabulary miss and a blank from the same
// answer. Resolve exact bilingual matches only. Unknown or ambiguous legacy
// prompts get a guided model at practice time, never a guessed translation.
export function recoverRepairs(st){
  if(!st.repairs.some(r=>!r.fr))return false;
  const normalize=text=>text.trim().normalize().toLowerCase();
  const lookup=new Map();
  function index(es,fr,card){
    if(!es || !fr || fr.length>500 || fr.includes('___'))return;
    const key=normalize(es);
    if(!lookup.has(key))lookup.set(key,new Map());
    const senses=lookup.get(key);
    if(!senses.has(fr) || card)senses.set(fr,card);
  }
  for(const card of studyCards(st).values()){
    index(card.es,card.fr,card.contextOnly ? null : card);
    index(card.example,card.translation);
    for(const [es,fr] of card.moreExamples || [])index(es,fr);
  }
  let changed=false;
  st.repairs=st.repairs.filter(row=>{
    if(row.fr)return true;
    const senses=lookup.get(normalize(repairModel(row)));
    if(senses?.size!==1)return true;
    const [[fr,card]]=senses;
    changed=true;
    if(!card){
      row.fr=fr;
      return true;
    }
    // Keep an existing miss and its due date, or respect a later recall.
    const evidence=evidenceFor(st,card), schedule=st.wordReview[keyFor(card)];
    if(!(evidence.recalled ?? (schedule?.level>0)) && !schedule?.missed)recordWord(st,card,'miss');
    return false;
  });
  return changed;
}
