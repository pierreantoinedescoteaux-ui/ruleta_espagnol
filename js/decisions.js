// The two opening facts travel with their own utterance and consequence.
// Reordering the choices for a weak word must never swap who owns the bag
// or whether the other person should wait. Saved draws use the usual indices.
import {sources} from './connections.js';
import {line as l,grammar as g} from './exchange.js';

const step=(prompt,cue,grammar,answers,reactions)=>({
  prompts:Array.isArray(prompt)?prompt:[prompt],cue,grammar,answers:[answers],reactions
});
function pair(pack,rows){
  const {items}=sources.find(s=>s.id===pack).group;
  return rows.map(([es,fr,answer,reply])=>{
    const source=items.find(c=>c.es===es && c.fr===fr);
    if(!source)throw Error('Unknown meaning in '+pack+': '+es);
    return {es,fr,source,answer,reply};
  });
}
function book(pack,settings,recipes){
  const wordings=settings.map(setting=>facts=>{
    Object.assign(facts,setting);
    for(const key of ['x','x2']){
      const {answer,reply,source}=facts[key];
      const binding={source,form:answer.realized || source.es};
      if(answer.also)binding.also=answer.also;
      facts[key+'Answer']={...answer,otherForms:answer.alternatives,binding};
      facts[key+'Reply']=reply;
    }
  });
  const scenarios=recipes.map(([task,title,level,x,prompts,cue,grammar,...rest])=>{
    const first=step(prompts,cue,grammar,[l('{xAnswer}','{xAnswer}'),l('{x2Answer}','{x2Answer}')]);
    first.select={reaction:['xReply','x2Reply']};
    return {id:pack+'-task-'+task,task,title,level,focusSlot:'x',exactFocus:true,boundFocus:true,slots:{x},wordings,
      steps:[first,...rest]};
  });
  return {pack,scenarios};
}

const time='theme-53';
const arrival=pair(time,[
  ['ya','déjà',l('Sí, ya llegué.','Oui, je suis déjà là.','Ya llegué.','Ya estoy aquí.','Sí, ya estoy aquí.','Ya estoy acá.','Acabo de llegar.','Sí, acabo de llegar.','Ya.'),
    l('Voy a buscarte.','Je viens te chercher.')],
  ['todavía no','pas encore',l('Todavía no he llegado.','Je ne suis pas encore arrivé.','Todavía no.','No, todavía no.','Aún no.','Aún no he llegado.','No he llegado todavía.','Todavía no, ya casi llego.','Ya casi llego.'),
    l('Bueno, te espero.','D’accord, je t’attends.')]
]);
const distance=pair(time,[
  ['aquí mismo','ici même',l('Estoy aquí mismo.','Je suis ici même.','Aquí mismo.','Estoy justo aquí.','Justo aquí.','Estoy aquí.','Estoy acá.','Aquí estoy.','Acá estoy.','Sí, aquí mismo.','Sí, aquí mismito.'),
    l('Voy a levantar la mano.','Je vais lever la main.')],
  ['lejos','loin',l('Todavía estoy lejos.','Je suis encore loin.','Estoy lejos.','Aún estoy lejos.','Lejos.','No, todavía estoy lejos.','Sigo lejos.','Estoy muy lejos.'),
    l('Entonces tenemos tiempo.','Alors on a le temps.')]
]);
const arrivalPrompts=[
  l('¿Ya llegaste {destination}?','Tu es déjà arrivé {destination} ?'),
  l('Acabo de terminar de correr. ¿Ya llegaste {destination}?','Je viens de finir de courir. Tu es déjà arrivé {destination} ?')
];
const distancePrompts=[
  l('Estoy {site}. ¿Estás por acá?','Je suis {site}. Tu es dans le coin ?'),
  l('Ya terminé de correr. Estoy {site}. ¿Dónde estás?','J’ai fini de courir. Je suis {site}. Tu es où ?')
];
const arrived='Dis si tu es déjà arrivé ou si tu n’es pas encore là.';
const near='Dis que tu es ici même ou que tu es encore loin.';
const landmark=step(
  l('{reaction} ¿Dónde nos vemos?','{reaction} On se retrouve où ?'),
  'Donne un repère · à l’entrée ou près du café.',g('ver',3),
  [l('Nos vemos en la entrada.','On se retrouve à l’entrée.','En la entrada.','A la entrada.','En la entrada principal.','En la entrada {ofSite}.'),
   l('Nos vemos cerca del café.','On se retrouve près du café.','Cerca del café.','Al lado del café.','Junto al café.')],
  [l('Listo, voy a la entrada.','Ça marche, je vais à l’entrée.'),l('Bueno, voy al café.','D’accord, je vais au café.')]);
