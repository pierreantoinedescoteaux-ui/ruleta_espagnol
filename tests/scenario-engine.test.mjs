import test from 'node:test';
import assert from 'node:assert/strict';
import { generateScenario, scenariosFor } from '../js/scenario-engine.js';
import { matchIntent } from '../js/exchange-ui.js';
import { resolveVerb } from '../js/verb-roster.js';
import { conjugate } from '../js/conjugate.js';
import { localGloss } from '../js/gloss.js';

const all=['run','coffee','feel','theme-18'].flatMap(scenariosFor);
const [basic,negotiation,experience]=scenariosFor('run');
const fixed=()=>0;
function seeded(n=7) {
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/2**32);
}
function play(def,choices=[],opts={random:fixed}){
  const scene=generateScenario(def,opts);
  const turns=[];
  let reply;
  while(scene.turn){
    const turn=scene.turn;
    assert.equal(scene.choose(-1),null);
    assert.equal(scene.turn,turn);
    turns.push(turn);
    ({reply}=scene.choose(choices[turns.length-1]??0));
    assert.ok(turns.length<=scene.length);
  }
  assert.equal(turns.length,scene.length);
  assert.ok(reply?.es && reply.fr);
  assert.equal(scene.choose(0),null);
  return {turns,reply,indices:scene.indices,forms:scene.forms};
}

test('one generator composes two different goals from each outing pack',()=>{
  assert.equal(new Set(all.map(s=>s.id)).size,all.length);
  for(const [plan,adjust] of [scenariosFor('run'),scenariosFor('coffee')]){
    assert.equal(plan.level,1);
    assert.equal(adjust.level,2);
    assert.equal(play(plan).turns.length,3);
    assert.equal(play(adjust).turns.length,5);
    assert.equal(plan.steps[0],basic.steps[0]);
    assert.equal(adjust.steps[2],negotiation.steps[2]);
  }
  assert.match(play(basic).reply.es,/ritmo/);
  assert.match(play(scenariosFor('coffee')[0]).reply.es,/chocolate/);
  assert.deepEqual(scenariosFor('missing'),[]);
});

test('reopening after quitting varies facts and phrasing even on a fixed draw',()=>{
  for(const def of all)for(const random of [fixed,seeded(),()=>.9999]){
    let previous;
    for(let i=0;i<12;i++){
      const scene=generateScenario(def,{previous,random});
      if(previous){
        // New first question plus distinct options on both branches.
        const earlier=play(def,Array(6).fill(i%2),{indices:previous});
        const next=play(def,Array(6).fill(i%2),{indices:scene.indices});
        for(const [n,t] of next.turns.entries()){
          assert.notEqual(t.prompt.es,earlier.turns[n].prompt.es);
          t.options.forEach((o,j)=>assert.notEqual(o.es,earlier.turns[n].options[j].es));
        }
      }
      previous=scene.indices;
      assert.ok(Object.values(previous).every(n=>Number.isInteger(n)&&n>=0));
    }
  }
});

test('the same draw can be restored without a transcript or another random call',()=>{
  for(const def of all){
    const path=[0,1,1,0,1,1];
    const trial=play(def,path,{random:seeded()});
    assert.deepEqual(play(def,path,{indices:trial.indices,random:()=>assert.fail()}),trial);
  }
});

test('scores bias the same slot draw while leaving other values available',()=>{
  const sample=weight=>{
    const random=seeded();
    let n=0;
    for(let i=0;i<120;i++){
      const scene=generateScenario(basic,{weight,random});
      scene.choose(0);
      n+=Number(scene.turn.options[0].es.includes('puente'));
    }
    return n;
  };
  const biased=sample(es=>es==='el puente'?5:1);
  assert.ok(biased>sample(()=>1)*1.5);
  assert.ok(biased<120);
});

test('time change, objection, preference and correction carry into the final line',()=>{
  const move=play(negotiation,[1,0,0,1,1]);
  assert.match(move.turns[4].prompt.es,/sábado/);
  assert.match(move.reply.es,/viernes a las siete, frente al puente.*un poco más rápido/);
  assert.match(move.reply.fr,/vendredi à sept heures, devant le pont.*un peu plus vite/);
  const stay=play(negotiation,[0,0,1,0]);
  assert.match(stay.reply.es,/viernes a las seis, frente al estadio.*a un ritmo suave/);
});

test('a setback in a personal story changes the next question, task and outcome',()=>{
  const a=play(experience);
  const b=play(experience,[0,0,0,0,1,1]);
  assert.equal(a.turns.length,6);
  assert.deepEqual(a.turns.slice(0,5),b.turns.slice(0,5));
  assert.match(a.turns[5].prompt.es,/distancia/);
  assert.match(b.turns[5].prompt.es,/cómo estás/i);
  assert.match(a.reply.es,/dos kilómetros/);
  assert.match(b.reply.es,/descanses/);
  const feeling=scenariosFor('feel')[0];
  assert.match(play(feeling,[1,1],{random:()=>.99}).turns[2].prompt.es,/sientes/);
});

test('all routes have bilingual glosses, supported forms and unique spoken answers',()=>{
  const seen=new Set();
  function check(v){
    assert.ok(v.es && v.fr);
    assert.doesNotMatch(v.fr+' '+v.es,/\{|\}|undefined|  | de un\b| de el\b| a el\b| de le\b/u);
    for(const word of v.es.match(/\p{L}+/gu)){
      if(seen.has(word))continue;
      seen.add(word);
      assert.ok(localGloss(word).length,word);
    }
  }
  for(const def of all){
    const random=seeded();
    for(let i=0;i<2**def.steps.length;i++){
      const {turns,reply,forms}=play(def,def.steps.map((_,k)=>(i>>k)&1),{random});
      check(reply);
      for(const turn of turns){
        check(turn.prompt);
        assert.doesNotMatch(turn.instruction,/[{}]/);
        const {inf,person,tense}=turn.grammar;
        assert.ok(forms.some(f=>f.inf===inf && f.person===person && f.tense===tense));
        const cue=conjugate(resolveVerb(inf),tense)[person];
        assert.ok(turn.options.some(o=>o.es.toLowerCase().includes(cue)),cue);
        turn.options.forEach((opt,index)=>{
          check(opt);
          for(const es of [opt.es,...opt.alternatives||[]]){
            assert.equal(matchIntent(turn,es),index,es);
          }
        });
      }
    }
  }
});
