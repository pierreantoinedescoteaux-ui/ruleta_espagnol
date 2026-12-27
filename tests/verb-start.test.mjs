import test from 'node:test';
import assert from 'node:assert/strict';
import { createCard } from '../js/notebook.js';
import { grade, load, exportData, importData } from '../js/store.js';
import { skillBoard, suggestedTense, continueDrill, drillDeck, regularPlan, verbPlan, nextDrill, reviewPlan } from '../js/drill.js';
import { verbReadiness } from '../js/verb-progress.js';
import { skillMedal } from '../js/unit-path.js';
import { wallGroups } from '../js/verb-wall.js';

const reload=st=>importData(exportData(st));
const ids=tense=>regularPlan(tense).skills;
const choices=(st,marked)=>{st.settings.familiarSkills=marked;return skillBoard(st)};
test('every available shortcut affects only its own automatic recommendation, never the earned record',()=>{
  const st=load(),board=skillBoard(st);
  for(const [id,c] of board){
    st.settings.lastGoal={kind:'drill',...(c.irregular?verbPlan(st,c.inf,c.tense):regularPlan(c.tense,false,c.ending))};
    const marked=choices(st,[id]);
    const next=continueDrill(st,marked);
    assert.equal(marked.get(id).skipIntro,true,id);
    assert.ok(!next.skills.includes(id),id);
    assert.equal(marked.get(id).seen,false);
    assert.equal(marked.get(id).score,0);
    assert.equal(skillMedal(marked.get(id)),0);
    assert.equal(verbReadiness(st,c.inf,c.tense).ready,false);
    assert.ok(!wallGroups(marked,new Set(),[id]).suggestions.some(x=>x.id===id));
    assert.equal([...marked.values()].filter(x=>x.skipIntro).length,1);
  }
  assert.equal(st.dayCount,0);
  assert.deepEqual(st.items,{});
  assert.deepEqual(st.evidence,{});
  assert.equal(reviewPlan(st),undefined);
});
test('partial families narrow automatic lessons and preserve manual selection, tests and old saves',()=>{
  const st=load();
  assert.deepEqual(continueDrill(st),regularPlan('pres'));
  st.settings.lastGoal={kind:'drill',...regularPlan('pres')};
  const marked=choices(st,[...ids('pres'),'-ar|pret','tener|pres']);
  const plan=continueDrill(reload(st));
  assert.deepEqual(plan.skills,['-er|pret','-ir|pret']);
  assert.equal(suggestedTense(marked),'pret');
  assert.deepEqual(nextDrill(st,regularPlan('pres')).skills,plan.skills);
  const deck=drillDeck(st,plan);
  assert.deepEqual(new Set(Array.from({length:deck.len},()=>deck.next().skill)),new Set(plan.skills));
  assert.equal(drillDeck(st,regularPlan('pres',true)).len,15);
  assert.equal(drillDeck(st,verbPlan(st,'tener','pres')).next().v.inf,'tener');
  assert.deepEqual(continueDrill(st,choices(st,['missing|pres',null,9])).skills,ids('pres'));
  assert.deepEqual(continueDrill(st,choices(st,'-er|pres')).skills,ids('pres'));
});
test('declaring a tense never hides measured difficulties or invents independent recall',()=>{
  const st=load();
  grade(st,'hablar|pres|1',0);
  grade(st,'tener|pres|0',2,{assisted:true});
  const before=structuredClone(st.items);
  choices(st,[...ids('pres'),'tener|pres']);
  const copy=reload(st);
  assert.deepEqual(copy.items,before);
  assert.equal(skillBoard(copy).get('tener|pres').skipIntro,false);
  assert.deepEqual(continueDrill(copy).skills,['-ar|pres']);
  assert.equal(drillDeck(copy,continueDrill(copy)).next().key,'hablar|pres|1');
  assert.ok(reviewPlan(copy));
  grade(copy,'hablar|pres|1',3);
  assert.deepEqual(continueDrill(copy).skills,ids('pret'));
  grade(copy,'cantar|pres|3',0);
  assert.deepEqual(continueDrill(copy).skills,['-ar|pres']);
});
test('when everything is marked, offer a real test or review and keep unmarked exceptions reachable',()=>{
  const st=load(),all=[...skillBoard(st).keys()];
  choices(st,all);
  assert.equal(continueDrill(st).assessment,true);
  assert.deepEqual(wallGroups(skillBoard(st)).suggestions,[]);
  for(const id of ['conocer|pres','tener|pret']){
    choices(st,all.filter(k=>k!==id));
    assert.deepEqual(continueDrill(st).skills,[id]);
  }
  choices(st,all);
  grade(st,'comer|pres|0',3);
  assert.ok(continueDrill(st).reviewAll);
});
test('the next automatic drill bypasses a whole marked tense even after a partial lesson',()=>{
  const st=load();
  choices(st,ids('pret'));
  assert.deepEqual(nextDrill(st,regularPlan('pres'))?.skills,ids('irA'));
  assert.equal(nextDrill(st,verbPlan(st,'hablar','pres'))?.focusInf,'hablar');
  assert.equal(nextDrill(st,verbPlan(st,'hablar','pres'))?.tense,'irA');
});
test('another infinitive cannot cover up a missed form, even a regular person of an irregular verb',()=>{
  for(const [key,success,id] of [['hablar|pres|1','cantar|pres|1','-ar|pres'],['tener|pres|3','comer|pres|3','-er|pres']]){
    const st=load();
    grade(st,key,0);
    st.items[key].s-=100;
    grade(st,success,3);
    choices(st,ids('pres'));
    const plan=continueDrill(st);
    assert.deepEqual(plan.skills,[id]);
    assert.equal(drillDeck(st,plan).next().key,key);
    grade(st,key,3);
    assert.deepEqual(continueDrill(st).skills,ids('pret'));
  }
});
test('each remaining gap is playable, including a personal verb and single-person exceptions',()=>{
  const st=load();
  st.notebook.cards=[createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[])];
  const all=[...skillBoard(st).keys()];
  assert.ok(all.includes('hervir|pres'));
  for(const id of all){
    const board=choices(st,all.filter(k=>k!==id));
    const next=continueDrill(st,board);
    assert.deepEqual(next.skills,[id]);
    assert.equal(drillDeck(st,next).next().skill,id);
  }
  choices(st,['hervir|pres']);
  const copy=reload(st);
  assert.equal(skillBoard(copy).get('hervir|pres').skipIntro,true);
  copy.notebook.cards=[];
  assert.equal(skillBoard(copy).has('hervir|pres'),false);
  assert.deepEqual(continueDrill(copy).skills,ids('pres'));
});
