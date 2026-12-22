import test from 'node:test';
import assert from 'node:assert/strict';
import {recommend, reviewCatalog, changed} from '../scripts/related.mjs';
import {collections} from '../js/taxonomy.js';
import {topics,uniqueCards} from '../js/catalog.js';
import {keyFor} from '../js/stars.js';

const terms=r=>r.groups.flatMap(g=>g.terms);
const words=r=>terms(r).map(c=>c.es);
test('Gym links both body regions, separates tag evidence from inferred links and avoids single-word spillover',()=>{
  const gym=recommend('Gym');
  assert.equal(gym.fingerprint,recommend('workout').fingerprint);
  const matches=terms(gym);
  assert.ok(['la rodilla','la pierna','el hombro','la mano','la espalda','el brazo','el pie','el tobillo'].every(es=>words(gym).includes(es)));
  assert.equal(matches.find(t=>t.es==='la espalda').confidence,'high');
  const hand=matches.find(t=>t.es==='la mano');
  assert.equal(hand.confidence,'medium');
  assert.ok(hand.reasons.some(reason=>reason.startsWith('book · Le corps en mouvement')));
  const wrist=matches.find(t=>t.es==='la muñeca');
  assert.equal(wrist.confidence,'medium');
  assert.equal(wrist.fr,'le poignet');
  const draft=recommend({title:'Séance',tags:['Gym']});
  assert.ok(!words(draft).includes('la muñeca'));
  assert.ok(hand.reasons.some(reason=>reason.includes('Le corps en mouvement')));
  assert.ok(!words(gym).some(es=>['un tinto','embarazada','el descanso'].includes(es)));
  assert.ok(matches.some(t=>t.id==='cafe.agua'));
});

test('Café keeps named IDs and proposes drinks and snacks without sweeping in unrelated social activities',()=>{
  const cafe=recommend('cafe');
  assert.equal(cafe.fingerprint,recommend('coffee shop').fingerprint);
  assert.equal(cafe.senses.find(r=>r.es==='el jugo').id,'cafe.jugo');
  assert.deepEqual(cafe.review,[]);
  assert.ok(['un café con leche','un pan de queso','pagar','pedir'].every(es=>words(cafe).includes(es)));
  assert.ok(!words(cafe).some(es=>['el jugo','la bachata','visitar el museo','trabajar'].includes(es)));
  assert.ok(terms(cafe).find(t=>t.es==='un café con leche').reasons.some(r=>r.startsWith('context')));
});

test('draft aliases and context tags are hints, never an instruction to publish or trust a supplied ID',()=>{
  const draft={title:'Rencontre sportive',items:[
    {es:'el agua',fr:'l’eau',id:'bad',tags:['Gym']},
    {es:'el descanso',fr:'un sens à valider',id:'cafe.agua'},
  ]};
  const result=recommend(draft);
  assert.equal(result.reviewRequired,true);
  assert.equal(result.matched,1);
  assert.ok(words(result).includes('la espalda'));
  assert.equal(result.senses.find(r=>r.es==='el agua').id,'cafe.agua');
  assert.equal(result.review[0].issue,'unverified');
  assert.equal(result.review[0].otherSenses.length,2);
  assert.ok(!words(result).includes('el descanso'));
  assert.equal(result.fingerprint,recommend({...draft,items:[...draft.items].reverse()}).fingerprint);
  assert.notEqual(result.fingerprint,recommend({...draft,keywords:['Nature']}).fingerprint);
  assert.throws(()=>recommend({title:'Incorrect',items:[{es:'la playa'}]}),/Spanish/);
  assert.throws(()=>recommend(''),/title/);
  assert.equal(recommend('qzxwv').groups.length,0);
});

test('all topics have traceable, unique candidate keys and change detection works from a prior review',()=>{
  const reports=reviewCatalog();
  assert.equal(reports.length,topics.length+collections.length);
  assert.equal(new Set(reports.map(r=>r.id)).size,reports.length);
  const ids=new Set(uniqueCards.map(keyFor));
  for(const report of reports){
    assert.match(report.fingerprint,/^[a-f0-9]{64}$/);
    assert.ok(report.reviewRequired);
    assert.equal(report.matched,report.sourceCount,report.title);
    const candidates=terms(report);
    assert.equal(new Set(candidates.map(t=>t.id)).size,candidates.length);
    for(const t of candidates){
      assert.ok(ids.has(t.id)&&t.reasons.length);
      assert.ok(!report.senses.some(c=>c.id===t.id));
    }
    assert.ok(report.groups.every((g,i,arr)=>i===0 || g.score<=arr[i-1].score));
  }
  const baseline=reports.map(({id,fingerprint})=>({id,fingerprint}));
  baseline[0].fingerprint='stale';
  baseline.pop();
  const changes=changed(reports,baseline);
  assert.deepEqual(changes.map(r=>r.id),[reports[0].id,reports.at(-1).id]);
});
