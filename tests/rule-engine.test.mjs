import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../js/rule-data.js';
import {assessRule,registerRule,ruleRound,ruleStats,mixedRound,validRules,groupRound,ruleGroups,ruleExercise,ruleVocabulary,otherBase} from '../js/rule-engine.js';
import {relatedCard,topicRule,wordRule} from '../js/rule-links.js';
import {suggestions} from '../js/search-index.js';
import {uniqueCards} from '../js/catalog.js';
import {observe,evidenceFor} from '../js/review.js';
import {ruleWord} from '../js/rule-words.js';
import {memoryPack} from '../js/memory.js';
import {createFlow} from '../js/flow.js';
import {exportData,importData} from '../js/store.js';

const day='2026-01-01',later='2026-01-02';
function earn(st,lesson) {
  for(const task of ruleRound(st,lesson))registerRule(st,task,'exact',{aided:task.guided,day});
}
test('A guided series transfers to different bases and needs a later unassisted boundary for retention',()=>{
  for(const lesson of lessons){
    const st={};
    const round=ruleRound(st,lesson);
    assert.deepEqual(round.map(t=>t.guided),[true,false,false,false,false]);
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
test('The model leads straight to a different base. A new round uses unseen words before repeats',()=>{
  const group=ruleGroups.find(g=>g.id==='tricks');
  for(const catalog of [lessons.filter(l=>l.id!=='cion'),lessons]){
    const st={},seen=new Set(),introduced=new Set();
    for(let i=0;i<3;i++){
      const round=groupRound(st,catalog,group,()=>.35);
      assert.equal(round.length,5);
      for(const index of [0,2])assert.equal(round[index].lesson,round[index+1].lesson);
      for(const task of round){
        assert.equal(task.guided,!introduced.has(task.lesson),task.lesson.id);
        introduced.add(task.lesson);
        assert.ok(!seen.has(task.item.id),task.item.id);
        seen.add(task.item.id);
        registerRule(st,task,'exact',{aided:task.guided,day});
      }
    }
    assert.deepEqual(introduced,new Set(catalog.filter(l=>group.types.includes(l.type))));
  }
});
test('Astuces rotates three patterns in pairs, keeping a weak lesson without blocking the third',()=>{
  const group=ruleGroups.find(g=>g.id==='tricks');
  for(const seed of [.01,.35,.7,.99]){
    const st={};
    const first=groupRound(st,lessons,group,()=>seed);
    for(const task of first)registerRule(st,task,'miss',{day});
    const next=groupRound(st,lessons,group,()=>seed);
    for(const round of [first,next]){
      assert.equal(round.length,5);
      assert.equal(new Set(round.map(t=>t.lesson)).size,2);
      assert.equal(round[4].lesson,round[0].lesson);
    }
    assert.ok(st.ruleProgress[next[0].lesson.id][next[0].item.id].weak);
    assert.equal(next[0].guided,false);
    assert.equal(next[2].guided,true);
    assert.deepEqual(new Set([...first,...next].map(t=>t.lesson.id)),new Set(['idad','mente','cion']));
  }
});
test('An older save can start the new bridge without changing its two independent lessons',()=>{
  const old={items:{}},group=ruleGroups.find(g=>g.id==='tricks');
  for(const id of ['idad','mente'])earn(old,lessons.find(l=>l.id===id));
  const st=importData(exportData(old));
  const first=groupRound(st,lessons,group)[0];
  assert.equal(first.lesson.id,'cion');
  assert.equal(first.guided,true);
  registerRule(st,first,'exact',{aided:true,day});
  assert.deepEqual(st.ruleProgress.idad,old.ruleProgress.idad);
  assert.deepEqual(st.ruleProgress.mente,old.ruleProgress.mente);
  assert.ok(mixedRound(st,lessons).every(t=>t.lesson.id!=='cion'));
});
test('Each contextual pair changes the decision and an ongoing action contrasts with sin + infinitive',()=>{
  const group=ruleGroups.find(g=>g.id==='context');
  for(const seed of [.01,.23,.47,.99]){
    const round=groupRound({},lessons,group,()=>seed);
    for(const lesson of new Set(round.map(t=>t.lesson))){
      const [first,second]=round.filter(t=>t.lesson===lesson);
      assert.equal(first.guided,true);
      assert.equal(second.guided,false);
      if(lesson.type==='construction')assert.deepEqual([first.item.kind,second.item.kind],['regular','limit']);
      else assert.notEqual(first.item.answer.replace('están','está'),second.item.answer.replace('están','está'));
    }
  }
});
test('A verb mix-up in the complete sentence is distinct from choosing the wrong construction',()=>{
  const lesson=lessons.find(l=>l.id==='llevar');
  const item=lesson.items.find(i=>i.base==='esperar');
  const wrong=otherBase({lesson,item},'Llevo veinte minutos buscando el bus.',lesson.items);
  assert.equal(wrong.base,'buscar');
  assert.equal(otherBase({lesson,item},'Llevo veinte minutos sin esperar el bus.',lesson.items),undefined);
  assert.equal(otherBase({lesson,item},'Llevo diez minutos buscando el bus.',lesson.items),undefined);
});
test('Every productive pattern has a bilingual gap, with short and complete answers and no duplicate article',()=>{
  for(const lesson of lessons.filter(l=>l.ending))for(const original of lesson.items){
    const item=ruleExercise(original);
    assert.equal(original.prompt,original.base);
    assert.equal(item.prompt.replace('___',item.answer).toLowerCase(),item.es.toLowerCase());
    assert.ok(item.fr && ruleWord(lesson,item)?.fr);
    for(const text of [item.answer,item.es,...(item.accept||[])])assert.equal(assessRule(item,text),'exact');
    if(lesson.type==='bridge')assert.equal(assessRule(item,item.prompt.replace('___','la '+item.answer)),'miss');
  }
});
test('A missed transformation prioritizes its exact base in word practice before rule mastery, without grading its meaning',()=>{
  const st={wordReview:{},evidence:{},saved:[]};
  const group=ruleGroups.find(g=>g.id==='tricks');
  const round=groupRound(st,lessons,group,()=>.35);
  for(const t of round){
    registerRule(st,t,t.item.base==='tranquilo'?'miss':'exact',{day,aided:t.guided});
    observe(st,ruleWord(t.lesson,t.item),'shown');
  }
  const failed=round.find(t=>t.item.base==='tranquilo');
  assert.equal(ruleStats(st,failed.lesson).level,1);
  const {cards,focus,priority}=ruleVocabulary(st,round);
  assert.deepEqual(new Set(cards),new Set(round.map(t=>ruleWord(t.lesson,t.item))));
  const word=ruleWord(failed.lesson,failed.item);
  assert.deepEqual([...focus],[word]);
  assert.deepEqual(evidenceFor(st,word),{shown:true});
  assert.deepEqual(st.wordReview,{});
  const pack=memoryPack(st,cards);
  const flow=createFlow(pack.id,st,{random:()=>.99},{...pack,priority});
  flow.selectModes(['words','recall']);
  assert.equal(flow.next().card,word);
  observe(st,word,'known');
  assert.ok(!ruleVocabulary(st,round).cards.includes(word));
  observe(st,word,'miss');
  assert.ok(ruleVocabulary(st,round).cards.includes(word));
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
  for(const query of ['-tion','ción','invitation'])assert.equal(suggestions(query)[0].lesson,'cion');
  for(const word of ['información','invitación','repetición','estación'])assert.equal(wordRule(word),'cion');
  assert.equal(wordRule('pregunta'),undefined);
  assert.equal(topicRule('Heure et durée'),'llevar');
});
