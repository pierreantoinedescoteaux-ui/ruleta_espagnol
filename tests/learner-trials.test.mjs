import test from 'node:test';
import assert from 'node:assert/strict';
import {load,importData,exportData} from '../js/store.js';
import {uniqueCards} from '../js/catalog.js';
import {lessonBatch} from '../js/word-lesson.js';
import {adaptivePlanner} from '../js/adaptive-review.js';
import {selectBatch} from '../js/guided-pass.js';
import {recordWord,needsMeaning,reviewDate,observe} from '../js/review.js';
import {keyFor} from '../js/stars.js';

const colours=['rojo','amarillo','verde','azul','morado','negro','blanco','rosado','dorado','marrón','anaranjado'].map(es=>uniqueCards.find(c=>c.es===es));
const day=86400000;
const fixed=()=>0.4;
test('repeat trouble rotates across reloads without starving new words or unfinished recall',()=>{
  let st=load();
  const hardest=colours.slice(0,4), pending=colours[4];
  const miss=c=>{recordWord(st,c,'miss');recordWord(st,c,'miss')};
  for(const c of hardest)miss(c);
  recordWord(st,pending,'seen');
  const addressed=new Set();
  for(let i=0;i<4;i++){
    st=importData(exportData(st));
    const batch=lessonBatch(st,colours);
    assert.ok(batch.includes(pending));
    assert.ok(batch.filter(c=>needsMeaning(st,c)).length>=2);
    for(const c of batch.filter(c=>hardest.includes(c))){
      addressed.add(c);
      recordWord(st,c,'miss',Date.now()+(i+1)*60000);
    }
  }
  assert.equal(addressed.size,4);
  assert.deepEqual(new Set(lessonBatch(st,hardest)),new Set(hardest));
});

test('oldest due recall beats a later deadline, and a future probe cannot displace a due card',()=>{
  const st=load(), now=Date.now(), later=colours[0],oldest=colours.at(-1);
  for(const c of colours)recordWord(st,c,'recalled',now-(c===oldest?25:c===later?0:2)*day);
  assert.ok(reviewDate(st,later)>now);
  const planner=adaptivePlanner(st,fixed);
  const drawn=Array.from({length:10},()=>planner.draw(colours,[],4,()=>false).card);
  assert.equal(drawn[0],oldest);
  assert.ok(!drawn.includes(later));
  const guided=selectBatch(st,{cards:colours},{onlyReview:true,random:fixed});
  assert.ok(guided.includes(oldest));
  recordWord(st,later,'miss');
  assert.equal(adaptivePlanner(st,fixed).draw(colours,[],4,()=>false).card,later);
});

test('a successful prompt after help clears the stale miss without awarding early spaced credit',()=>{
  const st=load(),c=colours[0],now=Date.now();
  recordWord(st,c,'help',now);
  const before=reviewDate(st,c);
  recordWord(st,c,'recalled',now+5000);
  const r=st.wordReview[keyFor(c)];
  assert.equal(r.missed,false);
  assert.equal(r.level,0);
  assert.equal(reviewDate(st,c),before);
  observe(st,c,'mastered');
  st.settings.pauseMastered=true;
  assert.equal(reviewDate(st,c),Infinity);
});

test('a struggling first tier does not trap Mots, including when a theme filter is active',async()=>{
  const {wordShelves,shelfPlan}=await import('../js/word-home.js');
  const {placeWords}=await import('../js/memory.js');
  const st=load(),first=wordShelves(st)[0];
  const yo=first.start.find(c=>c.es==='yo');
  placeWords(st,first.start.filter(c=>c!==yo),'mastered');
  recordWord(st,yo,'miss');
  assert.deepEqual(shelfPlan(wordShelves(st),st.settings).pick.pending,[yo]);
  recordWord(st,yo,'miss');
  const rows=wordShelves(st);
  assert.ok(shelfPlan(rows,st.settings).pick.start.length);
  const filtered={wordThemes:[first.id]};
  const local=shelfPlan(rows,filtered).pick;
  assert.equal(local.id,first.id);
  assert.ok(local.start.length);
  placeWords(st,first.words.filter(c=>c!==yo),'mastered');
  const again=wordShelves(st);
  assert.notEqual(shelfPlan(again,st.settings).pick.id,first.id);
  assert.deepEqual(shelfPlan(again,filtered).pick.pending,[yo]);
  recordWord(st,yo,'miss',Date.now()-86400000);
  assert.deepEqual(shelfPlan(wordShelves(st),st.settings).pick.pending,[yo]);
});

test('a custom four-miss policy retains recall and still rotates two-miss repairs',async()=>{
  const {wordLesson}=await import('../js/word-lesson.js');
  const st=load(),group=colours.slice(0,4);
  st.settings.reviewMisses=4;
  for(const c of group){
    recordWord(st,c,'seen');
    recordWord(st,c,'miss');
    recordWord(st,c,'miss');
  }
  const first=lessonBatch(st,colours);
  const l=wordLesson(st,first);
  assert.equal(l.stage(first[0]),'recall');
  assert.equal(first.filter(c=>group.includes(c)).length,1);
  recordWord(st,first[0],'miss',Date.now()+60000);
  assert.notEqual(lessonBatch(st,colours)[0],first[0]);
  recordWord(st,first[0],'miss',Date.now()+60001);
  assert.equal(wordLesson(st,group).stage(first[0]),'quiz');
});
