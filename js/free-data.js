// Each set contains interchangeable meanings with matching prepositions and
// agreement in both languages. @ is the vocabulary slot, # the conjugated verb.
// Replies belong to the frame, so they must work for every word in its set.
import { feelingSlots } from './category-slots.js';
import { frenchSlots } from './frames.js';
import { natureGroups } from './nature.js';
import { grammarGroups } from './grammar-groups.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';

const verbs = new Map(VERBS.map(v => [v.inf,v]));
const infinitives = new Map(grammarGroups.flatMap(group => group.items.map(card => [card.es,card])));
const line = (es,fr,reply,replyFr,inf,tense,person) => ({es,fr,reply,replyFr,inf,tense,person});
const equivalent = (es,fr,reply,replyFr,...alternatives) => ({...line(es,fr,reply,replyFr), alternatives});
const group = (aim,pos,words,...lines) => ({aim,pos,words,lines});

// Slot wording can clarify frequency while the last two fields keep the
// original Spanish/French pair used for progress and personal vocabulary.
const sundays = ['tous les dimanches','los domingos','los domingos','le dimanche'];
const timeCues = [sundays];
export function timeCue(es,fr) {
  return timeCues.find(([, ,key,meaning])=>key===es && meaning===fr)?.[0] ?? fr;
}

const running = [
  group('Rendez-vous','Expression',[
    ['devant le stade','frente al estadio'],['près du pont','cerca del puente'],
    ['à la sortie du métro','a la salida del metro'],['à côté de la fontaine','al lado de la fuente'],
  ], equivalent('¿Nos vemos @?', 'On se retrouve @ ?', '¡De una! Llego a las seis.', 'Carrément ! J’arrive à six heures.',
       '¿Nos encontramos @?', '¿Quedamos @?'),
     line('¿Dónde nos vemos? ¿Qué tal @?', 'Où est-ce qu’on se retrouve ? Que dirais-tu d’un rendez-vous @ ?', '¡Listo! Llevo agua para los dos.', 'D’accord ! J’apporte de l’eau pour nous deux.'),
     line('Mañana te # @.', 'Demain, je t’attendrai @.', 'Perfecto, te aviso cuando llegue.', 'Parfait, je te préviens à mon arrivée.', 'esperar','fut',0)),
  group('Choisir une allure','Expression',[
    ['à une allure tranquille','a un ritmo suave'],['un peu plus vite','un poco más rápido'],
    ['à ton rythme','a tu ritmo'],['à la même allure qu’hier','al mismo ritmo que ayer'],
  ], line('¿Corremos @?', 'On court @ ?', 'Listo, avísame si quieres parar.', 'D’accord, dis-moi si tu veux t’arrêter.'),
     line('¿Tú también # correr @?', 'Toi aussi, tu préfères courir @ ?', 'Sí, ese ritmo me gusta.', 'Oui, j’aime cette allure.', 'preferir','pres',1),
     line('¿Y si seguimos @?', 'Et si on continuait @ ?', 'Probemos hasta la esquina.', 'Essayons jusqu’au coin de la rue.')),
  group('Choisir un itinéraire','Expression',[
    ['au bord de la rivière','por la orilla del río'],['dans le quartier','por el barrio'],
    ['sur la piste','por la pista'],['dans le parc','por el parque'],
  ], line('¿Te gusta correr @?', 'Tu aimes courir @ ?', 'Sí, sobre todo al amanecer.', 'Oui, surtout à l’aube.'),
     line('¿Pasamos @?', 'On passe @ ?', 'Buena idea, tú conoces el camino.', 'Bonne idée, tu connais le chemin.'),
     line('Ayer # @.', 'Hier, on est passés @.', '¿Y qué tal el recorrido?', 'Et le parcours, c’était comment ?', 'pasar','pret',3)),
  group('Distance','Expression',[
    ['deux kilomètres','dos kilómetros'],['un tour de plus','una vuelta más'],
    ['la moitié du parcours','la mitad del recorrido'],['cinq cents mètres','quinientos metros'],
  ], line('¿Hacemos @?', 'On fait @ ?', 'Bueno, pero sin afán.', 'D’accord, mais sans se presser.'),
     line('Hoy # @.', 'Aujourd’hui, on va faire @.', 'Súper, ¿por dónde empezamos?', 'Super, par où commence-t-on ?', 'hacer','irA',3),
     line('Ayer solo # @.', 'Hier, j’ai seulement fait @.', '¡Muy bien! ¿Cómo te fue?', 'Bravo ! Ça s’est passé comment ?', 'hacer','pret',0)),
  group('Habitudes','Expression',[
    ['à l’aube','al amanecer'],['après le travail','después del trabajo'],
    sundays,['avant le petit-déjeuner','antes de desayunar'],
  ], line('Yo salgo a correr @, ¿y tú?', 'Moi, je vais courir @, et toi ?', 'Yo corro cuando tengo tiempo.', 'Moi, je cours quand j’ai le temps.'),
     line('¿Siempre entrenas @?', 'Tu t’entraînes toujours @ ?', 'Casi siempre. ¿Y tú?', 'Presque toujours. Et toi ?'),
     line('¿Tú # a correr @?', 'Toi, tu vas courir @ ?', 'A veces. ¿Te animas a venir?', 'Parfois. Ça te dit de venir ?', 'salir','pres',1)),
  group('Équipement','Nom',[
    ['les chaussures de course','los tenis de correr'],['la casquette','la gorra'],
    ['la montre','el reloj'],['la gourde','la botella de agua'],
  ], line('¿Dónde dejaste @?', 'Où as-tu laissé @ ?', 'En la mochila.', 'Dans le sac à dos.'),
     line('Hoy no # @.', 'Aujourd’hui, je n’ai pas apporté @.', '¿Y ahora qué hacemos?', 'Et maintenant, on fait quoi ?', 'traer','pret',0)),
  group('Récupération','Verbe',[
    ['marcher','caminar'],['ralentir','desacelerar'],['m’arrêter','parar','parar','s’arrêter'],['me reposer','descansar','descansar','se reposer'],
  ], line('Me falta el aire. Prefiero @.', 'Je manque de souffle. Je préfère @.', 'Claro, ¿qué necesitas?', 'Bien sûr, de quoi as-tu besoin ?'),
     line('Después de esa subida, # @.', 'Après cette montée, j’ai besoin de @.', 'Claro, vamos sin afán.', 'Bien sûr, on ne se presse pas.', 'necesitar','pres',0)),
  group('Préparation','Verbe',[
    ['courir','correr'],['trottiner','trotar'],['faire des étirements','estirar'],['t’échauffer','calentar','calentar','s’échauffer'],
  ], line('¿Quieres @ conmigo?', 'Tu veux @ avec moi ?', 'Sí, dame cinco minutos.', 'Oui, donne-moi cinq minutes.'),
     line('¿Hoy # @ en el parque?', 'Aujourd’hui, tu veux @ au parc ?', 'Sí, ¿vamos juntos?', 'Oui, on y va ensemble ?', 'querer','pres',1)),
  group('Faire une pause','Expression',[
    ['j’ai mal au côté','me duele el costado'],['j’ai mal au genou','me duele la rodilla'],
    ['j’ai soif','tengo sed'],['j’ai une crampe','tengo un calambre'],
  ], line('Paremos un momento, @.', 'Arrêtons-nous un instant, @.', 'Claro, descansemos aquí.', 'Bien sûr, reposons-nous ici.'),
     line('Creo que # parar, @.', 'Je crois que je dois m’arrêter, @.', '¿Necesitas ayuda?', 'Tu as besoin d’aide ?', 'deber','pres',0)),
  group('Après la course','Nom',[
    ['le temps final','el tiempo final'],['la distance','la distancia'],
    ['la vitesse moyenne','la velocidad promedio'],['le dénivelé','el desnivel'],
  ], equivalent('¿Ya viste @?', 'Tu as vu @ ?', 'Todavía no, ¿me muestras?', 'Pas encore, tu me montres ?', '¿Viste ya @?', '¿Viste @ ya?'),
     line('¿Me # mostrar @?', 'Tu peux me montrer @ ?', 'Sí, mira mi reloj.', 'Oui, regarde ma montre.', 'poder','pres',1)),
  group('Garder le contact','Expression',[
    ['sur Strava','en Strava'],['sur Instagram','en Instagram'],
    ['dans le groupe de course','en el grupo de corredores'],['dans le classement','en la clasificación'],
  ], equivalent('¿Cómo te encuentro @?', 'Comment je te trouve @ ?', 'Busca mi nombre completo.', 'Cherche mon nom complet.', '¿Cómo te busco @?'),
     line('Ayer te # @.', 'Hier, je t’ai cherché @.', '¡Qué bien! ¿Me encontraste?', 'Super ! Tu m’as trouvé ?', 'buscar','pret',0)),
  group('Faire connaissance','Expression',[
    ['depuis janvier','desde enero'],['depuis deux ans','desde hace dos años'],
    ['depuis mon enfance','desde mi infancia'],['depuis peu','desde hace poco'],
  ], line('Corro @. ¿Y tú?', 'Je cours @. Et toi ?', 'Yo empecé hace un mes.', 'Moi, j’ai commencé il y a un mois.'),
     line('Entreno con este grupo @.', 'Je m’entraîne avec ce groupe @.', '¿Desde cuándo corres?', 'Depuis quand est-ce que tu cours ?')),
];

