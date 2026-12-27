import test from 'node:test';
import assert from 'node:assert/strict';
import { load, exportData, importData } from '../js/store.js';
import { studyCards } from '../js/study-cards.js';
import { wordParts } from '../js/word-parts.js';
import { stops, advancePath, pathTask } from '../js/path.js';
import { evidenceFor, dueWords, practiceWords, recordWord, observe, resting, reviewDate } from '../js/review.js';
import { reviewableWords } from '../js/adaptive-review.js';
import { eligibleWord } from '../js/guided-pass.js';
import { dialogueTargets, replyEvidence } from '../js/exchange-ui.js';
import { applyParts, dialogueParts } from '../js/answer-parts.js';
import { applyTurn, assessTurn } from '../js/flow-feedback.js';
import { keyFor } from '../js/stars.js';
import { catalogVerbs, resolveVerb, verbSense, roster } from '../js/verb-roster.js';
import { TENSES } from '../js/verbs.js';
import { conjugate } from '../js/conjugate.js';
import { verbSwap } from '../js/verb-attribution.js';
import { rouletteSwap, scoreRoulette, frenchMiss } from '../js/roulette-recall.js';
import { similarGroup, rememberChoice, personalPair } from '../js/similar.js';
import { memorySnapshot } from '../js/memory.js';
import { createCard } from '../js/notebook.js';
import { mistakes } from '../js/mistakes.js';

const find=inf=>verbSense({},resolveVerb(inf));
const counts=e=>(e.wordRun||0)+(e.sentenceRun||0);
const reload=st=>importData(exportData(st));
const target=find('llegar'), other=find('llevar');
const form={inf:'llegar',tense:'pres',person:0};
const line={...form,answer:'llego',before:'Yo ',after:' a Cali.',es:'Yo llego a Cali.',fr:'J’arrive à Cali.',options:['llego']};

test('Cali · one production per meaning per utterance on every guided turn, including reload',()=>{
  for(let pos=0;pos<stops.length;pos++)for(let turn=0;turn<3;turn++)for(let cycle=0;cycle<3;cycle++){
    const st=load(), task=pathTask(pos,turn,cycle);
    advancePath(st,pos,turn,cycle,true,task.es);
    const rows=Object.values(reload(st).evidence);
    assert.ok(rows.some(e=>counts(e)===1),task.es);
    assert.ok(rows.every(e=>counts(e)<=1),task.es);
    assert.equal(st.dayCount,1);
    const guided=load();
    advancePath(guided,pos,turn,cycle,false,task.es);
    assert.ok(Object.values(guided.evidence).every(e=>counts(e)===0));
  }
});

test('all linked compositions disappear from automatic targets together, without erasing an old lapse',t=>{
  const st=load(), all=[...studyCards(st).values()];
  const cards=all.filter(c=>wordParts(c).length);
  assert.ok(cards.length>50);
  for(const c of cards){
    recordWord(st,c,'miss');
    st.saved.push(keyFor(c));
  }
  const parts=[...new Set(cards.flatMap(wordParts))];
  for(const c of parts)observe(st,c,'mastered');
  assert.deepEqual(dueWords(st,cards),[]);
  assert.deepEqual(reviewableWords(st,cards),[]);
  const fresh={es:'casa',fr:'maison'};
  assert.deepEqual(practiceWords(st,[...cards,fresh]),[fresh]);
  assert.equal(mistakes(st).words.length,0);
  for(const c of cards)assert.equal(eligibleWord(st,c,'recall'),false,c.es);
  const copy=reload(st);
  const distance=cards.find(c=>c.es==='dos kilómetros');
  assert.ok(distance);
  assert.equal(reviewDate(copy,distance),undefined);
  const [two]=wordParts(distance);
  recordWord(copy,two,'miss');
  assert.equal(evidenceFor(copy,two).missed,true);
  assert.ok(dueWords(copy,[two]).includes(two));
  assert.ok(copy.saved.includes(keyFor(distance)));
  t.diagnostic(cards.length+' composed catalogue entries');
});

