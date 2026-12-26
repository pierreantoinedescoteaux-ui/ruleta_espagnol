// End-of-round destinations use evidence from this round only. No extra
// grades and no inferred topic from a similar Spanish spelling.
import { roster, verbSense, resolveVerb } from './verb-roster.js';
import { filteredLines } from './group-practice.js';
import { keyFor } from './stars.js';

export function verbTransfer(st,attempts){
  const {all}=roster(st);
  const missed=new Map(),forms=new Map();
  for(const row of attempts){
    const [inf,tense,person]=row.key.split('|');
    const v=all.get(inf),card=verbSense(st,v);
    if(!card || row.contrast)continue;
    if(row.wordOnly || row.supplied){
      missed.set(inf,card);
      continue;
    }
    if(row.grade===3 && row.french)missed.delete(inf);
    if(row.grade===3 && !row.hinted && !row.support){
      forms.set(row.key,{card,tense,person:Number(person)});
    }else forms.delete(row.key);
  }
  const items=new Map(),rows=[],cache=new Map();
  for(const {card,tense,person} of forms.values()){
    if(missed.has(card.es))continue;
    const k=card.es+'|'+tense;
    if(!cache.has(k))cache.set(k,filteredLines(null,[card],[tense]));
    const fits=cache.get(k).filter(line=>line.person===person);
    if(!fits.length)continue;
    items.set(keyFor(card),card);
    rows.push(...fits);
  }
  return {missed:[...missed.values()],items:[...items.values()],rows};
}

export function transferInfinitive(st,cards){
  for(const card of cards){
    const v=resolveVerb(card.es,card);
    const sense=verbSense(st,v);
    if(sense && keyFor(sense)===keyFor(card))return v.inf;
  }
}
