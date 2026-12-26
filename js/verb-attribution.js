// A spelling difference is not enough. Resolve a *whole* form at the
// requested person and tense, after ruling out the target's own paradigm.
import { catalogVerbs, resolveVerb, roster, verbSense } from './verb-roster.js';
import { conjugate, regular } from './conjugate.js';
import { TENSES } from './verbs.js';
import { acceptedWords } from './accepted-answers.js';
import { keyFor } from './stars.js';
import { recordWord } from './review.js';
import { rememberPair } from './similar.js';

const norm=s=>s.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const indices=new Map(), builtins=new Set(catalogVerbs.map(v=>v.inf));
function lookup(st,tense,person,text){
  const id=tense+'|'+person;
  if(!indices.has(id)){
    const forms=new Map();
    for(const v of catalogVerbs){
      const form=conjugate(v,tense)[person];
      if(!forms.has(form))forms.set(form,[]);
      forms.get(form).push(v);
    }
    indices.set(id,forms);
  }
  const found=indices.get(id).get(text) || [];
  if(!st?.notebook?.cards?.length)return found;
  const privateVerbs=[...roster(st).mine.values()].filter(v=>!builtins.has(v.inf));
  return found.concat(privateVerbs.filter(v=>conjugate(v,tense)[person]===text));
}

export function targetForm(v,tense,text){
  return text===v.inf || regular(v,tense).includes(text) ||
    Object.keys(TENSES).some(t=>conjugate(v,t).includes(text));
}

// A whole Spanish sentence is eligible only when everything outside the
// requested slot is unchanged. Never search for a plausible word inside it.
export function verbSwap(st,{inf,tense,person,v,card},input,frame){
  if(!input || !Object.hasOwn(TENSES,tense) || !Number.isInteger(person) || person<0 || person>4)return;
  v??=resolveVerb(inf);
  if(!v)return;
  let text=norm(input);
  if(frame){
    const tail=norm(frame.after || ''),head=norm(frame.before || '');
    if(head && !text.startsWith(head+' ') || tail && !text.endsWith(' '+tail))return;
    text=text.slice(head?head.length+1:0,tail?-tail.length-1:undefined);
  }
  if(!text || targetForm(v,tense,text))return;
  const matches=lookup(st,tense,person,text);
  if(!matches.length)return;
  const target=card || verbSense(st || {},v);
  if(matches.length!==1 || !target)return {kind:'uncertain',target};
  const other=matches[0];
  const actual=verbSense(st || {},other);
  if(!actual)return {kind:'uncertain',target};
  // Shared French wording is a reason to withhold a penalty, never an
  // authorization to silently accept another verb in a strict form drill.
  const alternative=acceptedWords(v.inf,target.fr).includes(other.inf);
  return {kind:alternative?'alternative':target.fr===actual.fr?'overlap':'word',target,actual};
}

export function swapNote({kind,target,actual}){
  if(kind==='uncertain')return 'Plusieurs verbes possibles. Conjugaison inchangée.';
  if(kind==='alternative' || kind==='overlap')return 'Autre verbe possible selon le contexte. Conjugaison inchangée.';
  return actual.es+' = '+actual.fr+' · '+target.es+' = '+target.fr+'. Conjugaison inchangée.';
}

// A prompt that already gave the infinitive can't test lexical recall.
// Even there, keep an observed mix-up available for deliberate comparison.
export function recordSwap(st,swap,{visible=false,assisted=false,helped}={}){
  if(!swap || swap.kind!=='word' || assisted || helped?.has(keyFor(swap.target)))return;
  if(!visible)recordWord(st,swap.target,'miss');
  rememberPair(st,swap.target,swap.actual);
}
