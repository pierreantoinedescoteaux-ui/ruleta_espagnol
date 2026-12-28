import test from 'node:test';
import assert from 'node:assert/strict';
import { wordLesson, lessonBatch, lessonStage, wordContext } from '../js/word-lesson.js';
import { grade, load, importData, exportData } from '../js/store.js';
import { recordWord, observe, evidenceFor, resting, reviewDate, setDifficult } from '../js/review.js';
import { wordShelves,shelfPlan } from '../js/word-home.js';
import { memorySnapshot, verbVocabulary, placeWords } from '../js/memory.js';
import { keyFor } from '../js/stars.js';
import { applyTurn,assessTurn } from '../js/flow-feedback.js';
import { uniqueCards } from '../js/catalog.js';
import { observeSentence } from '../js/sentence-memory.js';
import { topicEntry } from '../js/topics.js';
import { progression } from '../js/levels.js';
import { newTargets } from '../js/guided-pass.js';
import { goalWord } from '../js/goal-words.js';
const copy=st=>importData(exportData(st));
const one=es=>uniqueCards.find(c=>c.es===es);
const four=['rojo','amarillo','verde','azul'].map(one);
const answer=(st,l,card,text=card.es,assisted=false)=>{
  const stage=l.stage(card);
  const t={card,type:stage==='quiz'?'words':'recall',context:stage==='context'?wordContext(card):null};
  const result=assessTurn(t,text,st);
  const outcome=applyTurn(st,t,result,{assisted});
  l.answer(card,t.targetOutcome || outcome);
};
test('colours stay available after the last choice. Two independent productions precede contextual prompts',()=>{
  let st=load();
  const shelf=st=>shelfPlan(wordShelves(st),{wordThemes:['theme-25']}).pick;
  const all=shelf(st).words,bronze=shelf(st).fresh;
  for(const c of all)recordWord(st,c,'seen');
  st=copy(st);
  assert.equal(shelf(st).fresh.length,0);
  assert.deepEqual(new Set(shelf(st).pending),new Set(bronze));
  const later=copy(st);
  const covered=new Set();
  for(let tier=0;tier<3;tier++){
    const remaining=shelf(later).pending;
    for(const c of remaining){
      assert.ok(!covered.has(c));
      covered.add(c);
    }
    placeWords(later,remaining,'mastered');
  }
  assert.deepEqual(covered,new Set(all));
  const l=wordLesson(st,four);
  for(let i=0;i<2;i++){
    const encountered=new Set();
    for(let j=0;j<4;j++){
      const c=l.next();
      assert.equal(l.stage(c),'recall');
      assert.ok(!encountered.has(c));encountered.add(c);
      answer(st,l,c);
      assert.equal(evidenceFor(st,c).wordRun,i+1);
    }
  }
  while(l.next()){
    const c=l.next();
    assert.equal(l.stage(c),'context');
    answer(st,l,c);
    assert.equal(evidenceFor(st,c).sentenceRun,1);
    assert.ok(resting(copy(st),c));
  }
  assert.ok(st.dayCount<=15);
});
test('a miss returns with spacing. Help, failed checks, skipping and leaving still require retrieval',()=>{
  let st=load();
  const [a,b]=four;
  for(const c of four)observe(st,c,'shown');
  let l=wordLesson(st,four);
  answer(st,l,a,b.es);
  assert.notEqual(l.next(),a);
  answer(st,l,b);
  assert.notEqual(l.next(),a);
  answer(st,l,l.next());
  assert.equal(l.next(),a);
  answer(st,l,a,a.es,true);
  assert.ok(!evidenceFor(st,a).wordRun);
  assert.ok(l.pending().includes(a));
  assert.notEqual(l.next(),a);
  st=copy(st);
  assert.equal(lessonBatch(st,four)[0],a);
  l=wordLesson(st,[a]);
  if(l.stage(a)==='quiz')answer(st,l,a);
  assert.equal(l.stage(a),'recall');
  const attempts=st.dayCount;
  answer(st,l,a);
  assert.equal(l.stage(a),'recall');
  l.skip(a);
  assert.equal(l.next(),undefined);
  assert.equal(lessonStage(copy(st),a),'recall');
  assert.equal(evidenceFor(st,a).wordRun,1);
  assert.equal(st.dayCount,attempts+1);
});
test('a single check made in a preview asks once, a failed check reopens learning, prior mastery stays put',()=>{
  let st=load();
  const [a,b,c,d]=four;
  for(const x of [a,b]){
    observe(st,x,'shown');observe(st,x,'known');evidenceFor(st,x).verify=true;
  }
  placeWords(st,[c],'mastered');
  placeWords(st,[d],'known');
  st=copy(st);
  const l=wordLesson(st,four);
  assert.deepEqual(lessonBatch(st,four),[a,b]);
  assert.equal(l.stage(a),'check');
  answer(st,l,a);
  assert.equal(evidenceFor(st,a).wordRun,1);
  assert.ok(resting(st,a));
  assert.equal(l.stage(a),undefined);
  answer(st,l,b,a.es);
  assert.equal(l.stage(b),'recall');
  assert.ok(!evidenceFor(st,b).known);
  answer(st,l,b);
  assert.equal(l.stage(b),'recall');
  answer(st,l,b);
  assert.equal(evidenceFor(st,b).wordRun,2);
  assert.equal(st.dayCount,4);
});
test('all usable vocabulary can progress even without an example. Verb meaning never grades an ending',t=>{
  const st=load(),verbs=verbVocabulary(st,Date.now(),true);
  const inventory=memorySnapshot(st).inventory.map(r=>r.card).filter(goalWord);
  let examples=0,verbsInContext=0;
  for(const card of inventory){
    const profile=load();
    observe(profile,card,'shown');
    for(let n=0;n<4 && lessonStage(profile,card);n++){
      const lesson=wordLesson(profile,[card]);
      assert.equal(lesson.next(),card);
      answer(profile,lesson,card);
      assert.equal(lesson.next(),undefined);
    }
    assert.ok(evidenceFor(profile,card).wordRun>=2,card.es);
    assert.equal(lessonStage(profile,card),undefined,card.es);
    const context=wordContext(card);
    if(context){
      assert.ok(context.translation && context.example);
      assert.ok(context.infinitive || context.gap.includes('___'));
      examples++;
    }
  }
  for(const c of verbs){
    observe(st,c,'shown');
    let n=0;
    while(lessonStage(st,c)){
      const l=wordLesson(st,[c]);
      assert.ok(++n<=4,c.es);
      if(l.stage(c)==='context')verbsInContext++;
      answer(st,l,c);
    }
    assert.ok(evidenceFor(st,c).wordRun>=2,c.es);
  }
  assert.deepEqual(st.items,{});
  assert.ok(verbs.length>=168);
  // Imported verbs may not have a reviewed example.
  assert.ok(verbsInContext>=168);
  assert.ok(examples>100);
  t.diagnostic([inventory.length,examples,verbs.length,verbsInContext].join(' / '));
});
test('the session cap ends a round without losing its unfinished work, and repeated misses never make an infinite round',()=>{
  const st=load();
  st.settings.spins=5;
  for(const c of four)observe(st,c,'shown');
  const l=wordLesson(st,four);
  while(l.next())answer(st,l,l.next());
  assert.equal(st.dayCount,5);
  assert.equal(l.pending().length,4);
  const cards=lessonBatch(copy(st),four);
  const weak=wordLesson(st,cards);
  const card=weak.next();
  answer(st,weak,card,'ojalá');
  answer(st,weak,card,'ojalá');
  assert.ok(weak.pending().includes(card));
  assert.equal(weak.stage(card),undefined);
  assert.equal(st.wordReview[keyFor(card)].errors,2);
});

