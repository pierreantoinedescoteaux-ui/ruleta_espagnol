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
const people=new Set(['el amigo','la amiga','el padre','la madre','la familia','el hermano','la hermana']);
const count=card=>people.has(card.es)?6:2;
test('daily conversations start with 28 meanings and five searchable subcategories',()=>{
  assert.equal(topics[28],topic);
  assert.equal(suggestions('daily life')[0].group,28);
  const children=relatedLists(topic).slice(1);
  assert.equal(children.length,5);
  for(const [label,terms] of [['Famille et amis',['famille','friends','familia']],['Vie de quartier',['quartier','neighborhood','barrio']],
    ['Goûts et sorties',['préférences','faire des plans','gustos']],['Repas entre amis',['repas','breakfast']],
    ['Routine du matin',['morning routine','rutina']]]) {
    const child=children.find(group=>group.title===label);
    assert.ok(child);
    for(const query of terms)assert.equal(suggestions(query)[0].collection,child.id);
    assert.ok(child.items.every(item=>metadata(item).category===label && topic.items.includes(item)));
    assert.equal(practicePack(child,'facet-'+child.id).rows.length,child.items.reduce((sum,c)=>sum+count(c),0));
  }
  const start=progression(pack,{}).scope().cards;
  assert.equal(start.length,28);
  for(const word of ['el amigo','la casa','la ciudad','bueno','pequeño','gustar','quedar','costar'])assert.ok(start.some(c=>c.es===word));
});

test('daily meanings have two translated situations and tappable Spanish vocabulary',async()=>{
  const keys=topic.items.map(keyFor);
  assert.equal(new Set(keys).size,81);
  const tokens=new Set();
  for(const [i,sense] of keys.entries()){
    const rows=pack.rows.filter(r=>r.sense===sense);
    assert.equal(new Set(rows.map(row=>row.es)).size,count(topic.items[i]));
    assert.equal(new Set(rows.map(row=>row.fr)).size,count(topic.items[i]));
    for (const row of rows){
      assert.equal(row.before+row.answer+row.after,row.es);
      assert.ok(assessTurn({type:'full',row},row.es).right);
      for(const word of row.es.toLowerCase().match(/\p{L}+/gu))tokens.add(word);
    }
  }
  for(const word of tokens) if(!localGloss(word).length) assert.ok(await dictionaryGloss(word),word);
});

test('inflected words keep the intended sense in the topic and its smaller lists',()=>{
  for(const [es,expected] of [
    ['gustar',['gusta','gustan']],['quedar',['Quedamos','quedar']],
    ['doler',['duele','duelen']],['costar',['cuesta','cuestan']],
    ['probar',['probar','Probamos']],['despertar',['despertar','despierta']],
  ]){
    const card=topic.items.find(c=>c.es===es);
    const child=relatedLists(topic).slice(1).find(group=>group.items.includes(card));
    for (const scope of [pack,practicePack(child,'facet-'+child.id)]){
      assert.deepEqual(scope.rows.filter(row=>row.sense===keyFor(card)).map(r=>r.answer),expected);
    }
  }
});

test('daily expansions preserve the started foundation from the earlier 35-word topic',()=>{
  const st={};
  const earlier={...pack,items:topic.items.slice(0,35),starters:topic.starters.slice(0,20)};
  const before=progression(earlier,st);
  const initial=before.scope().cards;
  assert.equal(initial.length,20);
  before.record({type:'words',outcome:'right',targets:[initial[0]]});
  const after=progression(pack,st);
  assert.deepEqual(after.scope().cards,initial);
  after.choose(0);
  assert.equal(after.scope().cards.length,81);
});