const signal=step(
  l('{reaction} ¿Cómo te reconozco?','{reaction} Comment je te reconnais ?'),
  'Indique que tu portes une casquette rouge ou un t-shirt blanc.',g('llevar',0),
  [l('Llevo una gorra roja.','Je porte une casquette rouge.','Una gorra roja.','Tengo una gorra roja.','Llevo gorra roja.','Llevo puesta una gorra roja.'),
   l('Llevo una camiseta blanca.','Je porte un t-shirt blanc.','Una camiseta blanca.','Tengo una camiseta blanca.','Llevo camiseta blanca.','Llevo puesta una camiseta blanca.')],
  [l('Voy a buscar la gorra roja.','Je vais repérer la casquette rouge.'),l('Listo, una camiseta blanca.','D’accord, un t-shirt blanc.')]);
const change=step(
  l('{reaction} La entrada principal está cerrada. ¿Dónde nos encontramos?','{reaction} L’entrée principale est fermée. On se retrouve où ?'),
  'Change de lieu · l’autre entrée ou le pont.',g('ver',3),
  [l('Nos vemos en la otra entrada.','On se voit à l’autre entrée.','En la otra entrada.','En la otra.','En la entrada de atrás.'),
   l('Nos vemos en el puente.','On se voit sur le pont.','En el puente.','Sobre el puente.')],
  [l('Voy a la otra entrada.','Je vais à l’autre entrée.'),l('Voy al puente.','Je vais au pont.')]);
const location=step(
  l('¿Te mando mi ubicación?','Je t’envoie ma position ?'),
  'Demande sa position ou propose d’envoyer la tienne.',g('mandar',0),
  [l('Sí, mándame tu ubicación.','Oui, envoie-moi ta position.','Sí.','Sí, por favor.','Mándamela.','Sí, mándamela.','Sí, mándamela, porfa.','Sí, mándamela, por favor.','Envíame tu ubicación.'),
   l('Te mando la mía.','Je t’envoie la mienne.','Yo te mando la mía.','Te envío la mía.','Mejor te envío la mía.','Mejor te mando la mía.')],
  [l('Listo, ya te la mandé.','Voilà, je viens de te l’envoyer.'),l('Bueno, la espero.','D’accord, je l’attends.')]);
const late=step(
  l('{reaction} El resto del grupo viene tarde. ¿Qué hacemos?','{reaction} Le reste du groupe a du retard. On fait quoi ?'),
  'Propose de prendre un café ou d’attendre dehors.',g('poder',3),
  [l('Podemos tomar un café.','On peut prendre un café.','Tomemos un café.','¿Tomamos un café?','¿Nos tomamos un café?','Vamos por un café.'),
   l('Podemos esperar afuera.','On peut attendre dehors.','Esperemos afuera.','Vamos a esperar afuera.')],
  [l('Listo, nos vemos en el café.','D’accord, on se voit au café.'),l('Mejor a la sombra.','À l’ombre, ce sera mieux.')]);
