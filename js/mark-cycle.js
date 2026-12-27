// Ordered, mutually exclusive estimates. A tap never stands for a recall.
export const marks=['','known','mastered','retired'];
export const labels=['Sans coche','✓ Assez bien','✓✓ Maîtrisé','∞ Sans rappel'];
const symbols=['○','✓','✓✓','∞'];
export const nextMark=value=>marks[(marks.indexOf(value)+1)%marks.length];

export function paintMark(button,value,name,{bulk=false,delay=''}={}){
  const current=marks.indexOf(value);
  const next=nextMark(value);
  const action=next ? labels[marks.indexOf(next)] : bulk?'Rétablir le groupe':'Retirer la coche';
  button.dataset.level=value || 'none';
  button.setAttribute('aria-pressed',String(!!value));
  button.title=[name,labels[current],delay,'Puis '+action].filter(Boolean).join(' · ');
  button.setAttribute('aria-label',button.title);
  button.textContent=(bulk?'Tout · ':'')+symbols[current];
}

// Keep a marked word in its original position during a run of taps.
// Only rearrangement is deferred. The evidence and count update immediately.
const pending=new WeakMap();
export function settleMarks(list,refresh){
  clearTimeout(pending.get(list));
  pending.set(list,setTimeout(()=>{
    pending.delete(list);
    if(list.isConnected)refresh();
  },1500));
}
