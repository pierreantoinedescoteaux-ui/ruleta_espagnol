// Use only interchangeable roles in a given situation. Each answer brings
// a specific reaction. The next decision must make sense after every one.
const receipt=['¿Cómo quieres el recibo?','Comment veux-tu le reçu ?','Sur papier ou par courriel ?','preferir',
  ['Lo prefiero en papel.','Je le préfère sur papier.','Aquí tienes tu copia.','Voici ta copie.','En papel.','En papel, por favor.','Impreso.'],
  ['Lo prefiero por correo.','Je le préfère par courriel.','Dime tu correo, por favor.','Donne-moi ton adresse courriel, s’il te plaît.','Por correo.','Por correo electrónico.','Por correo, por favor.']];
const payment=[
  ['la tarjeta','par carte','Pago con tarjeta.','Je paie par carte.','Acerca la tarjeta al lector.','Approche ta carte du lecteur.','Con tarjeta.','Con la tarjeta.','Pago con la tarjeta.','Con tarjeta, por favor.','Quiero pagar con tarjeta.',{form:'tarjeta'}],
  ['el efectivo','en liquide','Pago en efectivo.','Je paie en espèces.','Te doy el cambio.','Je te rends la monnaie.','En efectivo.','Pago con el efectivo que tengo.','En efectivo, por favor.','Quiero pagar en efectivo.',{form:'efectivo'}]
];
const settle=[
  ['la cuenta','vérifier l’addition','Quiero revisar la cuenta.','Je veux vérifier l’addition.','Aquí están los precios.','Voici les prix.','La cuenta.','La cuenta, por favor.','Revisar la cuenta.','Quiero ver la cuenta.'],
  ['la propina','ajouter un pourboire','Quiero agregar la propina.','Je veux ajouter le pourboire.','Te muestro las opciones.','Je te montre les options.','La propina.','Agregar la propina.','Quiero dejar propina.','Quiero dejar una propina.']
];
const table=['¿Dónde te lo dejo?','Où est-ce que je te laisse ça ?','Ici ou sur la table du fond ?','preferir',
  ['Prefiero esta mesa.','Je préfère cette table.','Listo, aquí lo tienes.','Et voilà, tiens.','Aquí.','Acá.','Aquí, por favor.','Déjalo aquí.'],
  ['Prefiero la mesa del fondo.','Je préfère la table du fond.','Ya voy para allá.','J’y vais tout de suite.','En la mesa del fondo.','Al fondo.','En la mesa de atrás.']];
const portions=['¿Para cuántas personas?','Pour combien de personnes ?','Commande pour deux ou pour quatre.','pedir',
  ['Pido para dos.','Je commande pour deux.','Entonces con una porción basta.','Une portion suffira alors.','Para dos.','Dos.','Para dos personas.','Para dos, por favor.'],
  ['Pido para cuatro.','Je commande pour quatre.','Entonces te recomiendo dos porciones.','Alors je te conseille deux portions.','Para cuatro.','Cuatro.','Para cuatro personas.','Para cuatro, por favor.']];
const timeOfVisit=['¿A qué hora puedes venir?','À quelle heure peux-tu venir ?','À huit heures ou à midi ?','poder',
  ['Puedo ir a las ocho.','Je peux y aller à huit heures.','A esa hora abro la puerta.','J’ouvre la porte à cette heure-là.','A las ocho.','A las 8.','A las ocho de la mañana.'],
  ['Puedo ir al mediodía.','Je peux y aller à midi.','Te espero antes de almorzar.','Je t’attends avant le repas de midi.','Al mediodía.','A las doce.','A las 12.']];

// The article stays with the food. French partitives are supplied per row.
// Short requests in a shop can omit the verb and article.
function grocery(rows){
  return rows.map(([es,fr,reply,translation,...other])=>{
    const noun=es.replace(/^(el|la|las|los|una) /,'');
    const countable=/^(?:la manzana|la naranja|la lechuga|la zanahoria|la papa|el plátano|una .+)$/u.test(es);
    const request=countable?es.replace(/^la /,'una ').replace(/^el /,'un '):noun;
    const label=countable?fr.replace(/^la /,'une ').replace(/^l’/,'une ').replace(/^le /,'un '):
      fr.replace(/^la /,'de la ').replace(/^le /,'du ').replace(/^l’/,'de l’').replace(/^les /,'des ');
    return [es,label,'Busco '+request+'.','Je cherche '+label+'.',reply,translation,
      ...new Set([es+'.',noun+'.',request+', por favor.','Quiero '+request+'.','Necesito '+request+'.',
      'Busco '+es+'.',es+', por favor.',...other]),{form:es,also:[noun]}];
  });
}
const orchard=[
  ['la manzana','la pomme','Hay una roja y una verde.','Il y en a une rouge et une verte.','Una manzana.','Quiero una manzana.'],
  ['la naranja','l’orange','Esta tiene mucho jugo.','Celle-ci est bien juteuse.','Una naranja.','Quiero una naranja.']
];
const bundle=['¿Te doy una unidad o un paquete?','Tu en veux à l’unité ou en paquet ?','Une seule unité ou un paquet ?','querer',
  ['Quiero una sola unidad.','J’en veux une seule unité.','Te cobro solo una.','Je ne t’en facture qu’une.','Una unidad.','Una sola.','Una.'],
  ['Quiero un paquete.','Je veux un paquet.','El paquete trae seis.','Il y en a six dans le paquet.','Un paquete.','El paquete.','Un paquete, por favor.']];
