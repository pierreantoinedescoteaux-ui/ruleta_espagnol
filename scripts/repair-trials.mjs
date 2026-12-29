// Synthetic fixed decks only. Run separately from the app to pin time and RNG.
// Create each input once with learner-trials.mjs --save-deck. The first four
// meanings are followed into the delayed review queue, even after graduation.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {load,importData,exportData} from '../js/store.js';
import {keyFor} from '../js/stars.js';
import {wordShelves} from '../js/word-home.js';
import {applyTurn,assessTurn} from '../js/flow-feedback.js';
import {lessonStage,wordLesson,lessonBatch,wordContext} from '../js/word-lesson.js';
import {evidenceFor,recordWord,observe,productions,lessonRecalls,needsMeaning,dueWords,reviewDate} from '../js/review.js';
import {placeWords} from '../js/memory.js';
import {adaptivePlanner} from '../js/adaptive-review.js';
import {expressRate} from '../js/guided-pass.js';
import {mixes} from '../js/learning-policy.js';

const epoch=Date.UTC(2026,1,1,12),day=86400000;
process.env.TZ='UTC';
let now=epoch,seed;
Date.now=()=>now;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const key=c=>keyFor(c.source || c);
const stock=new Map(wordShelves(load()).flatMap(r=>r.words.map(c=>[key(c),c])));
const [file,initial='47',mix='balanced',recalls='2']=process.argv.slice(2);
const cards=JSON.parse(readFileSync(file)).map(k=>{assert.ok(stock.has(k),k);return stock.get(k)});
assert.equal(cards.length,256);
assert.equal(new Set(cards.map(key)).size,256);
assert.ok(Object.hasOwn(mixes,mix));
assert.ok(['1','2','3'].includes(recalls));
assert.ok(Number.isSafeInteger(Number(initial)));
const hard=cards.slice(0,4),protectedWords=cards.slice(-8);

function trial(policy){
  seed=Number(initial);
  now=epoch;
  let st=load();
  Object.assign(st.settings,mixes[mix],{spins:15,recallNew:Number(recalls)});
  placeWords(st,protectedWords,'retired');
  // The learner leaves just after the second production, before a sentence.
  // These initial conditions do not contribute to the measured prompt count.
  if(policy==='lapse')for(const c of hard){
    recordWord(st,c,'seen',epoch-day);
    recordWord(st,c,'recalled',epoch-day);
    recordWord(st,c,'recalled',epoch-day+30000);
    assert.ok(reviewDate(st,c)<=epoch);
  }
  const s={policy,mix,recalls,turns:0,choices:0,context:0,misses:0,assisted:0,unaided:0,
    afterGoal:0,delayedDue:0,onTime:0,onTimeRecall:0,longestWait:0,hardTurns:0,sameSessionRepair:0};
  const reached=new Set(),misses=new Map(),waiting=new Map(),delayed=new Set();
  for(let i=0;i<60;i++){
    now=epoch+(i+(policy==='absence' && i>0 ? 14:0))*day;
    const start=s.turns,failed=new Set();
    let rate=1;
    function answer(c,stage){
      const quiz=stage==='quiz',context=stage==='context';
      const t={type:quiz?'words':'recall',card:c,context:context?wordContext(c):undefined};
      assert.ok(!protectedWords.includes(c));
      if(waiting.has(c)){
        if(waiting.get(c)===i){
          s.onTime++;
          if(!quiz)s.onTimeRecall++;
        }
        waiting.delete(c);
        if(!quiz)delayed.add(c);
      }
      const n=misses.get(c)||0;
      const special=hard.includes(c) && !quiz;
      const miss=special && (policy==='lapse' ? n===0 : policy!=='lookup' && n<2);
      const helped=special && policy==='lookup' && !n;
      if(helped)t.helped=new Set([key(c)]);
      const before=productions(evidenceFor(st,c));
      if(stage==='recall' && before>=lessonRecalls(st.settings).recallNew)s.afterGoal++;
      const result=assessTurn(t,miss?'respuesta equivocada':c.es,st);
      const outcome=applyTurn(st,t,result);
      if(quiz || helped)assert.equal(productions(evidenceFor(st,c)),before);
      if(miss || helped){
        assert.equal(outcome,miss?'miss':'help');
        misses.set(c,n+1);
        failed.add(c);
        if(miss)s.misses++;
        else s.assisted++;
      }else if(quiz)s.choices++;
      else{
        assert.equal(outcome,'right');
        reached.add(key(c));
        if(failed.delete(c))s.sameSessionRepair++;
        if(context)s.context++;
        s.unaided++;
      }
      if(hard.includes(c))s.hardTurns++;
      rate=expressRate(rate,outcome==='right');
      now+=6000;
      s.turns++;
      return t.targetOutcome || outcome;
    }
    // Check the four focus meanings only when due, before continuing discovery.
    // A missed word may be reviewed in this batch, but no same-day retry can
    // become the next delayed check. The full backlog uses learner-trials.mjs.
    const due=dueWords(st,hard);
    const review=adaptivePlanner(st);
    for(const c of due)if(!waiting.has(c)){
      waiting.set(c,i);
      s.delayedDue++;
    }
    for(let j=0;j<due.length;j++){
      const {card,type}=review.draw(due,[],4,()=>false);
      review.record(card,answer(card,type==='words'?'quiz':'review'));
    }
    const batch=lessonBatch(st,cards);
    const lesson=wordLesson(st,batch,{reserve:cards,pace:()=>Math.min(10,4*rate),
      history:{cap:15-(s.turns-start)}});
    for(let c;c=lesson.next();){
      const fresh=lesson.cards.filter(c=>needsMeaning(st,c));
      if(fresh.length){
        for(const c of fresh)observe(st,c,'shown');
        continue;
      }
      lesson.answer(c,answer(c,lesson.stage(c)));
    }
    assert.ok(s.turns-start<=15);
    for(const [c,from] of waiting){
      if(!dueWords(st,[c]).length)waiting.delete(c);
      else s.longestWait=Math.max(s.longestWait,i+1-from);
    }
    if(i===14)s.by15={turns:s.turns,distinct:reached.size};
    st=importData(exportData(st));
  }
  const complete=cards.filter(c=>reached.has(key(c)) && productions(evidenceFor(st,c))>=Number(recalls));
  const shortfalls=cards.filter(c=>reached.has(key(c)) && !lessonStage(st,c) &&
    evidenceFor(st,c).recognized && !complete.includes(c));
  assert.equal(s.turns,s.choices+s.misses+s.assisted+s.unaided);
  return {...s,completed:complete.length,shortfalls:shortfalls.length,
    distinct:reached.size,per100:+(100*reached.size/s.turns).toFixed(2),
    focusProduced:hard.filter(c=>reached.has(key(c))).length,focusDelayed:delayed.size};
}
console.log(JSON.stringify(['recovery','lookup','lapse','absence'].map(trial),null,2));
