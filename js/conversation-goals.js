// A speaker can ask for just one missing fact. Each reviewed meaning carries
// its own answer, so asking for a place can never get the time in response.
// The shared scenario engine persists just the draw and branch indices.
import { sources } from './connections.js';
import { grammar as g, line as l } from './exchange.js';

function pool(pack,rows){
  const {items}=sources.find(s=>s.id===pack).group;
  return rows.map(([es,fr,label,reply,question])=>{
    const source=items.find(c=>c.es===es && c.fr===fr);
    if(!source)throw Error('Unknown conversation meaning '+pack+' / '+es+' / '+fr);
    return {es,fr,key:es,source,label,reply,question};
  });
}

const step=(prompt,cue,grammar,answers,reactions)=>({
  prompts:Array.isArray(prompt)?prompt:[prompt],cue,grammar,answers:[answers],reactions
});
const prompts=(...pairs)=>pairs.map(([es,fr])=>l(es,fr));
const upper=s=>s[0].toUpperCase()+s.slice(1);
const both=(es,fr,...aliases)=>['{x}','{x2}'].map(key=>
  l(...[es,fr,...aliases].map(s=>s.replaceAll('@',key))));

// Keep the original catalog wording on the slot for lookups and weighting.
// The French cue can be shorter or use a phrase that fits the sentence.
function series(pack,settings,recipes){
  const wordings=settings.map((setting,i)=>facts=>{
    Object.assign(facts,setting);
    for(const k of ['x','x2']){
      const {es,label,reply,question,source}=facts[k];
      facts[k]=l(es,label);
      if(setting.guest){
        const adj=setting.guest.es==='Luis' ? label : ({joyeux:'joyeuse',intelligent:'intelligente'}[label] || label);
        facts[k+'Guest']=l(es,adj);
      }
      if(!question)facts[k+'Reply']=reply;
      else{
        // Keep the date, name or place aligned in the answer, the later
        // misunderstanding and the correction. Rotate on the next draw.
        const forms=es==='adónde'?['a dónde','para dónde']:es==='cuándo'?['qué día']:[];
        facts[k].otherForms=forms;
        const detail=reply[i];
        facts[k+'Reply']=l(upper(detail.es)+'.',upper(detail.fr)+'.');
        facts[k+'Extra']=detail;
        facts[k+'Wrong']=reply[(i+1)%reply.length];
        // A paraphrase can make the same decision. Only the actual
        // canonical wording earns a hit for that interrogative.
        facts[k+'Ask']={...l(upper(es),question),otherForms:forms.map(upper),
          binding:{source,form:es,forms}};
      }
    }
  });
  const scenarios=recipes.map(([task,title,level,x,opening,...rest])=>{
    const first={...opening,select:{answer:['xReply','x2Reply']}};
    if(x[0].question){
      first.select.detail=['xExtra','x2Extra'];
      first.select.wrong=['xWrong','x2Wrong'];
    }
    return {id:pack+'-task-'+task,title,level,task,focusSlot:'x',exactFocus:true,slots:{x},wordings,
      steps:[first,...rest]};
  });
  return {pack,scenarios};
}

// A request earns one answer, not both. These are also usable after a
// learner proposes a change elsewhere, without forcing a second greeting.
const whenWhere=step(
  l('¿Qué te falta por saber?','Quelle information te manque ?'),
  'Demande l’heure ou le lieu du rendez-vous.',g('ver',3),
  [l('¿A qué hora nos vemos?','On se voit à quelle heure ?','¿A qué hora?','¿A qué hora quedamos?'),
   l('¿Dónde nos vemos?','On se voit où ?','¿Dónde?','¿Dónde quedamos?')],
  [l('A las siete.','À sept heures.'),l('En la entrada del parque.','À l’entrée du parc.')]);
const commit=step(
  l('¿Cuento contigo?','Je peux compter sur toi ?'),
  'Confirme ta présence ou dis que tu ne peux pas venir.',g('poder',0),
  [l('Sí, puedo ir.','Oui, je peux venir.','Sí.','Claro.','Cuenta conmigo.','Sí, voy.','Voy.'),
   l('No puedo ir.','Je ne peux pas venir.','No.','No puedo.','Esta vez no puedo.')],
  [l('¡Nos vemos!','À bientôt !'),l('Bueno, será para la próxima.','D’accord, ce sera pour la prochaine fois.')]);
const inform=step(
  l('¿Quién les avisa a los demás?','Qui prévient les autres ?'),
  'Propose d’écrire au groupe ou demande à ton amie de le faire.',g('escribir',0),
  [l('Yo les escribo ahora.','Je leur écris maintenant.','Yo.','Les escribo yo.','Yo les aviso.'),
   l('¿Les puedes escribir tú?','Tu peux leur écrire, toi ?','Tú, por favor.','¿Puedes avisarles tú?')],
  [l('Perfecto, gracias.','Parfait, merci.'),l('Claro, yo les aviso.','Bien sûr, je les préviens.')]);