const fitting=['¿Quieres ver otro color?','Tu veux voir une autre couleur ?','Garde cette couleur ou demande à en voir une autre.','preferir',
  ['Prefiero este color.','Je préfère cette couleur.','Te guardo este modelo.','Je te garde ce modèle.','Este color.','Este.','No, gracias.','Me gusta este color.'],
  ['Prefiero ver otro color.','Je préfère voir une autre couleur.','Voy a mirar qué más tenemos.','Je vais voir ce qu’on a d’autre.','Otro color.','Sí.','Sí, por favor.','Quiero ver otro color.']];
export const everyday=[
  ['theme-14','missed','Réclamer ce qui manque à table',
    ['¿Qué falta en tu mesa?','Que manque-t-il à ta table ?'],'necesitar',[
      ['la carta','la carte','Necesito la carta.','Il me faut la carte.','Ahí puedes ver todos los platos.','Tu peux y voir tous les plats.','Falta la carta.','La carta.','La carta, por favor.','Me falta la carta.','¿Me traes la carta?'],
      ['el jugo','le jus','Necesito el jugo.','Il me faut le jus.','Ya está listo el jugo de mango.','Le jus de mangue est prêt.','Falta el jugo.','El jugo.','El jugo, por favor.','Me falta el jugo.','Un jugo.'],
      ['el ají','la sauce piquante','Necesito el ají.','Il me faut la sauce piquante.','Cuidado, pica mucho.','Attention, ça pique beaucoup.','Falta el ají.','El ají.','Ají.','El ají, por favor.','Me falta el ají.'],
      ['la servilleta','la serviette de table','Necesito la servilleta.','Il me faut la serviette de table.','Te traigo dos por si acaso.','Je t’en apporte deux au cas où.','Falta la servilleta.','La servilleta.','Una servilleta.','Una servilleta, por favor.','Me falta la servilleta.']
    ],table],
  ['theme-14','serving','Organiser le service du repas',
    ['Podemos traer los platos por separado. ¿Qué quieres ahora?','On peut apporter les plats séparément. Que veux-tu maintenant ?'],'querer',[
      ['la entrada','l’entrée','Quiero la entrada.','Je veux l’entrée.','Te traigo la sopa.','Je t’apporte la soupe.','La entrada.','La entrada, por favor.','Primero la entrada.'],
      ['el plato fuerte','le plat principal','Quiero el plato fuerte.','Je veux le plat principal.','Ya sale el pollo.','Le poulet arrive.','El plato fuerte.','El plato principal.','El plato fuerte, por favor.'],
      ['la guarnición','l’accompagnement','Quiero la guarnición.','Je veux l’accompagnement.','Te sirvo las papas aparte.','Je te sers les pommes de terre à part.','La guarnición.','La guarnición, por favor.','El acompañamiento.'],
      ['el postre','le dessert','Quiero el postre.','Je veux le dessert.','Te sirvo el flan.','Je te sers le flan.','El postre.','El postre, por favor.','Prefiero el postre.']
    ],table],
  ['theme-14','bill','Régler le repas du groupe',
    ['Ya está la cuenta. ¿Cómo pagas?','L’addition est prête. Comment paies-tu ?'],'pagar',payment,receipt],
  ['theme-17','counter','Vérifier le montant au comptoir',
    ['Antes de pagar, ¿qué quieres hacer?','Avant de payer, que veux-tu faire ?'],'querer',settle,'pay'],
  ['theme-17','cafe-pay','Payer les cafés',
    ['Son ocho mil pesos por los cafés. ¿Cómo vas a pagar?','Ça fait huit mille pesos pour les cafés. Comment vas-tu payer ?'],'pagar',payment,receipt],
  ['theme-17','sides','Compléter son plateau au café',
    ['¿Qué te falta para el desayuno?','Que te manque-t-il pour le petit-déjeuner ?'],'necesitar',[
      ['la leche','le lait','Necesito la leche.','Il me faut le lait.','La tengo en la nevera.','Je l’ai au réfrigérateur.','Leche.','La leche.','Me falta la leche.','Un poco de leche.'],
      ['el azúcar','le sucre','Necesito el azúcar.','Il me faut le sucre.','Te paso dos sobres.','Je te passe deux sachets.','Azúcar.','El azúcar.','Me falta el azúcar.','Un poco de azúcar.'],
      ['el hielo','les glaçons','Necesito el hielo.','Il me faut les glaçons.','Te pongo unos cubos en otro vaso.','Je te mets quelques glaçons dans un autre verre.','Hielo.','El hielo.','Me falta el hielo.','Un poco de hielo.'],
      ['el pan','le pain','Necesito el pan.','Il me faut le pain.','El pan todavía está caliente.','Le pain est encore chaud.','Pan.','El pan.','Me falta el pan.','Un poco de pan.']
    ],table],
  ['theme-17','vessel','Choisir un récipient pour le café',
    ['¿En qué te sirvo el café?','Dans quoi je te sers le café ?'],'preferir',[
      ['la taza','la tasse','Prefiero la taza.','Je préfère la tasse.','Te doy también el plato.','Je te donne aussi la soucoupe.','La taza.','En la taza.','En una taza.','Una taza.'],
      ['el vaso','le verre','Prefiero el vaso.','Je préfère le verre.','Este vaso aguanta el calor.','Ce verre résiste à la chaleur.','El vaso.','En el vaso.','En un vaso.','Un vaso.']
    ],['¿Le pongo azúcar?','Je mets du sucre ?','Avec ou sans sucre ?','querer',
      ['Lo quiero con azúcar.','Je le veux avec du sucre.','Le pongo una cucharadita.','J’en mets une petite cuillerée.','Sí.','Con azúcar.','Sí, por favor.'],
      ['Lo quiero sin azúcar.','Je le veux sans sucre.','Te lo dejo así.','Je te le laisse comme ça.','Sin azúcar.','No, gracias.','No.']]],
  ['coffee','next-stop','Décider de la suite après un café',
    ['Todavía tenemos una hora. ¿Qué quieres hacer?','Il nous reste une heure. Que veux-tu faire ?'],'querer',[
      ['pedir','commander une autre tournée','Quiero pedir otra ronda.','Je veux commander une autre tournée.','Llamo al mesero.','J’appelle le serveur.','Pedir otra ronda.','Otra ronda.','Pidamos otra ronda.'],
      ['tomar','boire quelque chose de frais','Quiero tomar algo frío.','Je veux boire quelque chose de frais.','Vamos por un jugo.','Allons chercher un jus.','Tomar algo frío.','Algo frío.','Quiero tomar algo fresco.'],
      ['salir a bailar','aller danser','Quiero salir a bailar.','Je veux aller danser.','Conozco un sitio de salsa.','Je connais un endroit pour danser la salsa.','Salir a bailar.','Quiero bailar.','Vamos a bailar.'],
      ['en este barrio','rester dans ce quartier','Quiero quedarme en este barrio.','Je veux rester dans ce quartier.','La plaza está cerca.','La place est tout près.','En este barrio.','Quedarnos aquí.','Quedarnos en este barrio.']
    ],['¿Invitamos a los demás?','On invite les autres ?','Invite le groupe ou restez à deux.','preferir',
      ['Prefiero invitar al grupo.','Je préfère inviter le groupe.','Les mando la ubicación.','Je leur envoie notre position.','Sí.','Invitemos al grupo.','Sí, a todos.'],
      ['Prefiero que seamos solo dos.','Je préfère qu’on reste à deux.','Entonces vamos tú y yo.','Alors on y va tous les deux.','Solo dos.','Solo tú y yo.','No, mejor los dos.']]],
  ['theme-31','shopping','Retrouver un produit au marché',
    ['¿Qué buscas en el mercado?','Que cherches-tu au marché ?'],'buscar',grocery([
      ...orchard,
      ['una sandía','une pastèque','Te muestro una pequeña.','Je t’en montre une petite.','Una patilla.','Busco una patilla.'],
      ['una mandarina','une mandarine','Esta se pela fácilmente.','Celle-ci se pèle facilement.'],
      ['la zanahoria','la carotte','Aquí tienes una recién lavada.','En voici une qui vient d’être lavée.','Una zanahoria.','Quiero una zanahoria.'],
      ['la lechuga','la laitue','Esta tiene las hojas bien verdes.','Celle-ci a les feuilles bien vertes.','Una lechuga.','Quiero una lechuga.']
    ]),'carry'],
  ['theme-31','market-pay','Payer ses fruits au marché',
    ['Son cinco mil pesos por la fruta. ¿Cómo pagas?','Ça fait cinq mille pesos pour les fruits. Comment paies-tu ?'],'pagar',payment,'carry'],
  ['theme-31','queue','Trouver la bonne file au marché',
    ['Hay dos filas. ¿Qué necesitas hacer?','Il y a deux files. Que dois-tu faire ?'],'necesitar',[
      ['comprar','acheter des légumes','Necesito comprar verduras.','Je dois acheter des légumes.','La fila del puesto está a la izquierda.','La file du stand est à gauche.','Comprar.','Comprar verduras.','Quiero comprar verduras.'],
      ['pagar','payer la commande','Necesito pagar mi pedido.','Je dois payer ma commande.','La caja está a la derecha.','La caisse est à droite.','Pagar.','Pagar mi pedido.','Quiero pagar.']
    ],'help'],
  ['theme-36','move','Organiser le déménagement',
    ['¿Qué mueble quieres mover primero?','Quel meuble veux-tu déplacer en premier ?'],'querer',move([
      ['la cama','le lit','Vamos a quitar el colchón.','On va enlever le matelas.'],
      ['el armario','l’armoire','Hay que sacar la ropa.','Il faut sortir les vêtements.'],
      ['la estantería','l’étagère','Primero guardemos los libros.','Rangeons d’abord les livres.'],
      ['el sofá','le canapé','El sofá pasa por la puerta grande.','Le canapé passe par la grande porte.'],
      ['el sillón','le fauteuil','Hay espacio para el sillón junto a la ventana.','On peut mettre le fauteuil près de la fenêtre.']
    ]),['¿Llamamos a alguien más?','On appelle quelqu’un d’autre ?','Demande du renfort ou faites-le à deux.','preferir',
      ['Prefiero llamar a alguien.','Je préfère appeler quelqu’un.','Mi hermano nos puede ayudar.','Mon frère peut nous aider.','Sí.','Llamemos a alguien.','Sí, por favor.'],
      ['Prefiero hacerlo entre los dos.','Je préfère qu’on le fasse à deux.','Entonces tú por un lado y yo por el otro.','Alors toi d’un côté et moi de l’autre.','Entre los dos.','No, podemos los dos.','Solo los dos.']]],
  ['theme-36','repair','Signaler une réparation au propriétaire',
    ['¿Qué quieres que revisemos en tu apartamento?','Que veux-tu qu’on vérifie dans ton appartement ?'],'querer',[
      ['la puerta','la porte','Quiero que revisen la puerta.','Je voudrais que vous vérifiiez la porte.','Voy a probar la llave.','Je vais essayer la clé.','La puerta.','La puerta, por favor.'],
      ['la pared','le mur','Quiero que revisen la pared.','Je voudrais que vous vérifiiez le mur.','Voy a mirar esa marca.','Je vais regarder cette marque.','La pared.','La pared, por favor.'],
      ['el techo','le plafond','Quiero que revisen el techo.','Je voudrais que vous vérifiiez le plafond.','Voy a traer una escalera.','Je vais apporter une échelle.','El techo.','El techo, por favor.'],
      ['el suelo','le sol','Quiero que revisen el suelo.','Je voudrais que vous vérifiiez le sol.','Voy a mover la alfombra.','Je vais déplacer le tapis.','El suelo.','El suelo, por favor.','El piso.']
    ],['¿Voy hoy o mañana?','Je passe aujourd’hui ou demain ?','Aujourd’hui ou demain ?','preferir',
      ['Prefiero hoy.','Je préfère aujourd’hui.','Paso en una hora.','Je passe dans une heure.','Hoy.','Hoy, por favor.'],
      ['Prefiero mañana.','Je préfère demain.','Nos vemos mañana por la mañana.','On se voit demain matin.','Mañana.','Mañana, por favor.']]],
  ['theme-36','clean','Se répartir le ménage',
    ['Tenemos una hora para limpiar. ¿De qué te encargas?','On a une heure pour faire le ménage. De quoi t’occupes-tu ?'],'limpiar',[
      ['la nevera','le réfrigérateur','Yo limpio la nevera.','Je nettoie le réfrigérateur.','Entonces saco la comida.','Alors je sors la nourriture.','La nevera.','Limpio la nevera.','El refrigerador.'],
      ['el microondas','le micro-ondes','Yo limpio el microondas.','Je nettoie le micro-ondes.','Te paso el plato de vidrio.','Je te passe le plateau en verre.','El microondas.','Limpio el microondas.'],
      ['el lavaplatos','l’évier','Yo limpio el lavaplatos.','Je nettoie l’évier.','Voy a quitar los platos.','Je vais enlever la vaisselle.','El lavaplatos.','Limpio el lavaplatos.'],
      ['el estudio','le bureau','Yo limpio el estudio.','Je nettoie le bureau.','Guardo mis papeles.','Je range mes papiers.','El estudio.','Limpio el estudio.'],
      ['la escalera','l’escalier','Yo limpio la escalera.','Je nettoie l’escalier.','Entonces dejo los zapatos abajo.','Alors je laisse les chaussures en bas.','La escalera.','Limpio la escalera.']
    ],'help'],
  ['theme-36','visit','Choisir un logement à visiter',
    ['Hay dos viviendas disponibles. ¿Cuál quieres visitar?','Deux logements sont disponibles. Lequel veux-tu visiter ?'],'querer',[
      ['el apartamento','l’appartement','Quiero visitar el apartamento.','Je veux visiter l’appartement.','Te espero junto al ascensor.','Je t’attends près de l’ascenseur.','El apartamento.','El apartamento, por favor.','Prefiero el apartamento.'],
      ['el chalé','la villa','Quiero visitar el chalé.','Je veux visiter la villa.','Te espero en el jardín.','Je t’attends dans le jardin.','El chalé.','El chalet.','Prefiero el chalé.']
    ],timeOfVisit],
  ['theme-36','rent','Se renseigner avant de signer',
    ['Antes de alquilar el apartamento, ¿qué dato te falta?','Avant de louer l’appartement, quelle information te manque ?'],'necesitar',[
      ['el alquiler','le montant du loyer','Necesito saber cuánto cuesta el alquiler.','Il me faut le montant du loyer.','Voy a confirmar el precio.','Je vais vérifier le prix.','El alquiler.','El arriendo.','¿Cuánto cuesta el alquiler?','El precio del alquiler.'],
      ['el propietario','le nom du propriétaire','Necesito el nombre del propietario.','Il me faut le nom du propriétaire.','Voy a buscar el contrato.','Je vais chercher le contrat.','El nombre del propietario.','¿Quién es el propietario?','El propietario.',{form:'del propietario',also:['el propietario']}],
      ['el piso','l’étage','Necesito saber en qué piso está.','Je dois savoir à quel étage c’est.','Voy a mirar el número del apartamento.','Je vais regarder le numéro de l’appartement.','El piso.','¿En qué piso está?',{form:'piso'}]
    ],'send'],
  ['theme-41','bathroom','Partager la salle de bain',
    ['Salimos en veinte minutos. ¿Qué te falta hacer?','On part dans vingt minutes. Que te reste-t-il à faire ?'],'necesitar',[
      ['ducharse','prendre une douche','Necesito ducharme.','Je dois prendre une douche.','Te dejo una toalla limpia.','Je te laisse une serviette propre.','Ducharme.','Me falta ducharme.','Voy a ducharme.','Tengo que ducharme.',{form:'ducharme'}],
      ['afeitarse','se raser','Necesito afeitarme.','Je dois me raser.','La máquina está junto al espejo.','Le rasoir est à côté du miroir.','Afeitarme.','Me falta afeitarme.','Voy a afeitarme.','Tengo que afeitarme.',{form:'afeitarme'}],
      ['lavarse','se laver les mains','Necesito lavarme las manos.','Je dois me laver les mains.','Hay jabón en el lavabo.','Il y a du savon au lavabo.','Lavarme las manos.','Tengo que lavarme las manos.',{form:'lavarme'}],
      ['peinarse','se coiffer','Necesito peinarme.','Je dois me coiffer.','El peine está en el cajón.','Le peigne est dans le tiroir.','Peinarme.','Me falta peinarme.','Voy a peinarme.','Tengo que peinarme.',{form:'peinarme'}]
    ],['¿Cuánto tiempo necesitas?','Combien de temps te faut-il ?','Demande cinq ou dix minutes.','necesitar',
      ['Necesito cinco minutos.','Il me faut cinq minutes.','Entonces te espero aquí.','Alors je t’attends ici.','Cinco minutos.','Cinco.','5 minutos.'],
      ['Necesito diez minutos.','Il me faut dix minutes.','Entonces voy preparando el desayuno.','Alors je commence à préparer le petit-déjeuner.','Diez minutos.','Diez.','10 minutos.']]],
  ['theme-41','leak','Localiser une fuite dans la salle de bain',
    ['Hay una fuga. ¿Dónde ves agua?','Il y a une fuite. Où vois-tu de l’eau ?'],'ver',[
      ['la ducha','la douche','Veo agua junto a la ducha.','Je vois de l’eau près de la douche.','Voy a revisar la manguera.','Je vais vérifier le flexible.','La ducha.','En la ducha.','Junto a la ducha.'],
      ['la bañera','la baignoire','Veo agua junto a la bañera.','Je vois de l’eau près de la baignoire.','Voy a mirar debajo.','Je vais regarder dessous.','La bañera.','Junto a la bañera.','De la bañera.'],
      ['el lavabo','le lavabo','Veo agua bajo el lavabo.','Je vois de l’eau sous le lavabo.','Voy a revisar el tubo.','Je vais vérifier le tuyau.','El lavabo.','Bajo el lavabo.','Del lavabo.']
    ],['¿Puedes mandarme una foto?','Peux-tu m’envoyer une photo ?','Envoie une photo ou propose un appel vidéo.','poder',
      ['Puedo mandarte una foto.','Je peux t’envoyer une photo.','La miro en cuanto llegue.','Je la regarde dès que je la reçois.','Sí.','Sí, te la mando.','Una foto.'],
      ['Puedo hacer una videollamada.','Je peux faire un appel vidéo.','Te llamo ahora.','Je t’appelle maintenant.','Una videollamada.','Mejor una videollamada.']]],
  ['theme-43','meal','Choisir le repas à réserver',
    ['Para el día de tu viaje, ¿qué comida quieres reservar aquí?','Le jour de ton voyage, pour quel repas veux-tu réserver ici ?'],'querer',[
      ['desayunar','le petit-déjeuner','Quiero desayunar aquí.','Je veux prendre le petit-déjeuner ici.','Abren a las siete.','Ils ouvrent à sept heures.','Desayunar.','El desayuno.','Quiero desayunar.'],
      ['merendar','le goûter','Quiero merendar aquí.','Je veux prendre le goûter ici.','Hay café y torta por la tarde.','Il y a du café et du gâteau l’après-midi.','Merendar.','La merienda.','Quiero merendar.'],
      ['cenar','le dîner','Quiero cenar aquí.','Je veux dîner ici.','La cocina cierra a las nueve.','La cuisine ferme à neuf heures.','Cenar.','La cena.','Quiero cenar.']
    ],'company'],
  ['theme-43','meet','Se retrouver avant le spectacle',
    ['¿Dónde nos vemos antes del espectáculo?','Où se retrouve-t-on avant le spectacle ?'],'preferir',[
      ['el restaurante','le restaurant','Prefiero el restaurante.','Je préfère le restaurant.','Te espero en la entrada del restaurante.','Je t’attends à l’entrée du restaurant.','El restaurante.','En el restaurante.','Nos vemos en el restaurante.'],
      ['el bar','le bar','Prefiero el bar.','Je préfère le bar.','Te guardo un puesto en la barra.','Je te garde une place au comptoir.','El bar.','En el bar.','Nos vemos en el bar.']
    ],['¿A qué hora llegas?','À quelle heure arrives-tu ?','À six heures ou à sept heures ?','llegar',
      ['Llego a las seis.','J’arrive à six heures.','Tenemos tiempo de comer.','On a le temps de manger.','A las seis.','A las 6.'],
      ['Llego a las siete.','J’arrive à sept heures.','Entonces vamos a tener poco tiempo.','Alors on aura peu de temps.','A las siete.','A las 7.']]],
  ['theme-43','special','Choisir entre viande et poisson',
    ['Hoy hay dos platos especiales. ¿Cuál prefieres?','Il y a deux spécialités aujourd’hui. Laquelle préfères-tu ?'],'preferir',[
      ['el cordero','l’agneau','Prefiero el cordero.','Je préfère l’agneau.','Lo servimos con papas.','On le sert avec des pommes de terre.','El cordero.','Cordero.','El cordero, por favor.'],
      ['la merluza','le merlu','Prefiero la merluza.','Je préfère le merlu.','La servimos con arroz.','On le sert avec du riz.','La merluza.','Merluza.','La merluza, por favor.']
    ],portions],
  ['theme-44','produce','Préparer le panier du marché',
    ['Estoy en el puesto de frutas y verduras. ¿Qué buscas?','Je suis au stand de fruits et légumes. Que cherches-tu ?'],'buscar',grocery([
      ...orchard,
      ['el plátano','la banane plantain','Este ya está maduro.','Celle-ci est déjà mûre.','Un plátano.'],
      ['el ajo','l’ail','Solo nos queda una cabeza.','Il ne nous reste qu’une tête.'],
      ['la papa','la pomme de terre','Hay papa criolla.','Il y a des pommes de terre jaunes de Colombie.','Una papa.','Una patata.','La patata.'],
      ['el perejil','le persil','Acaba de llegar un manojo fresco.','Une botte fraîche vient d’arriver.']
    ]),'carry'],
  ['theme-44','pantry','Compléter une recette',
    ['¿Qué buscas para la receta?','Que cherches-tu pour la recette ?'],'buscar',grocery([
      ['la pimienta','le poivre','Hay pimienta negra junto a la sal.','Il y a du poivre noir à côté du sel.'],
      ['la mantequilla','le beurre','Tenemos mantequilla sin sal.','On a du beurre doux.'],
      ['la mayonesa','la mayonnaise','Hay un frasco pequeño.','Il y a un petit pot.'],
      ['el atún','le thon','Tenemos atún en aceite.','On a du thon à l’huile.'],
      ['los huevos','les œufs','Estos son de la finca.','Ceux-ci viennent de la ferme.','Una docena de huevos.'],
      ['el queso','le fromage','Puedes probar este queso fresco.','Tu peux goûter ce fromage frais.'],
      ['el arroz','le riz','La bolsa de arroz pesa un kilo.','Le sac de riz pèse un kilo.'],
      ['la pasta','les pâtes','Tenemos pasta corta.','On a des pâtes courtes.']
    ]),'pay'],
  ['theme-44','breakfast','Retrouver un produit pour le petit-déjeuner',
    ['¿Qué buscas en la tienda para mañana por la mañana?','Que cherches-tu au magasin pour demain matin ?'],'buscar',grocery([
      ['los cereales','les céréales','Tenemos una caja grande.','On a une grande boîte.'],
      ['el yogur','le yaourt','Hay yogur de fresa.','Il y a du yaourt à la fraise.','Un yogur.','El yogurt.','Un yogurt.'],
      ['el chocolate','le chocolat','Este es para preparar con leche.','Celui-ci se prépare avec du lait.'],
      ['las galletas','les biscuits','Tenemos galletas de avena.','On a des biscuits à l’avoine.','Unas galletas.']
    ]),'carry'],
  ['theme-44','container','Retrouver une conserve ou une bouteille',
    ['Tenemos una oferta en aceite y atún. ¿Qué prefieres?','Il y a une offre sur l’huile et le thon. Que préfères-tu ?'],'preferir',[
      ['la botella','la bouteille d’huile','Prefiero la botella de aceite.','Je préfère la bouteille d’huile.','La botella es de medio litro.','La bouteille fait un demi-litre.','La botella.','Una botella.','La botella de aceite.','Prefiero la botella.'],
      ['la lata','la boîte de thon','Prefiero la lata de atún.','Je préfère la boîte de thon.','El atún viene en agua.','Le thon est au naturel.','La lata.','Una lata.','La lata de atún.','Prefiero la lata.']
    ],bundle],
  ['theme-44','aisle','Se répartir les courses',
    ['¿Qué compras tú para el grupo?','Qu’est-ce que tu achètes pour le groupe ?'],'comprar',[
      ['la fruta','les fruits','Yo compro la fruta.','J’achète les fruits.','Entonces yo busco la verdura.','Alors je vais chercher les légumes.','La fruta.','Compro la fruta.','Las frutas.'],
      ['la verdura','les légumes','Yo compro la verdura.','J’achète les légumes.','Entonces yo busco la fruta.','Alors je vais chercher les fruits.','La verdura.','Compro la verdura.','Las verduras.','Los vegetales.']
    ],['¿Dónde nos vemos después?','Où se retrouve-t-on ensuite ?','À la caisse ou à la sortie ?','preferir',
      ['Prefiero la caja.','Je préfère la caisse.','Entonces pagamos juntos.','Alors on paie ensemble.','En la caja.','La caja.'],
      ['Prefiero la salida.','Je préfère la sortie.','Te espero afuera.','Je t’attends dehors.','En la salida.','La salida.','A la salida.']]],
  ['theme-45','display','Essayer un accessoire en vitrine',
    ['¿Qué quieres ver de cerca?','Que veux-tu voir de près ?'],'querer',[
      ['el pañuelo','le foulard','Quiero ver el pañuelo.','Je veux voir le foulard.','Este es de seda.','Celui-ci est en soie.','El pañuelo.','El pañuelo, por favor.','Quiero el pañuelo.'],
      ['las gafas','les lunettes','Quiero ver las gafas.','Je veux voir les lunettes.','Son gafas de sol.','Ce sont des lunettes de soleil.','Las gafas.','Las gafas, por favor.','Quiero las gafas.','Los lentes.'],
      ['las medias','les chaussettes','Quiero ver las medias.','Je veux voir les chaussettes.','Estas son para correr.','Celles-ci sont faites pour courir.','Las medias.','Las medias, por favor.','Quiero las medias.','Los calcetines.'],
      ['el biquini','le bikini','Quiero ver el biquini.','Je veux voir le bikini.','Las dos piezas se venden juntas.','Les deux pièces se vendent ensemble.','El biquini.','El bikini.','Quiero ver el bikini.','Quiero el biquini.']
    ],fitting],
  ['theme-45','dressing','Expliquer ce qu’on fait en cabine',
    ['¿Necesitas algo antes de salir del probador?','Tu as besoin de quelque chose avant de sortir de la cabine ?'],'querer',[
      ['probarse','essayer une autre taille','Quiero probarme otra talla.','Je veux essayer une autre taille.','Voy a mirar qué tallas quedan.','Je vais voir quelles tailles restent.','Probarme otra talla.','Otra talla.','Quiero probar otra talla.',{form:'probarme'}],
      ['ponerse','mettre sa veste','Quiero ponerme mi chaqueta.','Je veux mettre ma veste.','Aquí está tu chaqueta.','Voici ta veste.','Ponerme mi chaqueta.','Ponerme la chaqueta.','Quiero ponerme la chaqueta.',{form:'ponerme'}],
      ['quitarse','enlever ses chaussures','Quiero quitarme los zapatos.','Je veux enlever mes chaussures.','Te acerco una silla.','Je t’approche une chaise.','Quitarme los zapatos.','Quiero quitarme mis zapatos.',{form:'quitarme'}]
    ],['¿Te doy un minuto más?','Je te laisse une minute de plus ?','Demande une minute ou dis que tu sors.','necesitar',
      ['Necesito un minuto más.','Il me faut une minute de plus.','Te espero afuera.','Je t’attends dehors.','Sí.','Un minuto.','Sí, por favor.'],
      ['Ya salgo.','Je sors tout de suite.','Te espero junto a la caja.','Je t’attends près de la caisse.','No, gracias.','No, ya salgo.']]],
  ['theme-45','directions','S’orienter dans une boutique',
    ['¿Qué buscas en la tienda?','Que cherches-tu dans le magasin ?'],'buscar',[
      ['el regalo','le cadeau réservé','Busco el regalo que reservé.','Je cherche le cadeau que j’ai réservé.','Los pedidos están en la caja.','Les commandes sont à la caisse.','El regalo.','El regalo que reservé.','Busco el regalo.'],
      ['el vendedor','le vendeur','Busco al vendedor.','Je cherche le vendeur.','Está con otro cliente.','Il est avec un autre client.','El vendedor.','Al vendedor.','El dependiente.',{form:'al vendedor',also:['el vendedor']}],
      ['el probador','la cabine d’essayage','Busco el probador.','Je cherche la cabine d’essayage.','Queda detrás del espejo.','Elle est derrière le miroir.','El probador.','¿Dónde está el probador?','Los probadores.']
    ],'help'],
  ['theme-51','pause','Faire une pause pendant la visite',
    ['Vamos a parar aquí. ¿Qué te pasa?','On va s’arrêter ici. Qu’est-ce qu’il y a ?'],'tener',[
      ['tengo sed','j’ai soif','Tengo sed.','J’ai soif.','Hay agua en el café.','Il y a de l’eau au café.','Tengo mucha sed.','Sed.'],
      ['tengo hambre','j’ai faim','Tengo hambre.','J’ai faim.','El café tiene empanadas.','Le café propose des empanadas.','Tengo mucha hambre.','Hambre.']
    ],['¿Entramos o seguimos?','On entre ou on continue ?','Entre au café ou continue la visite.','preferir',
      ['Prefiero entrar.','Je préfère entrer.','Busquemos una mesa.','Cherchons une table.','Entramos.','Entremos.','Vamos a entrar.'],
      ['Prefiero seguir.','Je préfère continuer.','Hay otro café más adelante.','Il y a un autre café plus loin.','Seguimos.','Sigamos.','Vamos a seguir.']]],
  ['theme-51','drinks','Commander une boisson en terrasse',
    ['¿Qué quieres tomar en la terraza?','Que veux-tu boire en terrasse ?'],'querer',[
      ['un café con leche','un café au lait','Quiero un café con leche.','Je veux un café au lait.','Te lo preparo con leche caliente.','Je te le prépare avec du lait chaud.','Un café con leche.','Café con leche.','Un café con leche, por favor.'],
      ['el agua mineral','l’eau minérale','Quiero el agua mineral.','Je veux l’eau minérale.','Te traigo una botella fría.','Je t’apporte une bouteille fraîche.','El agua mineral.','Agua mineral.','Un agua mineral.','Agua mineral, por favor.'],
      ['la cerveza','la bière','Quiero la cerveza.','Je veux la bière.','Tenemos una cerveza local.','On a une bière locale.','La cerveza.','Una cerveza.','Una cerveza, por favor.','Quiero una cerveza.']
    ],'pay'],
  ['theme-51','water','Préciser sa commande d’eau',
    ['¿Cómo quieres el agua?','Comment veux-tu ton eau ?'],'preferir',[
      ['con gas','gazeuse','La prefiero con gas.','Je la préfère gazeuse.','Te traigo la botella verde.','Je t’apporte la bouteille verte.','Con gas.','Con gas, por favor.','Agua con gas.','La quiero con gas.'],
      ['sin gas','plate','La prefiero sin gas.','Je la préfère plate.','Te traigo la botella azul.','Je t’apporte la bouteille bleue.','Sin gas.','Sin gas, por favor.','Agua sin gas.','La quiero sin gas.']
    ],['¿Con hielo o sin hielo?','Avec ou sans glaçons ?','Choisis avec ou sans glaçons.','querer',
      ['La quiero con hielo.','Je la veux avec des glaçons.','Te traigo un vaso con hielo.','Je t’apporte un verre avec des glaçons.','Con hielo.','Con hielo, por favor.'],
      ['La quiero sin hielo.','Je la veux sans glaçons.','Te traigo solo el vaso.','Je t’apporte juste le verre.','Sin hielo.','Sin hielo, por favor.']]],
  ['theme-51','course','Choisir le prochain plat à servir',
    ['¿Qué te traigo a la mesa ahora?','Qu’est-ce que je t’apporte à table maintenant ?'],'querer',[
      ['el primer plato','le premier plat','Quiero el primer plato.','Je veux le premier plat.','Te traigo la ensalada.','Je t’apporte la salade.','El primer plato.','El primer plato, por favor.'],
      ['el segundo plato','le deuxième plat','Quiero el segundo plato.','Je veux le deuxième plat.','Te traigo el pescado.','Je t’apporte le poisson.','El segundo plato.','El segundo plato, por favor.'],
      ['la bebida','la boisson','Quiero la bebida.','Je veux la boisson.','Ya está listo el jugo.','Le jus est prêt.','La bebida.','La bebida, por favor.'],
      ['la carta','la carte','Quiero la carta.','Je veux la carte.','Puedes ver los postres al final.','Tu peux voir les desserts à la fin.','La carta.','La carta, por favor.'],
      ['la cuenta','l’addition','Quiero la cuenta.','Je veux l’addition.','Te imprimo la cuenta.','Je t’imprime l’addition.','La cuenta.','La cuenta, por favor.','¿Me traes la cuenta?']
    ],table]
];
function move(rows){
  return rows.map(([es,fr,reply,translation])=>[es,fr,'Quiero mover '+es+'.','Je veux déplacer '+fr+'.',reply,translation,
    es+'.','Mover '+es+'.','Primero '+es+'.','Empecemos por '+es+'.']);
}
