import { setsRole } from './quantities.js';
import { timeRole, timeDetour } from './time-data.js';
// Bilingual content, never branching code. The same roles can serve many
// subjects. Nouns must fit both infinitives, including articles in both languages.
// Exact senses plus learner, peer and polite partner perspectives.
// The French possessive depends on the following sound as well as gender.
const people = [
  ['el amigo','l’ami','mi amigo','mon ami','tu amigo','ton ami','su amigo','votre ami'],
  ['la amiga','l’amie','mi amiga','mon amie','tu amiga','ton amie','su amiga','votre amie'],
  ['la familia','la famille','mi familia','ma famille','tu familia','ta famille','su familia','votre famille'],
  ['la madre','la mère','mi madre','ma mère','tu madre','ta mère','su madre','votre mère'],
  ['el padre','le père','mi padre','mon père','tu padre','ton père','su padre','votre père'],
  ['la hermana','la sœur','mi hermana','ma sœur','tu hermana','ta sœur','su hermana','votre sœur'],
  ['el hermano','le frère','mi hermano','mon frère','tu hermano','ton frère','su hermano','votre frère'],
];
export const roles = {
  introductions:{
    terms:people.map(row=>row.slice(0,2)),
    surface:Object.fromEntries(people.map(row=>[row[0],row.slice(2,4)])),
    introduce:Object.fromEntries(people.map(row=>[row[0],row.slice(4)])),
    actions:[['invitar a','inviter'],['saludar a','saluer']],
    outing:['tomar un café','prendre un café'],
    place:['en el parque','au parc'],
    alternative:['en la cafetería del barrio','au café du quartier'],
    blocked:['Está lloviendo mucho.','Il pleut beaucoup.'],
    reason:[
      ['Nos encanta bailar.','On adore danser.','A mí también, sobre todo la salsa.','Moi aussi, surtout la salsa.'],
      ['Salimos a correr.','On va courir.','¡Qué bien! Yo también corro.','Super ! Moi aussi, je cours.'],
      ['Nos gusta pasear.','On aime se promener.','Hay un parque muy bonito cerca.','Il y a un très joli parc tout près.'],
    ],
    side:'neighborhood',conflict:['A esa hora suele llover.','Il pleut souvent à cette heure-là.'],
    formal:['¿Es de aquí?', 'Vous êtes du coin ?'],
    question:['¿Eres de aquí?', 'Tu es du coin ?', 'Soy de Cali, pero vivo aquí desde hace años.', 'Je viens de Cali, mais j’habite ici depuis des années.'],
  },
  duration:timeRole,
  sets:setsRole,
  drink:{
    terms:[['un tinto','un café noir'],['el jugo','le jus'],['el agua','l’eau'],
      ['un chocolate caliente','un chocolat chaud'],['un café con leche','un café au lait'],
      ['una limonada de coco','une limonade à la noix de coco'],['un jugo de maracuyá','un jus de fruit de la passion']],
    surface:{'el agua':['un vaso de agua','un verre d’eau'],'el jugo':['un jugo','un jus']},
    actions:[['pedir','commander'],['tomar','prendre']],
    opening:['¿Qué se te antoja tomar?', 'Tu as envie de boire quoi ?', '¿Qué le gustaría tomar?', 'Que voulez-vous boire ?'],
    advice:['¿Qué me recomiendas tomar?', 'Tu me conseilles de boire quoi ?', '¿Qué me recomienda tomar?', 'Que me conseillez-vous de boire ?'],
    outing:['tomar algo','prendre un verre'],
    place:['en la terraza','sur la terrasse'],
    alternative:['junto a la ventana','près de la fenêtre'],
    blocked:['La terraza está llena.','La terrasse est pleine.'],
    reason:[
      ['Tengo mucha sed.','J’ai très soif.','Yo también, sobre todo después de caminar tanto.','Moi aussi, surtout après avoir autant marché.'],
      ['Me gusta mucho.','J’aime beaucoup ça.','A mí también.','Moi aussi.'],
    ],
    side:'snack',conflict:['A esa hora suele haber fila.','Il y a souvent la queue à cette heure-là.'],
    formal:['¿Qué pide normalmente?', 'Que commandez-vous d’habitude ?'],
    question:['¿Qué sueles pedir?', 'Tu commandes quoi d’habitude ?', 'Casi siempre pido un tinto.', 'Je commande presque toujours un café noir.'],
  },
  steps:{
    terms:[['el paso básico','le pas de base'],['la vuelta','le tour sur soi-même'],['el ritmo','le rythme']],
    actions:{
      'el paso básico':[['practicar','travailler'],['repasar','revoir']],
      'la vuelta':[['practicar','travailler'],['aprender a hacer','apprendre à faire']],
      'el ritmo':[['marcar','marquer'],['aprender a seguir','apprendre à suivre']],
    },
    followUps:[{
      terms:['el paso básico','la vuelta','el ritmo'],
      aim:'Choisir un accompagnement',question:['¿Ponemos música?','On met de la musique ?'],
      instruction:'Choisis comment répéter.',
      options:[
        ['Sí, una canción lenta.','Oui, une chanson lente.','Tengo una salsa perfecta para eso.','J’ai une salsa parfaite pour ça.'],
        ['Primero sin música.','D’abord sans musique.','De acuerdo, yo marco el ritmo.','D’accord, je marque le rythme.'],
      ],
    }],
    opening:['¿Qué quieres practicar hoy?', 'Tu veux travailler quoi aujourd’hui ?', '¿Qué le gustaría practicar hoy?', 'Que voulez-vous travailler aujourd’hui ?'],
    advice:['¿Por dónde me recomiendas empezar?', 'Tu me conseilles de commencer par quoi ?', '¿Por dónde me recomienda empezar?', 'Par quoi me conseillez-vous de commencer ?'],
    outing:['bailar','danser'],
    place:['en la academia','à l’école de danse'],
    alternative:['en el parque','au parc'],
    blocked:['La academia está cerrada.','L’école de danse est fermée.'],
    reason:[
      ['Quiero bailar con más confianza.','Je veux danser avec plus d’assurance.','Podemos practicar juntos.','On peut s’entraîner ensemble.'],
      ['Me cuesta un poco.','J’ai un peu de mal.','Vamos despacio.','On y va doucement.'],
    ],
    side:'music',conflict:['A esa hora hay clase.','Il y a cours à cette heure-là.'],
    formal:['¿Desde cuándo baila?', 'Vous dansez depuis quand ?'],
    question:['¿Desde cuándo bailas?', 'Tu danses depuis quand ?', 'Empecé hace dos años.', 'J’ai commencé il y a deux ans.'],
  },
  wildlife:{
    terms:[['el colibrí','le colibri'],['el tucán','le toucan'],['el loro','le perroquet'],['el cóndor','le condor'],['el mono','le singe'],['el perezoso','le paresseux'],['la mariposa','le papillon']],
    actions:[['fotografiar','photographier'],['observar','observer']],
    outing:['hacer una visita guiada','faire une visite guidée'],
    place:['en el parque','au parc'],
    alternative:['en la reserva','dans la réserve'],
    blocked:['El parque está cerrado.','Le parc est fermé.'],
    reason:[
      ['Me encanta la naturaleza.','J’adore la nature.','A mí también.','Moi aussi.'],
      ['Quiero aprender más.','Je veux en apprendre davantage.','Conozco a una guía excelente.','Je connais une excellente guide.'],
    ],
    side:'views',conflict:['A esa hora suelen llegar muchos turistas.','Beaucoup de touristes arrivent à cette heure-là.'],
    formal:['¿Le gusta caminar?', 'Vous aimez marcher ?'],
    question:['¿Te gusta caminar?', 'Tu aimes marcher ?', 'Sí, sobre todo por el bosque.', 'Oui, surtout en forêt.'],
  },
  equipment: {
    terms:[['la máquina','la machine'],['las pesas','les poids'],['la caminadora','le tapis de course'],['la mancuerna','l’haltère'],
      ['el press de banca','le développé couché'],['las aperturas en máquina','les écartés à la machine'],
      ['las sentadillas','les squats'],['el peso muerto','le soulevé de terre'],['las flexiones','les pompes']],
    // The citation form keeps its article. A movement after « hacer » usually drops it.
    surface:{
      'el press de banca':['press de banca','du développé couché'],
      'las aperturas en máquina':['aperturas en máquina','des écartés à la machine'],
      'las sentadillas':['sentadillas','des squats'],
      'el peso muerto':['peso muerto','du soulevé de terre'],
      'las flexiones':['flexiones','des pompes'],
    },
    actions:{
      'la máquina':[['hacer extensiones de piernas en','faire des extensions de jambes à'],['trabajar el pecho en','travailler les pectoraux à']],
      'las pesas':[['trabajar los brazos con','travailler les bras avec'],['hacer sentadillas con','faire des squats avec']],
      'la caminadora':[['correr en','courir sur'],['caminar en','marcher sur']],
      'la mancuerna':[['hacer remo con','faire du tirage avec'],['hacer sentadillas con','faire des squats avec']],
      'el press de banca':[['hacer','faire'],['hacer tres series de','faire trois séries de','développé couché']],
      'las aperturas en máquina':[['hacer','faire'],['hacer dos series de','faire deux séries d’','écartés à la machine']],
      'las sentadillas':[['hacer','faire'],['hacer diez','faire dix','squats']],
      'el peso muerto':[['hacer','faire'],['hacer dos series de','faire deux séries de','soulevé de terre']],
      'las flexiones':[['hacer','faire'],['hacer diez','faire dix','pompes']],
    },
    followUps:[{
      terms:['la máquina','las pesas','la mancuerna','el press de banca','las aperturas en máquina','las sentadillas','el peso muerto','las flexiones'],
      // When the proposal already includes a set or rep count, move on.
      afterActions:['hacer extensiones de piernas en','trabajar el pecho en','trabajar los brazos con','hacer sentadillas con','hacer remo con','hacer'],
      aim:'Organiser les séries',question:['¿Cuántas series hacemos?', 'On fait combien de séries ?'],
      instruction:'Propose un nombre de séries et de répétitions.',
      options:[
        ['Dos series de diez.','Deux séries de dix.','Listo, yo cuento las repeticiones.','D’accord, je compte les répétitions.'],
        ['Tres series de ocho.','Trois séries de huit.','Bueno, con un descanso entre series.','D’accord, avec une pause entre les séries.'],
      ],
    },{
      terms:['la caminadora'],
      aim:'Choisir une durée',question:['¿Cuánto tiempo le dedicamos?', 'On y consacre combien de temps ?'],
      instruction:'Propose une durée.',
      options:[
        ['Diez minutos para calentar.','Dix minutes pour s’échauffer.','Luego podemos hacer pesas.','Ensuite, on peut faire de la musculation.'],
        ['Media hora a paso suave.','Une demi-heure à une allure tranquille.','Perfecto, sin afán.','Parfait, on prend notre temps.'],
      ],
    }],
    opening:['¿Con qué ejercicio quieres empezar?', 'Tu veux commencer par quel exercice ?', '¿Con qué ejercicio le gustaría empezar?', 'Par quel exercice voulez-vous commencer ?'],
    advice:['¿Qué ejercicio me recomiendas?', 'Quel exercice tu me conseilles ?', '¿Qué ejercicio me recomienda?', 'Quel exercice me conseillez-vous ?'],
    outing:['entrenar','s’entraîner'],
    place:['en el gimnasio','à la salle'],
    alternative:['en el centro deportivo','au centre sportif'],
    blocked:['El gimnasio está cerrado.','La salle est fermée.'],
    reason:[
      ['Quiero ponerme en forma.','Je veux me remettre en forme.','Podemos empezar con una rutina corta.','On peut commencer par une courte séance.'],
      ['Quiero volver a entrenar.','Je veux reprendre le sport.','Podemos ir poco a poco.','On peut y aller progressivement.'],
    ],
    side:'body', conflict:['A esa hora hay mucha gente.','À cette heure-là, il y a beaucoup de monde.'],
    formal:['¿Qué grupo muscular entrena hoy?', 'Quel groupe musculaire travaillez-vous aujourd’hui ?'],
    question:['¿Qué entrenas hoy?','Tu travailles quoi aujourd’hui ?','Hoy me toca entrenar piernas.','Aujourd’hui, je travaille les jambes.'],
  },
};

