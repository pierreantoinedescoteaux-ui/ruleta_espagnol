// node --test engine.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import zlib from 'node:zlib';
import {plan,next,prerequisites,rankEntries} from './engine.mjs';
const toy={names:['a','b','c','d','rare'],cost:[1,1,1,1,1],topics:['x'],tag:[0,0,0,0,0,0,1],fam:[0,1,2,3,4,5,6],msgs:[[0,1],[0,1],[2],[2,3],[0,3],[0,1,3],[4]],
  examples:[{es:'ab',fr:'',items:[0,1]},{es:'c',fr:'',items:[2]},{es:'abd',fr:'',items:[0,1,3]}],entries:[{id:'e',items:[0,4]}],stops:[]};
const pack=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('./pack.json.gz',import.meta.url)))), id=n=>pack.names.indexOf(n);
test('never proposes known or avoided items, never repeats, respects the budget',()=>{
  const known=new Set([id('W:ser|V'),id('W:no|f')]), avoid=new Set([id('W:de|f')]), p=plan(pack,{known,avoid,effort:60});
  assert.equal(new Set(p.map(x=>x.item)).size,p.length); assert.ok(p.every(x=>!known.has(x.item)&&!avoid.has(x.item))); assert.ok(p.at(-2).effort<60);
});
test('look=1 is plain frequency per effort and small look prefers what completes a message now',()=>{
  assert.equal(plan(toy,{look:1,fresh:1})[0].item,0); assert.equal(plan(toy,{look:.01,fresh:1})[0].item,2);
});
test('what is known changes what comes next',()=>assert.equal(plan(toy,{known:new Set([0]),look:.1,fresh:1})[0].item,1));
test('an interest brings its own items forward and an unknown interest changes nothing',()=>{
  assert.ok(!plan(toy,{}).some(p=>p.item===4)); assert.ok(plan(toy,{interest:'x'}).some(p=>p.item===4)); assert.deepEqual(plan(toy,{interest:'zzz'}),plan(toy,{}));
});
test('a learner who knows everything gets an empty plan, not a loop',()=>{const all=new Set(toy.names.keys());assert.deepEqual(plan(toy,{known:all}),[]);assert.deepEqual(next(toy,{known:all}),[]);});
test('pressing Continue 60 times always teaches something new, and lessons unlock real sentences',()=>{
  const L=next(pack,{interest:pack.topics[0]},{lessons:60}); assert.equal(L.length,60); const seen=new Set();
  for(const l of L){assert.ok(l.items.length>=1&&l.items.length<=3);for(const i of l.items){assert.ok(!seen.has(i));seen.add(i);}
    for(const e of l.examples)assert.ok(pack.examples.find(x=>x.es===e.es).items.every(i=>seen.has(i)));}
  assert.ok(L.filter(l=>l.nowSayable>0).length>=54,'at least 90% of lessons unlock a real sentence');
});
test('irregular stems bring their verb as a prerequisite, discovered from the data',()=>assert.ok(prerequisites(pack,id('S:tener:tien')).includes(id('W:tener|V'))));
test('entries with unplannable items are reported as unknown, not as easy',()=>assert.equal(rankEntries(toy,{})[0].teachAt,null));
