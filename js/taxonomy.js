import { batches } from './learning-batches.js';
import { hikingFamilies, meetingFamilies } from './trials.js';
import { colorGroup } from './free-data.js';
import { dailyFamilies } from './daily.js';
import { quantityFamilies } from './quantities.js';
import { timeFamilies } from './time-data.js';
import { topics, uniqueCards, places } from './catalog.js';
import { keyFor } from './stars.js';
import { VERBS } from './verbs.js';

// Keep grammar, meaning and situations independent. These sets use the exact
// Spanish label (including article and accents), never the order of the cards.
const words = list => list.split('|');
const parts = new Map();
function part(pos, list) {
  for (const es of words(list)) parts.set(es, pos);
}
for (const { inf } of VERBS) parts.set(inf, 'Verbe');
part('Verbe', 'entrenar|organizar|asistir a|atender');
part('Verbe conjugué', 'haría|iríamos|podía|pude|deberías|deberíamos|viajo|estoy viajando|viajé|viajaba|voy a viajar|viajaré|viajaría');
part('Pronom', 'qué|quién|cuál|yo|tú|usted|él|ella|nosotros|nosotras|ustedes|ellos|ellas|me|te|lo|la|nos|los|las|le|les|se');
part('Adverbe', 'dónde|adónde|cuándo|cómo|cuánto|bien');
part('Préposition', 'por|para|a|en|desde|hasta|con|sin');
part('Conjonction', 'porque|aunque|pero|sino');
part('Adjectif', 'posible|embarazada|largo|barato|cara|abiertos|cerradas|lleno|libre|grandes|cansada|ricos|fácil');

function partOfSpeech(es) {
  if (parts.has(es)) return parts.get(es);
  if (/^(el|la|los|las|un|una) /.test(es)) return 'Nom';
  if (es.endsWith('mente')) return 'Adverbe';
  return 'Expression';
}

