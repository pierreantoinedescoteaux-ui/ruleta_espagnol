import { nextMark, paintMark, labels } from './mark-cycle.js';
import { placementDelay } from './learning-policy.js';
import { keyFor } from './stars.js';
import { shell } from './free.js';
import { placement, marks } from './word-start.js';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();

function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el;
}
function button(parent,text,action,cls=''){
  const el=add(parent,'button',text,cls);
  el.type='button';
  el.onclick=action;
  return el;
}

export function wordStart(st,save,back,initial,scope){
  const {dialog,body}=shell('Mes acquis','word-start');
  const close=dialog.querySelector('header button');
  const title=dialog.querySelector('header strong');
  const top=add(body,'div','','place-top');
  const list=add(body,'div','','place-list');
  const foot=add(body,'div','','place-foot');
  let sorting=false;
  let fromPreview, draft=placement(st,scope?.keys),tab='unit',query='',scroll=0,changed=false;
  const stay=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if(changed)document.dispatchEvent(new Event('reviewchange'));
    if(!sorting)back?.(changed);
  });
  function screen(name,returnTo){
    title.textContent=name;
    close.onclick=returnTo || stay;
    close.setAttribute('aria-label',returnTo?'Retour':'Fermer');
    dialog.oncancel=e=>{e.preventDefault();close.onclick()};
    top.replaceChildren();
    list.replaceChildren();
    list.scrollTop=0;
    foot.replaceChildren();
    if(dialog.open)close.focus({preventScroll:true});
  }
  function search(placeholder,value,fn){
    const field=add(top,'input');
    field.type='search';
    field.placeholder=placeholder;
    field.setAttribute('aria-label',placeholder);
    field.value=value;
    field.oninput=()=>fn(field.value);
  }
  function levels(){
    const hints=add(top,'div','','place-levels');
    hints.classList.add('placement-note');
    hints.onlearningchange=()=>{
      hints.replaceChildren();
      add(hints,'span','✓ 60 % · '+placementDelay(st.settings,false));
      add(hints,'span','✓✓ 100 % · '+placementDelay(st.settings,true));
      add(hints,'span','∞ Sans rappel');
    };
    hints.onlearningchange();
  }
  function confirmExit(){
    if(!draft.pending.size)return stay();
    screen('Quitter ?',browse);
    add(list,'p','Tes modifications ne sont pas encore enregistrées.');
    button(list,'Voir le récapitulatif',preview,'primary');
    button(list,'Quitter sans enregistrer',stay);
    button(foot,'Continuer à choisir',browse);
  }
  function browse(){
    fromPreview=browse;
    screen(scope?.keys?'Ma sélection':'Marquer en groupe',confirmExit);
    const tabs=add(top,'div','','place-tabs');
    for(const [id,label] of [['unit','Par unité'],['type','Par type']]){
      const b=button(tabs,label,()=>{tab=id;query='';scroll=0;browse()});
      b.setAttribute('aria-pressed',String(tab===id));
    }
    search(tab==='unit'?'Chercher une unité':'Chercher un type',query,value=>{query=value;scroll=0;draw()});
    function draw(){
      list.replaceChildren();
      if(!query && !draft.pending.size && scope?.rows.length){
        const quick=button(list,'Tri express',()=>{
          // Leave no pending group changes behind the individual triage.
          sorting=true;
          dialog.close();
          scope.run();
        },'words-quick');
        add(quick,'small',scope.rows.length+' non vus  ›');
      }
      const groups=draft.groups.filter(g=>g.tab===tab && normal(g.title).includes(normal(query)))
        .sort((a,b)=>a.title.localeCompare(b.title,'fr'));
      const quick=tab==='unit'?draft.groups.filter(g=>g.tab==='quick' && normal(g.title).includes(normal(query))):[];
      const open=g=>{scroll=list.scrollTop;edit(g)};
      if(quick.length){
        const grid=add(list,'div','','place-quick');
        for(const g of quick.sort((a,b)=>a.rows.length-b.rows.length)){
          const b=button(grid,g.title,()=>open(g));
          b.dataset.group=g.id;
          add(b,'small',count(g));
        }
      }
      if(!query && tab==='unit' && groups.length)add(list,'h3',scope?.keys?'Unités de la sélection':'Toutes les unités');
      for(const g of groups){
        if(quick.some(q=>q.title===g.title))continue;
        const b=button(list,g.title,()=>open(g),'place-group');
        b.dataset.group=g.id;
        add(b,'small',count(g)+'  ›');
      }
      if(!groups.length && !quick.length && !list.querySelector('.words-quick'))add(list,'p','Aucun résultat');
      list.scrollTop=scroll;
    }
    function count(g){return g.rows.filter(draft.mark).length+' / '+g.rows.length}
    draw();
    const n=draft.pending.size;
    if(n)button(foot,'Aperçu · '+n,()=>{scroll=list.scrollTop;preview()},'primary');
    else{
      add(foot,'small','Choisis un groupe et coche les mots que tu connais déjà.');
      button(foot,'Plus tard',stay);
    }
  }
  function edit(group,restore){
    screen('Mes acquis',browse);
    add(top,'h3',group.title);
    levels();
    const bulk=add(top,'div','','place-bulk');
    let visible=group.rows, level='', baseline;
    const all=button(bulk,'',()=>{
      // A group tap must not erase a previous overlapping group's estimate.
      if(!level)baseline=new Map(visible.map(row=>[row.key,draft.mark(row)]));
      level=nextMark(level);
      if(level)draft.bulk({rows:visible},level);
      else for(const row of visible){
        if(!draft.overrides.has(row.key))draft.set(row,baseline.get(row.key),false);
      }
      refresh();
    },'cycle-group');
    button(bulk,'Rétablir',()=>{
      level='';
      draft.reset(visible);
      refresh();
    });
    const count=add(top,'small','','place-count');
    const filtered=q=>group.rows.filter(({card})=>normal(card.es+' '+card.fr).includes(normal(q)));
    let query='';
    if(group.rows.length>25)search('Filtrer ces mots','',q=>{
      level='';
      query=q;
      visible=filtered(q);
      list.scrollTop=0;
      render();
    });
    button(foot,'Autre groupe',browse);
    const next=button(foot,'',()=>{
      const y=list.scrollTop,loaded=painted.length;
      fromPreview=()=>edit(group,{query,y,loaded});
      preview();
    },'primary');
    let painted=[];
    function refresh(){
      for(const {row,b,exclude} of painted){
        exclude.hidden=!level || draft.overrides.has(row.key) || baseline.get(row.key)===draft.mark(row);
        const value=draft.mark(row);
        if(b.dataset.level!==(value || 'none'))paintMark(b,value,row.card.es+' · '+row.card.fr);
      }
      next.disabled=!draft.pending.size;
      next.textContent='Aperçu · '+draft.pending.size;
      const kept=visible.filter(r=>draft.overrides.has(r.key)).length;
      count.textContent=visible.length+(visible.length===1?' fiche':' fiches')+
        (kept===1?' · 1 choix individuel conservé':kept?' · '+kept+' choix individuels conservés':'');
      bulk.lastChild.disabled=!visible.length;
      all.disabled=kept===visible.length;
      paintMark(all,level,'Tout le groupe',{bulk:true});
    }
    function render(limit=50){
      painted=[];
      list.replaceChildren();
      if(!visible.length)add(list,'p','Aucun résultat');
      let i=0;
      function append(size=50){
        for(const row of visible.slice(i,i+size)){
          const line=add(list,'div','','place-line');
          const text=add(line,'div');
          add(text,'strong',row.card.es).lang='es';
          add(text,'small',row.card.fr);
          const b=button(line,'',()=>{
            draft.set(row,nextMark(draft.mark(row)));
            refresh();
          },'place-word');
          const exclude=button(line,'Exclure',()=>{
            draft.set(row,baseline.get(row.key));
            refresh();
            b.focus({preventScroll:true});
          },'place-exclude');
          exclude.setAttribute('aria-label','Exclure du groupe · '+row.card.es);
          painted.push({row,b,exclude});
        }
        i+=size;
        if(i<visible.length){
          const more=button(list,'Voir plus',()=>{more.remove();append()});
        }
        refresh();
      }
      append(limit);
    }
    if(restore?.query){
      query=restore.query;
      top.querySelector('input').value=query;
      visible=filtered(query);
    }
    render(restore?.loaded || 50);
    if(restore)list.scrollTop=restore.y;
  }
  function preview(){
    screen('Aperçu',fromPreview);
    levels();
    add(top,'small','Un même mot garde sa coche dans chaque unité. Avec ∞, il reste dans les phrases et revient en cas d’erreur. Aucun XP ajouté.');
    const error=add(top,'small','','place-error');
    error.setAttribute('role','alert');
    for(const value of marks){
      const selected=[...draft.pending].filter(([,v])=>v===value).map(([k])=>draft.entries.get(k));
      if(!selected.length)continue;
      const block=add(list,'details');
      block.open=draft.pending.size<=25;
      add(block,'summary',labels[marks.indexOf(value)]+' · '+selected.length);
      for(const {card} of selected)add(block,'p',card.es+' · '+card.fr);
    }
    button(foot,'Modifier',fromPreview);
    button(foot,'Enregistrer',()=>{
      const undo=draft.apply(save);
      if(!undo){error.textContent='Sauvegarde impossible. Réessaie ou modifie tes choix.';return}
      changed=true;
      const n=draft.pending.size;
      screen('Mes acquis');
      add(list,'h3',n===1?'1 mot mis à jour':n+' mots mis à jour');
      add(list,'p','Tes prochaines séances tiendront compte de ces choix.');
      button(list,'Choisir un autre groupe',()=>{
        const prior=draft.overrides;
        draft=placement(st,scope?.keys);
        for(const key of prior)draft.overrides.add(key);
        browse();
      });
      const cancel=button(list,'Annuler les changements',()=>{
        if(undo(save)===false){cancel.textContent='Réessayer l’annulation';return}
        draft=placement(st,scope?.keys);
        browse();
      });
      button(foot,'Terminer',stay,'primary');
    },'primary');
  }
  let group=initial && draft.groups.find(g=>g.tab==='unit' && g.title===initial.title);
  if(initial?.items){
    const keys=new Set(initial.items.map(c=>keyFor(c.source || c)));
    const rows=[...keys].map(key=>draft.entries.get(key)).filter(Boolean);
    if(rows.length)group={title:initial.title,rows};
  }
  if(group)edit(group);
  else browse();
  dialog.showModal();
  return dialog;
}
