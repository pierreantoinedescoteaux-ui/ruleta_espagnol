import { training } from '../scripts/outing-sample.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createMeeting,drawSlots,levels,lengths,meetingGrammar,outingScenario} from '../js/meeting-engine.js';
import { matchIntent } from '../js/exchange-ui.js';
import { localGloss } from '../js/gloss.js';

const zero=()=>0;
function play(level,length,indices,random=zero) {
  const scene=createMeeting({level,length,random});
  const turns=[];
  let last;
  while(scene.turn) {
    const t=scene.turn;
    assert.equal(scene.choose(-1),null);
    assert.equal(scene.choose(0.1),null);
    assert.equal(scene.turn,t);
    assert.ok(turns.length<length);
    assert.ok(t.instruction);
    assert.ok(t.options.length>=2);
    for(const line of [t.prompt,...t.options]) {
      assert.ok(line.fr && line.es);
      assert.doesNotMatch(line.es+line.fr,/undefined|null|  |[.?][.?]/);
    }
    turns.push(t);
    last=scene.choose(indices[turns.length-1] || 0);
  }
  assert.equal(turns.length,length);
  assert.equal(scene.choose(0),null);
  assert.ok(last.reply.fr && last.reply.es);
  return {turns,reply:last.reply};
}

test('each level has 3, 5 and 8 genuine decisions, including the first and last slot values',()=>{
  for(const level of levels.keys()) for(const length of lengths) {
    for(const choose of [0,1])for(const random of [zero,()=>.99999]){
      const route=play(level,length,Array(length).fill(choose),random);
      if(level>=2)assert.match(route.turns.at(-1).prompt.es,/dijimos/);
      assert.doesNotMatch(route.reply.es,/correr/);
    }
  }
});

test('a replay after quitting immediately rotates every lead slot, even with the same random numbers',()=>{
  let previous;
  for(let attempt=0;attempt<20;attempt++) {
    const scene=createMeeting({previous:previous?.indices,random:zero});
    if(previous) {
      assert.notEqual(scene.turn.prompt.es,previous.turn.prompt.es);
      for(const [key,i] of Object.entries(scene.indices)) {
        assert.ok(Number.isInteger(i));
        assert.notEqual(i,previous.indices[key]);
      }
    }
    previous=scene;
  }
  const {pairs}=drawSlots({small:[1],pair:[2,3]}, {small:0,pair:999},zero);
  assert.deepEqual(pairs,{small:[1,1],pair:[2,3]});
});

test('counteroffer, means of transport, delay, contact and correction survive the intervening turns',()=>{
  const {turns,reply}=play(2,8,[1,1,1,1,1,1,1,0]);
  assert.match(turns[4].prompt.es,/solo tú y yo/);
  assert.match(turns[5].prompt.es,/tráfico/);
  assert.match(turns[6].prompt.es,/las cuatro y media/);
  assert.match(turns[7].prompt.es,/Te llamo.*viernes/);
  assert.match(turns[7].options[0].es,/sábado/);
  assert.match(reply.es,/sábado a las cuatro y media, en la plaza para ir al cine/);
  assert.match(reply.fr,/samedi à 16 h 30, sur la place pour aller au cinéma/);
  assert.match(play(3,8,[2]).reply.es,/viernes.*tomar un café/);
});

test('a learner can insist on the original meeting place or accept a move',()=>{
  assert.match(play(1,5,[0,0,1,0,0]).reply.es,/al lado de la fuente/);
  assert.match(play(1,5,[0,0,1,0,1]).reply.es,/en la plaza/);
  assert.ok(!meetingGrammar(0).some(g=>g.tense==='pret'));
  assert.ok(meetingGrammar(2).some(g=>g.tense==='pret' && g.inf==='decir' && g.person===3));
});

test('old preferences cannot open an unsupported level or start an endless round',()=>{
  const scene=createMeeting({length:120,level:'bad',previous:'bad'});
  assert.equal(scene.length,5);
  assert.equal(scene.level,0);
});

