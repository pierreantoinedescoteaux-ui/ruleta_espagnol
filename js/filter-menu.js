// Browsing filters can exclude values. Practice pickers remain ordinary
// checklists, including required selections such as a set of study goals.
export function accepts(test,include=[],exclude=[]){
  return (!include.length || include.some(test)) && !exclude.some(test);
}

export function valid(values,options){
  const input=Array.isArray(values) ? values : [values];
  return options.filter(v=>v && input.includes(v));
}

const summaries={
  pattern:'types',tense:'temps',flowTense:'temps',flowInf:'verbes',
  'regular-tense':'temps','tense-pick':'temps','set-pick':'objectifs',
  'words-scope':'collections','words-band':'états','words-pos':'types','words-theme':'thèmes',
  'word-unit':'thèmes','words-unit':'unités','words-kind':'formats','tier-level':'niveaux','tier-kind':'types',
};
const same=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);

// The native field remains the single-value interface for saved routes and
// change events. Direct entry opens the checklist without an extra menu.
export function multiSelect(field,initial,onChange,doc=field.ownerDocument,
  {direct=false,required=false,tri=false,excluded=[],encode,exclusive,search=false}={}) {
  const expand=doc.createElement('option');
  expand.value='__more__';
  expand.textContent='＋ Plusieurs…';
  const summary=doc.createElement('option');
  summary.value='__mix__';
  summary.hidden=true;
  const key=field.dataset.verbFilter || field.name || field.className || field.id;
  const title=field.getAttribute('aria-label') || field.closest('label')?.firstChild.textContent || 'Sélection';
  const button=direct && doc.createElement('button');
  if(button){
    field.hidden=true;
    button.type='button';
    button.className='verb-select';
    button.dataset.for=key;
    button.setAttribute('aria-haspopup','dialog');
    if(field.title)button.setAttribute('aria-description',field.title);
    button.onclick=edit;
    field.after(button);
  }
  let options,allowed,chosen=[],omitted=[];
  const values=()=>chosen.slice();
  const exclusions=()=>omitted.slice();
  const active=()=>!!(chosen.length || omitted.length);
  const matches=value=>accepts(v=>v===value,chosen,omitted);
  function display(){
    const mixed=chosen.length>1 || omitted.length;
    const unit=summaries[key] || 'choix';
    const labels=options.filter(o=>chosen.includes(o.value)).map(o=>o.textContent);
    const skipped=options.filter(o=>omitted.includes(o.value)).map(o=>o.textContent);
    if(skipped.length){
      const prefix=chosen.length ? '✓ '+chosen.length+' · ' : '';
      summary.textContent=prefix+'× '+(!prefix && skipped.length===1 ? skipped[0] : skipped.length);
    }else summary.textContent=key==='ending' ? chosen.map(v=>v.slice(1)).join('·') : chosen.length+' '+unit;
    if(mixed && encode)summary.value=encode(chosen,omitted);
    field.value=mixed ? summary.value : chosen[0] || '';
    if(!button)return;
    const text=mixed ? summary.textContent : labels[0] ||
      Array.from(field.children).find(o=>!o.value)?.textContent || 'Tous';
    button.textContent=text;
    button.setAttribute('aria-label',title+' · '+[...labels,...skipped.map(v=>'Sans '+v)].join(', ') + (active()?'':text));
    button.dataset.active=String(active());
    button.dataset.excluding=String(!!omitted.length);
    button.disabled=field.disabled || !allowed.length;
  }
  // Rebuilding options should prune only values no longer available. Passing
  // an explicit empty list clears both the inclusions and exclusions.
  function refresh(next,skip=[]){
    if(next===undefined){next=chosen;skip=omitted}
    options=Array.from(field.children).filter(o=>o.value && o!==summary && o!==expand);
    allowed=options.filter(o=>!o.disabled).map(o=>o.value);
    omitted=tri ? valid(skip,allowed).filter(v=>v!==exclusive) : [];
    chosen=valid(next,allowed).filter(v=>!omitted.includes(v));
    if(required && !chosen.length && allowed.length)chosen=[allowed[0]];
    if(!direct && options.length>1)field.append(expand);
    field.append(summary);
    display();
  }
  function change(next,skip=[]) {
    if((required && !next.length) || same(chosen,next) && same(omitted,skip))return display();
    chosen=next;
    omitted=skip;
    display();
    onChange?.(values(),exclusions());
  }
  function edit() {
    const panel=doc.createElement('dialog');
    panel.className='verb-choice';
    const heading=doc.createElement('h2');
    heading.textContent=title;
    panel.setAttribute('aria-label',title);
    const close=doc.createElement('button');
    close.type='button';
    close.textContent='×';
    close.className='cancel';
    close.setAttribute('aria-label','Annuler');
    close.onclick=()=>panel.close();
    panel.append(close,heading);
    if(tri){
      const help=doc.createElement('p');
      help.className='filter-key';
      help.textContent='✓ Inclure  ·  × Exclure  ·  3ᵉ appui pour effacer';
      panel.append(help);
    }
    const picks=doc.createElement('div');
    if(search){
      panel.classList.add('choice-search');
      const input=doc.createElement('input');
      input.type='search';
      input.placeholder='Rechercher…';
      input.setAttribute('aria-label','Rechercher · '+title);
      input.autocomplete='off';
      const empty=doc.createElement('p');
      empty.setAttribute('role','status');
      empty.hidden=true;
      empty.textContent='Aucun résultat';
      panel.append(input,empty);
      // Hide labels only. Picks outside the current query remain selected
      // until the learner clears them or cancels this whole edit.
      const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
      const labels=options.map(o=>fold(o.textContent));
      input.oninput=()=>{
        const terms=fold(input.value).trim().split(/\s+/);
        let count=0;
        labels.forEach((text,index)=>{
          const matches=terms.every(term=>text.includes(term));
          picks.children[index].hidden=!matches;
          if(matches)count++;
        });
        picks.scrollTop=0;
        empty.hidden=!!count;
      };
    }
    picks.className='verb-options';
    panel.append(picks);
    const actions=doc.createElement('div');
    const clear=doc.createElement('button'), apply=doc.createElement('button');
    const boxes=[];
    const selected=prop=>boxes.filter(box=>box[prop]).map(box=>box.value);
    const update=()=>{apply.disabled=required && !selected('checked').length};
    for (const option of options) {
      const label=doc.createElement('label');
      const box=doc.createElement('input');
      box.type='checkbox';
      box.value=option.value;
      box.dataset.option=option.value;
      box.disabled=option.disabled;
      // Native clicks clear indeterminate before onchange, so retain the
      // previous state separately. Keyboard activation uses this same path.
      function paint(state){
        box.dataset.state=state;
        box.checked=state==='include';
        box.indeterminate=state==='exclude';
        if(tri)box.setAttribute('aria-label',option.textContent+' · '+({include:'inclus',exclude:'exclu',neutral:'sans filtre'})[state]);
      }
      box.resetChoice=()=>paint('neutral');
      paint(chosen.includes(option.value)?'include':omitted.includes(option.value)?'exclude':'neutral');
      box.onchange=()=>{
        if(tri){
          const previous=box.dataset.state;
          const next=previous==='neutral'?'include':previous==='include' && box.value!==exclusive?'exclude':'neutral';
          if(exclusive)for(const other of boxes){
            if(other!==box && (box.value===exclusive || other.value===exclusive))other.resetChoice();
          }
          paint(next);
        }
        update();
      };
      boxes.push(box);
      label.append(box,option.textContent);
      picks.append(label);
    }
    clear.className='clear';
    clear.type='button';
    clear.textContent='Effacer';
    clear.onclick=()=>{
      for (const box of boxes)box.resetChoice();
      update();
    };
    apply.className='apply';
    apply.type='button';
    apply.textContent='Valider';
    apply.onclick=()=>{
      panel.close();
      change(selected('checked'),selected('indeterminate'));
    };
    update();
    actions.append(clear,apply);
    panel.append(actions);
    panel.onclose=()=>panel.remove();
    doc.body.append(panel);
    panel.showModal();
  }
  field.onchange=()=>{
    if (field.value===expand.value) {
      display();
      edit();
    } else if (field.value!==summary.value) change(valid(field.value,allowed));
  };
  refresh(initial,excluded);
  return {values,exclusions,matches,active,refresh,button};
}
