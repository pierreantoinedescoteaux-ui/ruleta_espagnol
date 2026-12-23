// Keep the approved shortlist in the project. The raw comparison and any
// proposed translations outside it stay private and cannot grant study credit.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {exactSenses} from '../js/dictionary.js';
import {genderFor} from '../js/word-hints.js';

const parts=fr=>fr.toLowerCase().split(/, */u);
export function studyRow([lemma,gloss,cue,en,example,translation],pool){
  const found=exactSenses(lemma).filter(s=>parts(s.fr).includes(gloss));
  assert.equal(found.length,1,'Select one dictionary meaning for '+lemma+' / '+gloss);
  const [source]=found, {pos}=source;
  const gender=pos==='Nom'?genderFor(source):'';
  assert.ok(pos!=='Nom'||gender==='m'||gender==='f','Missing gender '+lemma);
  if(pool){
    const matches=pool.filter(([w,fr])=>w===lemma && fr===gloss);
    assert.deepEqual(matches,[[lemma,gloss,pos,gender]],'Unverified study match '+lemma);
  }
  const es=(gender?gender==='f'?'la ':'el ':'')+lemma;
  return [es,cue || gloss,en,example,translation,pos,source.fr,...(gender?[gender]:[])];
}

export function studyGroups(pool){
  const groups=JSON.parse(readFileSync(new URL('../data/visits-support.json',import.meta.url),'utf8'));
  return groups.map(({fromStudy,rows,...group})=>({
    ...group,rows:[...fromStudy.map(row=>studyRow(row,pool)),...rows]
  }));
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const pool=readFileSync(process.argv[2],'utf8').trim().split('\n').map(r=>JSON.parse(r));
  const groups=studyGroups(pool);
  console.log('Candidates',pool.length);
  for(const group of groups)console.log(group.title,'verified study pairs',group.rows.filter(r=>r.length>6).length,'total new',group.rows.length);
}
