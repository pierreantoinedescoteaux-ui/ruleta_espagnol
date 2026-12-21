import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,uniqueCards} from '../js/catalog.js';
import {facets} from '../js/taxonomy.js';
import {libraryItems,verbList,withLibrary,categoryHint,libraryResults} from '../js/library.js';
import {createCard} from '../js/notebook.js';
import {progression} from '../js/levels.js';
import {load,importData,exportData} from '../js/store.js';
import {VERBS} from '../js/verbs.js';
import {createFlow} from '../js/flow.js';
import {practicePack} from '../js/group-practice.js';
import {suggestions} from '../js/search-index.js';

const make=(es,fr,pos='Nom',category='',tags='')=>createCard({es,fr,pos,category,tags},null,[]);
const animals=topics[21], mammals=facets.find(f=>f.title==='Mammifères');
const giraffe=make('la jirafa','la girafe');
const memberships=(group,card)=>libraryItems(group,[card]).includes(card);

test('a bilingual hint classifies a blank category without overriding explicit choices',()=>{
  assert.equal(categoryHint(giraffe),'Mammifères');
  assert.equal(categoryHint(make('gato','cric')),'');
  assert.ok(memberships(mammals,giraffe));
  assert.ok(memberships(animals,giraffe));
  assert.ok(memberships(facets.find(f=>f.id==='type-Nom'),giraffe));
  const edited=createCard({...giraffe,category:'Au zoo'},giraffe,[giraffe]);
  assert.ok(!memberships(animals,edited));
  assert.ok(memberships(animals,createCard({...edited,tags:'Ma liste, Oiseaux'},edited,[edited])));
  assert.ok(!libraryItems(animals,[]).includes(giraffe));
});

test('category aliases and tags converge on one list with an updated search count',()=>{
  for (const alias of ['animal','Animaux','animals','animales']) {
    const card=make('el okapi','l’okapi','Nom',alias,'animaux, animal');
    const cards=[card];
    const items=libraryItems(animals,cards);
    assert.equal(items.filter(c=>c===card).length,1);
    const hits=libraryResults(cards,alias,suggestions(alias));
    assert.ok(hits.some(h=>h.group===21 && h.subtitle.includes(items.length+' fiches')));
    assert.ok(!hits.some(h=>h.collection?.startsWith('mine:')));
    assert.equal(libraryResults(cards,card.es,[])[0].cardId,card.id);
  }
});

test('all catalog verbs and private verbs share the A–Z view without expanding the engine',()=>{
  const card=make('hervir','bouillir','Verbe','Mes recettes');
  const items=libraryItems(verbList,[card]);
  assert.ok(items.includes(card));
  assert.ok(items.some(c=>c.es==='beber'));
  assert.ok(facets.find(f=>f.id==='type-Verbe').items.every(c=>items.includes(c)));
  assert.ok(!verbList.items.includes(card));
  assert.ok(!VERBS.some(v=>v.inf===card.es));
  assert.ok(memberships(facets.find(f=>f.id==='type-Verbe'),card));
});

test('old personal copies stay editable after a catalog update',()=>{
  const card=make('beber','boire','Verbe');
  const edited=createCard({...card,note:'Mi nota'},card,[card,...uniqueCards]);
  const items=libraryItems(verbList,[edited]);
  assert.deepEqual(items.filter(c=>c.es==='beber'),[edited]);
  assert.equal(edited.id,card.id);
  assert.equal(libraryItems(verbList,[]).filter(c=>c.es==='beber').length,1);
  assert.throws(()=>createCard(card,null,uniqueCards),/existe déjà/);
});

test('private words can be recalled in Libre without changing graded levels or dialogue rows',()=>{
  const base=practicePack(animals,'theme-21');
  const pack=withLibrary(base,animals,[giraffe]);
  const st=load(), progress=progression(pack,st);
  assert.ok(!progress.scope().cards.includes(giraffe));
  progress.choose(0);
  assert.ok(progress.scope().cards.includes(giraffe));
  const flow=createFlow(pack.id,st,{...progress.scope(),extraWords:pack.extraWords},pack);
  assert.equal(flow.next('recall',giraffe).card,giraffe);
  assert.equal(pack.rows,base.rows);
});

test('old Tous grows after backup import, fixed subsets and notebook survive',()=>{
  for(const pool of [20,40,67]) {
    const st=load();
    st.notebook.cards=[giraffe];
    st.settings.pool=pool;
    const restored=importData(exportData(st));
    assert.equal(restored.settings.pool,pool===67?VERBS.length:pool);
    assert.ok(libraryItems(animals,restored.notebook.cards).some(c=>c.id===giraffe.id));
  }
});
