// The catalog owns cards. Search lists are views over the same bilingual
// senses, with their own syllabus and no separate generator or saved copies.
import { topics } from './catalog.js';
import { resolveVerb } from './verb-roster.js';
import { conjugate } from './conjugate.js';
import { facets,metadata } from './taxonomy.js';
import { keyFor } from './stars.js';
import { socialRoles, socialLines } from './social.js';
import { examples, variations } from './free-engine.js';
import { venueLines } from './venue-lines.js';

const sources=topics.map((group,i)=>({
  group,id:group.pack || 'theme-'+i,keys:new Set(group.items.map(keyFor))
}));
const parents=new Map();
for(const facet of facets){
  const keys=facet.items.map(keyFor);
  const owner=sources.filter(s=>keys.every(k=>s.keys.has(k)))
    .sort((a,b)=>a.keys.size-b.keys.size)[0];
  if(owner) parents.set(facet,owner);
}

// Never offer a chip whose destination silently adds unrelated words.
export function relatedLists(group){
  const parent=parents.get(group)?.group;
  const root=parent || group;
  const children=facets.filter(f=>f.field==='category' && parents.get(f)?.group===root &&
    f.items.length<root.items.length && f.title!==root.title);
  return parent || children.length ? [root,...children] : [];
}

const normalized=text=>text.toLowerCase().normalize('NFC');
const keys=text=>[...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
const withoutArticle=text=>text.replace(/^(el|la|las|los|un|una) /u,'');
const plural=text=>text.endsWith('ón')?text.slice(0,-2)+'ones':text==='cóndor'?'cóndores':
  text+(/[aeiou]$/u.test(text)?'s':'es');
function slot(card,index){
  const {es,example}=card;
  if(!example || !card.translation)return;
  const tokens=keys(example);
  const pos=metadata(card).pos;
  const verb=pos==='Verbe' && resolveVerb(es,card);
  const forms=[es,withoutArticle(es)];
  if(verb)forms.push(conjugate(verb,'pres')[card.examplePersons?.[index] ?? 0]);
  // Prefer the reviewed inflections when available (e.g. marrón → marrones).
  if(pos==='Adjectif' && card.agreement)forms.push(...card.agreement.map(([form])=>form));
  else if(['Nom','Adjectif'].includes(pos))forms.push(plural(withoutArticle(es)));
  for(const form of new Set(forms)){
    const target=keys(normalized(form)).map(m=>m[0]);
    if(!target.length || target.length>=tokens.length)continue;
    const hits=[];
    for(let i=0;i<=tokens.length-target.length;i++){
      if(target.every((w,j)=>normalized(tokens[i+j][0])===w))hits.push(i);
    }
    if(!hits.length)continue;
    // Distinguish the object pronoun in « ¿La maleta? La dejé… ».
    if(hits.length>1 && !(['la','las','los'].includes(es) && hits.length===2 &&
      example[tokens[hits[1]].index-2]==='?'))continue;
    const first=hits.at(-1),last=tokens[first+target.length-1];
    const start=tokens[first].index,end=last.index+last[0].length;
    return {before:example.slice(0,start),answer:example.slice(start,end),after:example.slice(end),pos};
  }
}

// Cloze only the observed form in its original translated example. Choices
// come from other examples in the same group, with like word classes first.
export function exampleLines(items,rows=[]){
  const covered=new Set(rows.map(row=>row.sense || row.headword));
  // Keep one full example in the book. Additional reviewed pairs are
  // practice-only and follow the same bilingual sense into narrower views.
  const observed=items.flatMap(source=>{
    const alternatives=(source.moreExamples || []).map(([example,translation])=>
      ({...source,example,translation}));
    return [source,...alternatives].map((card,index)=>({card,...slot(card,index)}));
  }).filter(row=>row.answer);
  return observed.flatMap(({card,before,answer,after,pos})=>{
    const {es:headword,example:es,translation:fr}=card;
    if(!card.moreExamples && (covered.has(headword) || covered.has(keyFor(card))))return [];
    const options=[answer];
    for(const other of observed){
      if(other.pos!==pos || other.card.fr===card.fr)continue;
      // Keep the noun fixed across choices, e.g. medias rojas / azules.
      if(card.agreement && (other.before!==before || other.after!==after))continue;
      const option=other.answer;
      if(!options.some(x=>normalized(x)===normalized(option)))options.push(option);
      if(options.length===4)break;
    }
    return [{aim:'En contexte',sense:keyFor(card),headword,es,fr,answer,before,after,frame:before+'@'+after,options}];
  });
}

// Build once, on demand. An authored sentence can be used anywhere its
// exact target occurs. Supporting words never become targets of the view.
let bySense;
function inheritedRows(items){
  if(!bySense){
    bySense=new Map();
    for(const [i,topic] of topics.entries()){
      const rows=topic.pack ? [...examples(topic.pack),...variations(topic.pack)] : venueLines(scenes[i]);
      for(const row of rows){
        const card=topic.items.find(c=>c.es===row.headword);
        if(!card)continue;
        const sense=keyFor(card);
        if(!bySense.has(sense))bySense.set(sense,[]);
        bySense.get(sense).push({...row,sense});
      }
    }
  }
  return items.flatMap(item=>bySense.get(keyFor(item)) || []);
}

export const scenes={15:'bus',16:'salsa',17:'cafe',18:'gym'};
// Review may cross topics, but only reuse speakers for the exact cards
// approved in a source topic. Dialogue hits use Spanish labels, so omit
// ambiguous homonyms from a mixed conversation.
function reviewDialogues(items){
  const selected=new Set(items), labels=new Set(), ambiguous=new Set();
  for(const card of items){
    if(labels.has(card.es))ambiguous.add(card.es);
    labels.add(card.es);
  }
  const reviewed=new Map();
  for(const {id,group} of sources){
    for(const role of socialRoles(id,group.items)){
      const pool=role.pool.filter(c=>selected.has(c) && !ambiguous.has(c.es));
      if(pool.length>=2 && !reviewed.has(role.key))reviewed.set(role.key,{...role,pool});
    }
  }
  return [...reviewed.values()];
}

export function practicePack(group,id,scene){
  const owner=parents.get(group);
  const social=group.field==='memory' ? reviewDialogues(group.items) : socialRoles(owner?.id || id,group.items);
  const base=group.field ? inheritedRows(group.items) : venueLines(scene);
  const rows=base.concat(socialLines(social));
  rows.push(...exampleLines(group.items,rows));
  const artId=owner?.id || (group.field ? 'theme-0' : id);
  const byWord=new Map(group.items.map(item=>[item.es,item]));
  for(const row of rows){
    const card=row.sense ? null : byWord.get(row.headword);
    if(card)row.sense=keyFor(card);
  }
  return {...group,id,artId,rows,social,senseKeys:true};
}

// The scheduler, selector and checkpoints share this registry in every
// flow. The timed game has its own clock and uses sprintAvailability.
export const flowModes = {
  mix:    {label:'Mix',            every:10},
  gap:    {label:'À trous',        every:10, needs:'rows'},
  full:   {label:'Phrase entière', every:10, needs:'rows'},
  words:  {label:'Mots',           every:10},
  recall: {label:'De mémoire',     every:10},
  talk:   {label:'Dialogue',       every:3,  needs:'conversation'},
};

// Eligibility follows the active level. A mode that requires an example
// or a conversation must stay inside the chosen meanings.
export function allows(pack,cards,mode){
  if(!cards.length || !Object.hasOwn(flowModes,mode))return false;
  switch(flowModes[mode].needs){
    case 'conversation':
      return !!pack.social?.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2);
    case 'rows': {
      const keys=new Set(cards.map(keyFor)), words=new Set(cards.map(c=>c.es));
      return !!pack.rows?.some(row=>row.sense ? keys.has(row.sense) : words.has(row.headword));
    }
    default: return true;
  }
}
