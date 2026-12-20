import assert from 'node:assert/strict';
import test from 'node:test';
import {createCard, wordMatches, personalGroups, personalResults, validNotebook} from '../js/notebook.js';
import {load, exportData, importData} from '../js/store.js';
import {metadata} from '../js/taxonomy.js';
import {recordWord, dueWords} from '../js/review.js';
import {keyFor} from '../js/stars.js';

const draft = {es:'el parche',fr:'le groupe d’amis',pos:'Nom',category:'Mes soirées',tags:'Gym, salsa',
  source:'parche',note:'• Cali\n• Avec des amis'};
test('personal cards keep identity across edits, practice, and backups',()=>{
  const st=load();
  const card=createCard(draft,null,[]);
  st.notebook.cards.push(card);
  assert.equal(metadata(card).pos,'Nom');
  assert.deepEqual(metadata(card).tags,['Gym','salsa']);
  st.notebook.notes['cafe.tinto']='• Sans sucre';
  recordWord(st,card,'miss');
  const edited=createCard({...draft,fr:'la bande'},card,[card]);
  assert.equal(edited.sourceWord,'parche');
  assert.equal(keyFor(edited),keyFor(card));
  assert.deepEqual(dueWords(st,[edited]),[edited]);
  assert.deepEqual(importData(exportData(st)).notebook,st.notebook);
  assert.throws(()=>createCard({...draft,es:'  El   parche '},null,[card]));
  assert.throws(()=>createCard({...draft,es:' '},null,[]));
  assert.throws(()=>createCard({...draft,fr:' '.repeat(4)},null,[]));
  assert.equal(createCard({...draft,category:''},null,[]).category,'À classer');
});
test('notebook validates before restore without breaking earlier backups',()=>{
  const st=load();
  delete st.notebook;
  assert.doesNotThrow(()=>importData(exportData(st)));
  const item=createCard(draft,null,[]);
  for (const invalid of [null, {cards:[],notes:[]}, {cards:[item,item],notes:{}},
    {cards:[{...item,id:'cafe.tinto'}],notes:{}}, {cards:[],notes:{k:1}},
    {cards:[{...item,fr:[]}],notes:{}}, {cards:[{...item,note:'a'.repeat(2001)}],notes:{}}]) {
    assert.equal(validNotebook(invalid),false);
    assert.throws(()=>importData(exportData({...st,notebook:invalid})));
  }
});
test('custom category names, terms and tags route to the group within four suggestions',()=>{
  const item=createCard(draft,null,[]);
  const cards=[item,createCard({...draft,es:'bailar',fr:'danser',category:'mes soirees',pos:'Verbe'},null,[item])];
  const [group]=personalGroups(cards);
  assert.equal(group.items.length,2);
  const results=personalResults(cards,'el parche',[1,2,3,4]);
  assert.equal(results.length,4);
  assert.equal(results[0].cardId,item.id);
  for (const q of ['mes soirees','salsa','GYM']) assert.equal(personalResults(cards,q,[])[0].collection,group.id);
  assert.equal(personalResults(cards,'Cali',[]).length,0);
});

test('early matches distinguish an exact pair, another sense and the current edited card',()=>{
  const old=createCard(draft,null,[]);
  const other=createCard({...draft,fr:'le patch'},null,[old]);
  const pair={es:'  EL   PARCHE  ',fr:'Le PATCH'};
  assert.deepEqual(wordMatches(pair,null,[old,other]),[
    {item:other,exact:true,same:true},{item:old,exact:false,same:true},
  ]);
  assert.deepEqual(wordMatches(pair,{...other},[other]),[]);
  assert.throws(()=>createCard({...draft,...pair},old,[old,other]),/existe déjà/);
  assert.equal(wordMatches({...draft,fr:''},null,[old])[0].exact,false);
  assert.deepEqual(wordMatches({es:' ',fr:''},null,[old]),[]);
});

test('built-in words without IDs are included and omitted articles only suggest a match',()=>{
  const foot={es:'el pie',fr:'le pied'};
  assert.equal(wordMatches(foot,null,[foot])[0].exact,true);
  assert.throws(()=>createCard({...draft,...foot},null,[foot]),/existe déjà/);
  assert.deepEqual(wordMatches({es:'pie',fr:'Pied'},null,[foot]),[{item:foot,exact:false,same:false}]);
  for(const [es,other] of [['sí','si'],['año','ano'],['habló','hablo']]) {
    assert.deepEqual(wordMatches({es,fr:'mot'},null,[{es:other,fr:'mot'}]),[]);
  }
});