const meanings = new Map();
function family(name, categories) {
  for (const [category, list] of Object.entries(categories)) {
    for (const es of words(list)) meanings.set(es, { family: name, category });
  }
}
family('Conversation', {
  'Questions': 'qué|quién|cuál|dónde|de dónde|adónde|cuándo|cómo|cuánto|por qué',
  'S’exprimer': 'decir|escribir|hablar|llamar|preguntar|la información|responder|enseñar|enviar|compartir',
  'Demandes polies': '¿podrías…?|¿podría usted…?|pedir',
  'Rencontres': 'el parcero|¡Qué chévere!|¡De una!|¿Qué más?|ayudar|¿y tú?',
  'Invitations': '¿Salimos a correr?|¿Te animas?|¿A qué hora nos vemos?|asistir a',
});
family('Grammaire', {
  'Sujets': 'yo|tú|usted|él|ella|nosotros|nosotras|ustedes|ellos|ellas',
  'Compléments': 'me|te|lo|la|nos|los|las|le|les|se',
  'Relations': 'por|para|a|en|desde|hasta|con|sin',
  'Liens logiques': 'porque|aunque|pero|sino',
  'Temps du verbe': 'viajo|estoy viajando|viajé|viajaba|voy a viajar|viajaré|viajaría',
  'Hypothèses et conseils': 'haría|iríamos|deberías|deberíamos|debí haber',
  'Capacité et obligation': 'poder|deber|podía|pude',
});
family('Vie quotidienne', {
  'Besoins et envies': 'me gustaría|preferir|querer|necesitar',
  'État et identité': 'estar|ser|tener|vivir',
  'Actions courantes': 'hacer|dar|usar|poner|dejar|abrir|buscar|encontrar|perder|llevar|traer|lavar|limpiar|vender|recibir|cerrar|ganar|gastar|arreglar|devolver',
  'Travail et études': 'trabajar|estudiar|aprender|leer|la universidad|la carpeta|el éxito|la librería',
  'Organisation': 'organizar|la organización|la organizadora|la repartición|empezar|esperar|terminar|cambiar',
  'Équipement': 'el cargador|la lavadora|la grabadora|la grabación',
});
family('Pensées et sensations', {
  'Sentiments': 'sentir|el sentimiento',
  'Perception': 'mirar|ver|oír|escuchar',
  'Savoir et opinions': 'creer|conocer|entender|pensar|recordar|saber|el conocimiento|la libertad|olvidar',
});
family('Descriptions', {
  'Manière': 'lentamente|rápidamente|tranquilamente|fácilmente|amablemente|bien',
  'Temps et fréquence': 'actualmente|últimamente|normalmente|tres veces por semana',
  'Possibilité': 'posible|posiblemente|seguramente',
  'Taille et difficulté': 'largo|grandes|fácil',
  'Disponibilité': 'abiertos|cerradas|lleno|libre',
});
family('Voyage', {
  'Déplacements': 'caminar|ir|llegar|manejar|pasar|salir|seguir|venir|viajar|visitar|volver|el viaje|subir|bajar|entrar|regresar',
  'Repères en ville': 'la cuadra|el estacionamiento|el guía|en la entrada del parque',
  'Hébergement': 'la confirmación|el alojamiento|la reserva',
  'Billets et tarifs': 'la taquilla|el pasaje|la tarifa',
  'Trajet': 'el bus|la terminal de transporte|el paradero|el asiento|el equipaje|el transbordo|el trancón|el aterrizaje|la llegada|la salida',
});
family('Repas et boissons', {
  'Boissons': 'un tinto|una aromática|el jugo|el agua|tomar|beber',
  'Ingrédients': 'la leche|el azúcar|el hielo|el ají',
  'À table': 'la servilleta|el vaso|la taza|el comedor',
  'Cuisine': 'cocinar|comer|almorzar|el almuerzo|la panadería|el pan|una arepa|ricos',
  'Menu': 'la carta|el menú del día|la entrada|el plato fuerte|la guarnición|el postre',
});
family('Achats et services', {
  'Paiement': 'la cuenta|la propina|la plata|la tarjeta|el efectivo|pagar',
  'Prix et commerce': 'barato|cara|comprar|el comprador|la vendedora|el repartidor|atender',
});
family('Musique et danse', {
  'Musique': 'la música|cantar|el ritmo|la canción|la orquesta',
  'Danse': 'bailar|la pista de baile|la pareja de baile|el paso básico|la vuelta',
  'Sorties': 'la fila|el cover',
});
family('Sport et santé', {
  'Jambes et pieds': 'la rodilla|la pierna|el pie|el tobillo',
  'Haut du corps': 'la espalda|el hombro|el brazo|la mano',
  'État physique': 'embarazada|cansada',
  'Repos': 'descansar|dormir|el descanso',
  'Activités': 'jugar|nadar|entrenar|a paso suave',
  'Entraînement': 'el gimnasio|la serie|la repetición|¿Entrenas aquí?|¿Qué entrenas hoy?|entreno piernas',
  'Musculation': 'el press de banca|las aperturas en máquina|las sentadillas|el peso muerto|las flexiones',
  'Matériel': 'la máquina|las pesas|la caminadora|la mancuerna|la toalla',
});
family('Nature', {
  'Randonnée': 'el sendero|la subida|la bajada|el mirador',
  'Paysages': 'la montaña|el bosque|el río|la cascada|el valle',
  'Oiseaux': 'el colibrí|el tucán|el loro|el cóndor',
  'Mammifères': 'el mono|el perezoso|el jaguar',
  'Insectes': 'la mariposa',
});

family('Description', {'Couleurs':colorGroup.items.map(item=>item.es).join('|')});
family('Nature',hikingFamilies);
family('Conversation',meetingFamilies);

family('Repères temporels',timeFamilies);
family('Compter et mesurer',quantityFamilies);
family('Vie quotidienne',dailyFamilies);
family('Repas et boissons',{'Repas entre amis':dailyFamilies['Repas entre amis']});

