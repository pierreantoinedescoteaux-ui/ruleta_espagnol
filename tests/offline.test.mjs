import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync('sw.js','utf8');
const root='https://example.org/ruleta/';
const app=new URL('index.html',root).href;
const version=script.match(/const VERSION = '([^']+)'/)[1];
const current=version+'@'+root;
const legacy='ruleta-v1.78.0';

function harness(){
  const handlers={};
  const db=new Map([[legacy,new Map([[root,'prior']])],
    ['ruleta-v1.20.0',new Map([['https://example.org/another/','different app']])]]);
  const counts={claims:0,requests:0};
  const self={registration:{scope:root},clients:{claim:async()=>counts.claims++},
    addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>counts.skipped=true};
  const caches={
    async match(url,{cacheName}){return db.get(cacheName)?.get(url);},
    async keys(){return [...db.keys()]},
    async delete(k){db.delete(k)},
    async open(name){
      if(!db.has(name))db.set(name,new Map());
      const data=db.get(name);
      return {
        async keys(){return [...data.keys()].map(url=>({url}))},
        async addAll(requests){
          counts.lastSize=requests.length;
          for(const r of requests){
            assert.ok(r.url.startsWith(root));
            assert.equal(r.cache,'reload');
            assert.ok(existsSync(r.url.slice(root.length)||'index.html'),r.url);
            if(r.url===counts.interrupt)throw new Error('Interrupted');
          }
          for(const r of requests)data.set(r.url,'local');
        }
      };
    }
  };
  runInNewContext(script,{self,caches,URL,Request,fetch:()=>{counts.requests++;return 'network'}});
  const run=type=>new Promise((resolve,reject)=>handlers[type]({waitUntil:p=>p.then(resolve,reject)}));
  function request(path,method='GET'){
    let result;
    handlers.fetch({request:new Request(new URL(path,root),{method}),respondWith:p=>result=p});
    return result;
  }
  async function inspect(repair=false){
    let pending,result;
    handlers.message({data:{type:'ruleta-offline',repair},ports:[{postMessage:v=>result=v}],waitUntil:p=>pending=p});
    await pending;
    return result;
  }
  return {db,counts,run,request,inspect};
}

test('interrupted package never replaces an older install, including when only 3D is missing',async()=>{
  const {db,counts,run,inspect}=harness();
  counts.interrupt=root+'vendor/three.module.min.js';
  await assert.rejects(run('install'),/Interrupted/);
  assert.ok(!counts.skipped);
  assert.equal(db.get(legacy).get(root),'prior');
  assert.ok((await inspect()).missing);
  delete counts.interrupt;
  await run('install');
  assert.ok(counts.skipped);
  await run('activate');
  assert.equal(counts.claims,1);
  assert.equal(db.has(legacy),false);
  assert.ok(db.has('ruleta-v1.20.0'));
  assert.equal((await inspect()).missing,0);
});

test('local package wins for cold starts, query links and assets. Unrelated requests stay outside the cache',async()=>{
  const {db,counts,run,request}=harness();
  await run('install');
  const manifest=JSON.parse(readFileSync('manifest.webmanifest'));
  for(const target of [manifest.start_url,...manifest.shortcuts.map(s=>s.url),...manifest.icons.map(i=>i.src),
    '?from=friend#carte',app,'js/dictionary-data.js','assets/sounds/calma.mp3','vendor/three.module.min.js']){
    assert.equal(await request(target),'local',target);
  }
  assert.equal(counts.requests,0);
  assert.equal(request(app,'POST'),undefined);
  assert.equal(request('https://example.org/another/js/app.js'),undefined);
  assert.equal(request('https://outside.example/link'),undefined);
  db.get(current).delete(app);
  assert.equal(await request(app),'network');
  assert.equal(counts.requests,1);
});

test('verify and retry recover just the missing file, never an unwritten or unrelated resource',async()=>{
  const {db,counts,run,inspect}=harness();
  await run('install');
  const before=await inspect();
  assert.equal('ruleta-v'+before.version,version);
  assert.equal(before.missing,0);
  db.get(current).delete(app);
  counts.interrupt=app;
  assert.equal((await inspect()).missing,1);
  assert.ok((await inspect(true)).error);
  assert.equal((await inspect()).missing,1);
  delete counts.interrupt;
  assert.equal((await inspect(true)).missing,0);
  assert.equal(counts.lastSize,1);
  assert.equal((await inspect()).total,before.total);
});
