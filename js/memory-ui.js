import { multiSelect } from './verb-filters.js';
import { mountFrequency, showRank } from './frequency.js';
import { wordStrength } from './sentence-memory.js';
import { roundLength } from './rounds.js';
import { batchButtons } from './introduce.js';
import { shuffle } from './flow.js';
import { allows, flowModes } from './group-practice.js';
import { wordHints } from './word-hints.js';
import { playAnswer } from './playback.js';
import { speak,hasVoice } from './audio.js';
import { sortDeck, listWords, wordStates, memoryPack, memorySnapshot } from './memory.js';
import { openSprint } from './sprint.js';
import { sprintAvailability } from './sprint-plan.js';
import { expressPicker, book, bookEntry, openFree, shell } from './free.js';
import { pauseVoice } from './voice-input.js';

function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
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
    play.setAttribute('aria-label','Mémoire · '+count.textContent+' · Mots et rappel');
  }
  function start(pack,mode='mix'){
    const adaptive=mode==='mix' && !pack.selectedModes;
    openFree(pack.id,st,save,mode,pack,adaptive?{review:true,manual:true}:null);
  }
  function discover(fresh,size=10){
    const batch=shuffle(fresh).slice(0,size);
    start({...memoryPack(st,batch,'Nouveaux mots'),batchSize:Math.min(batch.length,10),
      selectedModes:['words','recall']},'mix');
  }
  play.onclick=()=>{
    const {items,fresh}=memorySnapshot(st);
    if(items.length)start({...memoryPack(st,items),studyPool:fresh});
    else discover(fresh,roundLength(st.settings));
  };
  function openWords(){
    const {dialog,body}=shell('Mes mots','free-book my-words');
    const tools=add(body,'div','','words-tools');
    let inventory;
    const find=add(tools,'div','','words-find');
    const search=add(find,'input');
    search.type='search';
    search.placeholder='Mot · ES, FR, EN';
    search.setAttribute('aria-label','Chercher un mot');
    search.oninput=render;
    const toggle=add(find,'button','','words-toggle');
    toggle.setAttribute('aria-label','Filtres');
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="14" cy="17" r="2.5"/></svg>';
    const filters=add(tools,'div','','words-filters');
    filters.hidden=true;
    toggle.onclick=()=>{
      filters.hidden=!filters.hidden;
      toggle.setAttribute('aria-expanded',String(!filters.hidden));
    };
    const active=add(tools,'div','','words-active');
    const menus=new Map();
    function select(title,options){
      const field=add(filters,'select');
      field.setAttribute('aria-label',title);
      for(const [value,name] of options)add(field,'option',name).value=value;
      field.name='words-'+['scope','band','pos','theme'][menus.size];
      menus.set(field,multiSelect(field,[field.value],render,document,{direct:true,required:title==='Collection'}));
      return field;
    }
    const scope=select('Collection',[['owned','Mes mots'],['favorite','★ Favoris'],['personal','Carnet'],['all','Catalogue']]);
    const band=select('Progression',[['','Progression'],['known','Je connais'],...wordStates.map((name,i)=>[i,name])]);
    const options=values=>[...new Set(values)].filter(Boolean).sort((a,b)=>a.localeCompare(b,'fr')).map(x=>[x,x]);
    const pos=select('Type',[['','Tous les types']]);
    const theme=select('Thème',[['','Tous les thèmes']]);
    const frequency=mountFrequency(filters,render);
    function fillOptions(field,values){
      field.replaceChildren(field.options[0]);
      for(const [value,name] of options(values))add(field,'option',name).value=value;
      menus.get(field).refresh();
    }
    function refreshInventory(){
      inventory=memorySnapshot(st).inventory;
      fillOptions(pos,inventory.map(r=>r.pos));
      fillOptions(theme,inventory.flatMap(r=>[...r.themes]));
      render();
    }
    const fields=[scope,band,pos,theme];
    const quick=add(tools,'button','Tri express','words-quick');
    quick.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M14 1 3 14h8l-1 9L21 9h-8z"/></svg>Tri express';
    const source=add(quick,'span');
    const fast=add(body,'div','','word-express');
    const head=add(body,'div','','words-total');
    const total=add(head,'strong');
    total.setAttribute('aria-live','polite');
    const actions=add(head,'div','','words-actions');
    const practise=add(actions,'button');
    practise.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3v18l16-9z"/></svg>';
    practise.setAttribute('aria-label','Pratiquer ces mots');
    const sprint=add(actions,'button','♫ Sprint','words-sprint');
    const list=add(body,'div','','words-list');
    const more=add(body,'button','Voir plus','words-more');
    function render(){
      active.replaceChildren();
      const chosen=field=>menus.get(field).values();
      const defaultScope=scope.value==='owned';
      for(const field of fields){
        if(field===scope && defaultScope)continue;
        const values=chosen(field);
        for(const value of values){
          const name=[...field.options].find(o=>o.value===value).textContent;
          const chip=add(active,'button',name+' ×');
          chip.setAttribute('aria-label','Retirer · '+name);
          chip.onclick=()=>{menus.get(field).refresh(values.filter(v=>v!==value));render()};
        }
      }
      if(frequency.value){
        const label=frequency.selectedOptions[0].textContent;
        const chip=add(active,'button',label+' ×');
        chip.setAttribute('aria-label','Retirer · '+label);
        chip.onclick=()=>{frequency.value='';frequency.onchange()};
      }
      const filters={pos:chosen(pos),theme:chosen(theme),frequency:frequency.value};
      const rows=listWords(inventory,chosen(scope),search.value,chosen(band),filters);
      // Tri express deliberately reaches beyond the learner's current list.
      // Preserve explicit notebook, favourite, search, theme and type constraints.
      const pool=defaultScope?'all':chosen(scope);
      let fresh;
      function updatePool(){
        fresh=listWords(inventory,pool,search.value,'4',filters).filter(row=>row.sortable);
        fast.replaceChildren();
        if(!band.value || chosen(band).includes('4'))
          expressPicker(fast,fresh.map(r=>r.card),st,save,()=>dialog.close());
        quick.hidden=!fresh.length || !!band.value && !chosen(band).includes('4');
        source.textContent=(pool==='all'?'Catalogue':scope.selectedOptions[0].textContent)+' · '+fresh.length;
      }
      updatePool();
      quick.onclick=()=>{
        const deck=sortDeck(st,fresh);
        const view=triage(deck,st,save,items=>{dialog.close();start(memoryPack(st,items,'Mes ajouts'),'recall')});
        view.addEventListener('close',()=>{
          inventory=memorySnapshot(st).inventory;
          if(dialog.open)render();
          refresh();
        });
      };
      total.textContent=rows.length+' mot'+(rows.length>1?'s':'');
      const items=rows.map(row=>row.card);
      practise.hidden=!items.length;
      const studyPool=scope.value==='owned' && !band.value && !pos.value && !theme.value && !frequency.value && !search.value.trim()
        ? fresh.map(row=>row.card) : [];
      practise.onclick=()=>{dialog.close();start({...memoryPack(st,items,'Mes mots'),studyPool})};
      sprint.hidden=!sprintAvailability(items,st).available;
      sprint.onclick=()=>{dialog.close();openSprint({title:'Mes mots',items,studyPool},st,save)};
      list.replaceChildren();
      if(!rows.length){
        if(!inventory.some(row=>row.owned) && scope.value==='owned' && !search.value && !pos.value && !theme.value && !band.value && !frequency.value){
          add(list,'p','Aucun mot enregistré dans ce navigateur.');
          add(list,'button','Voir le catalogue').onclick=()=>{menus.get(scope).refresh(['all']);menus.get(band).refresh([]);search.value='';render()};
        }else{
          add(list,'p','Aucun résultat');
          if(!chosen(scope).includes('all') && listWords(inventory,'all',search.value,chosen(band),filters).length)
            add(list,'button','Voir le catalogue').onclick=()=>{menus.get(scope).refresh(['all']);render()};
        }
      }
      let cursor=0;
      function append(){
        for(const row of rows.slice(cursor,cursor+40)){
          const {card}=row;
          function paint(){
            dot.dataset.band=row.band;
            dot.textContent=row.band===4?wordStates[row.band]:wordStrength(st,card)+' %';
            dot.title=wordStates[row.band];
            dot.setAttribute('aria-label',wordStates[row.band]+' · '+dot.textContent);
          }
          function update(){
            inventory=memorySnapshot(st).inventory;
            const current=inventory.find(r=>r.card===card);
            if(!current)return;
            Object.assign(row,current);
            updatePool();
            // Keep an opened card in place even if its old filter no longer matches.
            paint();
          }
          const {entry,summary,copy}=bookEntry(list,card,st,save,{title:'Mes mots',draw:update});
          if(frequency.value)showRank(copy,card);
          const eyes=summary.querySelectorAll('.word-known');
          const dot=add(summary,'span','','word-status');
          eyes[0].before(dot);
          for(const eye of eyes)eye.addEventListener('click',()=>{
            update();
            if(band.value || chosen(scope).includes('owned') && !row.owned)render();
          });
          entry.querySelector('.save-word').addEventListener('click',()=>{
            update();
            if(chosen(scope).includes('favorite'))render();
          });
          paint();
        }
        cursor+=40;
        more.hidden=cursor>=rows.length;
      }
      more.onclick=append;
      append();
    }
    refreshInventory();
    document.addEventListener('inventorychange',refreshInventory);
    dialog.addEventListener('close',()=>{
      document.removeEventListener('inventorychange',refreshInventory);
      refresh();
    });
    dialog.showModal();
  }
  function open(){
    pauseVoice();
    const {items,verbs,fresh,groups}=memorySnapshot(st);
    const pack={...memoryPack(st,items),studyPool:fresh};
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
        button(modes,'Réviser',()=>start(pack));
        button(modes,'Mots + rappel',()=>start({...pack,selectedModes:['words','recall']},'mix'));
        for(const mode of ['words','recall','full','talk']){
          if(allows(pack,items,mode))button(modes,mode==='full'?'Phrases':flowModes[mode].label,()=>start(pack,mode));
        }
        if(sprintAvailability(items,st).available)button(modes,'♫ Sprint',()=>openSprint({title:'Mémoire',items,studyPool:fresh},st,save));
        if(verbs.length)button(modes,'Conjuguer',()=>conjugate(verbs));
      }
      if(fresh.length)batchButtons(modes,fresh.length,n=>{
        dialog.close();
        discover(fresh,n);
      }).classList.add('memory-discover');
    });
  }
  document.getElementById('memory-open').onclick=open;
  document.getElementById('my-words').onclick=openWords;
  return {refresh,open,openWords};
}

