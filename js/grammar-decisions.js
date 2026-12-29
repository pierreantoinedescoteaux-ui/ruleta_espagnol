// Grammar changes the partner's next move. Pair opening meanings by their
// ES/FR key. Keep callbacks in the saved draw, never in a learner transcript.
import {book,pair,step} from './decisions.js';
import {line as l,grammar as g} from './exchange.js';

const explain=(line,title,text)=>({...line,note:[title,text]});
const recall=turn=>({...turn,recallFact:true});
// Preserve a choice across the intervening question. The last line can
// reflect both the learner's plan and the correction they gave their friend.
const remember=(select,turn)=>({...turn,select});

// Asking a favour, advising a friend and changing a shared travel plan.
// A short reply can move the exchange along without earning the longer form.
const wishes='theme-1';
const seats=pair(wishes,[
  ['me gustaría','j’aimerais',
   explain(l('Me gustaría sentarme adelante.','J’aimerais m’asseoir devant.','Me gustaría estar adelante.','Me gustaría sentarme en la primera fila.','Me gustaría sentarme al frente.','Me gustaría sentarme adelante, por favor.','Adelante, por favor.','Me gustaría sentarme delante.','Adelante.','Prefiero adelante.','Quisiera sentarme adelante.'),
     'Pourquoi « me gustaría » ?','En français, je suis le sujet de « j’aimerais ». Ici, m’asseoir devant me ferait plaisir.'),
   l('Te guardo un puesto adelante.','Je te garde une place devant.')],
  ['¿podrías…?','pourrais-tu… ?',l('¿Podrías guardarme un puesto atrás?','Tu pourrais me garder une place derrière ?','¿Me podrías guardar un puesto atrás?','¿Podrías guardarme un asiento atrás?','¿Me puedes guardar un puesto atrás?','¿Puedes guardarme un puesto atrás?','¿Me guardas un asiento atrás?','Atrás, por favor.','¿Me guardas un puesto atrás?','Atrás.','Prefiero atrás.'),
   l('Voy a la última fila.','Je vais au dernier rang.')]
]);
const routeAdvice=pair(wishes,[
  ['deberías','tu devrais',explain(l('Deberías tomar un taxi.','Tu devrais prendre un taxi.','Deberías ir en taxi.','Yo tomaría un taxi.','Te recomiendo tomar un taxi.','Mejor toma un taxi.','En taxi.','Toma un taxi.'),
    'Conseiller sans donner un ordre','« Deberías » correspond à « tu devrais ». Pour proposer une décision commune, essaie « deberíamos ».'),
   l('Pido uno por la aplicación.','J’en commande un sur l’appli.')],
  ['haría','je ferais',l('Yo haría el recorrido a pie.','Moi, je ferais le trajet à pied.','Haría el recorrido a pie.','Yo iría a pie.','Yo iría caminando.','Iría a pie.','Yo haría el trayecto a pie.','Haría el trayecto a pie.','A pie.','Caminando.'),
   l('Voy a ponerme los tenis.','Je vais mettre mes baskets.')]
]);
const teamAdvice=pair(wishes,[
  ['deberíamos','nous devrions',l('Deberíamos salir hoy.','On devrait partir aujourd’hui.','Deberíamos irnos hoy.','Podríamos salir hoy.','Podríamos ir hoy.','Deberíamos ir hoy.','Creo que deberíamos salir hoy.','Salgamos hoy.','Hoy.','Mejor hoy.'),
   l('Busco pasajes para hoy.','Je cherche des billets pour aujourd’hui.')],
  ['iríamos','nous irions',
   explain(l('Iríamos mañana si hubiera cupo.','On irait demain s’il y avait de la place.','Si hubiera cupo, iríamos mañana.','Si hay cupo, saldríamos mañana.','Si hubiera cupo, saldríamos mañana.','Si hay cupo, salimos mañana.','Iríamos mañana si hay cupo.','Saldríamos mañana si hubiera cupo.','Si hay cupo, vamos mañana.','Iríamos mañana si hubiera lugar.','Mañana si hay cupo.'),
     'Et après « si » ?','Pour une hypothèse, « si hubiera cupo » correspond à « s’il y avait de la place ». La conséquence prend le conditionnel, « iríamos ».'),
   l('Pregunto si queda algo para mañana.','Je demande s’il reste des places pour demain.')]
]);
const travelAdvice=book(wishes,[
  {event:l('el concierto','le concert'),place:l('al teatro','au théâtre'),city:l('Cali','Cali'),limit:l('antes del viernes','avant vendredi')},
  {event:l('la película','le film'),place:l('al cine','au cinéma'),city:l('Bogotá','Bogotá'),limit:l('antes del sábado','avant samedi')},
  {event:l('la charla','la conférence'),place:l('al museo','au musée'),city:l('Medellín','Medellín'),limit:l('antes del domingo','avant dimanche')}
],[
  ['seat','Faire garder une place',1,seats,[
    l('Ya abrieron las puertas para {event}. ¿Dónde quieres sentarte?','Les portes sont ouvertes pour {event}. Tu veux t’asseoir où ?'),
    l('Falta poco para {event}. ¿Te guardo un puesto?','Il reste peu de temps avant {event}. Je te garde une place ?')],
   'Dis que tu aimerais être devant ou demande une place derrière.',g('gustar',2,'cond'),
   step(l('{reaction} ¿Vienes con alguien?','{reaction} Tu viens avec quelqu’un ?'),
     'Tu viens seul ou avec deux amis ?',g('ir',0),
     [l('Voy solo.','Je viens seul.','Voy sola.','Solo.','Sola.','No, voy solo.','No, voy sola.','No.'),
      l('Voy con dos amigos.','Je viens avec deux amis.','Con dos amigos.','Sí, con dos amigos.','Voy con dos amigas.','Con dos amigas.')],
     [l('Entonces te guardo un solo puesto.','Alors je te garde une seule place.'),l('Busco tres puestos juntos.','Je cherche trois places côte à côte.')])],
  ['advice','Conseiller un ami qui hésite',2,routeAdvice,
   [l('Tengo media hora para llegar {place}. ¿Qué harías tú?','J’ai une demi-heure pour arriver {place}. Tu ferais quoi, toi ?'),
    l('Tengo que llegar {place} en media hora. ¿Me voy en taxi o a pie?','Je dois arriver {place} dans une demi-heure. Je prends un taxi ou j’y vais à pied ?')],
   'Conseille un taxi ou dis que tu ferais le trajet à pied.',g('hacer',0,'cond'),
   step(l('{reaction} ¿Tienes la dirección?','{reaction} Tu as l’adresse ?'),
     'Propose d’envoyer l’adresse ou la position.',g('mandar',0),
     [l('Te mando la dirección.','Je t’envoie l’adresse.','Te envío la dirección.','La dirección.','Te paso la dirección.'),
      l('Te mando la ubicación.','Je t’envoie la position.','La ubicación.','Te paso la ubicación.','Te envío la ubicación.')],
     [l('La pongo en el mapa.','Je la saisis sur la carte.'),l('Ya veo el punto en el mapa.','Je vois le point sur la carte.')]),
   step(l('¿Me esperas si llego tarde?','Tu m’attends si j’arrive en retard ?'),
     'Propose de l’attendre ou de lui laisser son billet.',g('esperar',0),
     [l('Sí, te espero.','Oui, je t’attends.','Te espero.','Claro.','Sí.'),
      l('Te dejo la entrada.','Je te laisse le billet.','Te dejo la boleta.','Te dejo tu entrada.','Te dejo tu boleta.')],
     [l('Te aviso cuando llegue.','Je te préviens quand j’arrive.'),l('La recojo en la taquilla.','Je vais le chercher au guichet.')])],
  ['fare','Sauver une réservation à deux',3,teamAdvice,
   [l('Quedan dos puestos para hoy. ¿Cuándo nos vamos a {city}?','Il reste deux places pour aujourd’hui. Quand est-ce qu’on part à {city} ?'),
    l('Podemos salir para {city} hoy. ¿Esperamos hasta mañana?','On peut partir pour {city} aujourd’hui. On attend demain ?')],
   'Propose de partir aujourd’hui ou demain s’il reste de la place.',g('deber',3,'cond'),
   step(l('{reaction} Hay dos puestos juntos. El regreso tiene que ser {limit}. ¿Los compro?','{reaction} Il y a deux places ensemble. Il faut rentrer {limit}. Je les achète ?'),
     'Retiens la limite du retour. Confirme l’achat ou demande le prix.',g('costar',4),
     [l('Sí, cómpralos.','Oui, achète-les.','Cómpralos.','Sí.','Dale.','Sí, compra los dos.'),
      l('¿Cuánto cuestan?','Ils coûtent combien ?','¿Cuánto valen?','¿Cuánto cuestan los dos?','¿Cuánto es?')],
     [l('Listo, ya los compré.','C’est bon, je les ai achetés.'),l('Cien mil pesos por los dos.','Cent mille pesos pour les deux.')]),
   step(l('¿Qué hacemos con el equipaje?','On fait quoi pour les bagages ?'),
     'Propose un seul sac pour deux ou deux valises.',g('llevar',3),
     [l('Llevamos un solo bolso.','On prend un seul sac.','Un solo bolso.','Un bolso para los dos.','Llevemos un solo bolso.','Un bolso.'),
      l('Llevamos dos maletas.','On prend deux valises.','Dos maletas.','Llevemos dos maletas.','Una maleta cada uno.')],
     [l('Compartimos el bolso.','On partage le sac.'),l('Voy a marcar las maletas.','Je vais étiqueter les valises.')]),
   recall(step(l('Se me olvidó el plazo. ¿Para cuándo tenemos que estar de vuelta?','J’ai oublié la date limite. Il faut être de retour pour quand ?'),
     'Rappelle la limite annoncée ou demande à ton ami de la confirmer.',g('volver',3),
     [l('Volvemos {limit}.','On rentre {limit}.','{limit}.','Tenemos que volver {limit}.','Hay que volver {limit}.','Tenemos que estar de vuelta {limit}.','Debemos volver {limit}.'),
      l('¿Me confirmas si es {limit}?','Tu me confirmes que c’est {limit} ?','¿Me confirmas que es {limit}?','¿Me puedes confirmar si es {limit}?','¿{limit}, cierto?','¿{limit}, verdad?','¿Era {limit}?','¿Tenemos que volver {limit}, cierto?')],
     [l('Voy a anotarlo.','Je vais le noter.'),l('Sí, acabo de revisar el mensaje.','Oui, je viens de vérifier le message.')]))]
]);