test('recall targets survive backup, validate independently and keep zero for either check',()=>{
  const read=({settings:s})=>[s.recallNew,s.recallKnown,s.recallMastered];
  const st=load();
  assert.deepEqual(read(st),[2,1,0]);
  Object.assign(st.settings,{recallNew:3,recallKnown:0,recallMastered:2});
  assert.deepEqual(read(copy(st)),[3,0,2]);
  Object.assign(st.settings,{recallNew:0,recallKnown:1.5,recallMastered:4});
  assert.deepEqual(read(copy(st)),[2,1,0]);
  for(const k of ['recallNew','recallKnown','recallMastered'])delete st.settings[k];
  assert.deepEqual(read(copy(st)),[2,1,0]);
});
test('all three preview targets use independent production for words, personal entries and infinitives',()=>{
  for(const c of [four[0],{es:'el termo',fr:'la gourde'},verbVocabulary(load(),Date.now(),true)[0]]){
    for(const mark of [null,'known','mastered']){
      for(let count=mark?0:1;count<=3;count++){
        let st=load();
        st.settings[!mark?'recallNew':mark==='known'?'recallKnown':'recallMastered']=count;
        observe(st,c,'shown');
        if(mark){
          observe(st,c,mark);
          if(count)evidenceFor(st,c).verify=true;
        }
        const due=evidenceFor(st,c).knownDue;
        const context=!!(!mark && count<3 && wordContext(c));
        const round=wordLesson(st,[c]);
        assert.equal(round.length(),count+Number(!mark)+Number(context));
        if(!mark)answer(st,round,c);
        for(let i=0;i<count;i++){
          st=copy(st);
          const l=wordLesson(st,[c]);
          assert.equal(l.stage(c),mark?'check':'recall');
          assert.equal(l.length(),count-i+Number(context));
          answer(st,l,c);
        }
        assert.equal(lessonStage(st,c),context?'context':undefined);
        assert.equal(evidenceFor(st,c).knownDue,due);
        assert.ok(!evidenceFor(st,c).verify);
        assert.equal(evidenceFor(st,c).wordRun||0,count);
        assert.equal(st.dayCount,count+Number(!mark));
      }
    }
  }
});
test('a marked word can be produced in a sentence, but help never passes verification and misses reopen it',()=>{
  const st=load(),a=four[0];
  st.settings.recallMastered=2;
  function mark(){
    observe(st,a,'mastered');
    evidenceFor(st,a).verify=true;
  }
  mark();
  recordWord(st,a,'guided');
  assert.equal(wordLesson(st,[a]).length(),2);
  recordWord(st,a,'recalled',Date.now(),true);
  assert.equal(wordLesson(st,[a]).length(),1);
  recordWord(st,a,'miss');
  assert.equal(lessonStage(st,a),'repair');
  assert.ok(!evidenceFor(st,a).known && !evidenceFor(st,a).verify && !evidenceFor(st,a).mastered);
  mark();
  recordWord(st,a,'recalled',Date.now(),true);
  recordWord(st,a,'recalled');
  assert.equal(lessonStage(st,a),undefined);
  assert.ok(!evidenceFor(st,a).verify);
});

