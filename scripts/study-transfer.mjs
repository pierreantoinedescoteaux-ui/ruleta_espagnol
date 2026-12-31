// Offline feasibility study only. No learner data, imports into the app or network.
// Run with the pinned OPUS archive described in docs/ENGINE-RESEARCH.md.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {topics, uniqueCards} from '../js/catalog.js';
import {assessRule, grammarTurn, registerRule} from '../js/rule-engine.js';
import {lessons} from '../js/rule-data.js';
import {exchangeFor} from '../js/grammar-use.js';
import {inventory, skillKeys} from '../js/grammar-drills.js';
import {decisions, families, decisionFor} from '../js/grammar-context.js';
import {observeGrammar, useRecords, noteUse, grammarPriority} from '../js/grammar-memory.js';

const archive=process.argv[2];
const hash=s=>createHash('sha256').update(s).digest('hex');
assert.equal(hash(readFileSync(archive)),'4c0f6b7d034ba37dce35b34bc1e81ade975accbddc7ea17d77dceb9da061e95e');
const lines=ext=>execFileSync('unzip',['-p',archive,'Tatoeba.es-fr.'+ext],
  {encoding:'utf8',maxBuffer:4e6}).trimEnd().split('\n');
const es=lines('es'), fr=lines('fr');
assert.equal(es.length,fr.length);
const words=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
const norm=s=>words(s).join(' ');
const group=(map,key,init=()=>new Set())=>{
  if(!map.has(key)) map.set(key,init());
  return map.get(key);
};
const replies=lessons.flatMap(l=>['first','later'].map(v=>exchangeFor(l,v))).filter(Boolean);
const rows=[...inventory,...replies];
const blocked=new Set(),vocab=new Set(),local=new Map(),replyKeys=new Set();
function remember(s){
  blocked.add(norm(s));
  for(const w of words(s))vocab.add(w);
}
for(const {item} of rows) {
  remember(item.es);
  for(const s of item.replies||[])remember(s);
}
for(const c of uniqueCards)remember(c.es);
for(const {lesson,item} of replies)replyKeys.add(decisionFor(lesson,item));
for(const {title,items} of topics)for(const c of items){
  for(const [s,f] of [[c.example,c.translation],...c.moreExamples||[]]){
    if(!s||!f)continue;
    remember(s);
    const entry=group(local,norm(s),()=>({s,topics:new Set()}));
    entry.topics.add(title);
  }
}
const localUses=new Map();
for(const [sentence,{s,topics:tags}] of local){
  for(const {key} of decisions(s))group(localUses,key,()=>new Map()).set(sentence,tags);
}
const acrossTopics=key=>{
  const examples=localUses.get(key);
  if(!examples||examples.size<2)return false;
  // Two different sentences, each available in a different topic.
  return new Set([...examples.values()].flatMap(set=>[...set])).size>=2;
};
const indexed=new Map(), cueMap=new Map(), source=new Set();
let aligned=0,outside=0,short=0,found=0,anchored=0;
for(const [i,s] of es.entries()){
  if(!s.trim()||!fr[i].trim())continue;
  aligned++;
  const text=norm(s),cue=norm(fr[i]);
  if(!text||!cue||blocked.has(text))continue;
  outside++;
  group(cueMap,cue).add(text);
  const tokens=words(s);
  if(tokens.length<3||tokens.length>10||words(fr[i]).length>14)continue;
  short++;
  const hits=decisions(s).filter(d=>skillKeys.includes(d.key));
  if(!hits.length)continue;
  found++;
  // Approximate lexical support with catalogue surfaces. Never call this learner knowledge.
  if(tokens.some(t=>!vocab.has(t)))continue;
  anchored++;
  source.add(text);
  for(const hit of hits){
    const {start,end,key}=hit;
    if(hits.filter(h=>h.key===key).length!==1)continue;
    const answer=s.slice(start,end).toLowerCase();
    if(!inventory.some(r=>r.key===key&&r.item.answer.toLowerCase()===answer))continue;
    const rest=new Set(words(s.slice(0,start)+' '+s.slice(end)));
    const row={s,f:fr[i],i:i+1,hit,key,text,cue,answer,rest};
    group(indexed,key,()=>new Map()).set(text,row);
  }
}
const rank=r=>hash('Ruleta-1|'+r.text);
const count=(a,f)=>a.filter(f).length;
const overlap=(a,b)=>[...a].filter(w=>b.has(w)).length/new Set([...a,...b]).size;
const paths=[],thin=[],sample=[];
for(const key of skillKeys){
  const candidates=[...(indexed.get(key)?.values()||[])].sort((a,b)=>rank(a).localeCompare(rank(b)));
  if(candidates.length)sample.push(candidates[0]);
  // Choose a different answer when possible. Require distinct contexts even for fixed particles.
  const path=[];
  while(path.length<3){
    const options=candidates.filter(r=>path.every(p=>p.cue!==r.cue&&overlap(p.rest,r.rest)<0.5));
    if(!options.length)break;
    path.push(options.find(r=>path.every(p=>p.answer!==r.answer))||options[0]);
  }
  if(path.length===3)paths.push(path);
  else thin.push({key,eligible:candidates.length,selected:path.length});
}

