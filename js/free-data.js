// Each set contains interchangeable meanings with matching prepositions and
// agreement in both languages. @ is the vocabulary slot, # the conjugated verb.
// Replies belong to the frame, so they must work for every word in its set.
import { grammarGroups } from './grammar-groups.js';
import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';

const verbs = new Map(VERBS.map(v => [v.inf,v]));
const infinitives = new Map(grammarGroups.flatMap(group => group.items.map(card => [card.es,card])));
const line = (es,fr,reply,replyFr,inf,tense,person) => ({es,fr,reply,replyFr,inf,tense,person});
const group = (aim,pos,words,...lines) => ({aim,pos,words,lines});

const running = [
  group('Rendez-vous','Expression',[
    ['devant le stade','frente al estadio'],['près du pont','cerca del puente'],
    ['à la sortie du métro','a la salida del metro'],['à côté de la fontaine','al lado de la fuente'],
  ], line('¿Nos vemos @?', 'On se retrouve @ ?', '¡De una! Llego a las seis.', 'Carrément ! J’arrive à six heures.'),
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
    ['le dimanche','los domingos'],['avant le petit-déjeuner','antes de desayunar'],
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
  ], line('¿Ya viste @?', 'Tu as vu @ ?', 'Todavía no, ¿me muestras?', 'Pas encore, tu me montres ?'),
     line('¿Me # mostrar @?', 'Tu peux me montrer @ ?', 'Sí, mira mi reloj.', 'Oui, regarde ma montre.', 'poder','pres',1)),
  group('Garder le contact','Expression',[
    ['sur Strava','en Strava'],['sur Instagram','en Instagram'],
    ['dans le groupe de course','en el grupo de corredores'],['dans le classement','en la clasificación'],
  ], line('¿Cómo te encuentro @?', 'Comment je te trouve @ ?', 'Busca mi nombre completo.', 'Cherche mon nom complet.'),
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
  ], line('Solo necesito @.', 'J’ai juste besoin de @.', 'Aquí estoy para ti.', 'Je suis là pour toi.'),
     line('Ahora mismo # @.', 'En ce moment, je veux @.', 'Claro, cuenta conmigo.', 'Bien sûr, compte sur moi.', 'querer','pres',0)),
  group('Apaiser le stress','Expression',[
    ['respirer profondément','respirar hondo'],['écouter de la musique','escuchar música'],
    ['prendre l’air','tomar aire fresco'],['passer du temps avec mes amis','pasar tiempo con mis amigos'],
  ], line('Me ayuda @.', 'Ça m’aide de @.', 'A mí también me hace bien.', 'Ça me fait du bien aussi.'),
     line('Para relajarme, # @.', 'Pour me détendre, je préfère @.', '¿Y te funciona?', 'Et ça marche pour toi ?', 'preferir','pres',0)),
  group('Partager une bonne nouvelle','Nom',[
    ['la surprise','la sorpresa'],['la nouvelle','la noticia'],['la victoire','la victoria'],['la visite','la visita'],
  ], line('Todavía estoy feliz por @.', 'Je me réjouis encore de @.', '¡Qué bueno!', 'Super !'),
     line('Ayer hablamos de @.', 'Hier, on a parlé de @.', '¡Qué chévere! ¿Con quién?', 'Génial ! Avec qui ?')),
  group('Réagir à une nouvelle','Expression',[
    ['quel soulagement','qué alivio'],['quelle chance','qué suerte'],['quelle surprise','qué sorpresa'],['quelle joie','qué alegría'],
  ], line('¡Ay, @!', 'Ah, @ !', 'Sí, no me lo esperaba.', 'Oui, je ne m’y attendais pas.'),
     line('¡Uy, @! ¿Y qué pasó después?', 'Oh, @ ! Et après, que s’est-il passé ?', 'Ya te cuento.', 'Je te raconte ça tout de suite.')),
  group('Retrouver son calme','Nom',[
    ['la peur de me tromper','el miedo a equivocarme'],['le stress du travail','el estrés del trabajo'],
    ['la pression','la presión'],['la fatigue','el cansancio'],
  ], line('A veces me cuesta manejar @.', 'Parfois, j’ai du mal à gérer @.', '¿Qué te ayuda en esos momentos?', 'Qu’est-ce qui t’aide dans ces moments-là ?'),
     line('¿Cómo puedo superar @?', 'Comment surmonter @ ?', 'Si quieres, hablamos.', 'Si tu veux, on en parle.')),
  group('Parler de ses craintes','Expression',[
    ['parler en public','hablar en público'],['prendre l’avion','viajar en avión'],
    ['faire une erreur','cometer un error'],['danser devant les autres','bailar delante de los demás'],
  ], line('Me da miedo @.', 'J’ai peur de @.', 'A mí también, a veces.', 'Moi aussi, parfois.'),
     line('Antes me daba miedo @.', 'Avant, j’avais peur de @.', '¿Y ahora cómo te sientes?', 'Et maintenant, comment tu te sens ?')),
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
  ], line('¿Compartimos @?', 'On partage @ ?', '¡De una! Tengo hambre.', 'Carrément ! J’ai faim.'),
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
  ], line('¿Te pido @?', 'Je te commande @ ?', 'Sí, por favor. Yo invito.', 'Oui, s’il te plaît. C’est moi qui invite.'),
     line('Hoy # @.', 'Aujourd’hui, je prendrai @.', 'Buena elección, a mí también me gusta.', 'Bon choix, moi aussi j’aime ça.', 'tomar','fut',0)),
  group('Se revoir','Expression',[
    ['samedi','el sábado'],['la semaine prochaine','la próxima semana'],
    ['demain matin','mañana por la mañana'],['ce soir','esta noche'],
  ], line('¿Volvemos @?', 'On revient @ ?', 'Sí, me encanta este lugar.', 'Oui, j’adore cet endroit.'),
     line('¿Nos # ver aquí @?', 'On pourrait se retrouver ici @ ?', 'Claro, te escribo más tarde.', 'Bien sûr, je t’écris plus tard.', 'poder','cond',3)),
];

export function inFrench(template, value) {
  // Only add the elision across a slot boundary, never inside a supplied phrase.
  return template.replace(/de @/g, /^[aeéèêiou]/i.test(value) ? 'd’@' : 'de @').replace('@',value);
}

function pack(id,title,groups) {
  const items = new Map();
  for (const {aim,pos,words,lines} of groups) {
    const model = lines[0];
    for (const [valueFr,valueEs,es=valueEs,fr=valueFr] of words) {
      items.set(es,{es,fr,example:model.es.replace('@',valueEs),translation:inFrench(model.fr,valueFr),
        pos,tags:[title,aim]});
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
  return {id,title,items:[...items.values()],groups};
}

export const packs = [
  pack('run','Course à pied',running),
  pack('feel','Émotions',feelings),
  pack('coffee','Au café',coffee),
];