const sets = [
  {
    id: 'emotions', title: 'Goûts et émotions', tag: 'Émotions',
    intro: 'Dis ce que tu ressens, ce que tu préfères et ce qui te ferait plaisir.',
    aliases: ['sentiments', 'ressentir', 'feelings', 'emotions', 'sentimientos', 'emociones'],
    words: 'sentir|el sentimiento|preferir|querer|me gustaría|¡Qué chévere!|cansada|¿Te animas?',
  },
  {
    id: 'plein-air', title: 'En plein air', tag: 'Plein air',
    intro: 'Prépare une randonnée, décris le paysage et propose une pause.',
    aliases: ['randonnée', 'nature', 'outdoors', 'hiking', 'senderismo', 'al aire libre'],
    words: 'caminar|el sendero|la subida|el mirador|el río|nadar|el bosque|el colibrí|el agua|descansar',
  },
  {
    id: 'mouvement', title: 'Verbes de mouvement', tag: 'Mouvement',
    intro: 'Choisis un verbe pour dire comment tu te déplaces, où tu vas et quand tu reviens.',
    aliases: ['déplacement', 'mouvement', 'movement verbs', 'motion', 'verbos de movimiento'],
    words: 'ir|venir|salir|llegar|volver|pasar|caminar|viajar|nadar|bailar|subir|bajar|entrar|regresar',
  },
  {
    id: 'course', title: 'Courir ensemble', tag: 'Course à pied',
    intro: 'Invite quelqu’un à courir et précise le rendez-vous, l’allure et les sensations.',
    aliases: ['course à pied', 'jogging', 'running', 'correr', 'salir a correr'],
    words: '¿Salimos a correr?|¿Te animas?|¿A qué hora nos vemos?|en la entrada del parque|a paso suave|la pierna|la rodilla|el pie|cansada|descansar',
  },
];

// One source card per choice. Spanish homonyms with different senses retain
// separate save keys, so do not infer venue membership by Spanish text alone.
export const batchPaths=batches.flatMap(b=>b.paths || [b.path]);
const domains=new Map(batchPaths.map(path=>[path.at(-1),path[0]]));
const byKey = new Map();
const byWord = new Map();
for (const topic of topics) {
  for (const item of topic.items) {
    const key = keyFor(item);
    const meaning = item.domain ? {family:domains.get(item.domain),category:item.domain} : topic.pack ? {
      family: {run:'Sport et santé',feel:'Vie intérieure',coffee:'Vie sociale'}[topic.pack],
      category: item.tags[1] || topic.title
    } : meanings.get(item.es) ?? { family: 'Vocabulaire', category: topic.title };
    if (!byKey.has(key)) byKey.set(key, { pos: item.pos || partOfSpeech(item.es), ...meaning, tags: new Set() });
    // An earlier topic can reuse a pack card. Its original classification
    // takes precedence over the generic topic fallback, regardless of order.
    if(topic.pack && byKey.get(key).family==='Vocabulaire')Object.assign(byKey.get(key),meaning);
    byKey.get(key).tags.add(topic.title);
    if(topic.pack) for(const tag of item.tags) byKey.get(key).tags.add(tag);
  }
}
for (const item of uniqueCards) {
  if (!byWord.has(item.es)) byWord.set(item.es, item);
}
for (const place of places) {
  const tag = place.label === 'Au café' ? 'Café' : place.label;
  for (const item of place.group.items) byKey.get(keyFor(item)).tags.add(tag);
}

function tagWords(tag, list) {
  for (const es of words(list)) {
    const item = byWord.get(es);
    if (item) byKey.get(keyFor(item)).tags.add(tag);
  }
}
tagWords('Gym', 'entrenar|la pierna|la espalda|el hombro|el brazo|descansar|el agua|cansada');
tagWords('Café', 'el café|la mesa|el precio|costar|probar|beber|tomar|pedir|pagar|atender|una aromática|la servilleta');
tagWords('Transports', 'viajar|llegar|ir|manejar|la llegada|la salida|el aterrizaje|el viaje');
tagWords('Danse', 'bailar|la música|cantar|escuchar|la pista de baile|el paso básico|la vuelta|el ritmo');
tagWords('Course à pied', 'la caminadora|el tobillo|entrenar|rápidamente|lentamente');
tagWords('Plein air', 'la montaña|el valle|la cascada|el tucán|el loro|el cóndor|el mono|el perezoso|el jaguar|la mariposa');

