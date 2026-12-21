// One short application for each vocabulary set. Every answer is a word or phrase
// from the same set. Keep the full French intention visible throughout.
import { places } from './catalog.js';
import { resolveVerb } from './verb-roster.js';
import { family, conjugate, regular } from './conjugate.js';
import { passedRound } from './store.js';

export const venueArt = slug => `assets/cities/${slug}.webp`;
export const slugs = places.map(place => place.slug);
// On replay, vary the target using a reviewed bilingual example. Only
// mask a whole headword, including its article, when the spelling fits.
export function application(place, round, attempt = 0) {
  const {items, task:[fr, sentence, es]} = places[place].rounds[round];
  const completed = sentence.replace('___',es).replace(/^(¿?)(\p{L})/u,(_,q,c)=>q+c.toUpperCase());
  const choices = [{fr, es, example:completed, cue:sentence}];
  for (const card of items) {
    if (card.es === es) continue;
    const index = card.example.toLowerCase().indexOf(card.es.toLowerCase());
    if (index < 0) continue;
    const before = card.example.slice(0,index);
    const after = card.example.slice(index+card.es.length);
    if (/\p{L}$/u.test(before) || /^\p{L}/u.test(after)) continue;
    choices.push({fr:card.translation, es:card.es, example:card.example, cue:before+'___'+after});
  }
  return {...choices[attempt % choices.length], options:items.map(c=>c.es)};
}

export function readPlace(settings, slug) {
  const index = slugs.indexOf(slugs.includes(slug) ? slug : 'cafe');
  const place = places[index];
  const cursor = settings['round.' + slugs[index]];
  const round = Number.isInteger(cursor) && place.rounds[cursor] ? cursor : (place.defaultRound ?? 0);
  return {place,index,slug:slugs[index],round};
}

// A learner can encounter a family via the course OR demonstrate it in drills.
// Check the particular form before fading help (e.g. llegar → llegué).
export function guidance(st, inf, tense, person) {
  const verb = resolveVerb(inf) || {inf};
  if (regular(verb,tense)[person] !== conjugate(verb,tense)[person]) return 'exception';
  const ending = family(verb);
  const round = ['ar','er','ir'].indexOf(ending);
  const step = {pres:round,pret:12+round,irA:8,fut:20}[tense];
  if (step != null && passedRound(st,step)) return 'known';
  const forms = new Set(), verbs = new Set();
  for(const [key, row] of Object.entries(st.items)){
    const [base,time,f] = key.split('|');
    if (time!==tense || row?.g!==3 || !/^[0-4]$/.test(f)) continue;
    const v = resolveVerb(base);
    if (!v || family(v)!==ending || regular(v,tense)[+f]!==conjugate(v,tense)[+f]) continue;
    forms.add(f);
    verbs.add(base);
  }
  return forms.size>=3 && verbs.size>=2 ? 'known' : 'new';
}
