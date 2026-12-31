// Use only synthetic, in-memory copies. No real catalogue or learner keys are added.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {domainGoals} from '../../js/dialogue-tasks.js';
import {domains} from '../../js/dialogue-domains.js';
import {scenariosFor,generateScenario} from '../../js/scenario-engine.js';
import {matchIntent} from '../../js/exchange-ui.js';

const rows = readFileSync(process.argv[2],'utf8').trim().split('\n').map(line=>JSON.parse(line));
const examples = [];
for (const [theme,unit,a,b,wrong] of [
  [26,'min',21,41,'Prefiero descansar veintiuno minutos.'],
  [27,'arepa',21,32,'Prefiero pedir veintiún arepas.'],
]) {
  const candidates=[a,b].map(n=>rows.find(r=>r.unit===unit && n===r.number));
  const slots = candidates.map(row=>{
    assert.equal(row.credit,null);
    assert.equal(row.senseId,null);
    assert.equal(row.status,'needs_review');
    const {es,fr}=row;
    // Theme 27 expects only the numeral in a frame with a fixed plural noun.
    // Never insert a singular or bind this surface to the bare numeral's key.
    if (unit==='arepa') {
      assert(row.number>1 && es.endsWith(' arepas') && fr.endsWith(' arepas'));
      return [es.slice(0,-7),fr.slice(0,-7)];
    }
    return [es,fr];
  });
  const domain=domains.find(d=>d[0]===theme);
  assert.throws(()=>domainGoals([...domain.slice(0,6),slots]),/Unknown bilingual role/);
  const original=scenariosFor('theme-'+theme).find(d=>d.task==='prefer');
  const pool=slots.map(([es,fr])=>({es,fr,forms:[],source:{es,fr}}));
  const fixture={...original,slots:{x:pool}};
  const draw=indices=>generateScenario(fixture,{indices,random:()=>0});
  const scene=draw({x:0,x2:1});
  const {turn}=scene;
  assert.equal(matchIntent(turn,wrong),-1);
  assert.equal(matchIntent(turn,turn.options[0].es,[turn.options[1].es]),-1);
  const saved=JSON.stringify(scene.indices);
  assert.deepEqual(draw(JSON.parse(saved)).turn.prompt,turn.prompt);
  const replies = turn.options.map(({es,fr},i)=>{
    const expected=candidates[i];
    assert(es.includes(expected.es) && fr.includes(expected.fr));
    assert.equal(matchIntent(turn,es),i);
    const alternative=es.replace(/^Prefiero /u,"Quiero ");
    assert.notEqual(alternative,es);
    assert.equal(matchIntent(turn,alternative),i);
    const resumed=draw(JSON.parse(saved));
    resumed.choose(i,es);
    assert(resumed.turn.prompt.es);
    return {es,fr,alternative,observedChoice:matchIntent(turn,alternative),next:resumed.turn.prompt.es};
  });
  // The live task's original terms must still be available.
  assert.equal(original.slots.x[0].source.es,domain[6][0][0]);
  examples.push({goal:"REUSE",task:original.id,skill:"quantity agreement",fixture:true,
    registered:false,amounts:[a,b],unit,supplied:["Spanish options","French cue"],opening:turn.prompt.es,
    cue:turn.instruction,wrong,wrongChoice:matchIntent(turn,wrong),replies,credit:null});
}
console.log(JSON.stringify(examples));
