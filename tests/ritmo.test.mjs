import test from 'node:test';
import assert from 'node:assert/strict';
import { observeSentence, sentenceCards, wordStrength } from '../js/sentence-memory.js';
import { load, importData, exportData } from '../js/store.js';
import { memorySnapshot } from '../js/memory.js';
import { evidenceFor, recordWord, sprintReady } from '../js/review.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { localGloss } from '../js/gloss.js';
import { paceTracker, stageSuggestion, activeFilters, createFlow } from '../js/flow.js';
import { filteredLines } from '../js/group-practice.js';
import { topics } from '../js/catalog.js';

test('intersecting sentences share partial evidence. Neither seeing nor saying a phrase unlocks isolated recall',()=>{
  const st=load();
  const words=observeSentence(st,'Nos vemos cerca del puente.');
  const find=es=>words.find(c=>c.es===es);
  const near=find('cerca de'), bridge=find('el puente');
  assert.ok(find('ver') && near && bridge);
  assert.equal(evidenceFor(st,near).context,undefined);
  const first=wordStrength(st,near);
  observeSentence(st,'Nos vemos cerca del puente, cerca del puente.',{kind:'context'});
  assert.equal(evidenceFor(st,near).context,1);
  const second=wordStrength(st,near);
  observeSentence(st,'Estoy cerca de la puerta.',{kind:'context'});
  const third=wordStrength(st,near);
  assert.ok(first<second && second<third);
  for(let i=0;i<20;i++)observeSentence(st,'Cerca de la puerta.',{kind:'context'});
  const copy=importData(exportData(st));
  assert.equal(evidenceFor(copy,near).context,3);
  assert.equal(evidenceFor(copy,bridge).context,1);
  assert.equal(sprintReady(copy,near),false);
  for(const es of ['cerca de','el puente','la puerta'])assert.ok(memorySnapshot(copy).items.some(c=>c.es===es),es);
  recordWord(copy,near,'recalled');
  assert.ok(wordStrength(copy,near)>third);
  assert.ok(sprintReady(copy,near));
});
test('choice marks the example seen and a missed noun does not get production credit',()=>{
  const st=load();
  const row={es:'Corremos cerca del puente.',fr:'On court près du pont.',before:'',answer:'Corremos',after:' cerca del puente.',inf:'correr',tense:'pres',person:3,options:['Corremos','Corren']};
  const task={row,type:'gap'};
  const bridge=sentenceCards(st,row.es).find(c=>c.es==='el puente');
  applyTurn(st,task,assessTurn(task,'Corremos'));
  assert.deepEqual(evidenceFor(st,bridge),{shown:true,incidental:true});
  task.type='full';
  applyTurn(st,task,assessTurn(task,'Corremos cerca del castillo.'));
  assert.equal(evidenceFor(st,bridge).context,undefined);
  const castle=sentenceCards(st,'el castillo')[0];
  assert.equal(evidenceFor(st,castle).context,undefined);
  applyTurn(st,task,assessTurn(task,row.es));
  assert.equal(evidenceFor(st,bridge).context,1);
});
test('productive forms resolve to the same reviewed sense for lookup and word memory',()=>{
  for(const form of ['disfruta','disfrutamos','disfrutaron']){
    assert.match(localGloss(form).join(' '),/profiter/);
    assert.deepEqual(sentenceCards(load(),form).map(c=>c.es),['disfrutar']);
  }
  assert.ok(!sentenceCards(load(),'A paso suave').some(c=>c.es==='pasar'));
});
test('the shared player keeps both selected tenses active in full sentences',()=>{
  const st=load(),filter=activeFilters('run',{flowTense:'pret+pres'});
  const flow=createFlow('run',st,filter);
  const tenses=new Set();
  for(let i=0;i<60;i++){
    const task=flow.next('full');
    assert.ok(task.row.es.length>task.row.answer.length);
    tenses.add(task.row.tense);
    flow.record(task,'right');
  }
  assert.deepEqual(tenses,new Set(['pret','pres']));
  const rows=filteredLines(topics[7],topics[7].items,['pret']);
  assert.ok(rows.length>20);
  for(const r of rows){
    assert.equal(r.tense,'pret');
    assert.ok(r.es===r.before+r.answer+r.after && r.after && r.fr);
  }
});
test('pace adapts on easy runs, waits for a missed retry and offers the next available practice',()=>{
  const track=paceTracker();
  const turn=(solved,retry=false,pace=4)=>track({mode:'words',pace,solved,retry,available:8});
  for(let i=0;i<4;i++)assert.equal(turn(true),undefined);
  assert.equal(turn(true),7);
  for(const ok of [true,false,true,false,false])assert.equal(turn(ok,false,7),undefined);
  assert.equal(turn(false,true,7),4);
  for(const [mode,expected] of [['words','recall'],['recall','talk'],['gap','full'],['full','talk']]){
    const context={mode,total:10,correct:9,distinct:5,talk:true,full:true};
    assert.equal(stageSuggestion(context),expected);
    assert.equal(stageSuggestion({...context,correct:8}),'');
    assert.equal(stageSuggestion({...context,distinct:1}),'');
  }
});

import {creditDialogueForm} from '../js/flow-feedback.js';
import {verbReadiness} from '../js/verb-progress.js';
test('a real spoken or typed reply can move the verb board, never a short yes or assisted choice',()=>{
  const st=load();
  const form={inf:'poder',tense:'pres',person:0};
  for(const [answer,help] of [['Sí.',false],['Sí, puedo el sábado.',true],['Pueden venir.',false]])
    assert.equal(creditDialogueForm(st,form,answer,help),false);
  assert.equal(verbReadiness(st,'poder','pres').score,0);
  assert.equal(creditDialogueForm(st,form,'Sí, el sábado puedo.'),true);
  assert.equal(creditDialogueForm(st,form,'Puedo el sábado.'),false);
  assert.equal(st.items['poder|pres|0'].n,1);
  assert.ok(verbReadiness(st,'poder','pres').score>0);
});

import { packs } from '../js/free-data.js';
import { progression } from '../js/levels.js';
import { observe } from '../js/review.js';
test('continuing exhausted word practice previews later words without moving the level or granting mastery',()=>{
  const st=load(),pack=packs.find(p=>p.id==='run');
  const progress=progression(pack,st),scope=progress.scope();
  const flow=createFlow(pack.id,st,scope);
  assert.equal(flow.nextWords(),0);
  for(const c of scope.cards)observe(st,c,'shown');
  assert.equal(flow.nextWords(),5);
  assert.ok(scope.cards.includes(flow.next('words').card));
  flow.nextWords(true);
  const first=flow.next('words');
  assert.ok(scope.later.includes(first.card));
  assert.equal(progress.record({type:'recall',targets:[first.card],outcome:'right'}),false);
  assert.deepEqual(progress.scope().cards,scope.cards);
});