test('a second topic supplies only data and its own branch, preserving the shared clock and repair',()=>{
  const start=outingScenario(training);
  const scene=start({level:2,length:8,random:zero});
  assert.match(scene.turn.prompt.es,/correr juntos/);
  for(const index of [1,0,1])scene.choose(index);
  assert.equal(scene.turn.instruction,'Propose une allure.');
  scene.choose(1);
  assert.match(scene.turn.prompt.es,/calentamos/);
  for(const index of [1,1,1])scene.choose(index);
  assert.match(scene.turn.prompt.es,/dijimos/);
  assert.match(scene.choose(1).reply.es,/sábado a las tres y media, frente al estadio para correr juntos/);
  assert.throws(()=>outingScenario({...training,spot:[]}),TypeError);
  assert.throws(()=>outingScenario({...training,decisions:[{...training.decisions[0],reactions:[]}]}),TypeError);
});

test('level and length independently change what the learner has to do',()=>{
  const turns=levels.map((_,l)=>play(l,5,[]).turns);
  assert.match(turns[0][1].instruction,/Confirme/);
  assert.match(turns[1][1].instruction,/Propose/);
  assert.match(turns[1][4].instruction,/insiste/);
  assert.match(turns[2][3].instruction,/défends/);
  assert.match(turns[2][4].instruction,/Rectifie le jour/);
  assert.match(play(2,5,[],()=>.999).turns.at(-1).instruction,/Rectifie l’heure/);
  assert.equal(turns[3][0].options.length,3);
  assert.equal(turns[3][4].options.length,3);
  assert.match(play(3,5,[0,0,0,0,2]).reply.es,/tomar un café/);
});

test('all pilot lines have local word help and each approved wording resolves to a single intent',()=>{
  function check(es){
    for(const word of es.match(/\p{L}+/gu))assert.ok(localGloss(word).length,word);
  }
  for(const level of levels.keys())for(const length of lengths)for(const f of [0,.25,.51,.99]) {
    const {turns,reply}=play(level,length,Array(length).fill(f>.4?1:0),()=>f);
    check(reply.es);
    for(const turn of turns) {
      check(turn.prompt.es);
      turn.options.forEach((o,i)=>{
        for(const es of [o.es,...o.alternatives||[]]) {
          assert.equal(matchIntent(turn,es),i,es);
          check(es);
        }
      });
    }
  }
});

test('allow an unambiguous missing acute accent, keep conflicting suggestions editable',()=>{
  const turn={options:[{es:'Mándame un mensaje.'},{es:'Llámame.'}]};
  assert.equal(matchIntent(turn,'Mandame un mensaje.'),0);
  assert.equal(matchIntent(turn,'Mandame un mensaje.',['Llamame.']),-1);
  assert.equal(matchIntent({options:[{es:'Habló.'}]},'Hablo'),0);
});

test('natural word order follows the active plan and never accepts a different day as confirmation',()=>{
  const scene=createMeeting({level:0,length:3,random:zero});
  assert.equal(matchIntent(scene.turn,'Sí, el viernes puedo'),0);
  assert.equal(matchIntent(scene.turn,'El sábado puedo'),1);
  assert.equal(matchIntent(scene.turn,'Puedo el martes'),-1);
  scene.choose(0);
  assert.equal(matchIntent(scene.turn,'Sí, a las tres me sirve'),0);
  assert.equal(matchIntent(scene.turn,'Prefiero a las cuatro'),1);
  scene.choose(1);
  for(const phrase of ['Sí, nos vemos allí','Sí, perfecto','¡Listo!','Nos vemos el viernes a las cuatro al lado de la fuente'])
    assert.ok(matchIntent(scene.turn,phrase)>=0,phrase);
  assert.equal(matchIntent(scene.turn,'Nos vemos el viernes a las tres al lado de la fuente'),-1);
});