const schedule=step(
  l('¿Quieres que hagamos algo otro día?','Tu veux qu’on fasse quelque chose ensemble un autre jour ?'),
  'Propose de prendre un café ou d’aller marcher.',g('poder',3,'cond'),
  [l('Podríamos tomar un café.','On pourrait prendre un café.','¿Tomamos un café?','¿Un café?'),
   l('Podríamos salir a caminar.','On pourrait aller marcher.','¿Vamos a caminar?','¿Salimos a caminar?')],
  [l('Conozco un café muy bueno.','Je connais un très bon café.'),
   l('Hay un parque precioso cerca de aquí.','Il y a un très beau parc tout près.')]);
const contact=step(
  l('¿Cómo seguimos en contacto?','Comment est-ce qu’on garde le contact ?'),
  'Demande son numéro ou propose de donner le tien.',g('dar',1),
  [l('¿Me das tu número?','Tu me donnes ton numéro ?','¿Cuál es tu número?','¿Me puedes dar tu número?'),
   l('Te doy mi número.','Je te donne mon numéro.','Te paso mi número.')],
  [l('Claro, te lo doy.','Bien sûr, je te le donne.'),l('Listo, dime.','D’accord, je t’écoute.')]);

const weather='theme-35';
const risks=pool(weather,[
  ['la lluvia','la pluie','la pluie',l('Podemos esperar a que deje de llover.','On peut attendre que la pluie s’arrête.')],
  ['el sol','le soleil','le soleil',l('Hay un camino con sombra.','Il y a un chemin à l’ombre.')],
  ['el viento','le vent','le vent',l('Entre los árboles hay menos viento.','Il y a moins de vent entre les arbres.')],
  ['la niebla','le brouillard','le brouillard',l('En una hora se va a ver mejor.','On verra mieux dans une heure.')],
  ['la tormenta','l’orage','l’orage',l('Esperemos a que pase.','Attendons que ça passe.')],
]);
const skies=pool(weather,[
  ['hace calor','il fait chaud','il fait chaud',l('Voy a llevar agua.','Je vais apporter de l’eau.')],
  ['hace frío','il fait froid','il fait froid',l('Entonces llevo una chaqueta.','Alors je prends une veste.')],
  ['hace sol','il y a du soleil','il y a du soleil',l('Voy a buscar mis gafas de sol.','Je vais chercher mes lunettes de soleil.')],
  ['hace viento','il y a du vent','il y a du vent',l('Mejor dejo la gorra en casa.','Je ferais mieux de laisser ma casquette chez moi.')],
  ['está nublado','le temps est couvert','le temps est couvert',l('Llevo el paraguas por si acaso.','Je prends le parapluie au cas où.')]
]);
const worry=step(prompts(
  ['Antes de {activity}, ¿qué te preocupa del clima?','Avant de {activity}, qu’est-ce qui t’inquiète côté météo ?'],
  ['Queremos {activity}. ¿Qué te preocupa del tiempo?','On veut {activity}. Qu’est-ce qui t’inquiète côté météo ?'],
  ['Para {activity}, ¿qué te preocupa hoy?','Pour {activity}, qu’est-ce qui t’inquiète aujourd’hui ?']),
  'Dis ce qui t’inquiète · {x} ou {x2}.',g('preocupar',2),
  both('Me preocupa @.','Ce qui m’inquiète, c’est @.','Lo que me preocupa es @.','@.'));
const report=step(prompts(
  ['Voy para {city}. ¿Qué tiempo hace allá?','Je pars pour {city}. Quel temps fait-il là-bas ?'],
  ['¿Qué tal el clima hoy en {city}?','Quel temps fait-il aujourd’hui à {city} ?'],
  ['Antes de salir, cuéntame cómo está el tiempo en {city}.','Avant de partir, dis-moi quel temps il fait à {city}.']),
  'Donne la météo · {x} ou {x2}.',g('hacer',2),
  both('Aquí @.','Ici, @.','@.','Veo que @.','Hoy @.','En {city} @.'));
const decide=step(
  l('{answer} ¿Qué prefieres?','{answer} Qu’est-ce que tu préfères ?'),
  'Garde le programme en prenant cette précaution ou reporte à demain.',g('preferir',0),
  [l('Prefiero hacer eso.','Je préfère faire ça.','Hagamos eso.','Buena idea.','Me parece bien.'),
   l('Prefiero dejarlo para mañana.','Je préfère remettre ça à demain.','Mejor mañana.','Mañana.')],
  [l('Listo, así lo hacemos.','D’accord, on fait comme ça.'),l('Bueno, cambiamos de día.','Bon, on change de jour.')]);
