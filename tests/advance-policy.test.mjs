import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceClock, advanceDelay, canAdvance } from '../js/advance.js';
import { afterIntro } from '../js/introduce.js';
import { makePass, showStudyPage } from '../js/guided-pass.js';
import { load } from '../js/store.js';

test('one delay covers feedback, introductions, fast practice and changes of activity',()=>{
  assert.equal(advanceDelay(),3);
  for(const advance of ['','normal','spoken','study','round']){
    assert.equal(advanceDelay(0,{advance,studySize:'4',expressRate:'4'}),0);
    assert.equal(advanceDelay('0',{advance}),0);
  }
  for(const seconds of [2,3,5,8,12]){
    assert.equal(advanceDelay(seconds,{advance:'normal'}),seconds);
    assert.equal(advanceDelay(seconds,{advance:'off'}),0);
    assert.equal(advanceDelay(seconds,{advance:'round'}),Math.min(5,Math.max(3,seconds)));
    assert.equal(advanceDelay(seconds,{expressRate:'4'}),seconds/4);
    for(const size of [1,2,3,4]){
      assert.equal(advanceDelay(seconds,{advance:'study',studySize:String(size),expressRate:'4'}),seconds+1+size);
    }
  }
});

test('reading, listening and pause hold the remaining study time',()=>{
  const tick=advanceClock(), delay=advanceDelay(undefined,{advance:'study'});
  tick(0,delay,false);
  assert.equal(tick(2000,delay,false).fraction,.6);
  assert.equal(tick(2001,delay,true).due,false);
  assert.equal(tick(60000,delay,false).fraction,.6);
  assert.equal(tick(62999,delay,false).due,false);
  assert.equal(tick(63000,delay,false).due,true);
});

test('a completed correction can advance, a decision or an unfinished retry must wait',()=>{
  let active='';
  const dialog={querySelector:selector=>active && selector.includes(active)};
  const button={
    textContent:'Continuer',dataset:{advance:'normal'},
    hasAttribute:()=>true,closest:selector=>selector.includes('[hidden]')?null:dialog
  };
  for(active of ['.part-practice input:enabled','.flow-decide','.sprint-study','.round-result']){
    assert.equal(canAdvance(button),false,active);
  }
  active='';
  assert.ok(canAdvance(button));
  assert.equal(canAdvance({...button,form:{},type:'submit'}),false);
  for(const advance of ['off','unknown'])assert.equal(canAdvance({...button,dataset:{advance}}),false);
});

function elements(t){
  const createElement=tag=>({
    tag,dataset:{},children:[],classList:{add(){},remove(){}},setAttribute(){},
    append(...items){this.children.push(...items)},
    remove(){this.removed=true}
  });
  globalThis.document={createElement};
  globalThis.window={};
  t.after(()=>{delete globalThis.document;delete globalThis.window});
  return createElement;
}

test('recognition and recall remove the model before opening a single unanswered turn',t=>{
  const make=elements(t);
  for(const recall of [false,true]){
    const cue=make('div'),choices=make('div');
    let ready,opened=0;
    cue.after=button=>{ready=button};
    afterIntro({querySelector:()=>cue},choices,()=>{
      assert.ok(cue.removed && ready.removed);
      assert.equal(choices.hidden,false);
      opened++;
    },recall);
    assert.ok(choices.hidden);
    assert.equal(opened,0);
    assert.equal(ready.type,'button');
    assert.equal(ready.textContent,recall?'De mémoire':'À toi');
    assert.equal(advanceDelay(3,ready.dataset),5);
    ready.onclick();
    assert.equal(opened,1);
  }
});

test('a longer study timer counts displayed meanings only, grants no answers or recall',t=>{
  const make=elements(t);
  const cards=['azul','rojo','verde','negro','blanco'].map((es,i)=>({es,fr:['bleu','rouge','vert','noir','blanc'][i]}));
  for(const count of [1,3,5]){
    const st=load(),host=make('div'),pass=makePass('recall',cards.slice(0,count),1);
    let turns=0;
    assert.ok(showStudyPage(host,pass,st,()=>{},()=>{turns++}));
    const next=host.children[0].children.at(-1).children[0];
    assert.equal(advanceDelay(3,next.dataset),4+Math.min(count,4));
    assert.equal(turns,0);
    next.onclick();
    assert.equal(turns,1);
    assert.equal(pass.cursor,0);
    assert.equal(pass.assisted.size,Math.min(count,4));
    assert.deepEqual(st.wordReview,{});
  }
});
