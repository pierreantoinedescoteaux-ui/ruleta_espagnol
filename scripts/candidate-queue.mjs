// Offline ranking for editors. An exact cross-language match narrows a
// review, never approves a category, example, level or dialogue slot.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { audit } from './metadata.mjs';

const branches={
  bird:['Nature','Animaux','Oiseaux'],mammal:['Nature','Animaux','Mammifères'],
  insect:['Nature','Animaux','Insectes'],animal:['Nature','Animaux'],
  body:['Sport et santé','Parties du corps'],fruit:['Repas et boissons','Alimentation','Fruits'],
  food:['Repas et boissons'],clothing:['Vie quotidienne','Équipement'],
  furniture:['Vie quotidienne','Équipement'],vehicles:['Voyage','Trajet']
};
const key=JSON.stringify;
export function reviewQueue(dictionary,evidence){
  const index=new Map(), spellings=new Map();
  for(const r of dictionary)if(r.code==='n'){
    const id=key([r.es,r.fr,r.code]);
    if(index.has(id))throw Error('Duplicate dictionary sense');
    index.set(id,r);
    spellings.set(r.es,1+(spellings.get(r.es)||0));
  }
  const queue=[],counts={};
  for(const {sense,status,branches:matches,synsets} of evidence){
    const id=key(sense), row=index.get(id);
    if(!row)throw Error('Duplicate or stale evidence '+id);
    index.delete(id);
    const path=matches.length===1 && Object.hasOwn(branches,matches[0]) ? branches[matches[0]] : null;
    if(status==='candidate' && (!path || synsets.length!==1))throw Error('Invalid evidence '+id);
    const reason=row.card?'active':status!=='candidate'?status:row.origin==='conflict'?'conflict':
      row.path?'classified':spellings.get(row.es)>1?'homonym':!['m','f'].includes(row.gender)?'gender':'review';
    counts[reason]=(counts[reason]||0)+1;
    if(reason==='review')queue.push({sense,path,gender:row.gender,synsets,needs:['usage','example','topic fit']});
  }
  if(index.size)throw Error('Incomplete evidence snapshot');
  return {counts,queue:queue.sort((a,b)=>key(a).localeCompare(key(b),'es'))};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,file,out]=process.argv;
  if(!file || !out)throw Error('Expected evidence.jsonl and new review.jsonl paths');
  const evidence=readFileSync(file,'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
  const {counts,queue}=reviewQueue(audit().dictionary,evidence);
  writeFileSync(out,queue.map(row=>key(row)+'\n').join(''),{flag:'wx'});
  console.log(counts);
}
