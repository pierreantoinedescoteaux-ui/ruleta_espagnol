import test from 'node:test';
import assert from 'node:assert/strict';
import { load,exportData,importData } from '../js/store.js';
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { observeSentence,wordStrength } from '../js/sentence-memory.js';
import { recordWord,placementMark,resting,reviewDate,memoryBand,evidenceFor,sprintReady } from '../js/review.js';
import { reviewFormat } from '../js/adaptive-review.js';
import { wordParts } from '../js/word-parts.js';
import { progression } from '../js/levels.js';
import { wordShelves } from '../js/word-home.js';
import { placeWords } from '../js/memory.js';
import { mapTopics,topicEntry } from '../js/topics.js';
import { makePass,newTargets,selectBatch,skipKnown } from '../js/guided-pass.js';
import { assessTurn,applyTurn,unknownAnswer } from '../js/flow-feedback.js';
import { knownCombination } from '../js/measures.js';
const card=es=>uniqueCards.find(c=>c.es===es);
const day=86400000;

test('production of small words counts once per answer, never for exposure, hints or a future marker',()=>{
  let st=load();
  const a=card('a'),tu=card('tú');
  const line='Voy a Cali, ¿y tú? ¿Y tú?';
  observeSentence(st,line);
  assert.equal(wordStrength(st,tu),10);
  observeSentence(st,line,{kind:'guided'});
  observeSentence(st,'Voy a correr.',{kind:'context'});
  assert.equal(evidenceFor(st,a).context,undefined);
  observeSentence(st,line,{kind:'context',helped:new Set([keyFor(tu)])});
  assert.equal(evidenceFor(st,tu).context,undefined);
  for(const expected of [70,80,90]){
    observeSentence(st,line,{kind:'context'});
    assert.equal(wordStrength(st,tu),expected);
  }
  st=importData(exportData(st));
  for(const c of [a,tu]){
    assert.equal(wordStrength(st,c),90);
    assert.equal(sprintReady(st,c),false);
    assert.equal(reviewFormat(st,c),'recall');
    assert.ok(resting(st,c,Date.now()+day));
    assert.equal(memoryBand(st,c,Date.now()+4*day),0);
    assert.equal(wordStrength(st,c,Date.now()+4*day),90);
    assert.deepEqual(selectBatch(st,{cards:[c]}),[]);
  }
  assert.equal(wordStrength(st,card('¿y tú?')),90);
  assert.equal(st.wordReview[keyFor(a)].level,1);
});

test('word successes rest early and real mistakes interrupt the break, without accelerated intervals',()=>{
  const st=load(), c=card('correr'),now=Date.now();
  for(let i=0;i<3;i++)recordWord(st,c,'recalled',now);
  assert.equal(st.wordReview[keyFor(c)].level,1);
  assert.ok(resting(st,c,now+day));
  const prior=wordStrength(st,c);
  recordWord(st,c,'miss',now+day);
  assert.ok(!resting(st,c,now+day));
  assert.ok(wordStrength(st,c)<prior && wordStrength(st,c)>40);
  assert.equal(reviewFormat(st,c),'recall');
  recordWord(st,c,'miss',now+day);
  assert.equal(reviewFormat(st,c),'words');
  assert.equal(wordStrength(st,c),5);
});

test('bulk marks in other units remove transparent expressions from new, saved and guided queues',()=>{
  let st=load();
  for(const es of ['¿y tú?','dos kilómetros','desde enero','por el parque']){
    const c=card(es), parts=wordParts(c);
    assert.ok(parts.length>1);
    const other=card('feliz'),pass=makePass('words',[c,other],1);
    const change=placeWords(st,parts,'mastered');
    assert.deepEqual(newTargets(st,[c,other]),[other]);
    assert.equal(wordStrength(st,c),100);
    assert.ok(skipKnown(pass,st));
    assert.deepEqual(pass.cards,[other]);
    assert.deepEqual(selectBatch(st,{cards:[c,other]}),[other]);
    assert.equal(change.undo(),parts.length);
    assert.equal(wordStrength(st,c),0);
    placeWords(st,parts,'known');
    st=importData(exportData(st));
    assert.ok(knownCombination(st,c));
    assert.equal(wordStrength(st,c),60);
    assert.equal(st.evidence[keyFor(c)],undefined);
  }
});

test('one clear error updates the missing component alone, without dropping its neighbour',()=>{
  for(const [es,text,wrong] of [['desde enero','desde mayo','enero'],['desde enero','enero','desde'],
      ['dos kilómetros','tres kilómetros','dos'],['¿y tú?','y ella','tú']]){
    const st=load(), c=card(es),task={type:'recall',card:c};
    const result=assessTurn(task,text);
    assert.equal(applyTurn(st,task,result),'miss');
    assert.equal(task.targetOutcome,'self');
    assert.ok(!st.wordReview[keyFor(c)]);
    for(const part of wordParts(c)){
      const e=evidenceFor(st,part);
      if(part.es===wrong)assert.ok(e.missed);
      else assert.equal(e.context,1);
    }
    assert.equal(Object.values(st.wordReview).filter(r=>r.missed).length,1);
  }
});

