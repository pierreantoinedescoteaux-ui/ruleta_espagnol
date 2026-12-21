import { places } from './catalog.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';

// Keep each venue’s French morphology next to its bilingual complements.
// The Spanish infinitive lives on the venue in the shared catalog.
const patterns = {
  cafe: {
    infinitive: 'prendre', present: { Yo: 'prends', Tú: 'prends', Nosotros: 'prenons' },
    auxiliary: 'avoir', participle: 'pris', futureStem: 'prendr',
    objects: [
      ['un tinto', 'un café noir'], ['un café con leche', 'un café au lait'],
      ['un jugo de mango', 'un jus de mangue'], ['un vaso de agua', 'un verre d’eau'],
    ],
  },
  bus: {
    infinitive: 'arriver', present: { Yo: 'arrive', Tú: 'arrives', Nosotros: 'arrivons' },
    auxiliary: 'être', participle: 'arrivé', futureStem: 'arriver',
    objects: [
      ['a la terminal', 'à la gare routière'], ['al paradero', 'à l’arrêt de bus'],
      ['al centro', 'au centre-ville'], ['al aeropuerto', 'à l’aéroport'],
    ],
  },
  salsa: {
    infinitive: 'danser', present: { Yo: 'danse', Tú: 'danses', Nosotros: 'dansons' },
    auxiliary: 'avoir', participle: 'dansé', futureStem: 'danser',
    objects: [
      ['salsa', 'la salsa'], ['bachata', 'la bachata'],
      ['al son de la orquesta', 'au son de l’orchestre'], ['en la pista', 'sur la piste'],
    ],
  },
  gym: {
    infinitive: 'entraîner', present: { Yo: 'entraîne', Tú: 'entraînes', Nosotros: 'entraînons' },
    auxiliary: 'être', participle: 'entraîné', futureStem: 'entraîner', reflexive: true,
    objects: [
      ['en el gimnasio', 'à la salle de sport'], ['con pesas', 'avec des poids'],
      ['por la mañana', 'le matin'], ['en el parque', 'au parc'],
    ],
  },
};

const subjects = [
  { es: 'Yo', person: 0, fr: 'Je', reflexive: 'me', avoir: 'ai', être: 'suis', irA: 'vais', fut: 'ai', cond: 'ais' },
  { es: 'Tú', person: 1, fr: 'Tu', reflexive: 'te', avoir: 'as', être: 'es', irA: 'vas', fut: 'as', cond: 'ais' },
  { es: 'Nosotros', person: 3, fr: 'Nous', reflexive: 'nous', avoir: 'avons', être: 'sommes', irA: 'allons', fut: 'ons', cond: 'ions', plural: true },
];

export function formsFor(inf, tense) {
  return conjugate(VERBS.find(v => v.inf === inf) || {inf}, tense);
}

function french(pattern, subject, tense) {
  const reflexive = pattern.reflexive ? subject.reflexive + ' ' : '';
  let verb;
  if (tense === 'pres') verb = reflexive + pattern.present[subject.es];
  else if (tense === 'pret') {
    const plural = pattern.auxiliary === 'être' && subject.plural ? 's' : '';
    verb = reflexive + subject[pattern.auxiliary] + ' ' + pattern.participle + plural;
  } else if (tense === 'irA') verb = subject.irA + ' ' + reflexive + pattern.infinitive;
  else if (tense === 'fut' || tense === 'cond') verb = reflexive + pattern.futureStem + subject[tense];
  else throw new RangeError('Temps indisponible');
  return (subject.fr + ' ' + verb).replace(/\b(Je|me|te) (?=[aeiouéê])/g, (_, word) => word[0] + '’');
}

export function phrases(place, tense) {
  const venue = typeof place === 'number' ? places[place] : places.find(p => p.slug === place);
  if (!venue || !Object.hasOwn(patterns, venue.slug)) throw new RangeError('Phrases indisponibles pour ce lieu');
  const { verb: inf } = venue;
  const pattern = patterns[venue.slug];
  const forms = formsFor(inf, tense);
  return pattern.objects.flatMap(([es, fr]) => subjects.map(subject => {
    const { person } = subject;
    const form = forms[person];
    return {
      es: subject.es + ' ' + form + ' ' + es + '.',
      fr: french(pattern, subject, tense) + ' ' + fr + '.',
      form, inf, person, cue: subject.es + ' ___ ' + es + '.',
    };
  }));
}

// The model is generated from public, reviewed slots. No learner input is
// kept. The cue distinguishes the same verb used in different settings.
export function venueReview(row, full) {
  return full ? {es:row.es,fr:row.fr,contextOnly:true} : {
    es:row.form, fr:row.fr+' · '+row.cue, example:row.es, translation:row.fr, contextOnly:true
  };
}

function clean(text) {
  return text.normalize().toLowerCase().replace(/[¿?¡!.,:;]/g,' ').trim().replace(/\s+/g,' ');
}
const accents = text => text.normalize('NFD').replace(/\u0301/g,'');

export function checkPhrase(text, row, full) {
  const sentence = clean(row.es);
  const accepted = [sentence, sentence.slice(sentence.indexOf(' ') + 1)];
  if (!full) accepted.push(row.form);
  const answer = clean(text);
  if (accepted.includes(answer)) return 'exact';
  return accepted.some(a => accents(a) === accents(answer)) ? 'accent' : 'miss';
}
