// The same bilingual duration pairs feed the book, the lesson and the planner.
// Only intervals that work for both a walk and a run go into the activity slot.
const intervals = [
  ['diez minutos', 'dix minutes', 'ten minutes', 'El bus llega en diez minutos.', 'Le bus arrive dans dix minutes.',
    '« En » suivi d’une durée peut annoncer dans combien de temps quelque chose aura lieu.'],
  ['media hora', 'une demi-heure', 'half an hour', 'Tengo media hora libre.', 'J’ai une demi-heure de libre.',
    '« Media » s’accorde avec « hora ». On dit aussi « medio día » pour une demi-journée.'],
  ['una hora', 'une heure', 'one hour', '¿Tienes una hora para almorzar?', 'Tu as une heure pour manger ce midi ?',
    '« Una hora » exprime une durée. « A la una » donne l’heure du rendez-vous.'],
  ['quince minutos', 'quinze minutes', 'fifteen minutes', 'Nos quedan quince minutos.', 'Il nous reste quinze minutes.',
    'Quinze minutes, c’est aussi « un cuarto de hora », un quart d’heure.'],
  ['veinte minutos', 'vingt minutes', 'twenty minutes', 'Tardo veinte minutos en llegar.', 'Je mets vingt minutes à arriver.',
    'Essaie « tardo » + durée + « en » + infinitif pour dire combien de temps tu mets à faire quelque chose.'],
  ['una hora y media', 'une heure et demie', 'an hour and a half', 'La clase de salsa dura una hora y media.', 'Le cours de salsa dure une heure et demie.',
    '« Dura » exprime la durée d’une activité. Pour deux heures et demie, dis « dos horas y media ».'],
];

const groups = {
  'Durées': [
    ...intervals,
    ['cuánto tiempo', 'combien de temps', 'how long', '¿Cuánto tiempo dura la visita?', 'Combien de temps dure la visite ?',
      'Pour demander la durée, « ¿Cuánto dura? » marche aussi.'],
  ],
  'Heures': [
    ['a qué hora', 'à quelle heure', 'at what time', '¿A qué hora empieza el concierto?', 'À quelle heure commence le concert ?',
      'Pour demander l’heure qu’il est, dis simplement « ¿Qué hora es? ».'],
    ['a la una', 'à une heure', 'at one o’clock', 'Nos vemos a la una.', 'On se voit à une heure.',
      'À une heure, « la » reste au singulier. À deux heures, on passe à « las dos ».'],
    ['a las cuatro y media', 'à quatre heures et demie', 'at half past four', 'Salimos a las cuatro y media.', 'On part à quatre heures et demie.',
      'Ajoute « y cuarto » pour et quart, ou « y media » pour et demie.'],
    ['al mediodía', 'à midi', 'at noon', '¿Comemos al mediodía?', 'On mange à midi ?',
      '« Al » réunit « a » et « el ». Pour dire à minuit, utilise « a medianoche ».'],
  ],
  'Calendrier': [
    ['un día', 'un jour', 'a day', 'Nos queda un día en Cartagena.', 'Il nous reste un jour à Cartagena.',
      'Malgré le -a, « día » est masculin. Pour une journée entière, dis « un día entero ».'],
    ['el viernes', 'vendredi', 'on Friday', '¿Nos vemos el viernes?', 'On se voit vendredi ?',
      '« El viernes » désigne un vendredi précis. « Los viernes » veut dire tous les vendredis.'],
    ['una semana', 'une semaine', 'a week', 'Me quedo una semana en Cali.', 'Je reste une semaine à Cali.',
      'Pour exprimer la durée du séjour, tu peux placer « una semana » juste après « me quedo ».'],
    ['un mes', 'un mois', 'a month', 'Voy a viajar un mes por Colombia.', 'Je vais voyager un mois en Colombie.',
      'Pour deux mois, ajoute -es au nom « mes » et dis « dos meses ».'],
    ['un año', 'un an', 'a year', 'Viví un año en Bogotá.', 'J’ai vécu un an à Bogotá.',
      'Garde bien le ñ, qui se prononce comme le gn de montagne.'],
    ['el dos de mayo', 'le deux mai', 'on May second', 'La carrera es el dos de mayo.', 'La course a lieu le deux mai.',
      'Pour une date, emploie « el » + nombre + « de » + mois. Les mois prennent une minuscule.'],
  ],
  'Fréquence et temps écoulé': [
    ['cada cuánto', 'à quelle fréquence', 'how often', '¿Cada cuánto vas al gimnasio?', 'À quelle fréquence vas-tu à la salle ?',
      'En Colombie, « ¿Cada cuánto…? » est courant pour parler d’une habitude.'],
    ['dos veces por semana', 'deux fois par semaine', 'twice a week', 'Bailo dos veces por semana.', 'Je danse deux fois par semaine.',
      'Pour une seule fois, dis « una vez ». Au pluriel, « vez » devient « veces ».'],
    ['hace dos días', 'il y a deux jours', 'two days ago', 'Llegué hace dos días.', 'Je suis arrivé il y a deux jours.',
      'Pour situer un événement dans le passé, place « hace » devant la durée écoulée.'],
    ['desde hace un mes', 'depuis un mois', 'for a month now', 'Corro con el grupo desde hace un mes.', 'Je cours avec le groupe depuis un mois.',
      '« Desde hace » + durée indique que ça continue. Pour un point de départ précis, utilise « desde », comme dans « desde enero ».'],
    ['dentro de una semana', 'dans une semaine', 'in a week', 'Vuelvo dentro de una semana.', 'Je reviens dans une semaine.',
      'Avec « dentro de », compte à partir de maintenant pour situer une action à venir.'],
  ],
};