const notify=step(
  l('¿Quién avisa al grupo?','Qui prévient le groupe ?'),
  'Propose de les prévenir ou demande à ton ami de le faire.',g('escribir',0),
  [l('Yo les escribo.','Je leur écris.','Yo.','Yo les aviso.','Les escribo yo.','Les aviso yo.','Yo lo hago.'),
   l('¿Les escribes tú?','Tu leur écris, toi ?','Tú.','Tú, por favor.','¿Puedes avisarles?','¿Puedes avisarles tú?','¿Les avisas tú?')],
  [l('Gracias, así ya saben.','Merci, comme ça ils sont au courant.'),l('Listo, ya les escribí.','Ça y est, je leur ai écrit.')]);
const confirm=step(
  l('¿Me llamas si hay otro cambio?','Tu m’appelles si ça change encore ?'),
  'Confirme que tu appelleras ou propose plutôt un message.',g('llamar',0),
  [l('Sí, te llamo.','Oui, je t’appelle.','Sí.','Te llamo.','Claro, te llamo.','Te voy a llamar.'),
   l('Mejor te escribo.','Je préfère t’écrire.','Te escribo.','Mejor te mando un mensaje.','Te mando un mensaje.')],
  [l('Voy a estar pendiente del teléfono.','Je vais garder mon téléphone à portée de main.'),l('Listo, voy a mirar los mensajes.','D’accord, je vais surveiller mes messages.')]);
const training=step(
  l('{reaction} Mañana salimos a correr {hour}. ¿Qué ruta prefieres?','{reaction} Demain on part courir {hour}. Tu préfères quel trajet ?'),
  'Choisis le parc ou le bord de la rivière. Retiens l’heure du départ.',g('preferir',0),
  [l('Prefiero el parque.','Je préfère le parc.','El parque.','Por el parque.','Vamos por el parque.'),
   l('Prefiero ir por el río.','Je préfère longer la rivière.','El río.','Por el río.','Por la orilla del río.')],
  [l('Damos dos vueltas al parque.','On fait deux tours du parc.'),l('Seguimos el río.','On suit la rivière.')]);
const pace=step(
  l('¿A qué ritmo vamos?','On court à quelle allure ?'),
  'Propose d’y aller doucement ou de courir vite.',g('ir',3),
  [l('Vamos despacio.','On y va doucement.','Despacio.','A un ritmo suave.','Vamos suave.'),
   l('Vamos rápido.','On y va vite.','Rápido.','Corramos rápido.','A un ritmo rápido.')],
  [l('Perfecto para empezar.','Parfait pour commencer.'),l('Entonces hay que calentar bien.','Alors il faut bien s’échauffer.')]);
const correct=step(
  l('Me dicen que salimos {wrong}. ¿Es así?','On me dit qu’on part {wrong}. C’est bien ça ?'),
  'Rappelle ou confirme l’heure prévue.',g('quedar',3,'pret'),
  [l('Quedamos {hour}.','On avait dit {hour}.','No, {hour}.','{hour}.','No, quedamos {hour}.','Salimos {hour}.'),
   l('¿No era {hour}?','Ce n’était pas {hour} ?','¿No habíamos quedado {hour}?')],
  [l('Tienes razón. Salimos {hour}.','Tu as raison. On part {hour}.'),l('Acabo de mirar. Sí, salimos {hour}.','Je viens de vérifier. Oui, on part {hour}.')]);