// The same French « à » leads to different plans for a pickup.
const links='theme-5';
const pickup=pair(links,[
  ['a','à (destination après ir)',explain(l('Voy a la estación.','Je vais à la station.','Ya voy a la estación.','Estoy yendo a la estación.','Estoy en camino a la estación.','Voy hacia la estación.','Voy para la estación.','Voy camino a la estación.','Estoy en camino.'),
    '« A » ou « en » ?','Je vais à la station → voy a la estación. La destination suit « a ».'),l('Te espero allá.','Je t’attends là-bas.')],
  ['en','à (lieu après estar)',explain(l('Estoy en la estación.','Je suis à la station.','Ya estoy en la estación.','En la estación.','Ya llegué a la estación.','Estoy ya en la estación.'),
    '« A » ou « en » ?','Je suis à la station → estoy en la estación. Pour situer quelqu’un, on emploie « en ».'),l('Voy por ti.','Je passe te prendre.')]
]);
const cancel=pair(links,[
  ['por','à cause de',explain(l('No voy por la lluvia.','Je n’y vais pas à cause de la pluie.','Por la lluvia.','No voy a ir por la lluvia.','No, por la lluvia.','No, no voy por la lluvia.','No voy porque está lloviendo.','Por el aguacero.'),
    'La cause ou le but ?','La pluie est la cause, « por la lluvia ». Pour indiquer le but, on dira « para sacar fotos », pour prendre des photos.'),
   l('Te envío el enlace para conectarte.','Je t’envoie le lien pour te connecter.')],
  ['aunque','même si',l('Voy aunque llueva.','J’y vais même s’il pleut.','Aunque llueva, voy.','Aunque llueva, voy a ir.','Sí, voy a pesar de la lluvia.','Sí, voy aunque llueva.','Voy a ir aunque llueva.','Voy a pesar de la lluvia.'),
   l('Te presto un paraguas.','Je te prête un parapluie.')]
]);
const detour=pair(links,[
  ['pero','mais (contraste)',l('Sí, pero solo hasta el puente.','Oui, mais seulement jusqu’au pont.','Sí, pero hasta el puente.','Sí, hasta el puente.','Sí, pero solamente hasta el puente.','Hasta el puente.','Pero solo hasta el puente.','Solo hasta el puente.'),
   l('Entonces bajamos en el puente.','Alors on descend au pont.')],
  ['sino','mais plutôt (correction)',explain(l('No vamos en bus, sino en bicicleta.','On n’y va pas en bus, mais à vélo.','No en bus, sino en bicicleta.','No, mejor vamos en bici.','Mejor vamos en bici.','No, mejor vamos en bicicleta.','No, vamos en bicicleta.','No en bus, sino en bici.','No vamos en bus, sino en bici.','En bici.','En bicicleta.','No, vamos en bici.'),
    '« Pero » ou « sino » ?','« Pero » ajoute une réserve. Après « no », « sino » remplace un élément par un autre.'),l('Voy a buscar mi casco.','Je vais chercher mon casque.')]
]);
const startAt={
  yours:l('Paso por tu casa y salimos juntos.','Je passe chez toi et on part ensemble.'),
  mine:l('Salimos juntos de mi casa.','On part ensemble de chez moi.')
};
const connections=book(links,[
  {trip:l('el partido','le match'),venue:l('la reunión','la réunion'),zone:l('la plaza','la place')},
  {trip:l('la carrera','la course'),venue:l('la clase','le cours'),zone:l('la iglesia','l’église')},
  {trip:l('el desfile','le défilé'),venue:l('el taller','l’atelier'),zone:l('la biblioteca','la bibliothèque')}
].map(scene=>({...scene,...startAt})),[
  ['station','Situer un ami sur son trajet',1,pickup,[
    l('Ya terminó {trip}. ¿Dónde estás?','Tu es où maintenant que {trip} vient de finir ?'),
    l('Terminó {trip} y hay mucha gente. ¿Ya llegaste a la estación?','Il y a du monde après {trip}. Tu es déjà à la station ?')],
   'Tu vas à la station ou tu t’y trouves déjà ?',g('estar',0),
   step(l('{reaction} ¿En qué parte nos vemos?','{reaction} On se retrouve à quel endroit ?'),
     'Précise la sortie ou le guichet.',g('ver',3),
     [l('Nos vemos en la salida.','On se retrouve à la sortie.','En la salida.','A la salida.','En la puerta de salida.'),
      l('Nos vemos en la taquilla.','On se retrouve au guichet.','En la taquilla.','Junto a la taquilla.')],
     [l('Me quedo afuera.','Je reste dehors.'),l('Voy a la taquilla.','Je vais au guichet.')])],
  ['weather','Maintenir une sortie sous la pluie',2,cancel,
   [l('Está lloviendo. Tenemos {venue} de fotografía esta tarde. ¿Vas a venir?','Il pleut. On a {venue} photo cet après-midi. Tu comptes venir ?'),
    l('Tenemos {venue} de fotografía esta tarde y no para de llover. ¿Qué vas a hacer?','On a {venue} photo cet après-midi et il pleut sans arrêt. Tu vas faire quoi ?')],
   'Renonce à cause de la pluie ou maintiens ta venue malgré la pluie.',g('ir',0),
   step(l('{reaction} ¿A qué hora puedes empezar?','{reaction} Tu peux commencer à quelle heure ?'),
     'Propose deux heures ou trois heures.',g('poder',0),
     [l('Puedo empezar a las dos.','Je peux commencer à deux heures.','A las dos.','Puedo a las dos.'),
      l('Puedo empezar a las tres.','Je peux commencer à trois heures.','A las tres.','Puedo a las tres.')],
     [l('Reservo de dos a cuatro.','Je réserve de deux à quatre.'),l('Reservo de tres a cinco.','Je réserve de trois à cinq.')]),
   step(l('¿Para qué necesitas las fotos?','Il te faut les photos pour quoi faire ?'),
     'Tu veux les imprimer ou les partager ?',g('querer',0),
     [l('Las quiero para imprimirlas.','Je les veux pour les imprimer.','Para imprimirlas.','Quiero imprimirlas.'),
      l('Las quiero para compartirlas.','Je les veux pour les partager.','Para compartirlas.','Quiero compartirlas.')],
     [l('Te mando los archivos grandes.','Je t’envoie les gros fichiers.'),l('Te paso el enlace del álbum.','Je te passe le lien de l’album.')])],
  ['detour','Corriger un trajet mal compris',3,detour,
   [l('Para llegar a {zone}, ¿vamos en bus?','Pour arriver près de {zone}, on prend le bus ?'),
    l('Ana dice que vamos en bus a {zone}. ¿Es así?','Ana dit qu’on va en bus à {zone}. C’est bien ça ?')],
   'Accepte le bus jusqu’au pont ou rectifie en proposant le vélo.',g('ir',3),
   remember({plan:['yours','mine']},step(l('{reaction} Ana nos espera cerca de {zone}. ¿Desde dónde salimos?','{reaction} Ana nous attend près de {zone}. On part d’où ?'),
     'Retiens le lieu d’arrivée. Propose chez toi ou chez ton ami.',g('salir',3),
     [l('Salimos desde mi casa.','On part de chez moi.','Desde mi casa.','De mi casa.','Salimos de mi casa.'),
      l('Salimos desde tu casa.','On part de chez toi.','Desde tu casa.','De tu casa.','Salimos de tu casa.')],
     [l('Ya sé cómo llegar a tu casa.','Je sais comment aller chez toi.'),l('Te mando mi dirección.','Je t’envoie mon adresse.')])),
   step(l('¿Esperamos a Luis?','On attend Luis ?'),
     'Attends parce qu’il est proche ou pars parce qu’il arrive tard.',g('estar',2),
     [l('Sí, porque está cerca.','Oui, parce qu’il est tout près.','Porque está cerca.','Sí, está cerca.','Está cerca.'),
      l('No, porque llega tarde.','Non, parce qu’il arrive en retard.','Porque llega tarde.','No, llega tarde.','Llega tarde.')],
     [l('Le doy cinco minutos.','Je lui laisse cinq minutes.'),l('Le aviso que no lo esperamos.','Je lui dis qu’on ne l’attend pas.')]),
   recall(step(l('¿Dónde nos espera Ana?','Où est-ce qu’Ana nous attend ?'),
     'Rappelle le repère ou demande à ton ami de confirmer le lieu.',g('esperar',2),
     [l('Nos espera cerca de {zone}.','Elle nous attend près de {zone}.','Cerca de {zone}.','Está cerca de {zone}.','Ana nos espera cerca de {zone}.','Nos está esperando cerca de {zone}.','Ana está cerca de {zone}.'),
      l('¿Me confirmas que es cerca de {zone}?','Tu me confirmes que c’est près de {zone} ?','¿Me confirmas si es cerca de {zone}?','¿Era cerca de {zone}?','¿Es cerca de {zone}?','¿Cerca de {zone}, cierto?')],
     [l('Ya sé dónde queda. {plan}','Je sais où c’est. {plan}'),l('Sí, eso dice el mensaje. {plan}','Oui, c’est écrit dans le message. {plan}')]))]
]);

