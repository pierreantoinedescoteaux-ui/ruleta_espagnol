// Original bilingual moves. A setting licenses openings, never an automatic
// return. A response may introduce a new subject, settle a request or end.
const pair=(es,fr)=>({es,fr});
const say=(es,fr,reply,translation,details={})=>({
  es,fr,reply:pair(reply,translation),alternatives:[],...details
});
const turn=(subject,aim,instruction,options,prompt)=>({subject,aim,instruction,options,prompt});
const goodbye=say('¡Que te vaya bien!','Bonne continuation !','¡Gracias, igualmente!','Merci, à toi aussi !',
  {alternatives:['¡Que te vaya muy bien!']});
const thanks=say('¡Muchas gracias!','Merci beaucoup !','¡Con gusto!','Avec plaisir !',{alternatives:['Gracias.']});
const pass=say('No, gracias.','Non, merci.','Está bien, no hay problema.','D’accord, pas de souci.',{decline:true,word:'no, gracias'});
const stayFriends=say('Prefiero que seamos amigos.','Je préfère qu’on reste amis.',
  'Claro, gracias por decírmelo.','Bien sûr, merci de me le dire.',{word:'prefiero que seamos amigos',decline:true});
const askOut=say('¿Te gustaría salir conmigo?','Tu aimerais sortir avec moi ?',
  'Sí, me encantaría. ¿Cuándo nos vemos?','Oui, avec plaisir. Quand est-ce qu’on se voit ?',
  {word:'¿Te gustaría salir conmigo?',accept:'date',next:'when'});
const postpone=say('Todavía no sé. ¿Y tú?','Je ne sais pas encore. Et toi ?',
  'Yo voy a hacer una caminata.','Moi, je vais faire une randonnée.',{next:'trail',min:2});

// A request only appears after a cue. The conversation can finish just as
// naturally with a refusal, or a request answered without negotiation.
const permission=(subject,instruction,options,prompt)=>({
  ...turn(subject,'Demander la permission',instruction,options,prompt),requires:subject
});
const route=say('Prefiero la ruta corta.','Je préfère l’itinéraire court.',
  'Perfecto, así nos queda tiempo para descansar.','Parfait, il nous restera du temps pour nous reposer.',
  {word:'la ruta corta',accept:'short',alternatives:['La ruta corta.']});
const waterfall=say('Quiero ir a la cascada.','Je veux aller à la cascade.',
  '¡Buena idea! El camino es muy bonito.','Bonne idée ! Le chemin est très joli.',
  {word:'la cascada',accept:'waterfall',alternatives:['A la cascada.','Me gustaría ir a la cascada.']});
const view=say('¿Ya conoces el sendero?','Tu connais déjà le sentier ?',
  'Sí, fui la semana pasada.','Oui, j’y suis allé la semaine dernière.',
  {word:'el sendero',next:'sighting',min:3,alternatives:['¿Conoces el sendero?']});
const hike=say('Voy a hacer una caminata. ¿Y tú?','Je vais faire une randonnée. Et toi ?',
  'Yo también. Voy con un grupo.','Moi aussi. J’y vais avec un groupe.',
  {word:'hacer una caminata',next:'join',mention:'group',alternatives:['Quiero hacer una caminata. ¿Y tú?']});
const introduce=say('Mucho gusto. ¿De dónde eres?','Enchanté. Tu viens d’où ?',
  'Soy de Cali.','Je viens de Cali.',{word:'¿De dónde eres?',next:'acquaintance',alternatives:['¿De dónde eres?']});
const pleased=say('Mucho gusto.','Enchanté.','¡Igualmente!','Moi de même !',{word:'mucho gusto',alternatives:['¡Mucho gusto en conocerte!']});
const plans=say('¿Qué planes tienes para el fin de semana?','Tu as prévu quoi ce week-end ?',
  'Voy a hacer una caminata.','Je vais faire une randonnée.',{next:'trail',min:2});
const weekend=pair('¿Qué vas a hacer este fin de semana?','Tu vas faire quoi ce week-end ?');

