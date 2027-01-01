// A draft owns a single decision per bilingual key, even across overlapping units.
import { keyFor } from './stars.js';
import { memorySnapshot, placeLevels } from './memory.js';
import { topics } from './catalog.js';
import { topicTitle } from './topic-art.js';
import { collections } from './taxonomy.js';
import { libraryItems } from './library.js';

import { marks } from './mark-cycle.js';
export { marks };
export function placement(st,keys){
  const rows=memorySnapshot(st).inventory.filter(r=>!r.card.base && !r.card.contextOnly && r.kind!=='sentence');
  const titles=new Map(topics.map((t,i)=>[t.title,topicTitle('theme-'+i,t.title)]));
  const overrides=new Set();
  const groups=new Map(), pending=new Map(), entries=new Map();
  function include(tab,title,row){
    const id=tab+'|'+title;
    if(!groups.has(id))groups.set(id,{tab,title,id,rows:[]});
    groups.get(id).rows.push(row);
  }
  for(const row of rows){
    row.key=keyFor(row.card);
    if(keys && !keys.has(row.key))continue;
    entries.set(row.key,row);
    if(row.pos==='Numéral'){
      if(row.category==='Compter de 0 à 10')include('quick','De 0 à 10',row);
      include('quick','Tous les nombres',row);
    }
    if(row.units.has('Les couleurs'))include('quick','Les couleurs',row);
    if(row.units.has('Les pronoms sujets'))include('quick','Les pronoms sujets',row);
    for(const title of row.units)include('unit',titles.get(title)||title,row);
    if(row.personal)include('unit','Mes ajouts',row);
    include('type',row.pos,row);
  }
  for(const group of collections){
    const keys=new Set(libraryItems(group,st.notebook?.cards || []).map(c=>keyFor(c.source || c)));
    for(const key of keys)if(entries.has(key))include('unit',group.title,entries.get(key));
  }
  const mark=r=>pending.get(r.key) ?? r.mark;
  function set(row,value,manual=true){
    if(!marks.includes(value) || entries.get(row.key)!==row)throw new Error('Choix invalide');
    if(manual)overrides.add(row.key);
    if(value===row.mark)pending.delete(row.key);
    else pending.set(row.key,value);
  }
  function bulk(group,value){
    for(const row of group.rows){
      // A broad estimate should never downgrade a stronger individual choice.
      if(overrides.has(row.key))continue;
      if(value && marks.indexOf(mark(row))>=marks.indexOf(value))continue;
      set(row,value,false);
    }
  }
  function reset(rows){
    for(const row of rows){
      overrides.delete(row.key);
      pending.delete(row.key);
    }
  }
  function apply(save){
    const pairs=Array.from(pending,([key,value])=>[entries.get(key).card,value || 'clear']);
    const {undo}=placeLevels(st,pairs);
    if(save({staged:true})===false){undo();return}
    return undo;
  }
  return {groups:[...groups.values()],entries,pending,overrides,mark,set,bulk,reset,apply};
}
