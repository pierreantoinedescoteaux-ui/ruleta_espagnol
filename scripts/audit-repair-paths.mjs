// Exercise the actual recall → review route, separately from measuring the
// available example bank. These are synthetic form swaps, not learner data.
// Run with --fallbacks to inspect unsupported prompts before adding models.
import assert from 'node:assert/strict';
import {uniqueCards} from '../js/catalog.js';
import {load} from '../js/store.js';
import {assessTurn,applyTurn} from '../js/flow-feedback.js';
import {repairCards} from '../js/repair-practice.js';
import {repairModel} from '../js/repairs.js';

const replacements={por:'para',para:'por',en:'a',a:'en',del:'al',al:'del',de:'a',
  el:'la',la:'el',un:'una',una:'un',los:'las',las:'los'};
const stats={changed:0,original:0,unassigned:0};
for(const card of uniqueCards){
  if(!card.es.includes(' ') || card.es.length>45)continue;
  for(const [expected,wrong] of Object.entries(replacements)){
    const parts=card.es.split(' ');
    const i=parts.indexOf(expected);
    if(i<0)continue;
    parts[i]=wrong;
    const st=load(),task={type:'recall',card};
    const result=assessTurn(task,parts.join(' '),st);
    applyTurn(st,task,result);
    const [main]=repairCards(st);
    const kind=!main?'unassigned':main.cue===main.sourceRepair.cue?'original':'changed';
    stats[kind]++;
    if(main){
      assert.equal(repairModel(main.sourceRepair),card.es);
      assert.equal(main.es.toLowerCase(),expected);
      assert.ok(main.translation);
      assert.doesNotMatch(main.example,/¿Dónde está (los|las) |me duele (los|las) |te gusta (los|las) /iu);
    }
    if(kind!=='changed' && process.argv.includes('--fallbacks'))
      console.log(kind,expected,card.es);
  }
}
console.table(stats);