// A past trip, a usual trip and a journey in progress need different help.
const travel='theme-6';
const routine=pair(travel,[
  ['viajo','je voyage',l('Viajo todos los meses.','Je voyage tous les mois.','Viajo cada mes.','Sí, viajo cada mes.','Sí, viajo todos los meses.','Viajo una vez al mes.','Todos los meses.','Cada mes.'),
   l('Te sirve un pase mensual.','Un abonnement mensuel te conviendrait.')],
  ['viajaba','je voyageais',explain(l('Antes viajaba todos los meses.','Avant, je voyageais tous les mois.','Viajaba todos los meses.','Antes viajaba cada mes.','Antes sí.','Antes sí, ahora no.','Antes sí viajaba cada mes.'),
    'Pourquoi « viajaba » ?','Comme « je voyageais », l’imparfait décrit une ancienne habitude. « Viajé » raconterait un voyage terminé.'),
   l('Entonces te muestro las tarifas por viaje.','Alors je te montre les tarifs par trajet.')]
]);
const journey=pair(travel,[
  ['estoy viajando','je suis en train de voyager',explain(l('Todavía estoy viajando.','Je suis encore en route.','Estoy viajando.','Sigo viajando.','Aún estoy viajando.','Todavía estoy en camino.'),
    'Un trajet en cours','« Estoy viajando » indique que tu es en plein trajet. « Viajé » présente le voyage comme terminé.'),
   l('Te espero en la terminal.','Je t’attends au terminal.')],
  ['viajé','j’ai voyagé',l('Viajé ayer y ya llegué.','J’ai voyagé hier et je suis déjà sur place.','Viajé ayer.','Ya llegué ayer.','Llegué ayer.','Ya estoy aquí desde ayer.','Estoy aquí desde ayer.','Viajé ayer y ya estoy aquí.'),
   l('Entonces paso a recogerte en el hotel.','Alors je passe te prendre à l’hôtel.')]
]);
const plans=pair(travel,[
  ['voy a viajar','je vais voyager',l('Voy a viajar este mes.','Je vais voyager ce mois-ci.','Este mes.','Viajo este mes.','Voy a viajar este mismo mes.'),
   l('Busco fechas para este mes.','Je cherche des dates pour ce mois-ci.')],
  ['viajaría','je voyagerais',explain(l('Viajaría si fuera más barato.','Je voyagerais si c’était moins cher.','Si fuera más barato, viajaría.','Viajaría si fuera más barato el viaje.','Viajaría si el viaje fuera más barato.','Viajaría si costara menos.','Viajaría si fuera más económico.'),
    'Je voyagerai ou je voyagerais ?','« Viajaré » annonce le projet. « Viajaría » le présente comme une possibilité qui dépend du prix.'),
   l('Voy a revisar las ofertas.','Je vais regarder les offres.')]
]);
const travelTimes=book(travel,[
  {city:l('Cali','Cali'),day:l('el lunes','lundi'),instead:l('el martes','mardi')},
  {city:l('Bogotá','Bogotá'),day:l('el viernes','vendredi'),instead:l('el sábado','samedi')},
  {city:l('Medellín','Medellín'),day:l('el jueves','jeudi'),instead:l('el viernes','vendredi')}
].map(scene=>({...scene,air:l('en avión','en avion'),bus:l('en bus','en bus')})),[
  ['pass','Choisir un abonnement de voyage',1,routine,[
    l('¿Sigues viajando a {city} cada mes?','Tu voyages toujours à {city} chaque mois ?'),
    l('Tenemos pases para {city}. ¿Con qué frecuencia viajas?','On a des abonnements pour {city}. Tu voyages à quelle fréquence ?')],
   'Dis si tu voyages tous les mois ou si c’était ton ancienne habitude.',g('viajar',0,'impf'),
   step(l('{reaction} ¿Prefieres salir de día o de noche?','{reaction} Tu préfères partir de jour ou de nuit ?'),
     'Choisis entre le jour et la nuit.',g('preferir',0),
     [l('Prefiero salir de día.','Je préfère partir de jour.','De día.','Prefiero de día.','Durante el día.'),
      l('Prefiero salir de noche.','Je préfère partir de nuit.','De noche.','Prefiero de noche.','Por la noche.')],
     [l('Te muestro las salidas de la mañana.','Je te montre les départs du matin.'),l('Hay un bus a las nueve de la noche.','Il y a un bus à neuf heures du soir.')])],
  ['pickup','Prévenir la personne qui vient te chercher',2,journey,
   [l('¿Sigues de viaje o ya estás en {city}?','Tu es toujours en route ou déjà à {city} ?'),
    l('Ya estoy en {city}. ¿Cómo va tu viaje?','Je suis déjà à {city}. Tu en es où dans ton voyage ?')],
   'Tu voyages encore ou tu as fait le trajet hier ?',g('estar',0),
   step(l('{reaction} ¿Cuántos vienen?','{reaction} Vous êtes combien ?'),
     'Vous êtes deux ou quatre ?',g('ser',3),
     [l('Somos dos.','On est deux.','Dos.','Venimos dos.'),
      l('Somos cuatro.','On est quatre.','Cuatro.','Venimos cuatro.')],
     [l('Voy en mi carro.','Je prends ma voiture.'),l('Voy en la camioneta.','Je prends la grande voiture.')]),
   step(l('¿Cómo te aviso cuando esté afuera?','Comment je te préviens quand je suis devant ?'),
     'Demande un appel ou un message.',g('poder',1),
     [l('¿Me puedes llamar?','Tu peux m’appeler ?','Llámame.','¿Puedes llamarme?','Una llamada.','Por teléfono.'),
      l('¿Me puedes mandar un mensaje?','Tu peux m’envoyer un message ?','Mándame un mensaje.','Un mensaje.','Escríbeme.','¿Puedes enviarme un mensaje?')],
     [l('Te llamo apenas llegue.','Je t’appelle dès que j’arrive.'),l('Te escribo cuando llegue.','Je t’écris en arrivant.')])],
  ['deal','Négocier une date à prix réduit',3,plans,
   [l('¿Qué planes tienes para viajar a {city}?','Tu envisages quoi pour ton voyage à {city} ?'),
    l('Hay pasajes para {city}. ¿Tienes algo en mente?','Il y a des billets pour {city}. Tu as déjà une idée ?')],
   'Tu vas voyager ce mois-ci ou tu le ferais si c’était moins cher ?',g('viajar',0,'cond'),
   remember({mode:['air','bus']},step(l('{reaction} El descuento solo vale {day}. ¿Quieres viajar en avión o en bus?','{reaction} La réduction vaut seulement pour {day}. Tu préfères l’avion ou le bus ?'),
     'Retiens le jour de la réduction. Annonce ton choix au futur.',g('viajar',0,'fut'),
     [l('Viajaré en avión.','Je voyagerai en avion.','En avión.','Voy a viajar en avión.','En avión viajaré.'),
      l('Viajaré en bus.','Je voyagerai en bus.','En bus.','En autobús.','Voy a viajar en bus.','Viajaré en autobús.')],
     [l('Reviso los vuelos.','Je regarde les vols.'),l('Consulto los horarios de la terminal.','Je consulte les horaires du terminal.')])),
   step(l('¿Necesitas también el regreso?','Il te faut aussi le retour ?'),
     'Choisis l’aller simple ou l’aller-retour.',g('querer',0),
     [l('Quiero solo la ida.','Je veux seulement l’aller.','Solo ida.','Solo la ida.','No, solo ida.','No.'),
      l('Quiero ida y vuelta.','Je veux l’aller-retour.','Ida y vuelta.','Sí, ida y vuelta.','Sí.','Ida y regreso.')],
     [l('Dejo el regreso abierto.','Je laisse le retour en suspens.'),l('Incluyo el regreso.','J’ajoute le retour.')]),
   recall(step(l('¿Entonces sales {instead}?','Alors tu pars {instead} ?'),
     'Garde la réduction en corrigeant le jour ou accepte le changement sans réduction.',g('salir',0),
     [l('Salgo {day}.','Je pars {day}.','{day}.','No, {day}.','Salgo {day} para tener el descuento.','El descuento es {day}.','Me voy {day}.','Mejor {day}.','Prefiero {day}.'),
      l('Sí, salgo {instead}.','Oui, je pars {instead}.','Sí, {instead}.','{instead}.','Salgo {instead}.','Sí.')],
     [l('Perfecto, te aplico el descuento para viajar {mode}.','Parfait, tu profites de la réduction pour voyager {mode}.'),l('Entonces pagas la tarifa normal para viajar {mode}.','Alors tu paies le tarif normal pour voyager {mode}.')]))]
]);

