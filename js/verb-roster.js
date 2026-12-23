// One resolver for tables, filters, roulette and review. Only inflect a
// single supported lemma. Never infer regularity from -ar/-er/-ir alone.
import {uniqueCards} from './catalog.js';
import {metadata} from './taxonomy.js';
import {VERBS,TENSES} from './verbs.js';
import {example,hasExample} from './sentences.js';
import {extraVerb} from './extra-verbs.js';

const base = new Map(VERBS.map(v=>[v.inf,v]));
const gym = {inf:'entrenar',fr:'s’entraîner'};

export function resolveVerb(value, card) {
  const inf = value?.trim().normalize().toLowerCase();
  if (!inf || (card?.pos && card.pos!=='Verbe')) return null;
  if (base.has(inf)) return base.get(inf);
  if (builtins.has(inf) && (!card || card===senses.get(inf)))return builtins.get(inf);
  if (inf===gym.inf) return gym;
  const extra = extraVerb(inf);
  return extra ? {...extra, imported:true, fr:card?.fr || ''} : null;
}

// The ordered core supplies the fixed beginner subsets. Every other catalog
// verb with a verified paradigm participates in the open tools automatically.
const builtins=new Map(base), senses=new Map();
for(const card of uniqueCards){
  if(metadata(card).pos!=='Verbe')continue;
  senses.set(card.es,card);
  const v=resolveVerb(card.es,card);
  if(v && !builtins.has(v.inf))builtins.set(v.inf,v);
}
export const catalogVerbs=[...builtins.values()];

// One lexical sense for a form in Roulette, topic prep and Mes mots.
// Never mark a second private meaning as practiced just because it has
// the same spelling. The curated gloss may differ from the short label.
export function verbSense(st,v) {
  if (!v) return;
  const card=senses.get(v.inf);
  // Catalog additions can use the same morphology rules as imports.
  // Keep the catalog sense when the learner owns an identical private card.
  if (card && (!v.imported || v===builtins.get(v.inf))) return card;
  return st.notebook?.cards?.find(c=>c.pos==='Verbe' &&
    c.es.trim().normalize().toLowerCase()===v.inf && c.fr===v.fr) || card;
}

export function roster(st) {
  const all = new Map(builtins), mine = new Map();
  for (const card of st.notebook?.cards || []) {
    if (card.pos!=='Verbe') continue;
    const v=resolveVerb(card.es, card);
    if (!v || mine.has(v.inf)) continue;
    mine.set(v.inf,v);
    if(!all.has(v.inf))all.set(v.inf,v);
  }
  const mode=st.settings.pool;
  const active=mode==='mine' && mine.size ? [...mine.values()] :
    typeof mode==='number' && mode<VERBS.length ? VERBS.slice(0,mode) : [...all.values()];
  if((mode===20 || mode===40) && st.settings.poolAddMine){
    const chosen=new Set(active.map(v=>v.inf));
    for(const [inf,v] of mine)if(!chosen.has(inf))active.push(v);
  }
  return {active,all,mine};
}

// A form drill stays useful without inventing a sentence or translating
// an arbitrary user-entered verb into a guessed French conjugation.
export function formCue(v,tense,subject,form,variant) {
  // A private meaning of a catalog verb need not fit its reviewed examples.
  const reviewed=builtins.get(v.inf);
  if (reviewed && reviewed.fr===v.fr && hasExample(v.inf)) return example(v,tense,subject,form,variant);
  const pronouns={yo:'je',tú:'tu',él:'il',ella:'elle',usted:'vous (politesse)',nosotros:'nous',
    ellos:'ils',ellas:'elles',ustedes:'vous (pluriel)'};
  const before=subject.s+' ';
  return {before,after:'',es:before+form,fr:[pronouns[subject.s],v.fr,TENSES[tense].fr].filter(Boolean).join(' · '),
    vocabulary:v.fr};
}
