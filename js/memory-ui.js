import { appendWord, filterIcon, showGrade } from './library-row.js';
import { groupMeanings } from './sense-library.js';
import { settleMarks } from './mark-cycle.js';
import { wordStart } from './word-start-ui.js';
import { bands, needsMeaning, reviewDate } from './review.js';
import { toolsFor, formatPicker } from './choices.js';
import { multiSelect } from './verb-filters.js';
import { mountFrequency, showRank } from './frequency.js';
import { wordCue } from './word-cue.js';
import { keyFor } from './stars.js';
import { batchButtons } from './introduce.js';
import { shuffle } from './flow.js';
import { allows, flowModes } from './group-practice.js';
import { wordHints } from './word-hints.js';
import { playAnswer } from './playback.js';
import { speak,hasVoice } from './audio.js';
import { sortDeck, placeWords, verbVocabulary, listWords, wordStates, memoryPack, memorySnapshot, reviewableWords } from './memory.js';
import { openSprint } from './sprint.js';
import { sprintAvailability } from './sprint-plan.js';
import { openExpress, openFlagged, expressPicker, bookEntry, openFree, shell } from './free.js';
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
    const words=groupMeanings(items.map(card=>({card}))).length;
    count.textContent=words ? words+' mot'+(words>1?'s':'') : 'Premiers mots';
    bar.replaceChildren();
    for(const {cards,band} of groups){
      if(!cards.length)continue;
      const fill=add(bar,'i');
      fill.dataset.band=band;
      fill.style.flex=String(cards.length);
    }
    play.setAttribute('aria-label','Mots · '+count.textContent+' · Apprendre, réviser ou consulter');
  }
  function start(pack,mode='mix'){
    const adaptive=mode==='mix' && !pack.selectedModes;
    openFree(pack.id,st,save,mode,pack,adaptive?{review:true,manual:true}:null);
  }
  function discover(fresh,size=10){
    const batch=shuffle(fresh).slice(0,size);
    openExpress(batch,'learn',st,save);
  }
  // Each launcher freezes the actual cards. A stand-alone practice round
  // never advances the source lesson or the saved conversation cursor.
  function custom(items,title,back,leave,context=title,single){
    const picker=shell('Séance sur mesure','subject-modes');
    const pack=memoryPack(st,items,title);
    const amount=items.length+(items.length===1?' fiche':' fiches');
    add(picker.body,'p',amount+(context?' · '+context:''),'selection-caption');
    formatPicker(picker.body,mode=>allows(pack,items,mode),chosen=>{
      picker.dialog.close();
      leave();
      const mode=chosen.length===1?chosen[0]:'mix';
      if(single && ['words','recall'].includes(mode))return single(mode);
      start({...pack,back,selectedModes:chosen.length>1?chosen:undefined},mode);
    });
    picker.dialog.showModal();
  }
  function openWords(initial){
    const {dialog,body}=shell('Mes mots','free-book my-words');
    if(initial?.back){
      const leave=()=>{dialog.close();initial.back()};
      dialog.querySelector('header [aria-label="Fermer"]').onclick=leave;
      dialog.oncancel=event=>{event.preventDefault();leave()};
    }
    const bilan=toolsFor('Ma progression','word-bilan');
    const summary=bilan.querySelector('summary');
    summary.firstChild.textContent='Progression';
    const totals=add(summary,'span');
    const bars=add(summary,'span','','bilan-strip');
    bars.ariaHidden='true';
    const groups=add(bilan,'div','','memory-groups');
    const modes=add(bilan,'div','','memory-modes');
    bilan.open=initial?.restore?.bilan ?? !!initial?.bilan;
    const tools=add(body,'div','','words-tools');
    const views=add(tools,'div','','words-view');
    views.setAttribute('role','group');
    views.setAttribute('aria-label','Mots à afficher');
    let shelf=initial?.shelf;
    const restore=initial?.restore;
    const request=initial?.view || initial;
    let view=['all','unseen'].includes(request)?request:'seen';
    let inventory,discovery,selection=null;
    // An unscoped lookup includes new words. An explicit tab always wins.
    let lookup=restore?.lookup ?? false,explicit=restore?.explicit ?? (typeof request==='string');
    let previousTop=0;
    const back=dialog.querySelector('header button');
    const backLabel=back.getAttribute('aria-label');
    function cancelEdit(event){
      if(!selection)return;
      event.preventDefault();
      event.stopImmediatePropagation();
      finishSelection();
      body.scrollTop=previousTop;
      moreTools.focus({preventScroll:true});
    }
    back.addEventListener('click',cancelEdit,true);
    dialog.addEventListener('cancel',cancelEdit,true);
    function reloadInventory(){
      ({inventory,fresh:discovery}=memorySnapshot(st));
    }
    const date=new Intl.DateTimeFormat('fr',{day:'numeric',month:'short'});
    for(const [id,label] of [['seen','Vus'],['unseen','Non vus'],['all','Tous']]){
      const button=add(views,'button',label);
      button.dataset.view=id;
      button.onclick=()=>{explicit=true;lookup=false;view=id;render();body.scrollTop=0};
    }
    const find=add(tools,'div','','words-find');
    const search=add(find,'input');
    search.type='search';
    search.placeholder='Mot · ES, FR, EN';
    search.setAttribute('aria-label','Chercher un mot');
    function syncLookup(){
      if(!search.value.trim() && lookup){view='seen';lookup=false}
      else if(search.value.trim() && view==='seen' && !explicit && !shelf){
        view='all';lookup=true;
      }
    }
    search.oninput=()=>{syncLookup();render();dialog.scrollTop=body.scrollTop=0};
    const toggle=add(find,'button','','words-toggle');
    toggle.setAttribute('aria-label','Filtres');
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML=filterIcon;
    const filters=add(body,'div','','words-filters');
    filters.hidden=true;
    toggle.onclick=()=>{
      filters.hidden=!filters.hidden;
      if(!filters.hidden)showMenu(null);
      dialog.scrollTop=body.scrollTop=0;
      toggle.setAttribute('aria-expanded',String(!filters.hidden));
    };
    const active=add(filters,'div','','words-active');
    const menus=new Map();
    const extra=toolsFor('Autres filtres','more-filters');
    const secondary=add(extra,'div','','filter-grid');
    function field(key,title,options){
      const main=['pos','theme','score','unit','sort'].includes(key);
      const el=add(main?filters:secondary,'select');
      el.setAttribute('aria-label',title);
      el.name='words-'+key;
      for(const [value,name] of options)add(el,'option',name).value=value;
      return el;
    }
    function select(key,title,options=[]){
      const el=field(key,title,[['',title],...options]);
      const menu=multiSelect(el,key==='kind' && !initial?.bilan?['word']:[],render,document,
        {direct:true,tri:true,search:['unit','theme','family'].includes(key)});
      menus.set(key,{el,menu});
    }
    select('pos','Type');
    select('unit','Unité');
    select('score','Score',[['0','0 à 24 %'],['25','25 à 49 %'],['50','50 à 74 %'],['75','75 à 99 %'],['100','100 %']]);
    select('band','Progression',[...wordStates.slice(0,4).map((name,i)=>[i,name]),['known','Je connais'],['sprint','Prêt pour le Sprint']]);
    select('scope','Collection',[['owned','Vus, ajouts et favoris'],['favorite','★ Favoris'],['personal','Mes ajouts'],
      ['difficult','Mots difficiles'],['course','Cours'],['conjugable','Verbes à conjuguer']]);
    select('mark','Mes coches',[['known','✓ Assez bien'],['mastered','✓✓ Maîtrisé'],['retired','∞ Sans rappel'],['none','Sans coche']]);
    select('family','Domaine');
    select('theme','Thème');
    select('kind','Format',[['word','Mot'],['chunk','Expression'],['sentence','Phrase']]);
    select('gender','Genre',[['f','Féminin'],['m','Masculin']]);
    filters.append(extra);
    const frequency=mountFrequency(secondary,value=>{
      if(value==='rank')sort.value='';
      render();
    },restore?.frequency);
    const sort=field('sort','Trier par',[['','Tri automatique'],['es','Espagnol A → Z'],['fr','Français A → Z'],
      ['weak','Score croissant'],['strong','Score décroissant'],['due','Prochain rappel'],['recent','Dernier essai']]);
    sort.onchange=()=>{
      if(sort.value && frequency.value==='rank'){frequency.value='';frequency.onchange()}
      else render();
    };
    const clear=add(filters,'button','Tout effacer','words-clear');
    clear.onclick=()=>{
      for(const {menu} of menus.values())menu.refresh([]);
      shelf=null;
      search.value=sort.value=frequency.value='';
      syncLookup();
      frequency.onchange();
    };
    function refreshInventory(){
      // A private edit in the dictionary can replace the queued objects.
      selection=null;
      const first=!inventory;
      reloadInventory();
      for(const [key,get] of [['pos',r=>r.pos],['unit',r=>[...r.units]],['theme',r=>[...r.themes]],['family',r=>r.family]]){
        const {el,menu}=menus.get(key);
        el.replaceChildren(el.options[0]);
        const options=[...new Set(inventory.flatMap(get))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'fr'));
        for(const name of options)add(el,'option',name).value=name;
        if(first && key==='pos' && typeof initial?.pos==='string')menu.refresh([initial.pos]);
        else menu.refresh();
      }
      render();
    }

    const head=add(body,'div','','words-total');
    const count=add(head,'div','','words-count');
    const total=add(count,'strong');
    total.setAttribute('aria-live','polite');
    const context=add(count,'small');
    const actions=add(head,'div','','words-actions');
    const moreTools=add(actions,'button','','words-options');
    moreTools.setAttribute('aria-label','Modifier les niveaux');
    moreTools.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/></svg>';
    const play=add(actions,'button','Pratiquer','words-practice');
    const extras=add(body,'div','','words-extras');
    const selectRows=add(extras,'button','Sélectionner','words-select');
    selectRows.setAttribute('aria-label','Modifier plusieurs mots');
    const onboard=add(extras,'button','Par groupe','word-placement');
    const formats=add(body,'div','','words-formats');
    const practise=add(formats,'button','Commencer');
    practise.setAttribute('aria-label','Pratiquer ces mots');
    const sprint=add(formats,'button','♫ Sprint','words-sprint');
    const customize=add(formats,'button','Sur mesure','words-custom');
    customize.setAttribute('aria-label','Sur mesure · Choisir ma séance');
    const launch=add(formats,'div','','words-discover');
    const fast=add(launch,'div','','word-express');
    function showMenu(menu){
      if(menu && !filters.hidden)toggle.click();
      for(const [panel,trigger] of [[extras,moreTools],[formats,play]]){
        panel.hidden=menu!==panel;
        trigger.setAttribute('aria-expanded',String(!panel.hidden));
      }
    }
    showMenu(null);
    moreTools.onclick=()=>showMenu(extras.hidden?extras:null);
    play.onclick=()=>showMenu(formats.hidden?formats:null);
    const optionsRow=add(body,'div','','words-plan');
    optionsRow.append(bilan);
    const edit=add(body,'div','','words-edit');
    edit.setAttribute('role','group');
    edit.setAttribute('aria-label','Modifier le niveau des mots');
    const feedback=add(body,'div','','words-result');
    feedback.setAttribute('role','status');
    const note=add(extras,'div','✓ Assez bien · ✓✓ Maîtrisé · ∞ Sans rappel','words-note');
    const list=add(body,'div','','words-list');
    const more=add(body,'button','Voir plus','words-more');
    function chips(){
      active.replaceChildren();
      const names=[];
      function chip(label,remove,negative=false){
        const button=add(active,'button',negative?'× Sans '+label:label+' ×');
        names.push((negative?'Sans ':'')+label);
        button.dataset.excluding=String(negative);
        button.setAttribute('aria-label',(negative?'Réinclure · ':'Retirer · ')+label);
        button.onclick=remove;
      }
      if(shelf)chip(shelf.label,()=>{shelf=null;render()});
      for(const {el,menu} of menus.values()){
        const included=menu.values(),excluded=menu.exclusions();
        for(const value of included.concat(excluded)){
          const single=el.name==='words-kind' && value==='word' && included.length===1 && !excluded.length;
          const name=single?'Mots seuls':[...el.options].find(o=>o.value===value).textContent;
          chip(name,()=>{
            menu.refresh(included.filter(v=>v!==value),excluded.filter(v=>v!==value));
            render();
          },excluded.includes(value));
        }
      }
      for(const el of [frequency,sort])if(el.value)chip(el.selectedOptions[0].textContent,()=>{el.value='';el.onchange()});
      clear.disabled=!active.childElementCount && !search.value;
      // Keep the active scope visible, even when hundreds of chips are selected.
      const scope=names.filter(label=>label!=='Mots seuls');
      context.textContent=scope.length>1?scope[0]+' +'+(scope.length-1):scope[0] || names[0] || '';
      context.title=names.join(' · ');
      toggle.dataset.active=String(!!scope.length);
    }
    function finishSelection(change){
      if(change?.count && save({staged:true})===false){
        change.undo();
        edit.querySelector('small').textContent='Sauvegarde impossible. Libère de la place et réessaie.';
        return;
      }
      selection=null;
      if(change?.count){
        reloadInventory();
        feedback.replaceChildren();
        add(feedback,'span',change.count+(change.count===1?' fiche modifiée':' fiches modifiées'));
        const undo=add(feedback,'button','↶ Annuler','words-undo');
        undo.onclick=()=>{
          const restored=change.undo(save);
          if(restored===false){undo.textContent='Réessayer l’annulation';return}
          feedback.textContent=restored===change.count ? 'Modification annulée.' : restored+' sur '+change.count+' rétablies. Les changements plus récents sont conservés.';
          reloadInventory();
          render();
        };
      }
      if(change && !filters.hidden)toggle.click();
      if(change && !change.count && !feedback.querySelector('.words-undo'))feedback.textContent='Ces fiches ont déjà ce niveau.';
      render();
      dialog.scrollTop=body.scrollTop=0;
    }
    function render(limit=40){
      if(!Number.isInteger(limit))limit=40;
      chips();
      for(const button of views.children)button.setAttribute('aria-pressed',String(view===button.dataset.view));
      const editing=!!selection;
      if(editing && !filters.hidden)toggle.click();
      if(editing)showMenu(null);
      if(editing)back.textContent='×';
      else if(back.classList.contains('shell-back'))back.textContent='‹';
      back.setAttribute('aria-label',editing?'Annuler la sélection':backLabel);
      tools.hidden=head.hidden=bilan.hidden=editing;
      edit.hidden=!editing;
      feedback.hidden=editing;
      const {scope,band,...facets}=Object.fromEntries([...menus].map(([key,{menu}])=>[key,menu.values()]));
      const exclude=Object.fromEntries([...menus].map(([key,{menu}])=>[key,menu.exclusions()]));
      const options={...facets,exclude,frequency:frequency.value,sort:sort.value,shelf:shelf?.keys};
      const singles=facets.kind.length===1 && facets.kind[0]==='word' && !exclude.kind.length;
      const narrowed=active.childElementCount>Number(singles);
      let cursor=0;
      const rows=listWords(inventory,scope,search.value,band,{...options,view});
      const items=rows.map(row=>row.card);
      // Discovery always offers unseen items. All the explicit vocabulary
      // filters, including private and favourite collections, still apply.
      let fresh;
      function updatePool(){
        fresh=listWords(inventory,scope,search.value,band,{...options,view:'unseen'}).filter(r=>r.sortable);
        fast.replaceChildren();
        launch.hidden=editing || !fresh.length || (view==='seen' && !narrowed && !search.value);
        if(!launch.hidden)expressPicker(fast,fresh.map(r=>r.card),st,save,()=>dialog.close(),returnToList);

      }
      updatePool();
      onboard.onclick=()=>place(changed=>{if(changed && dialog.open)refreshInventory()},null,{
        // Group changes use the visible result. The separately labelled
        // triage offers unseen cards matching the same explicit filters.
        keys:narrowed || search.value.trim() || view==='unseen'?
          new Set(items.map(c=>keyFor(c.source || c))):null,
        rows:fresh,run:()=>quick()
      });
      const quick=()=>{
        const deck=sortDeck(st,fresh);
        const view=triage(deck,st,save,items=>{
          const back=returnToList();
          dialog.close();
          start({...memoryPack(st,items,'Mes ajouts'),back},'recall');
        });
        view.addEventListener('close',()=>{
          reloadInventory();
          if(dialog.open)render();
          refresh();
        });
      };
      const words=groupMeanings(rows);
      total.textContent=words.length+' mot'+(words.length>1?'s':'');
      const eligible=rows.filter(row=>!row.card.base);
      note.hidden=editing || !eligible.length;
      selectRows.hidden=!eligible.length;
      selectRows.onclick=()=>{
        previousTop=body.scrollTop;
        selection=new Set();
        render();
        dialog.scrollTop=body.scrollTop=0;
      };
      const automatic=view==='seen' && !narrowed && !search.value.trim();
      const targets=automatic?reviewableWords(st,items):items;
      practise.hidden=!targets.length;
      const studyPool=automatic ? fresh.map(row=>row.card) : [];
      // Only a deliberate Back reopens this filtered list. Keep identifiers
      // and controls, then recompute scores and membership on return.
      function returnToList(){
        const restore={bilan:bilan.open,query:search.value,sort:sort.value,frequency:frequency.value,
          include:{scope,band,...facets},exclude,top:body.scrollTop,limit:cursor,lookup,explicit,formats:!formats.hidden,extras:!extras.hidden,filters:!filters.hidden};
        const parent=initial?.back;
        return ()=>openWords({back:parent,bilan:initial?.bilan,shelf,view,restore});
      }
      // Band totals follow the current search and filters, except the band itself.
      const seen=band.length || exclude.band.length || view!=='seen' ?
        listWords(inventory,scope,search.value,[],{...options,view:'seen',exclude:{...exclude,band:[]}}) : rows;
      const counts=bands.map((_,i)=>seen.filter(r=>r.band===i).length);
      totals.textContent=counts[0]+' à revoir';
      bars.replaceChildren();
      groups.replaceChildren();
      bands.forEach((title,i)=>{
        const n=counts[i];
        if(n){
          const fill=add(bars,'i');
          fill.dataset.band=i;
          fill.style.flex=String(n);
        }
        const key=String(i);
        const chosen=view==='seen' && band.length===1 && band[0]===key && !exclude.band.length;
        const btn=add(groups,'button');
        btn.dataset.band=key;
        btn.disabled=!n && !chosen;
        btn.setAttribute('aria-pressed',String(chosen));
        add(btn,'strong',String(n));
        add(btn,'small',title);
        btn.onclick=()=>{
          lookup=false;explicit=true;view='seen';
          menus.get('band').menu.refresh(chosen?[]:[key],[]);
          render();
          body.scrollTop=0;
          groups.children[i].focus({preventScroll:true});
        };
      });
      // Expensive practice pools only need building when the learner asks.
      const offerModes=()=>{
        modes.replaceChildren();
        if(!bilan.open || !initial?.bilan)return;
        const launch=(label,fn)=>{
          const b=add(modes,'button',label);
          b.onclick=()=>{dialog.close();fn()};
        };
        const active=rows.filter(row=>row.seen);
        const deck=active.map(r=>r.card);
        const pool=automatic?discovery:fresh.map(r=>r.card);
        if(deck.length){
          const pack={...memoryPack(st,deck),studyPool:pool};
          // Single formats and combinations use the picker below the filters.
          if(allows(pack,deck,'talk'))launch(flowModes.talk.label,()=>start({...pack,back:returnToList()},'talk'));
          if(sprintAvailability(deck,st).available)launch('♫ Sprint',()=>openSprint({title:'Mémoire',items:deck,studyPool:pool},st,save));
          const verbs=[...new Set(active.filter(r=>r.conjugable).map(r=>r.card.es.trim().normalize().toLowerCase()))];
          if(verbs.length)launch('Conjuguer',()=>conjugate(verbs));
        }
        if(pool.length && !band.length && !exclude.band.length){
          batchButtons(modes,pool.length,n=>{dialog.close();discover(pool,n)}).classList.add('memory-discover');
        }
      };
      bilan.ontoggle=offerModes;
      offerModes();
      customize.hidden=editing || !items.length;
      customize.onclick=()=>custom(items,'Mes mots',returnToList(),()=>dialog.close(),context.textContent);
      practise.onclick=()=>{
        const back=returnToList();
        dialog.close();
        if(scope.length===1 && scope[0]==='difficult'){
          openFlagged(targets,st,save,back);
          return;
        }
        const verbs=rows.every(row=>row.pos==='Verbe' && !row.card.es.includes(' '));
        if(!automatic && targets.some(c=>needsMeaning(st,c) && !c.base)){
          openExpress(targets,'learn',st,save,{title:'Mes mots',infinitives:verbs,back});
        }else start({...memoryPack(st,targets,'Mes mots'),studyPool,back,...(verbs?{infinitives:true,rows:[],social:[]}:{})});
      };
      sprint.hidden=editing || !sprintAvailability(items,st).available;
      play.hidden=practise.hidden && sprint.hidden && customize.hidden && launch.hidden;
      if(play.hidden && !formats.hidden)showMenu(null);
      sprint.onclick=()=>{
        const back=returnToList();
        dialog.close();
        const round=openSprint({title:'Mes mots',items,studyPool},st,save);
        const leave=()=>{round.close();back()};
        round.querySelector('header [aria-label="Fermer le sprint"]').onclick=leave;
        round.oncancel=event=>{event.preventDefault();leave()};
      };
      list.replaceChildren();
      if(!rows.length){
        add(list,'p',view==='seen' && !search.value && !narrowed ?
          'Aucun mot vu pour le moment.' : 'Aucun résultat');
        if(view!=='all' && listWords(inventory,scope,search.value,band,options).length)
          add(list,'button',scope.includes('personal')?'Voir aussi mes ajouts non vus':'Voir le catalogue').onclick=()=>{view='all';render()};
        else if(singles && listWords(inventory,scope,search.value,band,{...options,kind:[]}).length)
          add(list,'button','Inclure les expressions et les phrases').onclick=()=>{
            menus.get('kind').menu.refresh([]);
            view='all';
            render();
          };
      }
      edit.replaceChildren();
      const choices=editing && editWords(edit,st,eligible,selection,finishSelection,rows.length-eligible.length);
      function paintStatus(status,row){
        status.dataset.band=row.band;
        if(row.unseen && row.score==null && !row.expected){
          showGrade(status,'Non vu','Non vu');
          return;
        }
        if(row.estimated){
          showGrade(status,row.score+' % estimé','≈'+row.score+'%');
          return;
        }
        const short=row.due===Infinity?'Sans rappel':row.expected?'À essayer':
          row.score==null?'':(row.seen?'':'≈')+row.score+'%';
        const score=row.score==null ? '' : row.score+(row.seen?' % · ':' % estimé · ');
        const full=row.expected?'Probablement facile · à essayer':score+(row.due===Infinity?'∞ Sans rappel':wordStates[row.band])+(row.sprint?' · Sprint':'');
        showGrade(status,full,short);
        status.title=row.expected?'Tu connais déjà un indice. Essaie sans aide pour vérifier.':row.sprint?'Rappel réussi sans aide. Admis au Sprint.':wordStates[row.band];
      }

      // Group before pagination so sorting by score cannot split a word.
      // Bulk selection remains at the individual meaning level.
      const shown=editing?eligible:words;
      function draw(parent,row){
        const {card}=row;
        const key=keyFor(card);
        // Keep the next result under the same fingertip when a mark
        // changes the sort order or removes a filtered card. Keep every
        // loaded page, even at a page boundary with more matches beyond.
        function redraw(){
          const anchorRow=parent===list ? entry : parent;
          const index=Array.prototype.indexOf.call(list.children,anchorRow);
          const y=anchorRow.getBoundingClientRect().top;
          const position=body.scrollTop;
          render(cursor);
          body.scrollTop=position;
          const anchor=list.children[index];
          if(anchor)body.scrollTop+=anchor.getBoundingClientRect().top-y;
        }
        function describe(){
          const context=[row.pos,row.category,...row.units];
          if(row.due!=null && Number.isFinite(new Date(row.due).getTime()))context.push('Rappel le '+date.format(row.due));
          meta.textContent=[...new Set(context.filter(Boolean))].join(' · ');
        }
        function update(){
          reloadInventory();
          const current=inventory.find(r=>keyFor(r.card)===key);
          if(!current)return;
          Object.assign(row,current);
          updatePool();
          // Keep an open card in place until the learner closes it.
          paintStatus(status,row);
          describe();
        }
        const {entry,summary,copy}=bookEntry(parent,card,st,save,{title:'Mes mots',draw:update});
        if(card.fr)copy.querySelector(':scope > span').textContent=card.fr;
        if(row.personal)add(copy,'small','Mon ajout','personal-tag');
        const meta=entry.querySelector(':scope > small') || document.createElement('small');
        summary.after(meta);
        describe();
        const status=add(copy,'span','','word-status');
        if(frequency.value)showRank(copy,card);
        for(const eye of summary.querySelectorAll('.word-known'))eye.addEventListener('click',()=>{
          update();
          if(band.length || facets.score.length || facets.mark.length || sort.value ||
            !listWords([row],scope,search.value,band,{...options,view}).length)settleMarks(list,()=>{if(entry.isConnected)redraw()});
        });
        entry.querySelector('.save-word').addEventListener('click',()=>{
          update();
          if(scope.includes('favorite') || exclude.scope.includes('favorite'))redraw();
        });
        entry.addEventListener('difficultychange',()=>{
          update();
          if(scope.includes('difficult') || exclude.scope.includes('difficult'))redraw();
        });
        entry.addEventListener('toggle',()=>{
          if(entry.isConnected && !entry.open && !listWords([row],scope,search.value,band,{...options,view}).length)redraw();
        });
        paintStatus(status,row);
      }
      function append(){
        for(const entry of shown.slice(cursor,cursor+40)){
          if(editing){
            const copy=choices(list,entry);
            paintStatus(add(copy,'span','','word-status'),entry);
          }else appendWord(list,entry,draw);
        }
        cursor+=40;
        more.hidden=cursor>=shown.length;
      }
      more.onclick=append;
      do{append()}while(cursor<limit && cursor<shown.length);
    }
    refreshInventory();
    if(initial?.difficult){
      menus.get('kind').menu.refresh([]);
      menus.get('scope').menu.refresh(['difficult']);
      render();
    }
    if(restore){
      for(const [key,{menu}] of menus)menu.refresh(restore.include[key],restore.exclude[key]);
      search.value=restore.query;
      sort.value=restore.sort;
      render(restore.limit);
      if(restore.filters)toggle.click();else showMenu(restore.extras?extras:restore.formats?formats:null);
    }
    dialog.addEventListener('learningchange',()=>{
      const top=body.scrollTop,loaded=list.childElementCount;
      // Preserve the exact rows in a pending bulk edit.
      if(!selection)reloadInventory();
      else for(const row of inventory)row.due=reviewDate(st,row.card);
      render(loaded);
      body.scrollTop=top;
    });
    document.addEventListener('inventorychange',refreshInventory);
    dialog.addEventListener('close',()=>{
      document.removeEventListener('inventorychange',refreshInventory);
      refresh();
    });
    dialog.showModal();
    if(restore)body.scrollTop=restore.top;
  }
  // Bilan and Mes mots share one list, one filter state and one return path.
  function open(){
    pauseVoice();
    openWords({bilan:true});
  }
  document.getElementById('memory-open').onclick=open;
  document.getElementById('my-words').onclick=openWords;
  function review(back){
    const {items}=memorySnapshot(st);
    const ready=reviewableWords(st,items);
    if(ready.length)start({...memoryPack(st,ready),back});
    else openWords({back});
  }
  function reviewVerbs(back){
    const items=verbVocabulary(st,Date.now(),true);
    if(items.length)openExpress(items,'learn',st,save,{title:'Sens des verbes',infinitives:true,back});
    else openWords({view:'all',pos:'Verbe',back});
  }
  function place(back,group,scope){
    // The word-by-word alternative is scoped to the open list when there is one.
    if(!group && !scope){
      const rows=memorySnapshot(st).inventory.filter(r=>r.sortable && !r.seen);
      scope={rows,run:()=>{
        let practising=false;
        const sheet=triage(sortDeck(st,rows),st,save,items=>{
          practising=true;
          start({...memoryPack(st,items,'Mes ajouts'),back},'recall');
        });
        sheet.addEventListener('close',()=>{refresh();if(!practising)back?.(true)});
      }};
    }
    return wordStart(st,save,back,group,scope);
  }
  return {refresh,open,openWords,review,reviewVerbs,place,custom};
}