const arrival=step(
  l('{answer} ¿Me esperas adentro o afuera?','{answer} Tu m’attends à l’intérieur ou dehors ?'),
  'Dis si tu attends dans le café ou devant.',g('esperar',0),
  [l('Te espero en el café.','Je t’attends dans le café.','Adentro.','Dentro.','Te espero adentro.','Te espero dentro.','En el café.','Dentro del café.'),
   l('Te espero afuera, frente al café.','Je t’attends dehors, devant le café.','Afuera.','Te espero afuera.','Te espero fuera.','Fuera.','Frente al café.','Delante del café.')],
  [l('Entro a buscarte.','J’entre te chercher.'),l('Te busco en la calle.','Je te cherche dans la rue.')]);
const late=step(
  l('El bus viene con retraso. ¿Cuánto tiempo puedes esperar?','Le bus a du retard. Combien de temps peux-tu attendre ?'),
  'Indique le temps dont tu disposes, dix minutes ou une demi-heure.',g('poder',0),
  [l('Puedo esperar diez minutos.','Je peux attendre dix minutes.','Diez minutos.','Tengo diez minutos.'),
   l('Puedo esperar media hora.','Je peux attendre une demi-heure.','Media hora.','Treinta minutos.','Puedo esperar treinta minutos.')],
  [l('En diez minutos llego.','J’arrive dans dix minutes.'),l('Perfecto, con media hora me alcanza.','Parfait, une demi-heure me suffit.')]);
const previous=step(
  l('¿Qué pasó la última vez que hizo mal tiempo?','Que s’est-il passé la dernière fois qu’il a fait mauvais ?'),
  'Raconte si tu as pu sortir ou si tu as dû rester chez toi.',g('poder',0,'pret'),
  [l('Pude salir cuando dejó de llover.','J’ai pu sortir quand la pluie s’est arrêtée.','Salí cuando dejó de llover.'),
   l('No pude salir y tuve que quedarme en casa.','Je n’ai pas pu sortir et j’ai dû rester chez moi.','Tuve que quedarme en casa.','Me quedé en casa.')],
  [l('Al menos pudiste salir.','Au moins, tu as pu sortir.'),l('Qué lástima.','Quel dommage.')]);
const shelter=step(
  l('¿Y si empieza a llover durante la salida?','Et s’il se met à pleuvoir en chemin ?'),
  'Propose de s’abriter au musée ou de rentrer en taxi.',g('poder',3,'cond'),
  [l('Podríamos entrar al museo.','On pourrait entrer au musée.','Entremos al museo.','¿Vamos al museo?'),
   l('Podríamos volver en taxi.','On pourrait rentrer en taxi.','Volvamos en taxi.','Tomemos un taxi.')],
  [l('Voy a mirar el horario del museo.','Je vais vérifier les horaires du musée.'),l('Yo pido el taxi.','Je commande le taxi.')]);
const weatherGoals=series(weather,[
  {city:l('Cali','Cali'),activity:l('salir a correr','aller courir')},
  {city:l('Bogotá','Bogotá'),activity:l('ir al parque','aller au parc')},
  {city:l('Medellín','Medellín'),activity:l('caminar por el centro','marcher dans le centre')}
],[
  ['forecast','Aider un ami à préparer sa visite',1,skies,report,arrival],
  ['caution','Décider de sortir ou de reporter',1,risks,worry,decide],
  ['late','Attendre un ami en retard',2,skies,report,arrival,late,inform],
  ['move','Réorganiser la sortie du groupe',2,risks,worry,decide,whenWhere,inform],
  ['shelter','Prévoir un abri à l’arrivée',3,skies,report,arrival,late,previous,shelter],
  ['change','Anticiper un changement de temps',3,risks,worry,decide,previous,shelter,inform]
]);

