// Local discovery report for editors. No automatic publishing or learner data.
// node scripts/subject.mjs "Course à pied" courir rythme carrera footing
import { pathToFileURL } from 'node:url';
import { places, uniqueCards } from '../js/catalog.js';
import { keyFor } from '../js/stars.js';
import { metadata } from '../js/taxonomy.js';
import { lookup, credits, licenseURL, sourceURL, historyURL } from '../js/dictionary.js';
import { packs } from '../js/free-data.js';
import { examples, variations } from '../js/free-engine.js';

const norm=s=>s.normalize('NFC').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const distinct=list=>[...new Set(list)];

export function discover(subject, ...keywords) {
  if (!subject?.trim()) throw new Error('Specify a subject, then optional French or Spanish search terms.');
  const terms=distinct([subject,...keywords].map(norm).filter(Boolean));
  const venues=places.filter(place=>place.aliases.split('|').some(alias=>terms.includes(norm(alias))));
  const seeds=distinct([...terms,...venues.map(v=>norm(v.label))]);
  const matches=(...fields)=>fields.filter(Boolean).some(value=>{
    const key=' '+norm(value)+' ';
    return seeds.some(term=>key.includes(' '+term+' '));
  });
  const cards=[], categories=new Map();
  for (const item of uniqueCards) {
    const {es,fr,en}=item, id=keyFor(item);
    const {family,category,pos,tags}=metadata(item);
    const direct=matches(es,fr,en,family,category,...tags);
    const key=JSON.stringify([family,category]);
    if (!categories.has(key)) categories.set(key,{family,category,matched:[],related:[]});
    categories.get(key)[direct?'matched':'related'].push(id);
    if (direct || matches(item.example,item.translation)) cards.push({id,es,fr,en,pos,family,category,tags,direct});
  }
  const related=[...categories.values()].filter(g=>g.matched.length)
    .sort((a,b)=>b.matched.length-a.matched.length);

  const byAim=new Map();
  let simple=0, named=0;
  for (const pack of packs) {
    const ids=new Map(pack.items.map(item=>[item.es,keyFor(item)]));
    for (const row of [...examples(pack.id),...variations(pack.id)]) {
      if (!matches(pack.title,row.aim,row.es,row.fr,row.reply,row.replyFr,...(row.alternatives || []))) continue;
      const key=pack.id+' · '+row.aim;
      if (!byAim.has(key)) byAim.set(key,{targets:[],senseKeys:[],supportKeys:[],patterns:[],frameIds:[],verbs:[],variants:0,alternatives:0});
      const group=byAim.get(key);
      group.targets.push(row.headword);
      group.senseKeys.push(ids.get(row.headword));
      for (const support of row.support || []) group.supportKeys.push(keyFor(support.card));
      group.patterns.push(row.frame);
      if (row.frameId) { group.frameIds.push(row.frameId); named++; }
      else simple++;
      if (row.inf) group.verbs.push(row.inf+' · '+row.tense);
      group.variants++;
      group.alternatives+=row.alternatives?.length || 0;
    }
  }
  for (const group of byAim.values()) for (const [field,values] of Object.entries(group)) {
    if (Array.isArray(values)) group[field]=distinct(values);
  }
  const leads=new Map();
  for (const term of terms) for (const entry of lookup(term)) {
    const existing=uniqueCards.filter(c=>norm(c.es).replace(/^(el|la|los|las|un|una) /,'')===norm(entry.es));
    leads.set(JSON.stringify(entry),{...entry,source:sourceURL(entry.es),history:historyURL(entry.es),checkAgainst:existing.map(keyFor)});
  }
  return {
    subject,terms,counts:{existing:cards.length,categories:related.length,aims:byAim.size,simple,named,candidates:leads.size},
    aims:Object.fromEntries(byAim),cards,categories:related,
    dictionary:{credits,licenseURL,reviewRequired:true,candidates:[...leads.values()]},
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(discover(...process.argv.slice(2)),null,2));
}
