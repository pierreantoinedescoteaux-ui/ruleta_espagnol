// Opt-in handoff. This file is neither a progress backup nor an import of
// arbitrary cards. A reviewer can only supply missing information on a sheet
// that is still here and still describes the same sense.
import { metadataGaps, updateNotebook, validNotebook, wordMatches } from './notebook.js';
import { keyFor } from './stars.js';

const format='ruleta-retours-carnet-1';
const fields=['es','fr','pos','category','gender','tags','example','translation','en'];
const snapshot=c=>Object.fromEntries(fields.map(k=>[k,c[k] || '']));
const cards=book=>[...book.cards,...(book.drafts || [])];
const issue=()=>{throw new Error('Fichier de compléments invalide.')};

export function notebookQueue(book,{includeComplete=false}={}){
  return cards(book).flatMap(c=>{
    const missing=metadataGaps(c);
    const origin=c.sourceWord?'dictionary':'personal';
    return missing.length || includeComplete ? [{id:c.id,origin,current:snapshot(c),missing,fill:{}}]:[];
  });
}

export function handoff(book,reports,options){
  const feedback=reports.map(({id,date,rating,version,screen,prompt,ref,note})=>
    ({id,date,rating,version,screen,prompt,ref,note}));
  return {format,feedback,words:notebookQueue(book,options)};
}

export function reviewAdditions(book,file){
  if(file?.format!==format || !Array.isArray(file.words))issue();
  const all=cards(book);
  const byId=new Map(all.map(c=>[c.id,c]));
  const seen=new Set(), changes=[];
  let skipped=0;
  for(const row of file.words){
    if(!row || typeof row.id!=='string' || seen.has(row.id) ||
      !row.current || !row.fill || Array.isArray(row.fill) || typeof row.fill!=='object')issue();
    seen.add(row.id);
    const entries=Object.entries(row.fill);
    if(!entries.length)continue;
    const before=byId.get(row.id);
    if(!before || fields.some(k=>row.current[k] !== (before[k] || ''))){skipped++;continue}
    const allowed=new Set(metadataGaps(before));
    const after={...before};
    for(const [field,value] of entries){
      if(!(allowed.has(field) || (field==='gender' && row.fill.pos==='Nom' && !before.gender)) ||
         typeof value!=='string' || !value.trim())issue();
      after[field]=value.trim();
    }
    if(before.fr==='' && after.fr &&
      wordMatches(after,before,byId.values()).some(m=>m.exact)){skipped++;continue}
    byId.set(row.id,after);
    changes.push({es:before.es,fill:row.fill});
  }
  const updated=updateNotebook(book,[...byId.values()]);
  // Never let an enrichment redirect an existing learner's progress, or
  // accidentally join two distinct sheets that share an article variant.
  if(!validNotebook(updated))issue();
  const previous=new Map(book.cards.map(c=>[c.id,keyFor(c)])), keys=new Set(previous.values());
  for(const c of updated.cards){
    if(previous.has(c.id)){
      if(previous.get(c.id)!==keyFor(c))issue();
    }else if(keys.has(keyFor(c)))issue();
    keys.add(keyFor(c));
  }
  return {changes,skipped,updated};
}
