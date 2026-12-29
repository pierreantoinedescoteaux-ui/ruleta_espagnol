// A dialogue can use a whole clock reading. Ordinary sentence scoring still
// tracks its components separately. Verify both labels against the reviewed
// time frames, never copy an unchecked slot's source into the audit.
import {sentenceCards} from '../js/sentence-memory.js';
import {timePattern} from '../js/word-parts.js';
import {uniqueCards} from '../js/catalog.js';
const clocks=uniqueCards.filter(timePattern);
export function slotCards({es,fr}){
  const cards=sentenceCards({},es,{translation:fr});
  const clock=clocks.find(c=>c.es===es && c.fr===fr);
  return clock && cards.length && !cards.includes(clock)?[clock,...cards]:cards;
}
