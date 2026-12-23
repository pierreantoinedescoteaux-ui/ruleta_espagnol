import { expandFrame } from './frames.js';
import { variants } from './phrase-variants.js';
import { checkWord } from './review.js';
import { packs, inFrench } from './free-data.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';

// A meeting point or running route is a whole expression. In particular,
// « en » may describe where we run, but not what we pass through.
const places = new Map([
  ['por el parque',['en el parque']], ['por el barrio',['en el barrio']],
  ['frente al estadio',['delante del estadio']], ['al lado de la fuente',['junto a la fuente']],
  ['a la salida del metro',['en la salida del metro']],
  ['junto a la ventana',['cerca de la ventana','al lado de la ventana']],
]);
export function locations(place) {
  return [place,...(places.get(place) || [])];
}

const capitalize = text => text.replace(/^[¿¡]?\p{Ll}/u,first=>first.toUpperCase());
const renderAlternatives = (pattern,es) => pattern.alternatives.map(alt=>capitalize(alt.replace('@',es)));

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
  const forms = inf ? conjugate(resolveVerb(inf),tense) : group.words.map(w=>w[1]);
  const answer = inf ? forms[person] : es;
  const [before,after] = inf ? pattern.es.replace('@',es).split('#') : pattern.es.split('@');
  // Distractors share the target's grammatical role, or its exact verb and
  // tense. A different slot value must also change the meaning of the prompt.
  const others = [...new Set(forms)].filter(form => form!==answer);
  const options = shuffle([answer,...shuffle(others,random).slice(0,3)],random);
  return {es:before+answer+after,fr:inFrench(pattern.fr,fr),before,answer,after,options,
    ...(pattern.alternatives ? {alternatives:renderAlternatives(pattern,es)} : {}),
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

// A two-part answer can reuse the reviewed wording of either short prompt.
// Match the entire clause, never a substring or a word in a different sense.
const clauses = new Map();
for (const {groups} of packs) for (const {words,lines} of groups) {
  for (const line of lines) {
    if (!line.alternatives) continue;
    for (const [,es] of words) clauses.set(line.es.replace('@',es),renderAlternatives(line,es));
  }
}

const openingTime = /^(¿?)(Hoy|Mañana|Ayer|El sábado|Este sábado|El domingo|La próxima semana|Ahora mismo) (.+)([.?])$/u;

function phrasings(part,row) {
  const forms = new Set([part]);
  if (!row.inf && row.slots) for (const alt of clauses.get(part) || []) forms.add(alt);

  // Each change applies at most once and only to the model. Compose e.g.
  // the requested day at the end, an invitation to go running and « tú ».
  function vary(pattern,...changes) {
    for (const es of [...forms]) if (pattern.test(es)) {
      for (const change of changes) forms.add(es.replace(pattern,change));
    }
  }
  if (!row.inf) {
    vary(/^Nos vemos /u,'Nos encontramos ');
    vary(/^¿Y si corremos /u,'¿Qué tal si corremos ');
  }
  vary(/^¿Me (puedes|podrías) (mostrar|traer) /u,(_,verb,action)=>'¿'+capitalize(verb)+' '+action+'me ');
  vary(/^¿Nos podríamos ver /u,'¿Podríamos vernos ');
  vary(/^Para relajarme, prefiero (.+)\.$/u,'Prefiero $1 para relajarme.');
  const timed = part.match(openingTime);
  if (timed && (row.inf || part.startsWith('Ahora mismo quiero '))) {
    const [,open,time,rest,end]=timed;
    const last=rest+' '+time.toLowerCase()+end;
    forms.add(open+capitalize(last));
    const subject=row.inf ? ['yo','tú'][row.person] : 'yo';
    if (subject) {
      forms.add(open+time+' '+subject+' '+rest+end);
      forms.add(open+capitalize(subject)+' '+last);
    }
  }
  vary(/\b(quiero|quieres|puedes|podrías) (correr|trotar) /iu,'$1 ir a $2 ','$1 salir a $2 ');
  vary(/^¿(Quieres|Puedes|Podrías|Prefieres|Preferirías|Ya viste|Me puedes|Me podrías|Me prestas) /u,
    (_,verb)=>'¿Tú '+verb.toLowerCase()+' ');
  vary(/^(Quiero|Prefiero|Necesito|Solo necesito|Solamente necesito|Tengo miedo|Voy a pedir|Corrí|Busqué) /u,
    (_,verb)=>'Yo '+verb.toLowerCase()+' ');
  for (const place of places.keys()) {
    if (!part.includes(place)) continue;
    if (place.startsWith('por ') && !/\b(?:correr|corremos|corrí) /iu.test(part)) continue;
    vary(new RegExp(' '+place+'(?=[ ?.])','u'),...locations(place).slice(1).map(other=>' '+other));
  }
  return [...forms];
}

// Keep the pronoun matching a conjugation for corrections, too. Avoid
// dropping names (Ana), objects (me/te/nos), or a contrastive tú también.
function subjectTarget(row,input) {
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

export function sentenceTarget(row,input) {
  const models = row.inf ? [row.es] : [row.es,...(row.alternatives || [])];
  for (const es of models) if (checkWord(input,{es})==='exact') return es;
  if(row.alternatives?.length!==0)for(const es of models){
    const equivalent=variants(es,row.fr).find(v=>checkWord(input,{es:v})==='exact');
    if(equivalent)return equivalent;
  }
  // Only reviewed prompts have a partner reply. Spoken gap choices
  // explicitly clear alternatives to require the exact option.
  if (row.reply && row.alternatives?.length!==0) for (const model of models) {
    const parts = model.split(/(?<=[!?.]) /u);
    if (parts.length>2) continue;
    const first = phrasings(parts[0],row);
    const last = parts.length===2 ? phrasings(parts[1],row).map(text=>' '+text) : [''];
    for (const a of first) for (const b of last) {
      if (checkWord(input,{es:a+b})==='exact') return a+b;
    }
  }
  return row.inf ? subjectTarget(row,input) : row.es;
}
