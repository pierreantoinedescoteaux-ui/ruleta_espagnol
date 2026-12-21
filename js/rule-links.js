// Content chooses compatible tasks. No suffix guessing or automatic promotion.
import { lessons } from './rule-data.js';
import { uniqueCards } from './catalog.js';
import { suggestedRelative } from './rule-engine.js';
import { keyFor } from './stars.js';

export const topicRule=title=>lessons.find(l=>l.topics?.includes(title))?.id;
export function wordRule(word){
  const lower=word?.toLowerCase();
  if(!lower)return;
  return lessons.find(l=>l.terms?.includes(lower) ||
    (['bridge','derive'].includes(l.type) && l.items.some(i=>i.kind==='regular' &&
      (i.answer===lower || (l.type==='derive' && i.base===lower)))))?.id;
}

// Match the paired word-building entry with the base sense, excluding
// homographs and unrelated targets (e.g. temporal and probability readings).
const links=new Map();
function reviewedLinks(rules){
  return rules.items.flatMap(item=>{
    if(item.kind!=='regular')return [];
    const bases=uniqueCards.filter(c=>c.es===item.base && !c.base);
    const targets=uniqueCards.filter(c=>c.es===item.answer && c.base===item.base);
    if(bases.length!==1 || targets.length!==1)return [];
    return [[bases[0],targets[0]]];
  });
}
export function relatedCard(candidates,st){
  if(!st.ruleProgress)return;
  for(const lesson of lessons){
    if(lesson.type!=='derive' || !st.ruleProgress[lesson.id])continue;
    if(!links.has(lesson.id))links.set(lesson.id,reviewedLinks(lesson));
    const byKey=new Map(candidates.map(c=>[keyFor(c),c]));
    const pairs=links.get(lesson.id).map(([base,target])=>[base,byKey.get(keyFor(target))]).filter(([,target])=>target);
    const hit=suggestedRelative(st,lesson,pairs,candidates);
    if(hit)return hit;
  }
}
