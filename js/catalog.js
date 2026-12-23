import { hikingTopic, meetingTopic } from './trials.js';
import { dailyTopic } from './daily.js';
import { quantityTopic } from './quantities.js';
import { timeTopic } from './time-data.js';
import { packs, colorGroup } from './free-data.js';
import { cafe } from './cafe-data.js';
import { vocabGroups } from './vocab.js';
import { groups } from './lexicon-data.js';
import { wordGroups } from './word-building.js';
import { grammarGroups } from './grammar-groups.js';
import { natureGroups } from './nature.js';
import { keyFor } from './stars.js';

const gymEnglish = {
  'el press de banca':'bench press', 'las aperturas en máquina':'pec deck fly',
  'las sentadillas':'squats', 'el peso muerto':'deadlift', 'las flexiones':'push-ups',
  'el gimnasio':'gym', entrenar:'to train', 'la máquina':'machine', 'la serie':'set',
  'las pesas':'weights', 'la caminadora':'treadmill', 'la mancuerna':'dumbbell',
  'la repetición':'repetition', 'el descanso':'rest', 'la toalla':'towel',
  '¿Entrenas aquí?':'Do you work out here?', '¿Qué entrenas hoy?':'What are you training today?',
  'entreno piernas':'I’m training legs', 'tres veces por semana':'three times a week',
  '¿y tú?':'And you?', '¿Salimos a correr?':'Shall we go for a run?',
  '¿Te animas?':'Are you up for it?', 'a paso suave':'at an easy pace',
  '¿A qué hora nos vemos?':'What time should we meet?', 'en la entrada del parque':'at the park entrance',
};
const gym = {
  title: 'À la salle de sport',
  intro: 'Choisis tes exercices, parle de ta routine et propose une séance à deux.',
  starters:['el gimnasio','entrenar','¿Qué entrenas hoy?','la serie','la repetición','la máquina','las pesas',
    'la caminadora','la mancuerna','el press de banca','las aperturas en máquina','las sentadillas',
    'el peso muerto','las flexiones','el descanso','¿Entrenas aquí?','entreno piernas','tres veces por semana','¿y tú?','¿Te animas?'],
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
    ['¿Entrenas aquí?', 'Tu t’entraînes ici ?', 'Hola, ¿entrenas aquí?', 'Salut, tu t’entraînes ici ?',
      'Avec « tú », le présent des verbes réguliers en -ar se termine par -as.'],
    ['¿Qué entrenas hoy?', 'Tu travailles quoi aujourd’hui ?', 'Y tú, ¿qué entrenas hoy?', 'Et toi, tu travailles quoi aujourd’hui ?',
      'À la salle, « qué » permet de demander quel groupe musculaire tu travailles.'],
    ['entreno piernas', 'je travaille les jambes', 'Hoy entreno piernas.', 'Aujourd’hui, je travaille les jambes.',
      'Essaie aussi « entreno brazos » pour parler des bras.'],
    ['tres veces por semana', 'trois fois par semaine', 'Corro tres veces por semana.', 'Je cours trois fois par semaine.',
      'Pour dire une seule fois, remplace « tres veces » par « una vez ».'],
    ['¿y tú?', 'et toi ?', 'Yo corro por la mañana, ¿y tú?', 'Moi, je cours le matin, et toi ?',
      '« ¿Y tú? » renvoie la question. Si tu vouvoies ton interlocuteur, dis « ¿Y usted? ».'],
    ['¿Salimos a correr?', 'On va courir ?', 'Mañana, ¿salimos a correr?', 'Demain, on va courir ?',
      'Pour proposer une activité, utilise « ¿Salimos a…? » avec un infinitif.'],
    ['¿Te animas?', 'Ça te dit ?', 'Voy a correr al parque. ¿Te animas?', 'Je vais courir au parc. Ça te dit ?',
      'Pour accepter, tu peux répondre « ¡De una! » (Carrément !), une expression familière en Colombie.'],
    ['a paso suave', 'à une allure tranquille', 'Empezamos a paso suave.', 'On commence à une allure tranquille.',
      'Pour proposer de ralentir en chemin, demande « ¿Vamos más despacio? ».'],
    ['¿A qué hora nos vemos?', 'On se retrouve à quelle heure ?', 'Perfecto. ¿A qué hora nos vemos?', 'Parfait. On se retrouve à quelle heure ?',
      'Propose « a la una » pour une heure, puis « a las dos » pour deux heures.'],
    ['en la entrada del parque', 'à l’entrée du parc', 'Te espero en la entrada del parque.', 'Je t’attends à l’entrée du parc.',
      '« Del » réunit « de » et « el ». Avec « la », garde les deux mots, comme dans « de la casa ».'],
    ['el press de banca','le développé couché','¿Me ayudas con el press de banca?','Tu peux m’aider pour le développé couché ?',
      'Pour demander à quelqu’un de t’assurer, dis « ¿Me ayudas con la barra? » (Tu peux m’aider avec la barre ?).'],
    ['las aperturas en máquina','les écartés à la machine','Hoy empiezo con las aperturas en máquina.','Aujourd’hui, je commence par les écartés à la machine.',
      'Sur la machine pec deck, tu rapproches les bras. « Aperturas » désigne les écartés.'],
    ['las sentadillas','les squats','¿Hacemos las sentadillas con peso?','On fait les squats avec une charge ?',
      'Pour parler du mouvement en général, dis « hacer sentadillas », sans article.'],
    ['el peso muerto','le soulevé de terre','El peso muerto me cuesta un poco.','J’ai un peu de mal avec le soulevé de terre.',
      '« Peso muerto » désigne le mouvement, alors que « las pesas » désigne les poids.'],
    ['las flexiones','les pompes','Dejo las flexiones para el final.','Je garde les pompes pour la fin.',
      'En Colombie, tu peux aussi entendre « las flexiones de pecho ».'],
  ].map(([es, fr, example, translation, tip]) => ({ es, fr, en:gymEnglish[es], example, translation, tip })),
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
  return sets.map(([title, words, task, aliases = '']) => ({ title, task, aliases, items: words.map(word => cards.get(word)) }));
}

