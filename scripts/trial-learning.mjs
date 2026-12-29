import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../js/',import.meta.url).href;
const {grade,load,exportData,importData}=await import(root+'store.js');
const {verbVocabulary,placeWords,memorySnapshot}=await import(root+'memory.js');
const {wordLesson,lessonBatch}=await import(root+'word-lesson.js');
const {keyFor}=await import(root+'stars.js');
const {observe,evidenceFor,recordWord,dueWords,resting,wordStrength}=await import(root+'review.js');
const {observeSentence}=await import(root+'sentence-memory.js');
const noon=d=>new Date(2026,8,1+d,12).getTime();
const validForms=new Set(memorySnapshot(load()).inventory.filter(x=>x.conjugable).map(x=>keyFor(x.card)));
const all=verbVocabulary(load(),noon(0),true).filter(c=>validForms.has(keyFor(c)));
const exposed=load();
for (const text of ['Me gusta correr.', 'Voy a llegar mañana.', 'Necesito comer y beber algo.', 'Quiero comprar una botella de agua.'])observeSentence(exposed,text);
const passive=all.filter(c=>evidenceFor(exposed,c).incidental);
// Persist the actual bilingual targets. A new selector must never silently
// fill a gap with a different verb and still report perfect coverage.
const option=name=>process.argv[process.argv.indexOf(name)+1];
const keys=process.argv.includes('--deck')?JSON.parse(readFileSync(option('--deck'))):
  [...new Set([...passive,...all])].slice(0,30).map(keyFor);
assert.equal(new Set(keys).size,30);
assert.equal(keys.length,30);
if(process.argv.includes('--save-deck'))writeFileSync(option('--save-deck'),JSON.stringify(keys));
const sample=keys.map(key=>{
 const c=all.find(c=>keyFor(c)===key);
 assert.ok(c,'Missing verb '+key);
 return c;
});
const sampleKeys=new Set(sample.map(keyFor));
for(const shape of ['beginner','advanced','recognizes','inflection','return','highError']){
 Date.now=()=>noon(0);let s=load();
 if(!['beginner','inflection'].includes(shape))s.evidence=structuredClone(exposed.evidence);
 let blocked=new Set();
 if(shape==='advanced'){
  placeWords(s,sample.slice(9,19),'retired',noon(0));
  placeWords(s,sample.slice(19,24),'mastered',noon(0));
  blocked=new Set(sample.slice(9,24).map(keyFor));
 }
 if(shape==='recognizes')for(const c of sample)recordWord(s,c,'seen',noon(0));
 if(shape==='inflection')for(const c of sample)grade(s,c.es+'|pres|0',3);
 const touched=new Set();
 let total=0,miss=0,paused=0,retired=0;
 for(let d=0;d<28;d++){
  if(shape==='return' && d>0&&d<15)continue;
  Date.now=()=>noon(d);
  let n=0;
  const submit=(c,stage)=>{
   n++;total++;
   if(resting(s,c))paused++;
   if(blocked.has(keyFor(c)))retired++;
   touched.add(keyFor(c));
   const wrong=shape==='highError' && total%3===0;
   if(wrong)miss++;
   recordWord(s,c,wrong?'miss':stage==='quiz'?'seen':'recalled',noon(d),stage==='context');
   return wrong?'miss':'right';
  };
  const due=dueWords(s,sample);
  for(const c of due.slice(0,10))submit(c,'recall');
  const rest=verbVocabulary(s,Date.now(),true).filter(c=>sampleKeys.has(keyFor(c))&&!due.includes(c));
  const l=wordLesson(s,lessonBatch(s,rest),{reserve:rest});
  while(n<15){
   const c=l.next();
   if(!c)break;
   for(const card of l.cards)if(l.stage(card)==='new')observe(s,card,'shown');
   l.answer(c,submit(c,l.stage(c)));
  }
  s=importData(exportData(s));
 }
 if(process.argv.includes('--deck')){
  assert.deepEqual(touched,new Set(keys.filter(k=>!blocked.has(k))),shape+' verb coverage');
  assert.equal(retired,0,shape+' protected prompts');
 }
 console.log(shape, 'targets',sample.length-blocked.size,'prompted',touched.size,'passive',passive.filter(c=>touched.has(keyFor(c))).length,'attempts',total,'miss',miss,'paused',paused,'retired',retired);
}
