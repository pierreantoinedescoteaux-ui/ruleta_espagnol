import { metadata } from './taxonomy.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { timeCue } from './free-data.js';

export const normalized=text=>text.toLowerCase().normalize('NFC');
const keys=text=>[...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
const withoutArticle=text=>text.replace(/^(el|la|las|los|un|una) /u,'');
const plural=text=>text.endsWith('ón')?text.slice(0,-2)+'ones':text==='cóndor'?'cóndores':
  text+(/[aeiou]$/u.test(text)?'s':'es');
export function slot(card,index){
  const {es,example}=card;
  if(!example || !card.translation)return;
  const tokens=keys(example);
  const pos=metadata(card).pos;
  const verb=pos==='Verbe' && resolveVerb(es,card);
  const forms=[es,withoutArticle(es)];
  if(verb)forms.push(conjugate(verb,'pres')[card.examplePersons?.[index] ?? 0]);
  // Prefer the reviewed inflections when available (e.g. marrón → marrones).
  if(pos==='Adjectif' && card.agreement)forms.push(...card.agreement.map(([form])=>form));
  else if(['Nom','Adjectif'].includes(pos))forms.push(plural(withoutArticle(es)));
  for(const form of new Set(forms)){
    const target=keys(normalized(form)).map(m=>m[0]);
    if(!target.length || target.length>=tokens.length)continue;
    const hits=[];
    for(let i=0;i<=tokens.length-target.length;i++){
      if(target.every((w,j)=>normalized(tokens[i+j][0])===w))hits.push(i);
    }
    if(!hits.length)continue;
    // Distinguish the object pronoun in « ¿La maleta? La dejé… ».
    if(hits.length>1 && !(['la','las','los'].includes(es) && hits.length===2 &&
      example[tokens[hits[1]].index-2]==='?'))continue;
    const first=hits.at(-1),last=tokens[first+target.length-1];
    const start=tokens[first].index,end=last.index+last[0].length;
    return {before:example.slice(0,start),answer:example.slice(start,end),after:example.slice(end),pos};
  }
}

// Keep the original sense and review key. Use the same verified slot as
// sentence practice, including the second "la" in "¿La maleta? La dejé…".
export function wordCue(card){
  const {es,fr,example,translation}=card;
  const plain={prompt:timeCue(es,fr),answer:es,targets:[es]};
  if(!example || !translation || card.contextOnly || card.base ||
    (card.source && (es!==card.source.es || fr!==card.source.fr)))return plain;
  const {pos,category}=metadata(card);
  if(category!=='Compléments' && !['Préposition','Conjonction'].includes(pos))return plain;
  const match=slot(card,0);
  if(!match || normalized(match.answer)!==normalized(es))return plain;
  return {prompt:translation,answer:es,gap:match.before+'___'+match.after,
    full:example,targets:[es,example]};
}

export function showGap(parent,cue){
  if(!cue.gap)return;
  const line=document.createElement('p');
  line.className='word-gap';
  line.lang='es';
  line.textContent=cue.gap;
  parent.append(line);
}

// Leave at least one letter to retrieve. Short forms like "te" never
// reveal the whole answer. Longer phrases reveal more of each word.
export function letterHints(text){
  const mask=more=>text.replace(/\p{L}+/gu,w=>{
    const count=w.length===1?0:more?Math.min(w.length-1,Math.ceil(w.length/2)):1;
    return w.slice(0,count)+'•'.repeat(w.length-count);
  });
  return [...new Set([mask(false),mask(true)])];
}

export function progressiveHint(button,clue,text,onHelp,offerChoices){
  const hints=letterHints(text);
  button.onclick=()=>{
    onHelp();
    clue.textContent=hints.shift();
    if(hints.length)button.textContent='Plus de lettres';
    else if(offerChoices){
      button.textContent='Voir les choix';
      button.onclick=offerChoices;
    }else button.disabled=true;
  };
}
