import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../checker/read.js';
import data from '../js/stage-situations.js';
import {transferPath} from '../js/transfer-path.js';
import {load,exportData,importData} from '../js/store.js';
import {recordReply,verdict} from '../js/transfer-result.js';

const path=transferPath({...data,read});
const turns=data.situations.flatMap(s=>s.turns);
const byId=id=>turns.find(t=>t.id===id);
const copy=st=>importData(exportData(st));

test('authored replies and labelled mistakes cross the live checker boundary',()=>{
  const counts={models:0,complete:0,partial:0,errors:0,changed:0};
  for(const turn of turns){
    const check=text=>verdict(turn,read(turn,text));
    const ungraded=(r,partial)=>{
      assert.equal(r.message,'changed',turn.id);
      assert.equal(r.partial,partial,turn.id);
      assert(turn.tests.every(k=>r.skills[k]==='check'),turn.id);
      const st=load(),before=JSON.stringify(st);
      assert.deepEqual(recordReply(st,turn,r),[],turn.id);
      assert.equal(JSON.stringify(st),before,turn.id);
    };
    for(const a of turn.changed||[]){
      ungraded(check(a.es),false);
      counts.changed++;
    }
    const model=check(turn.model);
    assert.equal(model.message,'met',turn.id);
    assert.deepEqual(Object.keys(model.skills),turn.tests,turn.id);
    assert(turn.tests.every(k=>model.skills[k]==='ok'),turn.id);
    counts.models++;
    for(const answer of turn.alternatives){
      const r=check(answer.es);
      if(answer.partial){
        ungraded(r,true);
        counts.partial++;
      }else{
        assert.equal(r.message,'met',turn.id);
        assert(!Object.values(r.skills).includes('miss'),turn.id);
        for(const k of answer.avoids)assert.notEqual(r.skills[k],'ok',turn.id);
        counts.complete++;
      }
    }
    for(const error of turn.mistakes){
      const r=check(error.es);
      assert(r.errors.length,turn.id);
      if(turn.tests.includes(error.skill))assert.equal(r.skills[error.skill],'miss',turn.id);
      counts.errors++;
    }
    for(const a of turn.uncertain)assert.equal(check(a.es).message,'unknown');
    for(const opt of turn.choices||[])assert.deepEqual(check(opt).help,turn.tests);
  }
  assert.deepEqual(counts,{models:57,complete:1361,partial:251,errors:131,changed:272});
});

test('all six linked scenes can finish, delayed turns are gated and change topic',()=>{
  const st=load(),day='2026-05-11',seen=new Set();
  const teaching=data.situations.filter(s=>!s.held);
  const held=new Set(data.situations.filter(s=>s.held).flatMap(s=>s.turns.map(t=>t.id)));
  assert.equal(held.size,25);
  assert.equal(teaching.length,6);
  for(let i=0;i<150;i++){
    const t=path.next(st,day);
    if(!t)break;
    assert(!held.has(t.id),t.id);
    assert(!seen.has(t.id),t.id);
    seen.add(t.id);
    const before=new Set(st.settings.transferStep?.due.map(d=>d.id));
    const result=path.submit(st,t,t.model,[],day);
    assert.equal(result.message,'met',t.id);
    if(t.follow)assert.equal(path.next(st,day).id,t.follow);
    for(const d of st.settings.transferStep.due){
      assert(held.has(d.id));
      if(!before.has(d.id))assert.notEqual(t.topic,data.situations.find(s=>s.turns[0].id===d.id).topic);
    }
  }
  assert.equal(teaching.flatMap(s=>s.turns).filter(t=>seen.has(t.id)).length,32);
  assert(!path.next(st,'2026-05-12')?.held);
  const restored=copy(st),later=path.next(restored,'2026-05-13');
  assert(later.held);
  path.submit(restored,later,later.model,[],'2026-05-13');
  assert(!restored.settings.transferStep.due.some(d=>d.id===later.id));
});

test('a mistake takes a short detour and returns to the exact next partner turn',()=>{
  const st=load();
  const intro=path.next(st);
  path.submit(st,intro,'rápidamente');
  const run=path.next(st);
  assert.equal(run.id,'run-mente-1');
  const answer=path.submit(st,run,'Quiero empezar lentomente');
  assert.equal(answer.errors[0].right,'lentamente');
  assert(st.ruleProgress.uses.mente.weak);
  const fix=path.next(st);
  assert(fix.repair && fix.focus!=='lentamente');
  path.submit(st,fix,fix.item.answer,['mente']);
  const saved=copy(st);
  const next=path.next(saved);
  assert.equal(next.id,'run-endings-1');
  const r=path.submit(saved,next,next.model);
  assert.deepEqual(r.help,next.tests);
  assert(saved.items['descansar|pres|2'].supported);
  assert(!Object.keys(saved.ruleProgress.uses).some(k=>k.startsWith('ending-')));
  assert.equal(path.next(saved).id,'run-endings-2');
});

test('partial reply can be completed without revealing the answer or writing evidence first',()=>{
  const st=load();
  st.settings.transferStep={resume:'run-mente-2'};
  const t=path.next(st),before=structuredClone(st);
  const r=path.submit(st,t,'Desde enero');
  assert(r.partial);
  assert.deepEqual(st,before);
  assert.equal(path.submit(st,t,t.model).message,'met');
  assert.equal(t.introduce,true);
  assert.equal(st.ruleProgress.uses.mente.solo,0);
  assert.equal(st.ruleProgress.uses.mente.guided,1);
});

