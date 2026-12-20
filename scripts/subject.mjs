// Local discovery report for editors. No automatic publishing or learner data.
// node scripts/subject.mjs "Course à pied" courir rythme carrera footing
import { uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { lookup, credits, licenseURL, sourceURL } from '../js/dictionary.js';
import { packs } from '../js/free-data.js';
import { examples } from '../js/free-engine.js';

const [subject,...keywords]=process.argv.slice(2);
if (!subject?.trim()) throw new Error('Specify a subject, then optional French or Spanish search terms.');
const norm=s=>s.normalize('NFC').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const terms=[...new Set([subject,...keywords].map(norm).filter(Boolean))];
const matches=(...fields)=>fields.filter(Boolean).some(value=>{
  const key=' '+norm(value)+' ';
  return terms.some(term=>key.includes(' '+term+' '));
});
const cards=[];
const byAim=new Map();
for(const card of uniqueCards){
  const {family,category,pos,tags}=metadata(card);
  if(!matches(card.es,card.fr,card.en,family,category,...tags,card.example,card.translation)) continue;
  cards.push({id:keyFor(card),es:card.es,fr:card.fr,pos,family,category,tags});
}
for (const pack of packs) for (const row of examples(pack.id)) {
  if(!matches(pack.title,row.aim,row.es,row.fr,row.reply,row.replyFr)) continue;
  const key=pack.id+' · '+row.aim;
  const group=byAim.get(key) || {targets:new Set(),patterns:new Set(),verbs:new Set(),variants:0};
  group.targets.add(row.headword);
  group.patterns.add(row.frame);
  if(row.inf) group.verbs.add(row.inf+' · '+row.tense);
  group.variants++;
  byAim.set(key,group);
}
const leads=new Map();
for (const term of terms) for(const entry of lookup(term)){
  const existing=uniqueCards.filter(c=>norm(c.es).replace(/^(el|la|los|las|un|una) /,'')===norm(entry.es));
  leads.set(JSON.stringify(entry),{...entry,source:sourceURL(entry.es),checkAgainst:existing.map(keyFor)});
}
console.log(JSON.stringify({
  subject,terms,counts:{existing:cards.length,aims:byAim.size,candidates:leads.size},
  aims:Object.fromEntries(byAim),cards,
  dictionary:{credits,licenseURL,reviewRequired:true,candidates:[...leads.values()]},
},(key,value)=>value instanceof Set ? [...value] : value,2));
