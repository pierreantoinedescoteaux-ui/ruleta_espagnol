// Permanent content identities are independent of the original, sometimes
// bilingual, review keys. Private entries never enter this shared registry.
import { uniqueCards } from './catalog.js';
import { sentenceTerms } from './sentence-terms.js';
import { supplemental } from './rule-words.js';
import { keyFor } from './stars.js';
import { catalogSenses, addedSenses, supportingSenses } from './word-sense-data.js';

const pair=(es,fr)=>JSON.stringify([es,fr]);
const course=new Map(uniqueCards.map(c=>[pair(c.es,c.fr),c]));
const terms=new Map([...sentenceTerms,...supplemental].map(c=>[pair(c.es,c.fr),c]));
const byKey=new Map(), cards=new Map(), ids=new Map(), recipes=new Map();
function register(id,es,fr,card){
  if(card){
    cards.set(id,card);
    byKey.set(keyFor(card),id);
    ids.set(pair(es,fr),id);
  }
}
for(const [id,es,fr,parts,fixed] of [...catalogSenses,...supportingSenses]){
  register(id,es,fr,(id.startsWith('w')?course:terms).get(pair(es,fr)));
  if(parts)recipes.set(id,{ids:parts.split(' '),fixed});
}
export const extraWords=addedSenses.map(([id,es,fr,pos])=>{
  // Reuse the exact original sentence card, including its old progress key.
  const card=terms.get(pair(es,fr)) || {id,es,fr,pos,senseId:id,category:'Mots des expressions'};
  register(id,es,fr,card);
  return card;
});
export const cardForSense=id=>cards.get(id);
export function senseIdFor(item){
  const card=item?.source || item;
  if(!card)return;
  if(card.id?.startsWith('mine-'))return byKey.get(card.catalogKey) ?? card.id;
  return ids.get(pair(card.es,card.fr));
}
export function wordTokens(text){
  return Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu),m=>({
    word:m[0],start:m.index,end:m.index+m[0].length
  }));
}
const article=/^(el|la|los|las|un|una|unos|unas)$/u;
const lower=s=>s.normalize().toLowerCase();
export function isExpression(es){
  const words=wordTokens(es);
  return words.length>1 && (words.length>2 || !article.test(lower(words[0].word)) || lower(es)==='una más');
}
export function lemmaFor(card){
  if(!card?.es || isExpression(card.es))return '';
  return lower(wordTokens(card.es).at(-1)?.word || '');
}
const functional=new Set('a al de del por para desde con sin hasta en se me te nos lo le les y o que'.split(' '));
function slot(token,id){
  const card=cardForSense(id) || null;
  const form=lower(token.word);
  const grammar=!!(functional.has(form) || (article.test(form) && card?.es!=='uno'));
  return {...token,card,grammar,senseId:id || null,status:card?'linked':'undecided'};
}

// A personal entry can reuse a whole reviewed pair. Otherwise allow only
// literal, unambiguous words observed in transparent bilingual contexts.
// Avoid five-character stems, accent folding and guessing a first homograph.
let lexemes;
function offlineIndex(){
  if(lexemes)return lexemes;
  lexemes=new Map();
  function add(word,id){
    if(!lexemes.has(word))lexemes.set(word,new Set());
    lexemes.get(word).add(id);
  }
  for(const [id,card] of cards){
    const lemma=lemmaFor(card);
    if(lemma)add(lemma,id);
    const recipe=recipes.get(id);
    if(recipe)wordTokens(card.es).forEach((t,i)=>add(lower(t.word),recipe.ids[i]));
  }
  return lexemes;
}
const risky=new Set('ser estar tener haber hacer dar ir poder deber poner llevar tomar pasar quedar ver salir venir volver decir saber querer navegar creer social fijo civil centro'.split(' '));
function infer(tokens,fr){
  const words=wordTokens(lower(fr)).map(t=>t.word);
  const index=offlineIndex();
  return tokens.map(t=>{
    const word=lower(t.word);
    const options=index.get(word);
    if(!options || options.size!==1 || risky.has(word) || functional.has(word) || article.test(word))return slot(t);
    const [id]=options;
    const candidate=cards.get(id);
    if(!candidate || recipes.has(id) || risky.has(lemmaFor(candidate)))return slot(t);
    const gloss=lower(candidate.fr).replace(/^(?:(?:le|la|les|un|une|des) |l[’'])/u,'');
    if(!/^\p{L}{3,}$/u.test(gloss) || !words.includes(gloss))return slot(t);
    return slot(t,id);
  });
}
const normalized=s=>wordTokens(lower(s)).map(t=>t.word).join(' ');
let personalPairs;
function personalRecipe(card){
  if(!personalPairs){
    personalPairs=new Map();
    for(const [id,recipe] of recipes){
      const entry=cards.get(id);
      if(!entry)continue;
      const es=normalized(entry.es);
      if(!personalPairs.has(es))personalPairs.set(es,new Map());
      const options=personalPairs.get(es),fr=normalized(entry.fr);
      options.set(fr,options.has(fr)?null:recipe);
    }
  }
  const options=personalPairs.get(normalized(card.es));
  return {match:options?.get(normalized(card.fr)),conflict:!!options};
}
export function decomposition(item){
  const card=item?.source || item;
  if(!card?.es || !card.fr)return;
  const mine=card.id?.startsWith('mine-');
  const local=mine && personalRecipe(card);
  const recipe=recipes.get(ids.get(pair(card.es,card.fr))) || local?.match;
  if(recipe){
    const parts=wordTokens(card.es).map((t,i)=>slot(t,recipe.ids[i]));
    return {fixed:recipe.fixed,parts,reviewed:true};
  }
  if(!mine || !isExpression(card.es))return;
  const tokens=wordTokens(card.es);
  // Same Spanish with a conflicting cue may be a new idiom. Do not
  // re-enable its literal readings through the partial matcher.
  const parts=local.conflict?tokens.map(t=>slot(t)):infer(tokens,card.fr);
  return {fixed:false,parts,reviewed:false};
}

// The generator selects IDs before inflection. Bind the selected sense to
// its actual occurrence, never to the first homograph in catalogue order.
// Offset is a UTF-16 character position in the submitted Spanish.
export function generatedSlots(text,bindings){
  const words=wordTokens(text);
  const result=[],used=new Set();
  for(const {senseId,start} of bindings){
    const card=cardForSense(senseId);
    if(!card || recipes.has(senseId))throw Error('Unknown word sense '+senseId);
    const lemma=lemmaFor(card);
    const matches=words.filter(t=>(start==null || t.start===start) &&
      (lower(t.word)===lemma || offlineIndex().get(lower(t.word))?.has(senseId)));
    if(matches.length!==1 || used.has(matches[0].start))throw Error('Missing or ambiguous generated slot '+senseId);
    const token=matches[0];
    used.add(token.start);
    result.push({card,surface:token.word,start:token.start});
  }
  return result;
}
