import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards, topics } from '../js/catalog.js';
import { catalogSense, createCard, metadataGaps, personalGroups, updateNotebook, validNotebook } from '../js/notebook.js';
import { sheetChoices, sheetFields } from '../js/notebook-ui.js';
import { libraryItems } from '../js/library.js';
import { mapTopics, topicEntry } from '../js/topics.js';
import { keyFor } from '../js/stars.js';
import { load, importData, exportData } from '../js/store.js';
import { studyCards } from '../js/study-cards.js';
import { recordWord, evidenceFor } from '../js/review.js';
import { reviewFormat } from '../js/adaptive-review.js';
import { progression } from '../js/levels.js';
import { createFlow } from '../js/flow.js';

const make=match=>createCard({...match,...sheetFields(match)},null,uniqueCards,{allowCatalog:true});
const single=word=>{
  const options=sheetChoices(word);
  assert.equal(options.length,1);
  return make(options[0]);
};

test('one word pre-fills a verified sheet, distinguishing headwords, meanings and accents',()=>{
  const bag=single('mochila');
  assert.equal(bag.sourceWord,'mochila');
  assert.deepEqual([bag.fr,bag.pos,bag.gender,bag.en],['Sac à dos','Nom','f','backpack']);
  assert.ok(bag.example.includes('mochila') && bag.translation.includes('sac à dos'));
  assert.deepEqual(metadataGaps(bag),[]);
  const senses=sheetChoices('loro');
  const bird=make(senses.find(m=>m.fr==='Perroquet'));
  const radio=make(senses.find(m=>m.fr==='Poste de radio'));
  assert.equal(bird.category,'Oiseaux');
  assert.notEqual(radio.category,bird.category);
  assert.ok(!radio.example && !radio.catalogKey);
  assert.notEqual(keyFor(radio),keyFor(bird));
  assert.equal(catalogSense({...bird,fr:'perroquet',pos:'Adverbe'}),undefined);
  assert.ok(sheetChoices('ano').every(m=>m.es==='ano'));
  assert.ok(sheetChoices('si').every(m=>m.es==='si'));
  assert.deepEqual(sheetChoices('moch'),[]);
});

test('unknown words stay out of learning until a translation completes the same draft',()=>{
  const st=load();
  const draft=createCard({es:'trancón',note:'Test'},null,[],{allowDraft:true});
  st.notebook=updateNotebook(st.notebook,[draft]);
  const copy=importData(exportData(st));
  assert.deepEqual(copy.notebook.drafts,[draft]);
  assert.ok(metadataGaps(draft).includes('fr') && metadataGaps(draft).includes('pos'));
  assert.equal(studyCards(copy).has(draft.id),false);
  assert.equal(topicEntry('mine:',copy),undefined);
  assert.ok(!mapTopics(copy).some(row=>row.id.startsWith('mine:')));
  assert.equal(validNotebook({...copy.notebook,cards:[draft]}),false);
  const ready={...draft,fr:'embouteillage',pos:'Nom',gender:'m',category:'Mes trajets'};
  copy.notebook=updateNotebook(copy.notebook,[ready]);
  assert.deepEqual(copy.notebook.cards,[ready]);
  assert.equal(copy.notebook.drafts,undefined);
  assert.ok(studyCards(copy).has(draft.id));
  assert.ok(!copy.wordReview[draft.id] && !copy.evidence[draft.id]);
  assert.ok(!validNotebook({...copy.notebook,drafts:[draft]}));
  assert.ok(!validNotebook({...copy.notebook,cards:[{...ready,gender:'x'}]}));
});

test('personal categories and the overall unit share the reviewed sense, adaptive format and one history',()=>{
  const st=load(), bag=single('mochila');
  const publicCard=catalogSense(bag);
  assert.equal(keyFor(bag),keyFor(publicCard));
  st.notebook=updateNotebook(st.notebook,[bag]);
  const matches=libraryItems(topics[29],st.notebook.cards).filter(c=>keyFor(c)===keyFor(bag));
  assert.deepEqual(matches,[bag]);
  assert.throws(()=>createCard({...bag,es:publicCard.es,fr:publicCard.fr},null,[bag,...uniqueCards],{allowCatalog:true}));
  const map=mapTopics(st);
  assert.deepEqual(map.at(-1),{id:'mine:',title:'Mon carnet',count:1});
  assert.ok(!map.some(row=>['collection-course','collection-emotions'].includes(row.id)));
  assert.equal(new Set(map.map(row=>row.id)).size,map.length);
  for(const row of map)assert.equal(topicEntry(row.id,st).topic.title,row.title);
  recordWord(st,publicCard,'seen');
  for(const id of ['mine:',personalGroups([bag])[0].id]){
    const pack=topicEntry(id,st).topic;
    const flow=createFlow(id,st,progression(pack,st).scope(),pack);
    assert.equal(reviewFormat(st,bag),'recall');
    assert.equal(flow.next('mix',undefined,false,true).card,st.notebook.cards[0]);
    assert.ok(pack.rows.some(r=>r.sense===keyFor(publicCard)));
  }
  recordWord(st,bag,'recalled');
  assert.ok(evidenceFor(st,publicCard).recalled);
  assert.deepEqual(Object.keys(st.wordReview),[keyFor(publicCard)]);
  assert.deepEqual(importData(exportData(st)).notebook,st.notebook);
  assert.equal(keyFor(single('correr')),keyFor(uniqueCards.find(c=>c.es==='correr')));
});

test('legacy private identities survive updates and stale catalogue references cannot redirect progress',()=>{
  const st=load(), linked=single('mochila');
  const {catalogKey,...old}=linked;
  st.notebook={notes:{},cards:[old]};
  recordWord(st,old,'miss');
  const copy=importData(exportData(st));
  copy.notebook=updateNotebook(copy.notebook,[{...old,tags:'Autre'}]);
  assert.equal(keyFor(copy.notebook.cards[0]),old.id);
  assert.ok(copy.wordReview[old.id].missed && !copy.wordReview[catalogKey]);
  const stale={...linked,catalogKey:'obsolete'};
  assert.equal(validNotebook({cards:[stale],notes:{}}),false);
  st.notebook={cards:[stale,single('hervir')],notes:{foo:'Texte'}};
  const restored=importData(exportData(st));
  assert.deepEqual(restored.notebook.cards[0],old);
  assert.equal(restored.notebook.notes.foo,'Texte');
  assert.equal(restored.notebook.cards.length,2);
});
