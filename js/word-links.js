// Read-only, lazily indexed neighbours. No new cards or progress keys.
import { uniqueCards } from './catalog.js';
import { senseFor, conceptCards } from './connections.js';
import { usageNotes } from './meaning-map.js';
import { keyFor, starButton } from './stars.js';
import { checkWord, evidenceFor, observe, recordWord, reviewPriority } from './review.js';
import { speak, hasVoice } from './audio.js';

let cache;
function index(){
  if(cache)return cache;
  const themes=new Map();
  const add=(map,key,card)=>{
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(card);
  };
  for(const c of uniqueCards){
    const s=senseFor(c);
    if(!s || c.contextOnly || c.target)continue;
    for(const key of themeKeys(s))add(themes,key,c);
  }
  return cache=themes;
}
function themeKeys(s){
  // Keep full paths separate even if the last labels coincide.
  return [...(s.field?['field:'+s.field]:[]),JSON.stringify([s.pos,...s.paths[0]])];
}

export function wordLinks(card,st,now=Date.now()){
  if(!card || card.id?.startsWith('mine-') || card.target || card.contextOnly)return;
  const s=senseFor(card);
  if(!s)return;
  const themes=index();
  const others=candidate=>candidate.es!==card.es && keyFor(candidate)!==s.id;
  const note=usageNotes[s.concept];
  const synonyms=note ? conceptCards(s.concept).filter(others) : [];
  let related=[],label;
  for(const key of themeKeys(s)){
    const seen=new Set();
    related=(themes.get(key)||[]).filter(c=>{
      if(!others(c) || seen.has(c.es) || synonyms.includes(c) || c.fr===card.fr)return false;
      seen.add(c.es);
      return true;
    });
    if(related.length){
      label=key.startsWith('field:')?s.field:s.paths[0].at(-1);
      break;
    }
  }
  if(!related.length && !synonyms.length)return;
  // Prefer unseen vocabulary, then due or weak cards. Seeing the suggestions
  // alone is not a scored attempt. Keep the order stable within each opening.
  const rank=c=>evidenceFor(st,c).shown ? reviewPriority(st,c,now) : 8;
  related.sort((a,b)=>rank(b)-rank(a));
  return {synonyms,note,related,label};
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
    else recordWord(st,target,result==='exact'?'recalled':'corrected');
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

function exercise(panel,card,st,save,note){
  const respond=synonymRound(st,card);
  if(!respond)return;
  const box=add(panel,'div','sense-exercise');
  const label='Comment dire « '+card.es+' » autrement ?';
  add(box,'div','sense-title',label);
  const line=add(box,'div','sense-compose');
  const input=add(line,'input','sense-input');
  input.lang='es';
  input.autocomplete='off';
  input.spellcheck=false;
  input.placeholder='En espagnol';
  input.setAttribute('aria-label',label);
  const send=button(line,'Vérifier',()=>submit(false),'sense-submit');
  const reveal=button(box,'Voir la réponse',()=>submit(true),'sense-reveal');
  const feedback=add(box,'div','sense-msg');
  feedback.setAttribute('role','status');
  input.onkeydown=e=>{
    if(e.key==='Enter' && !e.isComposing){e.preventDefault();submit(false)}
  };
  function submit(show){
    const answer=respond(input.value.trim(),show);
    if(!answer)return;
    if(!answer.target){
      feedback.textContent='Essaie une autre formulation ou regarde la réponse.';
      return;
    }
    send.disabled=reveal.disabled=true;
    line.remove();
    reveal.remove();
    const {target,result}=answer;
    feedback.classList.toggle('sense-correct',result==='exact');
    feedback.textContent=result==='shown'?'Autre formulation':result==='exact'?'Bien joué !':
      result==='accent'?'Oui, attention à l’accent.':'Oui, vérifie l’article.';
    linkRow(box,target,st,save);
    add(box,'div','sense-note',note);
    save();
    document.dispatchEvent(new Event('reviewchange'));
  }
}

export function attachWordLinks(details,parent,card,st,save){
  if(!st || !save)return;
  function mount(){
    if(!details.open)return;
    details.removeEventListener('toggle',mount);
    const links=wordLinks(card,st);
    if(!links)return;
    const panel=add(parent,'div','sense-panel');
    if(links.synonyms.length===1)exercise(panel,card,st,save,links.note);
    if(!links.related.length)return;
    const more=button(panel,'Autres mots · '+links.label,toggle,'sense-more');
    const list=add(panel,'div','sense-list');
    list.hidden=true;
    more.setAttribute('aria-expanded','false');
    let start=0;
    function show(){
      list.replaceChildren();
      const group=links.related.slice(start,start+3);
      for(const c of group)linkRow(list,c,st,save);
      if(links.related.length>3)button(list,start+3>=links.related.length?'Revenir au début':'Mots suivants',()=>{
        start=start+3>=links.related.length?0:start+3;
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
