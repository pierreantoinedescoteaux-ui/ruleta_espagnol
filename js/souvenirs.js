// A reward only reads metrics. It can never spend XP or edit learning records.
// Its stable ID survives a change of thresholds, presentation or itinerary.
import { validDate } from './goal-calendar.js';

const token=id=>typeof id==='string' && !Object.hasOwn(Object.prototype,id) && /^[a-z][a-z0-9-]{0,47}$/.test(id);
const list=ids=>Array.isArray(ids) && ids.length<=512 && ids.every(token) && new Set(ids).size===ids.length;
export function validAlbum(book){
  if(!book || !list(book.earned) || !list(book.fresh) ||
    !book.marks || typeof book.marks!=='object' || Array.isArray(book.marks))return false;
  const has=id=>book.earned.includes(id);
  return book.fresh.every(has) && [book.pin,book.latest].every(id=>id==='' || has(id)) &&
    Object.entries(book.marks).every(([id,dates])=>has(id) && Array.isArray(dates) &&
      dates.length>0 && dates.length<=64 && dates.every(validDate));
}

export function album(){
  return {earned:[],marks:{},fresh:[],pin:'',latest:''};
}

export function progress(book,rule,metrics){
  const {metric,target=0,requires=[]}=rule;
  const count=requires.length ? requires.filter(id=>Object.hasOwn(book.marks,id)).length : metrics[metric] || 0;
  const total=requires.length || target;
  return {count:Math.min(total,count),total,open:book.earned.includes(rule.id) || count>=total};
}

// New profiles and old evidence are reconciled silently once. A release can
// change its campaign without deleting rewards that are no longer on display.
export function collect(book,rules,metrics,quiet=false){
  const added=[];
  for(const rule of rules){
    const {id,scene}=rule;
    if(book.earned.includes(id) || !progress(book,rule,metrics).open)continue;
    book.earned.push(id);
    added.push(id);
    if(!quiet && scene){
      book.fresh.push(id);
      book.latest=id;
    }
  }
  return added;
}

export function stamp(book,id,index,day){
  if(!book.earned.includes(id) || (book.marks[id]?.length || 0)!==index || index>=64 || !validDate(day))return false;
  (book.marks[id] ??= []).push(day);
  return true;
}

export function pin(book,id){
  if(id && !book.earned.includes(id))return false;
  book.pin=id;
  return true;
}

export function backdrop(book,scenes){
  return scenes.find(s=>s.id===(book.pin || book.latest) && book.earned.includes(s.id)) || scenes[0];
}
