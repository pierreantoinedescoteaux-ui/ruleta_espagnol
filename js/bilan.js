import { keyFor } from './stars.js';
// Keep only the expected material for this round. No transcript is persisted.
export function scoreDetails(heading,misses,{cards=[],mark,after=heading}={}){
  const box=document.createElement('section');
  box.className='score-details';
  box.hidden=true;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='score-toggle';
  trigger.textContent=heading.textContent;
  trigger.setAttribute('aria-label',heading.textContent+' · Détail des réponses');
  trigger.setAttribute('aria-expanded','false');
  trigger.dataset.advance='off';
  trigger.onclick=()=>{
    box.hidden=!box.hidden;
    box.toggleAttribute('data-advance-hold',!box.hidden);
    trigger.setAttribute('aria-expanded',String(!box.hidden));
  };
  heading.replaceChildren(trigger);
  after.after(box);
  const marked=new Set();
  const lines=(items,label)=>{
    const title=document.createElement('b');
    title.textContent=label;
    box.append(title);
    for(const item of items){
      const row=document.createElement('div');
      const spanish=document.createElement('b');
      spanish.lang='es';
      spanish.textContent=item.es;
      row.append(spanish);
      if(item.fr)row.append(' · '+item.fr);
      if(mark && item.card){
        const key=keyFor(item.card.source || item.card);
        if(!marked.has(key))row.append(mark(item.card));
        marked.add(key);
      }
      box.append(row);
    }
  };
  lines(misses,misses.length?'À reprendre':'Aucune erreur');
  if(cards.length)lines(cards.map(card=>({...card,card})),'Autres mots pratiqués');
  return box;
}

import { medallion, notePromotion } from './medallion.js';
import { topicArt } from './topic-art.js';
export const tierLabels=['Libre','Bronze','Argent','Or'];
export function medalMoment(host,pack,level){
  const won=document.createElement('div');
  won.className='medal-moment level-won';
  won.dataset.medal=level;
  won.setAttribute('role','status');
  const token=medallion(level,topicArt(pack.artId || pack.id),'★');
  const title=document.createElement('strong');
  title.textContent=['','Médaille de bronze','Médaille d’argent','Médaille d’or'][level];
  const caption=document.createElement('span');
  caption.textContent=pack.title;
  won.append(token,title,caption);
  notePromotion(pack.id,level);
  host.prepend(won);
  return won;
}

export function foldActions(host){
  const buttons=[...host.children].filter(el=>el.matches('.quiz-next,.quiz-back'));
  if(buttons.length<=3)return;
  const extras=document.createElement('details');
  extras.className='other-actions';
  const summary=document.createElement('summary');
  summary.textContent='Autres options';
  extras.append(summary);
  buttons[1].after(extras);
  extras.append(...buttons.slice(2));
}
