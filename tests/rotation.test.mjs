import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from '../js/catalog.js';
import {facets} from '../js/taxonomy.js';
import {withLibrary,libraryResults} from '../js/library.js';
import {createCard} from '../js/notebook.js';
import {progression} from '../js/levels.js';
import {load,importData,exportData} from '../js/store.js';

import {createFlow} from '../js/flow.js';
import {practicePack} from '../js/group-practice.js';
import {suggestions} from '../js/search-index.js';
import {roster,resolveVerb,catalogVerbs} from '../js/verb-roster.js';
import {tableExample} from '../js/verb-sheet.js';
import {makeSession,grade,weakItems,dueCount} from '../js/store.js';

test('saved simple verbs share one table, roulette pool, review and backup',()=>{
  const st=load();
  const card=createCard({es:'Hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  st.notebook.cards=[card];
  assert.equal(roster(st).active.length,catalogVerbs.length+1);
  assert.equal(makeSession(st).next().v.inf,'hervir');
  assert.match(tableExample('hervir','pres',0,card).fr,/bouillir/);
  assert.equal(tableExample('hervir','pret',2,card).es,'él hirvió');
  for(const count of [20,40]){
    st.settings.pool=count;
    assert.equal(roster(st).active.length,count);
    assert.ok(!roster(st).active.some(v=>v.inf==='hervir'));
  }
  st.settings.pool='mine';
  const restored=importData(exportData(st));
  assert.deepEqual(roster(restored).active.map(v=>v.inf),['hervir']);
  grade(restored,'hervir|pret|2',0);
  assert.equal(makeSession(restored,{review:true}).next().v.inf,'hervir');
  restored.notebook.cards=[];
  assert.equal(weakItems(restored).length,0);
  assert.equal(dueCount(restored),0);
  assert.equal(makeSession(restored,{review:true}).next(),null);
  assert.ok(makeSession(restored).next().v);
  assert.equal(resolveVerb('dejar de fumar',card),null);
  assert.equal(resolveVerb('hervir',{pos:'Nom'}),null);
});

test('private expressions rotate in both subject and type, keeping levels and dialogue intact',()=>{
  const card=createCard({es:'¡Qué más pues!',fr:'Alors, ça roule ?',pos:'Expression',category:'Course à pied',
    example:'¡Qué más pues, vecino!',translation:'Alors ça roule, voisin ?'},null,[]);
  const expressions=facets.find(f=>f.id==='type-Expression');
  assert.equal(libraryResults([card],'expressions',suggestions('expressions'))[0].collection,expressions.id);
  for(const group of [topics[22],expressions]){
    const base=group.pack?group:practicePack(group,'facet-'+group.id);
    const pack=withLibrary(base,group,[card]);
    const st=load(), p=progression(pack,st);
    assert.ok(!p.scope().cards.includes(card));
    assert.equal(pack.social,base.social);
    assert.equal(pack.extraRows[0]?.sense,card.id);
    p.choose(0);
    // This checks a full pass without review slots. Slower intake is
    // checked separately across multiple checkpoints.
    const opts={...p.scope(),pace:10,extraWords:pack.extraWords,extraRows:pack.extraRows};
    const start=()=>createFlow(group.pack||pack.id,st,opts,group.pack?null:pack);
    assert.equal(start().next('mix').card,card);
    for(const mode of ['words','recall']){
      const flow=start(), seen=new Set(p.scope().cards.map(()=>flow.next(mode).card));
      assert.ok(seen.has(card));
      assert.equal(seen.size,p.scope().cards.length);
    }
    const flow=start();
    const hit=p.scope().cards.map(()=>flow.next('full')).find(t=>t.card===card);
    assert.equal(hit?.row.es,card.example);
    assert.deepEqual(withLibrary(base,group,[{...card,translation:''}]).extraRows,[]);
  }
});
