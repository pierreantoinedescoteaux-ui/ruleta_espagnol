import assert from 'node:assert/strict';
import test from 'node:test';
import {createExchange, talkWords} from '../js/exchange.js';
import {packs} from '../js/free-data.js';
import {VERBS} from '../js/verbs.js';
import {conjugate} from '../js/conjugate.js';

const zero = () => 0;
function play(id, decisions, options={}) {
  const scene = createExchange(id,{random:zero,...options});
  let last;
  const turns = [];
  while (scene.turn) {
    const t = scene.turn;
    turns.push(t);
    assert.ok(turns.length<=7);
    last = scene.choose(t.target ?? decisions.shift() ?? 0);
    assert.ok(last);
  }
  return {turns,reply:last.reply};
}

test('running rejects a date before arranging a replacement and keeps pace when changing place',()=>{
  const scene=createExchange('run',{random:zero,initiator:false,focus:'a un ritmo suave'});
  assert.match(scene.turn.prompt.es,/sábado/);
  assert.deepEqual(scene.choose(1),{});
  assert.match(scene.turn.prompt.es,/Qué día/);
  assert.ok(scene.turn.options.every(o=>!o.es.includes('sábado')));
  scene.choose(0);
  const before=scene.turn;
  assert.match(before.prompt.es,/cansada/);
  assert.equal(scene.choose(1),null);
  assert.equal(scene.choose(-1),null);
  assert.equal(scene.choose(2.5),null);
  assert.equal(scene.turn,before);
  scene.choose(before.target);
  scene.choose(0);
  assert.match(scene.turn.prompt.es,/domingo frente al estadio/);
  const {reply}=scene.choose(1);
  assert.match(reply.es,/domingo cerca del puente y vamos a un ritmo suave/);
  assert.match(reply.fr,/dimanche près du pont/);
  assert.equal(scene.turn,null);
  assert.equal(scene.choose(0),null);
});

test('choices affect only the intended plan detail and each new scene starts fresh',()=>{
  const result=choices=>play('run',choices).reply.es;
  assert.match(result([0,0,0]),/sábado frente al estadio/);
  assert.match(result([1,0,0]),/domingo frente al estadio/);
  assert.match(result([0,0,2]),/domingo frente al estadio/);
  assert.match(result([0,1,0]),/sábado cerca del puente/);
  const focus='a tu ritmo';
  assert.match(play('run',[],{focus}).reply.es,/a mi ritmo/);
});

test('café respects the seat, exact order, declining food and rescheduling',()=>{
  const {turns,reply}=play('coffee',[1,1,1],{focus:'un café con leche'});
  assert.match(turns[1].prompt.es,/junto a la ventana/);
  assert.match(reply.es,/mañana.*un café con leche/);
  assert.doesNotMatch(reply.es,/compartir/);
  assert.match(play('coffee',[0,0,2]).reply.es,/No hay problema.*para compartir/);
});

test('emotional support changes with the feeling and respects postponed conversation',()=>{
  const {turns,reply}=play('feel',[0,1,1,0],{focus:'el miedo'});
  assert.doesNotMatch(turns[1].prompt.es,/alegría/);
  assert.match(turns[3].prompt.es,/caminar/);
  assert.match(reply.es,/domingo/);
  assert.match(play('feel',[0,0,1]).reply.es,/para mí/);
});

test('personalization is optional and never stored in another conversation',()=>{
  const profile={name:'Léa',city:'Cali'};
  const {turns}=play('run',[],{profile,initiator:false});
  assert.match(turns[0].prompt.es,/Léa/);
  assert.match(turns[2].prompt.es,/Cali/);
  assert.doesNotMatch(JSON.stringify(play('run',[])),/Léa|Cali/);
});

test('every supported Mix focus maps to an available answer from its own pack',()=>{
  for (const {id,items,groups} of packs) {
    for(const focus of talkWords(id)) {
      assert.ok(items.some(item=>item.es===focus),focus);
      const word=groups.flatMap(g=>g.words).find(([,es,key])=>(key||es)===focus)[1];
      const {turns}=play(id,[],{focus,random:()=>0.9});
      assert.ok(turns.some(t=>t.options.some((o,i)=>(t.target==null || t.target===i) && o.es.includes(word))),focus);
    }
  }
});

