import test from 'node:test';
import assert from 'node:assert/strict';
import { advancePath, rememberPathAttempt, pathMatch, pathSolution, pathState, pathTask, progressAt, stops } from '../js/path.js';
import { exportData, importData, load } from '../js/store.js';
import { readingGloss } from '../js/gloss.js';
import { evidenceFor, sprintReady } from '../js/review.js';
import { suggestions } from '../js/search-index.js';

test('the guided route is discoverable, every reply recombines supported chunks and has local lookup',()=>{
  assert.equal(suggestions('parcours guidé')[0].kind,'path');
  for(const [pos,stop] of stops.entries()){
    const independent=new Set();
    for(let cycle=0;cycle<3;cycle++){
      const turns=[0,1,2].map(t=>pathTask(pos,t,cycle));
      const [model,second,transfer]=turns;
      assert.equal(new Set(turns.map(t=>t.es)).size,3);
      assert.equal(new Set(turns.map(t=>t.fr)).size,3);
      independent.add(transfer.es);
      for(const part of transfer.bits)assert.ok([...model.bits,...second.bits].includes(part),part);
      for(const task of turns){
        assert.ok(task.cards.every(c=>c?.fr && c?.es));
        assert.ok(pathMatch(task,task.bits.join(' ')));
        assert.ok(pathMatch(task,task.es.toLowerCase()));
        assert.ok(!pathMatch(task,task.bits.slice(1).join(' ')));
        for(const line of [stop.prompt[0],task.es]){
          for(const m of line.matchAll(/\p{L}+/gu)){
            assert.ok(readingGloss({word:m[0],before:line.slice(0,m.index),after:line.slice(m.index+m[0].length)}).lines.length,m[0]);
          }
        }
      }
    }
    assert.equal(independent.size,3);
  }
});

test('detours, export and reopening keep each stop separate from the other study goals',()=>{
  let st=load();
  st.settings.lastGoal={kind:'roulette'};
  advancePath(st,0,0,0,false);
  advancePath(st,3,0,0,false);
  st=importData(exportData(st));
  assert.equal(pathState(st).pos,3);
  assert.equal(progressAt(st,0).turn,1);
  assert.equal(progressAt(st,3).turn,1);
  advancePath(st,3,1,0,false);
  const result=advancePath(st,3,2,0,false);
  assert.equal(result.next,0);
  assert.equal(pathState(st).turn,1);
  assert.deepEqual(st.settings.lastGoal,{kind:'roulette'});
  assert.equal(progressAt(st,3).solo,false);
  assert.equal(st.course,0);
  assert.equal(st.xp,8);
  st.settings.caliRoute={id:'old-branch',steps:{meet:{cycle:'oops',turn:8}}};
  assert.equal(pathState(st).pos,0);
  assert.equal(pathState(st).turn,0);
  assert.equal(pathState(st).cycle,0);
});

test('assisted completion never promotes a card and a later production uses shared memory',()=>{
  const st=load(),card=pathTask(1,2).cards[0];
  for(const t of [0,1,2])advancePath(st,1,t,0,false);
  assert.equal(evidenceFor(st,card).assisted,true);
  assert.equal(sprintReady(st,card),false);
  advancePath(st,1,2,1,true);
  assert.equal(sprintReady(st,card),true);
  assert.equal(progressAt(st,1).solo,true);
  const entry=pathTask(1,2);
  assert.equal(pathMatch(entry,'Quieres correr por el parque el sabado',true),true);
  assert.equal(pathMatch(entry,'Quieres correr por el parque el sabado'),false);
  assert.equal(pathMatch(entry,'Quiero correr por el parque el sábado',true),false);
});

test('every turn can start with independent production, even after a guided turn',()=>{
  for(const pos of stops.keys()){
    let st=load();
    st.settings.lastGoal={kind:'roulette'};
    const card=pathTask(pos,0).cards[0];
    const first=advancePath(st,pos,0,0,true);
    assert.equal(first.xp,5);
    assert.equal(sprintReady(st,card),true);
    assert.equal(pathState(st).turn,1);
    assert.equal(pathState(st).done,false);
    rememberPathAttempt(st,pos,true);
    st=importData(exportData(st));
    assert.equal(pathState(st).helped,true);
    assert.equal(advancePath(st,pos,1,0,true).xp,2);
    assert.equal(pathState(st).helped,false);
    assert.equal(advancePath(st,pos,2,0,true).xp,5);
    assert.equal(progressAt(st,pos).done,true);
    assert.equal(progressAt(st,pos).solo,true);
    assert.deepEqual(st.settings.lastGoal,{kind:'roulette'});
  }
});

