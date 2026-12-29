// Exercise the actual runtime recipes. A slot is a phrase or a word in a
// role, never a claim that each token in a phrase has just one translation.
import assert from 'node:assert/strict';
import { batches } from '../js/learning-batches.js';
import { domains } from '../js/dialogue-domains.js';
import { goals } from '../js/scenario-data.js';
import { generateScenario } from '../js/scenario-engine.js';
import { slotCards } from './slot-cards.mjs';
import { senseFor } from '../js/connections.js';
import { keyFor } from '../js/stars.js';
import { resolveVerb } from '../js/verb-roster.js';
import { conjugate } from '../js/conjugate.js';

const report={recipes:0,bindings:0,places:0,paths:0,bronze:[]};
const senses=new Set(), pools=new Set(), values=new Set();
let seed=9622;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);

function checkLine(pair,where){
  assert.ok(pair?.es?.trim() && pair.fr?.trim(),where+' needs both languages');
  assert.doesNotMatch(pair.es+' '+pair.fr,/[{}]|undefined|(?:^| )(?:a el|de el|de le|de un)(?: |$)/u,where);
}
function checkValue(value,where){
  checkLine(value,where);
  const keys=slotCards(value).map(senseFor).filter(Boolean);
  assert.ok(keys.length,where+' has no identifiable meaning');
  if(value.source)assert.ok(keys.some(k=>k.id===keyFor(value.source)),where+' changed sense');
  for(const {id,pos,paths,contexts} of keys){
    assert.ok(id && pos && paths.some(p=>p.length && p.every(Boolean)) && Array.isArray(contexts),where);
    senses.add(id);
  }
  return keys;
}
for(const {pack,scenarios} of goals)for(const def of scenarios){
  const recipe={...def,pack};
  report.recipes++;
  for(const [role,pool] of Object.entries(def.slots)){
    const where=def.id+'/'+role;
    assert.ok(pool.length>=2 && new Set(pool.map(x=>x.es)).size===pool.length,where);
    if(pools.has(pool))continue;
    pools.add(pool);
    for(const entry of pool){
      const label=where+'/'+entry.es;
      checkValue(entry,label);
      values.add(entry.es+'|'+entry.fr);
      report.bindings++;
      if(entry.variants){
        assert.ok(entry.variants.length>=2);
        for(const v of entry.variants){
          const found=checkValue({...v,source:entry.source},label);
          assert.ok(found.some(x=>x.pos==='Expression'),label+' lacks a spatial phrase');
          report.places++;
        }
      }
    }
  }
  // Branch coverage is exhaustive over learner decisions. Random language
  // draws are sampled separately and are not counted as distinct stories.
  for(let path=0;path<2**def.steps.length;path++){
    const scene=generateScenario(recipe,{random});
    for(let i=0;i<def.steps.length;i++){
      const t=scene.turn;
      checkLine(t.prompt,def.id);
      assert.ok(t.instruction && !/[{}]/.test(t.instruction));
      assert.equal(t.options.length,2);
      for(const o of t.options)checkLine(o,def.id);
      const {inf,tense,person}=t.grammar;
      const form=conjugate(resolveVerb(inf),tense)[person];
      assert.ok(form && t.options.some(o=>o.es.toLowerCase().includes(form)),def.id+' '+form);
      const {reply}=scene.choose((path>>i)&1);
      if(i===def.steps.length-1)checkLine(reply,def.id);
    }
    assert.ok(!scene.turn);
    report.paths++;
  }
  if(def.level!==1)continue;
  report.bronze.push(pack);
  let previous;
  const starts=new Set();
  for(let i=0;i<24;i++){
    const scene=generateScenario(recipe,{random,previous});
    starts.add(scene.turn.prompt.es);
    if(previous)for(const slot of Object.keys(def.slots))
      assert.notEqual(scene.indices[slot],previous[slot],def.id+' repeated '+slot);
    previous=scene.indices;
  }
  assert.ok(starts.size>4,def.id+' insufficient opening variety');
}
assert.deepEqual(new Set(report.bronze),new Set([...goals.filter(b=>b.scenarios.some(s=>s.transfer)).map(b=>b.pack),'run','coffee','feel','theme-0','theme-35','theme-42','theme-54','theme-53','theme-58',...[1,2,3,5,6,8,9,10,11,12,13,18,30,48,50].map(i=>'theme-'+i),...domains.map(([i])=>'theme-'+i),...batches.filter(b=>b.pattern).map(b=>b.unit)]));
console.log('Pilot checks',JSON.stringify({...report,pools:pools.size,bilingualValues:values.size,identifiedSenses:senses.size}));