const feelings = [
  group('Nommer une émotion','Nom',[
    ['de la joie','alegría','la alegría','la joie'],['de la colère','rabia','la rabia','la colère'],
    ['de la tristesse','tristeza','la tristeza','la tristesse'],['de la peur','miedo','el miedo','la peur'],
    ...feelingSlots.map(row=>row.slice(0,4)),
  ], line('Al principio sentí @.', 'Au début, j’ai ressenti @.', '¿Qué pasó después?', 'Qu’est-ce qui s’est passé ensuite ?'),
     line('Al escuchar la noticia, # @.', 'En apprenant la nouvelle, j’ai ressenti @.', 'Entiendo. ¿Quieres hablar de eso?', 'Je comprends. Tu veux en parler ?', 'sentir','pret',0),
     line('Cuando lo recuerdo, # @.', 'Quand j’y repense, je ressens @.', 'Gracias por contármelo.', 'Merci de me le raconter.', 'sentir','pres',0)),
  group('État du moment','Adjectif',[
    ['heureuse','feliz'],['nerveuse','nerviosa'],['inquiète','preocupada'],['calme','tranquila'],
  ], line('Mi hermana se siente @.', 'Ma sœur se sent @.', '¿Quieres llamarla?', 'Tu veux l’appeler ?'),
     line('Esta mañana Ana # @.', 'Ce matin, Ana a été @.', '¿Y ahora cómo está?', 'Et maintenant, comment va-t-elle ?', 'estar','pret',2),
     line('Hoy Ana # @.', 'Aujourd’hui, Ana est @.', '¿Te contó por qué?', 'Elle t’a dit pourquoi ?', 'estar','pres',2)),
  group('Demander du soutien','Expression',[
    ['ton soutien','tu apoyo'],['un câlin','un abrazo'],['tes conseils','tus consejos'],['un peu de calme','un poco de calma'],
  ], equivalent('Solo necesito @.', 'J’ai juste besoin de @.', 'Aquí estoy para ti.', 'Je suis là pour toi.', 'Solamente necesito @.'),
     line('Ahora mismo # @.', 'En ce moment, je veux @.', 'Claro, cuenta conmigo.', 'Bien sûr, compte sur moi.', 'querer','pres',0)),
  group('Apaiser le stress','Expression',[
    ['respirer profondément','respirar hondo'],['écouter de la musique','escuchar música'],
    ['prendre l’air','tomar aire fresco'],['passer du temps avec mes amis','pasar tiempo con mis amigos'],
  ], equivalent('Me ayuda @.', 'Ça m’aide de @.', 'A mí también me hace bien.', 'Ça me fait du bien aussi.',
       '@ me ayuda.', 'A mí me ayuda @.'),
     line('Para relajarme, # @.', 'Pour me détendre, je préfère @.', '¿Y te funciona?', 'Et ça marche pour toi ?', 'preferir','pres',0)),
  group('Partager une bonne nouvelle','Nom',[
    ['la surprise','la sorpresa'],['la nouvelle','la noticia'],['la victoire','la victoria'],['la visite','la visita'],
  ], line('Todavía estoy feliz por @.', 'Je me réjouis encore de @.', '¡Qué bueno!', 'Super !'),
     equivalent('Ayer hablamos de @.', 'Hier, on a parlé de @.', '¡Qué chévere! ¿Con quién?', 'Génial ! Avec qui ?', 'Hablamos de @ ayer.')),
  group('Réagir à une nouvelle','Expression',[
    ['quel soulagement','qué alivio'],['quelle chance','qué suerte'],['quelle surprise','qué sorpresa'],['quelle joie','qué alegría'],
  ], equivalent('¡Ay, @!', 'Ah, @ !', 'Sí, no me lo esperaba.', 'Oui, je ne m’y attendais pas.', '¡@!'),
     equivalent('¡Uy, @! ¿Y qué pasó después?', 'Oh, @ ! Et après, que s’est-il passé ?', 'Ya te cuento.', 'Je te raconte ça tout de suite.', '¡@! ¿Y qué pasó después?')),
  group('Retrouver son calme','Nom',[
    ['la peur de me tromper','el miedo a equivocarme'],['le stress du travail','el estrés del trabajo'],
    ['la pression','la presión'],['la fatigue','el cansancio'],
  ], line('A veces me cuesta manejar @.', 'Parfois, j’ai du mal à gérer @.', '¿Qué te ayuda en esos momentos?', 'Qu’est-ce qui t’aide dans ces moments-là ?'),
     line('¿Cómo puedo superar @?', 'Comment surmonter @ ?', 'Si quieres, hablamos.', 'Si tu veux, on en parle.')),
  group('Parler de ses craintes','Expression',[
    ['parler en public','hablar en público'],['prendre l’avion','viajar en avión'],
    ['faire une erreur','cometer un error'],['danser devant les autres','bailar delante de los demás'],
  ], equivalent('Me da miedo @.', 'J’ai peur de @.', 'A mí también, a veces.', 'Moi aussi, parfois.', 'Tengo miedo de @.', 'Tengo miedo a @.'),
     equivalent('Antes me daba miedo @.', 'Avant, j’avais peur de @.', '¿Y ahora cómo te sientes?', 'Et maintenant, comment tu te sens ?',
       'Antes tenía miedo de @.', 'Antes tenía miedo a @.')),
];