// Each later medal asks a different question. Keep the opening anchored
// to a playable meaning, even when the setting changes on the next visit.
const stay=pair(time,[
  ['todavía','encore, toujours',l('Todavía estoy aquí.','J’y suis encore.','Sí, sigo aquí.','Sí, sigo acá.','Sigo aquí.','Sigo acá.','Todavía estoy acá.','Sí, todavía estoy aquí.','Todavía estoy ahí.','Sí, todavía estoy ahí.','Todavía estoy allí.','Sigo ahí.','Sí, sigo ahí.'),
   l('Quédate cerca.','Reste tout près.')],
  ['ya no','ne… plus',l('Ya no estoy ahí.','Je n’y suis plus.','Ya no.','Ya no estoy allí.','No, ya no.','Ya me fui.'),
   l('Te aviso por si vuelves.','Je te préviens au cas où tu reviendrais.')]
]);
const wait=pair(time,[
  ['ahora','maintenant',l('Llego ahora.','J’arrive maintenant.','Ahora.','Ahora mismo.','Llego ahora mismo.','Ya llego.'),
   l('Te veo desde aquí.','Je te vois d’ici.')],
  ['un rato','un moment',l('Llego en un rato.','J’arrive dans un moment.','En un rato.','Voy a tardar un rato.','Tardo un rato.'),
   l('Sin afán.','Rien ne presse.')]
]);
const finish=pair(time,[
  ['acabo de','je viens de (faire quelque chose)',l('Acabo de terminar.','Je viens de finir.','Sí, acabo de terminar.','Acabo de terminar de correr.','Ya terminé.'),
   l('¡Buen trabajo!','Bravo !')],
  ['estoy a punto de','je suis sur le point de',l('Estoy a punto de terminar.','Je suis sur le point de finir.','Ya casi termino.','Casi termino.','Estoy por terminar.'),
   l('¡Ánimo!','Courage !')]
]);
const side=pair(time,[
  ['adentro','dedans',l('Estoy adentro.','Je suis à l’intérieur.','Adentro.','Estoy dentro.','Dentro.'),
   l('Tienes que salir por otro lado.','Tu dois sortir par un autre côté.')],
  ['afuera','dehors',l('Estoy afuera.','Je suis dehors.','Afuera.','Estoy fuera.','Fuera.'),
   l('Yo estoy del otro lado.','Moi, je suis de l’autre côté.')]
]);
correct.recallFact=true;
// Without a pause, « no quedamos » can deny the original agreement.
// A speech result without punctuation is safer to compare than to grade.
correct.ambiguous=/^no\s+quedamos\b/iu;
const timeGoals=book(time,[
  {destination:l('al parque','au parc'),ofSite:l('del parque','du parc'),site:l('en el parque','au parc'),hour:l('a las seis','à six heures'),wrong:l('a las ocho','à huit heures')},
  {destination:l('al estadio','au stade'),ofSite:l('del estadio','du stade'),site:l('en el estadio','au stade'),hour:l('a las ocho','à huit heures'),wrong:l('a las seis','à six heures')},
  {destination:l('a la estación','à la gare'),ofSite:l('de la estación','de la gare'),site:l('en la estación','à la gare'),hour:l('a las siete','à sept heures'),wrong:l('a las nueve','à neuf heures')}
],[
  ['arrival','Se retrouver après la course',1,arrival,arrivalPrompts,arrived,g('llegar',0,'pret'),landmark],
  ['distance','Se reconnaître dans la foule',1,distance,distancePrompts,near,g('estar',0),signal],
  ['closed','Trouver un autre accès',2,stay,
    l('Pasé por la entrada {ofSite}. ¿Sigues en esa zona?','Je suis passé devant l’entrée {ofSite}. Tu es encore dans le secteur ?'),
    'Dis si tu y es encore ou si tu n’y es plus.',g('estar',0),change,location],
  ['delay','Décider quoi faire en attendant le groupe',2,wait,
    l('Estoy {site}. ¿Cuándo llegas?','Je suis {site}. Tu arrives quand ?'),
    'Tu arrives maintenant ou dans un moment ?',g('llegar',0),late,notify],
  ['meeting','Rectifier l’heure de la prochaine sortie',3,finish,
    l('¿Ya terminaste de correr?','Tu as fini de courir ?'),
    'Tu viens de finir ou tu es sur le point de finir ?',g('estar',0),training,pace,correct,notify],
  ['pickup','Guider un ami quand l’entrée ferme',3,side,
    l('Estoy {site}. ¿Estás adentro o afuera?','Je suis {site}. Tu es à l’intérieur ou dehors ?'),
    'Indique de quel côté tu es.',g('estar',0),change,location,notify,confirm]
]);

