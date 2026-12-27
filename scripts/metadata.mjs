// Offline, exact sense joins only. No network, profiles or transcripts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { entries } from '../js/dictionary-data.js';
import { genders } from '../js/dictionary-gender.js';
import { uniqueCards, topics } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { matchRoles } from '../js/social.js';
import { goals } from '../js/scenario-data.js';
import { sentenceCards } from '../js/sentence-memory.js';
import { supplemental } from '../js/rule-words.js';
import { sentenceTerms } from '../js/sentence-terms.js';
import { progression } from '../js/levels.js';
import { reviewedWave } from './category-wave.mjs';
import { sourcePaths, hints } from './metadata-labels.mjs';

const file=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const labels={n:'Nom',v:'Verbe',a:'Adjectif',d:'Adverbe',p:'Pronom',r:'Préposition',c:'Conjonction',x:'Expression'};
const source=JSON.parse(read('metadata-source.json'));
const dataFile=file('../js/metadata-enrichment.js');
const senseKey=JSON.stringify;
const ids=new Set(entries.map(s=>senseKey(s)));
const compact=x=>x.normalize('NFC').toLowerCase().trim();
function matchKey(es,fr,pos){
  es=compact(es);fr=compact(fr);
  if(pos==='Nom'){
    es=es.replace(/^(el|la|los|las|un|una|unos|unas) /,'');
    fr=fr.replace(/^(le |la |les |un |une |des |l[’'])/,'');
  }
  return JSON.stringify([es,fr,pos]);
}
import { paths as parents, senseFor, topicGraph, sources } from '../js/connections.js';

function activeRows(){
  const slots=new Map();
  for(const {pool,key} of matchRoles(uniqueCards))for(const c of pool){
    const id=keyFor(c);
    if(!slots.has(id))slots.set(id,[]);
    slots.get(id).push(key);
  }
  // A nested slot can have a different surface than its catalog lemma.
  // Link only exact reviewed pairs. A transformed pair needs explicit review.
  const pairs=new Map();
  for(const c of uniqueCards){
    const k=senseKey([c.es,c.fr]);
    pairs.set(k,pairs.has(k)?null:keyFor(c));
  }
  for(const goal of goals)for(const def of goal.scenarios){
    for(const [name,pool] of Object.entries(def.slots))for(const term of pool){
      for(const {es,fr} of [term.source || term,...(term.variants||[])]){
        const id=pairs.get(senseKey([es,fr]));
        if(!id)continue;
        if(!slots.has(id))slots.set(id,[]);
        slots.get(id).push(def.id+':'+name);
      }
    }
  }
  return uniqueCards.map(c=>{
    const {pos,family,category,tags}=metadata(c),id=keyFor(c);
    const path=parents.get(category) || [family,category];
    // Rule prompts contain instructions. Their explicit target is the gloss.
    const fr=c.target?.replace(/^« (.*?) »/,'$1') || c.fr;
    return {...senseFor(c),id,es:c.es,fr,pos,path,tags,slots:slots.get(id)||[],
      example:c.example,translation:c.translation,...(c.sourceGloss?{sourceGloss:c.sourceGloss}:{})};
  });
}

// Rebuild an inspection copy of the runtime relationships. A phrase may
// contain several senses. That incidence is not permission to substitute
// one of them in an unrelated slot, or evidence for an individual learner.
export function templateGraph(active){
  const byId=new Map(active.map(c=>[c.id,c]));
  const extra=[];
  for(const c of [...sentenceTerms,...supplemental]){
    const info=senseFor(c);
    if(!info || byId.has(info.id))continue;
    const row={...info,es:c.es,fr:c.fr,example:c.example,translation:c.translation};
    byId.set(info.id,row);
    extra.push(row);
  }
  const templates=[],bindings=[];
  for(const {pack,scenarios} of goals)for(const {id,title,level,steps,slots,end} of scenarios){
    templates.push({id,title,level,context:pack,slots:Object.keys(slots),steps,end});
    for(const [role,pool] of Object.entries(slots))for(const [index,item] of pool.entries()){
      for(const [variant,value] of [item,...(item.variants || [])].entries()){
        const senses=sentenceCards({},value.es,{translation:value.fr}).map(keyFor).filter(k=>byId.has(k));
        const source=item.source && keyFor(item.source);
        if(!senses.length || source && !senses.includes(source))throw Error('Unresolved slot '+id+'/'+role+'/'+value.es);
        bindings.push({template:id,role,index,variant,es:value.es,fr:value.fr,source,senses});
      }
    }
  }
  const graph=topicGraph();
  // A book can now host a conversation without becoming a place in the
  // navigation graph. Keep these contexts local to the template export.
  for(const {pack} of goals)if(!graph.contexts.some(c=>c.id===pack)){
    const book=sources.find(s=>s.id===pack);
    graph.contexts.push({id:pack,title:book.group.title,bookOnly:true,categories:[],contexts:[]});
  }
  return {...graph,extra,templates,bindings};
}

export function validatePatches(text,active=activeRows()){
  const allowed=new Set([...sourcePaths.values(),...active.map(c=>c.path)].map(senseKey));
  const map=new Map();
  for(const line of text.split('\n').filter(l=>l.trim())){
    const row=JSON.parse(line),key=senseKey(row.sense);
    if(!ids.has(key) || map.has(key) || !allowed.has(senseKey(row.path)) ||
       typeof row.reason!=='string' || !row.reason.trim() ||
       Object.keys(row).some(k=>!['sense','path','reason'].includes(k)))throw Error('Invalid or duplicate metadata patch '+line);
    map.set(key,row.path);
  }
  return map;
}

export function audit(extra=''){
  const hash=createHash('sha256').update(read('../js/dictionary-data.js')).digest('hex');
  if(hash!==source.dictionary || genders.length!==entries.length || ids.size!==entries.length)
    throw Error('Dictionary changed. Refresh metadata-source.py first.');
  const active=activeRows();
  const patches=validatePatches(read('metadata-patches.jsonl')+'\n'+extra,active);
  const catalog=new Map();
  for(const card of active){
    const k=matchKey(card.es,card.sourceGloss || card.fr,card.pos);
    catalog.set(k,catalog.has(k)?null:card);
  }
  // The release ledger can prove a specific course use even where the dictionary
  // cannot safely suggest a default category (e.g. ratón · Souris).
  const approved=new Map(reviewedWave().map(({token,es,fr})=>[token,{es,fr}]));
  const conflicts=new Set(source.conflicts);
  const codes=entries.map(()=>[]);
  for(const [code,indices] of Object.entries(source.topics)){
    if(!sourcePaths.has(code))throw Error('Missing topic '+code);
    for(const i of indices)codes[i].push(code);
  }
  const dictionary=entries.map((sense,index)=>{
    const [es,fr,code]=sense,pos=labels[code];
    if(!pos || !es.trim() || !fr.trim())throw Error('Invalid dictionary row '+index);
    const card=catalog.get(matchKey(es,fr,pos));
    const patch=patches.get(senseKey(sense)) || (code==='n' && parents.get(hints[es+' '+compact(fr)])),topics=codes[index];
    const ambiguous=card===null || conflicts.has(index) || topics.length>1;
    const origin=patch?'review':ambiguous?'conflict':card?'catalog':topics.length?'source':'unmapped';
    const path=patch || (ambiguous ? undefined : card?.path || sourcePaths.get(topics[0]));
    const exact=approved.get(senseKey(sense));
    if(exact && (card?.es!==exact.es || card?.fr!==exact.fr))
      throw Error('Missing exact course use for '+senseKey(sense));
    const match=!ambiguous ? card : null;
    return {index,es,fr,pos,code,gender:genders[index],origin,path,topics,
      card:exact ? card.id : match?.id,contexts:match?.contexts || [],slots:match?.slots || []};
  });
  const tier1=topics.flatMap((t,i)=>progression({...t,id:t.pack||'theme-'+i},{settings:{}}).scope().cards);
  const count=(list,fn)=>list.filter(fn).length;
  const totals={dictionary:dictionary.length,headwords:new Set(entries.map(s=>s[0])).size,
    dictionaryPaths:new Set(dictionary.filter(r=>r.path).map(r=>senseKey(r.path))).size,
    dictionaryContexts:count(dictionary,r=>r.contexts.length),
    activePaths:new Set(active.map(r=>senseKey(r.path))).size,
    activeContexts:count(active,r=>r.contexts.length),activeMultiContext:count(active,r=>r.contexts.length>1),
    annotated:count(dictionary,r=>r.path),bySource:Object.fromEntries(['review','catalog','source','conflict','unmapped'].map(k=>[k,count(dictionary,r=>r.origin===k)])),
    dictionaryLinked:count(dictionary,r=>r.slots.length),active:active.length,
    activeWithoutGlossOrPos:count(active,r=>!r.fr || !r.pos),activeWithoutPath:count(active,r=>!r.path.every(Boolean)),
    activeWithoutExamplePair:count(active,r=>!r.example || !r.translation),
    activeRoleLinks:count(active,r=>r.slots.some(k=>!k.includes(':'))),activeScenarioLinks:count(active,r=>r.slots.some(k=>k.includes(':'))),activeLinked:count(active,r=>r.slots.length),topics:topics.length,firstLevelPositions:tier1.length,
    firstLevelDistinct:new Set(tier1.map(keyFor)).size};
  return {active,dictionary,totals};
}

// Group row numbers, never duplicate dictionary text in the phone payload.
export function render({dictionary}){
  const groups=new Map();
  for(const row of dictionary)if(row.path){
    const key=senseKey([row.path,row.slots,row.contexts]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row.index);
  }
  const lines=[...groups].map(([key,ids])=>JSON.stringify([...JSON.parse(key),ids]));
  return '// SPDX-License-Identifier: CC-BY-SA-4.0\n// French Wiktionary via Kaikki, adapted into topic groups. See docs/DICTIONARY.md.\n'+
    '// Generated by scripts/metadata.mjs. Order follows dictionary-data.js.\n'+
    'export const hints='+JSON.stringify(hints)+';\nexport const senseCount='+dictionary.length+';\nexport const enrichedGroups=[\n'+lines.join(',\n')+'\n];\n';
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  const option=name=>{
    if(!args.includes(name))return;
    const value=args[args.indexOf(name)+1];
    if(!value || value.startsWith('--'))throw Error('Missing '+name+' value');
    return value;
  };
  const patch=option('--patch'),out=option('--out');
  if(patch || args.includes('--write')) console.error('Review each meaning and its forms · docs/CONTENT-CHECKS.md#adding-vocabulary');
  const result=audit(patch?readFileSync(patch,'utf8'):'');
  const data=render(result);
  if(args.includes('--check') && readFileSync(dataFile,'utf8')!==data)throw Error('Stale metadata. Run node scripts/metadata.mjs --write');
  if(args.includes('--write')){
    if(patch)throw Error('Commit reviewed patches to metadata-patches.jsonl before generating.');
    writeFileSync(dataFile,data);
  }
  if(out){
    mkdirSync(out,{recursive:true});
    const rows=(name,data)=>writeFileSync(resolve(out,name+'.jsonl'),data.map(row=>JSON.stringify(row)).join('\n')+'\n');
    rows('dictionary',result.dictionary);
    rows('active',result.active);
    for(const [name,data] of Object.entries(templateGraph(result.active)))rows(name,data);
    rows('unresolved',result.dictionary.filter(r=>!r.path).map(r=>({sense:[r.es,r.fr,r.code],path:[],reason:'',issue:r.origin})));
    rows('role-review',result.active.filter(c=>!c.slots.length));
  }
  console.log(JSON.stringify(result.totals,null,2));
}
