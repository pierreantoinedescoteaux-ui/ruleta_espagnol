import test from 'node:test';
import assert from 'node:assert/strict';
import { packs } from '../js/free-data.js';
import { examples, variations } from '../js/free-engine.js';
import { wordCue } from '../js/word-cue.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { assessTurn } from '../js/flow-feedback.js';
import { keyFor } from '../js/stars.js';
import { load, exportData, importData } from '../js/store.js';
import { sprintReady } from '../js/review.js';
import { collections } from '../js/taxonomy.js';
import { practicePack } from '../js/group-practice.js';

test('the weekly cue preserves prior recall and keeps a single Sunday separate',()=>{
  const weekly=packs.find(p=>p.id==='run').items.find(c=>c.es==='los domingos');
  const once=sentenceTerms.find(c=>c.es==='el domingo');
  const key=keyFor({es:'los domingos',fr:'le dimanche'});
  assert.equal(keyFor(weekly),key);
  const st=load();
  st.evidence[key]={recalled:true};
  const copy=importData(exportData(st));
  assert.ok(sprintReady(copy,weekly));
  assert.ok(!sprintReady(copy,once));
  assert.equal(wordCue(weekly).prompt,'tous les dimanches');
  assert.equal(weekly.translation,'Moi, je vais courir tous les dimanches, et toi ?');
  assert.equal(wordCue(once).prompt,'dimanche');
  assert.equal(wordCue({es:'los domingos',fr:'mes dimanches'}).prompt,'mes dimanches');
  const group=practicePack(collections.find(c=>c.id==='course'),'collection-course');
  const example=group.rows.find(row=>row.sense===key);
  assert.equal(example.fr,weekly.translation);
  assert.equal(example.es,weekly.example);
  for(const [card,other] of [[weekly,once],[once,weekly]]){
    const task={type:'recall',card};
    assert.equal(assessTurn(task,card.es).right,true);
    assert.equal(assessTurn(task,other.es).right,false);
  }
});

test('word, verb and sentence prompts distinguish an outing from a weekly habit',()=>{
  const seen=new Set();
  for(const {id} of packs)for(const row of [...examples(id),...variations(id)]){
    const day=row.es.match(/\b(el domingo|los domingos)\b/iu)?.[0];
    if(!day)continue;
    const weekly=day.toLowerCase()==='los domingos';
    seen.add(id+' '+day.toLowerCase());
    assert.match(row.fr,weekly ? /tous les dimanches\b/iu : /\bdimanche\b/iu);
    assert.doesNotMatch(row.fr,/toujours tous les/iu);
    const task={type:'full',row};
    assert.equal(assessTurn(task,row.es).right,true);
    assert.equal(assessTurn(task,row.es.replace(day,weekly?'el domingo':'los domingos')).right,false,row.es);
  }
  for(const day of ['run los domingos','run el domingo','coffee el domingo','feel los domingos'])assert.ok(seen.has(day));
});