const people='theme-58';
const witnesses=pair(people,[
  ['alguien','quelqu’un',l('Sí, veo a alguien.','Oui, je vois quelqu’un.','Veo a alguien.','Hay alguien.','Sí, hay alguien.','Sí, hay una persona.','Sí, veo a una persona.'),
    l('Voy a preguntarle si vio mi bolso.','Je vais demander à cette personne si elle a vu mon sac.')],
  ['nadie','personne, pas un seul',l('No veo a nadie.','Je ne vois personne.','No, no veo a nadie.','Nadie.','No hay nadie.','No, no hay nadie.','No hay nadie aquí.'),
    l('Entonces voy a buscar mi bolso en otro lado.','Alors je vais chercher mon sac ailleurs.')]
]);
const owners=pair(people,[
  ['es mío','c’est à moi, au masculin',l('Es mío.','Il est à moi.','Ese es mío.','Es el mío.','Sí, es mío.','El bolso es mío.','Mío.','Es mi bolso.'),
    l('Entonces te lo devuelvo.','Alors je te le rends.')],
  ['es suyo','c’est à lui ou à elle',l('Es suyo.','Il est à elle.','Es de Laura.','De Laura.','Es de ella.','De ella.','Es el de Laura.','Es el suyo.','El bolso es de Laura.','Es su bolso.','No, es de Laura.'),
    l('Entonces se lo devuelvo a Laura.','Alors je le rends à Laura.')]
]);
const witnessPrompts=[
  l('Perdí mi bolso. ¿Hay alguien {spot}?','J’ai perdu mon sac. Il y a quelqu’un {spot} ?'),
  l('Estoy buscando mi bolso. ¿Ves a alguien {spot}?','Je cherche mon sac. Tu vois quelqu’un {spot} ?')
];
const ownerPrompts=[
  l('Encontré un bolso {spot}. ¿Es tuyo o de Laura?','J’ai trouvé un sac {spot}. Il est à toi ou à Laura ?'),
  l('¿Este bolso es tuyo o de Laura? Estaba {spot}.','Ce sac est à toi ou à Laura ? Il était {spot}.')
];
const see='Dis si tu vois quelqu’un ou si tu ne vois personne.';
const whose='Dis si le sac est à toi ou à Laura.';
const describe=step(
  l('{reaction} ¿Te acuerdas del color?','{reaction} Tu te souviens de sa couleur ?'),
  'Dis si le sac est noir ou rouge.',g('ser',2),
  [l('Es negro.','Il est noir.','Negro.','El bolso es negro.','Era negro.','Sí, es negro.'),
   l('Es rojo.','Il est rouge.','Rojo.','El bolso es rojo.','Era rojo.','Sí, es rojo.')],
  [l('Voy a preguntar por un bolso negro.','Je vais demander si on a vu un sac noir.'),
   l('Voy a preguntar por un bolso rojo.','Je vais demander si on a vu un sac rouge.')]);
const contents=step(
  l('{reaction} Para confirmar, ¿qué hay adentro?','{reaction} Juste pour vérifier, qu’est-ce qu’il y a dedans ?'),
  'Identifie le contenu · des clés ou un livre.',g('tener',2),
  [l('Tiene unas llaves.','Il y a des clés.','Hay unas llaves.','Unas llaves.','Las llaves.','Llaves.','Hay llaves.'),
   l('Hay un libro.','Il y a un livre.','Un libro.','Tiene un libro.')],
  [l('Sí, aquí están las llaves.','Oui, voici les clés.'),l('Sí, veo el libro.','Oui, je vois le livre.')]);
