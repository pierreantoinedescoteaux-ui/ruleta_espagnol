import assert from 'node:assert/strict';
import test from 'node:test';
import { topics, uniqueCards } from '../js/catalog.js';
import { choiceDeck } from '../js/target-kind.js';
import { createFlow } from '../js/flow.js';
import { recordWord } from '../js/review.js';
import { load } from '../js/store.js';
import { makeSprint, sprintAvailability } from '../js/sprint-plan.js';
import { makeQuiz } from '../js/quiz.js';
import { translateQuiz } from '../js/directions.js';
import { placementPlan } from '../js/placement-plan.js';
import { progression } from '../js/levels.js';

const gym=topics.find(t=>t.title==='À la salle de sport');
const equipment=['la mancuerna','la máquina','la caminadora','la toalla'];
const words=['la mancuerna','el gimnasio','la serie','la repetición','las pesas',...equipment.slice(1)];
const items=words.map(es=>gym.items.find(c=>c.es===es));
const pack={id:'gym-test',items};
const identity=list=>[...list];
const target=items[0];
const close=options=>assert.deepEqual(new Set(options),new Set(equipment));

test('Mots starts with related nouns, tightens after recognition and relaxes after a miss',()=>{
  const st=load();
  const flow=createFlow(pack.id,st,{random:()=>.999},pack);
  assert.deepEqual(flow.next('words',target).options,words.slice(0,4));
  recordWord(st,target,'seen');
  close(flow.next('words',target).options);
  recordWord(st,target,'miss');
  assert.deepEqual(flow.next('words',target).options,words.slice(0,4));
  assert.deepEqual(items.map(c=>c.es),words);
});

test('Sprint, placement and reverse quiz use the same meaning and preserve the displayed direction',()=>{
  const st=load();
  for(const c of items)recordWord(st,c,'recalled');
  const sprint=makeSprint(items,items.length,st);
  for(let q;(q=sprint.next());){
    if(equipment.includes(q.item.es))close(q.options);
    q.answer(q.item.es);
  }
  const plan=placementPlan(pack,st,progression(pack,st),()=>.999);
  while(plan.current){
    if(plan.current===target)close(plan.choices());
    plan.answer(plan.current,plan.current.es);
  }
  const reverse=translateQuiz({items},'es','fr');
  const quiz=makeQuiz(reverse.items,st);
  let checked=0;
  for(let q;(q=quiz.next());){
    if(equipment.includes(q.item.source.es)){
      assert.deepEqual(new Set(q.options),new Set(items.filter(c=>equipment.includes(c.es)).map(c=>c.fr)));
      checked++;
    }
    q.answer(q.item.es);
  }
  assert.ok(checked);
});

test('do not oppose multiple valid translations, alternate glosses, homographs or synonyms',()=>{
  const find=es=>uniqueCards.find(c=>c.es===es);
  const drink=find('beber'),take=find('tomar');
  const alias={id:'mine-drink',es:'sorber',fr:'Boire / siroter',pos:'Verbe'};
  const other={id:'mine-other',es:'¡BEBER!',fr:'absorber',pos:'Verbe'};
  const pool=[drink,take,alias,other,find('volver'),find('regresar'),find('hacer'),find('caminar')];
  const deck=choiceDeck(pool,load(),identity);
  assert.equal(deck.options(drink).length,4);
  assert.ok(!deck.alternatives(drink).some(c=>[take,alias,other].includes(c)));
  assert.ok(!deck.alternatives(find('volver')).includes(find('regresar')));
  const phrases=[drink,take,alias,other,{es:'al lado de',fr:'à côté de'},...items.slice(5,7)];
  assert.equal(choiceDeck(phrases,load(),identity).options(drink).length,4);
  const tiny={id:'tiny',items:[drink,take]};
  assert.equal(createFlow('tiny',load(),{},tiny).next('words',drink).type,'recall');
  const double={id:'mine-gym',es:'la pesa individual',fr:'haltère',pos:'Nom'};
  assert.ok(!choiceDeck([...items,double],load(),identity).alternatives(target).includes(double));
});

test('ties rotate and filtered topics do not borrow even closer out-of-scope peers',()=>{
  const st=load();
  const a=choiceDeck(items,st,identity).options(target);
  const b=choiceDeck(items,st,list=>[...list].reverse()).options(target);
  assert.notDeepEqual(new Set(a),new Set(b));
  recordWord(st,target,'recalled');
  const cards=items.slice(0,4);
  const flow=createFlow(pack.id,st,{level:1,cards},{...pack,field:'limited'});
  assert.deepEqual(new Set(flow.next('words',target).options),new Set(words.slice(0,4)));
});

test('four private labels sharing one gloss cannot produce a one-button Sprint or quiz',()=>{
  const st=load();
  const cards=words.slice(0,4).map((es,i)=>({id:'mine-'+i,es,fr:'machine / appareil '+i,pos:'Nom'}));
  for(const card of cards)recordWord(st,card,'recalled');
  assert.equal(sprintAvailability(cards,st).timed,false);
  assert.throws(()=>makeSprint(cards),RangeError);
  assert.throws(()=>makeQuiz(cards),RangeError);
  const mixed=[...cards,...items.slice(4)];
  const sprint=makeSprint(mixed,mixed.length,st);
  for(let q;(q=sprint.next());){
    assert.ok(q.options.length>1);
    q.answer(q.item.es);
  }
});
