import test from 'node:test';
import assert from 'node:assert/strict';
import { byFrequency, frequencyRank } from '../js/frequency.js';
import { ranks } from '../js/frequency-data.js';
import { lookup } from '../js/dictionary.js';
import { entries } from '../js/dictionary-data.js';
import { lookupWords } from '../js/lookup-index.js';
import { libraryItems, verbList } from '../js/library.js';
import { mountVerbFilters } from '../js/verb-filters.js';
import { load } from '../js/store.js';
import { createCard } from '../js/notebook.js';
import { listWords, memorySnapshot } from '../js/memory.js';
import { studyEntry } from '../js/known.js';
import { keyFor } from '../js/stars.js';

const cards=(...words)=>words.map(es=>({es}));
const labels=rows=>rows.map(row=>(row.card || row).es);

test('A–Z headers toggle even for verbs without a table and reopening never doubles exposure',t=>{
  const prior=globalThis.document;
  globalThis.document={createElement:()=>({setAttribute(){}})};
  t.after(()=>{if(prior)globalThis.document=prior;else delete globalThis.document;});
  for(const es of ['abrir','asistir a']){
    const item=libraryItems(verbList).find(c=>c.es===es);
    const st=load(), row=new EventTarget();
    row.dataset={};
    const buttons=[];
    row.querySelector=css=>buttons.find(el=>'.'+el.className===css);
    row.append=b=>buttons.push(b);
    let writes=0;
    studyEntry(row,st,()=>writes++,item);
    assert.ok(Object.hasOwn(row.dataset,'verbEntry'));
    assert.equal(writes,0);
    for(const open of [true,false,true,false]){
      row.open=open;
      row.dispatchEvent(new Event('toggle'));
    }
    assert.deepEqual(buttons.map(el=>el.className),['word-difficult']);
    assert.equal(writes,1);
    assert.equal(st.evidence[keyFor(item)].shown,true);
  }
});

test('Spanish subtitle ranks retain accents and omit only a noun article',()=>{
  assert.deepEqual(cards('el','él','sí','si','el agua','UN  CAFE\u0301','año','ano').map(frequencyRank),
    [6,52,24,25,358,617,331,11990]);
  for(const es of ['el café con leche','asistir a','un','el mango','agua']){
    const card={es,pos:'Nom'};
    assert.equal(frequencyRank(card),({'un':11,'el mango':10983,agua:358})[es] ?? null);
  }
  assert.equal(frequencyRank({es:'una más',pos:'Expression'}),null);
  assert.equal(frequencyRank({es:'constructor'}),16515); // a real Spanish noun as well as a JS property
  for(const es of ['zqzxar','__proto__','toString',''])assert.equal(frequencyRank({es}),null);
  assert.ok(Object.values(ranks).every(n=>Number.isInteger(n) && n>=1 && n<=50000));
});

test('bands are disjoint, include both thresholds, preserve ties and leave unranked entries last',()=>{
  const list=cards('por qué','el mango','intento','acebo','marzo','el agua','la iglesia','cuarta','cajetilla','zqzxar');
  const snapshot=structuredClone(list);
  const expected=[
    ['high',['el agua','la iglesia']],['medium',['intento','marzo']],
    ['low',['cuarta','el mango','acebo','cajetilla']],['unknown',['por qué','zqzxar']],
  ];
  for(const [mode,words] of expected)assert.deepEqual(labels(byFrequency(list,mode)),words);
  assert.equal(frequencyRank(list[3]),frequencyRank(list[8]));
  assert.deepEqual(labels(byFrequency(list,'rank')),expected.flatMap(([,words])=>words));
  for(const mode of ['','old'])assert.equal(byFrequency(list,mode),list);
  assert.deepEqual(list,snapshot);
});

test('A–Z combines usage with ending, irregularity and tense, including private unranked verbs',()=>{
  const privateVerb={es:'zqzxar',fr:'essai',id:'mine-123456',pos:'Verbe'};
  const verbs=libraryItems(verbList,[privateVerb]);
  const ranked=byFrequency(verbs,'rank');
  assert.equal(ranked[0].es,'ser');
  assert.ok(byFrequency(verbs,'unknown').includes(privateVerb));
  const filters=mountVerbFilters(null,verbs,null,{ending:'-ER',pattern:'irregular',tense:'fut'});
  const selected=byFrequency(filters.filter(),'high');
  assert.ok(labels(selected).includes('tener'));
  assert.ok(selected.every(c=>c.es.endsWith('er') && frequencyRank(c)<=1000 && filters.tenseFor(c)==='fut'));
  assert.deepEqual(selected,filters.filter(byFrequency(verbs,'high')));
});

test('Dico searches beyond eight suggestions before filtering and keeps different senses',()=>{
  const all=lookup('',{all:true});
  assert.equal(all.length,entries.length);
  assert.deepEqual(lookup(''),[]);
  assert.deepEqual(lookupWords('',[],all),[]);
  const normal=lookup('ca');
  assert.equal(normal.length,8);
  const high=lookupWords('ca',[],lookup('ca',{all:true}),'high');
  assert.ok(high.length>8 && high.every(({card})=>frequencyRank(card)<=1000));
  assert.ok(high.some(({card})=>!labels(normal).includes(card.es)));
  const mango=lookupWords('',[],all,'low').filter(({card})=>card.es==='mango');
  assert.equal(new Set(mango.map(({card})=>card.fr)).size,3);
  assert.equal(lookupWords('mango',[],lookup('mango',{all:true}),'high').length,0);
  assert.deepEqual(lookupWords('!?',[],[],'rank'),[]);
});

test('Mes mots combines type, search, scope and usage without changing ownership or progress',()=>{
  const st=load();
  const word=createCard({es:'el mango',fr:'la poignée de mon outil',pos:'Nom',category:'Outils'},null,[]);
  st.notebook.cards=[word];
  const {inventory}=memorySnapshot(st);
  const before=structuredClone(st);
  const words=(frequency,scope='personal',query='mango',pos='Nom')=>
    listWords(inventory,scope,query,'',{frequency,pos});
  assert.deepEqual(words('low').map(row=>row.card),[word]);
  assert.deepEqual(words('high'),[]);
  assert.deepEqual(words('low','all','mango','Verbe'),[]);
  for(const mode of ['high','medium','low','unknown']){
    const fresh=listWords(inventory,'all','','4',{frequency:mode,pos:'Nom'}).filter(r=>r.sortable);
    assert.ok(fresh.length);
    assert.deepEqual(byFrequency(fresh,mode),fresh);
  }
  assert.deepEqual(st,before);
});
