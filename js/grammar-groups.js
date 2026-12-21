import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';
import { example } from './sentences.js';

// Keep the subject and verb constant so only the time or intention changes.
const times = [
  ['viajo', 'je voyage', 'Viajo en bus todos los días.', 'Je voyage en bus tous les jours.', 'Présent · presente. Une habitude actuelle.'],
  ['estoy viajando', 'je suis en train de voyager', 'Estoy viajando por Colombia.', 'Je suis en train de voyager en Colombie.', 'Action en cours · estar + gérondif. Pour viajar, remplace -ar par -ando.'],
  ['viajé', 'j’ai voyagé', 'Viajé a Cali el sábado.', 'J’ai voyagé à Cali samedi.', 'Passé simple espagnol · pretérito indefinido. Un trajet terminé. En français parlé, emploie souvent le passé composé.'],
  ['viajaba', 'je voyageais', 'Antes viajaba con mi familia.', 'Avant, je voyageais avec ma famille.', 'Imparfait · imperfecto. Une habitude passée ou la toile de fond du récit.'],
  ['voy a viajar', 'je vais voyager', 'Voy a viajar mañana.', 'Je vais voyager demain.', 'Futur proche · ir a + infinitif. Un projet déjà envisagé. Garde les deux verbes.'],
  ['viajaré', 'je voyagerai', 'Algún día viajaré a Bogotá.', 'Un jour, je voyagerai à Bogotá.', 'Futur simple · futuro. Ajoute -é à l’infinitif. Pour un projet, le futur proche est aussi courant.'],
  ['viajaría', 'je voyagerais', 'Viajaría más si tuviera tiempo.', 'Je voyagerais plus si j’avais le temps.', 'Conditionnel · condicional. Une hypothèse. Compare le français -rais et l’espagnol -ría.'],
].map(([es, fr, example, translation, tip]) => ({es, fr, example, translation, tip}));

const senses = {
  traer: 'apporter ici, vers moi',
  llevar: 'emporter là-bas, avec soi',
  pedir: 'commander, demander quelque chose',
  preguntar: 'poser une question',
  conocer: 'connaître une personne ou un lieu',
  saber: 'savoir un fait ou savoir faire',
};

function verbEntry(v) {
  const yo = tense => conjugate(v, tense)[0];
  const cue = example(v, 'pres', {s:'yo'}, yo('pres'), 0);
  return {
    es: v.inf, fr: senses[v.inf] ?? v.fr,
    example: cue.es, translation: cue.fr,
    tip: v.inf==='beber'
      ? '« Tomar » peut aussi vouloir dire « boire ». Compare « tomo agua » (je bois de l’eau) et « tomo el bus » (je prends le bus).'
      : `Avec « yo » · présent : ${yo('pres')} · passé terminé : ${yo('pret')} · futur : ${yo('fut')}.`,
  };
}

export const grammarGroups = [
  {title:'Quel temps choisir ?', intro:'Un seul verbe, sept façons de situer ton voyage. Repère ce qui change autour de viajar.', items:times},
  {title:'Les verbes de A à Z', intro:'Cherche un infinitif ou sa forme avec yo. Compare le présent, le passé et le futur.', items:VERBS.map(verbEntry).sort((a,b)=>a.es.localeCompare(b.es,'es'))},
];
