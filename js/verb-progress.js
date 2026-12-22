// One source for the board, drill pools and contextual study suggestions.
// Rebuild from existing per-person grades once per screen. No parallel save.
import { conjugate, regular, family } from './conjugate.js';
import { TENSES } from './verbs.js';
import { resolveVerb } from './verb-roster.js';

const patterns = new WeakMap();
export function formPattern(v, tense) {
  if (!patterns.has(v)) patterns.set(v, new Map());
  const cache=patterns.get(v);
  if (!cache.has(tense)) {
    const basic=regular(v,tense);
    const variants=conjugate(v,tense).map((form,i)=>form!==basic[i]);
    const count=variants.filter(Boolean).length;
    // llegué, busqué, empecé preserve the stem sound.
    const spelling=tense==='pret' && count===1 && /[cgz]ar$/.test(v.inf);
    cache.set(tense,{variants,irregular:count>0 && !spelling});
  }
  return cache.get(tense);
}

function skill(v,tense,person) {
  const pattern=formPattern(v,tense);
  // A regular person of an otherwise irregular paradigm is transferable.
  const irregular=pattern.irregular && (person==null || pattern.variants[person]);
  const ending=family(v);
  return {inf:v.inf,ending,tense,irregular,id:(irregular?v.inf:'-'+ending)+'|'+tense,
    total:irregular ? pattern.variants.filter(Boolean).length : 5};
}

// A person can recur on different infinitives of the same family. Count
// separate days across them, but let the latest difficulty surface even if
// an older example on a different verb was mastered.
function personEvidence(rows) {
  if (!rows?.length) return {state:'new',score:0};
  const graded=rows.filter(r=>!r.supported);
  if(!graded.length)return {state:'guided',score:10,due:rows.some(r=>r.d<=Date.now())};
  const latest=graded.reduce((a,b)=>(a.s||0)>(b.s||0)?a:b);
  const due=rows.some(r=>r.d && r.d<=Date.now());
  if (latest.g!==3) {
    const missed=latest.g===0;
    return {state:missed?'weak':'guided',score:latest.isolatedMiss ? (missed?70:85) : 0,due};
  }
  const since=rows.reduce((day,r)=>r.lastLapseDay>day?r.lastLapseDay:day,'');
  const days=new Set();
  for (const row of rows) {
    if (row.g!==3 || !Array.isArray(row.recallDays)) continue;
    for (const day of row.recallDays) if (day>=since) days.add(day);
  }
  return days.size>=2 ? {state:'retained',score:100,due} : {state:'recalled',score:60,due};
}

export function verbProgress(st) {
  const history=new Map();
  for (const [key,row] of Object.entries(st?.items || {})) {
    const [inf,tense,index,...rest]=key.split('|');
    if (rest.length || !Object.hasOwn(TENSES,tense) || !/^[0-4]$/.test(index) || !row) continue;
    const v=resolveVerb(inf);
    if (!v) continue;
    const {id}=skill(v,tense,+index);
    if (!history.has(id)) history.set(id,{forms:new Map(),verbs:new Set()});
    const h=history.get(id);
    if (!h.forms.has(+index)) h.forms.set(+index,[]);
    h.forms.get(+index).push(row);
    if (row.g===3 || row.isolatedMiss) h.verbs.add(v.inf);
  }
  return (inf,tense,person)=>{
    const v=typeof inf==='string' && resolveVerb(inf);
    if (!v || !Object.hasOwn(TENSES,tense) || (person!=null && !/^[0-4]$/.test(person))) return null;
    const meta=skill(v,tense,person);
    const h=history.get(meta.id);
    const people=formPattern(v,tense).variants.flatMap((variant,f)=>
      !meta.irregular || variant ? [{f,...personEvidence(h?.forms.get(f))}] : []);
    const recalled=people.filter(p=>p.state==='recalled' || p.state==='retained').length;
    const retained=people.filter(p=>p.score===100).length;
    const lemmas=h?.verbs.size || 0;
    const breadth=meta.irregular || lemmas>=2;
    const score=Math.min(breadth ? 100 : 50,Math.round(people.reduce((n,p)=>n+p.score,0)/meta.total));
    const weak=people.some(p=>p.state==='weak' || p.state==='guided');
    const ready=breadth && recalled>=Math.ceil(meta.total*0.6) &&
      (person==null || !people.some(p=>p.f===+person && ['weak','guided'].includes(p.state)));
    return {...meta,score,people,weak,seen:!!h,ready,recalled,retained,lemmas};
  };
}

export const verbReadiness=(st,inf,tense,person)=>verbProgress(st)(inf,tense,person);