test('dialogue · authored hits, hints, spelling collisions, shared identity and independent recovery',()=>{
  const st=load(),turn={grammar:form};
  const alias={...target};
  const items=[target,alias];
  assert.equal(dialogueTargets(items,['llegar']).length,1);
  assert.equal(dialogueTargets([...items,{...target,fr:'autre sens'}],['llegar']).length,0);
  replyEvidence(st,turn,line.es,true,new Set(),new Set(),items);
  replyEvidence(st,turn,line.es,false,new Set([keyFor(target)]),new Set(['llegar']),items);
  assert.equal(counts(evidenceFor(st,target)),0);
  assert.deepEqual(st.items,{});
  for(let i=1;i<=2;i++){
    replyEvidence(st,turn,line.es,false,new Set(),new Set(),items);
    assert.equal(counts(evidenceFor(st,target)),i);
    assert.equal(resting(st,target),false);
  }
  recordWord(st,target,'recalled');
  const copy=reload(st), due=reviewDate(copy,target);
  assert.ok(resting(copy,alias));
  assert.equal(resting(copy,target,due),false);
  assert.deepEqual(dueWords(copy,[target,{source:target,es:'arriver',fr:'llegar'}],due),[target]);
  recordWord(copy,alias,'miss');
  assert.deepEqual(reviewableWords(copy,[target]),[target]);
});

test('whole verb grid · exact answers, genuine person errors and substitutions in gaps, roulette, sentence slots and dialogue slots',t=>{
  const st=load();
  let cells=0;
  for(const v of catalogVerbs)for(const tense of Object.keys(TENSES)){
    const forms=conjugate(v,tense);
    for(const [person,answer] of forms.entries()){
      const card=verbSense(st,v);
      const row={inf:v.inf,tense,person,answer,options:[answer]};
      const task={type:'gap',row,produced:true};
      const turn={v,tense,subject:{f:person},prompt:{card,french:true}};
      const other=resolveVerb(v.inf==='llegar'?'llevar':'llegar');
      const typed=conjugate(other,tense)[person];
      const label=v.inf+'|'+tense+'|'+person;
      assert.equal(assessTurn(task,answer,st).right,true,label);
      for(const same of forms)assert.equal(verbSwap(st,row,same),undefined,label);
      assert.equal(assessTurn(task,typed,st).swap?.actual.es,other.inf,label);
      assert.equal(frenchMiss(st,turn,{typed}),'word',label);
      assert.equal(rouletteSwap(st,{...turn,prompt:{card,french:false}},{typed}).target,card,label);
      const sentence={...row,before:'Hoy ',after:'.',es:'Hoy '+answer+'.',fr:'Exemple'};
      const submitted='Hoy '+typed+'.';
      const result=assessTurn({type:'full',row:sentence,card},submitted,st);
      assert.equal(result.parts?.target?.swap?.actual.es,other.inf,label);
      const plan=dialogueParts({grammar:{inf:v.inf,tense,person},target:0,options:[{es:sentence.es}]},submitted,st);
      assert.ok(plan?.clear && plan.changes.some(p=>p.swap?.actual.es===other.inf),label);
      cells++;
    }
  }
  t.diagnostic(catalogVerbs.length+' infinitives · '+cells+' cells');
});

test('gap, sentence, dialogue and assisted answers · only the changed meaning loses proficiency',()=>{
  for(const type of ['gap','full','dialogue']){
    const st=load(),text=type==='gap'?'llevo':'Yo llevo a Cali.';
    if(type==='dialogue'){
      const plan=dialogueParts({grammar:form,target:0,options:[{es:line.es,fr:line.fr}]},text,st);
      assert.equal(plan.clear,true);
      applyParts(st,plan,{dialogue:true});
    }else{
      const task={type,row:line,card:target,produced:true};
      assert.equal(applyTurn(st,task,assessTurn(task,text,st)),'miss');
      assert.equal(task.skipForm,true);
      const guided=load();
      applyTurn(guided,{...task},assessTurn(task,text,guided),{assisted:true});
      assert.deepEqual(guided.wordReview,{});
      assert.deepEqual(guided.items,{});
    }
    const copy=reload(st);
    assert.deepEqual(copy.items,{},type);
    assert.equal(copy.dayCount,type==='dialogue'?0:1);
    assert.equal(evidenceFor(copy,target).missed,true,type);
    assert.deepEqual(copy.confusions,[[keyFor(target),keyFor(other)]]);
    assert.equal(copy.wordReview[keyFor(other)],undefined);
  }
  const task={type:'full',row:line,card:target},st=load();
  applyTurn(st,task,assessTurn(task,'Yo llegas a Cali.',st));
  assert.equal(st.items['llegar|pres|0'].g,0);
  assert.deepEqual(Object.keys(st.wordReview),['["yo","je"]']);
  assert.equal(st.wordReview['["yo","je"]'].level,1);
  assert.equal(verbSwap(st,{...form,tense:'pret'},'fui').kind,'uncertain');
  assert.equal(verbSwap(st,form,'llevo una maleta'),undefined);
  assert.equal(verbSwap(st,{...form,inf:'tener'},'teno'),undefined);
  assert.equal(verbSwap(st,{...form,inf:'beber'},'tomo').kind,'alternative');
});

