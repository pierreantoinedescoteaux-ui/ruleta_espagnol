import {catalogVerbs,formCue} from '../js/verb-roster.js';
import {SUBJECTS,TENSES} from '../js/verbs.js';
import {conjugate} from '../js/conjugate.js';
import {uses} from '../js/verb-uses.js';
import {allSituations as competencies} from '../js/independent-cases.js';
import { localGloss, dictionaryGloss } from '../js/gloss.js';
import { uniqueCards } from '../js/catalog.js';
import {exchangeFor} from '../js/grammar-use.js';
import { lessons } from '../js/rule-data.js';
import { supplemental } from '../js/rule-words.js';
import { moves } from '../js/intent-data.js';
import { packs } from '../js/free-data.js';
import { examples,variations } from '../js/free-engine.js';
const lines=lessons.flatMap(l=>[...(l.gloss||[]),l.model.es,...l.items.flatMap(i=>[i.es,i.prompt.includes('___')?i.prompt:null,...i.choices,...(i.accept||[]),...(i.transfer?.accept||[]),l.type==='bridge'?null:i.base])]);
for(const l of lessons)for(const variant of ['first','later']){
  const t=exchangeFor(l,variant);
  if(t)lines.push(t.item.partner,t.item.es,...t.item.choices,...t.item.replies);
}
const rules=lines.length;
for(const c of [...uniqueCards,...supplemental])lines.push(c.es,c.example,...(c.moreExamples||[]).map(x=>x[0]));
for(const m of Object.values(moves))lines.push(m.prompt?.es,...m.options.flatMap(o=>[o.es,o.reply?.es,...(o.alternatives||[])]));
for(const p of packs)for(const r of [...examples(p.id),...variations(p.id)])lines.push(r.es,r.reply,...(r.alternatives||[]));
for(const t of competencies)lines.push(t.input,['listen','read'].includes(t.skill)?t.solution:t.model);
for(const u of uses)lines.push(u.es,...u.tasks.map(t=>t.solution));
for(const v of catalogVerbs)for(const tense of Object.keys(TENSES)){
  const forms=conjugate(v,tense);
  for(const subject of SUBJECTS)for(const variant of [0,1]){
    lines.push(formCue(v,tense,subject,forms[subject.f],variant).es);
  }
}
const words=new Set(),missing=new Set(),fallback=new Set();
for(const [index,line] of lines.entries()){
  if(index===rules)console.log('Rule gaps',missing.size,[...missing].join(' '));
  if(typeof line!=='string')continue;
  for(const word of line.toLowerCase().match(/\p{L}+/gu)||[]){
    if(words.has(word))continue;
    words.add(word);
    if(localGloss(word).length)continue;
    if(await dictionaryGloss(word))fallback.add(word);
    else missing.add(word);
  }
}
console.log(words.size,'distinct tokens',fallback.size,'dictionary lookups',missing.size,'gaps',[...missing].join(' '));
if(missing.size)process.exitCode=1;
