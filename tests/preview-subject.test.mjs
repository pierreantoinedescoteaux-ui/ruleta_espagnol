import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preview } from '../scripts/preview-subject.mjs';
import { topics } from '../js/catalog.js';
import { socialLines, socialRoles } from '../js/social.js';
import { createFlow } from '../js/flow.js';
import { assessTurn } from '../js/flow-feedback.js';
import { progression } from '../js/levels.js';
import { suggestions } from '../js/search-index.js';
import { load } from '../js/store.js';

test('Review drafts start from verified core meanings or strong suggestions, never unverified guesses',()=>{
  for(const [query,key,n] of [['Gym','equipment',9],['Café','drink',3],['Oiseaux','wildlife',4]]){
    const draft=preview(query);
    assert.equal(draft.reviewRequired,true);
    assert.equal(draft.recipes[0].role,key);
    assert.equal(draft.recipes[0].sentences.length,n*4);
    assert.ok(draft.recipes[0].examples.every(item=>item.turns.at(-1).reply?.fr));
    if(query!=='Oiseaux')assert.ok(draft.recipes[0].support.every(row=>row.matched));
  }
  const unverified=preview({title:'Boissons',items:[{es:'el jugo',fr:'le café'},{es:'el agua',fr:'un thé'}]});
  assert.equal(unverified.issues.length,2);
  assert.deepEqual(unverified.recipes,[]);
});

for(const [i,term] of [[18,'gym'],[17,'café'],[16,'salsa'],[21,'animaux']]){
  test(term+' · scoped Mix keeps all vocabulary and can target only verified terms in conversation',()=>{
    const id='theme-'+i;
    const group=topics[i], social=socialRoles(id,group.items),rows=socialLines(social);
    const pack={...group,id,rows,social};
    const hit=suggestions('conversation '+term)[0];
    assert.equal(hit.kind,'free');
    assert.equal(hit.mode,'talk');
    assert.ok([term,id].includes(hit.pack));
    const st=load();
    const progress=progression(pack,st);
    for(const level of [1,2,3,0]){
      progress.choose(level);
      const options=progress.scope();
      const pool=social[0].pool.filter(c=>options.cards.includes(c));
      assert.ok(pool.length>=2);
      const flow=createFlow(id,st,options,pack);
      const seen=new Set(),modes=new Set();
      // Mix admits four new terms per ten questions, including a review budget.
      const limit=Math.max(120,10*Math.ceil(options.cards.length/4)+10);
      for(let step=0;step<limit;step++){
        const task=flow.next('mix');
        if(task.type==='talk')assert.ok(pool.some(c=>c.es===task.focus));
        else {
          if(options.cards.includes(task.card)) seen.add(task.card);
          else {
            assert.equal(seen.size,options.cards.length);
            assert.ok(options.later.includes(task.card));
            assert.ok(['words','recall'].includes(task.type));
          }
          if(task.row){
            const text=task.type==='full'?task.row.es:task.row.answer;
            assert.ok(assessTurn(task,text).right);
          }
        }
        modes.add(task.type);
        flow.record(task,'right');
      }
      assert.deepEqual(seen,new Set(options.cards));
      assert.deepEqual(modes,new Set(['words','recall','gap','full','talk']));
    }
  });
}
