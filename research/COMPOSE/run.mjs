import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {read,intentions} from './io.mjs';
import {jobs,blind,key} from './compare.mjs';
import {report} from './results.mjs';
import {sample,linked} from './score.mjs';
import {compile} from './tasks.mjs';
import {assess,norm} from './check.mjs';
import {nouns} from './nouns.mjs';
import {fits} from './relations.mjs';
import {bank,build} from './demo.mjs';
import {start,current,submit,advance} from './journey.mjs';
import {original,key as pastKey} from './focus.mjs';
import {inventory as drills} from '../../js/grammar-drills.js';
import {assessRule,registerRule} from '../../js/rule-engine.js';

const file=name=>new URL(name,import.meta.url);
const text=name=>readFileSync(file(name),'utf8');
const json=(name,value)=>writeFileSync(file(name),JSON.stringify(value,null,2)+'\n');
const root=fileURLToPath(file('../../'));
const run=(...args)=>execFileSync(process.execPath,args,{cwd:root,encoding:'utf8'});
const baseline=JSON.parse(run('scripts/audit-learning-transfer.mjs'));
assert.equal(baseline.namedLesson.both,0);
assert.equal(baseline.singleUnaidedForm.distinct,2);
assert.equal(baseline.singleUnaidedForm.newInSecondTen,0);
const old=run('scripts/study-composition.mjs');
assert.match(old,/matches: 936/);
assert.match(old,/dressInRain: 'absent from prototype'/);
console.log('Original contrast, two-row transfer and restricted composition reproduced');
const suites=run('--test','tests/dialogue-tasks.test.mjs','tests/correction.test.mjs',
  'tests/example-rotation.test.mjs','tests/catalog.test.mjs','tests/word-hints.test.mjs');
console.log(suites.trim().split('\n').slice(-8).join('\n'));

// A single proposal per intention per method. Lock the candidate shown to the
// reviewer, including rejected rows. Never infer quality from a round trip.
const sheets=new Map([...read('blind.psv'),...read('delta.psv')].map(({key:k,...row})=>{
  const line=Object.values(row).join('|');
  assert.equal(key(line),k);
  return [k,line];
}));
assert.equal(jobs.length,46);
assert.equal(new Set(jobs.map(t=>t.row.id)).size,jobs.length);
assert.equal(new Set(jobs.map(t=>t.row.context)).size,jobs.length);
assert.equal(sample.length,138);
assert.equal(new Set(sample.map(c=>norm(c.answer))).size,sample.length);
const held=new Set(nouns.filter(n=>n.role==='produce').map(n=>n.es));
for(const job of jobs){
  const {row,generated:g}=job;
  for(const [k,line] of Object.values(blind(job)))assert.equal(sheets.get(k),line);
  if(row.time==='ongoing')assert.equal(compile(row),undefined);
  const answers=new Set(g.models.map(norm));
  for(const s of [...g.bypass,...g.changed,...g.badAgreement,...g.clarify])assert(!answers.has(norm(s)));
  for(const s of g.models)assert(assess(g,s).independent);
  for(const s of g.bypass)assert.equal(assess(g,s).target,'n');
  for(const s of g.changed)assert.equal(assess(g,s).message,'n');
  assert.equal(assess(g,g.models[0],true).independent,false);
  assert.equal(assess(g,g.models[0]+' o tal vez no').message,'?');
}
assert.deepEqual(intentions.filter(t=>held.has(t.argument)).map(t=>t.id),['m1','m2','m3','m4','m5','m6','c2','c3']);
const inventory=read('relation-review.psv');
assert.deepEqual(inventory,nouns.map(({role,es,fr})=>({role,es,fr})));
const independent=[...text('relation-notes.md').matchAll(/`([yn?]+)`/g)].map(m=>m[1]).join('');
assert.equal(independent.length,nouns.length);
inventory.forEach((item,i)=>assert.equal(independent[i],item.es==='el regalo'?'?':fits(item)?'y':'n'));
const {p1,p3,g2,c5,d1}=bank.course;
assert.equal(linked(jobs[0]),false);
for(const argument of ['la tienda','la tarjeta','la cometa','el cometa','el paraguas','un mango']){
  assert.equal(compile({...p1,argument}),undefined);
}
assert.equal(compile({...p1,modifier:'grande'}),undefined);
assert.equal(compile({...p1,reason:'unknown'}),undefined);
assert.match(c5.fr,/les chaussettes noires/);
assert(!c5.fr.includes('Colombie'));
assert.equal(p3.models[0],'si llueve me voy a poner el vestido blanco');
assert.equal(g2.contrast.answer,'gustan');
assert.equal(assess(g2,'Me gusta los libros').grammar,'n');
assert.equal(assess(g2,'Me gusta leer libros').target,'?');
for(const s of ['Voy a ponerme las botas','Me voy a poner las botas','Yo me voy a poner las botas']){
  assert.equal(assess(p1,s).target,'y');
}
for(const s of ['Voy a poner las botas','Me voy a ponerme las botas','Me voy poner las botas',
  'Las botas','¿Me voy a poner las botas?','No me voy a poner las botas','Me voy a poner las bótas']){
  assert.equal(assess(p1,s).target,'?');
}
assert.equal(assess(p1,'Te vas a poner las botas').message,'n');
assert.equal(assess(p1,'Me pondré las botas').target,'n');
assert.equal(assess(d1,'Llevo tres meses corriendo').target,'n');
assert.equal(assess(d1,'Llevo tres meses corriendo').message,'y');
assert.equal(assess(d1,'Corrí hace tres meses').message,'?');