test('facts, avoidance, exceptions and multiple verbs use independent evidence',()=>{
  const st=load(),q=byId('run-mente-1');
  for(const text of ['No quiero empezar lentamente','Quiero empezar despacio']){
    const r=verdict(q,read(q,text));
    assert.deepEqual(recordReply(st,q,r),[]);
  }
  for(const t of turns.filter(t=>t.limit)){
    const r=verdict(t,read(t,t.mistakes[0].es));
    assert(r.errors.length);
    assert.deepEqual(recordReply(st,t,r),[]);
  }
  const verbs=byId('mkt-endings-1');
  const out=verdict(verbs,read(verbs,verbs.model,{help:[verbs.tests[1]]}));
  assert.equal(recordReply(st,verbs,out).length,2);
  assert.equal(st.items['cortar|pres|0'].g,3);
  assert(st.items['preparar|pres|1'].supported);
  assert.equal(st.dayCount,1);
  assert(!st.ruleProgress.uses);
});

test('transfer keeps a paused goal, a private transcript and the exact next turn',()=>{
  const st=load();
  const goal={kind:'topic',id:'run',mode:'words'};
  st.settings.lastGoal=goal;
  st.settings.transferStep={resume:'run-mente-1'};
  const t=path.next(st);
  const reply='Quiero empezar despacio';
  path.submit(st,t,reply);
  assert.deepEqual(st.settings.lastGoal,goal);
  const next=path.next(st);
  assert.equal(next.id,'run-endings-1');
  assert.equal(next.lines[0].text,reply);
  assert.equal(next.lines[0].met,true);
  assert(!exportData(st).includes(reply));
  assert.equal(path.next(copy(st)).lines[0].text,undefined);
});

test('independent regular endings inform other verbs without awarding a new grade',()=>{
  const st=load(),day='2026-12-31';
  st.items['abrir|pres|1']={g:3,recallDays:[day]};
  const seen=[];
  for(let i=0;i<100;i++){
    const step=path.next(st,day);
    if(!step)break;
    if(step.item && step.verb)seen.push(step.key);
    path.submit(st,step,step.model,[],day);
  }
  assert(!seen.includes('ending-ir-pres-1'));
  assert(!seen.includes('ending-er-pres-1'));
  assert(!st.items['comer|pres|1']);
  assert(!st.ruleProgress.uses['ending-ir-pres-1']);
  assert(!path.next(st,day));
  // Check the post-story scheduler too, where isolated forms remain eligible.
  for(let i=0;i<2;i++){
    const step=path.next(st,'2027-01-01');
    if(!step)break;
    assert(!['ending-ir-pres-1','ending-er-pres-1'].includes(step.key));
    path.submit(st,step,step.model,[],'2027-01-01');
  }
  assert(!path.next(st,'2027-01-01'));
});

test('partial answers have a specific missing fact, unrelated replies do not',()=>{
  for(const [text,partial] of [['Corro desde enero',true],['¿Vamos al mirador?',false],['hola',false],['qwerty',false]]){
    const st=load();
    st.settings.transferStep={resume:'run-mente-2'};
    const r=path.submit(st,path.next(st),text);
    assert.equal(r.partial,partial,text);
    if(partial)assert.equal(r.facts[0].right,'regularmente');
    else assert.equal(r.message,'unknown');
    assert.deepEqual(r.written,[]);
  }
});

test('repeated mistakes still reach connected dialogue and do not leave an endless gap queue',()=>{
  const st=load();
  let conversations=0;
  for(let d=1;d<=7;d++){
    const day='2026-03-0'+d;
    for(let i=0;i<25;i++){
      const t=path.next(st,day);
      if(!t)break;
      if(!t.item)conversations++;
      path.submit(st,t,t.item?'fallo':t.mistakes[0]?.es || t.model,[],day);
    }
  }
  assert(conversations>=32);
  assert.equal(st.settings.transferStep.started.length,6);
  assert(!path.next(st,'2026-03-07'));
});

test('teaching on screen guides the first answer but not later independent production',()=>{
  const st=load();
  const intro=path.next(st);
  assert(intro.teach);
  path.submit(st,intro,'rápidamente');
  const row=st.ruleProgress.uses.mente;
  assert.equal(row.guided,1);
  assert.equal(row.solo,0);
  const next=path.next(st);
  assert(!next.teach && !next.introduce);
  path.submit(st,next,next.model);
  assert.equal(st.ruleProgress.uses.mente.solo,1);
  assert.equal(st.ruleProgress.uses.mente.guided,1);
});

test('Continue crosses topics before repeating and excludes the just-finished dialogue',async()=>{
  const {nextContextScenario,startScenario,finishScenario}=await import('../js/scenario-progress.js');
  const rows=['Au marché','Dans les transports','Autre'].map((title,i)=>({
    title,id:String(i),defs:Array.from({length:4},(_,j)=>({id:'dialogue-'+i+'-'+j,level:j+1}))
  }));
  const seen=new Set();
  let st=load();
  for(let i=0;i<25;i++){
    const pick=nextContextScenario(st,rows);
    const def=rows[pick.topic].defs.find(d=>d.id===pick.dialogue);
    assert.notEqual(def.id,st.settings.lastContextDialogue);
    if(seen.size<12)assert(!seen.has(def.id));
    startScenario(st,def,{});
    finishScenario(st,def,'help');
    st.settings.lastContextDialogue=def.id;
    seen.add(def.id);
    st=copy(st);
  }
  assert.equal(seen.size,12);
});
