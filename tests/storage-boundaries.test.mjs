import assert from 'node:assert/strict';
import test from 'node:test';
import { dueCount, exportData, grade, importData, load, makeSession, previewSeed, save, weakItems } from '../js/store.js';
import { readReports, reportText, saveReport } from '../js/feedback.js';
import { keepRound, readRound } from '../js/verb-round.js';
import { VERBS } from '../js/verbs.js';
import { createCard } from '../js/notebook.js';
import { keyFor } from '../js/stars.js';
import { recordWord, sprintReady } from '../js/review.js';
import { mistakes } from '../js/mistakes.js';
import { recordTask } from '../js/independent.js';

const key='ruleta.v1';
const form='dar|pret|3';
function device(t,initial={}) {
  const rows=new Map([[key, JSON.stringify(initial)]]);
  const storage={
    get length(){return rows.size},
    key:i=>[...rows.keys()][i],
    getItem:k=>rows.get(k) ?? null,
    setItem:(k,v)=>rows.set(k,v)
  };
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  return storage;
}

test('reject invalid backups before touching the working save, then retry with a valid v1 file',t=>{
  const storage=device(t,{items:{},xp:90});
  const before=storage.getItem(key);
  const good=exportData(load());
  for(const text of ['{','null',JSON.stringify({...JSON.parse(good),v:2}),exportData({}),
    ...[null,[],false,{'dar|pret|9':{g:3}},{bad:{g:3}},
      ...[null,[],{g:4},{g:1,n:-1},{g:0,d:'soon'},{g:3,recallDays:[1]}].map(row=>({[form]:row}))
    ].map(items=>exportData({items})),
    ...[{xp:'90'},{total:-3},{streak:1.25},{dayCount:Number.MAX_SAFE_INTEGER+1},
      {settings:[]},{settings:{tenses:'pres'}}].map(fields=>exportData({items:{},...fields}))]){
    assert.throws(()=>importData(text),undefined,text);
    assert.equal(storage.getItem(key),before);
  }
  assert.deepEqual(importData(good),load());
});

test('a damaged local form does not block Mes erreurs, review or the next backup',t=>{
  const storage=device(t,{xp:80,total:'bad',items:{
    [form]:{g:0,l:1,d:0},'hablar|pres|0':null,'retirado|pret|3':{g:3}
  }});
  const before=storage.getItem(key);
  const st=load();
  assert.deepEqual(weakItems(st).map(it=>it.key),[form]);
  assert.equal(dueCount(st),1);
  assert.equal(makeSession(st,{review:true}).next().key,form);
  assert.equal(st.total,0);
  assert.equal(st.xp,80);
  assert.equal(storage.getItem(key),before);
  assert.deepEqual(importData(exportData(st)).items,{[form]:{g:0,l:1,d:0},'retirado|pret|3':{g:3}});
});

test('grade a legacy sparse form, preserving opt-outs and upgrading the old Tous pool',t=>{
  const storage=device(t,{xp:380,items:{[form]:{g:1}},settings:{pool:67,autoMic:false}});
  const st=load();
  assert.equal(st.settings.pool,VERBS.length);
  assert.equal(st.settings.autoMic,false);
  const row=grade(st,form,0);
  assert.deepEqual([row.n,row.l,row.i],[1,1,0]);
  assert.ok(Number.isFinite(row.e));
  assert.ok(save(st));
  const copy=importData(exportData(load()));
  assert.equal(copy.xp,380);
  assert.equal(makeSession(copy,{review:true}).next().key,form);
  assert.equal(JSON.parse(storage.getItem(key)).items[form].e,row.e);
});

test('unknown saved tenses cannot turn a round into an unsupported conjugation',t=>{
  device(t,{settings:{tenses:{pres:false,pret:false,irA:false,fut:false,retired:true}}});
  const st=load();
  for(const copy of [st,importData(exportData(st))]){
    assert.equal(makeSession(copy).next().tense,'pres');
  }
});

test('a read denial or quota failure leaves prior progress intact and allows retry',t=>{
  const storage=device(t,{xp:237,items:{}});
  const before=storage.getItem(key);
  const {getItem,setItem}=storage;
  storage.getItem=()=>{throw new Error('denied')};
  storage.setItem=()=>{throw new Error('quota')};
  assert.equal(load().xp,0);
  storage.getItem=getItem;
  const st=load();
  grade(st,form,1);
  assert.equal(save(st),false);
  assert.equal(getItem(key),before);
  assert.deepEqual(importData(exportData(st)),st);
  storage.setItem=setItem;
  assert.ok(save(st));
  assert.deepEqual(load(),st);
});

test('resume an ungraded Roulette turn after reload or backup without granting credit',t=>{
  device(t);
  const st=load(),session=makeSession(st);
  const current={...session.next(),support:'table',hinted:true,typed:'private reply'};
  keepRound(st,{session,len:5,xp:0,res:[],attempts:[]},current);
  assert.ok(save(st));
  const text=exportData(st);
  assert.doesNotMatch(text,/private reply/);
  for(const copy of [load(),importData(text)]){
    const goal=copy.settings.lastGoal;
    const restored=readRound(copy,goal);
    assert.equal(restored.current.key,current.key);
    assert.equal(restored.current.support,'table');
    assert.equal(restored.n,0);
    goal.round.draw.n++;
    assert.equal(readRound(copy,goal),undefined);
    assert.deepEqual([copy.total,copy.xp,copy.dayCount],[0,0,0]);
  }
});