function triage(deck,st,save,practise){
  const {dialog,body}=shell('Tri express','word-sort');
  const bar=add(body,'progress');
  bar.setAttribute('aria-label','Fiches triées');
  const stage=add(body,'section');
  const footer=add(body,'div','','sort-footer');
  const undo=add(footer,'button','↶','sort-undo');
  undo.setAttribute('aria-label','Annuler le dernier choix');
  undo.onclick=()=>{deck.undo(); save(); draw()};
  const done=add(footer,'button','Mes mots');
  done.onclick=()=>dialog.close();
  const review=add(footer,'button','','sort-practice');
  review.onclick=()=>{dialog.close();practise(deck.added)};
  function draw(checkpoint=false){
    window.speechSynthesis?.cancel();
    const {position,current,added,size}=deck;
    const start=Math.floor((position-(checkpoint?1:0))/10)*10;
    bar.max=Math.min(10,size-start);
    bar.value=position-start;
    undo.disabled=position===0;
    review.hidden=!added.length;
    review.textContent='▶ '+added.length;
    review.setAttribute('aria-label','Pratiquer mes ajouts · '+added.length);
    stage.replaceChildren();
    function title(text){
      const heading=add(stage,'h2',text);
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      dialog.scrollTop=0;
      return heading;
    }
    stage.classList.remove('sorting');
    if(!current || checkpoint){
      add(stage,'small',position+' / '+size,'sort-index');
      title(added.length+' mot'+(added.length===1?' ajouté':'s ajoutés'));
      if(current)add(stage,'button','Continuer →','sort-next').onclick=()=>draw();
      else if(added.length)add(stage,'button','De mémoire','sort-next').onclick=review.onclick;
      else add(stage,'button','Terminer','sort-next').onclick=done.onclick;
      review.hidden=!current || !added.length;
      return;
    }
    stage.classList.add('sorting');
    add(stage,'small',(bar.value+1)+' / '+bar.max,'sort-index');
    const word=title(current.es);
    word.lang='es';
    const hints=wordHints(current,{compact:true});
    if(hints)word.append(hints);
    add(stage,'p',current.fr);
    if(hasVoice()){
      const replay=add(stage,'button','','sort-audio');
      replay.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      replay.setAttribute('aria-label','Réécouter');
      replay.onclick=()=>speak(current.es,st.settings.rate);
    }
    const choices=add(stage,'div','','sort-actions');
    for(const [value,label] of [['shown','À apprendre'],['known','Je connais'],['skip','Passer']]){
      const action=add(choices,'button',label,'sort-'+value);
      action.onclick=()=>{
        deck.choose(value);
        if(value!=='skip')save();
        draw(deck.position%10===0 || !deck.current);
      };
    }
    playAnswer(current.es);
  }
  dialog.showModal();
  draw();
  return dialog;
}
