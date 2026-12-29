// Every opening is tied to a reviewed meaning in this particular topic.
// For word formation the French side of a card can itself be a question.
// Always supply an idiomatic French reply separately from that study cue.
import {book,pair,step} from './decisions.js';
import {sources} from './connections.js';
import {line as l,grammar as g} from './exchange.js';

function situations(id,settings,recipes){
  const pack='theme-'+id;
  const {items}=sources.find(s=>s.id===pack).group;
  return book(pack,settings,recipes.map(([key,title,tier,choices,...steps])=>[
    key,title,tier,pair(pack,choices.map(([es,...rest])=>{
      const matches=items.filter(c=>c.es===es);
      if(matches.length!==1)throw Error('Specify one meaning for '+es+' in '+pack);
      return [es,matches[0].fr,...rest];
    })),...steps
  ]));
}
const explain=(answer,title,body)=>({...answer,note:[title,body]});
const remember=turn=>({...turn,recallFact:true});
const days=[
  {day:l('el viernes','vendredi'),other:l('el sábado','samedi'),site:l('en San Antonio','à San Antonio')},
  {day:l('el sábado','samedi'),other:l('el domingo','dimanche'),site:l('en Granada','à Granada')},
  {day:l('el domingo','dimanche'),other:l('el viernes','vendredi'),site:l('en San Fernando','à San Fernando')}
];
const correctDay=remember(step(
  l('Entonces, ¿nos vemos {other}?','Alors, on se voit {other} ?'),
  'Rétablis le jour prévu ou demande confirmation.',g('quedar',3,'pret'),
  [l('No, quedamos para {day}.','Non, on avait dit {day}.','No, {day}.','{day}.','Quedamos para {day}.','Nos vemos {day}.'),
   l('¿No era {day}?','Ce n’était pas {day} ?','¿No habíamos quedado para {day}?','¿No habíamos dicho {day}?','¿Seguro que no era {day}?')],
  [l('Menos mal que me dijiste.','Heureusement que tu me l’as dit.'),l('Sí, tienes razón.','Oui, tu as raison.')]));
const notify=step(
  l('¿Quién avisa al grupo?','Qui prévient le groupe ?'),
  'Propose d’écrire au groupe ou demande à ton ami de le faire.',g('escribir',0),
  [l('Yo les escribo.','Je leur écris.','Les escribo.','Yo escribo al grupo.','Yo les aviso.','Les aviso yo.','Yo.'),
   l('¿Les puedes escribir tú?','Tu peux leur écrire ?','¿Puedes escribirles tú?','¿Les escribes tú?','¿Puedes avisarles?','Tú.')],
  [l('Gracias, quedo pendiente del mensaje.','Merci, je surveille mes messages.'),l('Listo, ya les mando un mensaje.','Ça marche, je leur envoie un message tout de suite.')]);
const send=step(
  l('¿Cómo te mando los detalles?','Comment je t’envoie les détails ?'),
  'Demande un message ou un courriel.',g('poder',1),
  [l('¿Me puedes mandar un mensaje?','Tu peux m’envoyer un message ?','Por mensaje.','Un mensaje.','Por mensaje, por favor.','Mándame un mensaje.'),
   l('¿Me puedes mandar un correo?','Tu peux m’envoyer un courriel ?','Por correo.','Por correo electrónico.','Un correo.','Por correo, por favor.','Mándame un correo.')],
  [l('Te escribo al celular.','Je t’écris sur ton téléphone.'),l('Busca el correo en unos minutos.','Regarde tes courriels dans quelques minutes.')]);