test('hearing an infinitive in a sentence cannot remove it from Sens des verbes',()=>{
  const st=load(),now=Date.now();
  const learn=profile=>verbVocabulary(profile,now,true);
  const keys=cards=>new Set(cards.map(keyFor));
  const baseline=keys(learn(st));
  for(const line of ['Me gusta correr.', 'Voy a llegar mañana.', 'Necesito comer y beber algo.',
    'Quiero comprar una botella de agua.'])observeSentence(st,line);
  const reopened=copy(st), pool=keys(learn(reopened));
  for(const es of ['correr','llegar','comer','beber','comprar']){
    const card=one(es);
    assert.ok(evidenceFor(reopened,card).incidental);
    assert.equal(lessonStage(reopened,card),'new');
    assert.deepEqual(newTargets(reopened,[card]),[card]);
    assert.ok(pool.has(keyFor(card)),es);
  }
  assert.deepEqual(pool,baseline);
  assert.deepEqual(reopened.wordReview,{});
  assert.deepEqual(reopened.items,{});
  // Exhaust the synthetic profile. The same rule applies to the full
  // inventory rather than a whitelist of verbs from these examples.
  for(const c of learn(load()))observe(st,c,'mention');
  assert.deepEqual(keys(learn(copy(st))),baseline);
});

test('a form-only record still needs a lexical lesson. Its grade is preserved through repair and graduation',()=>{
  const st=load(),now=Date.now(),c=one('correr'),key=keyFor(c);
  grade(st,'correr|pres|0',3);
  const forms=structuredClone(st.items);
  const eligible=()=>verbVocabulary(copy(st),now,true).some(c=>keyFor(c)===key);
  assert.ok(eligible());
  assert.equal(lessonStage(st,c),'new');
  observe(st,c,'shown');
  recordWord(st,c,'seen',now);
  assert.ok(eligible());
  assert.equal(lessonStage(st,c),'recall');
  recordWord(st,c,'miss',now);
  assert.equal(lessonStage(st,c),'repair');
  assert.ok(eligible());
  for(let i=0;i<2;i++)recordWord(st,c,'recalled',now);
  if(lessonStage(st,c)==='context')recordWord(st,c,'recalled',now,true);
  assert.equal(eligible(),false);
  assert.deepEqual(st.items,forms);
});

test('a delayed difficulty flag on an unintroduced item cannot advertise an empty lesson',()=>{
  const st=load(),now=Date.now(),[c,other]=['beber','llegar'].map(one);
  setDifficult(st,c,true,now);
  assert.equal(lessonStage(st,c,now),undefined);
  assert.deepEqual(newTargets(st,[c,other]),[other]);
  const has=(when)=>verbVocabulary(st,when,true).some(v=>keyFor(v)===keyFor(c));
  const due=reviewDate(st,c);
  assert.equal(has(due-1),false);
  assert.equal(has(due),true);
  placeWords(st,[c],'retired',now);
  assert.equal(has(due),false);
  assert.deepEqual(newTargets(st,[c]),[]);
});

test('older production records still protect a learned meaning until a new miss',()=>{
  const st=load(),progress=progression(topicEntry('theme-34',st).topic,st);
  const c=progress.scope().cards.find(c=>c.es==='nacer');
  progress.place(c,true);
  const edited={id:'mine-1',es:'saludar',fr:'saluer'};
  st.flowSkills['full|mine-1']={right:1,miss:0,help:0,self:0};
  assert.deepEqual(newTargets(st,[edited]),[edited]);
  const older=one('beber');
  st.flowSkills['recall|'+keyFor(older)]={right:1,miss:0,help:0,self:0};
  const profile=copy(st);
  const has=card=>verbVocabulary(profile,Date.now(),true).some(v=>keyFor(v)===keyFor(card));
  for(const card of [c,older]){
    assert.equal(has(card),false);
    assert.deepEqual(newTargets(profile,[card]),[]);
    recordWord(profile,card,'miss');
    assert.equal(lessonStage(profile,card),'repair');
    assert.ok(has(card));
  }
});