export const diversions = {
  route:timeDetour,
  neighborhood:{
    prompt:['¿Qué quieren conocer por aquí?','Qu’est-ce que vous voulez découvrir par ici ?'],
    formal:['¿Qué les gustaría conocer por aquí?','Qu’aimeriez-vous découvrir par ici ?'],
    frame:['Queremos conocer @.','On veut découvrir @.'],
    choices:[
      ['el barrio','le quartier','Hay unos murales preciosos.','Il y a de magnifiques fresques.'],
      ['la ciudad','la ville','El centro histórico vale la pena.','Le centre historique vaut le détour.'],
      ['el parque','le parc','Hay un sendero junto al río.','Il y a un sentier le long de la rivière.'],
    ],
  },
  snack:{
    prompt:['¿Y qué te gustaría comer?','Et tu aimerais manger quoi ?'],
    formal:['¿Y qué le gustaría comer?','Et que voudriez-vous manger ?'],
    frame:['Me gustaría comer @.','J’aimerais manger @.'],
    choices:[
      ['un pan de queso','un pain au fromage','Aquí lo sirven caliente.','Ici, on le sert chaud.'],
      ['una porción de torta','une part de gâteau','La torta de chocolate es muy buena.','Le gâteau au chocolat est très bon.'],
      ['una galleta','un biscuit','Hacen las galletas aquí mismo.','Ils font les biscuits sur place.'],
    ],
  },
  music:{
    prompt:['¿Qué más te gusta bailar?','Qu’est-ce que tu aimes danser d’autre ?'],
    formal:['¿Qué más le gusta bailar?','Qu’aimez-vous danser d’autre ?'],
    frame:['Me gusta bailar @.','J’aime danser @.'],
    choices:[
      ['la cumbia','la cumbia','¡Como en el carnaval!','Comme au carnaval !'],
      ['la bachata','la bachata','Me gusta ese ritmo.','J’aime ce rythme.'],
      ['el merengue','le merengue','¡Eso sí que da energía!','Ça, ça donne de l’énergie !'],
    ],
  },
  views:{
    prompt:['¿Qué paisaje quieres ver?','Quel paysage veux-tu voir ?'],
    formal:['¿Qué paisaje quiere ver?', 'Quel paysage voulez-vous voir ?'],
    frame:['Quiero ver @.','Je veux voir @.'],
    choices:[
      ['el bosque','la forêt','Hay un sendero entre los árboles.','Il y a un sentier entre les arbres.'],
      ['el río','la rivière','Se ve desde el puente.','On la voit depuis le pont.'],
      ['la cascada','la cascade','Se oye desde lejos.','On l’entend de loin.'],
    ],
  },
  body:{
    formal:['Por cierto, ¿qué parte del cuerpo prefiere no forzar?', 'Au fait, quelle partie du corps préférez-vous ménager ?'],
    prompt:['Por cierto, ¿qué parte del cuerpo prefieres no forzar?','Au fait, quelle partie du corps préfères-tu ménager ?'],
    frame:['Prefiero no forzar @.','Je préfère ménager @.'],
    // Each supporting sense is checked against the catalog. It is never
    // graded as the main subject, even if its category overlaps.
    choices:[
      ['la rodilla','le genou','Entonces, mejor sin saltos.','Alors, évitons les sauts.'],
      ['la espalda','le dos','Cuidemos la postura.','Faisons attention à notre posture.'],
      ['el hombro','l’épaule','Evitemos levantar peso por encima de la cabeza.','Évitons de soulever des poids au-dessus de la tête.'],
    ]
  },
};

// Pin reviewed matches to a sense, so a homonym in another context can't
// silently change an exercise. Only the listed bindings are live.
export const bindings = {
  'theme-28':['introductions'],
  'theme-26':['duration'],
  'theme-27':['sets'],
  'theme-18':['equipment'],
  'theme-17':['drink'],
  coffee:['drink'],
  'theme-16':['steps'],
  'theme-21':['wildlife'],
};
