// The same coffee-leaf crest is struck in the results and set on the route.
// Only live promotions are announced. Existing awards aren't queued on load.
const promotions=new Map();
export const notePromotion=(id,rank)=>promotions.set(id,rank);
export function pendingMedal(unit){
  return unit.medal && promotions.get(unit.id)===unit.medal;
}
export function revealMedal(button){
  if(!promotions.delete(button.dataset.path))return;
  button.classList.add('just-earned');
}

export function medallion(rank,art,fallback,progress){
  const token=document.createElement('span');
  token.className='path-token';
  token.setAttribute('aria-hidden','true');
  const leaves=rank ? [1,-1].map(side=>`
    <svg class="crest-leaf" viewBox="0 0 42 64" style="--side:${side}">
      <path d="M41 61Q14 61 5 31Q27 31 41 61" fill="var(--edge)"/>
      <path d="M40 58Q10 54 1 12Q30 18 40 58" fill="var(--metal)" stroke="var(--edge)" stroke-width="2"/>
      <path d="M38 55 Q16 40 4 16Q32 27 38 55" fill="var(--glint)"/>
      ${rank>1?'<path d="M41 43Q18 24 27 2Q48 13 41 43" fill="var(--metal)" stroke="var(--edge)" stroke-width="2"/><path d="M39 36L28 6Q42 17 39 36" fill="var(--glint)"/>':''}
      ${rank>2?'<path d="M30 59Q6 65 1 45Q16 42 30 59" fill="var(--glint)" stroke="var(--edge)" stroke-width="2"/>':''}
    </svg>`).join('') : '';
  token.innerHTML=leaves+'<span class="crest-core"></span>';
  const face=token.querySelector('.crest-core');
  if(art){
    const img=document.createElement('img');
    img.alt='';
    img.src=art;
    face.append(img);
  }else face.textContent=fallback;
  if(progress!=null){
    const percent=Math.min(100,Math.max(0,progress*100));
    token.style.setProperty('--filled',percent+'%');
    token.classList.add('metered');
  }
  if(rank){
    const badge=document.createElement('span');
    badge.className='path-medal';
    badge.textContent=['','I','II','III'][rank];
    token.append(badge);
  }
  return token;
}