const search=step(
  l('{reaction} ¿Me ayudas a averiguar dónde está?','{reaction} Tu m’aides à savoir où il est ?'),
  'Propose de vérifier à l’accueil ou de demander au groupe.',g('poder',0),
  [l('Puedo preguntar en la recepción.','Je peux demander à l’accueil.','Pregunto en la recepción.','Voy a preguntar en recepción.','Voy a preguntar en la recepción.'),
   l('Puedo preguntar en el grupo.','Je peux demander au groupe.','Voy a preguntar en el grupo.','Le pregunto al grupo.','Pregunto en el grupo.')],
  [l('Yo me quedo cerca de la puerta.','Moi, je reste près de la porte.'),l('Voy a buscar una foto del bolso.','Je vais chercher une photo du sac.')]);
const news=step(
  l('¿Y entonces? ¿Apareció el bolso?','Et alors ? On a retrouvé le sac ?'),
  'Annonce qu’ils ont trouvé le sac ou qu’ils n’ont rien trouvé.',g('encontrar',4,'pret'),
  [l('Encontraron el bolso.','Ils ont trouvé le sac.','Sí, encontraron el bolso.','Sí, lo encontraron.','Lo encontraron.'),
   l('No encontraron nada.','Ils n’ont rien trouvé.','Nada.','No, nada.','No, no encontraron nada.')],
  [l('¡Qué alivio! Voy a recogerlo.','Quel soulagement ! Je vais le récupérer.'),
   l('Voy a dejar mi número por si aparece.','Je vais laisser mon numéro au cas où on le retrouve.')]);
const pickup=step(
  l('Tenemos que salir. ¿Qué hacemos con el paquete?','On doit sortir. On fait quoi du colis ?'),
  'Propose de le laisser à l’accueil ou de le garder jusqu’à demain.',g('poder',3),
  [l('Podemos dejarlo en la recepción.','On peut le laisser à l’accueil.','Dejémoslo en recepción.','En la recepción.','En recepción.','Déjalo en recepción.','Déjalo en la recepción.'),
   l('Podemos guardarlo hasta mañana.','On peut le garder jusqu’à demain.','Guárdalo hasta mañana.','Guardémoslo hasta mañana.')],
  [l('Listo, lo dejo en la recepción.','D’accord, je le laisse à l’accueil.'),l('Bueno, lo guardo hasta mañana.','Bon, je le garde jusqu’à demain.')]);
const clue=step(
  l('{reaction} Una cosa más. Al salir, ¿quién pasó por aquí?','{reaction} Encore une chose. À la sortie, qui est passé par ici ?'),
  'Dis qu’un ami est passé ou que personne n’est passé.',g('pasar',2,'pret'),
  [l('Pasó un amigo.','Un ami est passé.','Un amigo.','Un amigo pasó por aquí.','Pasó un amigo por aquí.'),
   l('No pasó nadie.','Personne n’est passé.','Nadie pasó.','Nadie pasó por aquí.','No pasó nadie por aquí.','Nadie.')],
  [l('Tal vez vio algo.','Il a peut-être vu quelque chose.'),l('Entonces voy a mirar las cámaras.','Alors je vais regarder les caméras.')]);
const trace=step(
  l('¿Cuándo viste mi bolso por última vez?','Quand as-tu vu mon sac pour la dernière fois ?'),
  'Situe le dernier moment · avant ou après la course.',g('ver',0,'pret'),
  [l('Lo vi antes de la carrera.','Je l’ai vu avant la course.','Antes de la carrera.','Antes de correr.','Antes.'),
   l('Lo vi después de la carrera.','Je l’ai vu après la course.','Después de la carrera.','Después de correr.','Después.')],
  [l('Voy a mirar las fotos de la salida.','Je vais regarder les photos du départ.'),
   l('Voy a mirar las fotos de la llegada.','Je vais regarder les photos de l’arrivée.')]);
