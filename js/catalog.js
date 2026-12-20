import { cafe } from './cafe-data.js';
import { vocabGroups } from './vocab.js';
import { groups } from './lexicon-data.js';
import { wordGroups } from './word-building.js';
import { grammarGroups } from './grammar-groups.js';
import { keyFor } from './stars.js';

const gym = {
  title: 'À la salle de sport',
  intro: 'Repère le matériel, demande si une machine est libre et compte tes répétitions.',
  items: [
    ['el gimnasio','la salle de sport','¿Dónde está el gimnasio?','Où est la salle de sport ?',
      'Pour localiser un lieu, demande « ¿Dónde está…? ».'],
    ['entrenar','s’entraîner','Voy a entrenar hoy.','Je vais m’entraîner aujourd’hui.',
      'En espagnol, « entrenar » peut se dire sans pronom réfléchi.'],
    ['la máquina','la machine','¿Está libre esta máquina?','Cette machine est libre ?',
      '« Está libre » demande si la machine est disponible maintenant.'],
    ['la serie','la série','Me queda una serie.','Il me reste une série.',
      'Avec plusieurs séries, dis « Me quedan dos series ».'],
    ['las pesas','les poids','¿Dónde están las pesas?','Où sont les poids ?',
      '« Pesas » est au pluriel. Dis « están » pour les situer.'],
    ['la caminadora','le tapis de course','Corro en la caminadora.','Je cours sur le tapis.',
      'Pour dire à quelle fréquence tu cours, ajoute « todos los días » (tous les jours).'],
    ['la mancuerna','l’haltère','¿Me pasas la mancuerna?','Tu me passes l’haltère ?',
      '« ¿Me pasas…? » permet de demander un objet à quelqu’un que tu tutoies.'],
    ['la repetición','la répétition','Hago diez repeticiones.','Je fais dix répétitions.',
      'Au pluriel, la terminaison -ción devient -ciones, sans accent écrit.'],
    ['el descanso','le repos','Necesito un descanso.','J’ai besoin de repos.',
      'Pour proposer une pause, demande « ¿Descansamos? ».'],
    ['la toalla','la serviette','Traje mi toalla.','J’ai apporté ma serviette.',
      '« Traje » est le passé de « traer » avec yo. Pour parler du présent, dis « traigo ».'],
  ].map(([es, fr, example, translation, tip]) => ({ es, fr, example, translation, tip })),
};

const topic = title => vocabGroups.find(group => group.title === title);
const questions = groups.find(group => group.title === 'Poser des questions');
const bus = { title: 'Se déplacer', items: [
  ...questions.items.filter(item => ['dónde', 'adónde', 'cómo'].includes(item.es)),
  ...topic('Dans les transports').items,
] };
const salsa = topic('Une soirée salsa à Cali');

// Resolve by Spanish headword so reordering a theme never changes a lesson.
function rounds(group, sets) {
  const cards = new Map(group.items.map(item => [item.es, item]));
  return sets.map(([title, ...words]) => ({ title, items: words.map(word => cards.get(word)) }));
}

export const places = [
  {
    label: 'Au café', title: 'Un café à Cartagena', group: cafe,
    verb: 'tomar', verbFr: 'prendre une boisson',
    rounds: rounds(cafe, [
      ['Commander un café', 'un tinto', 'con', 'sin', 'el azúcar', 'la leche'],
      ['Choisir un jus frais', 'el jugo', 'el agua', 'la leche', 'el hielo', 'el vaso'],
      ['Prendre un petit déjeuner', 'una arepa', 'el pan', 'la taza', 'un tinto', 'con'],
      ['Régler l’addition', 'la cuenta', 'la tarjeta', 'el efectivo', 'la propina', 'sin'],
    ]),
    note: 'En Colombie, un tinto est un café noir. Pour demander du lait, commande un café con leche.',
  },
  {
    label: 'Transports', title: 'Trouver son chemin',
    group: bus, verb: 'llegar', verbFr: 'arriver à destination',
    rounds: rounds(bus, [
      ['Trouver son bus', 'dónde', 'cómo', 'la terminal de transporte', 'el paradero', 'el bus'],
      ['Acheter un billet', 'adónde', 'la taquilla', 'el pasaje', 'la tarifa', 'el asiento'],
      ['Gérer une correspondance', 'el transbordo', 'el equipaje', 'el trancón', 'el bus', 'dónde'],
    ]),
    note: 'Pour demander le chemin, ajoute « cómo » devant le verbe. ¿Cómo llego a la terminal?',
  },
  {
    label: 'Salsa', title: 'Une soirée à Cali', group: salsa,
    verb: 'bailar', verbFr: 'danser',
    rounds: rounds(salsa, [
      ['Danser à deux', 'la pista de baile', 'la pareja de baile', 'el paso básico', 'la vuelta', 'el ritmo'],
      ['Passer la soirée au club', 'la fila', 'el cover', 'la orquesta', 'la canción', 'el descanso'],
    ]),
    note: 'Pour inviter quelqu’un, passe de « je » à « nous ». ¿Bailamos? signifie « On danse ? ».',
  },
  {
    label:'Gym', title:'À la salle de sport', verb: 'entrenar',
    note:'Pour partager une machine, demande « ¿Nos turnamos? » (On alterne ?).',
    group: gym, verbFr: 's’entraîner',
    rounds: rounds(gym, [
      ['Repérer le matériel', 'el gimnasio', 'la máquina', 'la caminadora', 'las pesas', 'la mancuerna'],
      ['Organiser sa séance', 'entrenar', 'la serie', 'la repetición', 'el descanso', 'la toalla'],
    ]),
  },
];

// Keep existing topic positions stable for browser history.
export const topics = [...groups, ...grammarGroups, ...wordGroups, ...vocabGroups, cafe, gym];

// A shared card can appear in several themes. Keep its original save key and metadata.
const byKey = new Map();
for (const group of topics) {
  for (const item of group.items) {
    const key = keyFor(item);
    if (!byKey.has(key) || item.id === key) byKey.set(key, item);
  }
}
export const uniqueCards = [...byKey.values()];
