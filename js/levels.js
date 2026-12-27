export const levelNames=['Libre','Niveau 1','Niveau 2','Niveau 3'];
// Membership is local to a topic. Recall history and review stay global.
import { syllabus } from './curriculum.js';
import { keyFor } from './stars.js';
import { evidenceFor, needsIntro, wordStrength } from './review.js';
import { knownCombination } from './measures.js';

// Explicit starter senses outrank estimates. Resolve them to stable bilingual keys.
const starters = {
  run: ['correr','salir','después del trabajo','por el parque','caminar','preferir',
    'a un ritmo suave','a tu ritmo','un poco más rápido','dos kilómetros','hacer',
    'cerca del puente','frente al estadio','esperar','los domingos','desde hace poco',
    'tengo sed','parar','descansar','me duele la rodilla','la botella de agua',
    'trotar','por la orilla del río','una vuelta más','los tenis de correr','en Strava'],
  feel: ['estar','feliz','tranquila','nerviosa','preocupada','sentir','la alegría',
    'el miedo','la tristeza','la rabia','querer','un abrazo','tu apoyo','un poco de calma',
    'respirar hondo','escuchar música','preferir','qué alegría','la noticia','el cansancio'],
  coffee: ['un café con leche','pedir','un chocolate caliente','un jugo de maracuyá',
    'una limonada de coco','tomar','en la terraza','junto a la ventana','a la sombra',
    'un pan de queso','una galleta','dulce','fuerte','preferir','salir a bailar',
    'la salsa','querer','en este barrio','el sábado','mañana por la mañana'],
};
const rank = [1,2,3];
export const paces = [2,4,7];
// Earlier saves with 6 remain valid as a custom target.
export const validPace = n=>Number.isInteger(n) && n>=1 && n<=10;
export const defaultPace = 4;
export const fastMin = {words:10,phrases:8,talk:3,sprint:15};
const modes = Object.keys(fastMin);
const required = level=>level===1 ? .80 : .85;
const plain = o=>!!o && typeof o==='object' && !Array.isArray(o);
const safe = s=>typeof s==='string' && s.length>0 && s.length<=1000 && !Object.hasOwn(Object.prototype,s);
function validStage(row) {
  return plain(row) && Array.isArray(row.days) && row.days.length<=3 &&
    row.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)) &&
    new Set(row.days).size===row.days.length && plain(row.scores) &&
    Object.entries(row.scores).every(([k,v])=>modes.includes(k) && typeof v==='string' && /^[01]{0,20}$/.test(v));
}
export function validProgress(data) {
  return plain(data) && Object.entries(data).every(([id,p])=>
    safe(id) && plain(p) && (p.pace===undefined || validPace(p.pace)) &&
    Number.isSafeInteger(p.sequence) && p.sequence>=0 && [0,1,2,3].includes(p.earned) && [null,0,1,2,3].includes(p.choice) &&
    Array.isArray(p.stages) && p.stages.length===3 && p.stages.every(validStage) &&
    plain(p.records) && Object.entries(p.records).every(([k,v])=>safe(k) && ['seen','weak','active'].includes(v)) &&
    Array.isArray(p.tiers) && p.tiers.length===3 && p.tiers.every(t=>Array.isArray(t) && t.every(safe)) &&
    new Set(p.tiers.flat()).size===p.tiers.flat().length);
}

export function levelSizes(n) {
  const first=Math.min(Math.max(20,Math.round(.35*n)),Math.max(1,n-2),n);
  return [first, Math.min(n,Math.max(Math.min(n-1,Math.round(.7*n)),first+1)), n];
}

function plan(pack){
  return syllabus(pack,pack.starters || starters[pack.id] || [],levelSizes);
}
function fresh(pack) {
  const order=plan(pack);
  const [a,b]=levelSizes(order.length);
  return {earned:0,sequence:0,choice:null,tiers:[order.slice(0,a),order.slice(a,b),order.slice(b)],
    records:{},stages:rank.map(()=>({days:[],scores:{}}))};
}

