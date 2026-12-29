import {beta,signup,betaSession} from './signup.js';
import {storage} from './storage.js';

const day=86400000;
const sessionLife=30*day;
const endpoints=new Set(['login','logout','me','list','put','get','commit','drop']);
const status={waitlisted:403, invalid:400, expired:401, 'permission-denied':403, missing:404,
  conflict:409, large:413, 'resource-exhausted':429, quota:429, unavailable:503};
const reject=code=>{throw Object.assign(new Error(code),{code})};
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));

async function read(request,max){
  if(!request.body || Number(request.headers.get('Content-Length'))>max)reject('large');
  let length=0;
  const chunks=[];
  for await(const chunk of request.body){
    length+=chunk.length;
    if(length>max)reject('large');
    chunks.push(chunk);
  }
  try{
    const data=JSON.parse(await new Blob(chunks).text());
    if(data && typeof data==='object' && !Array.isArray(data))return data;
  }catch{}
  reject('invalid');
}
const allowed=(env,email)=>env.ALLOWED_EMAILS.split(',').some(x=>x.trim().toLowerCase()===email);

async function login(env,data,verify){
  const {nonce,credential}=data;
  if(typeof nonce!=='string'||!/^[0-9a-f]{64}$/.test(nonce) ||
    !credential||typeof credential!=='string')reject('invalid');
  let user;
  try{user=await verify(credential,nonce,env.GOOGLE_CLIENT_ID)}
  catch{reject('permission-denied')}
  const owner=allowed(env,user.email),withdraw=data.registration==='withdraw';
  if((withdraw && !beta(env)) ||
      (!owner && (!beta(env) || !withdraw && data.registration!=='beta100')))reject('permission-denied');
  const now=Date.now(), expiresAt=now+sessionLife;
  const token=hex(crypto.getRandomValues(new Uint8Array(32)));
  const db=env.DB;
  if(beta(env)){
    const result=await signup(db,user,owner,now,await hash(token),await hash(nonce),expiresAt,withdraw);
    if(result?.code)throw Object.assign(new Error(result.code),result);
    if(withdraw)return result;
    return {...user,token,expiresAt};
  }
  const [,insert]=await db.batch([
    db.prepare('DELETE FROM ruleta_sessions WHERE expires<=?').bind(now),
    db.prepare('INSERT OR IGNORE INTO ruleta_sessions(digest,uid,email,nonce,expires) VALUES(?,?,?,?,?)')
      .bind(await hash(token),user.uid,user.email,await hash(nonce),expiresAt)
  ]);
  if(insert.meta.changes!==1)reject('permission-denied');
  return {...user,token,expiresAt};
}

async function session(env,auth,action){
  if(!/^Bearer [0-9a-f]{64}$/.test(auth))reject('expired');
  const digest=await hash(auth.slice(7)),db=env.DB;
  if(action==='logout'){
    // Retain the nonce long enough to reject login replay.
    await db.prepare('UPDATE ruleta_sessions SET revoked=1 WHERE digest=?').bind(digest).run();
    return;
  }
  const now=Date.now();
  const row=beta(env)?await betaSession(db,digest,now):await db.prepare('SELECT uid,email,expires FROM ruleta_sessions WHERE digest=? AND revoked=0 AND expires>?')
    .bind(digest,now).first();
  if(!row)reject('expired');
  if(row.kind!=='member' && (!allowed(env,row.email) ||
      (beta(env) && (row.kind==='waiting' || row.owner && row.owner!==row.uid))))reject('expired');
  if(row.expires<now+sessionLife-day){
    row.expires=now+sessionLife;
    const updated=await db.prepare('UPDATE ruleta_sessions SET expires=max(expires,?) WHERE digest=? AND revoked=0 AND expires>?')
      .bind(row.expires,digest,now).run();
    if(updated.meta.changes!==1)reject('expired');
  }
  return {uid:row.uid,email:row.email,expiresAt:row.expires};
}

export function service(origin,verify){
  return {async fetch(request,env){
    const url=new URL(request.url);
    const action=url.pathname.startsWith('/v1/')?url.pathname.slice(4):'';
    const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
    const send=(body,code=200)=>Response.json(body,{status:code,headers});
    if(request.headers.get('Origin')!==origin || !endpoints.has(action) || url.search)
      return send({code:'permission-denied'},403);
    headers['Access-Control-Allow-Origin']=origin;
    if(request.method==='OPTIONS'){
      return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST',
        'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'}});
    }
    if(request.method!=='POST'||request.headers.get('Content-Type')?.split(';')[0]!=='application/json')
      return send({code:'invalid'},400);
    if(env.ENABLED!=='yes'||!env.GOOGLE_CLIENT_ID||!env.ALLOWED_EMAILS||!env.DB||!env.LIMIT)
      return send({code:'unavailable'},503);
    if(beta(env) && !/^[^@,\s]+@[^@,\s]+$/.test(env.ALLOWED_EMAILS.trim()))
      return send({code:'unavailable'},503);
    try{
      const auth=request.headers.get('Authorization')||'';
      const key=request.headers.get('CF-Connecting-IP')||'local';
      const rate=await env.LIMIT.limit({key:action==='login'?'login:'+key:'sync:'+key});
      if(!rate.success)reject('resource-exhausted');
      if(action==='login')return send(await login(env,await read(request,16384),verify));
      const user=await session(env,auth,action);
      if(action==='logout')return send({ok:true});
      if(action==='me')return send(user);
      const data=await read(request,action==='put'?1280000:16384);
      // Reserve room in the free D1 database for all 100 histories. The
      // private owner retains the existing larger export limit.
      const member=beta(env) && !allowed(env,user.email);
      return send(await storage(env.DB,user.uid,action,data,member));
    }catch(e){
      const code=Object.hasOwn(status,e?.code)?e.code:'unavailable';
      if(code==='unavailable')console.error(JSON.stringify({action,code}));
      return send(code==='waitlisted'?{code,position:e.position}:{code},status[code]);
    }
  }};
}
