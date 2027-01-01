// Shared disclosure for specialist tools. Native details provides focus,
// keyboard activation and expanded state without a second navigation layer.
export function toolsFor(label,cls){
  const panel=document.createElement('details');
  panel.className='pick-tools '+cls;
  const title=document.createElement('summary');
  title.textContent=label;
  panel.append(title);
  return panel;
}

// Filter the existing links in place, including a heading in the search
// when the catalogue is grouped. Closing the catalogue restores its order.
export const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘ʼʻ]/gu,"'").toLowerCase();
export function filterTiles(search,host,empty,additional){
  search.oninput=()=>{
    const parts=fold(search.value).trim().split(/\s+/);
    let count=additional?.(parts) || 0,section;
    for(const tile of host.children){
      if(tile.tagName==='H3'){
        section=tile;
        section.hidden=true;
        continue;
      }
      const title=fold((section?.textContent || '')+' '+tile.textContent+' '+(tile.dataset.terms || ''));
      tile.hidden=tile.hasAttribute('data-search-only') && !search.value.trim() ||
        !parts.every(word=>title.includes(word));
      if(!tile.hidden){
        if(section)section.hidden=false;
        count++;
      }
    }
    empty.hidden=count!==0;
  };
  search.oninput();
}

// Unit lessons and filtered decks own their own launch and return destinations.
export function formatPicker(parent,available,launch){
  const chosen=new Set();
  const group=document.createElement('fieldset');
  group.className='format-grid';
  group.innerHTML='<legend>Un ou plusieurs exercices</legend>';
  const run=document.createElement('button');
  run.type='button';
  run.className='quiz-next run-formats';
  run.dataset.mode='mix';
  run.textContent='Tout mélanger';
  const formats={words:['Quiz','writing'],recall:['De mémoire','questions'],
    gap:['À trous','bridge'],full:['Phrase entière','meet']};
  for(const [mode,[label,art]] of Object.entries(formats)){
    if(!available(mode))continue;
    const b=document.createElement('button');
    b.type='button';
    b.className='format-card';
    b.dataset.mode=mode;
    b.setAttribute('aria-pressed','false');
    const img=document.createElement('img');
    img.alt='';
    img.src='assets/topics/'+art+'.webp';
    b.append(img,label);
    b.onclick=()=>{
      if(!chosen.delete(mode))chosen.add(mode);
      b.setAttribute('aria-pressed',String(chosen.has(mode)));
      run.textContent=chosen.size?'Pratiquer · '+chosen.size:'Tout mélanger';
      run.dataset.mode=chosen.size?'chosen':'mix';
    };
    group.append(b);
  }
  run.onclick=()=>launch([...chosen]);
  parent.append(group,run);
}
