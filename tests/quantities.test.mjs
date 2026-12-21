import test from 'node:test';
import assert from 'node:assert/strict';
import { quantityTopic as topic, spokenNumber } from '../js/quantities.js';
import { topics } from '../js/catalog.js';
import { metadata, facets } from '../js/taxonomy.js';
import { suggestions } from '../js/search-index.js';
import { practicePack, relatedLists } from '../js/group-practice.js';
import { progression } from '../js/levels.js';
import { keyFor } from '../js/stars.js';
import { localGloss,dictionaryGloss } from '../js/gloss.js';
import { assessTurn } from '../js/flow-feedback.js';

test('C01 search and twenty starter senses cross café, training and peso amounts',()=>{
  assert.equal(topics[27],topic);
  for(const name of ['nombres','números','numbers','quantités']) assert.equal(suggestions(name)[0].group,27);
  const pack=practicePack(topic,'theme-27');
  const scope=progression(pack,{}).scope();
  assert.equal(scope.cards.length,20);
  for(const es of ['dos','cuántas','mil','diez mil','una más']) assert.ok(scope.cards.some(c=>c.es===es));
  assert.ok(topic.items.every(c=>metadata(c).family==='Compter et mesurer' && c.en));
  assert.equal(new Set(topic.items.map(keyFor)).size,topic.items.length);
});

test('every quantity has multiple exact bilingual prompts in both its topic and its own subcategory',async()=>{
  const pack=practicePack(topic,'theme-27');
  const tokens=new Set();
  for(const row of pack.rows) {
    assert.equal(row.before+row.answer+row.after,row.es);
    assert.ok(assessTurn({type:'full',row},row.es).right);
    for(const word of row.es.toLowerCase().match(/\p{L}+/gu)) tokens.add(word);
  }
  for(const word of tokens)if(!localGloss(word).length)assert.ok(await dictionaryGloss(word),word);
  for(const item of topic.items) {
    const rows=pack.rows.filter(r=>r.sense===keyFor(item));
    const facet=facets.find(f=>f.id==='category-'+metadata(item).category);
    assert.equal(relatedLists(facet)[0],topic);
    const narrow=practicePack(facet,'facet-'+facet.id).rows.filter(r=>r.sense===keyFor(item));
    assert.ok(new Set(rows.map(r=>r.es)).size>=2,item.es);
    assert.ok(rows.every(r=>r.fr && !r.es.includes('@') && !r.fr.includes('@')));
    assert.deepEqual(narrow.map(r=>r.es),rows.map(r=>r.es));
    if(item.es==='uno')assert.ok(rows.every(r=>!r.after.trim().match(/^\p{L}/u)));
  }
});

test('speech digits can only complete the expected Spanish label or sentence',()=>{
  assert.equal(spokenNumber('2',['dos']),'dos');
  assert.equal(spokenNumber('¿Hacemos 3 series?',['¿Hacemos tres series?']),'¿Hacemos tres series?');
  assert.equal(spokenNumber('5.000',['cinco mil']),'cinco mil');
  assert.equal(spokenNumber('22',['veintidós']),'veintidós');
  for(const other of ['20','02','-2','2.5','2%','2 series','yo 2'])assert.equal(spokenNumber(other,['dos']),other);
  assert.equal(spokenNumber('2',[]),'2');
  assert.equal(assessTurn({type:'recall',card:{es:'dos'}},'2').right,false);
});
