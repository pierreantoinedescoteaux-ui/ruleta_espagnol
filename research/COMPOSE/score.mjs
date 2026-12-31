import {read} from './io.mjs';
import {jobs,decisions,blind} from './compare.mjs';
import {nouns} from './nouns.mjs';
import {fits} from './relations.mjs';
import signals from './signals.json' with {type:'json'};

export const suggestions={
  topic:()=>true,spanish:s=>s.anyES,bilingual:s=>s.bilingual,unique:s=>s.unique,
  window:s=>s.corpus>0,union:s=>s.anyES||s.corpus>0
};
const tally=(rows,test)=>rows.filter(test).length;
export function mining(){
  return ['wear','produce'].flatMap(role=>Object.entries(suggestions).map(([method,suggest])=>{
    const rows=nouns.filter(n=>n.role===role).map(n=>{
      const s=signals.find(r=>r.es===n.es);
      return {es:n.es,truth:fits(n),guess:suggest(s)};
    });
    return {role,method,n:rows.length,ok:tally(rows,r=>r.truth&&r.guess),fp:tally(rows,r=>!r.truth&&r.guess),
      missed:tally(rows,r=>r.truth&&!r.guess),rejected:rows.filter(r=>r.guess&&!r.truth).map(r=>r.es),
      omitted:rows.filter(r=>!r.guess&&r.truth).map(r=>r.es)};
  }));
}
export function linked(job,method='union') {
  const match=signals.find(s=>s.es===job.row.argument);
  if(!match)return !['p','m','c'].includes(job.row.id[0]);
  return suggestions[method](match);
}
export const methods=['author','search','compose','linked'];
export const sample=[...read('challenge.psv'),...read('fresh-answers.psv')];
export function trial(examples=jobs,cases=sample){
  return examples.map(job=>{
    const id=job.row.id;
    const responses=cases.filter(c=>c.id===id).map(c=>{
      const result=decisions(job,c.answer);
      result.linked=linked(job)?result.compose:{message:'?',grammar:'?',target:'?'};
      return {gold:c,result};
    });
    return {id,candidates:Object.fromEntries(Object.entries(blind(job)).map(([method,[k]])=>[method,k])),
      retrieved:job.retrieved.source,score:job.retrieved.score,linked:linked(job),responses};
  });
}
export function metrics(rows,method) {
  const data=rows.flatMap(r=>r.responses.map(({gold,result})=>[gold,result[method]]));
  const scores={};
  for(const axis of ['message','grammar','target']){
    const count=(g,r)=>tally(data,([a,b])=>(!g||a[axis]===g)&&(!r||b[axis]===r));
    scores[axis]={n:data.length,positive:count('y'),negative:count('n'),ambiguous:count('?'),
      accepted:count('y','y'),fp:count('n','y'),fr:count('y','n'),uncertain:count(null,'?'),
      missed:count('y','?'),overreach:count('?','y')+count('?','n')};
  }
  return scores;
}
if(process.argv.includes('--first')){
  const rows=trial();
  console.log('id|method|candidate|message|grammar|target');
  for(const r of rows)for(const method of methods){
    const answers=r.responses.map(a=>a.result[method]);
    console.log([r.id,method,method==='linked'?r.linked?r.candidates.compose:'-':r.candidates[method],
      ...['message','grammar','target'].map(k=>answers.map(a=>a[k]).join(''))].join('|'));
  }
}
