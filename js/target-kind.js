import { metadata } from './taxonomy.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';
import { classify as meaningLinks } from './meaning-map.js';
import { answerForms } from './phrase-variants.js';
import { practiced } from './word-evidence.js';

const finite = new Set(['hay', 'duele', 'duelen', 'gusta', 'gustan', 'animas', 'entrenas']);
for (const v of VERBS) for (const tense of Object.keys(TENSES)) {
  for (const form of conjugate(v, tense)) finite.add(form.split(' ')[0]);
}
const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const article = /^(?:el|la|las|los|un|una|unos|unas) /;
const frenchArticle = /^(?:le|la|l|les|un|une|des) /;
// Grammatical type and the size of the learning target are independent.
export function classify(es, pos, frame=false) {
  // Author-reviewed patterns like « creo que » can contain a finite verb.
  if(frame && pos==='Expression')return 'chunk';
  const label = norm(es);
  const core = pos === 'Nom' ? label.replace(article, '') : label;
  if (!core.includes(' ')) return 'word';
  if (pos === 'Nom' || es.includes('…') || es.includes('...')) return 'chunk';
  const parts = core.split(' ');
  const start = /^(yo|tú|él|ella|me|te|se|nos|les?|no|ya|siempre)$/.test(parts[0]) ? 1 : 0;
  const clause = finite.has(parts[start]) || (es.includes('¿') && parts.some(p => finite.has(p)));
  return clause ? 'sentence' : 'chunk';
}

export function targetLabel(card) {
  const target=card.source || card;
  const {es}=target;
  const pos=target.pos || metadata(target).pos;
  return {word:'Mot',chunk:'Expression',sentence:'Phrase'}[classify(es,pos,target.frame)];
}

// Match distractors to the type of answer first. Small sets can still use
// the whole pool. Keep the underlying card identity and translation direction.
export function choicePool(items) {
  const labels=new Map(items.map(item=>[item,targetLabel(item)]));
  const groups=new Map();
  for(const [item,label] of labels){
    if(!groups.has(label)) groups.set(label,[]);
    groups.get(label).push(item);
  }
  return target=>{
    // A review can introduce a new target from outside the original
    // memory list. Reuse its peers without admitting them as new targets.
    const group=groups.get(labels.get(target) ?? targetLabel(target)) || [];
    return new Set(group.map(item=>item.es)).size>=4 ? group : items;
  };
}

// Spoken choices accept slash variants and omit parenthetical notes.
// A verb gloss may also name several meanings (« prendre, boire »).
function variants(text,verb=false){
  const bare=text.replace(/\([^()]*\)/g,' ');
  const parts=bare.split(verb ? /[,;/]/u : /[;/]/u);
  return [text,...parts].map(norm).filter(Boolean);
}

function describe(item){
  const card=item.source || item;
  const {pos,category,family}=metadata(card);
  const es=norm(card.es);
  const stem=pos==='Nom' ? es.replace(article,'') : es;
  const keys=[
    ...variants(item.fr).map(k=>'cue:'+k),
    ...variants(item.es).map(k=>'answer:'+k),
    ...variants(card.fr,pos==='Verbe').map(k=>'fr:'+(pos==='Nom' ? k.replace(frenchArticle,'') : k)),
    'es:'+stem,
    ...answerForms(card).map(form=>'answer:'+norm(form)),
  ];
  const {concept}=meaningLinks(card,pos);
  if(concept)keys.push('concept:'+concept);
  // These overlap even when the French glosses differ. Never use one
  // against the other. They retain separate targets and progress keys.
  if(['volver','regresar'].includes(es))keys.push('return');
  if(['adónde','a dónde'].includes(es))keys.push('where');
  if(['podría','podría usted'].includes(es))keys.push('could');
  return {keys,pos,category,family,article:es.match(article)?.[0]};
}

// A custom list can have four spellings but no safe contrast. Never issue
// a timed question that has an empty button list or just the answer.
export function choiceTargets(items){
  const rows=items.map(item=>describe(item).keys);
  return items.filter((item,i)=>rows.some(keys=>!keys.some(k=>rows[i].includes(k))));
}

// Cache linguistic properties per deck, not proficiency or ordering. A
// success, a miss or a change in scope can alter the very next draw.
export function choiceDeck(items,st,shuffle){
  const peers=choicePool(items);
  const index=new Map();
  function profile(item){
    if(!index.has(item))index.set(item,describe(item));
    return index.get(item);
  }
  function alternatives(target,allowed=()=>true,extra=[]){
    const used=new Set(profile(target).keys);
    const result=[];
    function collect(pool){
      for(const item of pool){
        if(!allowed(item))continue;
        const {keys}=profile(item);
        if(keys.some(k=>used.has(k)))continue;
        for(const key of keys)used.add(key);
        result.push(item);
      }
    }
    const matching=peers(target);
    collect(matching);
    if(result.length<3 && matching!==items)collect(items);
    if(result.length<3)collect(extra);
    return result;
  }
  function options(target,choices=alternatives(target)){
    if(!choices.length)return [];
    const strong=practiced(st,target);
    const model=profile(target);
    function score(item){
      const c=profile(item);
      const sameClass=c.pos===model.pos;
      const sameCategory=c.category && c.category===model.category;
      const related=sameCategory || c.family && c.family===model.family;
      if(!strong)return (related?2:0)+(sameClass?1:0);
      return (sameClass?8:0)+(sameCategory?4:0)+(related?2:0)+
        (model.article && model.article===c.article?1:0);
    }
    const ranked=shuffle(choices).sort((a,b)=>score(b)-score(a));
    return shuffle([target,...ranked.slice(0,3)]).map(c=>c.es);
  }
  return {alternatives,options};
}
