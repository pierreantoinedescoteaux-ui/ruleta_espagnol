import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../js/rule-data.js';
import {assessRule,registerRule,ruleRound,ruleStats,mixedRound,validRules} from '../js/rule-engine.js';
import {relatedCard,topicRule,wordRule} from '../js/rule-links.js';
import {suggestions} from '../js/search-index.js';
import {uniqueCards} from '../js/catalog.js';
import {observe} from '../js/review.js';
import {exportData,importData} from '../js/store.js';

const day='2026-01-01',later='2026-01-02';
function earn(st,lesson) {
  for(const task of ruleRound(st,lesson))registerRule(st,task,'exact',{aided:task.guided,day});
}
test('A guided series transfers to different bases and needs a later unassisted boundary for retention',()=>{
  for(const lesson of lessons){
    const st={};
    const round=ruleRound(st,lesson);
    assert.deepEqual(round.map(t=>t.guided),[true,true,false,false,false]);
    assert.equal(new Set(round.map(t=>t.item.base||t.item.id)).size,5);
    for(const t of round) registerRule(st,t,'exact',{aided:true,day});
    assert.equal(ruleStats(st,lesson).level,1);
    for(const t of round.filter(t=>!t.guided && t.item.kind==='regular'))registerRule(st,t,'exact',{day});
    assert.equal(ruleStats(st,lesson).level,2);
    assert.ok(ruleRound(st,lesson).every(t=>!t.guided));
    const limit=round.find(t=>t.item.kind==='limit');
    registerRule(st,limit,'exact',{day});
    assert.equal(ruleStats(st,lesson).level,2);
    registerRule(st,limit,'exact',{day:later});
    assert.equal(ruleStats(st,lesson).level,3);
    registerRule(st,limit,'miss',{day:later});
    assert.equal(ruleStats(st,lesson).level,2);
    assert.ok(ruleRound(st,lesson).some(t=>t.item===limit.item&&!t.guided));
  }
});
test('A mixed round includes only independent lessons and prioritizes weak items',()=>{
  const st={};
  earn(st,lessons[0]);
  assert.equal(mixedRound(st,lessons).length,0);
  earn(st,lessons[1]);
  const weak=lessons[0].items.find(i=>!st.ruleProgress.idad[i.id]);
  registerRule(st,{lesson:lessons[0],item:weak},'miss',{day});
  const round=mixedRound(st,lessons);
  assert.equal(round.length,5);
  assert.deepEqual(new Set(round.map(t=>t.lesson)),new Set(lessons.slice(0,2)));
  assert.ok(round.every(t=>!t.guided));
  assert.ok(round.some(t=>t.item===weak));
});
test('Every answer can be saved. Whole sentences work for gaps. Speech does not certify spelling',()=>{
  const st={items:{}};
  for(const lesson of lessons)for(const item of lesson.items){
    assert.equal(assessRule(item,item.answer),'exact');
    if(item.prompt.includes('___'))assert.equal(assessRule(item,item.es),'exact');
    registerRule(st,{lesson,item},'exact',{day,spoken:true});
    assert.equal(st.ruleProgress[lesson.id][item.id].written,0);
  }
  const item=lessons.flatMap(l=>l.items).find(i=>i.answer==='rápidamente');
  assert.equal(assessRule(item,'rapidamente',true),'exact');
  assert.equal(assessRule(item,'rapidamente'),'accent');
  assert.ok(validRules(st.ruleProgress));
  assert.deepEqual(importData(exportData(st)).ruleProgress,st.ruleProgress);
  assert.deepEqual(importData(exportData({items:{}})).ruleProgress,{});
  assert.throws(()=>importData(exportData({...st,ruleProgress:{constructor:{}}})));
});
test('Related suggestions require a known base and a reviewed, in-scope sense, without granting credit',()=>{
  const st={},lesson=lessons.find(l=>l.id==='mente');
  const base=uniqueCards.find(c=>c.es==='rápido'&&!c.base);
  const target=uniqueCards.find(c=>c.es==='rápidamente'&&c.base);
  assert.ok(base&&target);
  observe(st,base,'recalled');
  assert.equal(relatedCard([target],st),undefined);
  earn(st,lesson);
  assert.equal(relatedCard([base],st),undefined);
  assert.equal(relatedCard([target],st),target);
  assert.equal(Object.keys(st.evidence).length,1);
  observe(st,target,'shown');
  assert.equal(relatedCard([target],st),undefined);
});
test('Rule discovery uses a single category, aliases, and relevant references',()=>{
  assert.equal(suggestions('règles')[0].kind,'rules');
  assert.equal(suggestions('por para')[0].lesson,'para');
  assert.equal(wordRule('bien'),undefined);
  assert.equal(wordRule('fácil'),'mente');
  assert.equal(topicRule('Heure et durée'),'llevar');
});
