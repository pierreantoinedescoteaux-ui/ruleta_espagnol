import test from 'node:test';
import assert from 'node:assert/strict';
import { load, importData, exportData } from '../js/store.js';
import { uniqueCards } from '../js/catalog.js';
import { assessTurn, applyTurn } from '../js/flow-feedback.js';
import { recordRepair, repairCards, retryRepairs, queueSlot } from '../js/repair-practice.js';
import { placementPlan } from '../js/placement-plan.js';

const card=es=>uniqueCards.find(c=>c.es===es);
function recall(st,es,text,opts={}){
  const task={type:'recall',card:card(es)};
  const r=assessTurn(task,text,st);
  applyTurn(st,task,r,opts);
  return r;
}

test('a quarter hour is varied inline and in Erreurs, even across an export or failed retry',()=>{
  const st=load();
  const miss=()=>recall(st,'son las tres y cuarto','son las tres y media');
  assert.equal(miss().partPractice,undefined);
  const inline=miss().partPractice;
  assert.ok(inline.varied.cue.includes('cinco'));
  assert.equal(inline.meaning,undefined);
  assert.equal(st.repairs.length,1);
  const first=repairCards(st)[0];
  assert.equal(first.cue,'Son las cinco y ___.');
  assert.equal(first.es,'cuarto');
  const history=structuredClone(st.wordReview);
  recordRepair(st,first,false);
  const [next]=retryRepairs(st,[first]);
  assert.match(next.cue,/menos ___/);
  const copy=importData(exportData(st));
  const [later]=repairCards(copy);
  assert.equal(later.cue,next.cue);
  recordRepair(copy,first,true);
  assert.equal(copy.repairs.length,1,'a stale exercise cannot erase new work');
  recordRepair(copy,later,true);
  assert.equal(copy.repairs.length,0);
  assert.deepEqual(copy.wordReview,history);
  assert.equal(copy.dayCount,2);
});

test('a specific clock article can be tried against singular without credit by contrast',()=>{
  const st=load(), repairs=new Set();
  recall(st,'son las tres y cuarto','son los tres y cuarto',{repairs});
  const [main,contrast]=repairCards(st,[...repairs]);
  assert.match(main.cue,/Son ___ cinco/);
  assert.equal(main.es,'las');
  assert.equal(contrast.es,'la');
  assert.match(contrast.cue,/Es ___ una/);
  recordRepair(st,contrast,true);
  assert.equal(st.repairs.length,1);
  recordRepair(st,main,true);
  assert.equal(st.repairs.length,0);
  assert.deepEqual(repairCards(st,[...repairs]),[]);
});

test('actual article confusion protects noun, omission and hint do not create a mistaken article',()=>{
  for(const text of ['bicicleta','la bicicleta','el bicicleta']){
    const st=load();
    const r=recall(st,'la bicicleta',text);
    assert.ok(r.right);
    assert.equal(st.repairs.length,Number(text.startsWith('el ')));
    assert.ok(!Object.values(st.wordReview).some(v=>v.missed));
    if(st.repairs.length){
      const [one,two]=repairCards(st);
      assert.equal(one.es,'la');
      assert.match(one.cue,/___ bicicleta/);
      assert.notEqual(two.es,'la');
    }
  }
  const st=load();
  recall(st,'la bicicleta','el bicicleta',{assisted:true});
  assert.equal(st.repairs.length,0);
});

test('grammar errors in placement, recall and produced gaps have a usable context',()=>{
  for(const [es,text] of [['a','en'],['por','para'],['para','por']]){
    const c=card(es);
    for(const mode of ['placement','recall','gap']){
      const st=load();
      if(mode==='placement')placementPlan({items:[c]},st,{place(){}}).answer(c,text);
      else if(mode==='recall')recall(st,es,text);
      else {
        const [before,after]=c.example.split(' '+es+' ');
        const task={type:'gap',card:c,produced:true,row:{before:before+' ',after:' '+after,answer:es,es:c.example,fr:c.translation}};
        applyTurn(st,task,assessTurn(task,text,st));
      }
      const [main,contrast]=repairCards(st);
      assert.equal(main?.es,es,mode+' '+es);
      assert.notEqual(main.example,c.example);
      assert.ok(contrast && contrast.es!==es,mode+' '+es);
      assert.ok(main.translation && contrast.translation);
    }
  }
  const st=load();
  queueSlot(st,'X ___ Y','Otra cosa.','Autre chose.');
  assert.equal(st.repairs.length,0);
});

test('a risky reading keeps its own bilingual prompt and cannot import the typed attempt',()=>{
  const st=load();
  const original={cue:'Maëlle saluda a ___.',target:'Nina',fr:'Phrase personnelle'};
  st.repairs=[original];
  const [one]=repairCards(st);
  assert.equal(one.cue,original.cue);
  recordRepair(st,one,false);
  assert.deepEqual(st.repairs,[original]);
  assert.equal(st.xp,0);
});

test('clock connectors contrast quarter past with quarter to and preserve the minute interval',()=>{
  const st=load();
  recall(st,'son las tres y cuarto','son las tres menos cuarto');
  const [one,two]=repairCards(st);
  assert.deepEqual([one.es,two.es],['y','menos']);
  for(const card of [one,two]){
    assert.match(card.cue,/___ cuarto/);
    assert.match(card.tip,/15 minutes/);
  }
});

test('a required contraction is a one-slot repair, and agua retains its own article explanation',()=>{
  const st=load();
  const result=recall(st,'ir al hospital','ir a el hospital');
  assert.ok(result.localized);
  assert.equal(st.repairs[0].target,'al');
  assert.deepEqual(repairCards(st).map(x=>x.es),['al','a']);
  const fresh=load();
  recall(fresh,'el agua','la agua');
  assert.match(repairCards(fresh)[0].tip,/féminin/);
});
