// What should this learner study next?
// node next.mjs [--interest "Course à pied"] [--known w0001,tener|pres,theme-0,W:casa|N] [--lessons 5] [--entries 15] [--json]
// --known accepts inventory ids, Ruleta stop ids (all they teach) and item names. A file of ids also works: --known @file
import fs from 'node:fs'; import zlib from 'node:zlib'; import {next,rankEntries,prerequisites} from './engine.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const pack=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('./pack.json.gz',import.meta.url))));
const id=new Map(pack.names.map((n,i)=>[n,i])), entry=new Map(pack.entries.map(e=>[e.id,e.items])), stop=new Map(pack.stops.map(s=>[s.id,s.items]));
let k=arg('known',''); if(k.startsWith('@'))k=fs.readFileSync(k.slice(1),'utf8');
const unknown=[], known=new Set(k.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).flatMap(s=>entry.get(s)||stop.get(s)||(id.has(s)?[id.get(s)]:(unknown.push(s),[]))));
const interest=arg('interest',null); if(interest&&!pack.topics.includes(interest)){console.error('Unknown interest. Try: '+pack.topics.join(' · '));process.exit(1);}
const t=performance.now(), lessons=next(pack,{known,interest},{lessons:+arg('lessons',5)}), ms=Math.round(performance.now()-t);
for(const l of lessons)l.prerequisites=[...new Set(l.items.flatMap(i=>prerequisites(pack,i)))].filter(i=>!known.has(i)&&!l.items.includes(i)).map(i=>pack.names[i]);
if(process.argv.includes('--json'))console.log(JSON.stringify({known:known.size,unrecognised:unknown,interest,lessons},null,1));
else{
  console.log(`knows ${known.size} items${interest?', interested in '+interest:''}${unknown.length?', not recognised: '+unknown.join(' '):''} · ${ms} ms`);
  lessons.forEach((l,i)=>{console.log(`\n${i+1}. ${l.items.map(x=>pack.names[x]+(pack.fr[x]?' ('+pack.fr[x]+')':'')).join(' · ')}  [effort ${l.effort}]`);
    for(const e of l.examples)console.log(`   ${e.fr}  →  ${e.es}`); console.log('   practise with: '+l.combineWith.join(' '));});
}
if(arg('entries')){console.log('\ninventory entries to teach first:');
  rankEntries(pack,{known,interest,effort:1500}).filter(e=>(!interest||e.topic===interest)&&e.teachAt>0).sort((a,b)=>a.teachAt-b.teachAt).slice(0,+arg('entries')).forEach(e=>console.log(`  ${e.teachAt.toFixed(0).padStart(5)}  ${e.es} (${e.fr}) needs ${e.missing.join(' ')}`));}