// Subject pronouns matter when assigning people to two different jobs.
// Keep the valid shorter alternatives, but don't award an omitted pronoun.
const actors='theme-11';
const lead=pair(actors,[
  ['yo','je',explain(l('Yo voy primero.','Moi, je passe en premier.','Yo.','Voy yo.','Voy primero.','Voy yo primero.','Yo primero.','Yo hablo primero.','Primero yo.','Yo empiezo.','Empiezo yo.'),
    'Faut-il toujours dire « yo » ?','« Voy » indique déjà qui parle. « Yo » insiste sur la personne qui commence.'),
   l('Tú abres y yo sigo.','Tu commences et je prends la suite.')],
  ['tú','tu (tutoiement)',l('Tú vas primero.','Toi, tu passes en premier.','Tú.','Vas tú.','Vas primero.','Vas tú primero.','Tú primero.','Tú hablas primero.','Primero tú.','Tú empiezas.','Empieza tú.'),
   l('Empiezo yo y luego sigues tú.','Je commence et tu prends la suite.')]
]);
const drivers=pair(actors,[
  ['él','il',explain(l('Él maneja.','C’est lui qui conduit.','Él.','Maneja él.','Él conduce.','Conduce él.','Va a manejar él.','Él va a manejar.','Andrés.','Maneja Andrés.','Andrés maneja.'),
    'Pourquoi « él » avec un accent ?','« Él » désigne une personne. Sans accent, « el » est l’article de « el carro ».'),
   l('Le doy las llaves a Andrés.','Je donne les clés à Andrés.')],
  ['ella','elle',l('Ella maneja.','C’est elle qui conduit.','Ella.','Maneja ella.','Ella conduce.','Conduce ella.','Va a manejar ella.','Ella va a manejar.','Sara.','Maneja Sara.','Sara maneja.'),
   l('Le paso las llaves a Sara.','Je passe les clés à Sara.')]
]);
const group=pair(actors,[
  ['nosotros','nous (groupe masculin ou mixte)',l('Nosotros llevamos el agua.','C’est nous qui apportons l’eau.','Nosotros.','La llevamos nosotros.','La traemos nosotros.','Nosotros la traemos.','Nosotros traemos el agua.','Traemos el agua nosotros.','Llevamos el agua nosotros.','Nosotros la llevamos.'),
   l('Entonces ustedes se encargan del agua.','Alors c’est vous qui vous occupez de l’eau.')],
  ['ustedes','vous (plusieurs personnes)',explain(l('Ustedes llevan el agua.','C’est vous qui apportez l’eau.','Ustedes.','La llevan ustedes.','Ustedes traen el agua.','La traen ustedes.','Ustedes la traen.','Traen el agua ustedes.','Llevan el agua ustedes.','Ustedes la llevan.'),
    'Comment dire « vous » au groupe ?','En Colombie, « ustedes » s’adresse à plusieurs personnes. Le verbe prend la même forme qu’avec « ellos ».'),
   l('Entonces el agua nos toca a nosotros.','Alors l’eau, c’est pour notre équipe.')]
]);
const people=book(actors,[
  {event:l('el ensayo','la répétition'),city:l('Cali','Cali'),gear:l('las sillas','les chaises'),place:l('la cancha','le terrain')},
  {event:l('la entrevista','l’entretien'),city:l('Palmira','Palmira'),gear:l('las mesas','les tables'),place:l('la piscina','la piscine')},
  {event:l('la presentación','la présentation'),city:l('Buga','Buga'),gear:l('las carpas','les tentes'),place:l('la pista','la piste')}
].map(scene=>({...scene,early:l('a las siete','à sept heures'),late:l('a las ocho','à huit heures')})),[
  ['first','Répartir les prises de parole',1,lead,[
    l('Para {event}, ¿quién va primero?','Pour {event}, qui passe en premier ?'),
    l('Tenemos dos turnos para {event}. ¿Tú o yo primero?','On a deux tours pour {event}. Toi ou moi en premier ?')],
   'Dis qui commence, toi ou ton ami.',g('ir',0),
   step(l('{reaction} ¿Cuánto habla cada uno?','{reaction} On parle combien de temps chacun ?'),
     'Propose une ou deux minutes par personne.',g('tener',3),
     [l('Tenemos un minuto cada uno.','On a une minute chacun.','Un minuto.','Un minuto cada uno.','Un minuto por persona.'),
      l('Tenemos dos minutos cada uno.','On a deux minutes chacun.','Dos minutos.','Dos minutos cada uno.','Dos minutos por persona.')],
     [l('Entonces son dos minutos en total.','Ça fait donc deux minutes au total.'),l('Listo, pongo cuatro minutos en el reloj.','Ça marche, je règle le minuteur sur quatre minutes.')])],
  ['driver','Désigner qui prend le volant',2,drivers,
   [l('¿Quién maneja hasta {city}, Andrés o Sara?','Qui conduit jusqu’à {city}, Andrés ou Sara ?'),
    l('Andrés y Sara van a {city}. ¿A quién le doy las llaves del carro?','Andrés et Sara vont à {city}. À qui je donne les clés de la voiture ?')],
   'Réponds avec le pronom pour lui ou pour elle.',g('manejar',2),
   step(l('{reaction} ¿Quién lleva el mapa?','{reaction} Qui s’occupe de la carte ?'),
     'Donne ce rôle à ton ami ou prends-le toi-même.',g('llevar',0),
     [l('Yo llevo el mapa.','C’est moi qui prends la carte.','Yo.','Lo llevo yo.','Yo lo llevo.','Llevo el mapa.'),
      l('Tú llevas el mapa.','C’est toi qui prends la carte.','Tú.','Lo llevas tú.','Tú lo llevas.','Llévalo tú.')],
     [l('Aquí tienes el mapa.','Voilà la carte.'),l('Lo guardo en mi bolso.','Je la range dans mon sac.')]),
   step(l('¿Y dónde se sientan los niños?','Et les enfants, ils s’assoient où ?'),
     'Les enfants vont derrière toi ou derrière ton ami ?',g('ir',4),
     [l('Ellos van detrás de mí.','Ils vont derrière moi.','Detrás de mí.','Van detrás de mí.'),
      l('Ellos van detrás de ti.','Ils vont derrière toi.','Detrás de ti.','Van detrás de ti.')],
     [l('Dejo libre el espacio detrás de ti.','Je laisse la place libre derrière toi.'),l('Quito mis cosas del asiento de atrás.','J’enlève mes affaires du siège arrière.')])],
  ['teams','Coordonner deux équipes et les bénévoles',3,group,
   [l('Tu equipo y el mío van a preparar {place}. ¿Quién lleva el agua?','Ton équipe et la mienne vont préparer {place}. Qui apporte l’eau ?'),
    l('Hay dos equipos para preparar {place}. ¿A cuál le toca llevar el agua?','On a deux équipes pour préparer {place}. Laquelle s’occupe de l’eau ?')],
   'Réponds au nom de ton groupe mixte ou confie l’eau à l’autre équipe.',g('llevar',3),
   step(l('{reaction} Las voluntarias traen {gear}. ¿Necesitamos más gente?','{reaction} Nos bénévoles apportent {gear}. Il faut plus de monde ?'),
     'Retiens ce que les bénévoles apportent. Demande deux personnes de plus ou dis que vous êtes assez.',g('necesitar',3),
     [l('Necesitamos dos personas más.','Il nous faut deux personnes de plus.','Dos más.','Dos personas más.','Sí, dos personas más.'),
      l('Somos suficientes.','On est assez nombreux.','No, somos suficientes.','No hace falta.','Ya somos suficientes.','No.')],
     [l('Llamo a dos amigos.','J’appelle deux amis.'),l('Cierro la lista.','Je ferme la liste.')]),
   remember({hour:['early','late']},step(l('¿A qué hora abrimos las puertas?','À quelle heure on ouvre les portes ?'),
     'Choisis sept ou huit heures.',g('abrir',3),
     [l('Abrimos a las siete.','On ouvre à sept heures.','A las siete.','A las siete de la mañana.'),
      l('Abrimos a las ocho.','On ouvre à huit heures.','A las ocho.','A las ocho de la mañana.')],
     [l('Llego a las seis y media.','J’arrive à six heures et demie.'),l('Llego a las siete y media.','J’arrive à sept heures et demie.')])),
   recall(step(l('Las voluntarias están en camino. ¿Qué traen?','Nos bénévoles sont en route. Elles apportent quoi ?'),
     'Rappelle ce qu’elles apportent ou demande confirmation en nommant le matériel.',g('traer',4),
     [l('Ellas traen {gear}.','Elles apportent {gear}.','Traen {gear}.','{gear}.','Ellas llevan {gear}.','Son {gear}.','Las voluntarias traen {gear}.'),
      l('¿Me confirmas si ellas traen {gear}?','Tu me confirmes qu’elles apportent {gear} ?','¿Puedes confirmar si traen {gear}?','¿Me confirmas si traen {gear}?','¿Son {gear}, cierto?','¿Me confirmas que traen {gear}?','¿Traen {gear}, verdad?')],
     [l('¡Eso! Les dejo espacio en la entrada. Abrimos {hour}.','C’est ça ! Je leur laisse de la place à l’entrée. On ouvre {hour}.'),l('Sí, acaban de mandarme una foto. Abrimos {hour}.','Oui, elles viennent de m’envoyer une photo. On ouvre {hour}.')]))]
]);

