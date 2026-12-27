// Preserve every previous topic position. Resolve shared cards by the complete
// bilingual pair so café IDs and prior evidence travel with the original card.
const pair=(es,fr)=>JSON.stringify([es,fr]);
export function appendBatches(base,batches) {
  const topics=[...base], pairs=new Map(), names=new Set(base.map(t=>t.title));
  function index(item){
    const k=pair(item.es,item.fr), old=pairs.get(k);
    if(!old || item.id)pairs.set(k,item);
  }
  for(const group of topics)for(const item of group.items)index(item);
  for(const {unit,title,kind,intro,cards,reuse,aliases,starters} of batches){
    const i=Number(unit.slice(6)), current=topics[i];
    if(kind==='new' ? i!==topics.length || names.has(title) : !current || current.title!==title || current.pack)
      throw Error('Unexpected topic destination '+unit+' '+title);
    const items=[...(current?.items||[])], used=new Set(items.map(c=>c.es));
    const shared=reuse.map(([es,fr])=>{
      const original=pairs.get(pair(es,fr));
      if(!original)throw Error('Unresolved shared meaning '+es+' '+fr);
      return original;
    });
    for(const item of [...shared,...cards]){
      if(used.has(item.es))throw Error('Duplicate prompt in '+title+' '+item.es);
      if(!shared.includes(item) && pairs.has(pair(item.es,item.fr)))throw Error('Use the existing meaning '+item.es);
      used.add(item.es);
      items.push(item);
      index(item);
    }
    if(starters && (!starters.every(es=>used.has(es)) || new Set(starters).size!==starters.length))
      throw Error('Invalid initial targets in '+title);
    names.add(title);
    topics[i]=current?{...current,items}:{title,intro,items,...(starters?{starters}:{}),...(aliases?{aliases}:{})};
  }
  return topics;
}

// Both production compilers use this optional editorial input. No metadata
// is required for automatic ranking, and a link is not a prerequisite.
export function placementHints(batch,{after,cefr,bands}){
  const band=value=>typeof value==='string' && /^[ABC][12]$/.test(value);
  if(after!==undefined){
    if(batch.kind!=='new' || !Array.isArray(after) || after.some(id=>typeof id!=='string' || !id.trim() || id===batch.unit))
      throw Error('Invalid preparation for '+batch.unit);
    batch.after=[...new Set(after)];
  }
  if(cefr!==undefined){
    if(batch.kind!=='new' || !band(cefr))throw Error('Invalid unit level '+batch.unit);
    batch.cefr=cefr;
  }
  if(bands!==undefined){
    if(!bands || typeof bands!=='object' || Array.isArray(bands))throw Error('Invalid levels '+batch.unit);
    for(const [es,value] of Object.entries(bands)){
      const matches=batch.cards.filter(card=>card.es===es);
      if(matches.length!==1 || !band(value))throw Error('Check level for '+batch.unit+' / '+es);
      matches[0].cefr=value;
    }
  }
  return batch;
}
