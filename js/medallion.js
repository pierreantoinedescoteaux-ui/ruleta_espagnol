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

// Keep rank separate from the practice filter. Reuse the original token and
// promotion animation. Only the sheet can be dismissed, never its exercise.
const frames=new WeakMap();
export function unitFrame(dialog,rank,art,letters,celebration,{sheet=true}={}){
  removeFrame(dialog);
  const header=dialog.querySelector('header,form[method=dialog]');
  dialog.dataset.medal=rank;
  dialog.classList.add('unit-frame');
  const crest=celebration || medallion(rank,art,letters);
  if(!celebration){
    crest.removeAttribute('aria-hidden');
    crest.setAttribute('role','img');
    crest.setAttribute('aria-label',['Sans médaille','Médaille de bronze','Médaille d’argent','Médaille d’or'][rank]);
  }
  header.append(crest);
  const controller=new AbortController();
  const {signal}=controller;
  frames.set(dialog,{crest,controller});
  dialog.addEventListener('close',()=>removeFrame(dialog),{once:true,signal});
  if(!sheet)return;
  dialog.classList.add('map-sheet');
  dialog.setAttribute('closedby','any');
  if('closedBy' in dialog)return;
  // Older WebKit lacks native light dismissal. Ignore scrolls and drags.
  function outside(e){
    const r=dialog.getBoundingClientRect();
    return e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom);
  }
  let down;
  dialog.addEventListener('pointerdown',e=>{down=outside(e) && e.button===0 ? e : null},{signal});
  dialog.addEventListener('pointercancel',()=>{down=null},{signal});
  dialog.addEventListener('click',e=>{
    if(down && outside(e) && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<10){
      if(dialog.requestClose)dialog.requestClose();
      else dialog.close();
    }
    down=null;
  },{signal});
}

export function removeFrame(dialog){
  const frame=frames.get(dialog);
  if(!frame)return;
  frame.controller.abort();
  frame.crest.remove();
  frames.delete(dialog);
  dialog.removeAttribute('closedby');
  dialog.classList.remove('unit-frame','map-sheet');
  delete dialog.dataset.medal;
}
