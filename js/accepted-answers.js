// Reviewed for production, not just related in a dictionary. Each row is
// one sense. Repeating a spelling never joins rows. The first column is a
// closed set of French cues, including any requested qualifier.
const nouns=[
  ['le bus|l’autobus','el bus','el autobús'],
  ['la voiture|l’automobile','el carro','el coche','el automóvil','el auto'],
  ['la moto|la motocyclette','la moto','la motocicleta'],
  ['le vélo|la bicyclette','la bicicleta','la bici'],
  ['le parking|le stationnement (lieu)','el parqueadero','el aparcamiento','el estacionamiento'],
  ['la valise','la maleta','la valija'],
  ['le téléphone portable|le portable|le téléphone mobile','el celular','el móvil','el teléfono móvil','el teléfono celular'],
  ['l’ordinateur','el computador','el ordenador','la computadora'],
  ['l’ordinateur portable','el portátil','el ordenador portátil','el computador portátil','la computadora portátil','la laptop'],
  ['le fichier','el archivo','el fichero'],
  ['la télévision|la télé','la televisión','la tele'],
  ['la photo|la photographie','la foto','la fotografía'],
  ['le zoo','el zoológico','el zoo'],
  ['le jus|le jus de fruits','el jugo','el zumo'],
  ['le sandwich','el sándwich','el emparedado'],
  ['le chou','la col','el repollo'],
  ['la carte des plats','la carta','el menú'],
  ['la pomme de terre','la papa','la patata'],
  ['les lunettes','las gafas','los anteojos','los lentes'],
  ['le jean','los jeans','los vaqueros'],
  ['les chaussettes','los calcetines','las medias'],
  ['le tee-shirt|le t-shirt','la camiseta','la playera'],
  ['le soutien-gorge','el sujetador','el sostén','el brasier'],
  ['le bikini','el biquini','el bikini'],
  ['le sweat-shirt','la sudadera','el buzo'],
  ['le tapis de course','la caminadora','la cinta de correr','la cinta para correr'],
  ['le sommet de la montagne','la cumbre','la cima'],
  ['le menton','el mentón','la barbilla'],
  ['le visage','la cara','el rostro'],
  ['la molaire','la muela','el molar'],
  ['les cheveux|la chevelure','el pelo','el cabello'],
  ['le médicament','el medicamento','la medicina','el fármaco'],
  ['le médecin','el médico','el doctor'],
  ['la grippe','la gripe','la gripa'],
  ['le dentifrice','la pasta de dientes','la crema dental','la pasta dental','el dentífrico'],
  ['l’âne','el burro','el asno'],
  ['la ceinture de sécurité','el cinturón de seguridad','el cinto de seguridad'],
  ['la langue parlée','el idioma','la lengua'],
  ['la langue officielle','el idioma oficial','la lengua oficial'],
  ['le cadeau','el regalo','el obsequio'],
  ['le salaire','el sueldo','el salario'],
  ['la pause','el descanso','la pausa'],
  ['le propriétaire','el propietario','el dueño'],
  ['le stylo','el bolígrafo','el esfero','la lapicera'],
  ['la gomme','la goma','el borrador','la goma de borrar'],
  ['les devoirs','los deberes','las tareas'],
  ['le CV|le curriculum vitæ|le curriculum vitae','el currículum','la hoja de vida','el currículo'],
  ['la société (entreprise)|l’entreprise','la empresa','la compañía'],
  ['l’appartement','el apartamento','el departamento','el piso'],
  ['l’étage','el piso','la planta'],
  ['l’ascenseur','el ascensor','el elevador'],
  ['le couloir','el pasillo','el corredor'],
  ['la chambre|la chambre (pièce)','la habitación','el cuarto'],
  ['la chambre à coucher','el dormitorio','la alcoba'],
  ['le tableau de classe','la pizarra','el tablero','el pizarrón'],
  ['le salon|la pièce de séjour','la sala','el salón','la sala de estar'],
  ['le réfrigérateur|le frigo','la nevera','el refrigerador','el frigorífico'],
  ['l’évier','el lavaplatos','el fregadero'],
  ['les toilettes','el baño','los baños','el aseo'],
  ['le timbre','el sello','la estampilla','el sello postal'],
  ['le passe-temps','el hobby','el pasatiempo'],
  ['la piscine','la piscina','la alberca'],
  ['l’hôtesse de l’air','la azafata','la auxiliar de vuelo','la aeromoza'],
  ['la victoire','la victoria','el triunfo'],
  ['la gratitude','la gratitud','el agradecimiento'],

  // Transport and everyday places
  ['le pâté de maisons','la cuadra','la manzana'],
  ['le bouchon sur la route','el trancón','el atasco','el embotellamiento'],
  ['l’avion','el avión','el aeroplano'],
  ['le chauffeur de taxi','el taxista','el conductor de taxi','el chofer de taxi'],
  ['la circulation routière','el tráfico','el tránsito'],
  ['la station-service','la gasolinera','la estación de servicio'],
  ['l’itinéraire','la ruta','el itinerario'],
  ['la file d’attente','la fila','la cola'],
  ['le magasin','la tienda','el almacén'],
  ['le lieu|l’endroit','el lugar','el sitio'],
  ['l’itinéraire court','la ruta corta','el itinerario corto'],
  ['l’itinéraire long','la ruta larga','el itinerario largo'],
  ['le croisement','el cruce','la intersección'],
  ['le billet d’avion','el pasaje de avión','el boleto de avión','el billete de avión'],
  ['le voyage de retour','el viaje de regreso','el viaje de vuelta'],
  ['la salle de bains privative','el baño privado','el cuarto de baño privado'],
  ['la gare ferroviaire','la estación de tren','la estación ferroviaria','la estación de trenes'],
  ['la rue principale','la calle principal','la calle mayor'],
  ['le point de rendez-vous','el punto de encuentro','el punto de reunión'],

  // Nature and directions
  ['le sentier','el sendero','la senda'],
  ['la descente','la bajada','el descenso'],
  ['la colline','la colina','la loma'],
  ['le perroquet','el loro','el papagayo'],
  ['le singe','el mono','el mico'],
  ['le jaguar','el jaguar','el yaguar'],
  ['le cochon (animal)','el cerdo','el puerco','el chancho'],
  ['l’oiseau','el pájaro','el ave'],
  ['la rafale','la ráfaga','la racha'],
  ['l’est','el este','el oriente'],
  ['l’ouest','el oeste','el occidente'],
  ['le nord-est','el nordeste','el noreste'],
  ['le sud-est','el sudeste','el sureste'],

  // Family, feelings and everyday life
  ['la dame','la señora','la dama'],
  ['la montre','el reloj','el reloj de pulsera'],
  ['la colère','la rabia','el enojo','la ira'],
  ['la peur','el miedo','el temor'],
  ['la fatigue','el cansancio','la fatiga'],
  ['le mari','el marido','el esposo'],
  ['la jeune fille','la chica','la muchacha'],
  ['l’ex-mari','el exmarido','el exesposo'],
  ['l’ex-femme|l’ancienne épouse','la exmujer','la exesposa'],
  ['les cheveux foncés','el pelo oscuro','el cabello oscuro'],
  ['les yeux marron','los ojos marrones','los ojos cafés'],

  // Home and clothes
  ['le mur','la pared','el muro'],
  ['le sol','el suelo','el piso'],
  ['l’étagère','la estantería','el estante','el anaquel'],
  ['le loyer','el alquiler','el arriendo','la renta'],
  ['la salle de bains','el cuarto de baño','el baño'],
  ['le tiroir','el cajón','la gaveta'],
  ['la couverture','la manta','la cobija'],
  ['la baignoire','la bañera','la tina'],
  ['le pantalon','los pantalones','el pantalón'],
  ['la ceinture','el cinturón','el cinto'],
  ['le tablier','el delantal','el mandil'],
  ['la bague','el anillo','la sortija'],
  ['la fermeture éclair','la cremallera','el cierre','el cierre de cremallera'],

  // Services, work and study
  ['l’argent liquide','el efectivo','el dinero en efectivo'],
  ['l’autorisation','el permiso','la autorización'],
  ['la carte postale','la postal','la tarjeta postal'],
  ['la carte d’identité','la cédula','el carné de identidad','la cédula de identidad'],
  ['l’urgence','la emergencia','la urgencia'],
  ['le policier','el agente de policía','el policía'],
  ['le courriel','el correo electrónico','el email','el e-mail'],
  ['l’informatique','la informática','la computación'],
  ['le lien','el enlace','el vínculo'],
  ['l’adresse e-mail','la dirección de correo electrónico','la dirección de email','la dirección de e-mail'],
  ['le numéro de téléphone','el número de teléfono','el número telefónico'],
  ['le journal (presse écrite)','el periódico','el diario'],
  ['le logiciel','el programa informático','el software'],
  ['le moteur de recherche','el buscador','el motor de búsqueda'],
  ['l’erreur','el error','la equivocación'],
  ['la carte d’étudiant','la tarjeta de estudiante','el carné de estudiante'],
  ['le représentant commercial','el comercial','el representante comercial'],
  ['le commerce','el negocio','el comercio'],
  ['l’assistant administratif','el auxiliar administrativo','el asistente administrativo'],
  ['l’associé','el socio','el asociado'],
  ['le collègue de travail','el compañero de trabajo','el colega de trabajo'],
  ['l’entretien d’embauche','la entrevista de trabajo','la entrevista laboral'],
  ['le rapport','el informe','el reporte'],
  ['l’affiche','el cartel','el afiche'],
  ['la réduction','el descuento','la rebaja'],

  // Shopping, dining and leisure
  ['un café noir','un tinto','un café negro'],
  ['le plat principal','el plato fuerte','el plato principal'],
  ['l’accompagnement du plat','la guarnición','el acompañamiento'],
  ['la vitesse moyenne','la velocidad promedio','la velocidad media'],
  ['une part de gâteau','una porción de torta','una porción de pastel','un trozo de torta','un trozo de pastel'],
  ['le chef de cuisine','el chef','el jefe de cocina'],
  ['la tisane','la infusión','la aromática'],
  ['la cuisine chinoise','la comida china','la cocina china'],
  ['la cuisine japonaise','la comida japonesa','la cocina japonesa'],
  ['la liste de courses','la lista de compras','la lista de la compra','la lista de las compras'],
  ['la fraise','la fresa','la frutilla'],
  ['l’avocat (fruit)','el aguacate','la palta'],
  ['le film','la película','la peli'],
  ['le séjour','la estancia','la estadía'],
  ['l’exposition','la exposición','la exhibición'],
  ['le concours','el concurso','el certamen'],
  ['la danse','el baile','la danza'],
  ['un café sans lait','un café solo','un café sin leche'],
  ['un café avec un peu de lait','un cortado','un café cortado'],
  ['le gâteau','la torta','el pastel'],
  ['la tarte aux pommes','la tarta de manzana','la tarta de manzanas'],
  ['le menu du restaurant','el menú','la carta'],
  ['le basket','el baloncesto','el básquetbol','el básquet'],

  // Expressions and communication
  ['la manière','la manera','el modo','la forma'],
  ['le siècle','el siglo','la centuria'],
  ['le début','el principio','el inicio','el comienzo'],
  ['l’ambiance','el ambiente','la atmósfera'],
  ['la gentillesse','la amabilidad','la gentileza'],
  ['la chance','la suerte','la fortuna'],
  ['le mot','la palabra','el vocablo'],
  ['la réponse','la respuesta','la contestación']
];