const campus=situations(2,days,[
  ['stop','Choisir où descendre du bus',1,[
    ['la universidad',explain(l('Me bajo en la universidad.','Je descends à l’université.','Bajo en la universidad.','En la universidad.','La universidad.','En la U.'),
      'Comment reconnaître « universidad » ?','La fin française en -té correspond souvent à -dad ou -tad. On dit la universidad et la libertad.'),
      l('Te espero en la entrada del campus.','Je t’attends à l’entrée du campus.')],
    ['la panadería',l('Me bajo en la panadería.','Je descends à la boulangerie.','Bajo en la panadería.','En la panadería.','La panadería.','Frente a la panadería.'),
      l('Te espero donde venden pan.','Je t’attends là où on vend du pain.')]
  ],[l('Ya estoy {site}. ¿Dónde te bajas del bus?','Je suis déjà {site}. Où descends-tu du bus ?'),
     l('El bus para {site} a las cinco. ¿En qué parada te bajas?','Le bus s’arrête {site} à cinq heures. À quel arrêt descends-tu ?')],
  'Descends à l’université ou à la boulangerie.',g('bajar',0),
  step(l('{reaction} ¿Vienes sin compañía?','{reaction} Tu viens en solo ?'),
    'Tu viens en solo ou avec une amie ?',g('venir',0),
    [l('Vengo sin compañía.','Je viens en solo.','Sí.','Vengo solo.','Vengo sola.','Voy solo.','Voy sola.','Sí, vengo solo.'),
     l('Vengo con una amiga.','Je viens avec une amie.','Con una amiga.','No, con una amiga.','Voy con una amiga.')],
    [l('Entonces somos dos.','Alors on est deux.'),l('Perfecto, somos tres.','Parfait, on est trois.')])],
  ['festival','Se répartir les tâches du festival',2,[
    ['la música',l('Yo preparo la música.','Je prépare la musique.','La música.','Me ocupo de la música.','Me encargo de la música.','Yo me encargo de la música.'),
      l('Entonces yo preparo los mapas.','Alors je prépare les cartes.')],
    ['la información',l('Yo preparo la información.','Je prépare les renseignements.','La información.','Me ocupo de la información.','Me encargo de la información.','Yo me encargo de la información.'),
      l('Entonces yo escojo las canciones.','Alors je choisis les chansons.')]
  ],l('El festival es {site}. ¿Qué preparas tú?','Le festival a lieu {site}. Tu prépares quoi ?'),
  'Prends en charge la musique ou les renseignements.',g('preparar',0),
  step(l('{reaction} ¿Qué te falta?','{reaction} Qu’est-ce qu’il te manque ?'),
    'Demande le programme ou l’adresse exacte.',g('necesitar',0),
    [l('Necesito el programa.','Il me faut le programme.','El programa.','Me falta el programa.'),
     l('Necesito la dirección exacta.','Il me faut l’adresse exacte.','La dirección.','La dirección exacta.','Me falta la dirección.')],
    [l('Ya tengo los horarios.','J’ai déjà les horaires.'),l('Voy a buscar el número de la casa.','Je vais chercher le numéro de la maison.')]),send],
  ['outing','Sauver une sortie universitaire',3,[
    ['el viaje',l('Prefiero el viaje.','Je préfère le voyage.','El viaje.','Hagamos el viaje.','Quiero hacer el viaje.'),
      l('Voy a buscar un bus.','Je vais chercher un bus.')],
    ['organizar',l('Prefiero organizar un concierto.','Je préfère organiser un concert.','Organizar un concierto.','Un concierto.','Quiero organizar un concierto.'),
      l('Voy a buscar un grupo de música.','Je vais chercher un groupe de musique.')]
  ],l('La universidad nos ofrece dos planes para {day}. ¿Cuál prefieres?','L’université nous propose deux activités pour {day}. Tu préfères laquelle ?'),
  'Choisis le voyage ou propose d’organiser un concert.',g('preferir',0),
  step(l('{reaction} Solo queda la mitad del dinero. ¿Qué hacemos?','{reaction} Il ne reste que la moitié du budget. On fait quoi ?'),
    'Propose de vendre des billets ou de demander de l’aide.',g('poder',3),
    [l('Podemos vender entradas.','On peut vendre des billets.','Vendamos entradas.','Podemos vender boletas.','Vendamos boletas.'),
     l('Podemos pedir ayuda.','On peut demander de l’aide.','Pidamos ayuda.','Vamos a pedir ayuda.')],
    [l('Yo preparo las entradas.','Je prépare les billets.'),l('Hablo con la universidad.','Je parle à l’université.')]),correctDay,notify]
]);