export const timeFamilies = Object.fromEntries(Object.entries(groups).map(([name, rows]) =>
  [name, rows.map(([es]) => es).join('|')]));

export const timeTopic = {
  title: 'Heure et durée',
  relatedCategories: ['Choisir un itinéraire'],
  intro: 'Fixe une heure, précise une durée et parle de tes habitudes.',
  items: Object.values(groups).flat().map(([es, fr, en, example, translation, tip]) =>
    ({es, fr, en, example, translation, tip,
      pos: /^(un|una|el) [^ ]+$/.test(es) ? 'Nom' : 'Expression'})),
};

export const timeRole = {
  terms: intervals.map(([es, fr]) => [es, fr]),
  actions: [['caminar','marcher'], ['correr','courir']],
  outing: ['hacer ejercicio', 'faire du sport'],
  place: ['en el parque', 'au parc'],
  alternative: ['en el estadio', 'au stade'],
  blocked: ['El parque está cerrado.', 'Le parc est fermé.'],
  reason: [
    ['Quiero aprovechar el tiempo libre.', 'Je veux profiter de mon temps libre.', 'A mí también me viene bien salir.', 'Ça me fait du bien de sortir aussi.'],
    ['Me ayuda a despejar la mente.', 'Ça m’aide à me changer les idées.', '¡A mí también!', 'Moi aussi !'],
  ],
  side: 'route',
  conflict: ['A esa hora todavía trabajo.', 'À cette heure-là, je travaille encore.'],
  formal: ['¿Cada cuánto entrena?', 'À quelle fréquence vous entraînez-vous ?'],
  question: ['¿Cada cuánto entrenas?', 'Tu t’entraînes à quelle fréquence ?', 'Dos veces por semana.', 'Deux fois par semaine.'],
};

export const timeDetour = {
  prompt: ['¿Por dónde sueles ir?', 'Tu passes par où d’habitude ?'],
  formal: ['¿Por dónde suele ir?', 'Vous passez par où d’habitude ?'],
  frame: ['Suelo ir @.', 'En général, je passe @.'],
  choices: [
    ['por la orilla del río', 'au bord de la rivière', 'Por ahí hay buena sombra.', 'Il y a de l’ombre par là.'],
    ['por el barrio', 'dans le quartier', 'Conozco una calle muy tranquila.', 'Je connais une rue très tranquille.'],
    ['por la pista', 'sur la piste', 'Así podemos contar las vueltas.', 'Comme ça, on peut compter les tours.'],
  ],
};
