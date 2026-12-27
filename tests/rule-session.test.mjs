import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../js/rule-data.js';
import { grammarPath, ruleMatches } from '../js/grammar-order.js';
import { suggestions } from '../js/search-index.js';
import { bookmark, pendingRules } from '../js/rule-session.js';
import { adaptiveRule, assessRule, conversationTask, finalExchange, grammarTurn, groupRound, registerRule, ruleGroups, ruleRound, ruleStats } from '../js/rule-engine.js';

const shelf=lessons.filter(adaptiveRule);
const day='2026-08-14', later='2026-08-15';

test('each adaptive pattern has a later transfer task, never granted by a hint or same-day repetition',()=>{
  assert.equal(shelf.length,18);
  const responses=new Set();
  for(const lesson of shelf){
    const st={settings:{}};
    const round=ruleRound(st,lesson);
    const independent=round.slice(1).map(t=>t.lesson);
    const bonus=when=>finalExchange(st,round,independent,when);
    const first=bonus(day);
    responses.add(first.item.es);
    registerRule(st,first,'exact',{day,aided:true});
    assert.equal(bonus(later).item.id,first.item.id);
    registerRule(st,first,'exact',{day});
    assert.equal(bonus(day),undefined);
    const second=bonus(later);
    assert.equal(second.item.id,lesson.id+'-rappel');
    assert.notEqual(second.item.partner,first.item.partner);
    const answer=grammarTurn(st,second).item;
    responses.add(answer.es);
    assert(!lesson.items.some(i=>i.es===answer.es));
    for(const value of [answer.es,...answer.replies])assert.equal(assessRule(answer,value),'exact');
    for(const value of second.item.choices)assert.equal(assessRule(answer,value),'miss');
    registerRule(st,second,'miss',{day:later});
    assert.equal(ruleStats(st,lesson).weak,1);
    assert.equal(bonus(later).item.id,second.item.id);
    for(const settings of [{grammarBonus:false},{paceBand:'off'},{grammarSupport:'guided'}]){
      st.settings=settings;
      assert.equal(bonus(later),undefined);
      assert.equal(ruleStats(st,lesson).weak,0);
      assert.equal(conversationTask(st,lesson,later).item.id,second.item.id);
    }
    st.settings={};
    registerRule(st,second,'exact',{day:later});
    assert.equal(bonus(later),undefined);
    assert.equal(ruleStats(st,lesson).active,0);
  }
  assert.equal(responses.size,36);
});

test('phone defaults and override keep guided answers separate from recall in every pattern',()=>{
  for(const lesson of lessons){
    const st={settings:{grammarSupport:'guided'}};
    const round=ruleRound(st,lesson);
    for(const task of round){
      assert.equal(grammarTurn(st,task).stage,'choice');
      assert.equal(grammarTurn(st,{...task,mode:'recall'}).stage,'recall');
      assert.notEqual(grammarTurn(st,{...task,retry:true,guided:false}).stage,'choice');
    }
    st.settings.grammarSupport='recall';
    assert.equal(grammarTurn(st,round[0]).stage,'recall');
    assert.equal(grammarTurn(st,{...round[0],mode:'guided'}).stage,'choice');
    if(!adaptiveRule(lesson))continue;
    st.settings={paceBand:'65-85'};
    for(const result of ['miss','miss','exact','exact','exact'])registerRule(st,round[0],result,{day});
    assert.equal(grammarTurn(st,round[1]).stage,'choice');
    st.settings.paceBand='60-85';
    assert.equal(grammarTurn(st,round[1]).stage,'recall');
  }
});

test('interruption restores exact exercise references, misses, later exchange and evidence once',()=>{
  assert.equal(grammarPath.length,23);
  const cases=lessons.map(l=>[ruleRound({},l),{lesson:l.id}]);
  for(const group of ruleGroups)cases.push([groupRound({},lessons,group),{group:group.id}]);
  for(const [tasks,goal] of cases){
    const l=tasks[0].lesson;
    if(adaptiveRule(l)){
      const st={};
      registerRule(st,conversationTask(st,l,day),'exact',{day});
      tasks.push(conversationTask(st,l,later));
    }
    const saved={goal,...bookmark(tasks,2,5,1,[tasks[1]],[l],'auto')};
    const pending=raw=>pendingRules({ruleSession:JSON.parse(JSON.stringify(raw))});
    const state=pending(saved);
    assert.equal(state.position,2);
    assert.equal(state.round[2].item.id,tasks[2].item.id);
    assert.equal(state.misses[0],state.round[1]);
    assert.equal(state.independent[0],l);
    assert.deepEqual(state.round.at(-1).item,tasks.at(-1).item);
    for(const bad of [{tasks:null},{tasks:[[l.id,'x']]},{position:tasks.length},{position:-1},{misses:[2]},{independent:['bogus']},{points:55}]){
      assert.equal(pending({...saved,...bad}),undefined);
    }
  }
});

test('learners can query a rule or launch the desired exercise without stealing other searches',()=>{
  for(const [query,id,mode] of [['por vs para','para'],['ser versus estar','estar'],['comment poser une question','questions'],
    ['quiz por vs para','para','guided'],['de mémoire me gusta','gustar','recall'],['dialogue se lo','objets','exchange']]){
    const hit=suggestions(query)[0];
    assert.equal(hit.lesson,id,query);
    assert.equal(hit.mode,mode);
  }
  const questions=suggestions('Poser des questions');
  assert.equal(questions[0].group,0);
  assert(questions.some(hit=>hit.lesson==='questions'));
  assert.equal(suggestions('grammaire')[0].kind,'rules');
  assert.equal(suggestions('prépositions')[0].mode,'library');
  assert.notEqual(suggestions('dialogue gym')[0]?.kind,'rules');
  assert(grammarPath.some(l=>l.id==='para' && ruleMatches(l,'por vs para')));
  for(const lesson of lessons){
    assert(ruleMatches(lesson,lesson.title));
    assert.equal(suggestions('quiz '+lesson.title)[0]?.lesson,lesson.id,lesson.title);
  }
});
