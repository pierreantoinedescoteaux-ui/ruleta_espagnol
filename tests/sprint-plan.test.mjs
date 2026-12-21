import test from 'node:test';
import assert from 'node:assert/strict';
import { observe, recordWord } from '../js/review.js';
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

test('continuing five at a time preserves the shuffled pass and counts each answer once', () => {
  const game = makeSprint(deck,5);
  const seen = new Set();
  let last;
  for (let n=1; n<=30; n++) {
    if (n>1 && n%5===1) {
      assert.equal(game.next(),null);
      assert.equal(game.extend(),true);
      assert.equal(game.extend(),false);
    }
    const q = game.next();
    assert.equal(game.next(),q);
    assert.equal(q.number,n);
    assert.equal(q.total,5*Math.ceil(n/5));
    assert.notEqual(q.item,last);
    last=q.item;
    if (n<=10) seen.add(q.item);
    assert.equal(q.answer(q.item.es),true);
    assert.equal(q.answer(q.item.es),undefined);
    assert.equal(layersAt(game.summary().score),layersAt(n));
  }
  assert.equal(seen.size,10);
  assert.equal(game.summary().score,30);
});

test('a correction cannot add a point or replay a repair on continuation', () => {
  const game = makeSprint(deck,5);
  for (let i=0; i<5; i++) {
    const q = game.next();
    q.answer(i===0 ? q.options.find(a=>a!==q.item.es) : q.item.es);
  }
  game.repair();
  assert.equal(game.extend(),false);
  const fix = game.next();
  assert.ok(fix.repair);
  fix.answer(fix.item.es);
  assert.equal(game.next(),null);
  assert.equal(game.summary().score,4);
  assert.equal(game.summary().recovered,1);
  assert.ok(game.extend());
  assert.deepEqual(game.summary().missed,[]);
  const next = game.next();
  assert.equal(next.number,6);
  assert.equal(next.repair,false);
  next.answer(next.item.es);
  assert.equal(game.summary().score,5);
});

test('only independent recall grows the pool, including in a continuous Sprint', () => {
  for (const length of [30,Infinity]) {
    const st = {saved:[],wordReview:{}};
    const ready = deck.slice(0,4);
    ready.forEach(c=>recordWord(st,c,'recalled'));
    const game = makeSprint(ready,length);
    for (let i=0; i<5; i++) {
      const q = game.next();
      q.answer(q.item.es);
    }
    const [fresh,helped] = game.study(st,deck);
    observe(st,fresh,'shown');
    recordWord(st,helped,'guided');
    assert.equal(game.unlock(st,[fresh,helped]),0);
    assert.ok(game.study(st,deck).every(c=>c!==fresh && c!==helped));
    recordWord(st,fresh,'recalled');
    recordWord(st,helped,'help');
    assert.equal(game.unlock(st,[fresh,helped]),1);
    assert.equal(game.unlock(st,[fresh,helped]),0);
    assert.equal(game.summary().score,5);
    const q = game.next();
    assert.equal(q.item,fresh);
    assert.equal(q.number,6);
    q.answer(q.item.es);
    for (let i=0; i<4; i++) {
      const r = game.next();
      assert.ok(!r.options.includes(helped.es));
      r.answer(r.item.es);
    }
    const extra = game.study(st,deck);
    extra.forEach(c=>recordWord(st,c,'recalled'));
    assert.equal(game.unlock(st,extra),2);
    for (let i=0; i<2; i++) {
      const r = game.next();
      assert.ok(extra.includes(r.item));
      r.answer(r.item.es);
    }
    assert.equal(game.summary().score,12);
    assert.equal(game.summary().unique,7);
  }
});

test('new senses do not displace an active cue or answer, including in another direction', () => {
  const st = {saved:[],wordReview:{}};
  const ready = deck.slice(0,4);
  ready.forEach(c=>recordWord(st,c,'recalled'));
  const game = makeSprint(ready,5);
  const valid = {es:'new',fr:'autre',source:deck[4]};
  const cards = [valid,{fr:'mot 1',es:'nuevo'}, {es:'Palabra 2 !',fr:'nouveau'}];
  assert.deepEqual(game.study(st,cards),[valid]);
  for (const c of cards) recordWord(st,c.source||c,'recalled');
  assert.equal(game.unlock(st,cards),1);
  assert.equal(game.next().item,valid);
});