function checkPath([a,b,c]){
  // Controlled response to a synthetic gap. This tests plumbing, not whether a
  // different word would be wrong. Realistic errors are a separate experiment.
  const state={};
  const replace=(r,str)=>r.s.slice(0,r.hit.start)+str+r.s.slice(r.hit.end);
  observeGrammar(state,a.s,replace(a,'xyz'),a.hit);
  const record=()=>useRecords(state)[a.key];
  if(!record()?.weak||Object.keys(useRecords(state)).length!==1)return 'miss';
  if(!grammarPriority(state,b.s))return 'link';
  noteUse(state,b.key,b.s,true,{aided:true});
  if(record().solo||!record().weak)return 'hint';
  const saved=JSON.parse(JSON.stringify(state));
  observeGrammar(saved,c.s,c.s,c.hit);
  observeGrammar(saved,c.s,c.s,c.hit);
  const after=useRecords(saved)[a.key];
  if(after.solo!==1||after.weak||Object.keys(useRecords(saved)).length!==1)return 'retry';
  return 'pass';
}
const byStep={};
for(const path of paths){const result=checkPath(path);byStep[result]=(byStep[result]||0)+1}
const all=[...indexed.values()].flatMap(m=>[...m.values()]);
const distinct=arr=>new Set(arr).size;

// Existing reply targets are manually annotated in the model dictionary. A leading
// space bypasses exact sentence lookup in decisions() while leaving context intact.
// This simulates loss of the answer key. Rules can still have seen these examples.
const direct=new Set(inventory.map(r=>norm(r.item.es)));
const distinctReplies=replies.filter(r=>!direct.has(norm(r.item.es)));
const lookup=(item,key,offset)=>decisions(' '.repeat(offset)+item.es).some(h=>
  h.key===key&&h.start===item.prompt.indexOf('___')+offset&&h.end===h.start+item.answer.length);
const held=distinctReplies.map(({item,lesson})=>{
  const key=decisionFor(lesson,item);
  assert(lookup(item,key,0));
  return {id:item.id,key,detected:lookup(item,key,1)};
});
// A second baseline requires no grammar detector. Index only unambiguous
// (left word, answer) or (answer, right word) from the drills.
function signatures(item){
  const [l,r]=item.prompt.split('___');
  return [(words(l).at(-1)||'^')+'|'+norm(item.answer),norm(item.answer)+'|'+(words(r)[0]||'$')]
    .map((s,i)=>i+':'+s);
}
const signaturesByKey=new Map();
for(const {item,key} of inventory)for(const sig of signatures(item))group(signaturesByKey,sig).add(key);
let guesses=0,matches=0,newHits=0,conflicts=0;
for(const {item,lesson} of distinctReplies){
  const key=decisionFor(lesson,item);
  const vote=new Set(signatures(item).flatMap(s=>[...(signaturesByKey.get(s)||[])]));
  if(vote.size!==1)continue;
  guesses++;
  if(vote.has(key)){
    matches++;
    if(!lookup(item,key,1))newHits++;
  }else if(!lookup(item,key,1))conflicts++;
}
const translations=[];
const grading={accepted:0,missed:0,rejectedFoils:0,acceptedFoils:0,withoutTarget:0,creditWithoutTarget:0};