// A selection is scoped to one frozen result, including rows past the
// current page. Checking a row must not open its example or record exposure.
function editWords(host,st,rows,selection,finish,rules){
  const top=add(host,'div');
  const all=add(top,'button','','words-select-all');

  const actions=add(host,'div');
  const level=add(actions,'select');
  level.setAttribute('aria-label','Niveau à appliquer');
  for(const [value,label] of [['known','✓ Assez bien'],['mastered','✓✓ Maîtrisé'],['retired','∞ Sans rappel'],['clear','Retirer les coches']])
    add(level,'option',label).value=value;
  const apply=add(actions,'button','','words-apply');
  const summary=add(host,'small');
  summary.setAttribute('aria-live','polite');
  const boxes=new Map();
  function update(){
    const full=selection.size===rows.length;
    all.textContent=full?'Désélectionner':'Tout sélectionner';
    apply.textContent='Appliquer · '+selection.size;
    apply.disabled=!selection.size;
    const hint=level.value==='clear'?'Historique conservé.':(level.value==='known'?'60 % minimum':'100 %')+' · Essais et XP inchangés.';
    summary.textContent=selection.size+' sur '+rows.length+' · '+hint+(rules?' Règles à part.':'');
  }
  level.onchange=update;
  all.onclick=()=>{
    if(selection.size===rows.length)selection.clear();
    else rows.forEach(({card})=>selection.add(card));
    for(const [card,box] of boxes)box.checked=selection.has(card);
    update();
  };
  apply.onclick=()=>finish(placeWords(st,selection,level.value));
  update();
  return (list,{card,mark})=>{
    const label=add(list,'label','','words-choice');
    const box=add(label,'input');
    box.type='checkbox';
    box.checked=selection.has(card);
    boxes.set(card,box);
    box.onchange=()=>{
      if(box.checked)selection.add(card);
      else selection.delete(card);
      update();
    };
    const copy=add(label,'span','','word-copy');
    add(copy,'b',card.es).lang='es';
    add(copy,'span',card.fr || wordCue(card).prompt);
    if(mark)add(label,'strong',mark==='known'?'✓':mark==='retired'?'∞':'✓✓');
    return copy;
  };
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
      dialog.scrollTop=body.scrollTop=0;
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