const counter=situations(3,days,[
  ['desk','Récupérer un objet au comptoir',1,[
    ['la carpeta',explain(l('Busco la carpeta.','Je cherche le dossier.','Dejé mi carpeta.','Mi carpeta.','La carpeta.','Busco mi carpeta.','Dejé una carpeta.','Una carpeta.'),
      '« Carpeta » ou « tarjeta » ?','Una carpeta contient des documents. Pour une carte de paiement, dis una tarjeta.'),
      l('Hay una con documentos.','Il y en a un avec des documents.')],
    ['el vaso',l('Busco el vaso.','Je cherche le verre.','El vaso.','Un vaso.','Mi vaso.','Busco mi vaso.','Dejé un vaso.'),
      l('Encontré uno en la mesa.','J’en ai trouvé un sur la table.')]
  ],[l('¿Qué dejaste en el café {site}?','Qu’as-tu laissé au café {site} ?'),
     l('Llamaste al café {site}. ¿Qué estás buscando?','Tu as appelé le café {site}. Que cherches-tu ?')],
  'Cherche ton dossier de documents ou ton verre.',g('buscar',0),
  step(l('{reaction} ¿De qué color es?','{reaction} C’est de quelle couleur ?'),
    'Précise la couleur · bleu ou vert.',g('ser',2),
    [l('Es azul.','C’est bleu.','Azul.','De color azul.'),l('Es verde.','C’est vert.','Verde.','De color verde.')],
    [l('Hay algo azul aquí.','Il y a quelque chose de bleu ici.'),l('Voy a buscar algo verde.','Je vais chercher quelque chose de vert.')])],
  ['reading','Trouver une lecture publique',2,[
    ['la librería',explain(l('Busco la librería.','Je cherche la librairie.','Estoy buscando la librería.','La librería.','¿Dónde queda la librería?','¿Dónde está la librería?'),
      'Acheter ou emprunter ?','Pour acheter un livre, va à la librería. Pour en emprunter un, va à la biblioteca.'),
      l('Los libros están en venta abajo.','Les livres sont en vente en bas.')],
    ['asistir a',explain(l('Quiero asistir a la lectura.','Je veux assister à la lecture.','Asistir a la lectura.','Voy a asistir a la lectura.','La lectura.'),
      'Que veut dire « asistir a » ?','Asistir a una lectura signifie y être présent. Pour aider quelqu’un, on dit ayudar.'),
      l('El escritor está arriba.','L’écrivain est en haut.')]
  ],l('Tenemos una lectura {day}. ¿Qué buscas?','On a une lecture publique {day}. Que cherches-tu ?'),
  'Cherche la librairie ou dis que tu veux assister à la lecture.',g('buscar',0),
  step(l('{reaction} ¿Ya tienes el libro?','{reaction} Tu as déjà le livre ?'),
    'Tu l’as déjà ou tu veux l’acheter ?',g('tener',0),
    [l('Ya lo tengo.','Je l’ai déjà.','Sí.','Sí, ya lo tengo.','Ya tengo el libro.'),
     l('Quiero comprarlo.','Je veux l’acheter.','No, quiero comprarlo.','Quiero comprar el libro.')],
    [l('Puedes traer tu copia.','Tu peux apporter ton exemplaire.'),l('Te guardo un ejemplar.','Je te garde un exemplaire.')]),
  step(l('¿Quieres una firma?','Tu veux une dédicace ?'),'Accepte ou décline poliment.',g('querer',0),
    [l('Sí, quiero una firma.','Oui, je veux une dédicace.','Sí.','Sí, por favor.','Claro.'),l('No, gracias.','Non, merci.','No.')],
    [l('Te anoto en la lista.','Je t’ajoute à la liste.'),l('Bueno, así no tienes que esperar.','Bon, comme ça tu n’as pas à attendre.')])],
  ['report','Préparer la prochaine rencontre littéraire',3,[
    ['el éxito',l('Me sorprendió el éxito del evento.','Le succès de l’événement m’a surpris.','El éxito.','El éxito del evento.','Fue todo un éxito.','Fue un éxito.'),
      l('Sí, se llenó la sala.','Oui, la salle était pleine.')],
    ['largo',explain(l('El evento fue muy largo.','L’événement a été très long.','Me pareció muy largo.','Fue largo.','Fue muy largo.','Muy largo.','Demasiado largo.','Fue demasiado largo.'),
      'Quelle dimension ?','Largo indique la longueur ou la durée. Pour la largeur, on emploie ancho.'),
      l('Sí, duró tres horas.','Oui, ça a duré trois heures.')]
  ],l('¿Qué te llamó la atención del encuentro {site}?','Qu’est-ce qui t’a marqué pendant la rencontre {site} ?'),
  'Souligne le succès de la rencontre ou sa durée excessive.',g('ser',2,'pret'),
  step(l('{reaction} ¿Qué cambiamos para {day}?','{reaction} Que change-t-on pour {day} ?'),
    'Propose une salle plus grande ou une pause.',g('necesitar',3),
    [l('Necesitamos una sala más grande.','Il nous faut une salle plus grande.','Una sala más grande.','Busquemos una sala más grande.'),
     l('Necesitamos una pausa.','Il nous faut une pause.','Una pausa.','Un descanso.','Hagamos una pausa.')],
    [l('Pregunto por el teatro.','Je me renseigne sur le théâtre.'),l('Incluyo un descanso.','J’ajoute une pause.')]),
  step(l('La autora se tiene que ir temprano. ¿Cuándo firma los libros?','L’autrice doit partir tôt. Quand signe-t-elle les livres ?'),
    'Propose le début ou la pause de la rencontre.',g('poder',2),
    [l('Puede firmar al principio.','Elle peut signer au début.','Al principio.','Al comienzo.','Antes de empezar.'),
     l('Puede firmar durante la pausa.','Elle peut signer pendant la pause.','En la pausa.','Durante la pausa.','En el descanso.')],
    [l('Abrimos las puertas antes.','On ouvre les portes plus tôt.'),l('Entonces hacemos una pausa corta al principio.','Alors on fait une courte pause au début.')]),
  step(l('¿Qué hacemos con los que llegan tarde?','Et pour ceux qui arrivent en retard ?'),
    'Garde quelques livres signés ou propose une autre date.',g('poder',3),
    [l('Podemos guardar unos libros firmados.','On peut garder des livres signés.','Guardemos unos libros firmados.','Guardamos unos libros firmados.'),
     l('Podemos proponer otra fecha.','On peut proposer une autre date.','Otra fecha.','Propongamos otra fecha.')],
    [l('Voy a separar diez ejemplares.','Je vais mettre dix exemplaires de côté.'),l('Le pregunto cuándo puede volver.','Je lui demande quand elle peut revenir.')])]
]);

