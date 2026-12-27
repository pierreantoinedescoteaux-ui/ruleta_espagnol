import test from 'node:test';
import assert from 'node:assert/strict';
import {grammarPatterns as lessons} from '../js/grammar-patterns.js';
import {assessRule,grammarTurn,registerRule,ruleStats,ruleRound,groupRound,ruleGroups,validRules} from '../js/rule-engine.js';
import {exportData,importData} from '../js/store.js';
import {varyRule} from '../js/example-rotation.js';
import {topics} from '../js/catalog.js';
import {suggestions} from '../js/search-index.js';

const day='2026-01-04';
const sample=(lesson,i=0)=>({lesson,item:lesson.items[i]});
function run(sequence,lesson=lessons[0],paceBand){
  const st={items:{},settings:{paceBand}};
  for(const [i,r] of [...sequence].entries())registerRule(st,sample(lesson,i%5),r==='1'?'exact':'miss',{day});
  return st;
}

test('every pattern is reachable and both sizes of gap work with the same reviewed sentence',()=>{
  assert.equal(lessons.length,10);
  for(const lesson of lessons){
    assert.equal(lesson.items.length,8);
    assert(lesson.topics.every(title=>topics.some(t=>t.title===title)));
    assert(suggestions(lesson.title).some(s=>s.lesson===lesson.id),lesson.title);
    const st=run('11111',lesson);
    for(const original of lesson.items){
      const task={lesson,item:original};
      const transfer=grammarTurn(st,task);
      assert.equal(transfer.stage,'phrase');
      assert(transfer.item.answer.split(' ').length>=2);
      for(const seed of [original,transfer.item])for(const n of [0,1,2,3]){
        const item=varyRule(seed,n);
        assert.equal(item.prompt.replace('___',item.answer).toLowerCase(),item.es.toLowerCase(),item.id);
        assert.equal(assessRule(item,item.es),'exact');
        for(const answer of [...item.accept,item.answer])assert.equal(assessRule(item,answer),'exact',item.id);
        for(const other of original.choices.slice(1))assert.equal(assessRule(item,item.prompt.replace('___',other)),'miss',item.id);
      }
    }
  }
});

test('placement and meaning matter, including local Colombian and other legitimate alternatives',()=>{
  for(const [id,ok,bad,wide] of [
    ['reflexifs-soir','lo','se','te lo pasaste'],
    ['liens-seulement','solamente','siempre','solamente tengo'],
    ['objets-envoyer','se la','les la','se la mando'],
    ['objets-voir','lo quiero ver hoy','lo ver','verlo hoy'],
    ['lieux-parc','al','a el','voy al'],
    ['gustar-elle','le','la','le gusta'],
    ['temps-annee','hace','en','desde hace']
  ]){
    const lesson=lessons.find(l=>id.startsWith(l.id+'-'));
    const item=lesson.items.find(i=>i.id===id);
    assert.equal(assessRule(item,ok),'exact',id);
    assert.equal(assessRule(item,bad),'miss',id);
    const hard=grammarTurn(run('11111',lesson),{lesson,item});
    assert.equal(assessRule(hard.item,wide),'exact',id);
    assert.equal(assessRule(hard.item,bad),'miss',id);
  }
});

test('inclusive thresholds, early help, optional manual pace and no help loop across saves',()=>{
  const lesson=lessons[0],task=sample(lesson,7);
  for(const [sequence,stage,band] of [['00','choice'],['1111','recall'],['11010','recall'],
    ['11000','choice'],['01111','recall'],['11111','phrase'],['11110','phrase','50-70'],
    ['11111','recall','off'],['00000','recall','off'],['11100','recall']]){
    const st=run(sequence,lesson,band);
    assert.equal(grammarTurn(st,task).stage,stage,sequence);
    assert.equal(grammarTurn(st,{...task,retry:true}).stage,'recall');
    assert.equal(grammarTurn(st,sample(lessons[1])).stage,'recall');
  }
  const st=run('00000');
  registerRule(st,task,'exact',{day,aided:true});
  assert.equal(ruleStats(st,lesson).active,0);
  const saved=importData(exportData(st));
  assert.equal(grammarTurn(saved,task).stage,'recall');
  registerRule(saved,task,'miss',{day});
  assert.equal(grammarTurn(saved,task).stage,'choice');
  assert.equal(Object.values(saved.ruleProgress.lieux).filter(v=>v.window).length,1);
  saved.ruleProgress.lieux[task.item.id].window='111111';
  assert(!validRules(saved.ruleProgress));
});

test('one pattern never certifies another and a couple of correct examples cannot hide six errors',()=>{
  const lesson=lessons[0],st={};
  for(const [i,item] of lesson.items.entries())registerRule(st,{lesson,item},i===0||i===7?'exact':'miss',
    {day:i===7?'2026-01-05':day});
  assert.equal(ruleStats(st,lesson).weak,6);
  assert(ruleStats(st,lesson).level<3);
  assert.equal(ruleStats(st,lessons[1]).level,0);
  for(const item of lesson.items)registerRule(st,{lesson,item},'exact',{day});
  assert.equal(ruleStats(st,lesson).level,3);
  assert.deepEqual(Object.keys(st),['ruleProgress']);
  const round=ruleRound({},lesson);
  assert.equal(grammarTurn({},round[0]).stage,'choice');
  assert.equal(grammarTurn({},round[1]).stage,'recall');
  const group=ruleGroups.find(g=>g.id==='usage');
  const tries={},visited=new Set();
  for(let i=0;i<6;i++)for(const turn of groupRound(tries,lessons,group,()=>.4)){
    visited.add(turn.lesson.id);
    registerRule(tries,turn,'exact',{day,aided:turn.guided});
  }
  assert.equal(visited.size,lessons.length);
});
