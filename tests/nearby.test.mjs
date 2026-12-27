import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueCards } from '../js/catalog.js';
import { nearbyPairs } from '../js/nearby-data.js';
import { wordLinks, synonymRound } from '../js/word-links.js';
import { load } from '../js/store.js';
import { keyFor } from '../js/stars.js';
import { checkWord, recordWord } from '../js/review.js';
import { variants } from '../js/phrase-variants.js';

const get=(es,fr)=>uniqueCards.find(c=>c.es===es && (!fr || c.fr===fr));
const words=list=>list.map(c=>c.es);

test('Each reviewed link still resolves both prompts, is visible both ways and grants no answer',()=>{
  const st=load(),before=structuredClone(st);
  const prompts=new Map(),seen=new Set();
  for(const c of uniqueCards){
    if(c.target || c.contextOnly)continue;
    const prompt=JSON.stringify([c.es,c.fr]);
    assert.ok(!prompts.has(prompt),prompt);
    prompts.set(prompt,c);
  }
  for(const pair of nearbyPairs){
    const [a,b]=pair.map(p=>prompts.get(JSON.stringify(p)));
    assert.ok(a && b,JSON.stringify(pair));
    assert.notEqual(a.fr,b.fr);
    assert.notEqual(a.es,b.es);
    for(const [from,to] of [[a,b],[b,a]]){
      const key=JSON.stringify([keyFor(from),keyFor(to)]);
      assert.ok(!seen.has(key),key);
      seen.add(key);
      const links=wordLinks(from,st);
      assert.ok(links.suggestions.slice(0,3).includes(to),key);
      assert.ok(!links.pairs.includes(to) && !links.synonyms.includes(to),key);
      assert.ok(!links.aliases.includes(to.es) && !variants(from.es,from.fr).includes(to.es),key);
      assert.equal(checkWord(to.es,from),'miss',key);
    }
  }
  assert.deepEqual(st,before);
});

test('Discovery retains the whole theme and keeps priority for unseen words',()=>{
  const st=load(),train=get('el tren'),drink=get('beber');
  const {related,suggestions}=wordLinks(train,st);
  assert.deepEqual(words(suggestions.slice(0,3)),['el tren directo','la estación de tren','tomar el tren']);
  assert.ok(suggestions.includes(get('el bus')));
  assert.ok(!related.includes(get('tomar el tren')));
  assert.deepEqual(words(wordLinks(drink,st).suggestions),['el agua','la bebida']);
  assert.equal(synonymRound(st,drink),undefined);
  recordWord(st,suggestions[0],'recalled');
  const reopened=wordLinks(train,st).suggestions;
  assert.ok(reopened.includes(suggestions[0]) && !reopened.slice(0,3).includes(suggestions[0]));
  for(const c of uniqueCards){
    const links=wordLinks(c,st);
    if(!links)continue;
    const all=links.suggestions;
    assert.deepEqual(all.filter(x=>links.related.includes(x)),links.related);
    assert.equal(new Set(words(all)).size,all.length);
    assert.ok(!all.some(x=>x.es===c.es || x.contextOnly || x.target || x.id?.startsWith('mine-')));
  }
});

test('Different senses, lookalikes, changed glosses and personal copies stay separate',()=>{
  const st=load();
  const neighbors=es=>words(wordLinks(get(es),st)?.suggestions||[]);
  assert.ok(neighbors('el pez').includes('el pescado'));
  assert.ok(!neighbors('el gato').includes('el chat'));
  assert.ok(!neighbors('el parcero').includes('la pera'));
  assert.ok(neighbors('el paso').includes('a tu ritmo'));
  assert.ok(!neighbors('el paso básico').includes('a tu ritmo'));
  assert.ok(!neighbors('la cuenta').includes('la cuenta bancaria'));
  const train=get('el tren');
  assert.equal(wordLinks({...train,fr:'le rythme'},st),undefined);
  assert.equal(wordLinks({...train,id:'mine-copy',catalogKey:keyFor(train)},st),undefined);
  for(const flag of ['target','contextOnly'])assert.equal(wordLinks({...train,[flag]:true},st),undefined);
});
