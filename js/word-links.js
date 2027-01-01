// Read-only, lazily indexed neighbours. No new cards or progress keys.
import { uniqueCards } from './catalog.js';
import { senseFor, conceptCards } from './connections.js';
import { usageNotes } from './meaning-map.js';
import { nearbyPairs } from './nearby-data.js';
import { keyFor, starButton } from './stars.js';
import { observeSentence } from './sentence-memory.js';
import { decomposition } from './word-senses.js';
import { wordParts } from './word-parts.js';
import { wordStrength, checkWord, evidenceFor, observe, recordWord, reviewPriority } from './review.js';
import { speak, hasVoice } from './audio.js';

import { acceptedWords } from './accepted-answers.js';
import { synonymGroupOf, variants } from './phrase-variants.js';

// Require the bilingual sense. A second meaning of salir or llevar should
// never inherit the contrasts for movement.
const contrasts=new Map();
for(const [a,b] of [
  [['ir','aller'],['venir','venir']], [['salir','sortir'],['entrar','entrer']],
  [['llegar','arriver'],['salir','sortir']], [['llegar','arriver'],['ir','aller']],
  [['traer','apporter ici, vers moi'],['llevar','emporter là-bas, avec soi']],
  [['abrir','ouvrir'],['cerrar','fermer']], [['subir','monter'],['bajar','descendre']],
  [['comprar','acheter'],['vender','vendre']]
]){
  const find=([es,fr])=>uniqueCards.find(c=>c.es===es && c.fr===fr);
  const left=find(a),right=find(b);
  if(!left || !right)continue;
  for(const [from,to] of [[left,right],[right,left]]){
    const key=keyFor(from);
    contrasts.set(key,[...(contrasts.get(key)||[]),to]);
  }
}
// Reorder only eligible new vocabulary within the chosen subject.
export function pairIntroductions(pool){
  const left=new Set(pool),out=[];
  const byKey=new Map(pool.map(c=>[keyFor(c),c]));
  for(const card of pool){
    if(!left.delete(card))continue;
    out.push(card);
    for(const peer of contrasts.get(keyFor(card))||[]){
      const other=byKey.get(keyFor(peer));
      if(other && left.delete(other))out.push(other);
    }
  }
  return out;
}

let cache;
function index(){
  if(cache)return cache;
  const themes=new Map(),nearby=new Map(),prompts=new Map();
  const add=(map,key,card)=>{
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(card);
  };
  for(const c of uniqueCards){
    const s=senseFor(c);
    if(!s || c.contextOnly || c.target)continue;
    prompts.set(JSON.stringify([c.es,c.fr]),c);
    for(const key of themeKeys(s))add(themes,key,c);
  }
  // Resolve both ends by exact prompts, including cards with named IDs.
  // Retire a link if a translation changes or a new answer rule covers it.
  const equivalent=(x,y)=>variants(x.es,x.fr).includes(y.es) || checkWord(y.es,x)!=='miss';
  for(const pair of nearbyPairs){
    const [a,b]=pair.map(p=>prompts.get(JSON.stringify(p)));
    if(!a || !b || a.es===b.es || a.fr===b.fr)continue;
    if(equivalent(a,b) || equivalent(b,a))continue;
    add(nearby,keyFor(a),b);
    add(nearby,keyFor(b),a);
  }
  return cache={themes,nearby};
}
function themeKeys(s){
  // Keep full paths separate even if the last labels coincide.
  return [...(s.field?['field:'+s.field]:[]),JSON.stringify([s.pos,...s.paths[0]])];
}

export function wordLinks(card,st,now=Date.now()){
  if(!card || card.id?.startsWith('mine-') || card.target || card.contextOnly)return;
  const s=senseFor(card);
  if(!s)return;
  const {themes,nearby}=index();
  const others=candidate=>candidate.es!==card.es && keyFor(candidate)!==s.id;
  const note=usageNotes[s.concept];
  const synonyms=note ? conceptCards(s.concept).filter(others) : [];
  const pairs=contrasts.get(keyFor(card))||[];
  const forms=synonymGroupOf(card)?variants(card.es,card.fr):acceptedWords(card.es,card.fr);
  const aliases=[...new Set(forms)].filter(es=>es!==card.es && !synonyms.some(c=>c.es===es));
  const eligible=c=>others(c) && !synonyms.includes(c) && !pairs.includes(c) && !aliases.includes(c.es) && c.fr!==card.fr;
  let related=[],label;
  for(const key of themeKeys(s)){
    const seen=new Set();
    related=(themes.get(key)||[]).filter(c=>{
      if(seen.has(c.es) || !eligible(c))return false;
      seen.add(c.es);
      return true;
    });
    if(related.length){
      label=key.startsWith('field:')?s.field:s.paths[0].at(-1);
      break;
    }
  }
  const preferred=(nearby.get(s.id)||[]).filter(eligible);
  // Keep the original theme intact. Cross-theme links share its pager
  // without claiming that these cards belong in the same category.
  const extras=preferred.filter(c=>!related.some(x=>x.es===c.es));
  const suggestions=extras.length?related.concat(extras):related;
  if(!suggestions.length && !synonyms.length && !pairs.length && !aliases.length)return;
  // Prefer unseen vocabulary, then due or weak cards. Seeing the suggestions
  // alone is not a scored attempt. Keep the order stable within each opening.
  const rank=c=>evidenceFor(st,c).shown ? reviewPriority(st,c,now) : 8;
  suggestions.sort((a,b)=>rank(b)-rank(a) || Number(preferred.includes(b))-Number(preferred.includes(a)));
  if(extras.length)related=suggestions.filter(c=>!extras.includes(c));
  return {synonyms,note,related,label,suggestions,aliases,pairs};
}

