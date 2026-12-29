import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {storage} from './storage.js';
import {keepHistory,publish,decodeCopy} from '../js/backup-data.js';

const schema=readFileSync(new URL('storage.sql',import.meta.url),'utf8');

// Exercise real SQLite constraints and transactions, including an injected
// failure in the middle of publication. D1 batches serialize whole batches.
function database(t){
  const sql=new DatabaseSync(':memory:');
  t.after(()=>sql.close());
  sql.exec(schema);
  sql.exec(schema);
  const db={
    sql,
    prepare(text){
      const statement=sql.prepare(text);
      return {bind(...args){
        return {
          first:()=>statement.get(...args),
          run:()=>statement.columns().length
            ? {results:statement.all(...args).map(row=>({...row}))}
            : {meta:statement.run(...args)}
        };
      }};
    },
    batch(statements){
      sql.exec('BEGIN');
      try{
        const result=statements.map(s=>s.run());
        sql.exec('COMMIT');
        return result;
      }catch(e){sql.exec('ROLLBACK');throw e}
    }
  };
  return db;
}
const day=86400000;
const id=n=>String(n).padStart(20,'0');
function row(n,at=Date.UTC(2026,11,1,12)+n*day){
  return {id:id(n),at,day:new Date(at).toISOString().slice(0,10),hash:String(n).padStart(64,'0'),xp:n};
}
function vault(db,user){
  const call=(action,data={})=>storage(db,user,action,data);
  return {
    call,
    list:async()=>(await call('list')).entries,
    put:r=>call('put',{id:r.id,format:'json',body:btoa(user+' '+r.id)}),
    get:r=>call('get',{id:r.id}),
    drop:r=>call('drop',{id:r.id}),
    async stage(r){
      await this.put(r);
      assert.equal(atob((await this.get(r)).body),user+' '+r.id);
    },
    commit:(r,old)=>call('commit',{expected:old[0]?.id??null,entries:keepHistory([r,...old])})
  };
}

test('the same snapshot ID and spoofed owner cannot cross accounts or expose staged copies',async t=>{
  const db=database(t),a=vault(db,'alice'),b=vault(db,'bob'),one=row(1);
  await a.put(one);
  assert.deepEqual(await b.call('list',{uid:'alice'}),{entries:[]});
  for(const action of ['get','drop'])
    await assert.rejects(b.call(action,{uid:'alice',id:one.id}),{code:'missing'});
  await assert.rejects(b.commit(one,[]),{code:'conflict'});
  await b.stage(one);
  await b.commit(one,[]);
  await assert.rejects(a.commit(one,[]),{code:'conflict'});
  assert.deepEqual(await a.list(),[]);
  assert.equal(atob((await a.get(one)).body),'alice '+one.id);
  await a.commit(one,[]);
  for(const who of [a,b]){
    await assert.rejects(who.put(one),{code:'conflict'});
    await assert.rejects(who.drop(one),{code:'missing'});
    assert.deepEqual(await who.list(),[one]);
  }
  assert.equal(atob((await b.get(one)).body),'bob '+one.id);
  assert.equal(atob((await a.get(one)).body),'alice '+one.id);
});

test('two writers reading the same state produce one winner and the losing batch cannot prune it',async t=>{
  const db=database(t),a=vault(db,'alice'),first=row(1),rivals=[row(2),row(3)];
  await a.stage(first);
  await a.commit(first,[]);
  for(const r of rivals)await a.stage(r);
  const old=await a.list();
  // Both requests now read the same head before either publishes.
  const results=await Promise.allSettled(rivals.map(r=>a.commit(r,old)));
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  const i=results.findIndex(r=>r.status==='fulfilled');
  assert.equal(results[1-i].reason.code,'conflict');
  const head=await a.list();
  assert.deepEqual(head,[rivals[i],first]);
  for(const r of head)await a.get(r);
  // A raced client cannot simply substitute the new head for its stale one.
  await assert.rejects(a.commit(rivals[1-i],head),{code:'conflict'});
  await a.drop(rivals[1-i]);
  await assert.rejects(a.put(rivals[i]),{code:'conflict'});
  assert.deepEqual(await a.list(),head);
});

test('a failed ID registration rolls publication back and leaves the staged copy retriable',async t=>{
  const db=database(t),a=vault(db,'alice'),r=row(1);
  await a.stage(r);
  db.sql.exec("CREATE TRIGGER abort_id BEFORE INSERT ON ruleta_commit_ids BEGIN SELECT RAISE(ABORT,'simulated failure'); END");
  await assert.rejects(a.commit(r,[]),/simulated failure/);
  assert.deepEqual(await a.list(),[]);
  db.sql.exec('DROP TRIGGER abort_id');
  await a.commit(r,[]);
  assert.deepEqual(await a.list(),[r]);
  assert.equal(atob((await a.get(r)).body),'alice '+r.id);
});