test('correction or support before the first success bookmarks this prompt alone',()=>{
  let st=load();
  advancePath(st,0,0,0,false);
  rememberPathAttempt(st,1,true);
  st=importData(exportData(st));
  assert.equal(pathState(st).pos,1);
  assert.equal(pathState(st).turn,0);
  assert.equal(progressAt(st,0).turn,1);
  assert.equal(progressAt(st,0).helped,false);
  assert.equal(advancePath(st,1,0,0,true).solo,false);
  assert.equal(sprintReady(st,pathTask(1,0).cards[0]),false);
  assert.equal(advancePath(st,1,1,0,true).solo,true);
  assert.equal(sprintReady(st,pathTask(1,1).cards[0]),true);
});

test('a partial answer resumes the chosen stop without spending the independent attempt',()=>{
  const st=load();
  assert.equal(rememberPathAttempt(st,2),true);
  assert.equal(rememberPathAttempt(st,2),false);
  const resumed=importData(exportData(st));
  assert.equal(pathState(resumed).pos,2);
  assert.equal(pathState(resumed).turn,0);
  assert.equal(pathState(resumed).helped,false);
  assert.equal(advancePath(resumed,2,0,0,true).solo,true);
});

test('reviewed word orders preserve the requested person, place, day and time',()=>{
  const invite=pathTask(1,2),time=pathTask(2,2);
  for(const line of ['¿Quieres correr el sábado por el parque?', 'El sábado, ¿quieres correr por el parque?',
    '¿Quieres ir a correr por el parque el sábado?', '¿Tú quieres correr el sábado por el parque?']){
    assert.equal(pathSolution(invite,line.toLowerCase()),line);
  }
  for(const line of ['Nos vemos cerca del puente a la una.', 'Nos encontramos a la una cerca del puente.',
    'A la una nos vemos cerca del puente.', 'Cerca del puente nos vemos a la una.']){
    assert.equal(pathSolution(time,line),line);
  }
  for(const line of ['¿Quiero correr el sábado por el parque?', '¿Quieres correr el viernes por el parque?',
    '¿Quieres correr el sábado por el barrio?', 'Correr quieres por el parque el sábado',
    '¿Quieres correr el sábado por parque?', '¿Quieres correr el sábado por el parque mañana?']){
    assert.equal(pathMatch(invite,line,true),false,line);
  }
  assert.equal(pathMatch(invite,'Quieres correr el sabado por el parque'),false);
  assert.equal(pathMatch(invite,'Quieres correr el sabado por el parque',true),true);
  assert.equal(pathMatch(time,'Nos vemos cerca del puente a las una.'),false);
  assert.equal(pathMatch(time,'Nos vemos cerca del puente a las cuatro y media.'),false);
  assert.equal(pathMatch(pathTask(0,0),'Yo me llamo Dani y vengo de Montreal.'),true);
  assert.equal(pathMatch(pathTask(0,0),'Soy de Cali y me llamo Dani.'),false);
  assert.equal(pathMatch(pathTask(3,0),'¿Te pido una galleta y un café con leche?'),true);
  assert.equal(pathMatch(pathTask(3,0),'¿Te pido una galleta y un chocolate caliente?'),false);
});

test('a paraphrase never credits a chunk that was not used',()=>{
  const st=load(),task=pathTask(1,0);
  const solution=pathSolution(task,'¿Quieres correr el viernes en el parque?');
  assert.ok(solution);
  assert.equal(advancePath(st,1,0,0,true,solution).solo,true);
  assert.equal(sprintReady(st,task.cards[0]),true);
  assert.deepEqual(evidenceFor(st,task.cards[1]),{});
  assert.equal(sprintReady(st,task.cards[2]),true);
});

test('completion prioritizes unfinished stops, then independent recall opportunities',()=>{
  const st=load();
  let status;
  for(let i=0;i<stops.length;i++){
    status=advancePath(st,i,2,0,i!==2);
    assert.equal(status.complete,i===stops.length-1);
  }
  assert.equal(status.count,3);
  assert.equal(status.next,2);
  assert.equal(pathState(st).cycle,1);
  assert.equal(advancePath(st,2,2,1,true).count,4);
});

import { pathNudge } from '../js/path.js';
test('the sentence suggestion respects the topic, existing reviews, filters and independent success',()=>{
  const st=load(),gate={n:5,right:4,repairs:new Set()};
  for(const [i,s] of stops.entries()){
    const pack={id:s.topic};
    assert.equal(pathNudge(st,pack,gate,'recall').index,i);
    assert.equal(pathNudge(st,pack,{...gate,right:2},'recall'),undefined);
    assert.equal(pathNudge(st,pack,{...gate,repairs:new Set(['x'])},'recall'),undefined);
    assert.equal(pathNudge(st,{...pack,practiceItems:[]},gate,'words'),undefined);
    assert.equal(pathNudge(st,{...pack,reviewOnly:true},gate,'mix'),undefined);
    assert.equal(pathNudge(st,pack,gate,'talk'),undefined);
    advancePath(st,i,2,0,true);
    assert.equal(pathNudge(st,pack,gate,'recall'),undefined);
  }
});
