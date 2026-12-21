import { memoryPack, memorySnapshot } from './memory.js';
import { book, openFree } from './free.js';
import { pauseVoice } from './voice-input.js';

function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
}

function sample(items){
  const batch=[...items];
  for(let i=batch.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [batch[i],batch[j]]=[batch[j],batch[i]];
  }
  return batch.slice(0,10);
}

export function setupMemory(st,save,conjugate){
  const play=document.getElementById('memory-play');
  const count=document.getElementById('memory-size');
  const bar=document.getElementById('memory-bar');
  function refresh(){
    const {items,groups}=memorySnapshot(st);
    count.textContent=items.length ? items.length+' mot'+(items.length>1?'s':'') : 'Premiers mots';
    bar.replaceChildren();
    for(const {cards,band} of groups){
      if(!cards.length)continue;
      const fill=add(bar,'i');
      fill.dataset.band=band;
      fill.style.flex=String(cards.length);
    }
    play.setAttribute('aria-label','Mémoire · '+count.textContent+' · Choix multiples');
  }
  function start(pack,mode='words'){
    openFree(pack.id,st,save,mode,pack);
  }
  function discover(fresh){
    start(memoryPack(st,sample(fresh),'Découverte'));
  }
  play.onclick=()=>{
    const {items,fresh}=memorySnapshot(st);
    if(items.length)start(memoryPack(st,items));
    else discover(fresh);
  };
  function open(){
    pauseVoice();
    const {items,verbs,fresh,groups}=memorySnapshot(st);
    const pack=memoryPack(st,items);
    book(pack,st,save,null,null,(dialog,body)=>{
      dialog.classList.add('memory-sheet');
      dialog.addEventListener('close',refresh);
      const button=(parent,label,run)=>{
        const btn=add(parent,'button',label);
        btn.type='button';
        btn.onclick=()=>{dialog.close();run()};
        return btn;
      };
      if(!items.length){
        add(body,'p','Les mots que tu découvres ici et dans les autres activités reviendront dans Mémoire.');
      }else{
        const groupsRow=add(body,'div','','memory-groups');
        for(const {band,cards,title} of groups){
          const btn=button(groupsRow,'',()=>start(memoryPack(st,cards,title)));
          btn.dataset.band=band;
          btn.disabled=!cards.length;
          add(btn,'strong',String(cards.length));
          add(btn,'small',title);
        }
        add(body,'p','Ancrés · retrouvés sans aide lors de rappels espacés.','memory-note');
      }
      const modes=add(body,'div','','memory-modes');
      if(items.length){
        button(modes,'Mots',()=>start(pack));
        button(modes,'De mémoire',()=>start(pack,'recall'));
        if(pack.rows.length)button(modes,'Phrases',()=>start(pack,'full'));
        if(verbs.length)button(modes,'Conjuguer',()=>conjugate(verbs));
      }
      if(fresh.length)button(modes,'+ '+Math.min(10,fresh.length)+' nouveaux mots',()=>discover(fresh)).className='memory-discover';
    });
  }
  document.getElementById('memory-open').onclick=open;
  return {refresh,open};
}
