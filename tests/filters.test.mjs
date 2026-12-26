import test from 'node:test';
import assert from 'node:assert/strict';
import { mountVerbFilters } from '../js/verb-filters.js';
import { byFrequency } from '../js/frequency.js';
import { lookupWords } from '../js/lookup-index.js';
import { load,grade,importData,exportData } from '../js/store.js';
import { listWords,memorySnapshot,placeWords,verbVocabulary } from '../js/memory.js';
import { observe,recordWord,sprintReady } from '../js/review.js';
import { createCard } from '../js/notebook.js';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';

const word=es=>uniqueCards.find(c=>c.es===es);
const labels=cards=>cards.map(c=>(c.card||c).es);

test('words, expressions and phrases remain selectable, including a linked private sense and its aliases',()=>{
  const st=load();
  const machine=word('la caminadora');
  const linked=createCard({pos:'Nom',es:machine.es,fr:machine.fr},null,[],{allowCatalog:true});
  st.notebook.cards=[linked];
  const {inventory}=memorySnapshot(st);
  const before=structuredClone(st);
  const find=(query,filters)=>listWords(inventory,'all',query,'',filters);
  const singles=find('',{kind:'word'});
  const rest=find('',{exclude:{kind:['word']}});
  assert.equal(singles.length+rest.length,inventory.length);
  for(const es of ['el agua','la caminadora','correr'])assert.ok(labels(singles).includes(es),es);
  assert.ok(labels(rest).includes('¿y tú?'));
  assert.deepEqual(find('treadmill',{kind:'word'}).map(r=>r.card),[linked]);
  assert.ok(find('',{kind:['word','chunk'],exclude:{pos:['Nom','Verbe']}})
    .every(row=>row.kind!=='sentence' && !['Nom','Verbe'].includes(row.pos)));
  assert.deepEqual(st,before);
});

test('an exclusion wins when multiple collections or themes match, including all-results placement',()=>{
  const st=load();
  const [water,machine]=['el agua','la máquina'].map(word);
  st.saved.push(keyFor(water));
  observe(st,water,'known');
  observe(st,machine,'shown');
  const {inventory}=memorySnapshot(st);
  const held=structuredClone(st.evidence[keyFor(water)]);
  const rows=listWords(inventory,['owned','favorite'],'','',{theme:'Gym',exclude:{scope:'favorite'}});
  assert.deepEqual(rows.map(r=>r.card),[machine]);
  assert.deepEqual(listWords(inventory,'owned','','',{theme:'Gym',exclude:{theme:'Boissons'}}).map(r=>r.card),[machine]);
  assert.deepEqual(listWords(inventory,'owned','','',{exclude:{mark:'known',band:1}}),[]);
  placeWords(st,rows.map(r=>r.card),'mastered');
  assert.deepEqual(st.evidence[keyFor(water)],held);
});

test('exclude an ending or tense, restore the route and carry only allowed tenses to practice',()=>{
  const verbs=['tener','comer','vivir','hablar'].map(es=>({es,pos:'Verbe'}));
  const get=state=>mountVerbFilters(null,verbs,null,state);
  const filter=get({exclude:{ending:['-AR'],tense:['fut']}});
  assert.deepEqual(labels(filter.filter()),['tener','comer','vivir']);
  assert.ok(filter.values('tense').length && !filter.values('tense').includes('fut'));
  assert.deepEqual(get(filter.state()).filter(),filter.filter());
  filter.state().exclude.ending.push('-IR');
  assert.ok(filter.filter().includes(verbs[2]));
  assert.deepEqual(get({exclude:{ending:['-AR','-ER','-IR']}}).filter(),[]);
  assert.deepEqual(labels(get({tense:'fut',exclude:{pattern:['irregular']}}).filter()),['comer','vivir','hablar']);
});

test('frequency and dictionary type filters operate before page limits',()=>{
  const words=['el agua','el mango','zqzxar','el café'].map(es=>({es,pos:'Nom',fr:'mot'}));
  assert.deepEqual(labels(byFrequency(words,'!high')),['el mango','zqzxar']);
  assert.deepEqual(labels(byFrequency(words,'high+unknown')),['el agua','el café','zqzxar']);
  const suggestions=Array.from({length:12},(_,i)=>({pos:'Verbe',es:'verbe '+i,fr:'mot'})).concat(words);
  assert.deepEqual(labels(lookupWords('mot',[],suggestions,'',{exclude:['Verbe']})),labels(words));
  assert.deepEqual(labels(lookupWords('',[],suggestions,'!high',{pos:['Nom']})),['el mango','zqzxar']);
});

test('verb vocabulary takes unseen infinitives and actual misses without grading any conjugation',()=>{
  const st=load(), now=Date.now();
  const [run,eat,live]=['correr','comer','vivir'].map(word);
  grade(st,'correr|pret|0',0);
  recordWord(st,eat,'miss',now);
  recordWord(st,live,'recalled',now-3*86400000);
  const items=structuredClone(st.items);
  const cards=verbVocabulary(st,now);
  assert.ok(cards.includes(eat) && cards.includes(word('hablar')));
  assert.ok(!cards.includes(run) && !cards.includes(live) && !cards.includes(word('asistir a')));
  const before=structuredClone(st.wordReview);
  placeWords(st,[run,eat],'mastered',now);
  const saved=importData(exportData(st));
  assert.ok(!verbVocabulary(saved,now).includes(eat));
  assert.deepEqual(saved.items,items);
  assert.deepEqual(saved.wordReview,before);
  assert.ok(!sprintReady(saved,run));
});