const introductions='theme-42';
// The same surface works for both genders. A character card supplies the
// name for this scene without asking the learner to save a real name.
const traits=pool(introductions,[
  ['sociable','sociable','sociable',l('Aquí vas a conocer a mucha gente.','Tu vas faire plein de rencontres ici.')],
  ['alegre','joyeux','joyeux',l('¡Qué buena energía!','Quelle bonne énergie !')],
  ['amable','gentil, aimable','aimable',l('¡Qué bien!','Super !')],
  ['inteligente','intelligent','intelligent',l('Entonces te van a gustar los juegos de preguntas.','Alors les jeux de questions vont te plaire.')]
]);
const meet=step(prompts(
  ['Hola, soy {host}. ¿Cómo te llamas? ¿Cómo eres?','Salut, moi c’est {host}. Comment tu t’appelles ? Comment es-tu ?'],
  ['Soy {host}. ¿Te presentas con tu nombre y una cualidad?','Moi c’est {host}. Tu te présentes avec ton prénom et une qualité ?'],
  ['Mucho gusto, me llamo {host}. ¿Y tú? Cuéntame algo de ti.','Bonjour, je m’appelle {host}. Et toi ? Parle-moi un peu de toi.']),
  'Tu joues le rôle de {guest}. Donne ton prénom et un trait · {xGuest} ou {x2Guest}.',g('ser',0),
  ['{xGuest}','{x2Guest}'].map(k=>l('Me llamo {guest} y soy '+k+'.','Je m’appelle {guest} et je suis '+k+'.',
    'Soy {guest} y soy '+k+'.','Me llamo {guest}. Soy '+k+'.','Soy {guest}. Soy '+k+'.','Hola, me llamo {guest} y soy '+k+'.')));
const friend=step(prompts(
  ['¿Quién es {friend}? ¿Cómo es?','Qui est {friend} ? Comment est-il ?'],
  ['Veo a {friend} en la lista. ¿Lo conoces? ¿Cómo es?','Je vois {friend} sur la liste. Tu le connais ? Comment est-il ?'],
  ['No conozco a {friend}. ¿Qué relación tienes con él y cómo es?','Je ne connais pas {friend}. Quel est ton lien avec lui et comment est-il ?']),
  'Présente ton ami {friend} · {x} ou {x2}.',g('ser',2),
  both('Es un amigo muy @.','C’est un ami très @.',
    '{friend} es mi amigo y es @.','{friend} es un amigo muy @.','Es mi amigo y es @.','Es mi amigo y es muy @.','Es un amigo @.'));
const askBack=step(
  l('{answer} ¿Quieres saber algo de mí?','{answer} Tu veux savoir quelque chose sur moi ?'),
  'Demande d’où vient ton interlocuteur ou où il habite.',g('ser',1),
  [l('¿De dónde eres?','Tu viens d’où ?','¿Y tú, de dónde eres?','¿De dónde eres tú?'),
   l('¿Dónde vives?','Où habites-tu ?','¿Y tú, dónde vives?','¿En dónde vives?')],
  [l('Soy de {origin}.','Je viens de {origin}.'),l('Vivo en {home}.','J’habite à {home}.')]);
const connection=step(
  l('¿Conoces esa ciudad?','Tu connais cette ville ?'),
  'Dis si tu as visité cette ville l’année dernière ou si tu aimerais y aller.',g('ir',0,'pret'),
  [l('Sí, fui el año pasado.','Oui, j’ai visité cette ville l’année dernière.','Fui el año pasado.','Sí, estuve allí el año pasado.'),
   l('Todavía no, pero me gustaría ir.','Pas encore, mais j’aimerais y aller.','No, pero me encantaría ir.','Me gustaría ir.')],
  [l('¡Qué coincidencia!','Quelle coïncidence !'),l('Te puedo dar algunos consejos.','Je peux te donner quelques conseils.')]);
const hostFriend=step(
  l('Me gustaría conocerlo. ¿Nos presentas?','J’aimerais le rencontrer. Tu nous présentes ?'),
  'Propose de faire les présentations maintenant ou après le cours.',g('poder',0),
  [l('Sí, puedo presentártelo ahora.','Oui, je peux te le présenter maintenant.','Claro, ahora.','Ahora.','Te lo presento ahora.'),
   l('Te lo puedo presentar después de clase.','Je peux te le présenter après le cours.','Después de clase.','Después de la clase.','Te lo presento después de clase.')],
  [l('Vamos a hablar con él.','Allons lui parler.'),l('Te espero al final de la clase.','Je t’attends à la fin du cours.')]);
const met=step(
  l('¿Cómo se conocieron ustedes dos?','Comment vous êtes-vous rencontrés tous les deux ?'),
  'Raconte votre rencontre au travail ou dans un groupe de course.',g('conocer',0,'pret'),
  [l('Lo conocí cuando trabajábamos juntos.','Je l’ai rencontré quand on travaillait ensemble.','Lo conocí en el trabajo.','Nos conocimos en el trabajo.','En el trabajo.'),
   l('Lo conocí en un grupo de corredores.','Je l’ai rencontré dans un groupe de course.','En un grupo de corredores.','Nos conocimos en un grupo de corredores.','Lo conocí en el grupo de corredores.')],
  [l('¡Ah, eran compañeros de trabajo!','Ah, vous étiez collègues !'),l('¡Qué buen plan para conocer gente!','Quelle bonne façon de rencontrer du monde !')]);