const words=[
  ['commencer','empezar','comenzar'],
  ['terminer|finir','terminar','acabar','finalizar'],
  ['réparer','arreglar','reparar'],
  ['danser','bailar','danzar'],
  ['descendre','bajar','descender'],
  ['monter','subir','ascender'],
  ['conduire','manejar','conducir'],
  ['utiliser','usar','utilizar'],
  ['envoyer','enviar','mandar'],
  ['boire','beber','tomar'],
  ['aider','ayudar','auxiliar'],
  ['revenir|rentrer','volver','regresar'],
  ['goûter','probar','degustar'],
  ['réussir un examen','aprobar','pasar un examen'],
  ['se doucher|prendre une douche','ducharse','tomar una ducha','darse una ducha'],
  ['prendre un bain','bañarse','tomar un baño','darse un baño'],
  ['s’entraîner','entrenar','entrenarse'],
  ['ralentir','desacelerar','reducir la velocidad','bajar la velocidad'],
  ['faire des étirements','estirar','hacer estiramientos'],
  ['mourir','morir','fallecer'],
  ['détester','odiar','detestar'],
  ['discuter en ligne','chatear','charlar en línea'],
  ['se promener','pasear','dar un paseo'],
  ['rapidement','rápidamente','deprisa','rápido'],
  ['différent','diferente','distinto'],
  ['difficile','difícil','complicado'],
  ['rapide','rápido','veloz'],
  ['délicieux','rico','delicioso'],
  ['fâché','enfadado','enojado'],
  ['orange','anaranjado','naranja'],
  ['rose','rosado','rosa'],
  ['violet','morado','violeta'],
  ['marron','marrón','café'],
  ['enregistrer le fichier','guardar el archivo','guardar el fichero'],
  ['brancher l’ordinateur','conectar el computador','conectar el ordenador','conectar la computadora'],
  ['louer un appartement','alquilar un apartamento','arrendar un apartamento','alquilar un piso','alquilar un departamento'],
  ['chercher un appartement','buscar apartamento','buscar un apartamento','buscar piso','buscar un piso'],
  ['vendre un appartement','vender un apartamento','vender un piso','vender un departamento'],
  ['terminer le livre','acabar el libro','terminar el libro'],
  ['un peu plus vite','un poco más rápido','un poco más deprisa'],
  ['j’aimerais','me gustaría','quisiera'],

  // Actions
  ['se reposer','descansar','reposar'],
  ['nettoyer','limpiar','asear'],
  ['arriver','llegar','arribar'],
  ['avoir besoin de','necesitar','requerir'],
  ['travailler','trabajar','laborar'],
  ['s’arrêter','parar','detenerse'],
  ['plaire','gustar','agradar'],
  ['inviter','invitar','convidar'],
  ['traverser','cruzar','atravesar'],
  ['louer','alquilar','arrendar','rentar'],
  ['retirer (de l’argent)','sacar','retirar'],
  ['brancher','conectar','enchufar'],
  ['ajouter','añadir','agregar','adicionar'],
  ['ressentir le manque de','echar de menos','extrañar'],
  ['cacher','esconder','ocultar'],
  ['obtenir','conseguir','obtener'],
  ['choisir','elegir','escoger','seleccionar'],
  ['préserver','conservar','preservar'],
  ['situer','situar','ubicar'],
  ['fêter','celebrar','festejar'],
  ['inquiéter','preocupar','inquietar'],
  ['montrer','mostrar','enseñar'],
  ['récupérer un bien','recuperar','recobrar'],
  ['annuler','cancelar','anular'],

  // Agreement
  ['bon marché (masculin singulier)|bon marché','barato','económico'],
  ['fatiguée (féminin singulier)','cansada','fatigada'],
  ['délicieux (masculin pluriel)','ricos','deliciosos'],
  ['facile (singulier)','fácil','sencillo'],
  ['calme','tranquila','serena'],
  ['fatigué','cansado','fatigado'],
  ['petit','pequeño','chico','chiquito'],
  ['meublé','amueblado','amoblado'],
  ['non meublé','sin amueblar','sin amoblar','sin muebles'],
  ['sans emploi','sin trabajo','sin empleo'],
  ['calme, tranquille','tranquilo','sereno'],
  ['honnête','honesto','honrado'],
  ['courageux','valiente','valeroso'],
  ['affectueux','cariñoso','afectuoso'],
  ['bizarre|étrange','raro','extraño'],
  ['excellent','excelente','estupendo'],
  ['horrible','horrible','horroroso'],
  ['évident','obvio','evidente'],
  ['immense','enorme','inmenso'],
  ['beau','bello','hermoso'],
  ['magnifique','hermoso','magnífico','espléndido'],
  ['célèbre','famoso','célebre'],

  // Time, frequency and place
  ['à quelle fréquence','cada cuánto','con qué frecuencia'],
  ['plus lentement','más despacio','más lentamente'],
  ['devant le stade','frente al estadio','delante del estadio'],
  ['à côté de la fontaine','al lado de la fuente','junto a la fuente'],
  ['le dimanche','los domingos','cada domingo','todos los domingos'],
  ['avant le petit-déjeuner','antes de desayunar','antes del desayuno'],
  ['depuis mon enfance','desde mi infancia','desde mi niñez'],
  ['près de la fenêtre','junto a la ventana','cerca de la ventana'],
  ['la semaine prochaine','la próxima semana','la semana que viene','la semana próxima'],
  ['demain matin','mañana por la mañana','mañana en la mañana'],
  ['dans la matinée','por la mañana','en la mañana'],
  ['dans l’après-midi','por la tarde','en la tarde'],
  ['le soir','por la noche','en la noche'],
  ['sur le chemin du retour','de regreso','de vuelta'],
  ['bientôt','pronto','en breve'],
  ['jamais','nunca','jamás'],
  ['encore, toujours','todavía','aún'],
  ['pas encore','todavía no','aún no'],
  ['d’abord','primero','en primer lugar'],
  ['ensuite','luego','después','a continuación'],
  ['un moment','un rato','un momento'],
  ['de temps en temps','de vez en cuando','de cuando en cuando'],
  ['enfin','por fin','al fin'],
  ['en même temps','al mismo tiempo','a la vez','simultáneamente'],
  ['tout de suite','enseguida','de inmediato','inmediatamente','en seguida'],
  ['fréquemment|souvent','frecuentemente','a menudo','con frecuencia'],
  ['dehors','afuera','fuera'],
  ['dedans','adentro','dentro'],
  ['ici','aquí','acá'],
  ['soudain','de repente','de pronto','repentinamente'],
  ['encore une fois','otra vez','de nuevo','una vez más'],
  ['tôt le matin','por la mañana temprano','temprano en la mañana','temprano por la mañana'],
  ['après le déjeuner','después del almuerzo','después de almorzar'],
  ['avant le déjeuner','antes del almuerzo','antes de almorzar'],

  // Connectors and conversation
  ['je comprends','lo entiendo','lo comprendo','comprendo','entiendo'],
  ['je ne comprends pas','no entiendo','no comprendo'],
  ['afin de','para','a fin de'],
  ['sans se presser','sin afán','sin prisa','sin apuro'],
  ['je dois y aller','me tengo que ir','tengo que irme'],
  ['au secours','socorro','auxilio'],
  ['je travaille dans le tourisme','me dedico al turismo','trabajo en turismo','trabajo en el sector turístico'],
  ['en général','en general','por lo general'],
  ['vraiment','realmente','verdaderamente','de verdad'],
  ['surtout','especialmente','sobre todo'],
  ['simplement','simplemente','sencillamente'],
  ['seulement','solo','solamente','únicamente'],
  ['au lieu de','en vez de','en lugar de'],
  ['ça m’est égal','no me importa','me da igual'],
  ['cependant','sin embargo','no obstante'],
  ['quelque chose','algo','alguna cosa'],
  ['n’importe qui','cualquiera','cualquier persona'],
  ['bien sûr que oui','claro que sí','por supuesto que sí'],
  ['ah, je comprends maintenant','ah, ya entiendo','ah, ya comprendo','ah, ahora entiendo'],
  ['autrement dit','en otras palabras','dicho de otra manera','dicho de otro modo'],
  ['apparemment','al parecer','aparentemente'],
  ['bien sûr','claro','por supuesto','desde luego'],
  ['hors ligne','sin conexión','fuera de línea'],

  // Phrases
  ['un tour de plus','una vuelta más','otra vuelta'],
  ['s’échauffer','calentar','hacer calentamiento'],
  ['respirer profondément','respirar hondo','respirar profundamente','respirar profundo'],
  ['prendre l’avion','viajar en avión','tomar el avión'],
  ['faire une erreur','cometer un error','equivocarse'],
  ['aller danser','salir a bailar','ir a bailar'],
  ['déménager','mudarse de casa','mudarse','cambiar de casa'],
  ['faire le ménage dans la maison','limpiar la casa','hacer el aseo de la casa','asear la casa'],
  ['nettoyer la salle de bains','limpiar el baño','limpiar el cuarto de baño','asear el baño'],
  ['retirer de l’argent','sacar dinero','retirar dinero'],
  ['naviguer sur Internet|naviguer sur le Web','navegar por internet','navegar por la red','navegar por la web'],
  ['rédiger un courriel','escribir un correo electrónico','redactar un correo electrónico','escribir un email'],
  ['avoir sa propre entreprise','tener un negocio propio','tener una empresa propia'],
  ['se laver les cheveux','lavarse el pelo','lavarse el cabello'],
  ['organiser une fête','hacer una fiesta','organizar una fiesta'],
  ['demander la carte du restaurant','pedir la carta','pedir el menú'],
  ['partir en voyage','ir de viaje','salir de viaje'],
  ['faire une réservation','hacer una reserva','hacer una reservación'],
  ['y aller à pied|aller à pied','ir andando','ir a pie','ir caminando'],
  ['prendre le métro','tomar el metro','coger el metro'],
  ['prendre le train','tomar el tren','coger el tren'],
  ['jouer au basket','jugar al baloncesto','jugar al básquetbol','jugar baloncesto'],
  ['jouer au tennis','jugar al tenis','jugar tenis'],
  ['cacher la clé','esconder la llave','ocultar la llave'],
  ['obtenir de l’aide','conseguir ayuda','obtener ayuda'],
  ['préparer le rapport','preparar el informe','preparar el reporte'],
  ['réessayer','intentar de nuevo','volver a intentar','intentar otra vez'],
  ['choisir une option','elegir una opción','escoger una opción','seleccionar una opción'],
  ['réaliser un sondage','realizar una encuesta','hacer una encuesta'],
  ['préserver la forêt','conservar el bosque','preservar el bosque'],
  ['situer sur la carte','situar en el mapa','ubicar en el mapa'],
  ['ma propre chambre','mi propio cuarto','mi propia habitación'],
  ['fêter l’anniversaire','celebrar el cumpleaños','festejar el cumpleaños'],
  ['je ne veux pas t’inquiéter','no te quiero preocupar','no te quiero inquietar','no quiero inquietarte'],
  ['montrer un exemple','mostrar un ejemplo','enseñar un ejemplo'],
  ['revenir demain','volver mañana','regresar mañana']
];

