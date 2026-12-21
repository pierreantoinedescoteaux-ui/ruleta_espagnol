import test from 'node:test';
import assert from 'node:assert/strict';
import { priority, sentenceIssue, retryGap } from '../js/coach.js';
import { pathTask, stops } from '../js/path.js';
import { load, makeSession, itemKey, grade, exportData, importData } from '../js/store.js';
import { mistakes } from '../js/mistakes.js';
import { keyFor } from '../js/stars.js';
import { recordWord } from '../js/review.js';
import { uniqueCards } from '../js/catalog.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { examples, variations } from '../js/free-engine.js';
import { packs } from '../js/free-data.js';

test('Cali isolates a known form, linked vocabulary, accents and word order',()=>{
  const t=pathTask(1,2);
  assert.equal(sentenceIssue(t,t.es),undefined);
  const issue=sentenceIssue(t,t.es.replace('Quieres','Quiero'));
  assert.deepEqual(retryGap(t.es,issue),{es:'Quieres',prompt:'¿___ correr por el parque el sábado?'});
  assert.equal(retryGap('Quieres y quieres',issue),undefined);
  assert.equal(retryGap('Desquieres',issue),undefined);
  assert.equal(retryGap(t.es,sentenceIssue(t,t.es.replace('parque','barrio'))).es,'por el parque');
  assert.equal(sentenceIssue(t,t.es.replace('Quieres','Quiero')).inf,'querer');
  assert.equal(sentenceIssue(t,t.es.replace('parque','barrio')).card.fr,'dans le parc');
  assert.equal(sentenceIssue(t,t.es.replace('sábado','sabado')).kind,'spelling');
  assert.equal(sentenceIssue(t,'El sábado quieres correr por el parque').kind,'order');
  for(const attempt of ['','Quisiera ir contigo','Quieres correr por un parque el sábado','El sábado quieres correr por parque']){
    assert.equal(sentenceIssue(t,attempt),undefined);
  }
  for(let i=0;i<stops.length;i++)for(let cycle=0;cycle<3;cycle++)for(let j=0;j<3;j++){
    const task=pathTask(i,j,cycle);
    assert.equal(sentenceIssue(task,task.es),undefined);
    assert.equal(sentenceIssue(task,task.es.split(' ').reverse().join(' ')).kind,'order');
  }
});

test('reordering an intact model never creates a word or conjugation debt',()=>{
  const st=load(),row=examples('run')[0],task={type:'full',row};
  const result=assessTurn(task,row.es.replace(/[¿?¡!.,]/gu,'').split(' ').reverse().join(' '));
  assert.equal(result.issue.kind,'order');
  assert.equal(applyTurn(st,task,result),'self');
  assert.equal(mistakes(st).total,0);
  assert.equal(st.total,0);
  assert.deepEqual(st.wordReview,{});
});

test('a focused drill uses the same family, tense and recent unresolved keys only',()=>{
  const st=load();
  const keys=['hablar','tomar','querer','tener'].map((inf,i)=>itemKey(inf,'pres',i));
  for(const key of keys)grade(st,key,0);
  grade(st,itemKey('hablar','pret',0),0);
  const plan=priority(st,mistakes(st));
  assert.equal(plan.kind,'forms');
  const selected=new Set(plan.items.map(it=>it.key));
  assert.deepEqual(selected,new Set(keys.slice(0,2)));
  const session=makeSession(st,{review:selected});
  assert.deepEqual(new Set([session.next().key,session.next().key]),selected);
  assert.equal(priority(st,mistakes(st),new Set(keys.slice(1))),undefined);
  assert.equal(priority(st,mistakes(st),undefined,Date.now()+15*86400000),undefined);
  grade(st,keys[0],3);
  assert.equal(priority(st,mistakes(st)),undefined);
});

test('word advice survives reload, retires after recall and never leaks across round scope',()=>{
  const cards=uniqueCards.filter(c=>c.es==='la casa'||c.es==='el agua'||c.es==='la máquina').slice(0,2);
  assert.equal(cards.length,2);
  const state=load();
  for(const card of cards)recordWord(state,card,'miss');
  const st=importData(exportData(state)),snapshot=mistakes(st);
  assert.equal(priority(st,snapshot).kind,'words');
  assert.equal(priority(st,snapshot,new Set([keyFor(cards[0])])),undefined);
  recordWord(st,cards[0],'recalled');
  assert.equal(priority(st,mistakes(st)),undefined);
});

test('only actionable bilingual repairs are suggested outside a round',()=>{
  const st=load(),snapshot={repairs:[{}, {fr:'Je pars.'}]};
  assert.equal(priority(st,snapshot),undefined);
  snapshot.repairs.push({fr:'Je reviens.'});
  assert.equal(priority(st,snapshot).items.length,2);
  assert.equal(priority(st,snapshot,new Set()),undefined);
});

test('in a generated sentence a different form of the same verb targets the requested person',()=>{
  const row=variations('run').find(r=>r.es==='Ayer caminé por la orilla del río con Ana.');
  const st=load(),task={type:'full',row};
  const r=assessTurn(task,row.es.replace('caminé','caminamos'));
  assert.equal(r.issue.kind,'verb');
  assert.equal(r.issue.inf,'caminar');
  assert.equal(r.issue.person,0);
  assert.equal(applyTurn(st,task,r),'miss');
  assert.equal(st.items[itemKey('caminar','pret',0)].g,0);
  assert.equal(st.repairs.length,0);
});

test('generated models across topics stay accepted and their verb contrasts point to the right form',()=>{
  for(const {id} of packs){
    for(const row of [...examples(id),...variations(id)]){
      const task={type:'full',row};
      assert.ok(assessTurn(task,row.es).right,row.es);
      const other=row.inf && row.options?.find(option=>option!==row.answer);
      if(!other)continue;
      const contrast=assessTurn(task,row.before+other+row.after);
      // An accent alone is a spelling cue even if it can change tense.
      if(contrast.comparison.kind==='accent')continue;
      assert.equal(contrast.issue?.kind,'verb',row.es);
      assert.equal(contrast.issue.inf,row.inf);
      assert.equal(contrast.issue.person,row.person);
      assert.equal(contrast.issue.tense,row.tense);
    }
  }
});
