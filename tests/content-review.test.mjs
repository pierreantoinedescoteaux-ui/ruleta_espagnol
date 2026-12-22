import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {changes,run} from '../scripts/content-review.mjs';

const previous=[
  {id:'a',title:'Animaux',fingerprint:'stable'},
  {id:'b',title:'Gym',fingerprint:'old'},
  {id:'c',title:'Ancien',fingerprint:'gone'},
];
const current=[
  {...previous[1],fingerprint:'new',groups:[{title:'Jambes et pieds',confidence:'high'}]},
  previous[0],
  {id:'d',title:'Café',fingerprint:'added'},
];
function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'topic-review-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'reviewed.json');
  writeFileSync(path,JSON.stringify(previous));
  const logs=[];
  return {logs,read:()=>readFileSync(path,'utf8'),cli:(...args)=>run(args,path,()=>current,s=>logs.push(s))};
}

test('startup and checks report related candidates and deletions without rewriting files',t=>{
  const {cli,read,logs}=fixture(t);
  const original=read();
  assert.equal(cli(),0);
  assert.deepEqual(logs,[
    'Content review · 3 groups · 3 pending.',
    'changed b · Gym · Jambes et pieds (high)',
    'added d · Café',
    'deleted c · Ancien',
    'Before acceptance · docs/CONTENT-CHECKS.md · sense, forms, links, replay and credit.',
  ]);
  assert.equal(cli('--check'),1);
  assert.equal(read(),original);
});

test('one acceptance saves one reviewed change, omits candidate data and preserves pending rows',t=>{
  const {cli,read}=fixture(t);
  assert.equal(cli('--accept','b'),0);
  assert.deepEqual(JSON.parse(read()),[previous[0],{...previous[1],fingerprint:'new'},previous[2]]);
  assert.throws(()=>cli('--accept','b'),/No pending/);
  cli('--accept','c');
  assert.equal(cli('--check'),1);
  cli('--accept','d');
  assert.equal(cli('--check'),0);
  assert.deepEqual(changes(current,JSON.parse(read())),[]);
});

test('no blanket approval, invalid id, malformed or duplicated baseline',t=>{
  const {cli,read}=fixture(t);
  const original=read();
  for(const args of [['--accept'],['--accept','*'],['--accept','b','d'],['--all'],['--accept','x']])
    assert.throws(()=>cli(...args));
  assert.equal(read(),original);
  assert.throws(()=>changes([...previous,previous[0]],current),/duplicate/);
  assert.throws(()=>changes(previous,[{}]),/Invalid/);
});