for(const {item,lesson} of replies){
  const key=decisionFor(lesson,item);
  const task=grammarTurn({},{lesson,item}).item;
  for(const choice of item.choices.slice(1)){
    const result=assessRule(task,item.prompt.replace('___',choice));
    grading[result==='miss'?'rejectedFoils':'acceptedFoils']++;
  }
  for(const text of new Set(item.replies)){
    if(norm(text)===norm(item.es))continue;
    const result=assessRule(task,text);
    grading[result==='exact'?'accepted':'missed']++;
    const attempt={};
    registerRule(attempt,{lesson,item},result,{day:'2026-01-01'});
    const includes=(' '+norm(text)+' ').includes(' '+norm(item.answer)+' ');
    if(!includes){
      grading.withoutTarget++;
      if(useRecords(attempt)[key]?.solo)grading.creditWithoutTarget++;
    }
    const state={};
    observeGrammar(state,item.es,text);
    const effect=useRecords(state)[key];
    translations.push({key,miss:!!effect?.weak,credit:!!effect?.solo,other:Object.values(useRecords(state)).some(r=>r.weak)});
  }
}
const report={
  replyTarget:{excludingExactDrills:held.length,contextHits:count(held,r=>r.detected),
    missed:held.filter(r=>!r.detected).map(r=>r.id),neighborBaseline:{guesses,matches,newHits,conflicts}},
  grading,
  rawDiffStress:{alternatives:translations.length,markedWeak:count(translations,r=>r.miss),
    credited:count(translations,r=>r.credit),weakAnywhere:count(translations,r=>r.other)},

  local:{topics:topics.length,normalizedBilingualExamplesBySpanish:local.size,drills:inventory.length,
    keys:skillKeys.length,replies:replies.length,replyKeys:replyKeys.size,
    acrossTopics:count(skillKeys,acrossTopics),alsoInReply:count(skillKeys,k=>acrossTopics(k)&&replyKeys.has(k))},
  acquisition:{aligned,outside,short,found,anchored,distinctAnchored:source.size,
    candidateSentences:distinct(all.map(r=>r.text)),candidateSlots:all.length,
    keys:indexed.size,withOtherSpanishForFrench:count(all,r=>cueMap.get(r.cue).size>1)},
  simulation:{paths:paths.length,variableAnswer:count(paths,p=>distinct(p.map(r=>r.answer))>1),
    linkedToReply:count(paths,p=>replyKeys.has(p[0].key)),byStep,
    byFamily:Object.fromEntries([...new Set(skillKeys.map(k=>families[k]))].map(f=>
      [f,[count(paths,p=>families[p[0].key]===f),count(skillKeys,k=>families[k]===f)]]))},
  thin, sampleIds:sample.map(r=>r.i)
};
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--inspect')){
  for(const r of sample)console.error('A',r.i,r.key,r.answer,'|',r.s,'|',r.f);
  for(const [,,r] of paths)console.error('B',r.i,r.key,r.answer,'|',r.s,'|',r.f);
  for(const [key,set] of indexed){
    const alt=[...set.values()].filter(r=>cueMap.get(r.cue).size>1);
    if(!alt.length)continue;
    const r=alt[0];
    console.error('C',key,r.i,r.cue,'|',...cueMap.get(r.cue));
  }
}