test('all decision paths terminate with bilingual text, matching grammar and varied roles',()=>{
  function walk(id,initiator,random,choices=[]) {
    const scene=createExchange(id,{initiator,random});
    assert.equal(!scene.turn.prompt,initiator);
    let result;
    for(const i of choices) result=scene.choose(i);
    const t=scene.turn;
    if (!t) {
      assert.ok(result.reply.es && result.reply.fr);
      assert.doesNotMatch(JSON.stringify(result),/undefined|@|#/);
      return;
    }
    assert.ok(choices.length<7);
    assert.ok(t.aim && t.instruction);
    if (choices.length) assert.ok(t.prompt.es && t.prompt.fr);
    assert.doesNotMatch(JSON.stringify(t),/undefined|@|#/);
    assert.equal(new Set(t.options.map(o=>o.es)).size,t.options.length);
    assert.ok(t.options.every(o=>o.es && o.fr));
    const valid=t.target==null ? t.options.map((_,i)=>i) : [t.target];
    if (t.grammar) {
      const {inf,tense,person}=t.grammar;
      const form=conjugate(VERBS.find(v=>v.inf===inf),tense)[person];
      assert.ok(valid.some(i=>t.options[i].es.toLowerCase().split(/[^a-záéíóúñ]+/).includes(form)),form);
    }
    for (const i of valid) walk(id,initiator,random,[...choices,i]);
  }
  for (const {id} of packs) for(const start of [true,false]) {
    for(const r of [0,.3,.55,.8,.999]) walk(id,start,()=>r);
  }
});

test('a numerical pace is negotiated explicitly and survives a change of meeting point',()=>{
  const {turns,reply}=play('run',[0,0,1],{random:()=>0.99});
  assert.match(turns[1].prompt.es,/seis minutos/);
  assert.match(reply.es,/a seis minutos por kilómetro/);
  assert.match(reply.fr,/six minutes au kilomètre/);
});

test('dedicated running alternates roles before moving on to the outing and its results',()=>{
  const options = {level:1};
  const first = play('run',[],{...options,sequence:0});
  const second = play('run',[1],{...options,sequence:1,initiator:false});
  assert.match(first.turns[0].options[0].es,/Salimos a correr/);
  assert.match(second.turns[1].prompt.es,/Qué día/);
  const during = play('run',[1,0,0],{...options,sequence:2});
  assert.match(during.turns[0].options[during.turns[0].target].es,/rodilla/);
  assert.match(during.turns[2].prompt.es,/sin afán/);
  assert.match(during.reply.es,/dos kilómetros/);
  assert.match(play('run',[0,1,0],{...options,sequence:2}).reply.es,/la mitad/);
  assert.doesNotMatch(play('run',[0,1,1],{...options,sequence:2}).reply.es,/kilómetros|mitad/);
  const after = play('run',[1,1,1],{level:3,sequence:3,initiator:false});
  assert.match(after.turns[1].options[after.turns[1].target].es,/la distancia/);
  assert.match(after.turns[2].prompt.es,/la distancia/);
  assert.match(after.reply.es,/parque/);
});

test('partner speech, declines and unrelated choices do not claim a suggested word',()=>{
  const scene=createExchange('run',{level:1,sequence:3,random:zero,focus:'frente al estadio'});
  assert.equal(scene.choose(0).focusHit,undefined);
  assert.equal(scene.choose(1),null);
  assert.equal(scene.choose(0).focusHit,undefined);
  const different=scene.choose(1);
  assert.equal(different.focusHit,undefined);
  assert.ok(different.hits.includes('cerca del puente'));
  assert.equal(scene.choose(0).focusHit,undefined);
  const feelings=createExchange('feel',{level:2,focus:'la alegría',random:zero});
  const result=feelings.choose(0);
  assert.equal(result.focusHit,true);
  assert.ok(result.hits.includes('sentir'));
  assert.equal(feelings.choose(0).focusHit,undefined);
});

test('every offered Mix item can earn evidence by choosing its actual response',()=>{
  for(const {id,items} of packs) for(const focus of talkWords(id)) {
    const scene=createExchange(id,{level:3,sequence:1,focus,random:zero});
    let hit=false;
    while(scene.turn) {
      const result=scene.choose(scene.turn.target??0);
      assert.ok((result.hits||[]).every(es=>items.some(item=>item.es===es)));
      if(result.focusHit) {
        assert.ok(result.hits.includes(focus));
        hit=true;
      }
    }
    assert.ok(hit,focus);
  }
});

test('local expression precedes optional production with a neutral equivalent',()=>{
  for (const [id,sequence] of [['run',0],['coffee',0],['run',2],['run',3]]) {
    const {turns}=play(id,[],{level:3,sequence});
    const first=turns.findIndex(t=>t.prompt?.local);
    const use=turns.findIndex(t=>t.options.some(o=>o.local));
    assert.ok(first>=0 && use>first);
    const local=turns[first].prompt.local;
    for (const key of ['region','register','function','relationship','neutral','es','fr']) assert.ok(local[key]);
    const answer=turns[use].options.find(o=>o.local);
    assert.equal(answer.local.es,local.es);
    assert.ok(answer.alternatives.some(text=>!text.includes(local.es)));
  }
  const one=play('run',[],{level:1,sequence:0});
  assert.ok(one.turns.some(t=>t.prompt?.local));
  assert.ok(!one.turns.some(t=>t.options.some(o=>o.local)));
});

test('coffee and feelings rotate three storylines, keeping the latest decision',()=>{
  for (const id of ['coffee','feel']) {
    const first = Array.from({length:3},(_,sequence)=>play(id,[],{sequence,level:2}).turns[0].aim);
    assert.equal(new Set(first).size,3);
  }
  const stress=play('feel',[0,1],{sequence:1});
  assert.match(stress.reply.es,/Escríbeme/);
  const family=play('feel',[1,1,0],{sequence:2});
  assert.match(family.turns[2].prompt.es,/escribimos/);
  assert.match(family.reply.es,/escribí/);
  const snack=play('coffee',[0,1],{sequence:1});
  assert.match(snack.turns[2].prompt.es,/leche/);
  assert.match(snack.reply.es,/pan de queso/);
  const music=play('coffee',[1,1,1],{sequence:2});
  assert.match(music.turns[1].prompt.es,/cumbia/);
  assert.match(music.reply.es,/próxima semana.*tú y yo/);
});

test('replaying the same running chapter rotates all four reasons and preserves an explicit focus',()=>{
  const reasons=new Set();
  for(const sequence of [2,5,8,11]){
    const {turns}=play('run',[],{sequence});
    const first=turns[0];
    const answer=first.options[first.target].es;
    reasons.add(answer);
    assert.equal(turns[1].prompt.es.includes('Tengo agua'),answer.includes('tengo sed'));
  }
  assert.equal(reasons.size,4);
  const focused=play('run',[],{sequence:5,focus:'tengo un calambre'}).turns[0];
  assert.match(focused.options[focused.target].es,/calambre/);
});

test('race rankings need a way to contact the runner, unlike an existing conversation channel',()=>{
  const contact=focus=>play('run',[],{focus}).turns.at(-1);
  const ranking=contact('en la clasificación');
  assert.match(ranking.prompt.es,/tu número/);
  assert.match(ranking.options[0].es,/te lo paso/);
  assert.doesNotMatch(contact('en Instagram').prompt.fr,/liste|numéro/);
});

test('dialogues use the French slot renderer and respond to a concrete need',()=>{
  const proposal=play('coffee',[]).turns.at(-1);
  assert.match(proposal.prompt.fr,/d’aller danser/);
  const replies=new Set();
  for(const focus of ['un abrazo','un poco de calma','tu apoyo','tus consejos']) {
    const {turns}=play('feel',[],{focus});
    const need=turns[2];
    assert.doesNotMatch(need.options[need.target].fr,/besoin de un/);
    if(focus==='un abrazo')assert.match(need.options[need.target].fr,/d’un câlin/);
    replies.add(turns[3].prompt.es);
  }
  assert.equal(replies.size,4);
  assert.match(play('feel',[0,1]).turns[2].prompt.es,/Hablamos después/);
});
