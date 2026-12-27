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
const wildlife = [
  ['el colibrí','le colibri','un colibrí','un colibri'],
  ['el tucán','le toucan','un tucán','un toucan'],
  ['el loro','le perroquet','un loro','un perroquet'],
  ['el cóndor','le condor','un cóndor','un condor'],
  ['el mono','le singe','un mono','un singe'],
  ['el perezoso','le paresseux','un perezoso','un paresseux'],
  ['la mariposa','le papillon','una mariposa','un papillon'],
];

export const roles = {
  // The conversation itself supplies the sentence, so these roles use
  // the catalog's authored cloze examples rather than infinitive frames.
  hiking:{
    title:'Préparer la randonnée',
    openings:['route','group','weekend'],side:'views',
    terms:[['la ruta corta','l’itinéraire court'],['la cascada','la cascade'],['el sendero','le sentier'],
      ['hacer una caminata','faire une randonnée'],['la subida','la montée'],
      ['¿Me puedo unir al grupo?','Je peux me joindre au groupe ?'],['vi un colibrí','j’ai vu un colibri']],
  },
  meeting:{
    title:'Faire connaissance',
    openings:['meet','name'],side:'neighborhood',
    // The dedicated invitation list has its own cue. Never infer romantic
    // interest merely because someone selected the broader introductions topic.
    narrow:{terms:['¿Te gustaría salir conmigo?','prefiero que seamos amigos','no, gracias'],openings:['offer']},
    terms:[['mucho gusto','enchanté'],['¿Cómo te llamas?','Comment tu t’appelles ?'],['¿De dónde eres?','Tu viens d’où ?'],
      ['me encanta bailar','j’adore danser'],['¿Te gustaría salir conmigo?','Tu aimerais sortir avec moi ?'],
      ['prefiero que seamos amigos','je préfère qu’on reste amis'],['no, gracias','non, merci']],
  },
  transit:{
    title:'Trouver son trajet',
    openings:['seat'],side:'neighborhood',tone:'polite',
    terms:[['el asiento','le siège'],['el equipaje','les bagages']],
  },
  introductions:{
    title:'Se présenter',
    terms:people.map(row=>row.slice(0,2)),
    surface:Object.fromEntries(people.map(row=>[row[0],row.slice(2,4)])),
    introduce:Object.fromEntries(people.map(row=>[row[0],row.slice(4)])),
    actions:[['presentar a','te présenter'],['invitar a','inviter']],
    // The learner is introducing their own relative, not inviting their
    // partner to introduce that same person back to them.
    sentenceFrames:[
      ['¿Te puedo @?', 'Je peux @ ?', '¡Claro que sí!', 'Bien sûr !'],
      ['Te quiero @.', 'Je veux @.', '¡Con mucho gusto!', 'Avec grand plaisir !'],
      ['¿Podemos @ también?', 'On peut aussi @ ?', 'Sí, hay espacio.', 'Oui, il y a de la place.'],
      ['Me gustaría @.', 'J’aimerais @.', '¡Qué buena idea!', 'Quelle bonne idée !'],
    ],
    followUps:[{
      terms:['el amigo','la amiga'],aim:'Raconter une rencontre',
      question:['¿Dónde se conocieron?', 'Où est-ce que vous vous êtes rencontrés ?'],
      instruction:'Raconte comment vous vous êtes connus.',
      options:[
        ['Nos conocimos en una clase de salsa.','On s’est rencontrés à un cours de salsa.','¡Qué buena forma de conocer gente!','C’est un bon moyen de faire des rencontres !'],
        ['En el trabajo, hace años.','Au travail, il y a des années.','¡Ya se conocen bien!','Vous vous connaissez déjà bien !'],
      ],
    },{
      terms:['la familia','la madre','el padre','la hermana','el hermano'],aim:'Parler de ses proches',
      question:['¿Se ven seguido?', 'Vous vous voyez souvent ?'],
      instruction:'Dis à quelle fréquence vous vous voyez.',
      options:[
        ['Almorzamos juntos los domingos.','On déjeune ensemble le dimanche.','¡Qué buena tradición!','Quelle belle tradition !'],
        ['No mucho, vivimos lejos.','Pas souvent, on habite loin.','Entonces hay que aprovechar la visita.','Alors, il faut profiter de cette visite.'],
      ],
    }],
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
  duration:{
    title:'Durée de l’entraînement',
    ...timeRole,
    opening:['¿Cuánto tiempo quieres entrenar?', 'Tu veux t’entraîner combien de temps ?', '¿Cuánto tiempo quiere entrenar?', 'Combien de temps voulez-vous vous entraîner ?'],
    advice:['¿Cuánto tiempo me recomiendas entrenar?', 'Tu me conseilles de m’entraîner combien de temps ?', '¿Cuánto tiempo me recomienda entrenar?', 'Combien de temps me conseillez-vous de m’entraîner ?'],
    followUps:[{
      terms:timeRole.terms.map(([es])=>es),aim:'Choisir une allure',
      question:['¿A qué ritmo empezamos?', 'À quelle allure on commence ?'],
      instruction:'Propose une allure de départ.',
      options:[
        ['Suave, para calentar.','Doucement, pour s’échauffer.','Luego podemos acelerar.','Ensuite, on pourra accélérer.'],
        ['A un ritmo constante.','À une allure régulière.','Bueno, sin cambiar de ritmo.','D’accord, on garde le même rythme.'],
      ],
    }],
  },
  sets:{
    title:'Choisir le nombre de séries',
    ...setsRole,
    opening:['¿Cuántas series quieres hacer?', 'Tu veux faire combien de séries ?', '¿Cuántas series quiere hacer?', 'Combien de séries voulez-vous faire ?'],
    advice:['¿Cuántas series me recomiendas?', 'Tu me conseilles combien de séries ?', '¿Cuántas series me recomienda?', 'Combien de séries me conseillez-vous ?'],
    followUps:[{
      terms:setsRole.terms.map(([es])=>es),aim:'Doser les répétitions',
      question:['¿Cuántas repeticiones por serie?', 'Combien de répétitions par série ?'],
      instruction:'Choisis le nombre de répétitions.',
      options:[
        ['Ocho por serie.','Huit par série.','Listo, yo cuento.','D’accord, je compte.'],
        ['Diez, con poco peso.','Dix, avec une charge légère.','Voy a buscar unas pesas pequeñas.','Je vais chercher de petits poids.'],
      ],
    }],
    alternative:['en el centro deportivo','au centre sportif'],
  },
  drink:{
    title:'Choisir une boisson',
    openings:['order','weekend'],
    terms:[['un tinto','un café noir'],['el jugo','le jus'],['el agua','l’eau'],
      ['un chocolate caliente','un chocolat chaud'],['un café con leche','un café au lait'],
      ['una limonada de coco','une limonade à la noix de coco'],['un jugo de maracuyá','un jus de fruit de la passion']],
    surface:{'el agua':['un vaso de agua','un verre d’eau'],'el jugo':['un jugo','un jus']},
    actions:[['pedir','commander'],['tomar','prendre']],
    followUps:[{
      terms:['un tinto','un café con leche','un chocolate caliente'],aim:'Préciser la commande',
      question:['¿Con azúcar o sin azúcar?', 'Avec ou sans sucre ?'],
      instruction:'Précise si tu veux du sucre.',
      options:[
        ['Sin azúcar, gracias.','Sans sucre, merci.','A mí también me gusta así.','Moi aussi, j’aime ça comme ça.'],
        ['Con un poquito de azúcar.','Avec un tout petit peu de sucre.','Hay azúcar en la mesa.','Il y a du sucre sur la table.'],
      ],
    },{
      terms:['el agua','el jugo','una limonada de coco','un jugo de maracuyá'],aim:'Choisir les glaçons',
      question:['¿Quieres hielo?', 'Tu veux des glaçons ?', '¿Le gustaría con hielo?', 'Vous voulez des glaçons ?'],
      instruction:'Précise si tu veux des glaçons.',
      options:[
        ['Con hielo, por favor.','Avec des glaçons, s’il vous plaît.','Con este calor, ¡qué buena idea!','Avec cette chaleur, quelle bonne idée !'],
        ['Sin hielo, gracias.','Sans glaçons, merci.','Listo, sin hielo.','D’accord, sans glaçons.'],
      ],
    }],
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
    title:'Sur la piste',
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
    title:'Observer les animaux',
    terms:wildlife.map(row=>row.slice(0,2)),
    surface:Object.fromEntries(wildlife.map(row=>[row[0],row.slice(2)])),
    opening:['¿Qué animal te gustaría ver?', 'Quel animal aimerais-tu voir ?', '¿Qué animal le gustaría ver?', 'Quel animal aimeriez-vous voir ?'],
    advice:['¿Qué animal me recomiendas buscar?', 'Tu me conseilles de chercher quel animal ?', '¿Qué animal me recomienda buscar?', 'Quel animal me conseillez-vous de chercher ?'],
    followUps:[{
      terms:wildlife.map(([es])=>es),afterActions:['fotografiar'],aim:'Préparer une photo',
      question:['¿Con qué vas a tomar la foto?', 'Tu vas prendre la photo avec quoi ?', '¿Con qué va a tomar la foto?', 'Avec quoi allez-vous prendre la photo ?'],
      instruction:'Choisis ton matériel.',
      options:[
        ['Con mi celular.','Avec mon téléphone.','Mejor sin flash.','C’est mieux sans flash.'],
        ['Con la cámara.','Avec l’appareil photo.','Así podemos usar el zoom.','Comme ça, on peut utiliser le zoom.'],
      ],
    },{
      terms:wildlife.map(([es])=>es),afterActions:['observar'],aim:'Observer à distance',
      question:['¿Llevamos binoculares?', 'On emporte des jumelles ?'],
      instruction:'Dis si vous en avez besoin.',
      options:[
        ['Sí, para ver mejor.','Oui, pour mieux voir.','Yo llevo los míos.','J’apporte les miennes.'],
        ['No, podemos mirar desde el sendero.','Non, on peut regarder depuis le sentier.','Sí, con calma y en silencio.','Oui, tranquillement et en silence.'],
      ],
    }],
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
    title:'Partager la salle',
    openings:['training','bench'],
    cues:[['¿y tú?','et toi ?'],['entreno piernas','je travaille les jambes'],
      ['¿Entrenas aquí?','Tu t’entraînes ici ?'],['tres veces por semana','trois fois par semaine']],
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
  'theme-15':['transit'],
  'theme-29':['hiking'],
  'theme-30':['meeting'],
  'theme-28':['introductions'],
  'theme-26':['duration'],
  'theme-27':['sets'],
  'theme-18':['equipment'],
  'theme-17':['drink'],
  coffee:['drink'],
  'theme-16':['steps'],
  'theme-21':['wildlife'],
};