const norm=s=>s.normalize('NFC').toLowerCase().replaceAll("'",'’').trim();
const article=/^(?:el|la|los|las|un|una|unos|unas) /u;
const frArticle=/^(?:le |la |les |l’|un |une |des )/u;
const lexical=new Map();
function register(es,fr,forms){
  const key=norm(es)+'|'+norm(fr);
  if(lexical.has(key))throw Error('Ambiguous answer rule '+key);
  lexical.set(key,forms);
}
for(const rows of [nouns,words])for(const [cues,...forms] of rows){
  const noun=rows===nouns;
  for(const es of forms){
    const head=es.replace(article,'');
    const alternatives=forms.filter(other=>other!==es);
    for(const fr of cues.split('|')){
      // A bare dictionary head can name a fruit, flower or journal
      // rather than a colour. Only allow the reviewed direction.
      if(['rosa','naranja','café','violeta'].includes(es))continue;
      register(es,fr,alternatives);
      // Bare dictionary entries have no article in either language.
      if(noun)register(head,fr.replace(frArticle,''),alternatives);
    }
  }
}

// Keep these one-way. Bare plata / argent can refer to the metal, and
// encantado can be an adjective outside an introduction.
register('el dinero','l’argent',['la plata']);
register('mucho gusto','enchanté',['encantado']);
register('la asistencia','l’assistance technique',['la asistencia técnica','el soporte técnico']);
register('una aromática','une tisane',['una infusión']);
register('el periódico','le journal',['el diario']);
// Sneakers are a type of shoe. A prompt specifically asking for running
// shoes still requires the running qualifier.
register('tenis','chaussures',['los zapatos']);
register('tenis','les chaussures',['los zapatos']);
register('el idioma','la langue',['la lengua']);
register('los tenis','les chaussures',['los zapatos']);
for(const fr of ['les baskets','les chaussures de sport'])
  register('los tenis',fr,['las zapatillas de deporte','los zapatos deportivos']);