const times=[
  {hour:l('a las dos','à deux heures'),wrong:l('a las cuatro','à quatre heures'),place:l('en el centro','au centre-ville')},
  {hour:l('a las cuatro','à quatre heures'),wrong:l('a las seis','à six heures'),place:l('en el norte','dans le nord')},
  {hour:l('a las seis','à six heures'),wrong:l('a las dos','à deux heures'),place:l('en el sur','dans le sud')}
];
const channel=step(
  l('¿Llamamos ahora o esperamos?','On appelle maintenant ou on attend ?'),
  'Propose d’appeler tout de suite ou d’attendre un peu.',g('poder',3),
  [l('Podemos llamar ahora.','On peut appeler maintenant.','Llamemos ahora.','Ahora.','Llamemos ya.','Ahora mismo.','Llamemos de una.'),
   l('Podemos esperar un poco.','On peut attendre un peu.','Esperemos.','Esperemos un poco.','Mejor esperamos.','Un poco más.')],
  [l('Voy a marcar el número.','Je vais composer le numéro.'),l('Bueno, esperamos diez minutos.','D’accord, on attend dix minutes.')]);
const transport=step(
  l('¿Cómo llegamos hasta allá?','Comment on se rend là-bas ?'),
  'Choisis le bus ou le taxi.',g('ir',3),
  [l('Vamos en bus.','On y va en bus.','En bus.','En autobús.','Tomemos el bus.','En el bus.','En un bus.'),
   l('Vamos en taxi.','On y va en taxi.','En taxi.','En un taxi.','Tomemos un taxi.','Pidamos un taxi.')],
  [l('La parada queda cerca.','L’arrêt est tout près.'),l('Pido un taxi.','Je commande un taxi.')]);
const desk=situations(8,times,[
  ['hotel','Choisir un service pour la nuit',1,[
    ['el alojamiento',explain(l('Quiero reservar el alojamiento.','Je veux réserver l’hébergement.','Quisiera una habitación.','Necesito el alojamiento.','El alojamiento.','Alojamiento.','Necesito alojamiento.','Busco alojamiento.','Una habitación.'),
      'Du verbe au nom','Alojar signifie héberger. Pour demander où dormir, tu peux dire busco alojamiento.'),
      l('Tengo una habitación libre.','J’ai une chambre libre.')],
    ['el estacionamiento',l('Solo necesito el estacionamiento.','Il me faut seulement le stationnement.','Necesito el estacionamiento.','¿Tienen parqueadero?','¿Tienen estacionamiento?','El estacionamiento.','Necesito estacionamiento.','Un parqueadero.','Necesito un parqueadero.','El parqueadero.','Solo el estacionamiento.'),
      l('Tengo un espacio para tu carro.','J’ai une place pour ta voiture.')]
  ],[l('Nuestro hotel queda {place}. ¿Qué servicio necesitas?','Notre hôtel est {place}. De quel service as-tu besoin ?'),
     l('¿Qué quieres reservar {place} para esta noche?','Que veux-tu réserver {place} pour cette nuit ?')],
  'Demande l’hébergement ou le stationnement.',g('querer',0),
  step(l('{reaction} ¿Para cuántas noches?','{reaction} Pour combien de nuits ?'),
    'Réserve pour une ou deux nuits.',g('ser',2),
    [l('Es para una noche.','C’est pour une nuit.','Para una noche.','Una noche.','Solo una noche.'),
     l('Es para dos noches.','C’est pour deux nuits.','Dos noches.','Para dos noches.')],
    [l('Listo, solo hasta mañana.','Parfait, seulement jusqu’à demain.'),l('Te reservo las dos noches.','Je te réserve les deux nuits.')])],
  ['flight','Synchroniser deux arrivées',2,[
    ['el aterrizaje',{...l('El aterrizaje es a esa hora.','C’est l’heure de l’atterrissage.','Es la hora del aterrizaje.','El aterrizaje.','La hora del aterrizaje.','Aterrizamos a esa hora.'),also:['del aterrizaje']},
      l('Entonces falta recoger las maletas.','Alors il reste les valises à récupérer.')],
    ['la llegada',l('Es la hora de la llegada al hotel.','C’est l’heure de l’arrivée à l’hôtel.','La llegada al hotel.','La llegada.','Llegamos al hotel a esa hora.'),
      l('Perfecto, los espero en recepción.','Parfait, je vous attends à l’accueil.')]
  ],l('Veo una cita {hour}. ¿A qué corresponde esa hora?','Je vois un rendez-vous {hour}. À quoi correspond cette heure ?'),
  'Précise s’il s’agit de l’atterrissage ou de l’arrivée à l’hôtel.',g('ser',2),
  step(l('{reaction} ¿Quién llega primero?','{reaction} Qui arrive en premier ?'),
    'Dis si tu arrives avant Laura ou si elle arrive avant toi.',g('llegar',0),
    [l('Yo llego primero.','J’arrive en premier.','Llego primero.','Yo.','Yo llego antes.'),
     l('Laura llega primero.','Laura arrive en premier.','Laura.','Ella.','Ella llega primero.','Llega Laura primero.')],
    [l('Te voy a dar las llaves.','Je vais te donner les clés.'),l('Le doy las llaves a Laura.','Je donne les clés à Laura.')]),
  step(l('¿Les hace falta otra llave?','Il vous faut une autre clé ?'),
    'Demande une clé de plus ou dis qu’une suffit.',g('necesitar',3),
    [l('Necesitamos otra llave.','Il nous faut une autre clé.','Sí.','Sí, por favor.','Otra, por favor.'),
     l('Con una basta.','Une seule suffit.','No.','Una basta.','No, gracias.')],
    [l('Les dejo dos.','Je vous en laisse deux.'),l('Entonces les dejo una.','Alors je vous en laisse une.')])],
  ['booking','Retrouver une réservation introuvable',3,[
    ['la reserva',l('No aparece la reserva.','On ne trouve pas la réservation.','La reserva.','No encuentro la reserva.','Falta la reserva.'),
      l('Voy a revisar la lista de huéspedes.','Je vais vérifier la liste des clients.')],
    ['la confirmación',l('No encuentro la confirmación.','Je ne trouve pas la confirmation.','La confirmación.','Me falta la confirmación.','No tengo la confirmación.'),
      l('Voy a revisar los correos.','Je vais vérifier les courriels.')]
  ],l('Tu habitación estará lista {hour}. ¿Qué problema hay?','Ta chambre sera prête {hour}. Quel est le problème ?'),
  'Signale que la réservation ou sa confirmation est introuvable.',g('encontrar',0),
  step(l('{reaction} ¿A nombre de quién está la habitación?','{reaction} La chambre est au nom de qui ?'),
    'Elle est à ton nom ou à celui de Laura.',g('estar',2),
    [l('Está a mi nombre.','Elle est à mon nom.','A mi nombre.','Al mío.'),
     l('Está a nombre de Laura.','Elle est au nom de Laura.','A nombre de Laura.','De Laura.','Laura.')],
    [l('Aquí estás en la lista.','Te voilà sur la liste.'),l('Ya encontré a Laura.','J’ai trouvé Laura.')]),
  remember(step(l('Entonces, ¿vienes por la llave {wrong}?','Alors, tu viens chercher la clé {wrong} ?'),
    'Rappelle l’heure à laquelle la chambre sera prête ou demande si elle a changé.',g('estar',2,'fut'),
    [l('No, estará lista {hour}.','Non, elle sera prête {hour}.','No, {hour}.','{hour}.','Estará lista {hour}.','No, voy {hour}.'),
     l('¿Cambió la hora?','L’heure a changé ?','¿Cambiaron la hora?','¿No era {hour}?')],
    [l('Cierto, {hour}.','C’est vrai, {hour}.'),l('Sigue siendo {hour}.','C’est toujours {hour}.')])),send]
]);
const delivery=step(l('{reaction} ¿Dónde hacemos la entrega?','{reaction} Où fait-on la livraison ?'),
  'Propose l’accueil ou l’entrée principale.',g('poder',3),
  [l('Podemos vernos en recepción.','On peut se retrouver à l’accueil.','En recepción.','En la recepción.','Nos vemos en recepción.'),
   l('Podemos vernos en la entrada principal.','On peut se retrouver à l’entrée principale.','En la entrada.','En la entrada principal.','En la puerta principal.')],
  [l('Listo, te espero en recepción.','Ça marche, je t’attends à l’accueil.'),l('Salgo a la entrada principal.','Je sors à l’entrée principale.')]);
