import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {server} from './test-server.mjs';

const origin='http://127.0.0.1:8790';
const nonce=()=>crypto.randomUUID().replaceAll('-','').repeat(2);
const enabled={REGISTRATION:'beta100',ALLOWED_EMAILS:'alice@example.org'};

async function setup(t,options=enabled){
  const mf=await server(0,options);
  t.after(()=>mf.dispose());
  const db=await mf.getD1Database('DB'),url=await mf.ready;
  async function call(action,body={},token){
    const response=await fetch(new URL('/v1/'+action,url),{method:'POST',
      headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
      body:JSON.stringify(body)});
    assert.equal(response.headers.get('cache-control'),'no-store');
    return {status:response.status,...await response.json()};
  }
  const login=(uid,registration='beta100',n=nonce())=>call('login',
    {credential:'test-'+uid,nonce:n,registration,uid:'alice',email:'alice@example.org',kind:'owner'});
  const count=async sql=>(await db.prepare('SELECT COUNT(*) n FROM '+sql).first()).n;
  return {db,call,login,count};
}

test('only the explicit deployment and client gates enroll new subjects',async t=>{
  const {login,count}=await setup(t,{ALLOWED_EMAILS:'alice@example.org'});
  assert.equal((await login('bob')).status,403);
  assert.equal((await login('alice','withdraw')).status,403);
  assert.equal((await login('alice')).status,200);
  assert.equal(await count('ruleta_signups'),0);
});

test('beta refuses misconfiguration and never silently elects an owner',async t=>{
  const {login,count}=await setup(t,{REGISTRATION:'beta100'});
  assert.equal((await login('alice')).status,503);
  assert.equal(await count('ruleta_signups'),0);
});

test('100 total seats, stable ordered waitlist, replay and privacy under concurrent sign-in',async t=>{
  const {db,login,call,count}=await setup(t);
  assert.equal((await login('bob',null)).status,403);
  assert.equal((await login('auth-fail')).status,403);
  assert.equal(await count('ruleta_signups'),0);
  assert.deepEqual(await login('bob','withdraw'),{status:200,withdrawn:false});
  assert.equal(await count('ruleta_signups'),0);
  const same=nonce();
  const duplicates=await Promise.all(Array.from({length:2},()=>login('bob','beta100',same)));
  assert.deepEqual(duplicates.map(x=>x.status).sort(),[200,403]);
  const bob=duplicates.find(x=>x.token);
  assert.equal(bob.uid,'bob');
  assert.equal((await login('other','beta100',same)).code,'permission-denied');
  assert.equal(await count('ruleta_signups'),1);
  // Attempt numbers through and beyond the boundary race for the final
  // seats. Independent accounts cannot claim the owner's reserved seat.
  const attempts=[];
  for(let i=0;i<105;i+=7){
    attempts.push(...await Promise.all(Array.from({length:7},(_,j)=>login('user'+(i+j)))));
  }
  assert.equal(attempts.filter(r=>r.token).length,98);
  const waiting=attempts.filter(r=>r.code==='waitlisted');
  assert.equal(waiting.length,7);
  assert.deepEqual(waiting.sort((a,b)=>a.position-b.position),Array.from({length:7},(_,i)=>
    ({status:403,code:'waitlisted',position:i+1})));
  const owner=await login('alice',null); // Already-installed private client.
  assert.equal(owner.status,200);
  assert.equal(await count("ruleta_signups WHERE kind!='waiting'"),100);
  assert.equal(await count('ruleta_sessions'),100);
  assert.equal(await count('ruleta_state'),0);
  const [first,second,third]=(await db.prepare("SELECT uid FROM ruleta_signups WHERE kind='waiting' ORDER BY ticket").all()).results;
  const proof=nonce();
  assert.deepEqual(await login(second.uid,'beta100',proof),waiting[1]);
  assert.equal((await login(second.uid,'withdraw',proof)).code,'permission-denied');
  assert.equal(await count("ruleta_sessions WHERE uid IN (SELECT uid FROM ruleta_signups WHERE kind='waiting')"),0);
  assert.equal((await call('list',{uid:first.uid})).status,401);
  assert.equal((await login('bob')).status,200);
  const withdraw=nonce();
  assert.deepEqual(await login(second.uid,'withdraw',withdraw),{status:200,withdrawn:true});
  assert.equal((await login(second.uid,'beta100',withdraw)).code,'permission-denied');
  assert.deepEqual(await login(second.uid,'withdraw'),{status:200,withdrawn:false});
  assert.deepEqual(await login('bob','withdraw'),{status:200,withdrawn:false});
  assert.deepEqual(await login('alice','withdraw'),{status:200,withdrawn:false});
  assert.deepEqual(await login(third.uid),waiting[1]);
  assert.deepEqual(await login(second.uid),waiting.at(-1));

  const data={format:'gzip',id:'a'.repeat(20),body:Buffer.alloc(160000).toString('base64')};
  assert.equal((await call('put',data,bob.token)).status,200);
  assert.equal((await call('get',{id:data.id,uid:'bob'},owner.token)).status,404);
  assert.equal((await call('list',{uid:'alice'},bob.token)).status,200);
  const big={...data,id:'b'.repeat(20),body:Buffer.alloc(160001).toString('base64')};
  assert.equal((await call('put',big,bob.token)).status,413);
  assert.equal((await call('put',big,owner.token)).status,200);
  assert.equal((await call('get',{id:data.id},bob.token)).body,data.body);

  const migration=await readFile(new URL('signup.sql',import.meta.url),'utf8');
  for(const s of migration.split(';'))if(s.trim())await db.prepare(s).run();
  assert.equal(await count('ruleta_signups'),107);
  assert.equal((await call('me',{},bob.token)).uid,'bob');
  // A synthetic operator releases a member. A new applicant must not
  // jump ahead of a waiting member who hasn't returned yet.
  await db.prepare("DELETE FROM ruleta_signups WHERE uid='bob'").run();
  assert.equal((await call('me',{},bob.token)).status,401);
  assert.deepEqual(await login('other'),waiting.at(-1));
  assert.equal((await login(first.uid)).uid,first.uid);
  assert.equal(await count("ruleta_signups WHERE kind!='waiting'"),100);
  assert.deepEqual(await login(third.uid),waiting[0]);
});
