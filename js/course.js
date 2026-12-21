import { itemKey, passedRound } from './store.js';
import { SUBJECTS, VERBS } from './verbs.js';

export const units = [
  {
    title: 'Présent régulier',
    tip: 'Retire -ar, -er ou -ir. Pour dire « je », ajoute -o. Avec « nous », utilise -amos, -emos ou -imos.',
    tense: 'pres',
    models: ['hablar', 'comer', 'vivir'],
    rounds: [
      { title: 'Famille -AR', family: '-AR', verbs: ['hablar', 'bailar', 'estudiar', 'trabajar', 'comprar', 'terminar', 'cambiar', 'lavar'] },
      { title: 'Famille -ER', family: '-ER', verbs: ['comer', 'beber', 'deber', 'aprender', 'leer', 'creer', 'vender', 'responder'] },
      { title: 'Famille -IR', family: '-IR', verbs: ['vivir', 'abrir', 'escribir', 'recibir', 'subir', 'compartir'] },
    ],
  },
  {
    title: 'Présent irrégulier',
    tip: 'Apprends les formes de « yo ». Si le radical change de voyelle, « nosotros » garde celle de l’infinitif.',
    tense: 'pres',
    models: ['ser', 'tener', 'poder'],
    rounds: [
      { title: 'Être et aller', verbs: ['ser', 'estar', 'ir'] },
      { title: 'Les formes de yo', verbs: ['tener', 'hacer', 'poner', 'salir', 'conocer', 'dar', 'saber', 'ver', 'traer'] },
      { title: 'La voyelle change', verbs: ['poder', 'querer', 'pedir', 'encontrar', 'pensar', 'volver', 'empezar', 'entender', 'jugar', 'perder', 'preferir', 'recordar', 'almorzar', 'cerrar', 'devolver'] },
    ],
  },
  {
    title: 'Futur proche',
    tip: 'Pour annoncer un projet, conjugue « ir » au présent, ajoute « a » et garde le deuxième verbe à l’infinitif.',
    tense: 'irA',
    models: ['viajar', 'comer', 'salir'],
    rounds: [
      { title: 'Préparer le voyage', verbs: ['viajar', 'llegar', 'llevar', 'buscar', 'llamar', 'manejar', 'dejar', 'bajar', 'regresar', 'entrar'] },
      { title: 'Passer à table', verbs: ['comer', 'tomar', 'pedir', 'pagar', 'cocinar', 'necesitar', 'preguntar'] },
      { title: 'Organiser une sortie', verbs: ['salir', 'visitar', 'bailar', 'cantar', 'escuchar', 'nadar', 'descansar'] },
    ],
  },
  {
    title: 'Passé régulier',
    tip: 'Le pretérito raconte une action terminée. Avec « yo », ajoute -é pour les verbes en -ar et -í pour les autres.',
    tense: 'pret',
    models: ['hablar', 'comer', 'vivir'],
    rounds: [
      { title: 'Famille -AR au passé', family: '-AR', verbs: ['hablar', 'pasar', 'caminar', 'mirar', 'esperar', 'usar', 'ayudar', 'limpiar', 'ganar', 'gastar', 'arreglar', 'olvidar', 'enseñar', 'enviar'] },
      { title: 'Famille -ER au passé', family: '-ER', verbs: ['comer', 'aprender', 'entender', 'volver', 'perder'] },
      { title: 'Famille -IR au passé', family: '-IR', verbs: ['vivir', 'abrir', 'escribir', 'salir'] },
    ],
  },
  {
    title: 'Passé irrégulier',
    tip: '« Fui » peut vouloir dire « je suis allé » ou « j’ai été ». Lis la suite de la phrase pour choisir le sens.',
    tense: 'pret',
    models: ['ir', 'hacer', 'dormir'],
    rounds: [
      { title: 'Les formes courtes', verbs: ['ir', 'ser', 'dar', 'ver'] },
      { title: 'Un nouveau radical', verbs: ['hacer', 'tener', 'estar', 'poder', 'querer', 'saber', 'venir', 'decir', 'poner', 'traer'] },
      { title: 'La troisième personne', verbs: ['dormir', 'pedir', 'sentir', 'seguir', 'preferir', 'leer', 'creer', 'oír'] },
    ],
  },
  {
    title: 'Futur simple',
    tip: 'Ajoute -é, -ás, -á, -emos ou -án à l’infinitif. Même avec un radical spécial comme « har- », les fins restent les mêmes.',
    tense: 'fut',
    models: ['viajar', 'tener', 'hacer'],
    rounds: [
      { title: 'Garder l’infinitif', verbs: ['viajar', 'comer', 'vivir', 'visitar', 'aprender'] },
      { title: 'Ajouter un d', verbs: ['tener', 'salir', 'venir', 'poner'] },
      { title: 'Raccourcir le radical', verbs: ['hacer', 'decir', 'querer', 'saber', 'poder'] },
    ],
  },
];

// One projection for the home cards, map, and score screen. A last-round
// challenge by itself is one win, regardless of its position on the map.
export function courseProgress(st) {
  const total = units.length * 4;
  const scores = units.map((_, i) => [0,1,2,3].filter(j => passedRound(st,4*i+j)).length);
  const count = scores.reduce((sum, n) => sum + n, 0);
  const current = Math.min(st.courseStep ?? st.course ?? 0, total-1);
  return {total, scores, count, current, done:count === total};
}

function shuffled(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function mixedDeck(rounds) {
  // Alternate between the three lessons so every challenge covers all three.
  const pools = shuffled(rounds).map(round => shuffled(round.verbs));
  return pools.map(pool => pool.pop()).concat(pools[0].pop(), pools[1].pop());
}

export function courseSession(i, j) {
  const unit = units[i];
  if (!Number.isInteger(i) || !unit || !Number.isInteger(j) || j < 0 || j > 3) throw new RangeError('Unknown course round');
  const deck = j === 3 ? mixedDeck(unit.rounds) : shuffled(unit.rounds[j].verbs);
  // Small families repeat a verb with a different subject. Targeted drills
  // instead rotate verbs while keeping the relevant person(s) in focus.
  let people = shuffled([0, 1, 2, 3, 4]);
  if (i === 1 && j === 1) people = [0, 0, 0, 0, 0];
  if (i === 4 && j === 2) people = [2, 4, 2, 4, 2];
  let index = 0;
  return {
    len: people.length,
    requeue() {}, // Misses enter the existing review queue, outside this round.
    next() {
      if (index >= people.length) return null;
      const inf = deck[index % deck.length];
      const f = people[index++];
      const v = VERBS.find(verb => verb.inf === inf);
      const subject = shuffled(SUBJECTS.filter(person => person.f === f))[0];
      return { v, tense: unit.tense, subject, key: itemKey(inf, unit.tense, f) };
    },
  };
}
