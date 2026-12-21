import { expandFrame } from './frames.js';
import { checkWord } from './review.js';
import { packs, inFrench } from './free-data.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';

const verbs = new Map(VERBS.map(verb => [verb.inf,verb]));
const pick = (items,random) => items[Math.floor(random() * items.length)];
function shuffle(items,random) {
  const copy = items.slice();
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

function exercise(group,pattern,word,random) {
  const [fr,es,lemma=es] = word;
  const {inf,tense,person,reply,replyFr} = pattern;
  const forms = inf ? conjugate(verbs.get(inf),tense) : group.words.map(w=>w[1]);
  const answer = inf ? forms[person] : es;
  const [before,after] = inf ? pattern.es.replace('@',es).split('#') : pattern.es.split('@');
  // Distractors share the target's grammatical role, or its exact verb and
  // tense. A different slot value must also change the meaning of the prompt.
  const others = [...new Set(forms)].filter(form => form!==answer);
  const options = shuffle([answer,...shuffle(others,random).slice(0,3)],random);
  return {es:before+answer+after,fr:inFrench(pattern.fr,fr),before,answer,after,options,
    ...(pattern.alternatives ? {alternatives:pattern.alternatives.map(alt=>alt.replace('@',es))} : {}),
    ...(inf ? {inf,tense,person} : {}),reply,replyFr,aim:group.aim,frame:pattern.es,headword:inf || lemma};
}

// The exhaustive pool doubles as a deterministic content audit for editors.
export function examples(id) {
  return subject(id).groups.flatMap(group =>
    group.lines.flatMap(pattern => group.words.map(word => exercise(group,pattern,word,()=>0))));
}

// The original one-slot fixtures stay independent from the newer products.
export function variations(id) {
  const pack = subject(id);
  return (pack.frames || []).flatMap(frame => [...expandFrame(pack, frame)]);
}

function subject(id) {
  const pack = packs.find(pack=>pack.id===id);
  if (!pack) throw new RangeError('Sujet inconnu');
  return pack;
}

// First encounter a useful phrase, then alternate vocabulary and conjugation.
// Avoid repeating an intention or a target verb in a single round.
export function makeRound(id, random=Math.random, priority=()=>1) {
  const remaining = shuffle(subject(id).groups,random);
  const grammar = [];
  const used = new Set();
  for (const group of remaining) {
    const choices = group.lines.filter(line=>line.inf && !used.has(line.inf));
    if (!choices.length) continue;
    const pattern = weighted(choices, line=>priority(line.inf), random);
    grammar.push({group,pattern});
    used.add(pattern.inf);
    if (grammar.length===2) break;
  }
  const vocabulary = remaining.filter(group=>!grammar.some(g=>g.group===group))
    .slice(0,5-grammar.length)
    .map(group=>({group,pattern:pick(group.lines.filter(line=>!line.inf),random)}));
  grammar.forEach((item,i)=>vocabulary.splice(i*2+1,0,item));
  return vocabulary.map(({group,pattern})=>{
    const word=weighted(group.words,w=>priority(w[2] || w[1]),random);
    return exercise(group,pattern,word,random);
  });
}


// Every compatible slot retains a chance, including unseen supporting words.
function weighted(items,weight,random) {
  const scores=items.map(item=>Math.max(1,weight(item)));
  let draw=random()*scores.reduce((a,b)=>a+b,0);
  return items.find((item,i)=>(draw-=scores[i])<0) || items.at(-1);
}

// Only vary pronouns when the frame identifies the subject independently.
// Avoid dropping names (Ana), objects (me/te/nos), or a contrastive tú también.
export function sentenceTarget(row, input) {
  if (!row.inf) return row.alternatives?.find(es => checkWord(input, {es}) === 'exact') || row.es;
  const subject = ['yo','tú',null,'nosotros'][row.person];
  if (!subject) return row.es;
  const starts = (s,word) => s.replace(/^[¿¡\s]+/,'').toLowerCase().startsWith(word+' ');
  if (starts(row.es,subject)) {
    if (starts(row.es,subject+' también') || starts(input,subject)) return row.es;
    return row.es.replace(/^([¿¡]?)(?:Yo|Tú|Nosotros) (.)/u,(_,sign,c)=>sign+c.toUpperCase());
  }
  if (starts(input,subject) && /^(?:[¿¡]?(?:Hoy|Ayer|Mañana|Me |Te |Nos |Ahora mismo ))/u.test(row.es)) {
    return row.es.replace(/^([¿¡]?)(.)/u,(_,sign,c)=>sign+subject[0].toUpperCase()+subject.slice(1)+' '+c.toLowerCase());
  }
  return row.es;
}
