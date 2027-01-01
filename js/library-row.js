import { genderFor, wordHints } from './word-hints.js';
// Both shelves show a short grade next to the translation. The full
// explanation belongs to the expanded card, including its evidence source.
export const filterIcon='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v2l-7 8v5l-4 2v-7L3 6z"/></svg>';

export function showGrade(status,full,short){
  status.replaceChildren();
  if(!full)return;
  const brief=document.createElement('span');
  brief.className='grade-short';
  brief.textContent=short;
  const detail=document.createElement('span');
  detail.className='grade-long';
  detail.textContent=full;
  status.append(brief,detail);
  status.title=full;
}

// A word heading is only a disclosure. Scores, marks and study listeners
// remain on the individual cards. Render the children together on first use.
export function appendWord(parent,{lemma,entries},draw,open=false){
  if(entries.length===1)return draw(parent,entries[0]);
  const group=document.createElement('details');
  group.className='library-meanings';
  group.dataset.lemma=lemma;
  group.innerHTML=`<summary data-no-gloss><span class="word-copy"><b lang="es"></b><span></span></span>
    <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>`;
  const first=entries[0].card;
  const same=entries.every(({card})=>card.es===first.es && genderFor(card)===genderFor(first));
  const label=group.querySelector('b');
  label.textContent=same?first.es:lemma;
  if(same){
    group.classList.add('shared-label');
    const hints=wordHints(first,{compact:true});
    if(hints)label.append(hints);
  }
  group.querySelector('.word-copy>span').textContent=entries.length+' sens';
  parent.append(group);
  function expand(){
    if(!group.open || group.childElementCount>1)return;
    for(const row of entries)draw(group,row);
  }
  group.addEventListener('toggle',expand);
  if(open){
    group.open=true;
    expand();
  }
}