const frequency=step(
  l('¿Siguen en contacto? ¿Cada cuánto se ven?','Vous gardez le contact ? Vous vous voyez à quelle fréquence ?'),
  'Dis si vous vous voyez encore chaque semaine ou seulement de temps en temps.',g('ver',3),
  [l('Sí, nos vemos todas las semanas.','Oui, on se voit toutes les semaines.','Sí, cada semana.','Nos vemos cada semana.','Nos vemos todas las semanas.','Todas las semanas.'),
   l('Sí, pero solo nos vemos de vez en cuando.','Oui, mais on se voit seulement de temps en temps.','Solo nos vemos de vez en cuando.','Nos vemos de vez en cuando.','De vez en cuando.')],
  [l('Qué bueno que se vean tanto.','C’est bien que vous vous voyiez si souvent.'),
   l('Al menos siguen en contacto.','Au moins, vous gardez le contact.')]);
const remind=step(
  l('Lo voy a conocer hoy en clase. ¿Le digo algo de tu parte?','Je vais le rencontrer en cours aujourd’hui. Je lui dis quelque chose de ta part ?'),
  'Demande de lui transmettre ton bonjour ou de lui dire de t’appeler.',g('poder',1),
  [l('¿Le puedes dar recuerdos de mi parte?','Tu peux lui passer le bonjour de ma part ?','Dale recuerdos de mi parte.','Salúdalo de mi parte.'),
   l('¿Le puedes decir que me llame?','Tu peux lui dire de m’appeler ?','Dile que me llame.','Que me llame, por favor.')],
  [l('¡Claro, lo saludo de tu parte!','Bien sûr, je lui passerai le bonjour !'),l('Le digo que te llame.','Je lui dirai de t’appeler.')]);
const introGoals=series(introductions,[
  {host:l('Laura','Laura'),guest:l('Camila','Camila'),friend:l('Mateo','Mateo'),origin:l('Bogotá','Bogotá'),home:l('Cali','Cali')},
  {host:l('Juan','Juan'),guest:l('Ana','Ana'),friend:l('Carlos','Carlos'),origin:l('Cali','Cali'),home:l('Medellín','Medellín')},
  {host:l('Ana','Ana'),guest:l('Luis','Luis'),friend:l('Juan','Juan'),origin:l('Medellín','Medellín'),home:l('Bogotá','Bogotá')}
],[
  ['meet','Faire connaissance au premier cours',1,traits,meet,askBack],
  ['friend','Présenter un ami du groupe',1,traits,friend,hostFriend],
  ['city','Trouver un point commun',2,traits,meet,askBack,connection,contact],
  ['story','Raconter une rencontre',2,traits,friend,met,frequency,hostFriend],
  ['invite','Passer des présentations à une invitation',3,traits,meet,askBack,connection,schedule,whenWhere,commit],
  ['message','Faire passer un message à un ami',3,traits,friend,met,frequency,contact,remind]
]);

const questions='theme-0';
function ask(verb,other,also){
  return ['x','x2'].map(k=>l('¿{'+k+'Ask} '+verb+'?','{'+k+'Ask}',
    ...(also?['¿{'+k+'} '+also+'?']:[]),'¿{'+k+'}?','¿{'+k+'} '+other+'?','¿Y {'+k+'} '+verb+'?','¿Me puedes decir {'+k+'} '+verb+'?',
    '¿Sabes {'+k+'} '+verb+'?','¿Me podrías decir {'+k+'} '+verb+'?'));
}
const meetingInfo=pool(questions,[
  ['dónde','où (lieu)','le lieu',prompts(['en la entrada del parque','à l’entrée du parc'],['en la plaza','sur la place'],['frente al café','devant le café']),'Où est-ce qu’on se retrouve ?'],
  ['cuándo','quand','le jour',prompts(['el sábado','samedi'],['el domingo','dimanche'],['el viernes','vendredi']),'Quand est-ce qu’on se voit ?'],
  ['a qué hora','à quelle heure','l’heure',prompts(['a las seis','à six heures'],['a las ocho','à huit heures'],['a las siete','à sept heures']),'On se voit à quelle heure ?'],
  ['con quién','avec qui','la personne',prompts(['con Laura','avec Laura'],['con Ana','avec Ana'],['con Juan','avec Juan']),'On retrouve qui ?']
]);
const tripInfo=pool(questions,[
  ['adónde','vers où (destination)','la destination',prompts(['a Cali','à Cali'],['a Bogotá','à Bogotá'],['a Medellín','à Medellín']),'Où est-ce qu’on va ?'],
  ['cuándo','quand','le jour',prompts(['el viernes','vendredi'],['el sábado','samedi'],['el lunes','lundi']),'Quand est-ce qu’on part ?'],
  ['con quién','avec qui','la personne',prompts(['con Mateo','avec Mateo'],['con Carlos','avec Carlos'],['con Camila','avec Camila']),'Avec qui est-ce qu’on part ?'],
  ['cómo','comment','le moyen de transport',prompts(['en bus','en bus'],['en avión','en avion'],['en barco','en bateau']),'Comment est-ce qu’on y va ?'],
  ['por qué','pourquoi','la raison',prompts(['porque hay un concierto','parce qu’il y a un concert'],['porque hay una feria','parce qu’il y a une foire'],['porque hay un festival','parce qu’il y a un festival']),'Pourquoi est-ce qu’on y va ?']
]);
const meeting=step(prompts(
  ['Tenemos un plan para {activity}. ¿Alguna pregunta?','On prévoit de {activity}. Une question ?'],
  ['Vamos a {activity}. ¿Qué te falta saber?','On va {activity}. Qu’est-ce qu’il te manque comme information ?'],
  ['Organicé una salida para {activity}. ¿Qué quieres saber?','J’ai organisé une sortie pour {activity}. Que veux-tu savoir ?']),
  'Pose une question sur le rendez-vous · {x} ou {x2}.',g('ver',3),
  ask('nos vemos','quedamos','nos encontramos'));