test('the same sense counts toward Bronze across unrelated local records and keeps its own due date',()=>{
  const st=load(), c=card('correr'), b=card('feliz');
  for(let i=0;i<3;i++)recordWord(st,c,'recalled');
  const shared={...c};
  const p=progression({id:'shared',items:[shared,b,card('hacer'),card('preferir')]},st);
  assert.equal(p.info().stages[0].mastered,1);
  assert.equal(p.scope().priority(shared),0);
  assert.equal(reviewDate(st,c),reviewDate(st,shared));
  assert.equal(wordStrength(st,{...c,fr:'un autre sens'}),0);
  assert.deepEqual(selectBatch(st,p.scope()),[b]);
  assert.ok(!st.topicProgress?.shared);
});

test('themed discovery moves on when the shelf is known, and leaves previous study history untouched',()=>{
  const st=load(),before=structuredClone(st);
  const first=wordShelves(st).find(r=>r.fresh.length);
  assert.deepEqual(st,before);
  assert.ok(first.fresh.length);
  placeWords(st,first.fresh,'mastered');
  const next=wordShelves(st).find(r=>r.fresh.length);
  assert.ok(next && next.fresh.every(c=>!first.fresh.includes(c)));
  const all=uniqueCards.slice(0,20);
  const more=load();
  for(const c of all.slice(0,8))recordWord(more,c,'seen');
  for(const [share,n] of [[0,8],[10,7],[25,6]]){
    more.settings.reviewShare=share;
    const batch=selectBatch(more,{cards:all});
    assert.equal(batch.filter(c=>!all.slice(0,8).includes(c)).length,n);
  }
  more.settings.reviewShare=0;
  assert.ok(selectBatch(more,{cards:all},{onlyReview:true}).every(c=>all.slice(0,8).includes(c)));
});

test('an explicit full-sentence correction follows the one changed part inside the requested span',()=>{
  const st=load(), c=card('desde enero');
  const task={type:'full',card:c,row:{answer:c.es,es:'Corro desde enero.',before:'Corro ',after:'.',fr:'Je cours depuis janvier.'}};
  const result=assessTurn(task,'Corro desde mayo.');
  assert.equal(result.uncertain,true);
  const [prep,month]=wordParts(c);
  assert.equal(applyTurn(st,task,unknownAnswer(result)),'miss');
  assert.ok(evidenceFor(st,month).missed);
  assert.equal(evidenceFor(st,prep).context,1);
  assert.equal(task.targetOutcome,'self');
  assert.ok(!st.wordReview[keyFor(c)]);
});

test('bulk placement elsewhere can finish Bronze on entry with no XP, fake days or Silver',()=>{
  const st=load();
  const unit={id:'shared',items:['correr','feliz','hacer','preferir','ir'].map(card)};
  const p=progression(unit,st);
  placeWords(st,p.scope().cards,'mastered');
  assert.equal(p.applyFoundation(),true);
  assert.equal(p.applyFoundation(),false);
  assert.equal(p.info().level,2);
  assert.equal(st.topicProgress.shared.earned,1);
  assert.equal(st.xp,0);
  assert.deepEqual(st.topicProgress.shared.records,{});
  assert.ok(st.topicProgress.shared.stages.every(s=>s.days.length===0));
});

test('the same bilingual card shares placement and earned recall across every mapped unit',()=>{
  const st=load(),pairs=new Map();
  for(const {id} of mapTopics(st)){
    const {topic}=topicEntry(id,st);
    for(const item of topic.items.concat(topic.extraWords || [])){
      const pair=JSON.stringify([item.es,item.fr]);
      if(!pairs.has(pair))pairs.set(pair,new Map());
      pairs.get(pair).set(id,item);
    }
  }
  const shared=[...pairs.values()].filter(group=>group.size>1).map(group=>[...group.values()]);
  assert.ok(shared.length>300);
  for(const [first,...others] of shared){
    for(const item of others)assert.equal(keyFor(item.source || item),keyFor(first.source || first),first.es);
  }
  const words=shared.filter(([item])=>!item.base && !item.contextOnly);
  placeWords(st,words.map(([item])=>item),'known');
  const restored=importData(exportData(st));
  for(const [first,...others] of words){
    for(const item of others){
      assert.equal(placementMark(evidenceFor(restored,item)),'known',item.es);
      assert.equal(wordStrength(restored,item),wordStrength(restored,first),item.es);
      assert.equal(sprintReady(restored,item),false,item.es);
    }
  }
  const body=topicEntry('theme-19',restored).topic.items.find(c=>c.es==='la mano');
  const pharmacy=topicEntry('theme-32',restored).topic.items.find(c=>c.es==='la mano');
  recordWord(restored,pharmacy,'recalled');
  placeWords(restored,[body],'clear');
  assert.equal(placementMark(evidenceFor(restored,pharmacy)),'');
  assert.ok(wordStrength(restored,body)>=70);
  assert.equal(wordStrength(restored,body),wordStrength(restored,pharmacy));
  assert.equal(Object.keys(restored.wordReview).length,1);
});

test('a practice wrapper and its source share bulk changes and undo, while homographs stay separate',()=>{
  const st=load(),wrist=card('la muñeca'),doll={es:'la muñeca',fr:'la poupée'};
  const cue={es:'Me duele la muñeca.',fr:'J’ai mal au poignet.',source:wrist};
  const change=placeWords(st,[cue,wrist],'mastered');
  assert.equal(change.count,1);
  assert.equal(placementMark(evidenceFor(st,wrist)),'mastered');
  assert.equal(wordStrength(st,wrist),100);
  assert.equal(wordStrength(st,doll),0);
  change.undo();
  assert.deepEqual(st.evidence,{});
});
