import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPair, SignJWT, createLocalJWKSet, exportJWK} from 'jose';
import {server} from './test-server.mjs';
import {identity} from './identity.js';
import production from './index.js';

const origin='http://127.0.0.1:8790';
const nonce=()=>crypto.randomUUID().replaceAll('-','').repeat(2);
const client='123456-demo.apps.googleusercontent.com';

test('Google sign-in validates signed claims, client, freshness and popup binding',async()=>{
  const {privateKey,publicKey}=await generateKeyPair('RS256');
  const keys=createLocalJWKSet({keys:[await exportJWK(publicKey)]});
  const now=Math.floor(Date.now()/1000);
  const claims={sub:'123456',email:'TEST@gmail.com',email_verified:true,nonce:nonce(),
    iss:'https://accounts.google.com',aud:client,iat:now,exp:now+300};
  const verify=async change=>identity(keys,await new SignJWT({...claims,...change})
    .setProtectedHeader({alg:'RS256'}).sign(privateKey),claims.nonce,client);
  assert.deepEqual(await verify(),{email:'test@gmail.com',uid:'123456'});
  for(const change of [{iss:'invalid'},{aud:'another'},{iat:now-3600},{exp:now-600},
      {nonce:nonce()},{email_verified:false},{email:'test@example.org'},{azp:'other'},{sub:''}])
    await assert.rejects(verify(change));
});

test('production starts closed even for the real app origin',async()=>{
  const request=new Request('https://example.org/v1/login',{method:'POST',headers:{
    Origin:'https://pierreantoinedescoteaux-ui.github.io','Content-Type':'application/json'},body:'{}'});
  for(const env of [{},{ENABLED:'no',GOOGLE_CLIENT_ID:client},{ENABLED:'yes',GOOGLE_CLIENT_ID:client,DB:{},LIMIT:{}}])
    assert.equal((await production.fetch(request,env)).status,503);
});

test('local Worker with D1 gates sessions, quota, ownership, expiry, stale updates and revocation',async t=>{
  const mf=await server();
  t.after(()=>mf.dispose());
  const db=await mf.getD1Database('DB');
  const url=await mf.ready;
  async function call(action,body={},token,expected=200,from=origin){
    const r=await fetch(new URL('/v1/'+action,url),{method:'POST',
      headers:{Origin:from,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
      body:JSON.stringify(body)});
    assert.equal(r.status,expected,action+' '+r.status);
    assert.equal(r.headers.get('cache-control'),'no-store');
    assert.equal(r.headers.get('access-control-allow-origin'),from===origin?origin:null);
    return r.json();
  }
  const login=(name,n=nonce(),status=200)=>call('login',{credential:'test-'+name,nonce:n},null,status);
  await call('list',{},null,401);
  await call('login',{},null,403,'https://example.org');
  await call('login',{credential:'a'.repeat(17000)},null,413);
  await login('other',nonce(),403);
  await login('alice','bad',400);
  const n=nonce();
  const {token:a}=await login('alice',n);
  await login('alice',n,403);
  const {token:b}=await login('bob');
  assert.equal((await call('me',{},a)).uid,'alice');
  const stored=await db.prepare('SELECT digest,nonce FROM ruleta_sessions WHERE uid=?').bind('alice').first();
  assert.notEqual(stored.digest,a);
  assert.notEqual(stored.nonce,n);
  const id='a'.repeat(20), data={id,format:'json',body:'e30='};
  const row={id,hash:'1'.repeat(64),xp:7,day:'2026-12-15',at:Date.now()};
  const commit={expected:null,entries:[row]};
  await call('put',data,a);
  await call('commit',commit,a,409);
  await call('get',{id,uid:'alice'},b,404);
  await call('drop',{id,uid:'alice'},b,404);
  assert.equal((await call('get',{id},a)).body,data.body);
  await call('commit',commit,a);
  assert.deepEqual(await call('list',{uid:'alice'},b),{entries:[]});
  await call('drop',{id},a,404);
  await call('commit',commit,a,409);
  await db.prepare("UPDATE ruleta_sessions SET expires=? WHERE uid='alice'").bind(Date.now()+3600000).run();
  assert.ok((await call('me',{},a)).expiresAt>Date.now()+29*86400000);
  await call('logout',{},a);
  await call('list',{},a,401);
  await login('alice',n,403);
  const fresh=await login('alice');
  assert.deepEqual((await call('list',{},fresh.token)).entries,[row]);
  await db.prepare("UPDATE ruleta_sessions SET expires=0 WHERE uid='bob'").run();
  await call('list',{},b,401);
  await call('put',{...data,body:'A'.repeat(1280000)},fresh.token,413);
});

test('quota errors stop before writing data',async t=>{
  const mf=await server(0,{DENY:'yes'});
  t.after(()=>mf.dispose());
  const r=await fetch(new URL('/v1/login',await mf.ready),{method:'POST',
    headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});
  assert.equal(r.status,429);
  assert.equal((await r.json()).code,'resource-exhausted');
});