const coffee = [
  group('Choisir une table','Expression',[
    ['sur la terrasse','en la terraza'],['près de la fenêtre','junto a la ventana'],
    ['au fond','al fondo'],['à l’ombre','a la sombra'],
  ], line('¿Nos sentamos @?', 'On s’assoit @ ?', 'Sí, se ve cómodo.', 'Oui, ça a l’air confortable.'),
     line('Siempre me siento @.', 'Je m’assois toujours @.', '¿Por qué te gusta tanto?', 'Pourquoi tu aimes tant cet endroit ?'),
     line('¿Te # una mesa @?', 'Je te cherche une table @ ?', 'Sí, ya casi llego.', 'Oui, j’arrive bientôt.', 'buscar','pres',0)),
  group('Partager','Nom',[
    ['un pain au fromage','un pan de queso'],['une part de gâteau','una porción de torta'],
    ['un croissant','un cruasán'],['un biscuit','una galleta'],
  ], equivalent('¿Compartimos @?', 'On partage @ ?', '¡De una! Tengo hambre.', 'Carrément ! J’ai faim.', '¿Qué tal si compartimos @?'),
     line('Yo # @, ¿y tú?', 'Moi, je vais commander @, et toi ?', 'Lo mismo que tú.', 'La même chose que toi.', 'pedir','irA',0),
     line('¿Tú # @ para compartir?', 'Tu as commandé @ à partager ?', 'Sí, para los dos.', 'Oui, pour nous deux.', 'pedir','pret',1)),
  group('Donner son avis','Adjectif',[
    ['doux','suave'],['fort','fuerte'],['amer','amargo'],['sucré','dulce'],
  ], line('Este café está muy @.', 'Ce café est très @.', '¿Te gusta así?', 'Tu l’aimes comme ça ?'),
     line('Yo # el café @.', 'Moi, je préfère le café @.', '¿Y con leche o sin leche?', 'Et avec ou sans lait ?', 'preferir','pres',0)),
  group('Faire connaissance','Expression',[
    ['dans ce quartier','en este barrio'],['à Medellín','en Medellín'],['près du centre','cerca del centro'],['à Montréal','en Montreal'],
  ], line('¿Hace mucho que vives @?', 'Ça fait longtemps que tu habites @ ?', 'Apenas llevo tres meses.', 'Ça fait seulement trois mois.'),
     line('¿Tú también # @?', 'Toi aussi, tu travailles @ ?', 'Sí, desde hace un año.', 'Oui, depuis un an.', 'trabajar','pres',1),
     line('Antes de mudarme, trabajé @.', 'Avant de déménager, j’ai travaillé @.', '¿En qué trabajabas?', 'Tu faisais quoi comme travail ?')),
  group('Parler de ses projets','Expression',[
    ['aller danser','salir a bailar'],['faire une randonnée','hacer una caminata'],
    ['découvrir le marché','conocer el mercado'],['visiter le musée','visitar el museo'],
  ], line('Después del café, ¿te gustaría @?', 'Après le café, ça te dirait de @ ?', 'Sí, ¿a qué hora salimos?', 'Oui, on part à quelle heure ?'),
     line('Mañana # @.', 'Demain, on veut @.', '¡Qué buen plan!', 'Bonne idée !', 'querer','pres',3)),
  group('Parler de musique','Nom',[
    ['la salsa','la salsa'],['la cumbia','la cumbia'],['le merengue','el merengue'],['la bachata','la bachata'],
  ], line('¿Te gusta @?', 'Tu aimes @ ?', '¡Mucho! ¿Y tú bailas?', 'Beaucoup ! Et toi, tu danses ?'),
     line('A mi hermana le encanta @.', 'Ma sœur adore @.', '¿Vamos a bailar con ella?', 'On va danser avec elle ?')),
  group('Commander ensemble','Nom',[
    ['un chocolat chaud','un chocolate caliente'],['un café au lait','un café con leche'],
    ['une limonade à la noix de coco','una limonada de coco'],['un jus de fruit de la passion','un jugo de maracuyá'],
  ], equivalent('¿Te pido @?', 'Je te commande @ ?', 'Sí, por favor. Yo invito.', 'Oui, s’il te plaît. C’est moi qui invite.',
       '¿Quieres que te pida @?'),
     line('Hoy # @.', 'Aujourd’hui, je prendrai @.', 'Buena elección, a mí también me gusta.', 'Bon choix, moi aussi j’aime ça.', 'tomar','fut',0)),
  group('Se revoir','Expression',[
    ['samedi','el sábado'],['la semaine prochaine','la próxima semana'],
    ['demain matin','mañana por la mañana'],['ce soir','esta noche'],
  ], equivalent('¿Volvemos @?', 'On revient @ ?', 'Sí, me encanta este lugar.', 'Oui, j’adore cet endroit.', '¿Regresamos @?'),
     line('¿Nos # ver aquí @?', 'On pourrait se retrouver ici @ ?', 'Claro, te escribo más tarde.', 'Bien sûr, je t’écris plus tard.', 'poder','cond',3)),
];

