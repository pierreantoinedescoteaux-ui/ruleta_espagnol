// Reviewed meanings only. See docs/CATEGORY-WAVE.md and docs/DICTIONARY.md.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {entries} from '../js/dictionary-data.js';
import {genders} from '../js/dictionary-gender.js';

const file=path=>new URL(path,import.meta.url);
const source=readFileSync(file('../data/category-wave.psv'),'utf8');
const key=JSON.stringify;
const dictionary=new Map(entries.map((e,i)=>[key(e),genders[i]]));
const parts={n:'Nom',a:'Adjectif',d:'Adverbe'};
const expand=(line,term)=>line.replace('@',term).replace(/^\p{Ll}/u,c=>c.toUpperCase());

export function reviewedWave(text=source){
  const seen=new Set();
  return text.trimEnd().split(/\r?\n/).filter(s=>s && !s.startsWith('#')).map(line=>{
    const cells=line.split('|');
    const [topic,path,code,lemma,definition,fr,en,esUse,frUse]=cells;
    const token=key([lemma,definition,code]);
    const gender=dictionary.get(token);
    assert.ok(cells.length===9 && cells.every(x=>x && x===x.trim() && x===x.normalize()) &&
      dictionary.has(token) && parts[code] && !seen.has(token),'Check exact dictionary entry '+token);
    seen.add(token);
    const noun=code==='n';
    if(noun)assert.match(gender,/^[mf]$/,lemma);
    // This wave has one stressed-a exception. Any new one requires a reviewed article.
    if(gender==='f' && /^(?:á|ha)/.test(lemma))assert.ok(['águila','hamaca'].includes(lemma),lemma);
    const es=noun?(gender==='f' && lemma!=='águila'?'la ':'el ')+lemma:lemma;
    const unit='theme-'+topic;
    const route=path.split('/');
    if(topic==='23'){
      assert.equal(path,'Vie intérieure/Nommer une émotion');
      assert.ok(noun && esUse===lemma && /^(de la |de l’|du )/.test(frUse));
      return {unit,token,es,fr,slot:[frUse,esUse,es,fr,definition]};
    }
    assert.equal(esUse.split('@').length,2,'Missing target '+lemma);
    const row=[es,fr,en,expand(esUse,es),expand(frUse,fr),parts[code],definition,...(noun?[gender]:[])];
    return {unit,token,es,fr,route,row};
  });
}
export function addCategoryWave(groups){
  // Append a later use of a known meaning only after the originals have resolved.
  const body={unit:'theme-19',title:'Le corps en mouvement',kind:'extend',rows:[],
    path:['Sport et santé','Parties du corps','Visage et corps'],
    reuse:['la cabeza','el ojo','el dedo','la cara','el oído','el estómago','la muela','los dientes']};
  groups.push(body);
  for(const es of body.reuse){
    if(es==='la cabeza')continue; // Already in the daily base course.
    const home=groups.find(g=>g.rows.some(r=>r[0]===es));
    assert.ok(home,'No primary unit for '+es);
    (home.tips??={})[es]??=es==='los dientes'?'Au pluriel, dis « me duelen los dientes ».':
      'Pour dire où tu as mal, dis « me duele '+es+' ».';
  }
  for(const {unit,row,route} of reviewedWave()){
    if(!row)continue;
    const group=groups.find(b=>b.unit===unit);
    assert.ok(group,'Unknown category '+unit);
    assert.equal(group.path[0],route[0],unit);
    (group.domains??={})[row[0]]=route;
    group.rows.push(row);
    (group.wave??=new Map()).set(row[0],155);
    if(['theme-19','theme-21'].includes(unit)){
      const article=row[0].split(' ')[0];
      const hint=row[0]==='el águila'?'Féminin malgré « el » devant le a tonique. Au pluriel, « las águilas ».':
        (row[7]==='f'?'Féminin':'Masculin')+' en espagnol. Retiens l’article « '+article+' » avec le nom.';
      (group.tips??={})[row[0]]=hint;
    }
  }
}

export function renderSlots(){
  const records=reviewedWave().filter(r=>r.slot).map(r=>r.slot);
  return '// Generated from reviewed dictionary senses by scripts/category-wave.mjs. See docs/DICTIONARY.md.\n'+
    'export const feelingSlots=[\n'+records.map(r=>'  '+key(r)).join(',\n')+'\n];\n';
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=file('../js/category-slots.js');
  if(process.argv.includes('--write'))writeFileSync(path,renderSlots());
  assert.equal(readFileSync(path,'utf8'),renderSlots());
  console.log(reviewedWave().length,'reviewed meanings');
}
