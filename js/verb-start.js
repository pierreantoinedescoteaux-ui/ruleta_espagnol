// Optional placement. The only durable values are IDs from the drill board.
// The draft stays here until the learner sees the next lesson and confirms.
function node(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
function button(text,run,cls){
  const b=node('button',text,cls);
  b.type='button';
  b.onclick=run;
  return b;
}
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const groupBy=(cells,key)=>{
  const groups=new Map();
  for(const c of cells){
    if(!groups.has(c[key]))groups.set(c[key],[]);
    groups.get(c[key]).push(c);
  }
  return groups;
};

export function editVerbStart(host,board,{title,back,apply,interrupted,nextFor,tenseName,test}){
  const all=[...board.values()];
  const original=all.filter(c=>c.familiar).map(c=>c.id);
  const draft=new Set(original);
  const regular=groupBy(all.filter(c=>!c.irregular),'tense');
  const irregular=groupBy(all.filter(c=>c.irregular),'inf');
  let exceptions=false,query='';
  function screen(name,previous){
    title(name,previous);
    const body=node('section',null,'catchup');
    host.replaceChildren(body);
    return body;
  }
  function edit(){
    const body=screen('Mes acquis',back);
    const bar=node('div',null,'catch-bar');
    const tabs=node('div',null,'catch-tabs');
    bar.append(tabs);
    const list=node('div',null,'catch-list');
    const foot=node('div',null,'catch-foot');
    const reset=button('Tout effacer',()=>{draft.clear();sync()},'catch-reset');
    const preview=button('Aperçu',confirm,'catch-primary');
    foot.append(reset,preview);
    const controls=new Map();
    function sync(){
      for(const [b,cells] of controls){
        const count=cells.filter(c=>draft.has(c.id)).length;
        b.setAttribute('aria-pressed',!count?'false':count===cells.length?'true':'mixed');
        if(b.dataset.bulk){
          b.textContent=(count===cells.length?'Tout décocher':'Tout sélectionner')+' · '+b.dataset.bulk;
          b.setAttribute('aria-label',b.textContent+' verbes affichés');
        }
      }
      preview.textContent='Aperçu · '+draft.size;
      reset.disabled=!draft.size;
      preview.disabled=draft.size===original.length && original.every(id=>draft.has(id));
    }
    function choice(label,cells,aria){
      const b=button(label,()=>{
        const remove=cells.every(c=>draft.has(c.id));
        for(const c of cells)remove?draft.delete(c.id):draft.add(c.id);
        sync();
      },'catch-choice');
      b.setAttribute('aria-label',aria);
      if(cells.length===1)b.dataset.mark=cells[0].id;
      controls.set(b,cells);
      return b;
    }
    function render(){
      controls.clear();
      list.replaceChildren();
      const filtered=[...(exceptions?irregular:regular)].filter(([key,cells])=>
        !exceptions || normal(key+' '+cells[0].card.fr).includes(normal(query.trim())));
      if(!filtered.length)list.append(node('p','Aucun verbe trouvé.'));
      if(exceptions && filtered.length>1){
        const cells=filtered.flatMap(([,items])=>items);
        const bulk=choice('Tout sélectionner',cells,'Tous les temps des verbes affichés');
        bulk.dataset.bulk=filtered.length;
        list.append(bulk);
      }
      for(const [key,cells] of filtered){
        const row=node('div',null,'catch-row');
        const name=exceptions?key:tenseName(key);
        const group=node('div',null,'catch-group');
        group.append(node('b',name));
        if(cells.length>1)group.append(choice(exceptions?'Tous les temps':'Les 3 familles',cells,name+' · '+(exceptions?'Tous les temps':'Les 3 familles')));
        row.append(group);
        if(exceptions)row.append(node('small',cells[0].card.fr));
        const chips=node('div',null,exceptions?'catch-chips exceptions':'catch-chips');
        for(const c of cells){
          const label=exceptions?tenseName(c.tense):'-'+c.ending.toUpperCase();
          chips.append(choice(label,[c],name+' · '+label));
        }
        row.append(chips);
        list.append(row);
      }
      sync();
    }
    for(const [i,label] of ['Réguliers','Irréguliers'].entries()){
      const b=button(label,()=>{exceptions=!!i;edit()});
      b.setAttribute('aria-pressed',String(exceptions===!!i));
      tabs.append(b);
    }
    body.append(node('p','Coche ce que tu sais déjà. Un doute ? Laisse la case vide.'),bar);
    if(exceptions){
      const search=node('input');
      search.type='search';
      search.placeholder='Chercher un verbe';
      search.setAttribute('aria-label',search.placeholder);
      search.value=query;
      search.oninput=()=>{
        query=search.value;
        render();
        host.closest('dialog').scrollTop=0;
      };
      bar.append(search);
      body.append(node('p','Seulement les temps irréguliers de chaque verbe.'));
    }
    body.append(list,foot);
    render();
  }
  function confirm(){
    const body=screen('Aperçu',edit);
    const ids=[...draft];
    const {next,preview}=nextFor(ids);
    const status=node('div',null,'catch-next');
    status.append(node('small',interrupted?'À reprendre':'Prochaine séance'),node('b',next.title));
    body.append(status,node('p','Ces choix ajustent les suggestions. Tes scores et tes révisions restent les mêmes.'));
    for(const [label,subset] of [
      ['Déjà connus',all.filter(c=>preview.get(c.id).skipIntro)],
      ['À revoir malgré la coche',all.filter(c=>draft.has(c.id) && !preview.get(c.id).skipIntro)],
      ['Coches retirées',all.filter(c=>c.familiar && !draft.has(c.id))]
    ]){
      if(!subset.length)continue;
      body.append(node('h3',label+' · '+subset.length));
      for(const [t,cells] of groupBy(subset,'tense')){
        const line=node('div',null,'catch-line');
        line.append(node('b',tenseName(t)),node('span',cells.map(c=>c.irregular?c.inf:'-'+c.ending.toUpperCase()).join(', ')));
        body.append(line);
      }
    }
    const foot=node('div',null,'catch-foot');
    const error=node('p');
    error.setAttribute('role','alert');
    error.hidden=true;
    foot.append(button('Modifier',edit),button('Enregistrer',()=>{
      if(!apply(ids)){
        error.hidden=false;
        error.textContent='Sauvegarde impossible. Tes anciens choix sont conservés.';
        error.scrollIntoView({block:'center'});
        return;
      }
      const note=node('div',null,'catch-notice');
      note.append(node('b','Acquis enregistrés'),button('Annuler',()=>{
        if(!apply(original))note.firstChild.textContent='Impossible d’annuler';
      }));
      const start=host.querySelector('.verb-continue');
      (start.closest('.regular-tools') || start).after(note);
      if(!interrupted){
        const selected=[...regular].filter(([,cells])=>cells.some(c=>draft.has(c.id) && !c.familiar));
        if(selected.length){
          const tools=node('details');
          tools.append(node('summary','Tester les 3 familles · 15 questions'));
          for(const [t] of selected)tools.append(button('Tester · '+tenseName(t),()=>test(t)));
          note.append(tools);
        }
      }
    },'catch-primary'));
    body.append(error,foot);
  }
  edit();
}
