// Project catalog only. No learner profiles or automatic edits.
import { pathToFileURL } from 'node:url';
import '../js/dictionary.js';
import { facets, metadata } from '../js/taxonomy.js';
import { practicePack } from '../js/group-practice.js';
import { keyFor } from '../js/stars.js';
import { genderFor } from '../js/word-hints.js';
import { uniqueCards } from '../js/catalog.js';

// Search views overlap. Count only prompts the learner can actually get
// when that specific sense is the target, never incidental slot appearances.
export function inspectView(facet) {
  const pack = practicePack(facet, 'facet-'+facet.id);
  const lines = new Map(pack.items.map(card=>[keyFor(card), new Set()]));
  for (const row of pack.rows) lines.get(row.sense).add(row.es);
  const counts = [...lines.values()].map(set=>set.size);
  return {id:facet.id, title:facet.title, items:counts.length,
    missing:counts.filter(n=>!n).length, single:counts.filter(n=>n===1).length,
    dialogue:Boolean(pack.social?.length)};
}

// These are editorial findings. The runtime still decides which exercises
// are eligible. Optional fields and small collections never gate a release.
const present = value => typeof value==='string' && value.trim().length>0;
export function inspectCard(card, meta=metadata(card)) {
  const needs=[];
  if (!present(card.es) || !present(card.fr)) needs.push('bilingual-target');
  if (!present(card.example) || !present(card.translation)) needs.push('example-pair');
  if (!present(meta.pos)) needs.push('part-of-speech');
  if (meta.pos==='Nom' && present(card.es) && present(card.fr) && !genderFor(card)) needs.push('noun-gender');
  if (!meta.tags?.length || !present(meta.category) || meta.category==='Autres mots') needs.push('classification');
  if (!present(card.en)) needs.push('optional-English');
  return {id:keyFor(card),es:card.es,fr:card.fr,needs};
}

export function inventory(){
  const cards=uniqueCards.map(c=>inspectCard(c));
  const views=facets.map(inspectView);
  const needs={};
  for(const row of cards) for(const field of row.needs) needs[field]=(needs[field] || 0)+1;
  const summary={senses:cards.length,needs,views:views.length,
    missingTargets:views.filter(v=>v.missing).length,
    small:views.filter(v=>v.items<5).length,
    oneExampleEach:views.filter(v=>v.items && v.items===v.single).length,
    dialogue:views.filter(v=>v.dialogue).length};
  return {summary,cards:cards.filter(c=>c.needs.length),views};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=inventory();
  console.log(JSON.stringify(process.argv.includes('--json')?result:result.summary));
}
