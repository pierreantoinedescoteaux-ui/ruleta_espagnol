import { acceptedAccent } from './correction.js';

// A successful task is evidence about this prompt. It never awards a CEFR
// certificate, changes medals or infers mastery of words seen in a model.
const fold=text=>text.normalize('NFC').toLowerCase().replace(/œ/g,'oe')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const frenchPlain=s=>s.normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').normalize('NFC');
export function taskCorrection(task,answer){
  const typed=fold(answer);
  const french=task.skill==='listen'||task.skill==='read';
  const form=task.skill==='form';
  const model=form||french ? task.solution : task.model;
  let best={match:'compare',model};
  if(!typed)return best;
  for(const variant of [task.model,...task.alternatives]){
    // The gap and the complete line share the same reviewed correction,
    // including alternatives such as « tuviese » alongside « tuviera ».
    const line=form ? task.input.replace('___',variant) : model;
    const candidates=form ? [variant,line] : [variant];
    for(const candidate of candidates){
      const expected=fold(candidate);
      if(typed===expected)return {match:'exact',model:line};
      if(french ? frenchPlain(expected)===frenchPlain(typed) : acceptedAccent(typed,expected)){
        best={match:'accent',model:line};
      }
    }
  }
  return best;
}
export const matchTask=(task,answer)=>taskCorrection(task,answer).match;

export function results(st,id){
  const data=st.settings.objectives?.[id];
  const count=k=>Number.isSafeInteger(data?.[k]) && data[k]>0 ? data[k] : 0;
  return {solo:count('solo'),self:count('self'),help:count('help'),again:count('again'),
    last:count('last'),retry:data?.retry===true};
}
export function recordTask(st,id,outcome,now=Date.now()){
  if(!['solo','self','help','again'].includes(outcome))throw Error('Unknown outcome');
  const row=results(st,id);
  row[outcome]++;
  row.last=now;
  row.retry=outcome==='again'||outcome==='help';
  const old=st.settings.objectives;
  st.settings.objectives={...(old && typeof old==='object' && !Array.isArray(old)?old:{}),[id]:row};
}
export function passed(st,id){
  const r=results(st,id);
  return !r.retry && r.solo+r.self>0;
}
export function nextTask(st,tasks,previous){
  // Prefer untried items, then assisted/missed ones. Do not trap the
  // learner on the last missed prompt when another task is available.
  const available=tasks.length>1 ? tasks.filter(t=>t.id!==previous) : tasks;
  return available.slice().sort((a,b)=>Number(passed(st,a.id))-Number(passed(st,b.id))
    || results(st,a.id).last-results(st,b.id).last)[0];
}
