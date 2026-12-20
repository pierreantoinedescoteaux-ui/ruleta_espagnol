import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSprint, sprintPool, layersAt } from '../js/sprint-plan.js';

const deck = Array.from({length:10}, (_,i) => ({es:'palabra '+i, fr:'mot '+i}));

test('30 prompts rotate ten cards without adjacent repeats, with four options', () => {
  const sprint = makeSprint(deck);
  let previous;
  for (let pass=0; pass<3; pass++) {
    const seen = new Set();
    for (let n=0; n<10; n++) {
      const q = sprint.next();
      assert.notEqual(q.item, previous);
      previous = q.item;
      seen.add(q.item);
      assert.equal(new Set(q.options).size, 4);
      assert.equal(q.answer(q.item.es), true);
      assert.equal(q.answer(q.item.es), undefined);
    }
    assert.equal(seen.size, 10);
  }
  assert.equal(sprint.next(), null);
  assert.deepEqual(sprint.summary(), {score:30, length:30, recovered:0, unique:10, missed:[]});
});

test('thresholds count first successes even after a miss, repairs never unlock a player', () => {
  const sprint = makeSprint(deck);
  for (let n=1; n<=30; n++) {
    const q = sprint.next();
    assert.equal(q.repair,false);
    q.answer(n===11 || n>26 ? q.options.find(v=>v!==q.item.es) : q.item.es);
    assert.equal(layersAt(sprint.summary().score),n<5 ? 0 : n<12 ? 1 : n<19 ? 2 : 3);
  }
  sprint.repair();
  const fixes = new Set();
  for (let q; (q = sprint.next()); ) {
    assert.equal(q.repair,true);
    fixes.add(q.item);
    q.answer(q.item.es);
  }
  const {score,recovered,missed} = sprint.summary();
  assert.equal(score,25);
  assert.equal(recovered,fixes.size);
  assert.equal(recovered,missed.length);
  assert.equal(layersAt(score),3);
  assert.equal(layersAt(score+1),4);
});

test('small or ambiguous sets require warmup, four eligible cards allow a brief round', () => {
  const items = [...deck.slice(0,3), {fr:'mot 2 !',es:'otra'}, {fr:'autre', es:'PALABRA 0'}];
  assert.equal(sprintPool(items).length,3);
  assert.throws(()=>makeSprint(items),RangeError);
  const sprint = makeSprint(deck.slice(0,4),5);
  for (let i=0;i<5;i++) {
    const q = sprint.next();
    q.answer(q.item.es);
  }
  assert.equal(sprint.next(),null);
  assert.equal(sprint.summary().unique,4);
  assert.equal(layersAt(sprint.summary().score),1);
});

test('continuous sprint keeps a shuffled deck and the band across checkpoints',()=>{
  const game=makeSprint(deck,Infinity);
  let last;
  for(let n=1;n<=105;n++){
    const q=game.next();
    assert.notEqual(q.item,last);
    last=q.item;
    assert.equal(q.number,n);
    assert.equal(q.total,Infinity);
    q.answer(n===31 ? q.options.find(a=>a!==q.item.es) : q.item.es);
    if(n>=26)assert.equal(layersAt(game.summary().score),4);
  }
  assert.equal(game.summary().score,104);
  assert.equal(game.summary().missed.length,1);
});
