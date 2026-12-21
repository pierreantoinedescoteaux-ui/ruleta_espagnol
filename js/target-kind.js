import { metadata } from './taxonomy.js';
import { VERBS, TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';

const finite = new Set(['hay', 'duele', 'duelen', 'gusta', 'gustan', 'animas', 'entrenas']);
for (const v of VERBS) for (const tense of Object.keys(TENSES)) {
  for (const form of conjugate(v, tense)) finite.add(form.split(' ')[0]);
}
const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const article = /^(?:el|la|las|los|un|una|unos|unas) /;
// Grammatical type and the size of the learning target are independent.
export function classify(es, pos) {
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
  return {word:'Mot',chunk:'Expression',sentence:'Phrase'}[classify(es,pos)];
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
    const group=groups.get(labels.get(target));
    return new Set(group.map(item=>item.es)).size>=4 ? group : items;
  };
}