register('los tenis de correr','les chaussures de course',
  ['los tenis para correr','los zapatos de correr','los zapatos para correr','las zapatillas de correr','las zapatillas para correr']);
export function acceptedWords(es,fr){
  if(!es || !fr)return [];
  return lexical.get(norm(es)+'|'+norm(fr)) || [];
}

// Nouns can be recalled without the optional article. Never silently
// replace the wrong determiner or strip one inside a complete sentence.
export function wordAlternatives(es,fr){
  const forms=acceptedWords(es,fr);
  return forms.flatMap(form=>article.test(form)?[form,form.replace(article,'')]:[form]);
}
export function creditForm(card,answer){
  return acceptedWords(card.es,card.fr).find(f=>f===answer || f.replace(article,'')===answer);
}

// Restrict sentence substitutions to the same gender, number and syntactic
// role. Look up the possible rules by Spanish head so a sentence costs a
// single scan even as the list of reviewed senses grows.
const slots=new Map();
function slot(fr,forms,allowed=()=>true){
  for(const form of forms){
    if(!slots.has(form))slots.set(form,[]);
    slots.get(form).push({fr,forms,allowed});
  }
}
const singular=/\b(?:el|la|del|al|un|una|mi|tu|su|este|esta|ese|esa|nuestro|nuestra) $/iu;
const determiner=before=>singular.test(before);
const ride=before=>determiner(before) || /\ben $/iu.test(before);
slot(/\b(?:bus|autobus)\b/u,['bus','autobús'],ride);
slot(/\bvoiture\b/u,['carro','coche','automóvil','auto'],ride);
slot(/\bmoto(?:cyclette)?\b/u,['moto','motocicleta'],ride);
slot(/vélo|bicyclette/u,['bicicleta','bici'],ride);
slot(/\b(?:ordinateur|ordi)\b/u,['computador','ordenador'],determiner);
slot(/(?:téléphone|portable)\b/u,['celular','móvil'],determiner);
slot(/\bfichier\b/u,['archivo','fichero'],determiner);
slot(/\bphoto\b/u,['foto','fotografía'],determiner);
slot(/\b(?:télévision|télé)(?!\p{L})/u,['televisión','tele'],determiner);
slot(/\bzoo\b/u,['zoológico','zoo'],determiner);
slot(/\bjus\b/u,['jugo','zumo'],determiner);
slot(/\bsandwich\b/u,['sándwich','emparedado'],determiner);
slot(/\bvalise\b/u,['maleta','valija'],determiner);
slot(/\b(?:médecin|docteur)\b/u,['médico','doctor'],determiner);
slot(/\bgrippe\b/u,['gripa','gripe'],determiner);
slot(/\bappartement\b/u,['apartamento','departamento','piso'],determiner);
slot(/\bascenseur\b/u,['ascensor','elevador'],determiner);
slot(/\bcouloir\b/u,['pasillo','corredor'],determiner);
slot(/\bsalaire\b/u,['sueldo','salario'],determiner);
slot(/\bstylo\b/u,['bolígrafo','esfero'],determiner);
slot(/\bcadeau\b/u,['regalo','obsequio'],determiner);
slot(/\bpiscine\b/u,['piscina','alberca'],determiner);
slot(/\bjournal\b(?! intime| de bord| personnel)/u,['periódico','diario'],(before,after,word)=>word==='periódico' && determiner(before));
slot(/\bpropriétaire\b/u,['propietario','dueño'],determiner);
slot(/\bserveur\b/u,['mesero','camarero'],determiner);
slot(/\bpomme de terre\b/u,['papa','patata'],determiner);
slot(/\b(?:le|un|du|ce|quel) lieu\b|\bendroit\b/u,['lugar','sitio'],determiner);
slot(/\bbouchon\b/u,['trancón','embotellamiento','atasco'],determiner);
slot(/\bcolline\b/u,['colina','loma'],determiner);
slot(/\bsinges\b/u,['monos','micos'],before=>/\b(?:los|unos|dos|cuántos) $/iu.test(before));
slot(/\bperroquet\b/u,['loro','papagayo'],determiner);
slot(/\bperroquets\b/u,['loros','papagayos'],before=>/\blos $/iu.test(before));
slot(/\bmari\b/u,['marido','esposo'],determiner);
slot(/\bjeune fille\b/u,['chica','muchacha'],determiner);
slot(/\bcheveux\b/u,['pelo','cabello'],determiner);
slot(/\bloyer\b/u,['alquiler','arriendo'],determiner);
slot(/\bmeublé(?!\p{L})/u,['amueblado','amoblado']);
slot(/\bbaignoire\b/u,['bañera','tina'],determiner);
slot(/\bcouverture\b/u,['manta','cobija'],determiner);
slot(/\bceinture\b/u,['cinturón','cinto'],determiner);
slot(/\btablier\b/u,['delantal','mandil'],determiner);
slot(/\bfraise\b/u,['fresa','frutilla'],determiner);
slot(/\bfilm\b/u,['película','peli'],determiner);
slot(/\baffiche\b/u,['cartel','afiche'],determiner);
slot(/\brapport\b/u,['informe','reporte'],determiner);
slot(/\b(?:lien|hyperlien)\b/u,['enlace','vínculo'],determiner);
slot(/\bréponse\b/u,['respuesta','contestación'],determiner);
slot(/\bfatigué(?!\p{L})/u,['cansado','fatigado']);
slot(/\bfatiguée\b/u,['cansada','fatigada']);
slot(/(?<!\p{L})(?:bizarre|étrange)\b/u,['raro','extraño'],before=>/\b(?:parece|olor) $/iu.test(before));
slot(/\bjamais\b/u,['nunca','jamás']);
slot(/\bencore\b/u,['todavía','aún']);
slot(/\b(?:reposer|repos)\b/u,['descansar','reposar']);
slot(/\blouer\b/u,['alquilar','arrendar'],(_,after)=>/^ (?:un apartamento|una casa)\b/u.test(after));
slot(/\bannuler\b/u,['cancelar','anular']);
slot(/\bajouter\b/u,['añadir','agregar']);
slot(/\bchoisir\b/u,['elegir','escoger','seleccionar']);
slot(/\btraverser\b/u,['cruzar','atravesar']);
slot(/\bfêter\b/u,['celebrar','festejar']);
slot(/\bobtenir\b/u,['conseguir','obtener']);
slot(/\bcacher\b/u,['esconder','ocultar']);
slot(/\bpréserver\b/u,['conservar','preservar']);
slot(/\bsituer\b/u,['situar','ubicar']);
slot(/\bmontrer\b/u,['mostrar','enseñar'],(_,after)=>/^ (?:la foto|un ejemplo)\b/u.test(after));
slot(/\bretirer de l’argent\b/u,['sacar','retirar'],(_,after)=>/^ dinero\b/u.test(after));
slot(/\bprendre le train\b/u,['tomar','coger'],(_,after,word)=>word==='tomar' && /^ el tren\b/u.test(after));
slot(/\bprendre le métro\b/u,['tomar','coger'],(_,after,word)=>word==='tomar' && /^ el metro\b/u.test(after));
slot(/\b(?:utiliser|employer)\b/u,['usar','utilizar']);
slot(/\b(?:commencer|débuter)\b/u,['empezar','comenzar']);
slot(/\benvoyer\b/u,['enviar','mandar']);
slot(/\bréparer\b/u,['arreglar','reparar']);
slot(/\brépondre\b/u,['responder','contestar']);
slot(/\b(?:revenir|rentrer)\b/u,['volver','regresar'],(_,after)=>!/^ a \p{L}+(?:ar|er|ir)\b/u.test(after));
slot(/\b(?:reviens|rentres)\b/u,['vuelves','regresas'],(_,after)=>/^ (?:a|de) (?:[A-ZÁÉÍÓÚ]|casa\b)/u.test(after));
slot(/\b(?:reviens|rentre)\b/u,['vuelvo','regreso'],(_,after)=>/^ (?:a|de) (?:[A-ZÁÉÍÓÚ]|casa\b)/u.test(after));

