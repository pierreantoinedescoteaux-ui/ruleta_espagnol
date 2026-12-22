// Exercise actual catalog, search and map modules in a throwaway copy.
// Structural fixtures only. They are deliberately not language examples.
// Run with a writable work directory outside the checkout, e.g. ../bench.
import { cpSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const elapsed=start=>Number((performance.now()-start).toFixed(1));
const median=measure=>{
  measure();
  const times=Array.from({length:7},()=>{const start=performance.now();measure();return elapsed(start)});
  return times.sort((a,b)=>a-b)[3];
};
async function bench(){
  const start=performance.now();
  const {topics,uniqueCards}=await import('../js/catalog.js');
  const {unitPath}=await import('../js/unit-path.js');
  const {load}=await import('../js/store.js');
  const {suggestions}=await import('../js/search-index.js');
  const startup=elapsed(start),st=load(),rows=unitPath(st);
  const id='theme-'+(topics.length-1), title=topics.at(-1).title;
  assert.ok(rows.some(u=>u.id===id && u.title===title));
  assert.ok(suggestions(title).some(r=>r.group===topics.length-1));
  assert.ok(suggestions('Au marché').some(r=>r.group===31));
  const query=median(()=>suggestions('marché'));
  const map=median(()=>unitPath(st));
  const bytes=readFileSync(join(root,'js/content-batches.js')).length;
  console.log(JSON.stringify({active:uniqueCards.length,topics:topics.length,stops:rows.length,
    startupMs:startup,queryMs:query,mapMs:map,manifestBytes:bytes}));
}
if(process.argv[2]==='--measure'){
  await bench();
}else{
  const dir=process.argv[2];
  if(!dir)throw Error('Supply an external scratch directory.');
  mkdirSync(dir,{recursive:true});
  if(!relative(realpathSync(root),realpathSync(dir)).startsWith('..'+sep))throw Error('Use an external scratch directory.');
  const tmp=mkdtempSync(join(resolve(dir),'ruleta-load-'));
  try{
    const {compile,render,source}=await import('./content-batch.mjs');
    const {topics,uniqueCards}=await import('../js/catalog.js');
    cpSync(join(root,'js'),join(tmp,'js'),{recursive:true});
    mkdirSync(join(tmp,'scripts'));
    const script=join(tmp,'scripts/rehearse-scale.mjs');
    cpSync(fileURLToPath(import.meta.url),script);
    let initialStops;
    for(const added of [0,20,100]){
      const candidate=source();
      for(let j=0;j<added;j++){
        const name=String(j).padStart(3,'0');
        candidate.push({unit:'theme-'+(topics.length+j),title:'Essai '+name,kind:'new',intro:'Essai',
          context:true,art:'market',related:[],categories:['Essai '+name],path:['Essais','Essai '+name],
          reuse:[],cards:Array.from({length:50},(_,i)=>{
            const es='un ejemplo '+name+' '+i,fr='un exemple '+name+' '+i;
            return [es,fr,es+'.',fr+'.'];
          })});
      }
      const start=performance.now(),value=render(compile(candidate));
      const compileMs=elapsed(start);
      writeFileSync(join(tmp,'js/content-batches.js'),value);
      const result=spawnSync(process.execPath,[script,'--measure'],{encoding:'utf8',timeout:90000});
      if(result.status!==0)throw Error(result.error || result.stderr);
      const report=JSON.parse(result.stdout);
      initialStops??=report.stops;
      assert.equal(report.stops,initialStops+added);
      assert.equal(report.topics,topics.length+added);
      assert.equal(report.active,uniqueCards.length+50*added);
      console.log(JSON.stringify({simulatedCards:50*added,compileMs,...report}));
    }
  }finally{
    rmSync(tmp,{recursive:true,force:true});
  }
}