// Simulation: what if a broad communication equivalent were added to a real
// duration task? The production inventory itself is never modified.
const {lesson,item}=drills.find(t=>t.item.es==='Corro desde hace tres meses.');
const durationAlt=jobs.find(j=>j.row.id==='d1').authored.alternative;
const exercise={...item,answer:item.es,prompt:item.fr,accept:[durationAlt]};
const synthetic={};
registerRule(synthetic,{lesson,item:exercise},assessRule(exercise,durationAlt),{day:'2026-01-01'});
assert.equal(synthetic.ruleProgress.uses.duration.solo,1);
assert.equal(assess(d1,durationAlt).independent,false);

// Deterministic state replay, no real store or progress. The chosen mode
// can be entered mid-draft and returns to exactly the same course cursor.
const step=(s,b=bank)=>current(s,b);
const copy=s=>JSON.parse(JSON.stringify(s));
function practice(s,b=bank){
  const rounds=[[]];
  const bookmark=copy(s);
  s.mode='focus';
  for(let i=0;i<=b.past.length*2+1;i++){
    const {kind,task}=step(s,b);
    if(kind==='empty'){
      advance(s,b);
      assert.equal(s.mode,'guide');
      assert.equal(s.position,bookmark.position);
      assert.deepEqual(s.drafts,bookmark.drafts);
      return rounds;
    }
    if(kind==='round'){rounds.push([]);advance(s,b);continue}
    assert.equal(task.skill,pastKey);
    const value=task.models[0];
    rounds.at(-1).push(value);
    assert(submit(s,b,value).independent);
    assert.equal(submit(s,b,value),undefined);
    advance(s,b);
  }
  assert.fail('exhaustion loop');
}
assert.equal(original.length,2);
for(const count of [0,1,2]){
  const s=start(), b={...bank,past:bank.past.slice(0,count)};
  assert.equal(practice(s,b).flat().length,count);
  assert.equal(practice(s,b).flat().length,0);
}
const repeated={...bank,past:[bank.past[0],{...bank.past[0],id:'copy'}]};
assert.equal(practice(start(),repeated).flat().length,1);
function replay(mixed) {
  let s=start(),rounds=[];
  const trajectory=[];
  for(let n=0;n<25;n++){
    const {kind,task:t,day,title}=step(s);
    if(kind==='end')break;
    if(kind==='teach'){trajectory.push({day,kind,title});advance(s,bank);continue}
    if(t.id==='p3'){
      s.drafts[t.id]='Si llueve,';
      rounds=practice(s);
      assert.deepEqual(rounds.map(r=>r.length),[2,2,2]);
      assert.equal(new Set(rounds.flat().map(norm)).size,6);
      assert.equal(practice(s).flat().length,0);
      s=copy(s);
      assert.equal(s.drafts.p3,'Si llueve,');
    }
    const gap=kind==='gap';
    const answer=gap?t.contrast.answer:t.models[0];
    if(mixed&&t.id==='d2')s.aided.d2=true;
    const input=mixed?({p1:'Voy a poner las botas.',p5:'me',d1:'Llevo tres meses corriendo.',
      c1:'Quizá use otra cosa.'}[t.id]??answer):answer;
    const event=submit(s,bank,input);
    const restored=copy(s);
    assert.equal(submit(restored,bank,input),undefined);
    assert.deepEqual(restored,s);
    assert(!JSON.stringify(s.log).includes('Quizá'));
    if(gap||event.help)assert(!event.independent);
    trajectory.push({id:t.id,day,kind,cue:t.fr,opening:kind==='reply'?t.opening:null,
      supplied:gap?t.contrast:[],syntheticAnswer:input,observed:event});
    advance(s,bank);
  }
  assert.equal(step(s).kind,'end');
  assert.deepEqual(trajectory.filter(t=>/^g/.test(t.id)).map(t=>t.syntheticAnswer).sort(),
    ['gusta','gustan','gustaron','gustó']);
  assert.equal(s.log.length,19);
  assert.equal(s.done.c5.day,4);
  assert.equal(s.done.c5.independent,true);
  assert.equal(s.done.d7.day,8);
  if(mixed){
    assert.equal(s.done.p1.target,'?');
    assert.equal(s.done.c1.message,'?');
    assert.equal(s.done.d1.message,'y');
    assert.equal(s.done.d1.target,'n');
    assert.equal(s.done.d2.independent,false);
  }
  return {rounds,trajectory};
}
const clean=replay(false), mixed=replay(true);
json('replay.json',{history:'Scripted mixed answers, no persistence or learning estimate',...mixed});
json('boundary.json',{
  goal:'COMPOSE',unit:'Vêtements et boutiques',target:'reflexive',context:p1.context,
  supplied:{opening:p1.opening,cue:p1.fr,help:false},expected:{actor:'yo',action:'ponerse',object:p1.argument},
  accepted:p1.models,communicationOnly:p1.bypass,observations:[
    'Me voy a poner las botas','Voy a ponerme las botas','Me pondré las botas',
    'Voy a poner las botas','Te vas a poner las botas','Tal vez salga en sandalias'
  ].map(synthetic=>({synthetic,...assess(p1,synthetic)})),later:clean.trajectory.find(t=>t.id==='c5'),
  actualRetention:null,liveCredit:null
});
report();
build();
console.log('Journey, finite pool, synthetic restore, evidence and demo OK');
