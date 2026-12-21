import { metadata } from '../js/taxonomy.js';
import { createCard } from '../js/notebook.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createFlow } from '../js/flow.js';
import { checkRecall,checkWord,observe } from '../js/review.js';
import { lessons } from '../js/rule-data.js';
import { uniqueCards } from '../js/catalog.js';
import { ruleGroups,groupRound,registerRule,ruleStats,otherBase } from '../js/rule-engine.js';
import { ruleWord,vocabularyFor,supplemental } from '../js/rule-words.js';
import { readingGloss } from '../js/gloss.js';
import { studyCards } from '../js/study-cards.js';
import { keyFor } from '../js/stars.js';
import { memoryPack } from '../js/memory.js';

const fresh=()=>({wordReview:{},evidence:{},settings:{},saved:[],notebook:{cards:[]}});
const glossary=(word,after='',before='')=>readingGloss({word,before,after}).lines.join(' ');

test('French senses depend on the duration construction and include gerunds',()=>{
  assert.match(glossary('Llevo',' veinte minutos ___ el bus.'),/depuis/);
  assert.match(glossary('llevas','','¿Cuánto tiempo '),/depuis/);
  assert.match(glossary('llevo',' la mochila'),/porter/);
  assert.match(glossary('estudiando'),/étudier.*ando/);
  assert.match(glossary('esperando',' el bus'),/attendre/);
  assert.match(glossary('leyendo'),/lire/);
  assert.match(glossary('llegó'),/arrivé.*llegar/);
  assert.match(glossary('seguro'),/certain/);
});
test('shortcuts and contrasts share progress only with their own lessons',()=>{
  const st=fresh();
  for(const group of ruleGroups){
    const round=groupRound(st,lessons,group,()=>0);
    assert.equal(round.length,group.id==='context'?8:5);
    assert.equal(new Set(round.map(t=>t.item.id)).size,round.length);
    assert.equal(new Set(round.map(t=>t.lesson)).size,group.id==='context'?3:2);
    for(const task of round){
      assert.ok(group.types.includes(task.lesson.type));
      registerRule(st,task,'exact',{day:'2026-04-20',aided:task.guided});
    }
    for(const lesson of new Set(round.map(t=>t.lesson))){
      const tasks=round.filter(t=>t.lesson===lesson);
      assert.equal(tasks.filter(t=>t.guided).length,1);
      assert.equal(ruleStats(st,lesson).active,tasks.length-1);
    }
  }
});
test('different verb, same construction leads to a vocabulary retry',()=>{
  const lesson=lessons.find(l=>l.id==='llevar'),item=lesson.items.find(i=>i.answer==='esperando');
  const wrong=otherBase({lesson,item},'Buscando.',lesson.items);
  assert.equal(ruleWord(lesson,wrong).es,'buscar');
  assert.equal(ruleWord(lesson,item).es,'esperar');
  assert.equal(otherBase({lesson,item},'sin esperar',lesson.items),undefined);
});
test('related vocabulary is reviewable, with known senses skipped',()=>{
  const st=fresh(),l=lessons.find(l=>l.id==='mente'),cards=studyCards(st);
  for(const card of supplemental)assert.equal(cards.get(keyFor(card)),card);
  const adj=vocabularyFor(l,st).find(c=>c.es==='seguro');
  assert.equal(metadata(adj).pos,'Adjectif');
  observe(st,adj,'known');
  assert.ok(!vocabularyFor(l,st).includes(adj));
  observe(st,adj,'miss');
  assert.ok(vocabularyFor(l,st).includes(adj));
});
test('the -tion bridge reuses café, fitness and transit cards and shares their exact review history',()=>{
  const st=fresh(),lesson=lessons.find(l=>l.id==='cion'),cards=studyCards(st);
  const pool=vocabularyFor(lesson,st);
  assert.equal(pool.length,lesson.items.length);
  assert.deepEqual(new Set(pool.map(c=>c.fr)),new Set([
    'l’invitation','l’inscription','la préparation','la conversation','la répétition',
    'la récupération','la station','la question','l’addition',
  ]));
  for(const item of lesson.items){
    const card=ruleWord(lesson,item);
    assert.equal(cards.get(keyFor(card)),card);
    assert.equal(metadata(card).pos,'Nom');
    if(!['cuenta','repetición','estación'].includes(item.answer))continue;
    assert.equal(card,uniqueCards.find(c=>c.es==='la '+item.answer));
    assert.ok(!supplemental.some(c=>c.es===card.es));
    observe(st,card,'known');
    assert.ok(!vocabularyFor(lesson,st).includes(card));
    observe(st,card,'miss');
    assert.ok(vocabularyFor(lesson,st).includes(card));
  }
  assert.match(glossary('pregunta','','¿Te puedo hacer una '),/question/);
});
test('optional noun context never relaxes a sentence or a wrong preposition',()=>{
  const c={es:'el gimnasio'};
  for(const input of ['al gimnasio','en el gimnasio','del gimnasio'])assert.equal(checkRecall(input,c),'exact');
  for(const input of ['a el gimnasio','al la gimnasio','en la gimnasio','sin el gimnasio'])
    assert.equal(checkRecall(input,c),'miss');
  assert.equal(checkWord('en el gimnasio',c),'miss');
  assert.equal(checkRecall('con la llave',{es:'la llave',example:'Abro con la llave.'}),'exact');
});
test('custom mix uses evidence across memory and a small theme',()=>{
  const items=supplemental.slice(0,4);
  for(const pack of [{items},memoryPack(fresh(),items)]){
    const st=fresh();
    observe(st,items[0],'miss');
    observe(st,items[1],'recalled');
    observe(st,items[2],'known');
    const flow=createFlow('test',st,{random:()=>0},pack);
    flow.selectModes(['words','recall']);
    const turns=Array.from({length:4},()=>flow.next());
    for(const [i,item] of items.entries())assert.equal(turns.find(t=>t.card===item)?.type,[1,2].includes(i)?'recall':'words');
  }
});
test('pace bounds new targets across simple and combined word practice',()=>{
  for(const mode of ['mix','words','recall'])for(const pace of [2,7]){
    const flow=createFlow('test',fresh(),{pace,random:()=>0},{items:supplemental});
    if(mode==='mix')flow.selectModes(['words','recall']);
    const cards=Array.from({length:10},()=>flow.next(mode).card);
    assert.equal(new Set(cards).size,pace,mode);
  }
});
test('sentence-only selection stays inside the requested formats',()=>{
  const flow=createFlow('run',fresh(),{random:()=>0});
  flow.selectModes(['gap','full']);
  assert.deepEqual(Array.from({length:4},()=>flow.next().type),['gap','full','gap','full']);
});
test('slower intake reaches the complete deck across checkpoints',()=>{
  for(const mode of ['words','recall','mix']){
    const items=[...supplemental,createCard({es:'el paseo',fr:'la balade',pos:'Nom'},null,[])];
    const flow=createFlow('test',fresh(),{random:()=>0,pace:4,cards:items,level:1},{items});
    if(mode==='mix')flow.selectModes(['words','recall']);
    const seen=new Set();
    for(let i=0;i<4;i++){
      for(let j=0;j<10;j++)seen.add(flow.next(mode).card);
      assert.equal(seen.size,Math.min(items.length,(i+1)*4));
    }
  }
});
test('adding sentence practice respects the same word budget',()=>{
  const flow=createFlow('run',fresh(),{pace:2,random:()=>0});
  flow.selectModes(['words','full']);
  const series=Array.from({length:10},()=>flow.next());
  assert.ok(series.some(t=>t.type==='full'));
  assert.equal(new Set(series.map(t=>t.card)).size,2);
});
