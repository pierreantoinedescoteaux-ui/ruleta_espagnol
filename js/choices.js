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
