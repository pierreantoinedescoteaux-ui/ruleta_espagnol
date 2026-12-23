import {test} from 'node:test';
import assert from 'node:assert/strict';
import {brief,worksheet} from '../scripts/topic-brief.mjs';

test('Gym and Café reuse the same brief without suggesting grammar tiles for places',()=>{
  const gym=brief({title:'Gym',kind:'situation',goal:'Adapter la séance.',move:'Lever les haltères'});
  assert.equal(gym.art.path,'assets/cities/gym.webp');
  assert.ok(gym.references.some(g=>g.art.path==='assets/topics/body.webp'));
  assert.ok(gym.roles.includes('equipment'));
  assert.match(worksheet(gym),/Lever les haltères/);
  const cafe=brief({title:'Café',kind:'situation',goal:'Changer de table.'});
  assert.ok(cafe.roles.includes('drink'));
  assert.ok(cafe.references.some(g=>g.art.path==='assets/topics/coffee.webp'));
  assert.ok(!cafe.references.some(g=>g.id==='theme-7'));
  assert.match(worksheet(cafe),/Start with shared feedback/);
});

test('a proposed category can find a visual reference without acquiring a curriculum',()=>{
  const data={title:'Mesurer une sortie',keywords:['répétition','distance','prix'],kind:'category',goal:'Compter les kilomètres.'};
  const draft=brief(data);
  assert.equal(draft.reviewRequired,true);
  assert.equal(draft.art,null);
  assert.equal(draft.core,0);
  assert.ok(draft.references.some(r=>r.art.path==='assets/topics/run.webp'));
  assert.throws(()=>brief({...data,goal:''}),/goal/);
  assert.throws(()=>brief({...data,kind:'invalid'}),/kind/);
});

test('authored stories remain visible even when the shared role planner has no match',()=>{
  const report=brief({title:'Course à pied',kind:'subject',goal:'Fixer une allure.'});
  assert.equal(report.authored,'run');
  assert.match(worksheet(report),/authored dialogue in run/);
  assert.ok(report.references.every(r=>r.art.bytes>0 && r.id!==report.id));
});

test('a weak lead stays a draft without arbitrary art',()=>{
  const draft=brief({title:'Qzzqx',kind:'subject',goal:'Tester une piste vide.'});
  assert.deepEqual(draft.references,[]);
  assert.match(worksheet(draft),/No close visual reference/);
});

test('production inventory distinguishes implemented practice from candidate links',()=>{
  const inspect=title=>brief({title,kind:'category',goal:'Tester le matériel.'});
  const quantities=inspect('Nombres et quantités');
  assert.equal(quantities.production.prompts,168);
  assert.deepEqual(quantities.production.uncovered,[]);
  assert.deepEqual(quantities.production.roles,['sets']);
  assert.ok(quantities.production.cached);
  const daily=inspect('Mon quartier et mes proches');
  assert.equal(daily.production.prompts,264);
  assert.deepEqual(daily.production.uncovered,[]);
  const weather=inspect('La météo');
  assert.deepEqual(weather.production.uncovered,[]);
  assert.deepEqual(weather.production.noTable,['llover','nevar']);
  const greetings=inspect('Au quotidien en Colombie');
  assert.ok(greetings.roles.includes('meeting'));
  assert.deepEqual(greetings.production.roles,[]);
  assert.deepEqual(daily.production.roles,['introductions']);
  assert.ok(daily.production.cached);
  assert.ok(inspect('Course à pied').production.verbCount>0);
  const draft=inspect('Qzzqx');
  assert.equal(draft.production,null);
  assert.match(worksheet(draft),/Source or create bilingual cards/);
  assert.match(worksheet(draft),/docs\/CONTENT-CHECKS\.md/);
  assert.match(worksheet(draft),/Vocabulary · tap the actual forms/);
  assert.match(worksheet(inspect('Course à pied')),/Subject · reject a tempting mismatch/);
  assert.match(worksheet(draft),/feedback, motion and sound/);
});
