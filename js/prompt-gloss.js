// Align the displayed French with the actual Spanish model. Never search
// unrelated dictionary hits or infer a translation by word position.
import { glossForms, readingGloss } from './gloss.js';
import { sentenceCards } from './sentence-memory.js';
import { frenchVerbWords } from './sentences.js';
import { keyFor } from './stars.js';

const lower=text=>text.toLowerCase().normalize('NFC');
const words=text=>Array.from(text.matchAll(/\p{L}[\p{L}\p{M}]*/gu),m=>({
  word:m[0],value:lower(m[0]),start:m.index,end:m.index+m[0].length
}));
const article=/^(?:(?:le|la|les|un|une|des) |l[’'])/iu;
const weak=/^(?:je|tu|il|on|ils|a|au|aux|le|la|les|un|une|des|du|de|en|est|et|que|ce|se|te|me|ne|ou)$/u;
const identity=hit=>JSON.stringify([lower(hit.es),hit.card && keyFor(hit.card),hit.inf]);

function align(fr,model,card,cards) {
  // A direct word cue already identifies the requested meaning. Keep its
  // own wording and key even when a notebook entry has another sense.
  if(card?.fr && lower(model)===lower(card.es) && lower(fr)===lower(card.fr)){
    const verb=(!card.pos || card.pos==='Verbe') && glossForms(model,lower(model)).length>0;
    return [{start:0,end:fr.length,word:fr,es:model,card,inf:verb?lower(model):undefined,
      reading:{card,lines:[card.fr],hint:verb?{...card,pos:'Verbe'}:card}}];
  }
  const tokens=words(fr),matches=new Map();
  function offer(label,hit){
    label=label?.replace(/ \(.+\)$/u,'');
    if(!label || /[·/;,()]/.test(label))return;
    const phrase=words(label);
    if(!phrase.length || phrase.length>6)return;
    if(phrase.length===1 && (weak.test(phrase[0].value) || phrase[0].value.length<2))return;
    for(const [i,token] of tokens.entries()){
      if(!phrase.every(({value},j)=>tokens[i+j]?.value===value))continue;
      const start=token.start,end=tokens[i+phrase.length-1].end;
      const word=fr.slice(start,end);
      if(/[.,;!?]/.test(word))continue;
      const range=start+'-'+end;
      if(!matches.has(range))matches.set(range,new Map());
      matches.get(range).set(identity(hit),{...hit,start,end,word});
    }
  }
  for(const {word,value,start,end} of words(model)){
    // In a colour example the nouns may have opposite genders in French
    // and Spanish. Only the actual pair tells us that blanches = blancos.
    if(card?.example===model && card.translation===fr && card.agreement?.some(([es])=>value===es)){
      for(const [,label] of card.agreement){
        offer(label,{es:value,card,reading:{card,hint:card,lines:[label]}});
      }
      continue;
    }
    const reading=readingGloss({word,before:model.slice(0,start),after:model.slice(end)},cards);
    const {hint,card:meaning,lines}=reading;
    if(!hint?.fr)continue;
    if(hint.pos==='Verbe'){
      const inf=hint.es;
      const hit={es:value,inf,card:meaning,reading};
      if(inf===value)for(const label of hint.fr.split(', '))offer(label,hit);
      // For example, Spanish tú selects vuelves even though both je and
      // tu have the French form reviens. Inversion leaves this link intact.
      for(const form of glossForms(word,inf)){
        for(const label of frenchVerbWords(inf,form.tense,form.person))offer(label,{...hit,form});
      }
      continue;
    }
    const hit={es:hint.pos==='Nom' || hint.es.includes(' ')?hint.es:value,card:meaning,reading};
    if(meaning || lines.length===1)offer(hint.fr.replace(article,''),hit);
    if(hint.es==='los tenis'){
      offer('chaussures',hit);
      offer('baskets',hit);
    }
    if(hint.es==='para qué'){
      offer('à quoi',hit);
      offer('pour quoi faire',hit);
    }
    if(hint.es==='cuáles' || hint.es==='quiénes'){
      offer('lesquels',hit);
      offer('lesquelles',hit);
    }
  }
  // Reviewed multiword clues are indivisible. Do not guess one of the
  // meanings of a component or a replacement for the authored article.
  for(const c of sentenceCards({notebook:{cards}},model)){
    if(!c.es.includes(' ') || !c.fr || !lower(model).includes(lower(c.es)))continue;
    const reading={hint:c,lines:[c.fr],card:c};
    offer(c.fr.replace(article,''),{es:c.es,card:c,reading});
  }
  return [...matches.values()].filter(group=>group.size===1).map(group=>[...group.values()][0]);
}

export function promptHints(fr,model,{card,cards}={}){
  if(!fr || !model)return [];
  const models=Array.isArray(model)?model:[model];
  const [first,...others]=models.filter(Boolean).map(text=>align(fr,text,card,cards));
  if(!first)return [];
  // An open dialogue can have several answers. Only reveal a shared word.
  const hits=first.filter(hit=>others.every(list=>list.some(other=>
    hit.start===other.start && hit.end===other.end && identity(hit)===identity(other))));
  const selected=[];
  for(const hit of hits.sort((a,b)=>(b.end-b.start)-(a.end-a.start))){
    if(!selected.some(t=>t.start<hit.end && hit.start<t.end))selected.push(hit);
  }
  return selected.sort((a,b)=>a.start-b.start);
}

export function promptGloss(element,model,{card,onHelp,cards}={}){
  const fr=element.textContent;
  const hits=promptHints(fr,model,{card,cards});
  // Unaligned words still open an editable French dictionary search.
  // Never assign a guessed Spanish sense or credit it as a direct hint.
  const children=[];
  function plain(start,end){
    let cursor=start;
    for(const token of words(fr.slice(start,end))){
      if(token.word.length<3 || weak.test(token.value))continue;
      const button=document.createElement('button');
      button.type='button';
      button.dataset.promptSearch='';
      button.textContent=token.word;
      button.setAttribute('aria-label','Chercher dans le dico · '+token.word);
      button.onclick=()=>button.dispatchEvent(new CustomEvent('promptlookup',{bubbles:true,detail:token.word}));
      children.push(fr.slice(cursor,start+token.start),button);
      cursor=start+token.end;
    }
    children.push(fr.slice(cursor,end));
  }
  let cursor=0;
  for(const hit of hits){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.promptTerm='';
    button.textContent=hit.word;
    button.setAttribute('aria-label','Traduire et écouter · '+hit.word);
    button.revealTerm=personal=>{
      let result=hit;
      if(personal?.length && personal!==cards){
        // A competing private homograph may block attribution on a tap.
        const existing=promptHints(fr,model,{card,cards:personal}).find(t=>
          t.start===hit.start && t.end===hit.end && t.es===hit.es);
        result=existing || {...hit,card:undefined,reading:{...hit.reading,card:undefined}};
      }
      if(onHelp)onHelp(result);
      else element.closest('dialog')?.dispatchEvent(new Event('studyhelp'));
      return result;
    };
    plain(cursor,hit.start);
    children.push(button);
    cursor=hit.end;
  }
  plain(cursor,fr.length);
  element.replaceChildren(...children);
}