export const collections = sets.map(({ tag, words: list, ...group }) => {
  tagWords(tag, list);
  const items=words(list).map(es=>byWord.get(es)).filter(Boolean);
  const pack={course:'run',emotions:'feel'}[group.id];
  if(pack) for(const candidate of topics.find(topic=>topic.pack===pack).items) {
    const card=uniqueCards.find(item=>keyFor(item)===keyFor(candidate));
    if(card && !items.some(c=>c.es===card.es || c.fr===card.fr))items.push(card);
  }
  return {...group,pack,items};
});

export function metadata(item) {
  if (item.id?.startsWith('mine-')) return {pos:item.pos,family:'Mon carnet',category:item.category,
    tags:(typeof item.tags==='string'?item.tags:'').split(',').map(s=>s.trim()).filter(Boolean)};
  const data = byKey.get(keyFor(item));
  if (!data) return { pos: item.pos || partOfSpeech(item.es), family: 'Vocabulaire', category: item.category || 'Autres mots', tags: [] };
  return { ...data, tags: [...data.tags] };
}

// Stable section keys are the first topic in each group. The lexicon and
// global search share these labels, symbols and group boundaries.
export const sections = new Map([
  [0, ['Expressions', 'chats', 'expression|expressions|idiomes|idioms']],
  [6, ['Temps et verbes', 'clock-countdown', 'verbes|temps|verbs|tenses|verbos']],
  [8, ['Règles et astuces', 'lightbulb', 'règles|astuces|tips|trucs|hacks']],
  [11, ['Pronoms et adjectifs', 'users', 'pronoms|adjectifs|pronouns|adjectives']],
  [14, ['En situation', 'map-trifold', 'noms en situation|en contexte']],
  [19, ['Corps et nature', 'mountains', 'corps et nature|body and nature']],
  [22, ['Activités et émotions', 'chats', 'pratique libre|sujets|thèmes|free practice']],
  [32, ['Au quotidien', 'map-trifold', 'besoins du quotidien|services et santé']],
  [39, ['Études et vie pratique', 'users', 'études et vie pratique|vie pratique']],
  [46, ['Loisirs et société', 'chats', 'loisirs et société|culture et société']],
]);

// These lists are discoverable through search without putting dozens of
// additional tiles on the main lexicon page.
const lists = new Map();
const topicNames = new Set(topics.map(topic=>topic.title));
function collect(field, title, item) {
  const id=field+'-'+title;
  if (!lists.has(id)) lists.set(id,{id,title,items:[],field});
  lists.get(id).items.push(item);
}
for (const item of uniqueCards) {
  const {pos,family,category,tags}=metadata(item);
  collect('type',pos,item);
  collect('family',family,item);
  collect('category',category,item);
  for (const tag of tags) if(!topicNames.has(tag)) collect('tag',tag,item);
}
const labels = {type:'Classe de mots',family:'Famille',category:'Thème',tag:'Contexte'};
export const facets = [...lists.values()].map(group=>({
  ...group, intro:labels[group.field]+' · '+group.items.length+(group.items.length===1?' fiche':' fiches')
}));

// Both search fields pass a normalized label, e.g. "verbes" or "verbs".
const types = new Map(facets.filter(f=>f.field==='type').map(f=>[f.title.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''), f.title]));
const termTypes = new Map([['verb','Verbe'], ['verbo','Verbe'], ['noun','Nom'],
  ['adjective','Adjectif'], ['adverb','Adverbe']]);
export function wordClass(label) {
  const key = label.replace(/s$/, '');
  return types.get(key) || termTypes.get(key);
}