const trip=step(prompts(
  ['¿Te interesa el viaje del {group}? ¿Qué quieres saber?','Le voyage du {group} t’intéresse ? Que veux-tu savoir ?'],
  ['Ya organicé el viaje del {group}. ¿Alguna pregunta?','J’ai organisé le voyage du {group}. Une question ?'],
  ['¿Quieres más información sobre el viaje del {group}?','Tu veux plus de renseignements sur le voyage du {group} ?']),
  'Pose une question sur le voyage · {x} ou {x2}.',g('ir',3),
  ask('vamos','viajamos'));
function confirm(es,fr,short){
  return step(l('{answer} ¿Te quedó claro?','{answer} C’est clair pour toi ?'),
    'Répète le détail pour vérifier ou demande de le redire.',g('poder',1),
    [l('Entonces '+es+' {detail}, ¿cierto?','Donc, '+fr+' {detail}, c’est bien ça ?',
      '¿'+short+' {detail}?','¿{detail}?','¿{detail}, cierto?'),
     l('¿Puedes repetirlo, por favor?','Tu peux répéter, s’il te plaît ?','¿Puedes repetir?','¿Me lo repites?','¿Me repites eso?')],
    [l('Sí, eso es.','Oui, c’est ça.'),l('Claro. {answer}','Bien sûr. {answer}')]);
}
const confirmMeet=confirm('nos vemos','on se voit','Nos vemos');
const confirmTrip=confirm('vamos','on part','Vamos');
const invitation=step(
  l('¿A quién más invitamos?','Qui d’autre est-ce qu’on invite ?'),
  'Propose d’inviter ta sœur ou ton voisin.',g('poder',3),
  [l('Podemos invitar a mi hermana.','On peut inviter ma sœur.','A mi hermana.','Invitemos a mi hermana.'),
   l('Podemos invitar a mi vecino.','On peut inviter mon voisin.','A mi vecino.','Invitemos a mi vecino.')],
  [l('Buena idea, hace tiempo que no la veo.','Bonne idée, ça fait longtemps que je ne l’ai pas vue.'),
   l('Me gustaría conocerlo.','J’aimerais le rencontrer.')]);
const booking=step(
  l('¿Cómo compramos los pasajes?','Comment est-ce qu’on achète les billets ?'),
  'Propose de les acheter en ligne ou au guichet.',g('poder',3),
  [l('Podemos comprarlos por internet.','On peut les acheter en ligne.','Por internet.','En línea.'),
   l('Podemos comprarlos en la taquilla.','On peut les acheter au guichet.','En la taquilla.')],
  [l('Ya tengo la página abierta.','J’ai déjà ouvert la page.'),l('Hay una taquilla aquí cerca.','Il y a un guichet tout près.')]);
const cost=step(
  l('¿Qué necesitas saber antes de comprar tu pasaje?','Quelle information te faut-il pour acheter ton billet ?'),
  'Demande le prix ou la durée du trajet.',g('costar',2),
  [l('¿Cuánto cuesta el pasaje?','Combien coûte le billet ?','¿Cuánto cuesta?','¿Cuánto vale?','¿Cuánto vale el pasaje?'),
   l('¿Cuánto tiempo dura el viaje?','Combien de temps dure le trajet ?','¿Cuánto dura?','¿Cuánto dura el viaje?')],
  [l('Cuesta treinta mil pesos.','Il coûte trente mille pesos.'),l('Dura dos horas.','Il dure deux heures.')]);