const fair=situations(9,times,[
  ['delivery','Orienter une livraison au marché',1,[
    ['el repartidor',{...explain(l('Busco al repartidor.','Je cherche le livreur.','El repartidor.','Al repartidor.','Necesito hablar con el repartidor.'),
      'Pourquoi « al » ?','Avec buscar et une personne précise, on ajoute a. A + el devient al.'),realized:'al repartidor',also:['el repartidor']},
      l('El repartidor viene en moto.','Le livreur arrive à moto.')],
    ['la vendedora',l('Busco a la vendedora.','Je cherche la vendeuse.','La vendedora.','A la vendedora.','Necesito hablar con la vendedora.'),
      l('La vendedora sale en un minuto.','La vendeuse sort dans une minute.')]
  ],[l('La entrega es {hour}. ¿A quién estás buscando?','La livraison est {hour}. Qui cherches-tu ?'),
     l('Tengo un pedido para {hour}. ¿Con quién necesitas hablar?','J’ai une commande pour {hour}. À qui dois-tu parler ?')],
  'Cherche le livreur ou la vendeuse.',g('buscar',0),delivery],
  ['equipment','Préparer une entrevue au marché',2,[
    ['el cargador',l('Me falta el cargador.','Il me manque le chargeur.','El cargador.','Un cargador.','Necesito el cargador.'),
      l('Traigo uno para tu celular.','J’en apporte un pour ton téléphone.')],
    ['la grabadora',explain(l('Me falta la grabadora.','Il me manque l’enregistreur.','La grabadora.','Una grabadora.','Necesito una grabadora.'),
      'L’appareil ou le résultat ?','Grabar donne la grabadora pour l’appareil et la grabación pour l’enregistrement.'),
      l('Traigo una con micrófono.','J’en apporte un avec micro.')]
  ],l('Grabamos la entrevista {hour}. ¿Qué te falta?','On enregistre l’entrevue {hour}. Que te manque-t-il ?'),
  'Il te manque le chargeur ou l’enregistreur.',g('faltar',2),
  step(l('{reaction} ¿A quién entrevistamos primero?','{reaction} Qui interroge-t-on en premier ?'),
    'Commence par l’acheteur ou l’organisatrice.',g('empezar',3),
    [l('Empezamos con el comprador.','On commence par l’acheteur.','El comprador.','Al comprador.','Con el comprador.'),
     l('Empezamos con la organizadora.','On commence par l’organisatrice.','La organizadora.','A la organizadora.','Con la organizadora.')],
    [l('Él tiene poco tiempo.','Il a peu de temps.'),l('Ella conoce bien el mercado.','Elle connaît bien le marché.')]),channel],
  ['guide','Retrouver le groupe après une visite',3,[
    ['el mirador',explain(l('Estoy en el mirador.','Je suis au belvédère.','En el mirador.','El mirador.'),
      'Un lieu en « -dor »','Mirar signifie regarder. Un mirador est un endroit qui offre une vue.'),
      l('Entonces ves la ciudad desde arriba.','Alors tu vois la ville d’en haut.')],
    ['el comedor',l('Estoy en el comedor.','Je suis dans la salle à manger.','En el comedor.','El comedor.'),
      l('Entonces estás cerca de la cocina.','Alors tu es près de la cuisine.')]
  ],l('La visita terminó. Tenemos que estar {place} en media hora. ¿Dónde estás?','La visite est finie. On doit être {place} dans une demi-heure. Où es-tu ?'),
  'Tu es au belvédère ou dans la salle à manger.',g('estar',0),
  step(l('{reaction} ¿Quién sigue contigo?','{reaction} Qui est encore avec toi ?'),
    'Le guide ou l’organisatrice est avec toi.',g('estar',2),
    [l('El guía está conmigo.','Le guide est avec moi.','El guía.','Estoy con el guía.'),
     l('La organizadora está conmigo.','L’organisatrice est avec moi.','La organizadora.','Estoy con la organizadora.')],
    [l('Él conoce el camino.','Il connaît le chemin.'),l('Ella tiene el mapa.','Elle a la carte.')]),transport,notify]
]);

