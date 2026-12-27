// Offline editor tool. Track where a card came from separately from its study key.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {studyGroups} from './lesson-source.mjs';
import {uniqueCards} from '../js/catalog.js';
import {updateNotebook,validNotebook} from '../js/notebook.js';
import {reviewedWave} from './category-wave.mjs';
import {slot} from '../js/word-cue.js';
import {recordWord} from '../js/review.js';
import {keyFor} from '../js/stars.js';
import {load,importData,exportData} from '../js/store.js';

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,24);
const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'));
export function releaseIndex(){
  const active=new Map(uniqueCards.map(c=>[JSON.stringify([c.es,c.fr]),keyFor(c)]));
  const index=new Map();
  function register([es,fr],file,unit,batch,method='course-edited'){
    const id=active.get(JSON.stringify([es,fr]));
    assert.ok(id && !index.has(id),'Missing or repeated source identity '+es);
    const record={batch,method,unit,file:'data/'+file+'.json',es,fr};
    index.set(id,record);
    return record;
  }
  // A placement of an existing card never changes the origin of that meaning.
  for(const [file,version,count] of [
    ['spoken-topics','151',238],['spoken-additions','151',335],['lost-property','152',23]
  ]){
    const before=index.size,batch='ritmo-'+version+'-'+file;
    for(const group of read(file)){
      if(file==='spoken-additions'){
        const [,i,...row]=group;
        register(row,file,'theme-'+i,batch);
      }else for(const row of group.rows)register(row,file,group.unit,batch);
    }
    assert.equal(index.size-before,count,'New meanings need a separate source batch after '+file);
  }
  for(const {unit,rows} of studyGroups()){
    assert.equal(rows.length,24,'Unexpected lesson size '+unit);
    for(const row of rows)register(row,'visits-support',unit,'ritmo-153-'+unit,
      row[6]?'study-dictionary-reviewed':'course-edited');
  }
  for(const {es,fr,unit,slot,token} of reviewedWave()){
    const id=active.get(JSON.stringify([es,fr]));
    assert.ok(id && !index.has(id),'Missing or repeated category entry '+es);
    index.set(id,{batch:'ritmo-155-categories',method:'dictionary-reviewed',unit:slot?'feel':unit,
      file:'data/category-wave.psv',es,fr,sourceKey:token});
  }
  const file='questions-pronouns',batch='ritmo-157-questions';
  for(const {unit,rows} of read(file))for(const row of rows){
    const [es,,,,,pos,source]=row;
    const record=register(row,file,unit,batch,source?'dictionary-reviewed':'course-edited');
    if(source){
      assert.equal(pos,'Pronom');
      record.sourceKey=JSON.stringify([es,source,'p']);
    }
  }
  for(const {unit,rows} of read('conversation-bridge')){
    for(const row of rows)register(row,'conversation-bridge',unit,'rumbo-170-bridge');
  }
  for(const {unit,rows} of read('lexical-reuse')){
    for(const row of rows)register(row,'lexical-reuse',unit,'rumbo-173-lexical');
  }
  for(const {unit,rows} of read('lexical-lift')){
    for(const row of rows){
      const [es,,,,,pos,source]=row;
      const record=register(row,'lexical-lift',unit,'rumbo-172-lexical',source?'dictionary-reviewed':'course-edited');
      if(source){
        const lemma=pos==='Nom'?es.replace(/^(el|la|los|las) /,''):es;
        record.sourceKey=JSON.stringify([lemma,source,{Nom:'n',Verbe:'v',Adjectif:'a',Adverbe:'d'}[pos]]);
      }
    }
  }
  return index;
}

export function stage(rows,batch,method){
  assert.ok(batch && method && rows.length);
  const ledger=new Map();
  for(const r of rows){
    const {word:es,gloss:fr,pos,gender,example,translation,sourceId,author,model,revision}=r;
    assert.ok(es && fr && pos && sourceId && author && example && translation);
    // Legacy prompt identity is unchanged if a source, model or position changes.
    // Never guess between two identical bilingual labels with different senses.
    const id='mine-study-'+digest([es,fr,pos,r.senseId??null]);
    assert.ok(!ledger.has(id),'Ambiguous staged meaning '+es);
    const card={id,es,fr,pos,gender,example,translation,category:'À classer',tags:'',en:'',tip:'',note:'',sourceWord:''};
    ledger.set(id,{batch,method,sourceId,author,model,revision,card});
  }
  return ledger;
}

export function withdraw(ledger,batch){
  const kept=new Map([...ledger].filter(([,v])=>v.batch!==batch));
  assert.ok(kept.size<ledger.size,'Unknown batch');
  return kept;
}

export function simulate(rows){
  const st=load(),baseline=uniqueCards.map(keyFor);
  const a=stage(rows.filter(r=>r.attempt===0),'trial-01','bilingual-first');
  const b=stage(rows.filter(r=>r.attempt===1),'trial-02','bilingual-retry');
  const ledger=new Map([...a,...b]);
  assert.equal(ledger.size,rows.length);
  function use(entries){
    const book=updateNotebook(st.notebook,[...entries.values()].map(v=>v.card));
    assert.ok(validNotebook(book));
    assert.ok(!book.cards.some(c=>c.catalogKey));
    st.notebook=book;
  }
  use(ledger);
  const slots=st.notebook.cards.filter(c=>slot(c,0)).length;
  for(const c of [uniqueCards[0],...st.notebook.cards])recordWord(st,c,'recalled',Date.UTC(2026,11,23));
  const reviews=structuredClone(st.wordReview);
  const left=withdraw(ledger,'trial-01');
  assert.deepEqual(left,b);
  use(left);
  assert.deepEqual(st.notebook.cards.map(keyFor),[...b.keys()]);
  const restored=importData(exportData(st));
  assert.deepEqual(restored.wordReview,reviews);
  assert.deepEqual(restored.notebook,st.notebook);
  use(ledger);
  assert.deepEqual(importData(exportData(st)).wordReview,reviews);
  assert.deepEqual(uniqueCards.map(keyFor),baseline);
  assert.throws(()=>withdraw(ledger,'unknown'),/Unknown batch/);
  assert.throws(()=>stage([rows[0],rows[0]],'bad','bad'),/Ambiguous/);
  return {trialCards:ledger.size,slots,withdrawn:a.size,stillActive:left.size,restored:st.notebook.cards.length,untouched:baseline.length};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const index=releaseIndex();
  if(process.argv[2]==='--lookup'){
    const text=process.argv[3]?.trim().toLowerCase();
    assert.ok(text,'Supply a word, progress key or batch ID');
    console.log(JSON.stringify([...index].filter(([k,v])=>[k,v.es,v.fr,v.batch].some(s=>s.toLowerCase()===text)),null,2));
  }else{
    const result={indexedMeanings:index.size};
    if(process.argv[2]==='--simulate')Object.assign(result,simulate(readFileSync(0,'utf8').trim().split('\n').map(s=>JSON.parse(s))));
    console.log(JSON.stringify(result));
  }
}