test('a private infinitive with two meanings uses the selected one. A visible cue cannot prove forgetting',()=>{
  const st=load();
  const a=createCard({es:'hervir',fr:'bouillir',pos:'Verbe'},null,[]);
  const b=createCard({es:'hervir',fr:'bouillonner',pos:'Verbe'},null,[a]);
  st.notebook.cards=[a,b];
  const v=roster(st).all.get(a.es);
  const turn={v,tense:'pres',subject:{f:0},prompt:{french:true,card:b},attempted:true};
  const swap=rouletteSwap(st,turn,{typed:'llego'});
  assert.equal(swap.target,b);
  scoreRoulette(st,{...turn,swap,wordOnly:true},0);
  assert.equal(evidenceFor(st,b).missed,true);
  assert.deepEqual(evidenceFor(st,a),{});
  const shown=load();
  scoreRoulette(shown,{...turn,prompt:{card:b,french:false},swap,otherVerb:true},0);
  assert.deepEqual(shown.items,{});
  assert.deepEqual(shown.wordReview,{});
});

test('the last real pair wins, stays local, obeys filters and rests after three independent successes',()=>{
  let st=load();
  const task={type:'recall',card:target};
  applyTurn(st,task,assessTurn(task,'llevar',st));
  const inventory=()=>memorySnapshot(st).inventory;
  st=reload(st);
  const group=similarGroup(st,inventory());
  assert.ok(group.personal);
  assert.deepEqual(group.cards,[target,other]);
  assert.equal(personalPair(st,inventory().filter(r=>r.card!==other)),undefined);
  const [[,id]]=st.confusions;
  assert.equal(id,keyFor(other));
  assert.equal(rememberChoice(st,target,'llegaR!'),undefined);
  assert.equal(rememberChoice(st,{es:'la casa',fr:'la maison'},'cara'),undefined);
  assert.equal(rememberChoice(st,find('volver'),'regresar'),undefined);
  assert.throws(()=>reload({...st,confusions:Array(33).fill([keyFor(target),id])}));
  assert.throws(()=>reload({...st,confusions:[[{},id]]}));
  const legacy={...st};
  delete legacy.confusions;
  assert.deepEqual(reload(legacy).confusions,[]);
  for(const grade of ['seen','guided','recalled','recalled'])recordWord(st,target,grade);
  assert.ok(personalPair(st,inventory()));
  recordWord(st,target,'recalled');
  assert.deepEqual(st.confusions,[]);
  assert.equal(personalPair(st,inventory()),undefined);
  assert.equal(resting(st,target),true);
});

test('all supported extra imports · preserve the local sense when another verb fits the person and tense',async t=>{
  const {verbBatches}=await import('../js/extra-verb-data.js');
  const base=new Set(catalogVerbs.map(v=>v.inf));
  const imports=new Set(verbBatches.flatMap(([words])=>words.split(' ')).filter(w=>!base.has(w)));
  let cells=0;
  for(const inf of imports){
    const card={id:'mine-1',es:inf,fr:'sens local',pos:'Verbe'};
    const v=resolveVerb(inf,card),st={settings:{},notebook:{cards:[card]}};
    for(const tense of Object.keys(TENSES)){
      for(const [person,text] of conjugate(resolveVerb('llegar'),tense).entries()){
        assert.equal(verbSwap(st,{v,tense,person},text)?.target,card,inf);
        cells++;
      }
    }
  }
  t.diagnostic(imports.size+' private paradigms · '+cells+' attribution checks');
});