const evidence=step(
  l('¡Aquí está! En la foto hay dos bolsos negros. ¿Cuál es el mío?','Le voilà ! Sur la photo, il y a deux sacs noirs. Lequel est le mien ?'),
  'Identifie le sac à gauche ou celui à droite.',g('ser',2),
  [l('Es el de la izquierda.','C’est celui de gauche.','El de la izquierda.','El de la izquierda es tuyo.'),
   l('Es el de la derecha.','C’est celui de droite.','El de la derecha.','El de la derecha es tuyo.')],
  [l('El de la izquierda está en la recepción.','Celui de gauche est à l’accueil.'),
   l('El de la derecha lo tiene Mateo.','C’est Mateo qui a celui de droite.')]);
const accompany=step(
  l('Voy a recogerlo. ¿Me acompañas?','Je vais le récupérer. Tu m’accompagnes ?'),
  'Accepte de l’accompagner ou dis que tu dois rentrer.',g('tener',0),
  [l('Sí, te acompaño.','Oui, je t’accompagne.','Te acompaño.','Claro.','Sí.','Voy contigo.','Claro, vamos.'),
   l('Tengo que volver a casa.','Je dois rentrer chez moi.','Me tengo que ir a casa.','Tengo que irme a casa.','Me tengo que ir a la casa.')],
  [l('Gracias, vamos.','Merci, on y va.'),l('Bueno, te aviso cuando lo tenga.','D’accord, je te préviens quand je l’aurai.')]);
const found=step(
  l('También encontré {item} de Laura. ¿Está por aquí?','J’ai aussi trouvé {item} de Laura. Elle est dans le coin ?'),
  'Dis que Laura est chez elle ou au travail.',g('estar',2),
  [l('Está en casa.','Elle est chez elle.','En casa.','Está en su casa.','Laura está en casa.','Está en la casa.'),
   l('Está en el trabajo.','Elle est au travail.','En el trabajo.','Está trabajando.','Laura está en el trabajo.')],
  [l('Vive cerca de aquí.','Elle habite près d’ici.'),l('Sale tarde.','Elle finit tard.')]);
const delivery=step(
  l('¿Quién le lleva {item} a Laura?','Qui apporte {item} à Laura ?'),
  'Avec un pronom, propose de le faire demain ou demande à ton ami de le faire.',g('llevar',0),
  [l('Se {it} llevo mañana.','Je {it} lui apporte demain.','Yo se {it} llevo mañana.','Mañana se {it} llevo yo.','Mañana se {it} llevo.','Se {it} llevo yo mañana.','Se {it} llevo mañana a Laura.'),
   l('¿Se {it} llevas tú?','Tu {it} lui apportes, toi ?','¿Se {it} puedes llevar tú?','¿Puedes {bring} tú?','¿Puedes {bring}?','¿Tú se {it} llevas?','¿Se {it} llevas?')],
  [l('Entonces mañana te paso {item}.','Alors demain, je te passe {item}.'),l('Claro, se {it} llevo yo.','Bien sûr, je {it} lui apporte.')]);
const message=step(
  l('¿Cómo le avisamos a Laura?','Comment on prévient Laura ?'),
  'Propose de lui écrire ou de lui téléphoner.',g('poder',3),
  [l('Podemos escribirle.','On peut lui écrire.','Escribámosle.','Le escribimos.','Le escribo.','Yo le escribo.','Vamos a escribirle.'),
   l('Podemos llamarla.','On peut lui téléphoner.','Llamémosla.','La llamamos.','La llamo.','Yo la llamo.','Vamos a llamarla.')],
  [l('Buena idea, así le queda el mensaje.','Bonne idée, comme ça elle garde le message.'),l('Sí, es mejor hablar con ella.','Oui, c’est mieux de lui parler.')]);
// Reveal construction notes after the answer, never in the question.
witnesses[1].answer.note=['Pourquoi « no » et « nadie » ?',
  'Après le verbe, nadie a besoin de no. No pasó nadie et Nadie pasó veulent tous les deux dire « personne n’est passé ».'];
clue.answers[0][1].note=witnesses[1].answer.note;
for(const option of delivery.answers[0])option.note=['Pourquoi « se {it} » ?',
  'Le (« à Laura ») devient se devant lo ou la. Le genre espagnol compte. La mochila → se la llevo. El morral → se lo llevo.'];
