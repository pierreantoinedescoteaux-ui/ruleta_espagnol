import {checkedEntries,problem} from './backup-data.js';

function hex(length){
  return Array.from(crypto.getRandomValues(new Uint8Array(length)),n=>n.toString(16).padStart(2,'0')).join('');
}
function encode(bytes){
  let str='';
  for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(str);
}

// The Google credential is only used for the exchange. Keep the opaque app
// session separate from progress, exports, the service worker and localStorage.
// Compare grants in one transaction so a stale tab cannot erase a new login.
function sessions(scope){
  const db=new Promise((resolve,reject)=>{
    const open=indexedDB.open('ruleta-private-backup',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('grants');
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(problem('local'));
  });
  return async function access(expected,next){
    const connection=await db;
    return new Promise((resolve,reject)=>{
      const tx=connection.transaction('grants',expected===undefined?'readonly':'readwrite');
      const store=tx.objectStore('grants'),read=store.get(scope);
      let value;
      tx.oncomplete=()=>resolve(value);
      tx.onabort=()=>reject(problem('local'));
      read.onsuccess=()=>{
        value=read.result;
        if(expected===undefined)return;
        if((value?.grant??null)!==expected){
          reject(problem('changed'));
          tx.abort();return;
        }
        if(next)store.put(next,scope);
        else store.delete(scope);
      };
    });
  };
}

async function gis(){
  if(!window.google?.accounts?.id){
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://accounts.google.com/gsi/client';
      script.async=true;
      script.referrerPolicy='strict-origin-when-cross-origin';
      const timer=setTimeout(fail,15000);
      function fail(){clearTimeout(timer);script.remove();reject(problem('google'))}
      script.onerror=fail;
      script.onload=()=>{clearTimeout(timer);resolve()};
      document.head.append(script);
    });
  }
  if(!window.google?.accounts?.id)throw problem('google');
  return window.google.accounts.id;
}

export function provider({endpoint,clientId}){
  const url=new URL(endpoint);
  const local=url.hostname==='127.0.0.1' && location.hostname==='127.0.0.1';
  if((url.protocol!=='https:' && !(local && url.protocol==='http:')) ||
    url.username || url.password || url.search || url.hash || !clientId)throw problem('invalid');
  const base=url.href.replace(/\/$/,'')+'/v1/';
  const scope=base+'|'+clientId;
  const access=sessions(scope);
  const signal='ruleta.session.'+scope;
  let active,notify,attempt=0;
  // Only a notification and an expiry reminder cross via localStorage.
  const broadcast=reason=>{try{localStorage.setItem(signal,reason==='expired'?'expired':hex(8))}catch{}};
  function change(next,reason){
    ++attempt;
    active=next;
    notify(next?{email:next.email,uid:next.uid,grant:next.grant}:null,reason);
  }
  async function check(session){
    const stored=await access();
    if(session!==active || stored?.grant!==session?.grant){
      if(session===active)change(null,'switched');
      throw problem('changed');
    }
  }
  async function request(action,body,session){
    const headers={'Content-Type':'application/json'};
    if(session)headers.Authorization='Bearer '+session.token;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(base+action,{
        method:'POST',headers,body:JSON.stringify(body),signal:controller.signal,
        credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
      });
      if(!response.ok){
        const result=await response.json().catch(()=>({}));
        if(action==='login' && response.status===403 && result.code==='waitlisted' &&
           Number.isSafeInteger(result.position) && result.position>0)
          throw Object.assign(problem('waitlisted'),{position:result.position});
        if(response.status===401)throw problem('expired');
        if(response.status===429)throw problem('resource-exhausted');
        throw problem(result.code||'network');
      }
      return await response.json();
    }finally{clearTimeout(timer)}
  }
  async function disconnect(session,reason){
    await access(session.grant,null);
    if(session===active)change(null,reason);
    broadcast(reason);
  }
  return {
    async listen(callback){
      notify=callback;
      const session=await access();
      let reason;
      try{if(!session && localStorage.getItem(signal)==='expired')reason='expired'}catch{}
      change(session,reason);
      const refresh=()=>check(active).catch(()=>{});
      window.addEventListener('storage',e=>{if(e.key===signal || e.key===null)refresh()});
      window.addEventListener('pageshow',refresh);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    },
    async signIn(target,onError,onWithdraw){
      if(!navigator.onLine)throw problem('offline');
      const turn=++attempt;
      const api=await gis();
      if(turn!==attempt || active)return;
      const nonce=hex(32);
      let submitted=false;
      api.initialize({
        client_id:clientId,nonce,auto_select:false,ux_mode:'popup',
        callback:async({credential})=>{
          if(turn!==attempt || active || submitted)return;
          submitted=true;
          try{
            if(!credential)throw problem('google');
            const registration=onWithdraw?'withdraw':'beta100';
            const session=await request('login',{credential,nonce,registration});
            if(turn!==attempt || active)return;
            if(onWithdraw){
              if(typeof session.withdrawn!=='boolean')throw problem('invalid');
              onWithdraw(session.withdrawn);
              return;
            }
            if(!session.uid || !session.token || !session.email)throw problem('invalid');
            session.grant=hex(16);
            await access(null,session);
            change(session);
            broadcast();
          }catch(err){if(turn===attempt)onError(err)}
        }
      });
      api.renderButton(target,{type:'standard',theme:'outline',size:'large',
        text:'continue_with',locale:'fr',width:Math.min(340,target.clientWidth||240)});
    },
    async signOut(){
      const session=active;
      if(!session)return;
      await disconnect(session);
      if(navigator.onLine)request('logout',{},session).catch(()=>{});
    },
    vault(uid){
      const session=active;
      if(!session || session.uid!==uid)throw problem('changed');
      async function call(action,body={},current){
        await check(session);
        if(current && !current())throw problem('changed');
        try{
          const result=await request(action,body,session);
          await check(session);
          return result;
        }catch(err){
          if(err.code==='expired' && session===active)await disconnect(session,'expired');
          throw err;
        }
      }
      return {
        newId:()=>hex(10),
        list:async()=>checkedEntries((await call('list')).entries),
        put:(id,{format,bytes})=>call('put',{id,format,body:encode(bytes)}),
        async get(id){
          const {format,body}=await call('get',{id});
          if(typeof body!=='string' || body.length>1266668)throw problem('invalid');
          try{return {format,bytes:Uint8Array.from(atob(body),c=>c.charCodeAt(0))}}
          catch{throw problem('invalid')}
        },
        drop:id=>call('drop',{id}),
        async commit(expected,entries,expired,current){
          try{return await call('commit',{expected,entries},current)}
          catch(err){
            // D1 only allows deletion of unpublished stages. A lost success
            // response can never remove the now-published snapshot.
            await call('drop',{id:entries[0].id}).catch(()=>{});
            throw err;
          }
        }
      };
    }
  };
}
