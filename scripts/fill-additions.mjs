// Local suggestions for a voluntary Mes retours export. No learner state,
// network calls, changes to the catalog or automatic imports.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { catalogSense, metadataGaps } from '../js/notebook.js';
import { sheetFields } from '../js/notebook-ui.js';

const format='ruleta-retours-carnet-1';
const fields=['es','fr','pos','category','gender','tags','example','translation','en'];
const invalid=()=>{throw new Error('Use an unedited JSON export from Mes retours.')};

export function fillAdditions(file){
  if(file?.format!==format || !Array.isArray(file.words))invalid();
  const seen=new Set(), words=[];
  for(const row of file.words){
    if(!row || typeof row.id!=='string' || !/^mine-[a-z0-9-]{6,64}$/.test(row.id) ||
      seen.has(row.id) || !row.fill || typeof row.fill!=='object' || Array.isArray(row.fill) ||
      Object.keys(row.fill).length || fields.some(k=>typeof row.current?.[k]!=='string'))invalid();
    seen.add(row.id);
    const current=Object.fromEntries(fields.map(k=>[k,row.current[k]]));
    // Reuse the editor's unique bilingual match. A spelling alone cannot
    // choose between gato the cat and gato the jack. Leave drafts intact.
    const match=catalogSense(current);
    if(!match || match.base)continue;
    const data=sheetFields(current);
    if(current.gender && data.gender && current.gender!==data.gender)continue;
    const missing=metadataGaps(current);
    if(!current.pos && data.pos==='Nom')missing.push('gender');
    const fill={};
    const paired=(!current.example || current.example===data.example) &&
      (!current.translation || current.translation===data.translation);
    for(const field of missing){
      if((field==='example' || field==='translation') && !paired)continue;
      const value=data[field];
      const limit=field==='category'?48:400;
      if(typeof value==='string' && value.trim() && value.length<=limit)fill[field]=value;
    }
    if(Object.keys(fill).length)words.push({id:row.id,current,fill});
  }
  return {format,words};
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, , input, output]=process.argv;
  if(!input || !output)throw new Error('Usage: node scripts/fill-additions.mjs export.json suggestions.json');
  const repo=realpathSync(fileURLToPath(new URL('..',import.meta.url)));
  if([realpathSync(input),realpathSync(dirname(output))].some(p=>p===repo || p.startsWith(repo+sep)))
    throw new Error('Keep private files outside the repository.');
  let file;
  try{file=JSON.parse(readFileSync(input,'utf8'))}catch{invalid()}
  const result=fillAdditions(file);
  writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});
  console.log('Sheets checked',file.words.length,'· with suggestions',result.words.length);
}
