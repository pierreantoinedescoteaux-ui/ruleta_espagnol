import { today } from './goal-calendar.js';

export function results(st,id){
  const data=st.settings.objectives?.[id];
  const count=k=>Number.isSafeInteger(data?.[k]) && data[k]>0 ? data[k] : 0;
  return {solo:count('solo'),self:count('self'),help:count('help'),again:count('again'),
    last:count('last'),retry:data?.retry===true};
}

export function proofDays(st,id,timestamp){
  const raw=st.settings.objectives?.[id],r=results(st,id);
  const day=today(new Date(timestamp));
  const valid=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    d<=day && today(new Date(d+'T12:00:00'))===d;
  const blocked=raw?.shownOn===day?day:valid(raw?.assistedOn)?raw.assistedOn:null;
  const days=Array.isArray(raw?.days) ? raw.days.filter(valid) : [];
  // A profile from before the second situations has evidence for only the
  // prompt it actually saw. Do not treat a help date as an independent day.
  if(raw?.days===undefined && r.last && r.last<=timestamp && !r.retry && (r.self || r.solo)){
    const legacy=today(new Date(r.last));
    if(valid(legacy))days.push(legacy);
  }
  return {days:[...new Set(days)].sort(),blocked,day};
}
