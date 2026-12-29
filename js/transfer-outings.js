// Only a reviewed phrase travels with its translation and consequence.
// These frames vary the object of the decision, never a bare part of speech.
function frame(esStart,frStart,rows){
  return rows.map(([es,fr,react,reply,...also])=>[
    es,fr,esStart+' '+es+'.',frStart+' '+fr+'.',react,reply,es+'.',...also
  ]);
}
// Identified animals and people take personal a in this search. Keep the
// contraction local to the exact answer so a short noun can also get credit.
function lookingFor(...rows){
  return rows.map(([es,fr,react,reply,...also])=>{
    const form=es.startsWith('el ')?'al '+es.slice(3):'a '+es;
    return [es,fr,'Busco '+form+'.','Je cherche '+fr+'.',react,reply,es+'.',form+'.',...also,{form,also:[es]}];
  });
}
const directions=[
  '¿Prefieres un mapa o indicaciones por escrito?','Tu préfères une carte ou des indications écrites ?',
  'Choisis une carte ou des indications écrites.','preferir',
  ['Prefiero un mapa.','Je préfère une carte.','Te marco el camino.','Je te trace le chemin.','Un mapa.','El mapa.','Un mapa, por favor.'],
  ['Prefiero las indicaciones por escrito.','Je préfère les indications écrites.','Te escribo los pasos.','Je t’écris les étapes.','Por escrito.','Las indicaciones.','Las indicaciones por escrito.']
];
const pause=[
  '¿Descansamos aquí o volvemos?','On se repose ici ou on rentre ?',
  'Tu préfères te reposer ici ou rentrer ?','preferir',
  ['Prefiero descansar aquí.','Je préfère me reposer ici.','Me quedo aquí contigo.','Je reste ici avec toi.','Aquí.','Descansemos aquí.','Descansar aquí.','Quiero descansar aquí.'],
  ['Prefiero volver.','Je préfère rentrer.','Listo, vamos juntos.','D’accord, on rentre ensemble.','Volvamos.','Volver.','Quiero volver.','Mejor volvemos.']
];
const shots=[
  '¿Quieres una foto o un video?','Tu veux une photo ou une vidéo ?',
  'Demande une photo ou une vidéo.','querer',
  ['Quiero una foto.','Je veux une photo.','Tomo varias para que escojas.','J’en prends plusieurs pour que tu puisses choisir.','Una foto.','Una foto, por favor.','Prefiero una foto.'],
  ['Quiero un video.','Je veux une vidéo.','Voy a grabar un minuto.','Je vais filmer une minute.','Un video.','Un video, por favor.','Prefiero un video.']
];
const timeOfDay=[
  '¿Prefieres ir por la mañana o por la tarde?','Tu préfères y aller le matin ou l’après-midi ?',
  'Choisis le matin ou l’après-midi.','preferir',
  ['Prefiero ir por la mañana.','Je préfère y aller le matin.','A las nueve me queda bien.','Neuf heures, ça me va.','Por la mañana.','En la mañana.','La mañana.','Prefiero la mañana.'],
  ['Prefiero ir por la tarde.','Je préfère y aller l’après-midi.','A las tres me queda bien.','Trois heures, ça me va.','Por la tarde.','En la tarde.','La tarde.','Prefiero la tarde.']
];
const gymHelp=[
  '¿Quieres que te muestre cómo hacerlo o prefieres un video?','Tu veux que je te montre comment faire ou tu préfères une vidéo ?',
  'Demande une démonstration ou une vidéo.','querer',
  ['Quiero una demostración.','Je veux une démonstration.','Mira cómo lo hago.','Regarde comment je fais.','Muéstrame.','Una demostración.','Muéstrame, por favor.'],
  ['Quiero un video.','Je veux une vidéo.','Te lo mando al celular.','Je te l’envoie sur ton téléphone.','Un video.','Prefiero un video.','Un video, por favor.']
];
const lostContact=[
  '¿Cómo te avisamos si aparece?','Comment on te prévient si on le retrouve ?',
  'Demande un appel ou un message.','preferir',
  ['Prefiero una llamada.','Je préfère un appel.','Te llamamos al celular.','On t’appellera sur ton téléphone.','Una llamada.','Llámenme.','Por teléfono.','Llámame.'],
  ['Prefiero un mensaje.','Je préfère un message.','Te mandamos un mensaje.','On t’enverra un message.','Un mensaje.','Por mensaje.','Por WhatsApp.']
];