// Tie each clitic to a concrete antecedent. A French suitcase and a Spanish
// maleta agree, but word order changes when the indirect object is added.
const objects='theme-12';
const luggage=pair(objects,[
  ['lo','le, pour remplacer le passeport',l('Lo tengo.','Je l’ai, le passeport.','Yo lo tengo.','Lo tengo yo.','Tengo el pasaporte.','El pasaporte.'),
    l('Entonces busco la maleta.','Alors je cherche la valise.')],
  ['la','la, pour remplacer la valise',explain(l('La tengo.','Je l’ai, la valise.','Yo la tengo.','La tengo yo.','Tengo la maleta.','La maleta.'),
    'Que remplace « la » ?','En français, « je l’ai » cache le genre. Ici, « la » reprend la maleta et « lo » reprend el pasaporte.'),
    l('Entonces busco el pasaporte.','Alors je cherche le passeport.')]
]);
const tickets=pair(objects,[
  ['los','les, pour remplacer les billets',explain(l('Los encontré.','Je les ai trouvés, les billets.','Ya los encontré.','Los encontré ya.','Encontré los dos boletos.','Los tengo.','Encontré los boletos.','Los boletos.'),
    'Pourquoi « los » ?','Le français emploie « les » pour les deux objets. En espagnol, « los » reprend los boletos et « las » reprend las llaves.'),
   l('Entonces faltan las llaves.','Alors il manque les clés.')],
  ['las','les, pour remplacer les clés',l('Las encontré.','Je les ai trouvées, les clés.','Ya las encontré.','Las tengo.','Las encontré ya.','Encontré las llaves.','Las llaves.'),
   l('Entonces faltan los boletos.','Alors il manque les billets.')]
]);
const gifts=pair(objects,[
  ['se lo','le lui (un livre)',explain(l('Se lo doy yo.','C’est moi qui le lui donne.','Se lo doy.','Yo se lo doy.','Yo voy a dárselo.','Se lo voy a dar.','Voy a dárselo.','Le doy el libro.','El libro.'),
     'Pourquoi « se lo » ?','« Le » pour la destinataire devient « se » devant « lo ». En espagnol, la personne précède l’objet.'),
   l('Yo le doy las flores.','Moi, je lui donne les fleurs.')],
  ['se las','les lui (des fleurs)',explain(l('Se las doy yo.','C’est moi qui les lui donne.','Se las doy.','Yo se las doy.','Yo voy a dárselas.','Se las voy a dar.','Voy a dárselas.','Le doy las flores.','Las flores.'),
     'Pourquoi « se las » ?','« Se » reprend la personne qui les reçoit. « Las » reprend las flores. La forme « se » ne te dit pas combien il y a de fleurs.'),
   l('Yo le doy el libro.','Moi, je lui donne le livre.')]
]);
const handoff=book(objects,[
  {site:l('en el hotel','à l’hôtel'),show:l('el concierto','le concert'),name:l('Ana','Ana'),recipient:l('a Ana','à Ana')},
  {site:l('en la terminal','au terminal'),show:l('la obra','la pièce'),name:l('Sofía','Sofía'),recipient:l('a Sofía','à Sofía')},
  {site:l('en el aeropuerto','à l’aéroport'),show:l('la película','le film'),name:l('Luisa','Luisa'),recipient:l('a Luisa','à Luisa')}
].map(scene=>({...scene,one:l('tu firma','ta signature'),both:l('las dos firmas','les deux signatures')})),[
  ['carry','Vérifier qui a quoi au départ',1,luggage,[
    l('Estoy {site}. ¿Qué tienes tú, el pasaporte o la maleta?','Je suis {site}. Tu as quoi, toi, le passeport ou la valise ?'),
    l('Aquí {site} nadie sabe nada. ¿Tú tienes el pasaporte o la maleta?','Ici {site}, personne ne sait rien. Tu as le passeport ou la valise ?')],
   'Dis que tu as le passeport ou la valise en remplaçant l’objet par un pronom.',g('tener',0),
   step(l('{reaction} ¿Te llamo cuando tenga noticias?','{reaction} Je t’appelle dès que j’ai du nouveau ?'),
     'Demande un appel ou une photo.',g('poder',1),
     [l('¿Me puedes llamar?','Tu peux m’appeler ?','Sí.','Llámame.','Sí, llámame.','¿Me puedes llamar?'),
      l('¿Me puedes mandar una foto?','Tu peux m’envoyer une photo ?','Mándame una foto.','Una foto.','Mejor una foto.','¿Me mandas una foto?')],
     [l('Te llamo en cuanto sepa algo.','Je t’appelle dès que j’ai des nouvelles.'),l('Te mando la foto por el chat.','Je t’envoie la photo sur le chat.')])],
  ['tickets','Retrouver les billets avant une sortie',2,tickets,
   [l('Ya casi empieza {show}. ¿Qué encontraste, los boletos o las llaves?','On va être en retard pour {show}. Tu as trouvé les billets ou les clés ?'),
    l('¿Encontraste las llaves o los boletos para {show}?','Tu as trouvé les clés ou les billets pour {show} ?')],
   'Réponds au passé avec le pronom pour les billets ou les clés.',g('encontrar',0,'pret'),
   step(l('{reaction} ¿Dónde busco?','{reaction} Je cherche où ?'),
     'Propose le sac ou la table.',g('poder',1),
     [l('Puedes buscar en el bolso.','Tu peux chercher dans le sac.','En el bolso.','Busca en el bolso.','En la bolsa.'),
      l('Puedes buscar en la mesa.','Tu peux chercher sur la table.','En la mesa.','Sobre la mesa.','Busca en la mesa.')],
     [l('Abro el bolso. ¡Aquí están!','J’ouvre le sac. Les voilà !'),l('Miro en la mesa. ¡Aquí están!','Je regarde sur la table. Les voilà !')]),
   step(l('¿Quieres que vaya contigo?','Tu veux que je vienne avec toi ?'),
     'Propose d’y aller ensemble ou dis que tu pars sans ton ami.',g('ir',0),
     [l('Sí, voy contigo.','Oui, j’y vais avec toi.','Voy contigo.','Sí.','Vamos juntos.','Ven conmigo.','Contigo.'),
      l('Voy sin ti.','J’y vais sans toi.','No, voy sin ti.','Sin ti.','Voy solo.','Voy sola.')],
     [l('Listo, salimos juntos.','Ça marche, on part ensemble.'),l('Nos vemos allá.','On se voit là-bas.')])],
  ['gifts','Répartir les cadeaux sans les renommer',3,gifts,
   [l('Tenemos un libro y unas flores para {name}. ¿Qué le das tú?','On a un livre et des fleurs pour {name}. Qu’est-ce que tu lui donnes, toi ?'),
    l('¿Le das el libro o las flores a {name}? Yo le doy el otro regalo.','Tu offres le livre ou les fleurs à {name} ? Je lui donne l’autre cadeau.')],
   'Retiens son prénom. Dis que tu lui donnes le livre ou les fleurs, avec deux pronoms.',g('dar',0),
   step(l('{reaction} Tengo una foto de los regalos. ¿Qué hago con ella?','{reaction} J’ai une photo des cadeaux. J’en fais quoi ?'),
     'Demande à ton ami de te l’envoyer ou de la garder.',g('poder',1),
     [l('¿Me la puedes mandar?','Tu peux me l’envoyer ?','Mándamela.','¿Me la mandas?','¿Me la envías?','¿Puedes mandármela?'),
      l('¿La puedes guardar?','Tu peux la garder ?','Guárdala.','¿Puedes guardarla?','Mejor guárdala.')],
     [l('Te la mando ahora.','Je te l’envoie maintenant.'),l('La guardo en el teléfono.','Je la garde sur mon téléphone.')]),
   remember({signatures:['one','both']},step(l('¿Quién firma la tarjeta?','Qui signe la carte ?'),
     'Propose de signer seul ou à deux.',g('firmar',0),
     [l('La firmo yo.','Je la signe moi-même.','Yo la firmo.','Yo.','La firmo.'),
      l('La firmamos los dos.','On la signe tous les deux.','Los dos.','La firmamos juntos.','Firmamos los dos.')],
     [l('Te paso el esfero.','Je te passe le stylo.'),l('Dejo espacio para las dos firmas.','Je laisse de la place pour les deux signatures.')])),
   recall(step(l('¿A quién le damos la tarjeta con los regalos?','À qui on donne la carte avec les cadeaux ?'),
     'Dis à qui va la carte ou demande confirmation en citant son prénom.',g('dar',3),
     [l('Se la damos {recipient}.','On la donne {recipient}.','{recipient}.','Le damos la tarjeta {recipient}.','{name}.','Para {name}.','Le damos la tarjeta y los regalos {recipient}.','La tarjeta es para {name}.'),
      l('¿Me confirmas si es para {name}?','Tu me confirmes que c’est pour {name} ?','¿Me confirmas que es para {name}?','¿Puedes confirmar si es para {name}?','¿Es para {name}?','¿Para {name}, cierto?','¿Era para {name}?')],
     [l('Listo, la tarjeta lleva {signatures}.','Parfait, la carte porte {signatures}.'),l('Sí, es para {name}. Aquí está la tarjeta con {signatures}.','Oui, c’est pour {name}. Voici la carte avec {signatures}.')]))]
]);