// Snapshot the syllabus on the first answer. Additions enter the next
// unstarted tier, or Libre when all three lists have already been used.
export function progression(pack,st) {
  // A cross-topic session updates the shared history of each target.
  // Its temporary selection is never a new course with its own awards.
  if(pack.reviewOnly){
    let batchPace=pack.batchSize;
    const pace=()=>batchPace ?? (validPace(st.settings.memoryPace)?st.settings.memoryPace:defaultPace);
    function startConversation(){
      const n=st.settings.memorySequence;
      const sequence=Number.isSafeInteger(n) && n>=0 && n<Number.MAX_SAFE_INTEGER ? n : 0;
      st.settings.memorySequence=sequence+1;
      return sequence;
    }
    return {pace,startConversation,setPace:n=>{
      if(!validPace(n))return;
      if(batchPace)batchPace=n;
      else st.settings.memoryPace=n;
    },
      record:()=>false,info:()=>({level:0}),scope:()=>({level:0,cards:pack.items,pace:pace()})};
  }
  const p=st.topicProgress?.[pack.id] || fresh(pack);
  const cards=new Map(pack.items.map(c=>[keyFor(c),c]));
  const enrolled=new Set(p.tiers.flat());
  const additions=cards.size>enrolled.size || [...cards.keys()].some(k=>!enrolled.has(k))
    ? plan(pack).filter(k=>!enrolled.has(k)) : [];
  if(additions.length) {
    // Fill future stages up to their new proportional size. A jump into a
    // later stage freezes all earlier lists too, since stages are cumulative.
    const frozen=p.stages.reduce((n,s,i)=>Object.keys(s.scores).length || s.days.length ||
      p.tiers[i].some(k=>p.records[k]) ? Math.max(i+1,n) : n, p.earned);
    const limits=levelSizes(cards.size);
    for(let i=frozen;i<3 && additions.length;i++) {
      const count=p.tiers.slice(0,i+1).flat().filter(k=>cards.has(k)).length;
      p.tiers[i].push(...additions.splice(0,Math.max(0,limits[i]-count)));
    }
  }
  const pools=rank.map(n=>p.tiers.slice(0,n).flat().filter(k=>cards.has(k)));
  function persist() {
    st.topicProgress??={};
    st.topicProgress[pack.id]=p;
  }
  const pace=()=>p.pace ?? defaultPace;
  function setPace(size) {
    if (!validPace(size)) return;
    p.pace=size;
    persist();
  }
  // Commit at scene entry. Leaving after a single turn still advances the
  // speaker and situation next time, without counting a completed answer.
  function startConversation() {
    const sequence=p.sequence;
    p.sequence=sequence===Number.MAX_SAFE_INTEGER ? 0 : sequence+1;
    persist();
    return sequence;
  }
  const suggested=()=>p.earned===3?0:p.earned+1;
  // Earning a level during recall must not make the upcoming conversation
  // harder halfway through the pass. This override belongs only to the open
  // player. A new session or an explicit level selection uses the new goal.
  let passLevel,exploring;
  const selected=()=>passLevel??exploring??p.choice??suggested();
  // Exploring a different tier changes this player only. Its real answers
  // still count towards the shared record and the tier actually practised.
  function explore(level=selected()){
    if(![0,...rank].includes(level))return;
    finishPass();
    exploring=level;
  }
  function resumePass(level){
    // Reopen a pending conversation at the level of the original batch,
    // even if the last recall earned the next level. Explicit choice wins.
    if(p.choice==null && rank.includes(level) && level===p.earned && suggested()!==level)
      passLevel=level;
  }
  function talkWindow(){
    const stage=p.stages[(selected() || 3)-1];
    if(!plain(stage.rhythm))stage.rhythm={};
    persist();
    return stage.rhythm;
  }
  function finishPass(){
    if (passLevel==null)return false;
    passLevel=undefined;
    return true;
  }
  const secure=card=>wordStrength(st,card)>=85;
  // Bronze is a foundation. A useful meaning learned elsewhere can count
  // without pretending that it was independently produced in this unit.
  const familiar=card=>wordStrength(st,card)>=60 && (!evidenceFor(st,card).missed || !!evidenceFor(st,card).knownDue);
  function tally(level){
    const keys=p.tiers[level-1].filter(k=>cards.has(k));
    const done=keys.filter(k=>p.records[k]==='active' || (level===1 && familiar(cards.get(k))) || knownCombination(st,cards.get(k))).length;
    const seen=keys.filter(k=>p.records[k] || wordStrength(st,cards.get(k))>=60 || !needsIntro(st,cards.get(k))).length;
    return {done,seen,total:keys.length,level};
  }
  function status(level) {
    // A transparent quantity skipped by the guided pass cannot hold up an
    // award. Keep the original tier and any actual production credit intact.
    const keys=pools[level-1].filter(k=>p.records[k]==='active' || !knownCombination(st,cards.get(k)));
    const {days,scores}=p.stages[level-1];
    const fast={},samples={},rates={};
    let attempts=0,correct=0;
    for(const mode of modes) {
      const log=scores[mode] || '';
      const wins=log.split('1').length-1;
      samples[mode]=log.length;
      rates[mode]=log.length ? Math.round(wins*100/log.length) : 0;
      fast[mode]=log.length>=fastMin[mode] && wins*100>=95*log.length;
      attempts+=log.length;
      correct+=wins;
    }
    const total=keys.length;
    const placed=k=>level===1 && familiar(cards.get(k));
    const mastered=keys.filter(k=>p.records[k]==='active' || placed(k)).length;
    const covered=keys.filter(k=>p.records[k] || placed(k)).length;
    return {level,total,covered,mastered,days:days.length,fast,samples,rates,
      earned:level<=p.earned,accuracy:attempts?Math.round(100*correct/attempts):0,
      ready:total>0 && covered===total && mastered>=Math.ceil(total*required(level)) &&
        (level===1 || days.length>=3 || modes.every(k=>fast[k]))};
  }
  const weak=card=>!secure(card) && (p.records[keyFor(card)]==='weak' || !!evidenceFor(st,card).missed);
  function info() {
    const review=pools[p.earned-1]?.some(k=>weak(cards.get(k))) || false;
    return {level:selected(),recommended:suggested(),review,stages:rank.map(status)};
  }
  function scope() {
    const level=selected();
    const items=level?pools[level-1].map(k=>cards.get(k)):
      pack.extraWords ? pack.items.concat(pack.extraWords) : pack.items;
    // Mix may preview a later word. Keep stage membership, dedicated modes
    // and the set of targets eligible for awards untouched.
    const later=level ? pools[2].slice(pools[level-1].length).map(k=>cards.get(k)) : [];
    return {level,cards:items,later,pace:pace(),priority(card) {
      const record=p.records[keyFor(card)];
      if(secure(card))return 0;
      if(record==='weak' || evidenceFor(st,card).missed)return 3;
      return !record?2:record==='active'?0:1;
    }};
  }
  function choose(level) {
    if(![0,...rank].includes(level))return;
    finishPass();
    exploring=undefined;
    p.choice=level===suggested()?null:level;
    persist();
  }
  // A direct vocabulary check may reach later tiers. It never supplies
  // days, speed scores or an award, and a miss keeps prior mastery intact.
  function place(card,right) {
    const key=keyFor(card);
    if(!pools[2].includes(key))return;
    if(right)p.records[key]='active';
    else if(p.records[key]!=='active')p.records[key]='weak';
    persist();
  }
  // Conversation coverage is descriptive only. Never synthesize coverage
  // from older levels, partner lines, displayed suggestions or word scores.
  function usage(key){
    const value=plain(p.dialogueUse) && p.dialogueUse[key];
    return value==='solo' || value==='guided' ? value : null;
  }
  function usedInDialogue(matches,labels,solo){
    const keys=new Set(matches.map(keyFor));
    for(const [key,c] of cards){
      if(!keys.has(key) && !labels.includes(c.es))continue;
      if(!safe(key) || usage(key)==='solo')continue;
      if(!plain(p.dialogueUse))p.dialogueUse={};
      p.dialogueUse[key]=solo?'solo':'guided';
      persist();
    }
  }
  function dialogueCoverage(level=selected()){
    const keys=pools[(level||3)-1];
    const by=kind=>keys.filter(k=>usage(k)===kind).map(k=>cards.get(k));
    return {total:keys.length,solo:by('solo'),guided:by('guided'),remaining:by(null)};
  }
  // A conversation can demonstrate several senses, but it is one scored
  // attempt. A missed supporting word cannot revoke a correct target.
  function record({type,targets,outcome,day,retry=false,keepLevel=false}) {
    const current=selected();
    const level=current || suggested() || 3;
    const stage=p.stages[level-1];
    const keys=[...new Set(targets.map(keyFor).filter(k=>pools[level-1].includes(k)))];
    if (!keys.length || outcome==='self') return false;
    const production=['recall','full','talk'].includes(type);
    const correct=outcome==='right';
    const mode=type==='recall'?'words':['full','gap'].includes(type)?'phrases':type;
    for (const k of keys) {
      if (correct && production) p.records[k]='active';
      else if (outcome==='miss' && type!=='talk') p.records[k]='weak';
      else p.records[k]??='seen';
    }
    if (production && correct && day && stage.days.length<3 && !stage.days.includes(day)) stage.days.push(day);
    if (!retry && outcome!=='help' && modes.includes(mode)) {
      stage.scores[mode]=((stage.scores[mode] || '')+(correct?'1':'0')).slice(-20);
    }
    persist();
    const was=p.earned;
    while(p.earned<3 && status(p.earned+1).ready) p.earned++;
    if(p.earned>was && p.choice>was && p.choice<=p.earned)p.choice=null;
    if(keepLevel && p.earned>was && current && selected()!==current)passLevel=current;
    return p.earned>was;
  }
  // Explicit placement can complete Bronze. It never invents scores, active
  // records, dates or the independent production required in later tiers.
  function applyFoundation(){
    if(!p.earned && status(1).ready){
      p.earned=1;
      if(p.choice===1)p.choice=null;
      persist();
      return true;
    }
    return false;
  }
  function placement(){
    if(!applyFoundation())persist();
  }
  return {info,tally,scope,choose,explore,place,placement,applyFoundation,record,usedInDialogue,dialogueCoverage,finishPass,resumePass,talkWindow,weak,pace,setPace,startConversation,sequence:()=>p.sequence,rankOf:c=>p.tiers.findIndex(t=>t.includes(keyFor(c)))+1};
}