const results=pair(people,[
  ['algo','quelque chose',l('Encontraron algo.','Ils ont trouvé quelque chose.','Sí, encontraron algo.','Algo.'),
    l('Ojalá sea mi bolso.','Pourvu que ce soit mon sac.')],
  ['nada','rien',l('No encontraron nada.','Ils n’ont rien trouvé.','Nada.','No, nada.','No, no encontraron nada.'),
    l('Tal vez esté en otra parte.','Il est peut-être ailleurs.')]
]);
const recipient=pair(people,[
  ['para mí','pour moi',l('Es para mí.','C’est pour moi.','Para mí.','El paquete es para mí.'),
    l('Entonces es tu paquete.','Alors c’est ton colis.')],
  ['para ti','pour toi',l('Es para ti.','C’est pour toi.','Para ti.','El paquete es para ti.'),
    l('Ah, es el que pedí.','Ah, c’est celui que j’ai commandé.')]
]);
const attending=pair(people,[
  ['varios','plusieurs',l('Llegaron varios.','Plusieurs sont arrivés.','Varios.','Hay varios.','Están varios.','Ya llegaron varios.','Llegaron varios amigos.'),
    l('Voy a hablar con ellos.','Je vais leur parler.')],
  ['todo el mundo','tout le monde',l('Llegó todo el mundo.','Tout le monde est arrivé.','Todo el mundo.','Todos.','Todos llegaron.','Están todos.','Ya llegó todo el mundo.','Llegaron todos.'),
    l('Voy a preguntar en el grupo.','Je vais demander au groupe.')]
]);
const peopleGoals=book(people,[
  {spot:l('en la entrada','à l’entrée'),item:l('la mochila','le sac à dos'),it:l('la','le'),bring:l('llevársela','le lui apporter')},
  {spot:l('en el café','au café'),item:l('el morral','le sac à dos'),it:l('lo','le'),bring:l('llevárselo','le lui apporter')},
  {spot:l('en el parque','au parc'),item:l('la chaqueta','la veste'),it:l('la','la'),bring:l('llevársela','la lui apporter')}
],[
  ['witness','Chercher un témoin',1,witnesses,witnessPrompts,see,g('ver',0),describe],
  ['owner','Identifier le propriétaire du sac',1,owners,ownerPrompts,whose,g('ser',2),contents],
  ['lost','Demander de l’aide pour retrouver un sac',2,results,
    l('Perdí mi bolso. ¿Encontraron algo {spot}?','J’ai perdu mon sac. Ils ont trouvé quelque chose {spot} ?'),
    'Dis s’ils ont trouvé quelque chose ou rien du tout.',g('encontrar',4,'pret'),search,news],
  ['safe','Mettre un colis de côté',2,recipient,
    l('Me dejaron un paquete {spot}. ¿Para quién es?','On m’a laissé un colis {spot}. Pour qui est-il ?'),
    'Il est pour toi ou pour la personne qui te parle ?',g('ser',2),contents,pickup],
  ['trace','Reconstituer le trajet du sac',3,attending,
    l('Perdí mi bolso en la carrera. ¿Cuántos del grupo se reunieron {spot}?','J’ai perdu mon sac pendant la course. Combien de personnes du groupe se sont retrouvées {spot} ?'),
    'Plusieurs sont arrivés ou tout le monde est là ?',g('llegar',4,'pret'),clue,trace,evidence,accompany],
  ['return','Rendre deux objets sans les confondre',3,owners,
    l('Encontré un bolso negro {spot}. Laura perdió varias cosas. ¿Este bolso es tuyo o de ella?','J’ai trouvé un sac noir {spot}. Laura a perdu plusieurs affaires. Ce sac est à toi ou à elle ?'),
    whose,g('ser',2),contents,found,delivery,message]
]);

export const decisionGoals=[timeGoals,peopleGoals];

export {book,pair,step};