// Adjectives are reusable senses. Join by the equipment label, since Spanish
// and French can disagree on gender (el reloj, la montre).
// Keep the four reviewed running contrasts independent of later additions.
const runningColors = [
  ['rojo','rouge','red','roja','rouge','rojos','rouges','rojas'],
  ['azul','bleu','blue','azul','bleue','azules','bleues','azules','bleus'],
  ['negro','noir','black','negra','noire','negros','noires','negras','noirs'],
  ['blanco','blanc','white','blanca','blanche','blancos','blanches','blancas','blancs'],
];
// Spanish masculine, French lemma, English, feminine ES/FR, then the
// plural for los tenis / les chaussures and the feminine plural in Spanish.
// The final field supplies a distinct masculine plural for French lookup.
const colors = [
  ...runningColors,
  ['verde','vert','green','verde','verte','verdes','vertes','verdes','verts'],
  ['amarillo','jaune','yellow','amarilla','jaune','amarillos','jaunes','amarillas'],
  ['gris','gris','gray','gris','grise','grises','grises','grises','gris'],
  ['anaranjado','orange','orange','anaranjada','orange','anaranjados','orange','anaranjadas'],
  ['rosado','rose','pink','rosada','rose','rosados','roses','rosadas'],
  ['morado','violet','purple','morada','violette','morados','violettes','moradas','violets'],
  ['marrón','marron','brown','marrón','marron','marrones','marron','marrones'],
  ['dorado','doré','golden','dorada','dorée','dorados','dorées','doradas','dorés'],
  ['plateado','argenté','silver','plateada','argentée','plateados','argentées','plateadas','argentés'],
];
export const colorGroup = {
  title:'Les couleurs',
  intro:'Accorde la couleur avec le nom espagnol. Compare « el reloj blanco » et « la montre blanche ».',
  items:colors.map(([es,fr,en,fem,femFr,plural,pluralFr,femPlural,mascPluralFr=pluralFr])=>({
    es,fr,en,pos:'Adjectif',example:'Llevo los tenis '+plural+'.',translation:'Je porte les chaussures '+pluralFr+'.',
    agreement:[[fem,femFr],[plural,mascPluralFr],[femPlural,pluralFr]],
    moreExamples:[
      ['¿Cuánto cuesta el reloj '+es+'?', 'Combien coûte la montre '+femFr+' ?'],
      ['Busco una gorra '+fem+'.', 'Je cherche une casquette '+femFr+'.'],
      ['¿Tienes medias '+femPlural+'?', 'Tu as des chaussettes '+pluralFr+' ?'],
    ],
    tip:'El reloj '+es+' · la gorra '+fem+' · los tenis '+plural+' · las medias '+femPlural+'.',
  })),
};
const gearColors = runningColors.map(([es,fr,en,fem,femFr,plural,pluralFr,femPlural],i)=>({
  card:colorGroup.items[i], forms:[...new Set([es,fem,plural,femPlural])],
  byTarget:{
    'los tenis de correr':[pluralFr,plural],
    'la gorra':[femFr,fem],
    'el reloj':[femFr,es],
    'la botella de agua':[femFr,fem],
  },
}));
const body = natureGroups.find(group=>group.title==='Le corps en mouvement');
const legs = ['la rodilla','la pierna','el pie','el tobillo'].map(es=>{
  const card=body.items.find(item=>item.es===es);
  return {card,es,fr:card.fr.replace(/^le /,'au ').replace(/^la /,'à la ')};
});