// Shared labels for finding groups and filing personal vocabulary.
export const facetAliases = {
  'Sur le sentier':'balises|trail signs|señales del sendero',
  'Marcher ensemble':'rejoindre un groupe|walking group|caminar en grupo',
  'Observer la faune':'observation des animaux|spotting wildlife|observar animales',
  'Se présenter':'présentations|introductions|presentarse',
  'Faire la conversation':'bavarder|small talk|charlar',
  'Premier rendez-vous':'rendez-vous amoureux|first date|primera cita|refuser une invitation',
  'Moments de la journée':'parts of the day|time of day|momentos del día',
  Heures:'telling time|dire l’heure',
  Musculation:'pec deck|pec-deck|bench press|développé couché|écartés|squats|deadlift|push-ups|ejercicios de fuerza|strength training',
  'Famille et amis':'famille|amis|proches|family|friends|familia|amigos',
  'Goûts et sorties':'goûts|préférences|faire des plans|plans|gustos|meet up',
  'Repas entre amis':'repas|petit déjeuner|meals|breakfast|comidas|dîner',
  'Routine du matin':'matinée|routine|morning routine|rutina',
  'Vie de quartier':'quartier|ville|maison|neighborhood|neighbourhood|barrio|ciudad',
  Nom:'noms|nouns|noun|sustantivos', Verbe:'verb|verbs|verbos|verbes',
  Adjectif:'adjectifs|adjective|adjectives', Pronom:'pronouns|pronombres',
  'Repas et boissons':'food|food and drink|alimentation|nourriture|comida',
  'Sport et santé':'sport|health|santé|salud',
  'Musique et danse':'music and dance|musique|music|música',
  Musique:'música|music', Danse:'baile|dance',
  'Prix en pesos':'precios|prices|pesos colombiens',
  Durées:'durations|duraciones', Calendrier:'calendar|calendario', Oiseaux:'birds|bird|oiseau|pájaro|pájaros|aves', Mammifères:'mammals|mamíferos', Insectes:'insects|insectos',
  Invitations:'invite|inviter|invitaciones', 'Haut du corps':'upper body',
  'Corps et mouvement':'corps en mouvement|body movement|movimiento corporal',
  'Ciel et météo':'ciel|sky|cielo|nubes|nuages',
  'Jambes et pieds':'legs|feet', Boissons:'drinks|bebidas', 'État physique':'forme physique',
  Paiement:'payer|payment', Préposition:'preposition', Adverbe:'adverb|adverbio',
  Conjonction:'conjunction|conjunción', Questions:'question words|mots interrogatifs',
};
export const extraLabels = {
  7: 'verbes|verbe|verbs|verbos|verbes de a à z|infinitifs',
  13: 'accord des adjectifs',
  14: 'restaurant|restaurante',
  15: 'transports|transportes|bus',
  16: 'salsa|danse à cali',
  17: 'café à cartagena',
  18: 'gym|salle de sport|gimnasio',
  22: 'running|jogging',
  23: 'sentiments|feelings|emociones',
  24: 'café|coffee|café entre amis',
};
export const subjectAliases = {
  29:'randonnée|rando|hiking|hike|senderismo|caminata en grupo',
  30:'faire connaissance|rencontrer des gens|meeting people|meet people|conocer gente',
  28:'vie quotidienne|quotidien|mon quartier|mes proches|daily life|vida diaria',
  [topics.findIndex(t=>t.title==='Les couleurs')]: 'couleurs|couleur|colors|colours|colores',
  19: 'body parts|body part|body|corps|parties du corps|partie du corps|cuerpo|partes del cuerpo',
  20: 'paysage|paysages|landscape|landscapes|nature|naturaleza|paisaje|paisajes',
  27: 'nombre|nombres|chiffres|quantité|quantités|compter|numbers|counting|quantities|números|contar|cantidades|pesos',
  26: 'heure|durée|heure et durée|time|time and duration|tiempo|horas|minutos|minutes',
  21: 'animal|animaux|animals|animales|faune|wildlife',
};
