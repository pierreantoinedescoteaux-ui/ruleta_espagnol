import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyTopic as topic} from '../js/daily.js';
import {topics} from '../js/catalog.js';
import {metadata} from '../js/taxonomy.js';
import {keyFor} from '../js/stars.js';
import {suggestions} from '../js/search-index.js';
import {practicePack,relatedLists} from '../js/group-practice.js';
import {progression} from '../js/levels.js';
import {localGloss,dictionaryGloss} from '../js/gloss.js';
import {assessTurn} from '../js/flow-feedback.js';

const pack=practicePack(topic,'theme-28');
test('daily conversations start with twenty meanings in two searchable subcategories',()=>{
  assert.equal(topics[28],topic);
  assert.equal(suggestions('daily life')[0].group,28);
  const children=relatedLists(topic).slice(1);
  assert.equal(children.length,2);
  for(const [label,terms] of [['Famille et amis',['famille','friends','familia']],['Vie de quartier',['quartier','neighborhood','barrio']]]) {
    const child=children.find(group=>group.title===label);
    assert.ok(child);
    for(const query of terms)assert.equal(suggestions(query)[0].collection,child.id);
    assert.ok(child.items.every(item=>metadata(item).category===label && topic.items.includes(item)));
    assert.equal(practicePack(child,'facet-'+child.id).rows.length,2*child.items.length);
  }
  const start=progression(pack,{}).scope().cards;
  assert.equal(start.length,20);
  for(const word of ['el amigo','la casa','la ciudad','bueno','pequeño'])assert.ok(start.some(c=>c.es===word));
});

test('daily meanings have two translated situations and tappable Spanish vocabulary',async()=>{
  const keys=topic.items.map(keyFor);
  assert.equal(new Set(keys).size,35);
  const tokens=new Set();
  for(const sense of keys){
    const rows=pack.rows.filter(r=>r.sense===sense);
    assert.equal(new Set(rows.map(row=>row.es)).size,2);
    assert.equal(new Set(rows.map(row=>row.fr)).size,2);
    for (const row of rows){
      assert.equal(row.before+row.answer+row.after,row.es);
      assert.ok(assessTurn({type:'full',row},row.es).right);
      for(const word of row.es.toLowerCase().match(/\p{L}+/gu))tokens.add(word);
    }
  }
  for(const word of tokens) if(!localGloss(word).length) assert.ok(await dictionaryGloss(word),word);
});
