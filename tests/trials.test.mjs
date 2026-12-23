import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, uniqueCards } from '../js/catalog.js';
import { hikingTopic, meetingTopic } from '../js/trials.js';
import { destinations, suggestions } from '../js/search-index.js';
import { directions } from '../js/directions.js';
import { metadata, facets } from '../js/taxonomy.js';
import { genderFor } from '../js/word-hints.js';
import { keyFor } from '../js/stars.js';
import { exampleLines, practicePack, relatedLists, allows } from '../js/group-practice.js';
import { libraryItems, withLibrary } from '../js/library.js';
import { localGloss, dictionaryGloss } from '../js/gloss.js';
import { progression } from '../js/levels.js';
import { observe, needsIntro } from '../js/review.js';
import { sprintAvailability } from '../js/sprint-plan.js';
import { assessTurn } from '../js/flow-feedback.js';

const trials=[
  [29,topics[29],20,'hiking',['randonnée','rando','hiking','senderismo']],
  [30,meetingTopic,20,'meeting',['faire connaissance','meeting people','conocer gente']],
];
test('trial titles and shortcuts preserve older lists, word links and guided venues',()=>{
  assert.deepEqual(topics[29].items.slice(0,19), hikingTopic.items);
  assert.equal(topics[29].items.at(-1),topics[33].items.find(c=>c.es==='el desvío'));
  for(const [index,topic,count,role,aliases] of trials){
    assert.equal(topics[index],topic);
    assert.equal(topic.items.length,count);
    const id='theme-'+index;
    const pack=practicePack(topic,id);
    assert.ok(pack.social.some(r=>r.key===role));
    assert.ok(allows(pack,progression(pack,{}).scope().cards,'talk'));
    for(const name of [topic.title,...aliases]){
      assert.equal(suggestions(name)[0].group,index,name);
      const hit=suggestions('conversation '+name)[0];
      assert.deepEqual([hit.pack,hit.mode],[id,'talk']);
    }
  }
  for(const id of ['category-Randonnée','tag-Faire connaissance','category-Faire connaissance']){
    assert.ok(facets.some(view=>view.id===id));
  }
  assert.equal(suggestions('conversation bus')[0].pack,'theme-15');
  assert.equal(suggestions('dialogue bus')[0].kind,'mode');
  assert.equal(destinations.filter(h=>h.kind==='card' && h.title==='el sendero').length,1);
  assert.equal(suggestions('el sendero')[0].group,20);
  assert.equal(suggestions('primera cita')[0].collection,'category-Premier rendez-vous');
  assert.equal(suggestions('conversation premier rendez-vous')[0].pack,'facet-category-Premier rendez-vous');
});

test('both trials cover every meaning twice and all six translation directions',async()=>{
  const words=new Set();
  for(const [,topic] of trials){
    assert.equal(relatedLists(topic).length,4);
    for(const group of relatedLists(topic)){
      assert.equal(directions(group.items).length,6);
      for(const item of group.items){
        assert.ok(uniqueCards.some(c=>keyFor(c)===keyFor(item)));
        if(metadata(item).pos==='Nom')assert.ok(genderFor(item),item.es);
        const rows=exampleLines([item]);
        assert.equal(new Set(rows.map(r=>r.es)).size,2,item.es);
        assert.equal(new Set(rows.map(r=>r.fr)).size,2,item.fr);
        for(const row of rows){
          assert.equal(row.sense,keyFor(item));
          assert.equal(row.before+row.answer+row.after,row.es);
          assert.ok(assessTurn({type:'full',row},row.es).right,row.es);
          for(const token of row.es.toLowerCase().match(/\p{L}+/gu))words.add(token);
        }
      }
    }
  }
  for(const token of words)if(!localGloss(token).length)assert.ok(await dictionaryGloss(token),token);
});

test('hiking reuses the old four meanings and requires independent recalls for Sprint',()=>{
  const earlier=new Set(topics.slice(0,29).flatMap(t=>t.items.map(keyFor)));
  const shared=hikingTopic.items.filter(c=>earlier.has(keyFor(c)));
  assert.deepEqual(shared.map(c=>c.es),['el sendero','la cascada','la subida','hacer una caminata']);
  const st={wordReview:{}};
  const ready=()=>sprintAvailability(hikingTopic.items,st).timed;
  for(const c of shared){
    const source=uniqueCards.find(item=>keyFor(item)===keyFor(c));
    observe(st,source,'known');
    assert.equal(needsIntro(st,c),false);
  }
  assert.equal(ready(),false);
  for(const c of shared.slice(0,3))observe(st,c,'recalled');
  assert.equal(ready(),false);
  observe(st,shared[3],'recalled');
  assert.ok(ready());
});

test('a private invitation joins its child and parent with no new graded targets',()=>{
  const child=relatedLists(meetingTopic).find(g=>g.title==='Premier rendez-vous');
  const personal={id:'mine-test',es:'otro día',fr:'un autre jour',pos:'Expression',
    category:child.title,tags:'',example:'¿Salimos otro día?',translation:'On sort un autre jour ?'};
  for(const group of [child,meetingTopic]){
    const pack=practicePack(group,group===child?'facet-'+child.id:'theme-30');
    const local=withLibrary(pack,group,[personal]);
    assert.equal(libraryItems(group,[personal]).at(-1),personal);
    assert.equal(local.extraRows[0].sense,personal.id);
    assert.ok(!progression(local,{}).scope().cards.includes(personal));
    assert.ok(!libraryItems(group,[]).includes(personal));
  }
});