// The source wording is visible. Only the other expression can earn recall.
// Unknown paraphrases stay ungraded and can be checked against the model.
export function synonymRound(st,card){
  const links=wordLinks(card,st);
  if(links?.synonyms.length!==1)return;
  const [target]=links.synonyms;
  let finished=false;
  return (text,reveal=false)=>{
    if(finished)return;
    const result=reveal?'shown':checkWord(text,target);
    if(result==='miss')return {result};
    finished=true;
    if(reveal)observe(st,target,'shown');
    else{
      recordWord(st,target,result==='exact'?'recalled':'corrected');
      if(result==='exact' && text.trim().includes(' '))observeSentence(st,text,{kind:'context',exclude:target});
    }
    return {result,target};
  };
}

function add(parent,tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}
function button(parent,label,run,cls=''){
  const b=add(parent,'button',cls,label);
  b.type='button';
  b.onclick=run;
  return b;
}

function linkRow(parent,card,st,save){
  const row=add(parent,'div','sense-row');
  const copy=add(row,'div','sense-copy');
  add(copy,'span','sense-es',card.es).lang='es';
  add(copy,'span','sense-fr',card.fr);
  if(hasVoice()){
    const audio=button(row,'♪',()=>{
      speak(card.es,st.settings.rate);
      if(!evidenceFor(st,card).shown){observe(st,card,'shown');save()}
    },'sense-audio');
    audio.innerHTML='<svg width="21" height="21" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
    audio.setAttribute('aria-label','Écouter · '+card.es);
  }
  row.append(starButton(card));
}

export function attachWordLinks(details,parent,card,st,save){
  if(!st || !save)return;
  const recipe=decomposition(card);
  const parts=recipe?.parts || wordParts(card).map(card=>({card,word:card.es}));
  if(parts.length){
    const box=add(parent,'div','library-parts');
    const draw=()=>{
      if(!details.open)return;
      box.replaceChildren();
      if(recipe?.fixed)add(box,'span','','Expression figée · score indépendant');
      for(const {card:word,word:surface} of parts){
        const part=add(box,'span','');
        add(part,'b','',surface).lang='es';
        if(!word){
          part.append(' · sens à préciser');
          continue;
        }
        if(recipe)part.append(' · '+word.fr);
        const score=wordStrength(st,word);
        part.append(' · '+(!score?'Non vu':score+' %'));
      }
    };
    details.addEventListener('toggle',draw);
    draw();
  }
  function mount(){
    if(!details.open)return;
    details.removeEventListener('toggle',mount);
    const links=wordLinks(card,st);
    if(!links)return;
    const panel=add(parent,'div','sense-panel');
    const n=links.synonyms.length+links.aliases.length;
    if(n){
      const box=add(panel,'div','sense-synonyms');
      add(box,'div','sense-title',n===1?'Synonyme':'Synonymes');
      for(const alt of links.synonyms)linkRow(box,alt,st,save);
      // Accepted surface forms without a card do not create study records.
      for(const text of links.aliases)add(box,'div','sense-es',text).lang='es';
      if(links.note)add(box,'div','sense-note',links.note);
    }
    if(links.pairs.length){
      const box=add(panel,'div','sense-compare');
      add(box,'div','sense-title','À comparer');
      for(const c of links.pairs)linkRow(box,c,st,save);
    }
    const {suggestions}=links;
    if(!suggestions.length)return;
    const title=suggestions.length>links.related.length?'Autres mots liés':'Autres mots · '+links.label;
    const more=button(panel,title,toggle,'sense-more');
    const list=add(panel,'div','sense-list');
    list.hidden=true;
    more.setAttribute('aria-expanded','false');
    let start=0;
    function show(){
      list.replaceChildren();
      const group=suggestions.slice(start,start+3);
      for(const c of group)linkRow(list,c,st,save);
      if(suggestions.length>3)button(list,start+3>=suggestions.length?'Revenir au début':'Mots suivants',()=>{
        start=start+3>=suggestions.length?0:start+3;
        show();
      },'sense-next');
    }
    function toggle(){
      if(!list.childElementCount)show();
      list.hidden=!list.hidden;
      more.setAttribute('aria-expanded',String(!list.hidden));
    }
  }
  if(details.open)mount();
  else details.addEventListener('toggle',mount);
}