export const outings=[
  ['theme-15','terminal','Trouver son chemin avant le départ',
    ['¿Qué lugar buscas para tu viaje?','Quel endroit cherches-tu pour ton voyage ?'],'buscar',
    frame('Busco','Je cherche',[
      ['la terminal de transporte','la gare routière','Los buses salen desde el norte.','Les bus partent du nord.','La terminal.','Busco la terminal.','¿Dónde está la terminal de transporte?'],
      ['la taquilla','le guichet de vente','Venden los pasajes en el primer piso.','On vend les billets au rez-de-chaussée.','¿Dónde está la taquilla?'],
      ['el paradero','l’arrêt de bus','El bus para detrás del parque.','Le bus s’arrête derrière le parc.','¿Dónde está el paradero?','La parada de bus.'],
      ['el aeropuerto','l’aéroport','Hay un bus directo desde el centro.','Il y a un bus direct depuis le centre.','¿Cómo llego al aeropuerto?','¿Dónde está el aeropuerto?',{also:['al aeropuerto']}]
    ]),directions],
  ['theme-15','trip','Vérifier les détails d’un voyage',
    ['Antes de salir, ¿qué necesitas revisar?','Avant de partir, que dois-tu vérifier ?'],'necesitar',
    frame('Necesito revisar','Je dois vérifier',[
      ['el pasaje','le billet','Mira la fecha y el número de asiento.','Regarde la date et le numéro de siège.','Mi pasaje.','El boleto.'],
      ['el transbordo','la correspondance','Te muestro dónde se cambia de línea.','Je te montre où changer de ligne.','La conexión.'],
      ['la tarifa','le tarif de la course','Te consigo el precio del taxi.','Je me renseigne sur le prix du taxi.','El precio del taxi.'],
      ['el vuelo','le vol','Busco la hora de salida del avión.','Je cherche l’heure de départ de l’avion.','Mi vuelo.'],
      ['la maleta','la valise','Hay una báscula para pesarla.','Il y a une balance pour la peser.','Mi maleta.']
    ]),'help'],
  ['theme-18','training','Se faire guider à la salle',
    ['Ya terminamos el calentamiento. ¿Qué quieres hacer ahora?','On a fini l’échauffement. Que veux-tu faire maintenant ?'],'querer',
    [
      ['entrenar','t’entraîner avec des poids','Quiero entrenar con pesas.','Je veux m’entraîner avec des poids.','Vamos a empezar con poco peso.','On va commencer léger.','Entrenar con pesas.','Quiero hacer pesas.','Con pesas.'],
      ['la serie','refaire la série','Quiero repetir la serie.','Je veux refaire la série.','Esta vez vamos más despacio.','Cette fois on va plus lentement.','Repetir la serie.','La serie.','Quiero hacer la serie otra vez.'],
      ['la repetición','revoir la dernière répétition','Quiero revisar la última repetición.','Je veux revoir la dernière répétition.','Fíjate en la posición de los pies.','Regarde bien la position des pieds.','La última repetición.','La repetición.','Quiero ver la última repetición.',{form:'la última repetición',also:['la repetición']}]
    ],gymHelp],
  ['theme-19','leg','Situer une douleur après la course',
    ['Paramos un momento. ¿Dónde sientes dolor?','On fait une pause. Où as-tu mal ?'],'sentir',
    frame('Siento dolor en','J’ai mal',[
      ['la rodilla','au genou','Aquí hay una silla para sentarte.','Il y a une chaise ici pour t’asseoir.','Me duele la rodilla.','En la rodilla.'],
      ['la espalda','au dos','Yo llevo tu mochila.','Je porte ton sac à dos.','Me duele la espalda.','En la espalda.'],
      ['el muslo','à la cuisse','Dejamos las subidas para otro día.','On garde les montées pour un autre jour.','Me duele el muslo.','En el muslo.'],
      ['la pantorrilla','au mollet','Aviso al grupo que dejamos de correr.','Je préviens le groupe qu’on arrête de courir.','Me duele la pantorrilla.','En la pantorrilla.'],
      ['el talón','au talon','No hace falta caminar más.','Pas besoin de marcher davantage.','Me duele el talón.','En el talón.'],
      ['la cadera','à la hanche','Podemos evitar las escaleras.','On peut éviter les escaliers.','Me duele la cadera.','En la cadera.']
    ]),pause],
  ['theme-20','view','Choisir un paysage à photographier',
    ['Hay buena luz desde aquí. ¿Qué quieres que se vea?','La lumière est belle d’ici. Que veux-tu qu’on voie ?'],'querer',
    frame('Quiero mostrar','Je veux montrer',[
      ['el sendero','le sentier','Desde la roca se ven las curvas.','Depuis le rocher on voit les virages.','El sendero, por favor.'],
      ['el árbol','l’arbre','Me acerco para que se vean las hojas.','Je m’approche pour qu’on voie les feuilles.','Ese árbol.'],
      ['la colina','la colline','A esta hora se ve muy verde.','À cette heure-ci elle paraît très verte.','Esa colina.'],
      ['la cumbre','le sommet','Ya no hay nubes arriba.','Il n’y a plus de nuages là-haut.','La cima.'],
      ['la isla','l’île','Desde aquí se ve toda la playa.','D’ici on voit toute la plage.','Esa isla.']
    ]),shots],
  ['theme-20','terrain','Choisir une portion du parcours',
    ['Hoy vamos a caminar. ¿Qué parte prefieres?','Aujourd’hui on va marcher. Quelle partie préfères-tu ?'],'preferir',
    frame('Prefiero','Je préfère',[
      ['la subida','la montée','Empezamos abajo, junto al río.','On commence en bas, au bord de la rivière.','Quiero subir.','Subir.'],
      ['la bajada','la descente','El bus nos deja arriba.','Le bus nous dépose en haut.','Quiero bajar.','Bajar.'],
      ['la sombra','l’ombre','Entonces vamos por el bosque.','Alors on passe par la forêt.','Por la sombra.','Prefiero ir por la sombra.']
    ]),timeOfDay],
  ['theme-21','farm','Aider à retrouver un animal à la ferme',
    ['Quedó una puerta abierta en la finca. ¿Qué animal buscas?','Une porte est restée ouverte à la ferme. Quel animal cherches-tu ?'],'buscar',
    lookingFor(
      ['el perro','le chien','A veces se esconde en el jardín.','Il se cache parfois dans le jardin.','Mi perro.','Busco a mi perro.'],
      ['el gato','le chat','A veces duerme debajo del carro.','Il dort parfois sous la voiture.','Mi gato.','Busco a mi gato.'],
      ['el caballo','le cheval','Hay huellas en el camino del río.','Il y a des traces sur le chemin de la rivière.'],
      ['la vaca','la vache','Se oye una campana en el campo.','On entend une cloche dans le pré.'],
      ['el cerdo','le cochon','Mira junto al barro.','Regarde près de la boue.','El marrano.'],
      ['la gallina','la poule','Hay plumas detrás de la casa.','Il y a des plumes derrière la maison.']
    ),'help'],
  ['theme-21','camera','Choisir une caméra dans la réserve',
    ['Tenemos cámaras en la reserva. ¿Qué animal quieres ver?','On a des caméras dans la réserve. Quel animal veux-tu voir ?'],'querer',
    frame('Quiero ver','Je veux voir',[
      ['el jaguar','le jaguar','Hay imágenes de anoche junto al río.','Il y a des images d’hier soir au bord de la rivière.','Un jaguar.','Quiero ver al jaguar.'],
      ['el pájaro','l’oiseau','Tenemos una cámara frente al nido.','On a une caméra devant le nid.','Un pájaro.','El ave.'],
      ['la araña','l’araignée','Hay una cámara muy cerca de la tela.','Il y a une caméra tout près de la toile.','Una araña.'],
      ['el pez','le poisson','Voy a buscar las imágenes bajo el agua.','Je vais chercher les images sous l’eau.','Un pez.']
    ]),shots],
  ['run','session','Proposer une sortie au club',
    ['Estoy preparando el plan del club. ¿Qué propones?','Je prépare le programme du club. Que proposes-tu ?'],'querer',
    [
      ['por el parque','courir dans le parc','Quiero correr por el parque.','Je veux courir dans le parc.','Hay una ruta junto al lago.','Il y a un parcours le long du lac.','Por el parque.','Correr por el parque.','En el parque.'],
      ['dos kilómetros','courir deux kilomètres','Quiero correr dos kilómetros.','Je veux courir deux kilomètres.','Eso son dos vueltas al parque.','Ça fait deux tours du parc.','Dos kilómetros.','Correr dos kilómetros.','Dos kilómetros, por favor.'],
      ['un poco más rápido','accélérer un peu','Quiero correr un poco más rápido.','Je veux courir un peu plus vite.','Te presento al grupo de ritmo rápido.','Je te présente au groupe rapide.','Un poco más rápido.','Más rápido.','Quiero ir un poco más rápido.'],
      ['esperar','attendre les autres','Quiero esperar a los demás.','Je veux attendre les autres.','Les escribo para saber dónde están.','Je leur écris pour savoir où ils sont.','Esperar.','Esperar a los demás.','Vamos a esperar.']
    ],['¿Dónde nos encontramos?','Où se retrouve-t-on ?','À l’entrée ou près du café ?','preferir',
      ['Prefiero la entrada.','Je préfère l’entrée.','Te veo en la puerta principal.','On se voit à la porte principale.','En la entrada.','La entrada.','A la entrada.'],
      ['Prefiero el café.','Je préfère le café.','Te espero afuera del café.','Je t’attends devant le café.','En el café.','El café.','Cerca del café.']]],
  ['run','calendar','Fixer un entraînement régulier',
    ['¿Cuándo te queda bien correr con el grupo?','Quand est-ce que ça t’arrange de courir avec le groupe ?'],'poder',
    frame('Puedo correr','Je peux courir',[
      ['después del trabajo','après le travail','Hay una salida a las seis de la tarde.','Il y a une sortie à dix-huit heures.','Después de trabajar.','Al salir del trabajo.'],
      ['los domingos','le dimanche','El domingo salimos desde el estadio.','Dimanche on part du stade.','Cada domingo.']
    ]),'send'],
  ['theme-29','trail','Donner un repère au reste du groupe',
    ['Todavía no te vemos. ¿Dónde estás?','On ne te voit toujours pas. Où es-tu ?'],'estar',
    [
      ['el cruce','au croisement','Estoy en el cruce.','Je suis au croisement.','Te buscamos donde se juntan los caminos.','On te cherche là où les chemins se rejoignent.','En el cruce.','El cruce.'],
      ['la señal','près du panneau','Estoy junto a la señal.','Je suis près du panneau.','Ya veo la flecha amarilla.','Je vois déjà la flèche jaune.','Junto a la señal.','Al lado de la señal.','Estoy al lado de la señal.','Cerca de la señal.'],
      ['la ruta larga','sur le long itinéraire','Estoy en la ruta larga.','Je suis sur le long itinéraire.','Entonces nos falta un buen tramo.','Alors il nous reste un bon bout de chemin.','En la ruta larga.','Por la ruta larga.'],
      ['de regreso','sur le chemin du retour','Estoy de regreso.','Je suis sur le chemin du retour.','Nos vamos a cruzar en el puente.','On va se croiser sur le pont.','De regreso.','Ya estoy de regreso.']
    ],['¿Nos esperas ahí o en el refugio?','Tu nous attends là où tu es ou au refuge ?',
      'Attends le groupe ou propose de vous retrouver au refuge.','esperar',
      ['Los espero aquí.','Je vous attends ici.','Vamos para allá.','On arrive.','Los espero.','Aquí los espero.','Espero aquí.'],
      ['Los espero en el refugio.','Je vous attends au refuge.','Nos vemos en la puerta del refugio.','On se voit à la porte du refuge.','En el refugio.','Nos vemos en el refugio.','Hasta el refugio.']]],
  ['theme-29','trail-sign','Montrer une découverte sur le chemin',
    ['¿Qué quieres mostrarme de la caminata?','Que veux-tu me montrer de la randonnée ?'],'querer',
    frame('Quiero mostrarte','Je veux te montrer',[
      ['las huellas','les empreintes','Quiero saber de qué animal son.','Je veux savoir de quel animal elles viennent.','Unas huellas.'],
      ['la mochila','le sac à dos','Quiero ver cómo te queda.','Je veux voir comment il te va.','Mi mochila.','Quiero mostrarte mi mochila.']
    ]),['¿Me mandas una foto o me lo muestras en persona?','Tu m’envoies une photo ou tu me montres ça en personne ?',
      'Propose une photo ou un rendez-vous.','preferir',
      ['Prefiero mandarte una foto.','Je préfère t’envoyer une photo.','Mándamela por mensaje.','Envoie-la-moi par message.','Una foto.','Te mando una foto.'],
      ['Prefiero mostrarte en persona.','Je préfère te montrer en personne.','Entonces paso por tu casa.','Alors je passe chez toi.','En persona.','Te lo muestro en persona.']]],
  ['theme-33','detour','Changer de trajet après une fermeture',
    ['El sendero principal está cerrado. ¿Qué ruta prefieres?','Le sentier principal est fermé. Quel itinéraire préfères-tu ?'],'preferir',
    frame('Prefiero','Je préfère',[
      ['la ruta corta','l’itinéraire court','Son veinte minutos hasta el río.','Il y a vingt minutes jusqu’à la rivière.','La corta.','Por la ruta corta.'],
      ['la ruta larga','l’itinéraire long','Llevemos agua para dos horas.','Prenons de l’eau pour deux heures.','La larga.','Por la ruta larga.'],
      ['el desvío','le détour','La primera flecha está a la derecha.','La première flèche est à droite.','Por el desvío.','Prefiero tomar el desvío.']
    ]),directions],
  ['theme-33','stop','Fixer un point de rendez-vous accessible',
    ['Hay varios puntos abiertos. ¿Dónde nos vemos?','Plusieurs endroits sont accessibles. Où se retrouve-t-on ?'],'esperar',
    frame('Te espero en','Je t’attends',[
      ['el cruce','au croisement','Voy hasta donde se dividen los caminos.','Je vais jusqu’à la bifurcation.','En el cruce.','Nos vemos en el cruce.'],
      ['el pueblo','au village','Nos vemos en la plaza.','On se voit sur la place.','En el pueblo.','Nos vemos en el pueblo.'],
      ['el refugio','au refuge','Voy a buscar la casa de madera.','Je vais chercher la maison en bois.','En el refugio.','Nos vemos en el refugio.'],
      ['la cascada','à la cascade','Desde aquí ya se oye el agua.','D’ici on entend déjà l’eau.','En la cascada.','Nos vemos en la cascada.']
    ]),timeOfDay],
  ['theme-33','departure','Éviter une fermeture temporaire',
    ['La entrada cierra al mediodía y abre a las dos. ¿Cuándo quieres pasar?','L’entrée ferme à midi et rouvre à deux heures. Quand veux-tu passer ?'],'querer',
    frame('Quiero pasar','Je veux passer',[
      ['por la mañana','le matin','Podemos entrar a las nueve.','On peut entrer à neuf heures.','En la mañana.','La mañana.'],
      ['por la tarde','l’après-midi','Podemos entrar a las tres.','On peut entrer à trois heures.','En la tarde.','La tarde.']
    ]),'company'],
  ['theme-34','destination','Choisir un pays pour un échange',
    ['Hay varias opciones para el intercambio. ¿Qué país quieres visitar?','Il y a plusieurs possibilités pour l’échange. Quel pays veux-tu visiter ?'],'querer',
    frame('Quiero visitar','Je veux visiter',[
      ['Colombia','la Colombie','Tenemos familias en Cali y en Bogotá.','On a des familles à Cali et à Bogotá.','A Colombia.','Quiero ir a Colombia.','Me gustaría visitar Colombia.'],
      ['Canadá','le Canada','Hay un grupo en Montreal.','Il y a un groupe à Montréal.','A Canadá.','Quiero ir a Canadá.','Me gustaría visitar Canadá.'],
      ['México','le Mexique','Te pongo en contacto con la escuela de Oaxaca.','Je te mets en contact avec l’école d’Oaxaca.','A México.','Quiero ir a México.','Me gustaría visitar México.'],
      ['España','l’Espagne','Tenemos un curso en Madrid.','On propose un cours à Madrid.','A España.','Quiero ir a España.','Me gustaría visitar España.'],
      ['Francia','la France','Hay un programa cerca de París.','Il y a un programme près de Paris.','A Francia.','Quiero ir a Francia.','Me gustaría visitar Francia.'],
      ['Brasil','le Brésil','Puedes estudiar portugués en Río.','Tu peux étudier le portugais à Rio.','A Brasil.','Quiero ir a Brasil.']
    ]),'send'],
  ['theme-34','interview','Présenter les invités d’un échange',
    ['Vamos a presentar a los invitados. ¿Qué dato quieres confirmar?','On va présenter les invités. Quel renseignement veux-tu confirmer ?'],'querer',
    frame('Quiero confirmar','Je veux confirmer',[
      ['el país','le pays','Les pregunto de dónde vienen.','Je leur demande d’où ils viennent.','El país de origen.'],
      ['el idioma','la langue','Les pregunto en qué lengua van a hablar.','Je leur demande en quelle langue ils vont parler.','La lengua.'],
      ['la nacionalidad','la nationalité','Voy a mirar lo que pusieron en el formulario.','Je vais regarder ce qu’ils ont indiqué sur le formulaire.','Su nacionalidad.']
    ]),'send'],
  ['theme-35','season','Choisir une saison pour partir',
    ['Queremos tomar fotos en el campo. ¿Qué época prefieres?','On veut faire des photos à la campagne. Quelle saison préfères-tu ?'],'preferir',
    frame('Prefiero','Je préfère',[
      ['la estación seca','la saison sèche','Entonces busquemos fechas con más sol.','Alors cherchons des dates plus ensoleillées.','La temporada seca.','Prefiero la temporada seca.'],
      ['la temporada de lluvias','la saison des pluies','Así podemos ver las cascadas con más agua.','Comme ça on verra les cascades avec plus d’eau.','La época de lluvias.','La estación de lluvias.']
    ]),timeOfDay],
  ['theme-35','forecast','Consulter la météo avant de partir',
    ['Vamos hacia la montaña. ¿Qué quieres saber del clima?','On va vers la montagne. Que veux-tu savoir sur la météo ?'],'querer',
    [
      ['la temperatura','la température','Quiero revisar la temperatura.','Je veux vérifier la température.','Aquí dice quince grados.','Ici ça indique quinze degrés.','La temperatura.','Quiero ver la temperatura.'],
      ['llover','s’il va pleuvoir','Quiero saber si va a llover.','Je veux savoir s’il va pleuvoir.','Anuncian lluvia para las cuatro.','On annonce de la pluie pour quatre heures.','Si va a llover.','¿Va a llover?','La lluvia.'],
      ['nevar','s’il va neiger','Quiero saber si va a nevar.','Je veux savoir s’il va neiger.','Solo hay nieve en la cumbre.','Il y a de la neige seulement au sommet.','Si va a nevar.','¿Va a nevar?','La nieve.']
    ],['¿Salimos de una o esperamos hasta mañana?','On part tout de suite ou on attend demain ?',
      'Propose de partir maintenant ou d’attendre demain.','preferir',
      ['Prefiero salir ahora.','Je préfère partir maintenant.','Voy por mi mochila.','Je vais chercher mon sac à dos.','Ahora.','De una.','Salgamos ahora.'],
      ['Prefiero esperar hasta mañana.','Je préfère attendre demain.','Miramos el pronóstico otra vez mañana.','On vérifie encore les prévisions demain.','Mañana.','Hasta mañana.','Esperemos hasta mañana.']]],
  ['theme-46','hotel-desk','Demander de l’aide à la réception',
    ['Acabas de llegar al hotel. ¿Qué buscas?','Tu viens d’arriver à l’hôtel. Que cherches-tu ?'],'buscar',
    [...lookingFor(['el guía','le guide','Está con el grupo en el patio.','Il est avec le groupe dans la cour.','¿Dónde está el guía?']),
    ...frame('Busco','Je cherche',[
      ['la recepción','la réception','El mostrador está al fondo.','Le comptoir est au fond.','¿Dónde queda la recepción?','¿Dónde está la recepción?'],
      ['la piscina','la piscine','Hay que salir al jardín.','Il faut sortir dans le jardin.','¿Dónde está la piscina?'],
      ['el equipaje','les bagages','Guardamos las maletas al lado de la entrada.','On a rangé les valises à côté de l’entrée.','Mi equipaje.','Busco mi equipaje.'],
      ['la llave','la clé','Te la entregan en el mostrador.','On te la remet au comptoir.','Mi llave.','La llave de mi habitación.']
    ])],'help'],
  ['theme-46','travel','Préparer son dossier de voyage',
    ['La agencia te pide un documento. ¿Qué necesitas?','L’agence te demande un document. De quoi as-tu besoin ?'],'necesitar',
    frame('Necesito','J’ai besoin',[
      ['la reserva','de la réservation','Puedo imprimir la confirmación del hotel.','Je peux imprimer la confirmation de l’hôtel.','Mi reserva.','Necesito mi reserva.','La reserva del hotel.'],
      ['el pasaporte','du passeport','Revisa que no esté vencido.','Vérifie qu’il est encore valide.','Mi pasaporte.','Necesito mi pasaporte.'],
      ['el seguro de viaje','de l’assurance voyage','Busca el número de la póliza.','Cherche le numéro de la police d’assurance.','Mi seguro de viaje.','El seguro.']
    ]),'help'],
  ['theme-46','leisure','Choisir une activité en vacances',
    ['Mañana tienes tiempo libre. ¿Qué te gustaría hacer?','Tu as du temps libre demain. Qu’aimerais-tu faire ?'],'querer',
    [
      ['pasear','te promener','Quiero pasear por el centro.','Je veux me promener dans le centre.','Hay una calle peatonal cerca del hotel.','Il y a une rue piétonne près de l’hôtel.','Pasear.','Quiero pasear.','Pasear por el centro.'],
      ['la excursión','faire l’excursion','Quiero hacer la excursión.','Je veux faire l’excursion.','El bus sale desde la plaza.','Le bus part de la place.','La excursión.','Hacer la excursión.'],
      ['la película','voir le film','Quiero ver la película.','Je veux voir le film.','Hay una función en el hotel.','Il y a une séance à l’hôtel.','La película.','Ver la película.'],
      ['el barco','prendre le bateau','Quiero tomar el barco.','Je veux prendre le bateau.','El puerto está a diez minutos.','Le port est à dix minutes.','El barco.','Tomar el barco.']
    ],'company'],
  ['theme-49','garden','Choisir quoi planter au jardin',
    ['Vamos a ampliar el jardín. ¿Qué quieres plantar?','On va agrandir le jardin. Que veux-tu planter ?'],'querer',
    frame('Quiero plantar','Je veux planter',[
      ['la margarita','la marguerite','Hay sol junto a la ventana.','Il y a du soleil près de la fenêtre.','Una margarita.','Quiero plantar una margarita.'],
      ['el olivo','l’olivier','Hay un sitio seco junto al muro.','Il y a un endroit sec près du mur.','Un olivo.','Quiero plantar un olivo.'],
      ['el pino','le pin','Le dejamos espacio para crecer.','On lui laisse de la place pour grandir.','Un pino.','Quiero plantar un pino.'],
      ['la semilla','la graine','La podemos poner en una maceta.','On peut la mettre dans un pot.','Una semilla.','Quiero plantar una semilla.']
    ]),'help'],
  ['theme-49','landscape','Choisir un sujet pour un reportage',
    ['Vamos a hacer un reportaje de viaje. ¿Qué quieres mostrar?','On prépare un reportage de voyage. Que veux-tu montrer ?'],'querer',
    frame('Quiero mostrar','Je veux montrer',[
      ['el campo','la campagne','Vamos a visitar una finca.','On va visiter une ferme.','La vida en el campo.'],
      ['el desierto','le désert','Tengo imágenes de la Tatacoa.','J’ai des images de la Tatacoa.','El desierto de la Tatacoa.'],
      ['el interior','l’intérieur du pays','Tengo fotos de los pueblos de montaña.','J’ai des photos des villages de montagne.','El interior del país.','Quiero mostrar el interior del país.'],
      ['la naturaleza','la nature','Tengo imágenes de la selva.','J’ai des images de la forêt tropicale.','La naturaleza de Colombia.']
    ]),shots],
  ['theme-52','gear','Emprunter du matériel au club',
    ['El club presta material deportivo. ¿Qué necesitas?','Le club prête du matériel de sport. De quoi as-tu besoin ?'],'necesitar',
    frame('Necesito','J’ai besoin',[
      ['la bicicleta','du vélo','Te presto también un casco.','Je te prête aussi un casque.','Una bicicleta.','Necesito una bicicleta.','La bici.','Una bici.'],
      ['la pelota','de la balle','La voy a inflar.','Je vais la gonfler.','Una pelota.','Necesito una pelota.','El balón.'],
      ['la raqueta','de la raquette','Tengo una ligera para empezar.','J’en ai une légère pour débuter.','Una raqueta.','Necesito una raqueta.']
    ]),'pickup'],
  ['theme-52','sports','Se repérer au tournoi',
    ['Ya empezó el torneo. ¿Qué estás buscando?','Le tournoi a commencé. Que cherches-tu ?'],'buscar',
    frame('Busco','Je cherche',[
      ['la cancha','le terrain de sport','Está detrás de las gradas.','Il est derrière les gradins.','¿Dónde queda la cancha?','¿Dónde está la cancha?'],
      ['el estadio','le stade','Se ven las luces desde aquí.','On voit les lumières d’ici.','¿Dónde queda el estadio?','¿Dónde está el estadio?'],
      ['el equipo','l’équipe','Los jugadores están calentando en el parque.','Les joueurs s’échauffent dans le parc.','Mi equipo.','Busco a mi equipo.']
    ]),directions],
  ['theme-52','practice','Choisir un objectif avec un entraîneur',
    ['Tenemos una hora para entrenar. ¿Qué quieres hacer?','On a une heure pour s’entraîner. Que veux-tu faire ?'],'querer',
    [
      ['jugar','jouer au foot','Quiero jugar al fútbol.','Je veux jouer au foot.','Nos falta alguien en la defensa.','Il nous manque quelqu’un en défense.','Jugar al fútbol.','Quiero jugar fútbol.','Jugar fútbol.'],
      ['practicar','travailler le service','Quiero practicar el saque.','Je veux travailler le service.','La cancha de tenis está libre.','Le terrain de tennis est libre.','Practicar el saque.','El saque.'],
      ['el ejercicio','refaire l’exercice','Quiero repetir el ejercicio.','Je veux refaire l’exercice.','Voy a poner el cronómetro.','Je vais mettre le chrono.','Repetir el ejercicio.','El ejercicio.']
    ],gymHelp],
  ['theme-60','bag','Reconstituer le trajet d’un sac perdu',
    ['¿Dónde crees que está tu bolso?','Où penses-tu que ton sac se trouve ?'],'creer',
    frame('Creo que está','Je pense qu’il est',[
      ['en la sala de espera','dans la salle d’attente','Voy a mirar debajo de las sillas.','Je vais regarder sous les chaises.','Lo vi en la sala de espera.'],
      ['en la cafetería','à la cafétéria','Pregunto en la caja.','Je me renseigne à la caisse.','Lo vi en la cafetería.','En el café.'],
      ['en el baño','aux toilettes','Le aviso al personal de limpieza.','Je préviens le personnel de nettoyage.','Lo vi en el baño.','En los baños.'],
      ['en el avión','dans l’avion','Le aviso a la tripulación.','Je préviens l’équipage.','Lo vi en el avión.','A bordo.']
    ]),lostContact],
  ['theme-60','report','Décider quoi faire pour un sac disparu',
    ['Todavía no aparece tu bolso. ¿Qué quieres hacer?','Ton sac est toujours introuvable. Que veux-tu faire ?'],'querer',
    frame('Quiero','Je veux',[
      ['dejar mi número','laisser mon numéro','Te paso papel y lápiz.','Je te passe du papier et un crayon.','Voy a dejar mi número.','¿Puedo dejar mi número?'],
      ['volver mañana','revenir demain','Abrimos a las ocho.','On ouvre à huit heures.','Vuelvo mañana.','Mañana vuelvo.'],
      ['poner una denuncia','porter plainte','La estación de policía está enfrente.','Le poste de police est en face.','Voy a poner una denuncia.','Denunciar el robo.']
    ]),lostContact],
  ['theme-61','tour','Modifier une visite guidée',
    ['Ya tengo tu reserva para la visita. ¿Qué quieres hacer?','J’ai ta réservation pour la visite. Que veux-tu faire ?'],'querer',
    [
      ['confirmar','confirmer la visite','Quiero confirmar la visita.','Je veux confirmer la visite.','Queda confirmada para el viernes.','Elle est confirmée pour vendredi.','Confirmar.','Confirmar la visita.','Quiero confirmar.'],
      ['cambiar','changer la date','Quiero cambiar la fecha.','Je veux changer la date.','Te paso las fechas disponibles.','Je te transmets les dates disponibles.','Cambiar.','Cambiar la fecha.','Quiero cambiar de fecha.'],
      ['cancelar','annuler la réservation','Quiero cancelar la reserva.','Je veux annuler la réservation.','Te devuelvo el dinero.','Je te rembourse.','Cancelar.','Cancelar la reserva.','Quiero cancelar.']
    ],'send'],
  ['theme-61','tour-details','Vérifier le programme de la visite',
    ['Antes de reservar, ¿qué quieres saber?','Avant de réserver, que veux-tu savoir ?'],'querer',
    frame('Quiero saber','Je veux connaître',[
      ['el recorrido','le parcours','Vamos a pie desde la plaza hasta el río.','On va à pied de la place à la rivière.','¿Por dónde vamos?','¿Cuál es el recorrido?'],
      ['la duración','la durée','Son dos horas con una pausa.','Ça dure deux heures avec une pause.','¿Cuánto dura?','¿Cuánto tiempo dura?'],
    ]).concat([['el descuento','la réduction','Quiero saber de cuánto es el descuento.','Je veux connaître le montant de la réduction.','Hay un descuento del diez por ciento para estudiantes.','Il y a dix pour cent de réduction pour les étudiants.','¿Hay descuento?','¿Cuál es el descuento?','El descuento.','Quiero saber el descuento.']
    ]),'send'],
  ['theme-61','tickets','Choisir ses billets pour la sortie',
    ['Para el paseo de mañana, ¿qué te falta comprar?','Pour la sortie de demain, que te reste-t-il à acheter ?'],'necesitar',
    frame('Necesito comprar','Je dois acheter',[
      ['la entrada','le billet d’entrée','Aquí vendemos entradas para el museo.','Ici on vend des billets pour le musée.','La entrada al museo.','Una entrada.'],
      ['el boleto','le billet de bus','Te doy uno para el bus de las diez.','Je t’en donne un pour le bus de dix heures.','El boleto de bus.','El pasaje.','Un boleto.'],
    ]).concat([['la visita guiada','la visite guidée','Necesito reservar la visita guiada.','Je dois réserver la visite guidée.','Te reservo un lugar con la guía.','Je te réserve une place avec la guide.','Una visita guiada.','La visita guiada.','Necesito comprar la visita guiada.']
    ]),'pay']
];