test('a malformed preview or corrupt counters cannot hide a valid source save',t=>{
  const storage=device(t,{xp:237});
  const original=storage.getItem(key);
  storage.setItem('broken','{');
  storage.setItem('corrupt',JSON.stringify({xp:'bad',items:{[form]:null}}));
  assert.equal(previewSeed(['broken','corrupt',key],storage),original);
  assert.equal(storage.getItem(key),original);
  assert.equal(storage.length,3);
});

test('a completed independent task counts as activity even when it grants no XP or words',t=>{
  const storage=device(t);
  const st=load();
  storage.setItem('settings',JSON.stringify(st));
  recordTask(st,'example','solo');
  storage.setItem('task',JSON.stringify(st));
  storage.setItem('older','{"xp":100}');
  assert.equal(previewSeed(['settings','task','older'],storage),storage.getItem('task'));
});

test('three meanings of mango retain separate recall, errors, favorites and notes',t=>{
  device(t);
  const st=load();
  const cards=st.notebook.cards;
  for(const fr of ['Mangue','Manguier','Manche (d’un outil)']){
    cards.push(createCard({es:'mango',fr,pos:'Nom'},null,cards));
  }
  const [fruit,tree,handle]=cards;
  recordWord(st,fruit,'recalled');
  recordWord(st,tree,'miss');
  st.saved.push(keyFor(handle));
  st.notebook.notes[keyFor(handle)]='outil';
  assert.ok(save(st));
  for(const copy of [load(),importData(exportData(st))]){
    const restored=copy.notebook.cards;
    assert.deepEqual(restored.map(keyFor),cards.map(keyFor));
    assert.deepEqual(restored.map(c=>sprintReady(copy,c)),[true,false,false]);
    assert.deepEqual(mistakes(copy).words.map(keyFor),[keyFor(tree)]);
    assert.deepEqual(copy.saved,[keyFor(handle)]);
    assert.deepEqual(copy.notebook.notes,{[keyFor(handle)]:'outil'});
  }
});

test('one unreadable vocabulary entry cannot erase a different sense or its due date',t=>{
  const storage=device(t);
  const st=load();
  const item=createCard({es:'muñeca',fr:'Poupée',pos:'Nom'},null,[]);
  st.notebook.cards.push(item);
  recordWord(st,item,'miss');
  const damaged=structuredClone(st);
  damaged.wordReview.other={missed:true,due:'soon'};
  damaged.evidence.other={shown:'yes'};
  storage.setItem(key,JSON.stringify(damaged));
  assert.throws(()=>importData(exportData(damaged)));
  const copy=load();
  assert.deepEqual(copy.wordReview,st.wordReview);
  assert.deepEqual(copy.evidence,st.evidence);
  assert.deepEqual(mistakes(copy).words.map(keyFor),[keyFor(item)]);
  assert.ok(save(copy));
  assert.deepEqual(load(),st);
});

test('ignore one broken report, keep progress separate and retry after a failed note update',t=>{
  const storage=device(t,{xp:237,items:{}});
  const valid={id:'one',rating:'up',screen:'Roulette',prompt:'dar',note:'test',version:'1',date:'2026-10-01T00:00:00Z'};
  saveReport(storage,{...valid,id:'broken',date:['2026-09-01']});
  saveReport(storage,valid);
  assert.deepEqual(readReports(storage),[valid]);
  const edited={...valid,note:'new detail'};
  const {setItem}=storage;
  storage.setItem=()=>{throw new Error('quota')};
  assert.throws(()=>saveReport(storage,edited),/quota/);
  assert.deepEqual(readReports(storage),[valid]);
  storage.setItem=setItem;
  saveReport(storage,edited);
  assert.deepEqual(readReports(storage),[edited]);
  assert.doesNotMatch(exportData(load()),/new detail/);
  assert.doesNotMatch(reportText(readReports(storage)),/237/);
});

test('the live session protects a newer tab, malformed data and a failed read',t=>{
  const storage=device(t,{xp:5});
  const messages=[];
  const status=reason=>messages.push(reason);
  const stale=load(status);
  storage.setItem(key,'{"xp":171}');
  assert.equal(load().xp,171); // a lookup cannot rebase this lesson
  assert.equal(save(stale),false);
  assert.equal(messages.at(-1),'conflict');
  assert.equal(save({...stale},{restore:true}),false);
  assert.equal(load().xp,171);
  storage.setItem(key,'{');
  const fresh=load(status);
  assert.equal(save(fresh),false);
  assert.equal(messages.at(-1),'damaged');
  assert.equal(storage.getItem(key),'{');
  assert.ok(save({...fresh,xp:90},{restore:true}));
  assert.equal(load().xp,90);
  const read=storage.getItem;
  storage.getItem=()=>{throw new Error('unavailable')};
  const blank=load(status);
  storage.getItem=read;
  assert.equal(save(blank),false);
  assert.equal(messages.at(-1),'blocked');
  assert.equal(load().xp,90);
});

test('failed draft edits keep their own retry, real practice still warns, stale drafts cannot overwrite',t=>{
  const storage=device(t,{xp:12});
  const notices=[];
  const st=load(reason=>notices.push(reason));
  const write=storage.setItem;
  storage.setItem=()=>{throw Error('quota')};
  assert.equal(save({...st,xp:50},{staged:true}),false);
  assert.equal(notices.length,0);
  assert.equal(save(st),false);
  assert.deepEqual(notices,['full']);
  storage.setItem=write;
  assert.ok(save(st));
  assert.equal(notices.at(-1),'');
  write(key,'{"xp":92}');
  assert.equal(save(st,{staged:true}),false);
  assert.equal(notices.at(-1),'conflict');
  assert.equal(load().xp,92);
});