const pace=step(l('{reaction} ¿Seguimos por la calle principal o por el parque?','{reaction} On continue par la rue principale ou par le parc ?'),
  'Propose la rue principale ou le parc.',g('ir',3),
  [l('Vamos por la calle principal.','On passe par la rue principale.','Por la calle principal.','La calle principal.'),
   l('Vamos por el parque.','On passe par le parc.','Por el parque.','El parque.','Vayamos por el parque.')],
  [l('Así pasamos por la tienda.','Comme ça, on passe devant le magasin.'),l('Allá hay más sombra.','Il y a plus d’ombre là-bas.')]);
const movement=situations(10,days,[
  ['pace','Adapter la marche à un ami',1,[
    ['lentamente',explain(l('Prefiero caminar lentamente.','Je préfère marcher lentement.','Lentamente.','Despacio.','Más despacio.','Prefiero ir despacio.','Vamos despacio.','Caminemos despacio.'),
      'Le rythme en espagnol','Lenta + mente donne lentamente. À l’oral, despacio est aussi très courant.'),
      l('Tenemos tiempo.','On a le temps.')],
    ['rápidamente',l('Prefiero caminar rápidamente.','Je préfère marcher rapidement.','Rápidamente.','Rápido.','Más rápido.','Vamos rápido.','Prefiero ir rápido.','Caminemos rápido.'),
      l('Vamos a buen paso entonces.','Alors on marche d’un bon pas.')]
  ],[l('Hay una caminata {site}. ¿A qué ritmo prefieres caminar?','Il y a une marche {site}. À quel rythme préfères-tu marcher ?'),
     l('Vamos a dar una vuelta {site}. ¿Despacio o rápido?','On va faire un tour {site}. Lentement ou vite ?')],
  'Préfère une marche lente ou rapide. Essaie une forme en -mente.',g('preferir',0),pace],
  ['weekly','Proposer une sortie qui convient à un habitué',2,[
    ['normalmente',l('Normalmente corro aquí.','Habituellement je cours ici.','Normalmente.','Corro aquí normalmente.','Siempre corro aquí.','Suelo correr aquí.'),
      l('Entonces conoces bien el camino.','Alors tu connais bien le chemin.')],
    ['últimamente',explain(l('Últimamente corro aquí.','Ces derniers temps je cours ici.','Últimamente.','Solo últimamente.','Empecé hace poco.','Solo desde hace poco.','Desde hace poco.'),
      'Une habitude récente','Últimamente veut dire « ces derniers temps ». Pour annoncer le dernier élément d’une liste, dis por último.'),
      l('Te puedo mostrar otra ruta.','Je peux te montrer un autre parcours.')]
  ],l('¿Sueles correr {site} o empezaste hace poco?','Tu cours d’habitude {site} ou tu as commencé récemment ?'),
  'Dis si c’est ton habitude ou si c’est récent.',g('correr',0),
  step(l('{reaction} ¿Qué prefieres para la próxima salida?','{reaction} Que préfères-tu pour la prochaine sortie ?'),
    'Choisis un parcours plat ou avec des montées.',g('preferir',0),
    [l('Prefiero una ruta plana.','Je préfère un parcours plat.','Una ruta plana.','Algo plano.','Una plana.'),
     l('Prefiero una ruta con subidas.','Je préfère un parcours avec des montées.','Con subidas.','Una con subidas.','Una ruta con subidas.')],
    [l('Podemos ir por el río.','On peut longer la rivière.'),l('Hay una subida buena por la iglesia.','Il y a une belle montée près de l’église.')]),
  step(l('¿Nos sirve salir temprano?','Ça nous convient de partir tôt ?'),
    'Accepte ou propose l’après-midi.',g('poder',0),
    [l('Sí, puedo salir temprano.','Oui, je peux partir tôt.','Sí.','Sí, claro.','De una.','Temprano está bien.'),
     l('Solo puedo por la tarde.','Je peux seulement l’après-midi.','Por la tarde.','Mejor por la tarde.','En la tarde.','Mejor en la tarde.')],
    [l('Te espero al amanecer.','Je t’attends à l’aube.'),l('Vamos después de almorzar.','On ira après le repas du midi.')])],
  ['pacechange','Prévoir une marche avec un enfant',3,[
    ['fácilmente',l('Puede subir fácilmente.','Il peut monter facilement.','Fácilmente.','Sube fácilmente.','Sin problema.','Puede subir sin problema.'),
      l('Bueno, podemos seguir por la montaña.','Bon, on peut continuer par la montagne.')],
    ['tranquilamente',l('Prefiero que caminemos tranquilamente.','Je préfère qu’on marche tranquillement.','Tranquilamente.','Mejor sin prisa.','Prefiero ir con calma.','Vamos con calma.','Con calma.'),
      l('Podemos parar cada diez minutos.','On peut s’arrêter toutes les dix minutes.')]
  ],l('Tu hijo viene a la caminata {day}. ¿Cómo hacemos con la subida?','Ton fils vient à la marche {day}. Comment fait-on pour la montée ?'),
  'Il peut monter facilement ou tu préfères marcher tranquillement.',g('poder',2),
  step(l('{reaction} ¿Qué llevamos si hace calor?','{reaction} Que prend-on s’il fait chaud ?'),
    'Propose de l’eau ou des casquettes.',g('llevar',3),
    [l('Llevamos agua.','On apporte de l’eau.','Agua.','Llevemos agua.','Más agua.'),
     l('Llevamos gorras.','On apporte des casquettes.','Gorras.','Llevemos gorras.','Unas gorras.')],
    [l('Voy a llenar las botellas.','Je vais remplir les bouteilles.'),l('Busco una pequeña para él.','J’en cherche une petite pour lui.')]),
  step(l('Si se cansa a mitad de camino, ¿qué hacemos?','S’il se fatigue à mi-chemin, on fait quoi ?'),
    'Propose de te reposer à l’ombre ou de faire demi-tour.',g('poder',3),
    [l('Podemos descansar a la sombra.','On peut se reposer à l’ombre.','Descansemos a la sombra.','Descansamos a la sombra.'),
     l('Podemos volver.','On peut faire demi-tour.','Damos la vuelta.','Nos devolvemos.','Volvamos.','Volvemos.')],
    [l('Sé dónde hay un árbol grande.','Je sais où il y a un grand arbre.'),l('Me sé un camino más corto.','Je connais un chemin plus court.')]),
  remember(step(l('¿Entonces salimos {other} con el niño?','Alors on part {other} avec le petit ?'),
    'Corrige le jour ou rappelle qui vient avec toi le jour prévu.',g('salir',3),
    [l('No, salimos {day}.','Non, on part {day}.','{day}.','No, {day}.','Salimos {day}.'),
     l('Mi hijo viene conmigo {day}.','Mon fils vient avec moi {day}.','Voy con mi hijo {day}.','Mi hijo viene {day}.')],
    [l('Gracias, lo cambio en el calendario.','Merci, je modifie le calendrier.'),l('Entonces los espero a los dos {day}.','Alors je vous attends tous les deux {day}.')]))]
]);

