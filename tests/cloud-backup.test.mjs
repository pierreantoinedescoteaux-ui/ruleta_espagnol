import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyRecovery,publish,checkedEntries,decodeCopy,inspectSave,keepHistory} from '../js/backup-data.js';
import {load,grade,importData,exportData} from '../js/store.js';
import {draftTrip} from '../js/trip-plan.js';
import {defaultSections} from '../js/trip-sections.js';
import {recordTask} from '../js/independent.js';

const raw=xp=>{
  const st=load();
  grade(st,'dar|pret|3',0);
  st.xp=xp;
  st.settings.learningGoal=draftTrip(st,{by:'2027-02-02',groups:defaultSections},null,'2026-12-22');
  recordTask(st,'a1-origine','self',+new Date('2026-12-22T13:00:00'));
  return JSON.stringify(st);
};
const yes=()=>true;
function memory(){
  let n=0;
  return {
    body:new Map(),entries:[],
    newId(){return String(++n).padStart(20,'0')},
    async list(){return this.entries},
    async put(id,body){assert.ok(!this.body.has(id));this.body.set(id,body)},
    async drop(id){this.body.delete(id)},
    async get(id){return this.body.get(id)},
    async commit(old,rows,expired,current){
      assert.ok(current());assert.equal(old,this.entries[0]?.id||null);
      this.entries=rows;
      for(const row of expired)this.body.delete(row.id);
    }
  };
}

test('a backup round trip preserves word-independent grades, plan and history without session credentials',async()=>{
  const v=memory(),source=raw(120);
  const [first]=await publish(v,source,null,yes);
  const text=await decodeCopy(await v.get(first.id),first);
  const data=importData(text);
  assert.deepEqual(data.items,JSON.parse(source).items);
  assert.equal(data.settings.learningGoal.slots[0].done,'2026-12-22');
  assert.equal(data.settings.practiceDays['2026-12-22'].tasks['a1-origine'],1);
  assert.deepEqual(data,importData(exportData(JSON.parse(source))));
  await publish(v,source,first.id,yes);
  assert.equal(v.body.size,1);
});

test('fresh phone and stale writer cannot replace a completed save',async()=>{
  const v=memory();
  const [a]=await publish(v,raw(120),null,yes);
  assert.equal(await inspectSave(JSON.stringify(load())),null);
  await assert.rejects(publish(v,JSON.stringify(load()),a.id,yes),{code:'empty'});
  await assert.rejects(publish(v,raw(70),null,yes),{code:'conflict'});
  const [b]=await publish(v,raw(200),a.id,yes);
  await assert.rejects(publish(v,raw(140),a.id,yes),{code:'conflict'});
  assert.equal(v.entries[0],b);
  assert.equal(v.body.size,2);
});

test('no published revision when the file changes in transit, goes offline or the source changes',async()=>{
  const v=memory();
  const [a]=await publish(v,raw(120),null,yes);
  const read=v.get.bind(v);
  v.get=async()=>({bytes:new Uint8Array([13]),format:'json'});
  await assert.rejects(publish(v,raw(180),a.id,yes),{code:'invalid'});
  v.get=async()=>{throw Error('offline')};
  await assert.rejects(publish(v,raw(180),a.id,yes),/offline/);
  v.get=read;
  await assert.rejects(publish(v,raw(180),a.id,()=>v.body.size===1),{code:'changed'});
  assert.equal(v.body.size,1);assert.equal(v.entries[0],a);
  await assert.rejects(decodeCopy(await v.get(a.id),{...a,hash:'0'.repeat(64)}),{code:'invalid'});
  const invalid=JSON.parse(raw(400));invalid.items={bad:1};
  await assert.rejects(publish(v,JSON.stringify(invalid),a.id,yes),{code:'invalid'});
  assert.equal(v.entries[0],a);
  assert.equal((await publish(v,raw(200),a.id,yes))[0].xp,200);
});

test('history retains distinct days across year changes, four older weeks and a recent rollback',async()=>{
  const v=memory();
  for(let i=0;i<51;i++){
    const now=new Date(2026,11,i+1,13);
    await publish(v,raw(100+i),v.entries[0]?.id||null,yes,now);
    checkedEntries(v.entries);
  }
  assert.equal(v.entries.length,11);
  assert.deepEqual(v.entries.slice(0,7).map(e=>e.xp),[150,149,148,147,146,145,144]);
  const first=v.entries[0];
  const extra=await publish(v,raw(160),first.id,yes,new Date(2026,11,51,14));
  assert.equal(extra.length,12);
  assert.equal(extra[1],first);assert.equal(v.body.size,12);
  assert.deepEqual(keepHistory(extra),extra);
  assert.throws(()=>checkedEntries([first,first]));
  assert.throws(()=>checkedEntries([{...first,id:'../not-a-snapshot'}]));
});

test('restoring one user never imports the previous browser profile’s absent optional settings',async()=>{
  const {restoredProfile}=await import('../js/store.js');
  const a=JSON.parse(raw(260));
  delete a.settings.practiceDays;
  delete a.settings.wordThemes;
  const next=restoredProfile(exportData(a));
  assert.equal(next.xp,260);
  assert.equal(next.settings.wordThemes,undefined);
  assert.equal(next.settings.practiceDays,undefined);
  assert.equal(next.settings.autoMic,false);
  assert.ok(next.items['dar|pret|3']);
});

test('private first activation tests recovery without publishing or retaining a test profile',async()=>{
  const v=memory();
  await publish(v,raw(70),null,yes);
  const before=structuredClone(v.entries);
  await verifyRecovery(v,yes);
  assert.deepEqual(v.entries,before);
  assert.equal(v.body.size,1);
  const read=v.get.bind(v);
  v.get=async()=>({format:'json',bytes:new Uint8Array(5)});
  await assert.rejects(verifyRecovery(v,yes),{code:'invalid'});
  assert.equal(v.body.size,1);
  v.get=read;
  let runs=0;
  await assert.rejects(verifyRecovery(v,()=>++runs===1),{code:'changed'});
  assert.equal(v.body.size,1);
  assert.deepEqual(v.entries,before);
});
