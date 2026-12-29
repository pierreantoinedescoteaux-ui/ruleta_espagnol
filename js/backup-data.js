// The same validated, portable file as Réglages → Exporter. Authentication
// and the revision cursor live outside the learner profile.
import {importData} from './store.js';
import {today,validDate} from './goal-calendar.js';

const maxFile=16*1024*1024;
const dateId=/^[A-Za-z0-9]{20}$/;
export const problem=code=>Object.assign(new Error(code),{code});
const encoder=new TextEncoder();
async function fingerprint(raw){
  const hash=await crypto.subtle.digest('SHA-256',encoder.encode(raw));
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
}
export function hasWork(data){
  return !!(data.xp || data.total || data.course || data.dayCount || data.lastGoalDay ||
    data.notebook?.cards?.length || data.notebook?.drafts?.length ||
    [data.items,data.notebook?.notes,data.ruleProgress,data.evidence,data.wordReview,
      data.saved,data.flowSkills,data.settings?.objectives,data.settings?.practiceDays,
      data.coursePassed,data.badges].some(x=>x && Object.keys(x).length) ||
    Object.values(data.topicProgress||{}).some(x=>Object.keys(x?.records||{}).length));
}
export function checkedEntries(entries){
  if(!Array.isArray(entries) || entries.length>12 || entries.some(row=>!row ||
    !dateId.test(row.id) || !/^[a-f0-9]{64}$/.test(row.hash) ||
    !validDate(row.day) || !Number.isSafeInteger(row.at) || row.at<0 || row.at>8640000000000000 ||
    !Number.isSafeInteger(row.xp) || row.xp<0) ||
    new Set(entries.map(x=>x.id)).size!==entries.length)throw problem('invalid');
  return entries;
}
// Keep seven distinct study dates and four older weeks. Retain the
// immediately preceding version too, including two saves on the same day.
export function keepHistory(entries){
  const days=new Set(),weeks=new Set();
  return entries.filter(({day},i)=>{
    if(!days.has(day) && days.size<7){days.add(day);return true}
    if(i===1)return true;
    const week=Math.floor((Date.parse(day)/86400000+3)/7);
    if(days.has(day) || weeks.has(week) || weeks.size>=4)return false;
    weeks.add(week);
    return true;
  });
}
async function encode(text){
  let bytes=encoder.encode(text),format='json';
  if(bytes.length>maxFile)throw problem('large');
  if(typeof CompressionStream==='function' && typeof DecompressionStream==='function'){
    const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
    bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    format='gzip';
  }
  if(bytes.length>950000)throw problem('large');
  return {bytes,format};
}
export async function decodeCopy(doc,row){
  if(!doc || !['json','gzip'].includes(doc.format))throw problem('invalid');
  if(doc.format==='gzip' && typeof DecompressionStream!=='function')throw problem('unsupported');
  let stream=new Blob([doc.bytes]).stream();
  if(doc.format==='gzip')stream=stream.pipeThrough(new DecompressionStream('gzip'));
  const reader=stream.getReader(),chunks=[];
  let size=0;
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if((size+=value.length)>maxFile){await reader.cancel();throw problem('large')}
      chunks.push(value);
    }
    const text=await new Blob(chunks).text();
    const parsed=JSON.parse(text);
    if(await fingerprint(JSON.stringify(parsed.data))!==row.hash || Date.parse(parsed.at)!==row.at)throw problem('invalid');
    const data=importData(text);
    if(!hasWork(data))throw problem('invalid');
    return text;
  }catch{throw problem('invalid')}
}

export async function inspectSave(raw){
  if(!raw)return null;
  const data=JSON.parse(raw);
  if(!hasWork(data))return null;
  return {hash:await fingerprint(JSON.stringify(data)),xp:data.xp||0};
}
// Validate the real account's private round trip before accepting upload
// consent. Only a disposable profile is staged. Never publish a test entry,
// read the learner's local state, or replace any progress during this test.
export async function verifyRecovery(vault,current){
  const id=vault.newId(),at=Date.now(),data={xp:1,items:{},settings:{}};
  const row={id,at,hash:await fingerprint(JSON.stringify(data))};
  const text=JSON.stringify({app:'ruleta',v:1,at:new Date(at).toISOString(),data});
  const payload=await encode(text);
  if(!current())throw problem('changed');
  await vault.put(id,payload);
  try{
    const restored=await decodeCopy(await vault.get(id),row);
    if(importData(restored).xp!==data.xp)throw problem('invalid');
  }finally{
    await vault.drop(id);
  }
  if(!current())throw problem('changed');
}

// Remote storage is append-only until the copy has passed a full read-back.
// A transaction serializes publication against the previous revision.
export async function publish(vault,raw,expected,current,now=new Date()){
  const info=await inspectSave(raw);
  if(!info)throw problem('empty');
  const entries=checkedEntries(await vault.list());
  const head=entries[0];
  if(!current())throw problem('changed');
  if(head?.hash===info.hash){
    await decodeCopy(await vault.get(head.id),head);
    return entries;
  }
  if((head?.id||null)!==expected)throw problem('conflict');
  const row={...info,id:vault.newId(),day:today(now),at:+now};
  const text=JSON.stringify({app:'ruleta',v:1,at:now.toISOString(),data:JSON.parse(raw)});
  try{importData(text)}catch{throw problem('invalid')}
  const payload=await encode(text);
  if(!current())throw problem('changed');
  await vault.put(row.id,payload);
  try{
    await decodeCopy(await vault.get(row.id),row);
    if(!current())throw problem('changed');
  }catch(e){
    await vault.drop(row.id).catch(()=>{});
    throw e;
  }
  const next=keepHistory([row,...entries]);
  await vault.commit(expected,next,entries.filter(x=>!next.includes(x)),current);
  return next;
}