// Let what is open, available or too expensive determine the next stop.
const adjectives='theme-13';
const vacancy=pair(adjectives,[
  ['lleno','plein (masculin singulier)',l('Está lleno.','Il est plein.','Ya está lleno.','Está completo.','Está muy lleno.','Está completamente lleno.','No hay espacio.','No hay cupo.'),
   l('Busquemos otro lugar.','Cherchons un autre endroit.')],
  ['libre','libre, disponible (singulier)',explain(l('Hay una mesa libre.','Il y a une table libre.','Queda una mesa libre.','Sí, hay una mesa libre.','Hay una mesa libre todavía.','Todavía hay una mesa libre.','Hay una libre.','Hay una mesa disponible.','Hay espacio.'),
    '« Libre » change-t-il au féminin ?','On dit « un puesto libre » et « una mesa libre ». Au pluriel, « dos mesas libres ».'),
   l('Voy a pedir esa mesa.','Je vais demander cette table.')]
]);
const shops=pair(adjectives,[
  ['abiertos','ouverts (masculin pluriel)',l('Los mercados están abiertos.','Les marchés sont ouverts.','Están abiertos.','Los mercados siguen abiertos.','Los mercados están abiertos todavía.','Los mercados todavía están abiertos.'),
   l('Voy al mercado de la esquina.','Je vais au marché du coin.')],
  ['cerradas','fermées (féminin pluriel)',explain(l('Las tiendas están cerradas.','Les boutiques sont fermées.','Están cerradas.','Las tiendas ya están cerradas.','Ya cerraron las tiendas.'),
     'Pourquoi « cerradas » ?','La terminaison « -as » s’entend en espagnol. Elle reprend le féminin pluriel de « las tiendas ».'),
   l('Entonces pido a domicilio.','Alors je commande une livraison.')]
]);
const budget=pair(adjectives,[
  ['barato','bon marché (masculin singulier)',l('El menú es barato.','Le menu est bon marché.','Es barato.','El menú está barato.','El menú es muy barato.','Está barato.','El menú es económico.'),
   l('Pidamos el menú.','Prenons le menu.')],
  ['cara','chère (prix, féminin singulier)',explain(l('La sopa es cara.','La soupe est chère.','La sopa está cara.','La sopa es muy costosa.','Es cara.','Está cara.','La sopa es muy cara.'),
     '« Cara » est un adjectif ici','« Caro » s’accorde avec le nom. On dit « el menú es caro » et « la sopa es cara ».'),
   l('Mejor no pedimos sopa.','On ferait mieux de ne pas prendre de soupe.')]
]);
const agreement=book(adjectives,[
  {venue:l('el restaurante','le restaurant'),area:l('en San Antonio','à San Antonio'),food:l('los buñuelos','les beignets au fromage')},
  {venue:l('el café','le café'),area:l('en Granada','à Granada'),food:l('los tamales','les tamales')},
  {venue:l('el bar','le bar'),area:l('en el centro','dans le centre'),food:l('los patacones','les patacones')}
],[
  ['seat','Trouver une table pour le groupe',1,vacancy,[
    l('¿Cómo está {venue}? ¿Hay espacio?','Comment ça se présente pour {venue} ? Il y a de la place ?'),
    l('Me gusta {venue} de la esquina. ¿Todavía hay mesas?','J’aime bien {venue} du coin. Il reste des tables ?')],
   'Le lieu est plein ou il y a une table libre ?',g('estar',2),
   step(l('{reaction} ¿Cuántos somos?','{reaction} On est combien ?'),
     'Vous êtes trois ou six ?',g('ser',3),
     [l('Somos tres.','On est trois.','Tres.','Tres personas.'),
      l('Somos seis.','On est six.','Seis.','Seis personas.')],
     [l('Con una mesa pequeña nos basta.','Une petite table nous suffit.'),l('Nos hace falta una mesa grande.','Il nous faut une grande table.')])],
  ['hours','Organiser les courses avant la fermeture',2,shops,
   [l('¿Qué sabes de los mercados y las tiendas {area}?','Tu sais si les marchés et les boutiques sont ouverts {area} ?'),
    l('Voy de compras {area}. ¿Cómo están los mercados y las tiendas a esta hora?','Je pars faire les courses {area}. Les marchés et les boutiques sont ouverts à cette heure-ci ?')],
   'Les marchés sont ouverts ou les boutiques sont fermées ?',g('estar',4),
   step(l('{reaction} ¿Qué falta para la cena?','{reaction} Qu’est-ce qu’il manque pour le dîner ?'),
     'Demande de grosses tomates ou une petite pastèque.',g('necesitar',3),
     [l('Necesitamos tomates grandes.','Il nous faut de grosses tomates.','Tomates grandes.','Unos tomates grandes.','Faltan tomates grandes.'),
      l('Necesitamos una sandía pequeña.','Il nous faut une petite pastèque.','Una sandía pequeña.','Falta una sandía pequeña.')],
     [l('Pido un kilo.','J’en demande un kilo.'),l('Pido la más pequeña.','Je demande la plus petite.')]),
   step(l('¿Nos queda algo para tomar?','Il nous reste quelque chose à boire ?'),
     'Il reste de l’eau froide ou du jus frais.',g('quedar',2),
     [l('Queda agua fría.','Il reste de l’eau froide.','Agua fría.','Hay agua fría.','Nos queda agua fría.'),
      l('Queda jugo fresco.','Il reste du jus frais.','Jugo fresco.','Hay jugo fresco.','Nos queda jugo fresco.')],
     [l('Pongo el agua en la mesa.','Je mets l’eau sur la table.'),l('Traigo los vasos para el jugo.','J’apporte les verres pour le jus.')])],
  ['menu','Choisir un repas avec un budget serré',3,budget,
   [l('Tenemos poca plata. ¿Cómo ves los precios del menú y de la sopa {area}?','On a peu d’argent. Que penses-tu des prix du menu et de la soupe {area} ?'),
    l('Estamos {area}. ¿Qué te parecen el precio de la sopa y el del menú?','On est {area}. Tu penses quoi du prix de la soupe et de celui du menu ?')],
   'Le menu est bon marché ou la soupe est chère ?',g('ser',2),
   step(l('{reaction} Recomiendan {food}. ¿Cómo son las porciones?','{reaction} On recommande {food}. Comment sont les portions ?'),
     'Retiens la spécialité. Décris de grosses ou de petites portions.',g('ser',4),
     [l('Son grandes.','Elles sont grosses.','Grandes.','Las porciones son grandes.','Son muy grandes.'),
      l('Son pequeñas.','Elles sont petites.','Pequeñas.','Las porciones son pequeñas.','Son muy pequeñas.')],
     [l('Pedimos una para compartir.','On en prend une à partager.'),l('Pedimos dos porciones.','On prend deux portions.')]),
   step(l('¿Dividimos la cuenta?','On partage l’addition ?'),
     'Accepte de partager ou propose de payer cette fois.',g('pagar',0),
     [l('Sí, la dividimos.','Oui, on la partage.','Sí.','La dividimos.','Mitad y mitad.','A medias.'),
      l('Esta vez pago yo.','Cette fois, c’est moi qui paie.','Pago yo.','Yo pago.','Esta vez invito yo.','Te invito.')],
     [l('Voy a pedir dos cuentas.','Je vais demander deux additions.'),l('Gracias, la próxima vez invito yo.','Merci, la prochaine fois je t’invite.')]),
   recall(step(l('Laura quiere probar algo típico. ¿Qué nos recomendaron?','Laura veut goûter un plat typique. Qu’est-ce qu’on nous a recommandé ?'),
     'Nomme la spécialité ou conseille-la en disant que c’est délicieux.',g('ser',4),
     [l('Nos recomendaron {food}.','On nous a recommandé {food}.','{food}.','Recomendaron {food}.','Nos recomendaron probar {food}.'),
      l('Que pruebe {food}. Son muy ricos.','Qu’elle goûte {food}, c’est délicieux.','{food} son muy ricos.','{food} son ricos.','Que pruebe {food}, son ricos.','Que pruebe {food}. Son muy ricos.','Recomiendo {food}, son muy ricos.')],
     [l('Le mando una foto.','Je lui envoie une photo.'),l('Le digo que los pruebe.','Je lui dis de les goûter.')]))]
]);

export const grammarDecisions=[travelAdvice,connections,travelTimes,people,handoff,agreement];
