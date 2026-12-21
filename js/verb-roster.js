// One resolver for tables, filters, roulette and review. Only inflect a
// single supported lemma. Never infer regularity from -ar/-er/-ir alone.
import {uniqueCards} from './catalog.js';
import {metadata} from './taxonomy.js';
import {VERBS,TENSES} from './verbs.js';
import {extraVerb} from './extra-verbs.js';

const base = new Map(VERBS.map(v=>[v.inf,v]));
const gym = {inf:'entrenar',fr:'s’entraîner'};

export function resolveVerb(value, card) {
  const inf = value?.trim().normalize().toLowerCase();
  if (!inf || (card?.pos && card.pos!=='Verbe')) return null;
  if (base.has(inf)) return base.get(inf);
  if (!card && builtins.has(inf))return builtins.get(inf);
  if (inf===gym.inf) return gym;
  const extra = extraVerb(inf);
  return extra ? {...extra, imported:true, fr:card?.fr || ''} : null;
}

// The ordered core supplies the fixed beginner subsets. Every other catalog
// verb with a verified paradigm participates in the open tools automatically.
const builtins=new Map(base);
for(const card of uniqueCards){
  if(metadata(card).pos!=='Verbe')continue;
  const v=resolveVerb(card.es,card);
  if(v && !builtins.has(v.inf))builtins.set(v.inf,v);
}
export const catalogVerbs=[...builtins.values()];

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
  return {active,all,mine};
}

// A form drill stays useful without inventing a sentence or translating
// an arbitrary user-entered verb into a guessed French conjugation.
export function formCue(v,tense,subject,form) {
  const pronouns={yo:'je',tú:'tu',él:'il',ella:'elle',usted:'vous (politesse)',nosotros:'nous',
    ellos:'ils',ellas:'elles',ustedes:'vous (pluriel)'};
  const before=subject.s+' ';
  return {before,after:'',es:before+form,fr:[pronouns[subject.s],v.fr,TENSES[tense].fr].filter(Boolean).join(' · '),
    vocabulary:v.fr};
}