const cancel=step(
  l('Nos acaban de avisar que no hay más cupos. ¿Qué hacemos?','On vient de nous dire qu’il n’y a plus de places. Qu’est-ce qu’on fait ?'),
  'Propose de changer de date ou de te renseigner sur les désistements.',g('poder',3,'cond'),
  [l('Podríamos cambiar la fecha.','On pourrait changer la date.','¿Cambiamos de fecha?','Cambiemos la fecha.'),
   l('Podríamos preguntar si alguien cancela.','On pourrait demander si quelqu’un se désiste.','¿Y si alguien cancela?')],
  [l('Pregunto por otra fecha.','Je demande une autre date.'),l('Voy a dejar mi número por si acaso.','Je laisse mon numéro au cas où.')]);
function correctPlan(es,fr){
  const repair=step(l('Un momento. Aquí dice que '+es+' {wrong}. ¿Es correcto?',
      'Un instant. Ici, il est écrit qu’'+fr+' {wrong}. C’est bien ça ?'),
    'Rectifie le détail de départ ou demande une nouvelle vérification.',g('poder',1),
    [l('No, '+es+' {detail}.','Non, '+fr+' {detail}.','No, {detail}.','{detail}.','No, dijiste que '+es+' {detail}.'),
     l('¿Lo puedes confirmar, por favor?','Tu peux vérifier, s’il te plaît ?','¿Puedes confirmar?','¿Lo puedes confirmar?')],
    [l('Tienes razón. Voy a corregir el mensaje.','Tu as raison. Je corrige le message.'),
     l('Acabo de preguntar. Sí, '+es+' {detail}.','Je viens de demander. Oui, '+fr+' {detail}.')]);
  return {...repair,recallFact:true};
}
const correctionMeet=correctPlan('nos vemos','on se voit');
const correctionTrip=correctPlan('vamos','on part');
const questionGoals=series(questions,[
  {activity:l('ir al cine','aller au cinéma'),group:l('club','club')},
  {activity:l('bailar salsa','danser la salsa'),group:l('grupo','groupe')},
  {activity:l('tomar un café','prendre un café'),group:l('equipo','club sportif')}
],[
  ['meetup','Vérifier un rendez-vous',1,meetingInfo,meeting,confirmMeet],
  ['trip','Demander des détails sur un voyage',1,tripInfo,trip,confirmTrip],
  ['invite','Inviter une autre personne',2,meetingInfo,meeting,confirmMeet,invitation,inform],
  ['ticket','Se renseigner avant de partir',2,tripInfo,trip,confirmTrip,cost,commit],
  ['full','Corriger une annonce avant la sortie',3,meetingInfo,meeting,confirmMeet,invitation,correctionMeet,cancel,inform],
  ['tickets','Vérifier une réservation de groupe',3,tripInfo,trip,confirmTrip,cost,booking,correctionTrip,cancel,inform]
]);

const opinions='theme-54';
const feelings=pool(opinions,[
  ['genial','génial','génial',l('A mí también me encantó.','Moi aussi, j’ai adoré.')],
  ['fantástico','fantastique','fantastique',l('¡Qué bueno que te gustó!','Ça me fait plaisir que ça t’ait plu !')],
  ['increíble','incroyable','incroyable',l('Yo tampoco esperaba algo así.','Moi non plus, je ne m’attendais pas à ça.')],
  ['raro','bizarre','bizarre',l('A mí también me sorprendió.','Moi aussi, ça m’a surpris.')],
  ['normal','normal','ordinaire',l('Entiendo, nada especial.','Je vois, rien de spécial.')]
]);
const reactions=step(prompts(
  ['¿Qué te pareció {show}?','Comment as-tu trouvé {show} ?'],
  ['Acabamos de ver {show}. ¿Qué te pareció?','On vient de voir {show}. Tu en as pensé quoi ?'],
  ['Quiero saber tu opinión. ¿Cómo estuvo {show}?','J’aimerais avoir ton avis. Comment c’était, {show} ?']),
  'Donne ta première impression · {x} ou {x2}.',g('parecer',2,'pret'),
  both('Me pareció @.','J’ai trouvé ça @.','@.','Fue @.','Estuvo @.','A mí me pareció @.'));
const idea=step(prompts(
  ['¿Qué opinas de mi plan de {activity}?','Que penses-tu de mon projet pour {activity} ?'],
  ['¿Cómo ves la idea de {activity}?','Que penses-tu de l’idée de {activity} ?'],
  ['Quiero {activity}. ¿Qué te parece?','Je veux {activity}. Qu’en penses-tu ?']),
  'Donne ton avis sur ce projet · {x} ou {x2}.',g('parecer',2),
  both('Me parece @.','Je trouve ça @.','@.','Es @.','Eso me parece @.','A mí me parece @.'));