export const moves={
  training:turn('training','Parler de sa séance','Dis ce que tu travailles, avec ou sans question en retour.',[
    say('Hoy me toca pierna. ¿Y tú?','Aujourd’hui, je travaille les jambes. Et toi ?',
      'Yo voy a hacer espalda.','Moi, je vais travailler le dos.',
      {word:'¿y tú?',next:'routine',alternatives:['Hoy entreno piernas. ¿Y tú?','Entreno piernas. ¿Y tú?']}),
    say('Entreno piernas.','Je travaille les jambes.','¡Que te vaya bien!','Bonne séance !',
      {word:'entreno piernas',alternatives:['Hoy entreno piernas.','Hoy me toca pierna.']}),
    say('Voy a hacer press de banca.','Je vais faire du développé couché.',
      'Yo también. ¿Cuántas series vas a hacer?','Moi aussi. Tu vas faire combien de séries ?',
      {word:'el press de banca',mention:'press',next:'sets',min:2}),
  ],pair('¿Qué vas a entrenar hoy?','Tu vas travailler quoi aujourd’hui ?')),
  routine:turn('training','Prendre congé ou relancer','Souhaite une bonne séance ou demande une précision.',[
    goodbye,
    say('¿Entrenas aquí?','Tu t’entraînes ici ?','Sí, tres veces por semana.','Oui, trois fois par semaine.',
      {word:'¿Entrenas aquí?',next:'habit',alternatives:['¿Siempre entrenas aquí?']}),
    plans
  ]),
  habit:turn('training','Parler de ses habitudes','Parle de ton rythme ou termine la conversation.',[
    say('Yo también entreno tres veces por semana.','Moi aussi, je m’entraîne trois fois par semaine.',
      '¡Qué bien!','Super !',{word:'tres veces por semana'}),
    goodbye,plans
  ]),
  sets:{...turn('press','Organiser les séries','Indique le nombre de séries ou demande de l’aide.',[
    say('Dos series.','Deux séries.','Listo, yo hago tres.','D’accord, moi j’en fais trois.'),
    say('Tres. ¿Me ayudas con la última?','Trois. Tu m’aides pour la dernière ?',
      'Claro, cuenta conmigo.','Bien sûr, compte sur moi.',{accept:'help'})
  ]),requires:'press'},
  bench:turn('bench','Libérer un banc','Dis si tu as fini ou s’il te reste des séries.',[
    say('Sí, me faltan dos series.','Oui, il me reste deux séries.','¿Podemos alternar?','On peut alterner ?',
      {mention:'bench',next:'share',alternatives:['Me faltan dos series.']}),
    say('Ya terminé.','J’ai fini.','¡Gracias!','Merci !',{alternatives:['No, ya terminé.','Ya acabé.']}),
  ],pair('¿Estás usando este banco?','Tu utilises ce banc ?')),
  share:permission('bench','Accepte ou refuse de partager le banc.',[
    say('Claro, dale.','Bien sûr, vas-y.','¡Gracias!','Merci !',{accept:'alternate',alternatives:['Claro.','Sí, claro.']}),
    say('Prefiero terminar primero.','Je préfère finir d’abord.','Listo, espero.','D’accord, j’attends.',{decline:true})
  ]),
  seat:turn('seat','Vérifier une place','Demande si tu peux t’asseoir ou ranger tes bagages.',[
    say('¿Está libre este asiento?','Ce siège est libre ?','Sí, está libre.','Oui, il est libre.',
      {word:'el asiento',mention:'seat',next:'sit',alternatives:['¿Este asiento está libre?']}),
    say('¿Dónde puedo dejar el equipaje?','Où puis-je laisser mes bagages ?',
      'Arriba, por favor.','En haut, s’il vous plaît.',{word:'el equipaje',alternatives:['¿Dónde dejo el equipaje?']}),
  ],pair('Buenos días.','Bonjour.')),
  sit:permission('seat','Demande la permission ou remercie la personne.',[
    say('¿Me puedo sentar aquí?','Je peux m’asseoir ici ?','Claro, adelante.','Bien sûr, allez-y.',
      {accept:'sit',alternatives:['¿Puedo sentarme aquí?']}),thanks
  ]),
  order:{slot:'drink',starter:'Choisis une boisson.',...turn('order','Commander ou changer de sujet','Choisis une boisson ou parle du week-end.',[
    say('Todavía no sé. ¿Qué haces el sábado?','Je ne sais pas encore. Tu fais quoi samedi ?',
      'Voy a hacer una caminata.','Je vais faire une randonnée.',{defer:true,next:'trail',min:2}),
  ],pair('¿Qué se te antoja tomar?','Qu’est-ce que tu as envie de boire ?'))},
  resume:{slot:'drink',...turn('order','Reprendre la commande','Choisis une boisson.',[])},
  weekend:{starter:'Parle de tes projets.',...turn('weekend','Parler du week-end','Parle de tes projets ou retourne la question.',[
    hike,
    say('Voy a descansar.','Je vais me reposer.','¡Que descanses!','Repose-toi bien !'),
    postpone
  ],weekend)},
  trail:turn('hiking','Parler du sentier','Demande une précision ou souhaite une bonne randonnée.',[
    say('¿Qué sendero vas a tomar?','Tu prends quel sentier ?',
      'Voy por el sendero del río.','Je prends le sentier de la rivière.',{word:'el sendero',next:'landscape'}),
    say('¡Que disfrutes la caminata!','Bonne randonnée !','¡Gracias!','Merci !'),
    view,
  ]),
  landscape:turn('hiking','Poursuivre la discussion','Parle du paysage ou prends congé.',[
    say('¿Se ve la cascada desde ahí?','On voit la cascade de là ?',
      'Sí, se ve desde el puente.','Oui, on la voit depuis le pont.',{word:'la cascada'}),
    goodbye,view
  ]),
  route:{starter:'Choisis un itinéraire.',...turn('hiking','Choisir un itinéraire','Choisis un itinéraire ou demande un renseignement.',[
    route,waterfall,
    say('¿Cómo es la subida?','La montée est comment ?','Es larga. ¿Qué ruta prefieres?',
      'Elle est longue. Quel itinéraire préfères-tu ?',{word:'la subida',next:'adjust',min:2}),
    view
  ],pair('¿Vamos a la cascada o tomamos la ruta corta?','On va à la cascade ou on prend l’itinéraire court ?'))},
  adjust:turn('hiking','Adapter le trajet','Dis quel itinéraire tu préfères.',[route,waterfall]),
  group:turn('hiking','Rejoindre une randonnée','Demande à venir ou choisis de marcher de ton côté.',[
    say('¿Me puedo unir al grupo?','Je peux me joindre au groupe ?',
      'Claro. ¿Qué ruta prefieres?','Bien sûr. Quel itinéraire préfères-tu ?',
      {word:'¿Me puedo unir al grupo?',accept:'group',next:'adjust',alternatives:['¿Puedo unirme al grupo?']}),
    say('Hoy prefiero caminar por mi cuenta.','Aujourd’hui, je préfère marcher de mon côté.',
      '¡Que disfrutes el paseo!','Bonne balade !',{decline:true})
  ],pair('Nos queda un cupo para la caminata.','Il nous reste une place pour la randonnée.')),
  join:permission('group','Demande à rejoindre le groupe ou termine la conversation.',[
    say('¿Me puedo unir al grupo?','Je peux me joindre au groupe ?',
      'Claro, hay espacio.','Bien sûr, il y a de la place.',{word:'¿Me puedo unir al grupo?',accept:'group',
        next:'route',alternatives:['¿Puedo unirme al grupo?']}),goodbye
  ]),
  sighting:turn('hiking','Raconter une randonnée','Raconte un souvenir ou pose une question.',[
    say('La última vez vi un colibrí.','La dernière fois, j’ai vu un colibri.',
      '¡Qué suerte!','Quelle chance !',{word:'vi un colibrí',alternatives:['Vi un colibrí.']}),
    say('¿Qué viste?','Tu as vu quoi ?','Vi un tucán.','J’ai vu un toucan.',{next:'birds'})
  ]),
  birds:turn('wildlife','Parler des oiseaux','Raconte ce que tu as vu ou conclus.',[
    say('Yo vi un colibrí.','Moi, j’ai vu un colibri.','¡Qué bonito!','Comme c’est joli !',
      {word:'vi un colibrí',alternatives:['Vi un colibrí.']}),goodbye
  ]),
  meet:turn('meeting','Faire connaissance','Salue la personne ou demande d’où elle vient.',[
    introduce,pleased,
  ],pair('¡Hola! Soy Dani.','Salut ! Moi, c’est Dani.')),
  name:turn('meeting','Se présenter','Demande le prénom de la personne ou salue-la.',[
    say('¡Hola! ¿Cómo te llamas?','Salut ! Comment tu t’appelles ?',
      'Me llamo Dani.','Je m’appelle Dani.',{word:'¿Cómo te llamas?',next:'greet',alternatives:['¿Cómo te llamas?']}),
    pleased,
  ],pair('¡Hola!','Salut !')),
  greet:turn('meeting','Saluer','Salue Dani ou prends congé.',[pleased,{...introduce,min:2},goodbye]),
  acquaintance:turn('meeting','Échanger avec Dani','Réagis à la réponse de Dani ou prends congé.',[
    goodbye,
    say('Me encanta bailar salsa.','J’adore danser la salsa.','A mí también.','Moi aussi.',{word:'me encanta bailar',next:'interest',min:2}),
    plans,
    say('¡Qué bien! Yo soy de Bogotá.','Super ! Moi, je viens de Bogotá.','¡Qué linda ciudad!','Quelle belle ville !')
  ]),
  interest:turn('meeting','Parler d’une passion','Parle de salsa, propose une sortie ou prends congé.',[
    say('¿Dónde aprendiste a bailar?','Tu as appris à danser où ?','En una academia de Cali.',
      'Dans une école de danse à Cali.',{next:'friends'}),
    goodbye,
    {...askOut,min:3},
    say('Me gustaría conocerte mejor.','J’aimerais mieux te connaître.',
      'A mí también. ¿Te gustaría salir conmigo?','Moi aussi. Tu aimerais sortir avec moi ?',
      {next:'invitation',min:2})
  ]),
  friends:turn('meeting','Continuer comme amis','Parle du week-end ou prends congé.',[plans,goodbye]),
  offer:turn('invitation','Réagir à une marque d’intérêt','Propose une sortie ou décline.',[
    askOut,pass,stayFriends
  ],pair('Me gustas. Me gustaría volver a verte.','Tu me plais. J’aimerais te revoir.')),
  invitation:turn('invitation','Répondre à une invitation','Accepte, propose de rester amis ou refuse.',[
    stayFriends,
    say('Sí, me encantaría.','Oui, avec plaisir.','¿Cuándo nos vemos?','Quand est-ce qu’on se voit ?',
      {accept:'date',next:'when',alternatives:['Sí, claro.']}),pass
  ]),
  when:{...turn('invitation','Proposer un jour','Propose un jour ou renonce à la sortie.',[
    say('¿Qué tal el sábado?','Et samedi ?','Listo, nos vemos el sábado.','D’accord, on se voit samedi.',
      {accept:'el sábado',alternatives:['El sábado.']}),
    say('¿El domingo?','Dimanche ?','Perfecto, nos vemos el domingo.','Parfait, on se voit dimanche.',
      {accept:'el domingo',alternatives:['Mejor el domingo.']}),
    say('Lo siento, mejor otro día.','Désolé, plutôt une autre fois.','No hay problema.','Pas de souci.',{decline:true})
  ]),agreement:'date'}
};

// Offer this once after the partner answers, never over a pending question.
export const returns={
  order:say('Y para tomar…','Et comme boisson…','¿Qué vas a pedir?','Tu vas commander quoi ?',
    {next:'resume',resume:true,hint:'Tu peux aussi reprendre ta commande.'}),
};
