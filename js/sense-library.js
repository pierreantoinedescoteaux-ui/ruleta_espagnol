// Browser inventory only. Supporting words keep their original learning
// keys and don't expand a unit's required vocabulary or its dialogue pool.
import { uniqueCards } from './catalog.js';
import { sentenceTerms } from './sentence-terms.js';
import { extraWords, lemmaFor } from './word-senses.js';
import { keyFor } from './stars.js';
import { hasAttempt, evidenceFor } from './word-evidence.js';

const courseKeys=new Set(uniqueCards.map(keyFor));
const support=new Map();
for(const card of [...sentenceTerms,...extraWords]){
  const key=keyFor(card);
  if(!courseKeys.has(key) && !support.has(key))support.set(key,card);
}
export const supportingWords={
  id:'expression-words',title:'Mots des expressions',items:[...support.values()]
};
const priorKeys=new Set([...courseKeys,...sentenceTerms.map(keyFor)]);
const newKeys=new Set(extraWords.map(keyFor).filter(key=>!priorKeys.has(key)));
export function awaitsPractice(st,card){
  return newKeys.has(keyFor(card)) && !evidenceFor(st,card).known && !hasAttempt(st,card);
}

// Apply filters to individual meanings before grouping. Keep the original
// first-match order and never use the folded search spelling as an identity.
export function groupMeanings(rows){
  const groups=new Map(),seen=new Set();
  for(const row of rows){
    const {card}=row;
    const key=keyFor(card);
    if(seen.has(key))continue;
    seen.add(key);
    const lemma=card.base ? '' : lemmaFor(card);
    const id=lemma?'lemma:'+lemma:'entry:'+key;
    if(!groups.has(id))groups.set(id,{lemma,entries:[]});
    groups.get(id).entries.push(row);
  }
  return [...groups.values()];
}