test('history follows the browser across weeks and ignores client attempts to replace, omit or resurrect rows',async t=>{
  const db=database(t),a=vault(db,'alice'),b=vault(db,'bob');
  const first=row(1);
  await b.stage(first);
  await b.commit(first,[]);
  let old=[];
  for(let i=1;i<=51;i++){
    const r=row(i);
    await a.stage(r);
    if(i===2){
      for(const entries of [[r],[r,{...first,xp:200}],[r,first,first]])
        await assert.rejects(a.call('commit',{expected:first.id,entries}),{code:'invalid'});
      assert.deepEqual(await a.list(),[first]);
    }
    await a.commit(r,old);
    old=keepHistory([r,...old]);
    assert.deepEqual(await a.list(),old);
  }
  assert.equal(old.length,11);
  const more=row(52,old[0].at+1000);
  await a.stage(more);
  await a.commit(more,old);
  const after=await a.list();
  assert.deepEqual(after,keepHistory([more,...old]));
  assert.equal(after.length,12);
  const stale=row(60,first.at);
  await a.stage(stale);
  await assert.rejects(a.commit(stale,old),{code:'conflict'});
  await a.drop(stale);
  const rows=db.sql.prepare('SELECT id FROM ruleta_snapshots WHERE uid=?').all('alice');
  assert.deepEqual(rows.map(x=>x.id).sort(),after.map(r=>r.id).sort());
  const pruned=Array.from({length:51},(_,i)=>row(i+1)).find(r=>!after.some(x=>x.id===r.id));
  await assert.rejects(a.get(pruned),{code:'missing'});
  await assert.rejects(a.put(pruned),{code:'conflict'});
  assert.equal(atob((await b.get(first)).body),'bob '+first.id);
});

test('temporary quota and expiry spare current history and release abandoned capacity',async t=>{
  const db=database(t),a=vault(db,'alice'),b=vault(db,'bob');
  await a.stage(row(1));
  await a.commit(row(1),[]);
  for(let i=2;i<=5;i++)await a.stage(row(i));
  await assert.rejects(a.put(row(6)),{code:'quota'});
  await assert.rejects(a.put(row(2)),{code:'conflict'});
  db.sql.exec('UPDATE ruleta_snapshots SET created=0');
  await assert.rejects(a.get(row(2)),{code:'missing'});
  await assert.rejects(a.commit(row(2),[row(1)]),{code:'conflict'});
  await b.stage(row(2));
  assert.equal(db.sql.prepare("SELECT count(*) AS n FROM ruleta_snapshots WHERE uid='alice'").get().n,1);
  await a.stage(row(6));
  await a.commit(row(6),[row(1)]);
  assert.deepEqual(await a.list(),[row(6),row(1)]);
  assert.equal(atob((await a.get(row(1))).body),'alice '+row(1).id);
});

test('canonical base64, byte boundary and revision metadata validation precede publication',async t=>{
  const db=database(t),a=vault(db,'alice'),r=row(1);
  const put=body=>a.call('put',{id:r.id,format:'gzip',body});
  for(const malformed of ['','ab+=x','a+b','a=b=',1234,'AA==\n','A===','AB==','AAB=','AAAA===='])
    await assert.rejects(put(malformed),{code:'invalid'});
  await assert.rejects(put(Buffer.alloc(950001).toString('base64')),{code:'large'});
  const body=Buffer.alloc(950000).toString('base64');
  await put(body);
  assert.equal((await a.get(r)).body,body);
  for(const bad of [{day:'2026-02-29'},{at:1.5},{xp:-1},{id:'../fake'},{hash:'z'.repeat(64)},{extra:1}]){
    await assert.rejects(a.commit({...r,...bad},[]),{code:'invalid'});
  }
  await a.commit(r,[]);
  assert.equal((await a.get(r)).body,body);
});

test('existing compressed browser publish, verify and restore roundtrip without an alternate export format',async t=>{
  const db=database(t),a=vault(db,'alice');
  const remote={
    list:a.list,newId:()=>id(1),
    put:(id,{bytes,format})=>a.call('put',{id,format,body:Buffer.from(bytes).toString('base64')}),
    async get(id){
      const {format,body}=await a.call('get',{id});
      return {format,bytes:Buffer.from(body,'base64')};
    },
    drop:id=>a.call('drop',{id}),
    commit:(expected,entries)=>a.call('commit',{expected,entries})
  };
  const raw=JSON.stringify({xp:42,items:{}});
  const [head]=await publish(remote,raw,null,()=>true);
  const restored=await decodeCopy(await remote.get(head.id),head);
  assert.deepEqual(JSON.parse(restored).data,JSON.parse(raw));
  assert.deepEqual(await publish(remote,raw,head.id,()=>true),[head]);
});

test('a corrected device clock does not block verified backup revisions',async t=>{
  const a=vault(database(t),'alice'),future=row(2),now=row(1);
  await a.stage(future);
  await a.commit(future,[]);
  await a.stage(now);
  await a.commit(now,[future]);
  assert.deepEqual(await a.list(),[now,future]);
});