// A string reuses a slot group in this pack. Inline pairs are [French, Spanish].
// Keep tense, person and the French conjugation together in the verb slot.
const days = [['demain','mañana'], ['ce samedi','este sábado'], ['dimanche','el domingo']];
// Verb drills reuse the same word sets as vocabulary prompts. Each row
// fixes the person and tense together with its matching French clause.
function drill(id, aim, role, verb, slots, es, fr, reply, replyFr) {
  return {id,aim,role,target:'verb',slots:{verb,...slots},es,fr,reply,replyFr};
}
const plans = {
  run: [
    {
      id:'run.invite', aim:'Proposer une sortie', role:'invite', target:'pace',
      slots:{ time:days, location:'Choisir un itinéraire', pace:'Choisir une allure' },
      es:'¿Corremos {time} {location} {pace}?', fr:'On court {time} {location} {pace} ?',
      alternatives:['¿Qué tal si corremos {time} {location} {pace}?','¿Corremos {location} {time} {pace}?',
        '¿Corremos {time} {pace} {location}?','{time}, ¿corremos {location} {pace}?'],
      reply:'¡De una! ¿Dónde nos vemos?', replyFr:'Carrément ! On se retrouve où ?',
    },
    {
      id:'run.interest', aim:'Dire ce qui te tente', role:'answer', target:'activity',
      slots:{ time:days, activity:[
        ['courir','correr'], ['trottiner','trotar'], ['faire des étirements','estirar'], ['m’échauffer','calentar'],
      ] },
      es:'Quiero {activity} {time}.', fr:'Je veux {activity} {time}.',
      alternatives:['Me gustaría {activity} {time}.'],
      reply:'¿Vamos juntos?', replyFr:'On y va ensemble ?',
    },
    {
      id:'run.route', aim:'Raconter une sortie', role:'tell', target:'verb',
      slots:{ location:'Choisir un itinéraire', partner:[['avec Ana','con Ana'],['avec ma sœur','con mi hermana']],
        verb:[['caminar','pret',0,'j’ai marché'],['caminar','pret',3,'on a marché'],
          ['pasar','pret',0,'je suis passé'],['pasar','pret',3,'on est passés']] },
      es:'Ayer {verb} {location} {partner}.', fr:'Hier, {verb} {location} {partner}.',
      reply:'¿Y qué tal el recorrido?', replyFr:'Et le parcours, c’était comment ?',
    },
    {
      id:'run.future', aim:'Annoncer son trajet', role:'tell', target:'verb',
      slots:{ time:[['demain','mañana'], ['samedi','el sábado']], location:'Choisir un itinéraire',
        verb:[['caminar','irA',0,'je vais marcher'], ['caminar','irA',3,'on va marcher'],
          ['caminar','fut',0,'je marcherai'], ['caminar','fut',3,'on marchera'],
          ['pasar','irA',0,'je vais passer'], ['pasar','irA',3,'on va passer'],
          ['pasar','fut',0,'je passerai'], ['pasar','fut',3,'on passera']] },
      es:'{time} {verb} {location}.', fr:'{time}, {verb} {location}.',
      reply:'¿A qué hora?', replyFr:'À quelle heure ?',
    },
    {
      id:'run.schedule', aim:'Vérifier les disponibilités', role:'ask', target:'verb',
      slots:{ time:days, activity:[['courir','correr'],['trottiner','trotar']],
        location:[['dans le parc','en el parque'],['sur la piste','en la pista']],
        verb:[['querer','pres',1,'tu veux'],['poder','pres',1,'tu peux'],['poder','cond',1,'tu pourrais']] },
      es:'¿{time} {verb} {activity} {location}?', fr:'{time}, {verb} {activity} {location} ?',
      reply:'Sí, ¿a qué hora?', replyFr:'Oui, à quelle heure ?',
    },
    {
      id:'run.report', aim:'Raconter la distance parcourue', role:'tell', target:'distance',
      slots:{distance:'Distance', location:'Choisir un itinéraire'},
      es:'Corrí {distance} {location}.', fr:'J’ai couru {distance} {location}.',
      reply:'¿Cómo te sentiste?', replyFr:'Comment tu t’es senti ?',
    },
    {
      id:'run.borrow', aim:'Emprunter du matériel', role:'ask', target:'gear',
      slots:{gear:'Équipement', color:{support:gearColors}},
      es:'¿Me prestas {gear} {color}?', fr:'Tu me prêtes {gear} {color} ?',
      reply:'Claro, aquí tienes.', replyFr:'Bien sûr, tiens.',
    },
    {
      id:'run.adapt', aim:'Adapter la sortie à une douleur', role:'ask', target:'action',
      slots:{body:{support:legs}, action:[['marcher','caminar'],['ralentir','desacelerar'],
        ['s’arrêter','parar'],['se reposer','descansar']]},
      es:'Me duele {body}. ¿Podemos {action}?', fr:'J’ai mal {body}. On peut {action} ?',
      reply:'Claro, tú decides.', replyFr:'Bien sûr, c’est toi qui décides.',
    },
    {
      id:'run.decline', aim:'Refuser de continuer', role:'answer', target:'reason',
      slots:{reason:'Faire une pause', request:[['Tu m’attends','Me esperas'],['On rentre à pied','Volvemos a pie']]},
      es:'No puedo seguir, {reason}. ¿{request}?', fr:'Je ne peux pas continuer, {reason}. {request} ?',
      reply:'Sí, no hay afán.', replyFr:'Oui, rien ne presse.',
    },
    {
      id:'run.stats', aim:'Retrouver ses résultats', role:'ask', target:'stat',
      slots:{stat:'Après la course', source:[['sur la montre','en el reloj'],['sur Strava','en Strava']]},
      es:'¿Dónde aparece {stat} {source}?', fr:'Où est-ce que je vois {stat} {source} ?',
      reply:'Mira, aquí abajo.', replyFr:'Regarde, juste en bas.',
    },
    {
      id:'run.found', aim:'Confirmer une recherche', role:'tell', target:'platform',
      slots:{platform:'Garder le contact', runner:[['Ana','a Ana'],['ton frère','a tu hermano']]},
      es:'Ya encontré {runner} {platform}.', fr:'J’ai trouvé {runner} {platform}.',
      reply:'¡Qué bien! ¿Y a mí?', replyFr:'Super ! Et moi ?',
    },
    drill('run.late','Rassurer un ami','answer',
      [['esperar','fut',0,'je t’attendrai'],['esperar','fut',3,'on t’attendra']],
      {place:'Rendez-vous'}, 'No hay afán, te {verb} {place}.', 'Pas de stress, {verb} {place}.',
      'Gracias, ya casi llego.', 'Merci, j’arrive bientôt.'),
    drill('run.routine','Comparer les habitudes','tell',
      [['preferir','pres',0,'je préfère'],['preferir','pres',3,'on préfère']],
      {time:'Habitudes'}, 'Cuando hace calor, {verb} correr {time}.', 'Quand il fait chaud, {verb} courir {time}.',
      'Yo también.', 'Moi aussi.'),
    drill('run.finish','Prévoir la fin de la sortie','tell',
      [['hacer','irA',0,'je vais faire'],['hacer','irA',3,'on va faire']],
      {distance:'Distance'}, 'Antes de volver, {verb} {distance}.', 'Avant de rentrer, {verb} {distance}.',
      '¡Vamos!', 'On y va !'),
    drill('run.check','Comparer les distances','ask',
      [['hacer','pret',1,'tu as fait'],['hacer','pret',4,'vous avez fait']],
      {distance:'Distance'}, '¿Al final {verb} {distance}?', 'Finalement, {verb} {distance} ?',
      'Sí, pero sin afán.', 'Oui, mais sans se presser.'),
    drill('run.company','Chercher un partenaire','ask',
      [['salir','pres',1,'tu sors'],['salir','pres',4,'vous sortez']],
      {time:'Habitudes'}, '¿Con quién {verb} a correr {time}?', 'Avec qui {verb} courir {time} ?',
      'Con Ana. ¿Te animas?', 'Avec Ana. Ça te tente ?'),
    drill('run.pack','Vérifier le sac','ask',
      [['traer','pret',1,'tu as apporté'],['traer','pret',4,'vous avez apporté']],
      {gear:'Équipement'}, '¿Esta vez sí {verb} {gear}?', 'Cette fois, {verb} {gear} ?',
      'Sí, mira.', 'Oui, regarde.'),
    drill('run.break','Expliquer une pause','tell',
      [['necesitar','pres',0,'j’ai besoin de'],['deber','pres',0,'je dois']],
      {reason:'Faire une pause'}, 'Ahora {verb} descansar porque {reason}.', 'Là, {verb} me reposer parce que {reason}.',
      'Claro, paremos aquí.', 'Bien sûr, arrêtons-nous ici.'),
    drill('run.results','Retrouver un résultat','tell',
      [['buscar','pret',0,'j’ai cherché'],['buscar','pret',3,'on a cherché']],
      {stat:'Après la course'}, 'Después de la carrera {verb} {stat} en Strava.', 'Après la course, {verb} {stat} sur Strava.',
      '¿Y qué tal?', 'Et alors ?'),
    drill('run.return','Raconter le retour','tell',
      [['caminar','pret',0,'j’ai marché'],['caminar','pret',3,'on a marché']],
      {place:'Choisir un itinéraire'}, 'De regreso {verb} {place} sin parar.', 'Au retour, {verb} {place} sans faire de pause.',
      '¿Cuánto tiempo?', 'Combien de temps ?'),
    drill('run.join','Rejoindre le groupe','ask',
      [['caminar','irA',1,'tu vas marcher'],['caminar','fut',1,'tu marcheras'],
       ['pasar','irA',1,'tu vas passer'],['pasar','fut',1,'tu passeras']],
      {place:'Choisir un itinéraire'}, '¿También {verb} {place} con el grupo?', 'Toi aussi, {verb} {place} avec le groupe ?',
      'Sí, ¿vienes?', 'Oui, tu viens ?'),
    drill('run.help','Demander un coup de main','ask',
      [['poder','cond',1,'tu pourrais'],['poder','pres',1,'tu peux']],
      {gear:'Équipement'}, '¿Me {verb} traer {gear}?', '{verb} m’apporter {gear} ?',
      'Claro, ¿dónde está todo?', 'Bien sûr, où est tout ça ?'),
  ],
  feel: [
    {
      id:'feel.trigger', aim:'Expliquer une émotion', role:'tell', target:'feeling',
      slots:{ feeling:'Nommer une émotion', event:[['je parle de ma famille','hablo de mi familia'],
        ['j’écoute cette chanson','escucho esta canción'],['je repense à ce jour-là','recuerdo ese día']] },
      es:'Cuando {event}, siento {feeling}.', fr:'Quand {event}, je ressens {feeling}.',
      alternatives:['Siento {feeling} cuando {event}.'],
      reply:'Gracias por contármelo.', replyFr:'Merci de me le raconter.',
    },
    {
      id:'feel.unwind', aim:'Partager une habitude', role:'answer', target:'activity',
      slots:{ activity:'Apaiser le stress', time:[['après le travail','después del trabajo'],
        sundays,['le soir','por la noche']] },
      es:'Para relajarme, me gusta {activity} {time}.', fr:'Pour me détendre, j’aime {activity} {time}.',
      alternatives:['Me gusta {activity} {time} para relajarme.'],
      reply:'¿Y te funciona?', replyFr:'Et ça marche pour toi ?',
    },
    {
      id:'feel.memory', aim:'Raconter une réaction', role:'tell', target:'verb',
      slots:{ feeling:'Nommer une émotion', event:[['en apprenant la nouvelle','al escuchar la noticia'],
        ['en parlant avec Ana','al hablar con Ana']],
        verb:[['sentir','pret',0,'j’ai ressenti'],['sentir','pret',3,'on a ressenti']] },
      es:'Ayer {verb} {feeling} {event}.', fr:'Hier, {verb} {feeling} {event}.',
      reply:'¿Quieres hablar de eso?', replyFr:'Tu veux en parler ?',
    },
    {
      id:'feel.offer', aim:'Offrir du soutien', role:'ask', target:'verb',
      slots:{ support:[['un câlin','un abrazo'],['un peu de calme','un poco de calma']],
        verb:[['querer','pres',1,'tu veux'],['preferir','pres',1,'tu préfères'],['preferir','cond',1,'tu préférerais']] },
      es:'¿Ahora mismo {verb} {support}?', fr:'Là, {verb} {support} ?',
      reply:'Sí, gracias por preguntar.', replyFr:'Oui, merci de demander.',
    },
    drill('feel.share','Reconnaître un sentiment','ask',
      [['sentir','pres',1,'tu ressens'],['sentir','pres',4,'vous ressentez']],
      {feeling:'Nommer une émotion'}, '¿También {verb} {feeling} al hablar de eso?', 'Est-ce que {verb} aussi {feeling} en parlant de ça ?',
      'Sí, a veces.', 'Oui, parfois.'),
    drill('feel.reason','Comprendre une réaction','ask',
      [['estar','pret',2,'a été'],['estar','pres',2,'est']],
      {feeling:'État du moment'}, '¿Sabes por qué Ana {verb} tan {feeling} durante la clase?', 'Tu sais pourquoi Ana {verb} si {feeling} pendant le cours ?',
      'No sé, voy a preguntarle.', 'Je ne sais pas, je vais lui demander.'),
    drill('feel.space','Proposer une pause','ask',
      [['preferir','cond',1,'tu préférerais'],['preferir','pres',1,'tu préfères']],
      {activity:[['marcher un peu','caminar un poco'],['rester ici','quedarte aquí']]},
      '¿Antes de hablar, {verb} {activity}?', '{verb} {activity} avant de parler ?',
      'Sí, gracias.', 'Oui, merci.'),
    {
      id:'feel.ask', aim:'Prendre des nouvelles', role:'ask', target:'feeling',
      slots:{ person:[['Ana','Ana'],['ta sœur','tu hermana']], feeling:'État du moment',
        time:[['aujourd’hui','hoy'],['ce matin','esta mañana']] },
      es:'¿Por qué está {person} tan {feeling} {time}?', fr:'Pourquoi {person} est-elle si {feeling} {time} ?',
      reply:'No sé, voy a hablar con ella.', replyFr:'Je ne sais pas, je vais lui parler.',
    },
    {
      id:'feel.need', aim:'Prévenir un proche', role:'tell', target:'need',
      slots:{ time:[['après le travail','después del trabajo'],['avant de partir','antes de salir'],
        ['demain matin','mañana por la mañana']], need:'Demander du soutien' },
      es:'{time} voy a necesitar {need}.', fr:'{time}, je vais avoir besoin de {need}.',
      alternatives:['Voy a necesitar {need} {time}.'],
      reply:'Claro, cuenta conmigo.', replyFr:'Bien sûr, compte sur moi.',
    },
  ],
  coffee: [
    {
      id:'coffee.share', aim:'Proposer un goûter', role:'invite', target:'food',
      slots:{ food:'Partager', location:'Choisir une table' },
      es:'¿Compartimos {food} {location}?', fr:'On partage {food} {location} ?',
      alternatives:['¿Qué tal si compartimos {food} {location}?'],
      reply:'¡De una! Tengo hambre.', replyFr:'Carrément ! J’ai faim.',
    },
    {
      id:'coffee.order', aim:'Commander un goûter', role:'answer', target:'drink',
      slots:{ drink:'Commander ensemble', food:'Partager' },
      es:'Para mí, {drink} y {food}, por favor.', fr:'Pour moi, {drink} et {food}, s’il vous plaît.',
      alternatives:['Quisiera {drink} y {food}, por favor.', 'Para mí, {food} y {drink}, por favor.',
        'Quisiera {food} y {drink}, por favor.'],
      reply:'¿Algo más?', replyFr:'Autre chose ?',
    },
    {
      id:'coffee.outing', aim:'Proposer une activité', role:'invite', target:'verb',
      slots:{ time:[['samedi','el sábado'],['la semaine prochaine','la próxima semana']],
        activity:'Parler de ses projets', verb:[['querer','pres',1,'tu veux'],
          ['poder','pres',1,'tu peux'],['poder','cond',1,'tu pourrais']] },
      es:'¿{time} {verb} {activity} conmigo?', fr:'{time}, {verb} {activity} avec moi ?',
      reply:'Sí, ¿a qué hora salimos?', replyFr:'Oui, on part à quelle heure ?',
    },
    {
      id:'coffee.yesterday', aim:'Parler de sa commande', role:'tell', target:'verb',
      slots:{ drink:'Commander ensemble', location:'Choisir une table',
        verb:[['tomar','pret',0,'j’ai bu'],['tomar','pret',3,'on a bu'],
          ['pedir','pret',0,'j’ai commandé'],['pedir','pret',3,'on a commandé']] },
      es:'Ayer {verb} {drink} {location}.', fr:'Hier, {verb} {drink} {location}.',
      reply:'¿Te gustó?', replyFr:'Ça t’a plu ?',
    },
    drill('coffee.seat','Trouver une place','tell',
      [['buscar','pres',0,'je cherche'],['buscar','pres',3,'on cherche']],
      {place:'Choisir une table'}, 'Para el grupo {verb} una mesa grande {place}.', 'Pour le groupe, {verb} une grande table {place}.',
      'Hay una libre.', 'Il y en a une de libre.'),
    drill('coffee.next','Choisir une boisson','tell',
      [['pedir','irA',0,'je vais commander'],['tomar','fut',0,'je prendrai']],
      {drink:'Commander ensemble'}, 'Esta vez {verb} {drink}. ¿Y tú?', 'Cette fois, {verb} {drink}. Et toi ?',
      'Lo mismo que tú.', 'La même chose que toi.'),
    drill('coffee.choice','Se mettre d’accord','ask',
      [['preferir','pres',1,'tu préfères'],['preferir','pres',4,'vous préférez']],
      {place:'Choisir une table'}, '¿Entonces, {verb} comer {place} o en casa?', 'Alors, {verb} manger {place} ou à la maison ?',
      'Aquí está bien.', 'Ici, c’est bien.'),
    drill('coffee.office','Parler du travail','ask',
      [['trabajar','pres',1,'tu travailles'],['trabajar','pres',4,'vous travaillez']],
      {area:'Faire connaissance'}, '¿Desde cuándo {verb} {area}?', 'Depuis quand {verb} {area} ?',
      'Desde enero.', 'Depuis janvier.'),
    drill('coffee.date','Inviter un ami','ask',
      [['poder','pres',1,'tu peux'],['poder','cond',1,'tu pourrais']],
      {time:'Se revoir'}, '¿Crees que {verb} venir al café {time}?', 'Tu crois que {verb} venir au café {time} ?',
      'Sí, ¿a qué hora?', 'Oui, à quelle heure ?'),
    drill('coffee.recall','Se rappeler une sortie','ask',
      [['tomar','pret',1,'tu as bu'],['tomar','pret',4,'vous avez bu']],
      {drink:'Commander ensemble'}, '¿La última vez también {verb} {drink}?', 'La dernière fois aussi, {verb} {drink} ?',
      'Sí, me encantó.', 'Oui, j’ai adoré.'),
    {
      id:'coffee.taste', aim:'Comparer les goûts', role:'ask', target:'taste',
      slots:{ drink:[['café','café'],['chocolat chaud','chocolate caliente']], taste:'Donner son avis' },
      es:'¿Te gusta el {drink} tan {taste}?', fr:'Tu aimes le {drink} aussi {taste} ?',
      reply:'Sí, me encanta así.', replyFr:'Oui, je l’adore comme ça.',
    },
    {
      id:'coffee.company', aim:'Parler de ses amis', role:'ask', target:'activity',
      slots:{ activity:'Parler de ses projets', time:days },
      es:'¿Con quién quieres {activity} {time}?', fr:'Avec qui veux-tu {activity} {time} ?',
      reply:'Con unos amigos. ¿Te animas?', replyFr:'Avec des amis. Ça te tente ?',
    },
    {
      id:'coffee.meet', aim:'Fixer un rendez-vous', role:'invite', target:'time',
      slots:{ time:'Se revoir', location:[['sur la terrasse','en la terraza'],['près du parc','cerca del parque'],
        ['au café','en el café']] },
      es:'¿Nos vemos {time} {location}?', fr:'On se retrouve {time} {location} ?',
      alternatives:['¿Qué tal si nos vemos {time} {location}?','¿Nos vemos {location} {time}?','{time}, ¿nos vemos {location}?'],
      reply:'¡Listo! ¿A qué hora?', replyFr:'Ça marche ! À quelle heure ?',
    },
  ],
};

