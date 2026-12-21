import { allows, flowModes } from './group-practice.js';
import { listWords, wordStates, memoryPack, memorySnapshot } from './memory.js';
import { openSprint } from './sprint.js';
import { sprintAvailability } from './sprint-plan.js';
import { book, bookEntry, openFree, shell } from './free.js';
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
  function openWords(){
    const {dialog,body}=shell('Mes mots','free-book my-words');
    const tools=add(body,'div','','words-tools');
    const filters=add(tools,'div','','words-filters');
    function select(title,options){
      const field=add(filters,'select');
      field.setAttribute('aria-label',title);
      for(const [value,name] of options)add(field,'option',name).value=value;
      field.onchange=render;
      return field;
    }
    const scope=select('Collection',[['owned','Mes mots'],['favorite','★ Favoris'],['personal','Carnet'],['all','Catalogue']]);
    const band=select('Progression',[['','Progression'],...wordStates.map((name,i)=>[i,name])]);
    const search=add(tools,'input');
    search.type='search';
    search.placeholder='Espagnol ou français';
    search.setAttribute('aria-label','Chercher un mot');
    search.oninput=render;
    const head=add(body,'div','','words-total');
    const total=add(head,'strong');
    total.setAttribute('aria-live','polite');
    const actions=add(head,'div','','words-actions');
    const practise=add(actions,'button','▶');
    practise.setAttribute('aria-label','Pratiquer ces mots');
    const sprint=add(actions,'button','♫ Sprint','words-sprint');
    const list=add(body,'div','','words-list');
    const more=add(body,'button','Voir plus','words-more');
    let inventory=memorySnapshot(st).inventory;
    function render(){
      const rows=listWords(inventory,scope.value,search.value,band.value);
      total.textContent=rows.length+' mot'+(rows.length>1?'s':'');
      const items=rows.map(row=>row.card);
      practise.hidden=!items.length;
      practise.onclick=()=>{dialog.close();start(memoryPack(st,items,'Mes mots'))};
      sprint.hidden=!sprintAvailability(items,st).available;
      sprint.onclick=()=>{dialog.close();openSprint({title:'Mes mots',items},st,save)};
      list.replaceChildren();
      if(!rows.length){
        if(!inventory.some(row=>row.owned) && scope.value==='owned'){
          add(list,'p','Aucun mot enregistré dans ce navigateur.');
          add(list,'button','Voir le catalogue').onclick=()=>{scope.value='all';band.value='';search.value='';render()};
        }else add(list,'p','Aucun résultat');
      }
      let cursor=0;
      function append(){
        for(const row of rows.slice(cursor,cursor+40)){
          const {card}=row;
          function paint(){
            dot.dataset.band=row.band;
            dot.textContent=wordStates[row.band];
          }
          function update(){
            inventory=memorySnapshot(st).inventory;
            const current=inventory.find(r=>r.card===card);
            if(!current)return;
            Object.assign(row,current);
            // Keep an opened card in place even if its old filter no longer matches.
            paint();
          }
          const {entry,summary}=bookEntry(list,card,st,save,{title:'Mes mots',draw:update});
          const eye=summary.querySelector('.word-known');
          const dot=add(summary,'span','','word-status');
          eye.before(dot);
          eye.addEventListener('click',update);
          entry.querySelector('.save-word').addEventListener('click',()=>{
            update();
            if(scope.value==='favorite')render();
          });
          paint();
        }
        cursor+=40;
        more.hidden=cursor>=rows.length;
      }
      more.onclick=append;
      append();
    }
    render();
    dialog.addEventListener('close',refresh);
    dialog.showModal();
  }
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
        for(const mode of ['words','recall','full','talk']){
          if(allows(pack,items,mode))button(modes,mode==='full'?'Phrases':flowModes[mode].label,()=>start(pack,mode));
        }
        if(sprintAvailability(items,st).available)button(modes,'♫ Sprint',()=>openSprint({title:'Mémoire',items},st,save));
        if(verbs.length)button(modes,'Conjuguer',()=>conjugate(verbs));
      }
      if(fresh.length)button(modes,'+ '+Math.min(10,fresh.length)+' nouveaux mots',()=>discover(fresh)).className='memory-discover';
    });
  }
  document.getElementById('memory-open').onclick=open;
  document.getElementById('my-words').onclick=openWords;
  return {refresh,open,openWords};
}