const venue=step(
  l('{reaction} ¿Dónde hacemos la reunión?','{reaction} Où tient-on la réunion ?'),
  'Propose le parc ou l’école.',g('poder',3),
  [l('Podemos reunirnos en el parque.','On peut se réunir au parc.','En el parque.','El parque.','Nos vemos en el parque.','Hagámosla en el parque.'),
   l('Podemos reunirnos en la escuela.','On peut se réunir à l’école.','En la escuela.','En el colegio.','La escuela.','En la escuela del barrio.')],
  [l('Llevo unas sillas al parque.','J’apporte des chaises au parc.'),l('Voy a pedir un salón.','Je vais demander une salle de classe.')]);
const neighbours=situations(48,days,[
  ['invite','Inviter un intervenant dans le quartier',1,[
    ['el vecino',l('Puede venir el vecino.','Le voisin peut venir.','El vecino.','Viene el vecino.','El vecino puede venir.'),
      l('Él conoce a todas las familias.','Il connaît toutes les familles.')],
    ['el alcalde',explain(l('Puede venir el alcalde.','Le maire peut venir.','El alcalde.','Viene el alcalde.','El alcalde puede venir.'),
      'Le maire ou la mairie ?','En Colombie, el alcalde est le maire et la alcaldía est la mairie.'),
      l('Él nos puede hablar de los planes de la ciudad.','Il peut nous parler des projets de la ville.')]
  ],[l('Hay una reunión {day}. ¿Quién puede venir a hablar con el grupo?','Il y a une réunion {day}. Qui peut venir parler au groupe ?'),
     l('Necesitamos a alguien para abrir la reunión {day}. ¿Quién viene?','Il nous faut quelqu’un pour ouvrir la réunion {day}. Qui vient ?')],
  'Annonce la venue du voisin ou du maire.',g('poder',2),venue],
  ['fund','Financer un jardin de quartier',2,[
    ['la comunidad',l('La comunidad nos puede ayudar.','La communauté peut nous aider.','La comunidad.','Nos puede ayudar la comunidad.','Nos ayuda la comunidad.'),
      l('Podemos reunir a los vecinos.','On peut réunir les voisins.')],
    ['la alcaldía',l('La alcaldía nos puede ayudar.','La mairie peut nous aider.','La alcaldía.','Nos puede ayudar la alcaldía.','Nos ayuda la alcaldía.'),
      l('Conozco a alguien en la oficina de la alcaldía.','Je connais quelqu’un à la mairie.')]
  ],l('Queremos un jardín {site}. ¿Quién nos puede ayudar?','On veut un jardin {site}. Qui peut nous aider ?'),
  'Propose l’aide de la communauté ou de la mairie.',g('poder',2),
  step(l('{reaction} ¿Qué nos hace falta para empezar?','{reaction} Qu’est-ce qu’il nous manque pour commencer ?'),
    'Demande des plantes ou de l’argent pour les outils.',g('necesitar',3),
    [l('Necesitamos plantas.','On a besoin de plantes.','Plantas.','Nos faltan plantas.','Unas plantas.'),
     l('Necesitamos dinero para las herramientas.','Il nous faut de l’argent pour les outils.','Dinero para las herramientas.','Dinero para herramientas.','Plata para las herramientas.')],
    [l('Hago una lista de plantas.','Je fais une liste de plantes.'),l('Voy a mirar los precios.','Je vais regarder les prix.')]),channel],
  ['voice','Décider du sort d’un terrain partagé',3,[
    ['el voto',l('Prefiero el voto de los vecinos.','Je préfère le vote des voisins.','El voto.','El voto de los vecinos.','Prefiero votar.','Votemos.','Que voten los vecinos.','Una votación.'),
      l('Entonces hay que contar los votos.','Alors il faut compter les votes.')],
    ['la ONG',l('Prefiero que decida la ONG.','Je préfère que l’ONG décide.','La ONG.','Que decida la ONG.','La ONG del barrio.'),
      l('Le podemos pedir una propuesta.','On peut lui demander une proposition.')]
  ],l('Tenemos un terreno libre {site}. ¿Quién decide qué hacemos con él?','On a un terrain libre {site}. Qui décide de ce qu’on en fait ?'),
  'Propose un vote des voisins ou laisse la décision à l’ONG du quartier.',g('preferir',0),
  step(l('{reaction} Hay dos propuestas para discutir {day}. ¿Cuál apoyas?','{reaction} Il y a deux propositions à discuter {day}. Laquelle appuies-tu ?'),
    'Défends un espace pour le sport ou un jardin.',g('querer',0),
    [l('Quiero un espacio para hacer deporte.','Je veux un espace pour faire du sport.','Un espacio para hacer deporte.','Una cancha.','Un espacio deportivo.'),
     l('Quiero un jardín.','Je veux un jardin.','Un jardín.','El jardín.','Prefiero un jardín.')],
    [l('Voy a preguntar por una cancha.','Je vais me renseigner sur un terrain de sport.'),l('Voy a buscar ideas para el jardín.','Je vais chercher des idées pour le jardin.')]),
  step(l('Algunos vecinos no pueden venir {day}. ¿Cómo recibimos sus ideas?','Des voisins ne peuvent pas venir {day}. Comment recueillir leurs idées ?'),
    'Propose des messages vocaux ou une boîte à idées.',g('poder',4),
    [l('Pueden mandar audios.','Ils peuvent envoyer des messages vocaux.','Por audio.','Con mensajes de voz.','Pueden mandar mensajes de voz.','Por mensajes de voz.'),
     l('Podemos poner un buzón.','On peut installer une boîte à idées.','Un buzón.','Con un buzón.','Pongamos un buzón.','Un buzón de sugerencias.')],
    [l('Pongo mi número en el aviso.','Je mets mon numéro sur l’affiche.'),l('Lo pongo en la tienda del barrio.','Je l’installe à l’épicerie du quartier.')]),
  step(l('¿Y cómo les contamos el resultado?','Et comment leur annonce-t-on le résultat ?'),
    'Propose d’afficher le résultat ou de rappeler les voisins.',g('poder',3),
    [l('Podemos poner un aviso.','On peut mettre une affiche.','Con un aviso.','Pongamos un aviso.','Un cartel.','Con un cartel.'),
     l('Podemos llamarlos.','On peut les appeler.','Por teléfono.','Los llamamos.','Llamemos a los vecinos.')],
    [l('Yo imprimo el aviso.','J’imprime l’affiche.'),l('Nos repartimos las llamadas.','On se répartit les appels.')])]
]);
export const cityDecisions=[campus,counter,desk,fair,movement,neighbours];