const focus=step(
  l('{answer} ¿Qué te llamó más la atención?','{answer} Qu’est-ce qui t’a le plus marqué ?'),
  'Dis si c’est la musique ou le public qui t’a marqué.',g('ser',2,'pret'),
  [l('Fue la música.','C’est la musique.','La música.','Me llamó la atención la música.'),
   l('Fue el público.','C’est le public.','El público.','Me llamó la atención el público.')],
  [l('¡Y todo en vivo!','Et tout ça en direct !'),l('Había muchísima gente.','Il y avait énormément de monde.')]);
const planFocus=step(
  l('¿Qué parte del plan te interesa más?','Quelle partie du projet t’intéresse le plus ?'),
  'Explique si tu tiens surtout à rencontrer du monde ou à apprendre.',g('querer',0),
  [l('Sobre todo quiero conocer gente.','Je veux surtout rencontrer du monde.','Conocer gente.','Quiero conocer gente.'),
   l('Quiero aprender algo nuevo.','Je veux apprendre quelque chose de nouveau.','Aprender algo nuevo.')],
  [l('Te presento a mis amigos.','Je te présente mes amis.'),l('Vamos a aprender juntos.','On va apprendre ensemble.')]);
const recommend=step(
  l('¿Se lo recomendarías a Laura?','Tu le recommanderais à Laura ?'),
  'Explique si tu penses que ça lui plairait ou que ça ne l’intéresserait pas.',g('gustar',2,'cond'),
  [l('Sí, creo que le gustaría.','Oui, je pense que ça lui plairait.','Creo que le gustaría.','Le gustaría.'),
   l('No, creo que no le interesaría.','Non, je pense que ça ne l’intéresserait pas.','Creo que no le gustaría.','No le gustaría.')],
  [l('Voy a mandarle el enlace.','Je vais lui envoyer le lien.'),l('Entonces le pregunto qué le interesa.','Alors je lui demande ce qui l’intéresse.')]);
const returnVisit=step(
  l('¿Y tú volverías?','Et toi, tu y retournerais ?'),
  'Accepte si le prix baisse ou explique que tu préfères autre chose.',g('volver',0,'cond'),
  [l('Volvería si fuera más barato.','J’y retournerais si c’était moins cher.','Sí, si fuera más barato.'),
   l('No volvería. Prefiero probar otra cosa.','Je n’y retournerais pas. Je préfère essayer autre chose.','Prefiero probar otra cosa.','No volvería.')],
  [l('Vamos a preguntar si hay descuentos.','On va demander s’il y a des réductions.'),
   l('Busquemos algo diferente.','Cherchons quelque chose de différent.')]);
const obstacle=step(
  l('La última vez no pudiste venir. ¿Qué pasó?','La dernière fois, tu n’as pas pu venir. Que s’est-il passé ?'),
  'Explique que tu travaillais ou que tu avais un autre engagement.',g('tener',0,'impf'),
  [l('Tenía que trabajar.','Je devais travailler.','Estaba trabajando.','Trabajaba.'),
   l('Ya tenía otro compromiso.','J’avais déjà un autre engagement.','Tenía otro compromiso.','Ya tenía otros planes.')],
  [l('Busquemos un día que tengas libre.','Cherchons un jour où tu es libre.'),
   l('Esta vez te aviso con tiempo.','Cette fois je te préviens à l’avance.')]);
const opinionGoals=series(opinions,[
  {show:l('el concierto','le concert'),activity:l('tomar clases de salsa','prendre des cours de salsa')},
  {show:l('el espectáculo','le spectacle'),activity:l('organizar un taller','organiser un atelier')},
  {show:l('el festival','le festival'),activity:l('formar un grupo de música','former un groupe de musique')}
],[
  ['review','Donner son avis après un spectacle',1,feelings,reactions,focus],
  ['project','Réagir au projet d’un ami',1,feelings,idea,planFocus],
  ['advice','Recommander une sortie à une amie',2,feelings,reactions,focus,recommend],
  ['join','Rejoindre un projet',2,feelings,idea,planFocus,whenWhere,commit],
  ['again','Dire à quelle condition on reviendrait',3,feelings,reactions,focus,recommend,returnVisit,schedule],
  ['explain','Expliquer une absence et se décider',3,feelings,idea,planFocus,obstacle,whenWhere,commit]
]);

export const conversationGoals=[questionGoals,weatherGoals,introGoals,opinionGoals];