export function inFrench(template, value) {
  if (value.startsWith('tous les ')) template=template.replace('toujours @','@ sans exception');
  return frenchSlots(template, ()=>value);
}

function pack(id,title,groups) {
  const items = new Map();
  for (const {aim,pos,words,lines} of groups) {
    const model = lines[0];
    for (const [valueFr,valueEs,es=valueEs,fr=valueFr] of words) {
      const sourceGloss=id==='feel' && feelingSlots.find(row=>row[2]===es)?.[4];
      items.set(es,{es,fr,example:model.es.replace('@',valueEs),translation:inFrench(model.fr,valueFr),
        pos,tags:[title,aim],...(sourceGloss?{sourceGloss,wave:155}:{})});
    }
    for (const {inf,tense,person,es,fr} of lines) {
      if (!inf) continue;
      if (!items.has(inf)) {
        const [valueFr,valueEs] = words[0];
        const form = conjugate(verbs.get(inf),tense)[person];
        // Keep the same sense and save key as the verb table, but teach the
        // word with a relevant example taken from this conversation.
        items.set(inf,{es:inf,fr:infinitives.get(inf).fr,pos:'Verbe',tags:[title],
          example:es.replace('@',valueEs).replace('#',form),translation:inFrench(fr,valueFr)});
      }
      const card = items.get(inf);
      if (!card.tags.includes(aim)) card.tags.push(aim);
    }
  }
  return {id,title,items:[...items.values()],groups,frames:plans[id] || []};
}

export const packs = [
  pack('run','Course à pied',running),
  pack('feel','Émotions',feelings),
  pack('coffee','Au café',coffee),
];