const tokens=/[\p{L}\p{M}\p{N}]+/gu;
const qualifier=/\b(?:colombie|espagne|familier|soutenu|argot|abréviation|forme courte|forme longue|régional|synonyme|aussi appelé|se dit|veut dire|appelle aussi)\b/u;
const shoes=/\bchaussures\b(?! (?:de|pour|à|sport|spécial|d’))/u;
const shoeWord=/(?<!\p{L})(?:los|mis|tus|sus|esos|estos|unos) tenis(?![\p{L}]| (?:de|para) )/iu;
export const shoesNote='Aussi possible · los tenis (les baskets). Zapatos désigne les chaussures en général.';
export function generalShoes(es,fr){
  return shoes.test(norm(fr || '')) && shoeWord.test(es);
}

export function sentenceAlternatives(es,fr){
  const cue=norm(fr);
  if(es.length>500 || qualifier.test(cue) || !/\p{L}+\s+\p{L}+\s+\p{L}/u.test(es))return [];
  const result=[];
  if(generalShoes(es,fr)){
    const replacement=es.replace(shoeWord,v=>v.replace(/tenis/iu,'zapatos'));
    result.push(replacement);
    if(/^Llevo los tenis \p{L}+[.!]?$/iu.test(es)){
      const bare=replacement.replace(/ los zapatos/iu,' zapatos');
      result.push(bare,'Yo '+bare.toLowerCase(),'Yo '+replacement.toLowerCase());
    }
  }
  if(/\bchaussures de course\b/u.test(cue) && /\btenis de correr\b/iu.test(es)){
    for(const form of ['zapatos de correr','zapatos para correr'])
      result.push(es.replace(/\btenis de correr\b/iu,form));
  }
  for(const m of es.matchAll(tokens)){
    const surface=m[0].toLowerCase(), rules=slots.get(surface);
    if(!rules)continue;
    const before=es.slice(0,m.index),after=es.slice(m.index+m[0].length);
    for(const rule of rules){
      if(!rule.fr.test(cue) || !rule.allowed(before,after,surface))continue;
      // Do not swap an explanation or a contrast into the same word twice.
      const rest=(before+' '+after).toLowerCase().match(tokens) || [];
      if(rule.forms.some(f=>rest.includes(f)))continue;
      for(const alt of rule.forms)if(alt!==surface){
        const start=m[0][0]===surface[0]?alt:alt[0].toUpperCase()+alt.slice(1);
        result.push(before+start+after);
      }
    }
  }
  return result;
}
