// The catalog owns cards. Search lists are views over the same bilingual
// senses, with their own syllabus and no separate generator or saved copies.
import { lastExample, rememberExample, feedbackPair } from './example-rotation.js';
import { TENSES, SUBJECTS } from './verbs.js';
import { resolveVerb, formCue } from './verb-roster.js';
import { formPattern } from './verb-progress.js';
import { conjugate } from './conjugate.js';
import { topics } from './catalog.js';
import { scenariosFor } from './scenario-engine.js';
import { facets } from './taxonomy.js';
import { slot, normalized } from './word-cue.js';
import { keyFor } from './stars.js';
import { socialRoles, socialLines } from './social.js';
import { examples, variations } from './free-engine.js';
import { venueLines } from './venue-lines.js';

import { sources, owners as parents, scenes } from './connections.js';
export { scenes };

// Never offer a chip whose destination silently adds unrelated words.
export function relatedLists(group){
  const parent=parents.get(group)?.group;
  const root=parent || group;
  const children=facets.filter(f=>f.field==='category' && parents.get(f)?.group===root &&
    f.items.length<root.items.length && f.title!==root.title);
  return parent || children.length ? [root,...children] : [];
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

// Feedback in word practice draws on the same reviewed sentence bank as
// the topic and its narrower views. Never attach a line by spelling alone.
export function feedbackExample(st,item){
  const card=item.source || item;
  if(!st || !card.example || !card.translation || card.contextOnly || card.id?.startsWith('mine-'))return card;
  const [,previous,,count]=lastExample(st,card);
  const pairs=new Map([[card.example,card.translation],...(card.moreExamples || [])]);
  for(const row of inheritedRows([card]))if(!pairs.has(row.es))pairs.set(row.es,row.fr);
  const entries=[...pairs];
  let index=count%entries.length;
  if(entries[index][0]===previous)index=(index+1)%entries.length;
  const [es,fr]=entries[index];
  const model=feedbackPair(card,es,fr,count);
  if(entries.length>1 || model.example!==es || feedbackPair(card,es,fr,1).example!==es){
    rememberExample(st,card,es,true);
  }
  return model;
}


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

// An infinitive is a vocabulary card. A filtered sentence must actually
// contain the selected conjugation, with a reviewed translation and context.
export function filteredLines(topic,cards,tenses,patterns=[]){
  const scope=new Set(cards.map(keyFor));
  if(!tenses.length)return topic.rows.filter(r=>scope.has(r.sense));
  const rows=[];
  for(const card of cards){
    const v=resolveVerb(card.es,card);
    if(!v)continue;
    for(const tense of tenses){
      if(!Object.hasOwn(TENSES,tense))continue;
      if(patterns.length && !patterns.includes(formPattern(v,tense).irregular?'irregular':'regular'))continue;
      const forms=conjugate(v,tense);
      for(const [person,answer] of forms.entries()){
        const subject=SUBJECTS.find(s=>s.f===person);
        for(let variant=0;variant<2;variant++){
          const {before,after,fr,es}=formCue(v,tense,subject,answer,variant);
          // A question can start with the inflected form (¿Comes ...?).
          // Preserve the actual spelling and give every choice the same case.
          if(!after || !fr || !es)continue;
          const cap=form=>form[0].toUpperCase()+form.slice(1);
          const initial=!before || before==='¿' || before==='¡';
          const show=initial && es===before+cap(answer)+after ? cap : form=>form;
          if(es!==before+show(answer)+after)continue;
          rows.push({aim:subject.s+' · '+TENSES[tense].fr,sense:keyFor(card),headword:card.es,
            inf:v.inf,tense,person,answer:show(answer),before,after,es,fr,frame:before+'@'+after,
            options:[...new Set([answer,...forms].map(show))].slice(0,4)});
        }
      }
    }
  }
  return rows;
}

// The scheduler, selector and checkpoints share this registry in every
// flow. The timed game has its own clock and uses sprintAvailability.
export const flowModes = {
  mix:    {label:'Mix',            every:10},
  gap:    {label:'À trous',        every:10, needs:'rows'},
  full:   {label:'Phrase entière', every:10, needs:'rows'},
  words:  {label:'Mots',           every:10},
  recall: {label:'De mémoire',     every:10},
  talk:   {label:'Dialogue',       every:1,  needs:'conversation'},
};

// Eligibility follows the active level. A mode that requires an example
// or a conversation must stay inside the chosen meanings.
export function allows(pack,cards,mode,level){
  if(!cards.length || !Object.hasOwn(flowModes,mode))return false;
  switch(flowModes[mode].needs){
    case 'conversation': {
      if(pack.social?.some(r=>r.pool.filter(c=>cards.includes(c)).length>=2))return true;
      if(pack.reviewOnly || pack.practiceItems)return false;
      const keys=new Set(cards.map(keyFor));
      return scenariosFor(pack.id).some(d=>(!level || d.level===level) && d.focusSlot &&
        d.slots[d.focusSlot].filter(c=>keys.has(keyFor(c.source))).length>=2);
    }
    case 'rows': {
      const keys=new Set(cards.map(keyFor)), words=new Set(cards.map(c=>c.es));
      return !!pack.rows?.some(row=>row.sense ? keys.has(row.sense) : words.has(row.headword));
    }
    default: return true;
  }
}