// Shared by the practice tabs and search, including place-specific shortcuts.
export const activities = [
  {id:'words', label:'Mots', aliases:'words|palabras', hint:'Réviser le vocabulaire'},
  {id:'phrases', label:'Phrases', aliases:'phrase|traduction|sentence|production', hint:'Construire une phrase'},
  {id:'talk', label:'Dialogue', aliases:'conversation|parler|talk|speaking', hint:'Discuter en espagnol'},
  {id:'sprint', label:'Sprint', aliases:'chrono|speed|rapidité', hint:'Jouer contre la montre'},
];

export const places = [
  {
    slug: 'cafe', icon: 'coffee',
    aliases: 'café|cafetería|coffee|coffee shop|boisson|prendre un café',
    label: 'Au café', title: 'Un café à Cartagena', group: cafe,
    verb: 'tomar', verbFr: 'prendre une boisson',
    rounds: rounds(cafe, [
      ['Commander un café', ['un tinto', 'con', 'sin', 'el azúcar', 'la leche'],
        ['Un café noir sans sucre, s’il vous plaît.', 'Un tinto ___ azúcar, por favor.', 'sin']],
      ['Choisir un jus frais', ['el jugo', 'el agua', 'la leche', 'el hielo', 'el vaso'],
        ['Vous me passez les glaçons, s’il vous plaît ?', '¿Me pasa ___, por favor?', 'el hielo']],
      ['Prendre un petit déjeuner', ['una arepa', 'el pan', 'la taza', 'un tinto', 'con'],
        ['Une galette de maïs, s’il vous plaît.', '___, por favor.', 'una arepa']],
      ['Régler l’addition', ['la cuenta', 'la tarjeta', 'el efectivo', 'la propina', 'sin'],
        ['Vous m’apportez l’addition, s’il vous plaît ?', '¿Me trae ___, por favor?', 'la cuenta']],
    ]),
    note: 'En Colombie, un tinto est un café noir. Pour demander du lait, commande un café con leche.',
  },
  {
    slug: 'bus', icon: 'bus',
    aliases: 'bus|autobus|transport|gare routière|terminal|directions|prendre le bus',
    label: 'Transports', title: 'Trouver son chemin',
    group: bus, verb: 'llegar', verbFr: 'arriver à destination',
    rounds: rounds(bus, [
      ['Trouver son bus', ['dónde', 'cómo', 'la terminal de transporte', 'el paradero', 'el bus'],
        ['Où est l’arrêt de bus ?', '¿___ está el paradero?', 'dónde']],
      ['Acheter un billet', ['adónde', 'la taquilla', 'el pasaje', 'la tarifa', 'el asiento'],
        ['Je cherche le guichet.', 'Busco ___.', 'la taquilla']],
      ['Gérer une correspondance', ['el transbordo', 'el equipaje', 'el trancón', 'el bus', 'dónde'],
        ['Où dois-je changer de bus ?', '¿Dónde hago ___?', 'el transbordo']],
    ]),
    note: 'Pour demander le chemin, ajoute « cómo » devant le verbe. ¿Cómo llego a la terminal?',
  },
  {
    slug: 'salsa', icon: 'music-notes',
    aliases: 'danse|danser|baile|dance|dancing|salsa|bachata',
    label: 'Salsa', title: 'Une soirée à Cali', group: salsa,
    verb: 'bailar', verbFr: 'danser',
    rounds: rounds(salsa, [
      ['Danser à deux', ['la pista de baile', 'la pareja de baile', 'el paso básico', 'la vuelta', 'el ritmo'],
        ['On va sur la piste de danse ?', '¿Vamos a ___?', 'la pista de baile']],
      ['Passer la soirée au club', ['la fila', 'el cover', 'la orquesta', 'la canción', 'el descanso'],
        ['Comment s’appelle la chanson ?', '¿Cómo se llama ___?', 'la canción']],
    ]),
    note: 'Pour inviter quelqu’un, passe de « je » à « nous ». ¿Bailamos? signifie « On danse ? ».',
  },
  {
    slug: 'gym', icon: 'barbell',
    aliases: 'gym|jim|gimnasio|salle de sport|sport|musculation|workout|fitness|exercise',
    talkAliases: 'parler de course|running conversation|dialogue sport|discuter au gym',
    label: 'Gym', title:'À la salle de sport', verb: 'entrenar',
    note:'Pour partager une machine, demande « ¿Nos turnamos? » (On alterne ?).',
    group: gym, verbFr: 's’entraîner', defaultRound: 2,
    rounds: rounds(gym, [
      ['Repérer le matériel', ['el gimnasio', 'la máquina', 'la caminadora', 'las pesas', 'la mancuerna'],
        ['Les poids sont libres ?', '¿Están libres ___?', 'las pesas'],
        'gym equipment|machines|matériel de sport'],
      ['Organiser sa séance', ['entrenar', 'la serie', 'la repetición', 'el descanso', 'la toalla'],
        ['Où ai-je laissé la serviette ?', '¿Dónde dejé ___?', 'la toalla'],
        'workout routine|reps|séries'],
      ['Parler de sport', ['¿Entrenas aquí?', '¿Qué entrenas hoy?', 'entreno piernas', 'tres veces por semana', '¿y tú?'],
        ['Je m’entraîne trois fois par semaine.', 'Entreno ___.', 'tres veces por semana'],
        'gym conversation|gym conversations|conversation gym|conversation à la salle|parler à la salle|gym talk'],
      ['Courir ensemble', ['¿Salimos a correr?', '¿Te animas?', 'a paso suave', '¿A qué hora nos vemos?', 'en la entrada del parque'],
        ['On se retrouve à l’entrée du parc.', 'Nos vemos ___.', 'en la entrada del parque'],
        'running|jogging|courir|course à pied|footing|correr|run'],
      ['Choisir ses exercices', ['el press de banca','las aperturas en máquina','las sentadillas','el peso muerto','las flexiones'],
        ['On commence par le développé couché ?', '¿Empezamos con ___?', 'el press de banca'],
        'séance de musculation|exercices en salle|strength workout|rutina de fuerza'],
    ]),
  },
];

// Keep existing topic positions stable for browser history.
import { batches } from './learning-batches.js';
import { appendBatches } from './batch-registry.js';
export const baseTopics = [...groups, ...grammarGroups, ...wordGroups, ...vocabGroups, cafe, gym, ...natureGroups,
  ...packs.map(pack=>({...pack,pack:pack.id,intro:'Pratique libre · '+pack.items.length+' fiches'})), colorGroup, timeTopic, quantityTopic, dailyTopic,
  hikingTopic, meetingTopic];
export const topics=appendBatches(baseTopics,batches);

// A shared card can appear in several themes. Keep its original save key and metadata.
const byKey = new Map();
for (const group of topics) {
  for (const item of group.items) {
    const key = keyFor(item);
    if (!byKey.has(key) || item.id === key) byKey.set(key, item);
  }
}
export const uniqueCards = [...byKey.values()];
