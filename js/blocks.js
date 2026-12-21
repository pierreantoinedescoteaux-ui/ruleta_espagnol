import { shuffle } from './flow.js';
import { pauseVoice } from './voice-input.js';

// The route and short sentence repairs use exactly the same tile controls.
export function mountBlocks(work,bits,answer){
  function add(parent,tag,cls,text=''){
    const el=document.createElement(tag);
    if(tag==='button')el.type='button';
    el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  const picked=add(work,'div','cali-pick');
  const tray=add(work,'div','cali-tray');
  const order=shuffle(bits);
  if(order.join()===bits.join())order.reverse();
  for(const piece of order){
    const b=add(tray,'button','',piece);
    b.lang='es';
    b.onclick=()=>{
      if(b.hidden)return;
      pauseVoice();
      b.hidden=true;
      const undo=add(picked,'button','',piece);
      undo.lang='es';
      undo.onclick=()=>{
        undo.remove();
        b.hidden=false;
        verify.disabled=true;
      };
      verify.disabled=picked.childElementCount!==bits.length;
    };
  }
  const verify=add(work,'button','quiz-next','Vérifier');
  verify.disabled=true;
  verify.onclick=()=>answer([...picked.children].map(n=>n.textContent).join(' '));
}
