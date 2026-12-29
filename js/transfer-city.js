// Reuse speech acts across subjects. Only the explicitly listed senses fit
// the question and follow-up. Each Spanish choice has its own next action.
const patterns={
  need:['necesitar','Necesito','J’ai besoin de','Me hace falta'],
  seek:['buscar','Busco','Je cherche','Estoy buscando'],
  find:['encontrar','No encuentro','Je ne trouve pas','Estoy buscando'],
  take:['llevar','Llevo','J’apporte','Voy a llevar'],
  choose:['preferir','Prefiero','Je préfère','Elijo'],
  see:['querer','Quiero ver','Je veux voir','Me gustaría ver'],
  call:['querer','Quiero llamar','Je veux téléphoner','Voy a llamar'],
  visit:['querer','Quiero visitar','Je veux visiter','Me gustaría visitar'],
  arrival:['llegar','Llego','J’arrive','Voy a llegar'],
  reads:['querer','Quiero leer','Je veux lire','Me gustaría leer'],
  begin:['empezar','Empiezo con','Je commence par','Voy a empezar con'],
  wear:['llevar','Llevo','Je porte','Voy a llevar'],
};
function set(n,key,title,es,fr,pattern,rows,follow){
  const [verb,start,frStart,other]=typeof pattern==='string'?patterns[pattern]:pattern;
  const options=rows.map(([word,label,reply,translation,form=word,...variants])=>{
    const french=(frStart+' '+label).trim().replace(/^J’ai besoin de le /,'J’ai besoin du ').replace(/^J’ai besoin de les /,'J’ai besoin des ').replace(/^J’ai besoin de un/,'J’ai besoin d’un');
    const answer=(start+' '+form).trim();
    if(key==='move')variants.push('Quiero un apartamento '+word+'.','Prefiero un apartamento '+word+'.');
    if(key==='keys')variants.push('Prefiero ir en '+word.split(' ')[1]+'.');
    if(pattern==='call')variants.push('Invitemos '+form+'.','Llamemos '+form+'.');
    if((key==='cash' && n===37) || key==='materials'){
      const noun=word.replace(/^el /,'un ').replace(/^la /,'una ');
      variants.push(start+' '+noun+'.',noun+'.',word+', por favor.',noun+', por favor.');
    }
    return [word,label,answer+'.',french+'.',reply,translation,
      ...new Set([form+'.',other+' '+form+'.',...variants]),...(form!==word?[{form,also:[word]}]:[])];
  });
  return ['theme-'+n,key,title,[es,fr],verb,options,follow];
}
const format=['¿Te sirve una copia digital?','Une copie numérique te convient ?','Accepte ou demande du papier.','preferir',
  ['Sí, me sirve.','Oui, ça me va.','Te la mando por correo.','Je te l’envoie par courriel.','Sí.','Sí, gracias.','Sí, por favor.','Me sirve.','Digital.'],
  ['Prefiero una copia en papel.','Je préfère une copie papier.','Voy a imprimirla.','Je vais l’imprimer.','En papel.','En papel, por favor.','Prefiero papel.','Una copia en papel.']];
const directions=['¿Cómo vas a llegar?','Comment vas-tu venir ?','À pied ou en taxi ?','ir',
  ['Voy a pie.','Je viens à pied.','Te mando la ruta más corta.','Je t’envoie le chemin le plus court.','A pie.','Voy caminando.','Caminando.'],
  ['Voy en taxi.','Je viens en taxi.','Te paso la dirección exacta.','Je te donne l’adresse exacte.','En taxi.','En un taxi.','Voy a tomar un taxi.']];
const reminder=['¿Te aviso media hora antes?','Je te préviens une demi-heure avant ?','Accepte le rappel ou dis que tu as une alarme.','tener',
  ['Sí, por favor.','Oui, s’il te plaît.','Te escribo por el grupo.','Je t’écris dans le groupe.','Sí.','Sí, gracias.','Avísame.'],
  ['Ya tengo una alarma.','J’ai déjà une alarme.','Perfecto, entonces no te escribo.','Parfait, alors je ne t’écris pas.','Tengo una alarma.','No, gracias.','No.','No, ya tengo una alarma.']];
const seats=['¿Junto a la ventana o cerca de la puerta?','Près de la fenêtre ou de la porte ?','Choisis la fenêtre ou la porte.','preferir',
  ['Prefiero la ventana.','Je préfère la fenêtre.','Desde ahí se ve el río.','De là, on voit la rivière.','La ventana.','Junto a la ventana.','Cerca de la ventana.'],
  ['Prefiero la puerta.','Je préfère la porte.','Así puedes salir rápido.','Comme ça, tu peux sortir vite.','La puerta.','Cerca de la puerta.','Junto a la puerta.']];
const interview=['¿Prefieres una entrevista en persona o por teléfono?','Tu préfères une entrevue sur place ou par téléphone ?','Sur place ou par téléphone ?','preferir',
  ['Prefiero en persona.','Je préfère sur place.','Busco una sala tranquila.','Je cherche une salle tranquille.','En persona.','Presencial.','Cara a cara.'],
  ['Prefiero por teléfono.','Je préfère par téléphone.','Te consigo el número.','Je te trouve le numéro.','Por teléfono.','Por celular.','Por llamada.']];
export const city=[
 set(26,'ride','Coordonner une arrivée','¿A qué hora llegas a la terminal?','À quelle heure arrives-tu au terminus ?','arrival',[
  ['a la una','à une heure','Podemos almorzar al llegar.','On pourra manger à ton arrivée.'],
  ['a las cuatro y media','à quatre heures et demie','Todavía hay sol a esa hora.','Il fait encore jour à cette heure-là.'],
  ['al mediodía','à midi','Nos vemos antes del almuerzo.','On se voit avant le repas de midi.','al mediodía','A mediodía.','Llego a mediodía.'],
  ['a las ocho y cuarto','à huit heures et quart','Te espero a las ocho y diez.','Je t’attends à huit heures dix.'],
  ['a medianoche','à minuit','Hay pocos taxis a esa hora.','Il y a peu de taxis à cette heure-là.'],
  ['de madrugada','tôt avant le lever du jour','Todavía va a estar oscuro.','Il fera encore noir.']
 ],reminder),
 set(27,'table','Réserver des places au bord du fleuve','¿Cuántos puestos necesitas para el almuerzo?','Combien de places te faut-il pour le repas ?',
 ['necesitar','Necesito','Il m’en faut','Quiero'],[
  ['uno','une','Te guardo un puesto en la barra.','Je te garde une place au comptoir.','uno','Uno, por favor.','Necesito un puesto.'],
  ...[['siete','sept'],['ocho','huit'],['nueve','neuf'],['diez','dix'],['quince','quinze'],['veinte','vingt']].map(([n,fr])=>
   [n,fr,'Para '+n+' personas podemos '+(['quince','veinte'].includes(n)?'abrir el salón.':'juntar dos mesas.'),'Pour '+fr+' personnes, on peut '+(['quince','veinte'].includes(n)?'ouvrir la salle.':'rapprocher deux tables.'),n,n+', por favor.','Necesito '+n+' puestos.',n+' puestos.'])
 ],seats),
 set(27,'cash','Faire de la monnaie','¿Cuánto necesitas en monedas?','De combien as-tu besoin en pièces ?',['necesitar','Necesito','Il me faut','Quiero'],[
  ['mil','mille pesos','Tengo dos monedas de quinientos.','J’ai deux pièces de cinq cents.','mil pesos','Mil.'],
  ['cinco mil','cinq mille pesos','Te doy cinco monedas de mil.','Je te donne cinq pièces de mille.','cinco mil pesos','Cinco mil.'],
  ['diez mil','dix mille pesos','Tengo diez monedas de mil.','J’ai dix pièces de mille.','diez mil pesos','Diez mil.']
 ],'when'),
 set(28,'move','Comparer deux logements','¿Cómo quieres que sea el apartamento?','Comment voudrais-tu que soit l’appartement ?',
 ['preferir','Lo prefiero','Je le préfère','Lo quiero'],[
  ['grande','grand','Hay uno con tres habitaciones.','Il y en a un avec trois chambres.'],
  ['pequeño','petit','Podemos ver un estudio.','On peut visiter un studio.'],
  ['bonito','joli','Hay uno con vista al río.','Il y en a un avec vue sur le fleuve.'],
  ['nuevo','neuf','Acaban de terminar uno.','Ils viennent d’en finir un.']
 ],'send'),
 set(28,'area','Choisir sa première visite','¿Qué te gustaría conocer primero?','Qu’aimerais-tu découvrir en premier ?','visit',[
  ['la ciudad','la ville','Hacemos un recorrido en bus.','On fait un tour en bus.'],
  ['el barrio','le quartier','Empezamos en la esquina.','On commence au coin de la rue.'],
  ['la escuela','l’école','Los profesores están de vuelta.','Les profs sont de retour.'],
  ['el país','le pays','Necesitas un itinerario largo.','Il te faut un long itinéraire.']
 ],'send'),
 set(28,'keys','Choisir un moyen de transport','¿Qué prefieres para ir al trabajo?','Tu préfères quoi pour aller au travail ?','choose',[
  ['la bicicleta','le vélo','Te presto el casco.','Je te prête le casque.','la bicicleta','La bici.','En bicicleta.'],
  ['el carro','la voiture','Te doy las llaves.','Je te donne les clés.','el carro','En carro.']
 ],'company'),
 set(37,'cash','Se repérer en centre-ville','¿Qué estás buscando por el centro?','Que cherches-tu au centre-ville ?','seek',[
  ['el banco','la banque','La sucursal está frente al parque.','La succursale est face au parc.'],
  ['el cajero automático','le distributeur de billets','Hay uno dentro del supermercado.','Il y en a un dans le supermarché.','el cajero automático','El cajero.','Un cajero.'],
  ['el quiosco','le kiosque','Está al lado del teatro.','Il est à côté du théâtre.']
 ],'company'),
 set(37,'drawer','Retrouver un objet au guichet','¿Qué se te perdió en la fila?','Qu’as-tu perdu dans la file ?','find',[
  ['el billete','le billet de banque','Mira debajo de la caja.','Regarde sous la caisse.'],
  ['la moneda','la pièce de monnaie','Escuché algo en el piso.','J’ai entendu un bruit par terre.'],
  ['el cheque','le chèque','Podemos llamar al banco.','On peut appeler la banque.'],
  ['la cédula','la carte d’identité','Dejaron una en la entrada.','On en a déposé une à l’entrée.'],
  ['el sello','le timbre','Revisa el sobre.','Vérifie l’enveloppe.']
 ],'help'),
 set(37,'hospital','Se repérer à l’hôpital','¿Qué buscas en el hospital?','Que cherches-tu à l’hôpital ?','seek',[
  ['urgencias','les urgences','Sigue la línea roja.','Suis la ligne rouge.'],
  ['la ambulancia','l’ambulance','Está en la entrada de atrás.','Elle est à l’entrée arrière.'],
  ['la enfermera','l’infirmière','Está con una paciente.','Elle est avec une patiente.','a la enfermera','La enfermera.'],
  ['el enfermero','l’infirmier','Está en la sala dos.','Il est dans la salle deux.','al enfermero','El enfermero.']
 ],'company'),
 set(38,'phone','Compléter un numéro de téléphone','¿Qué dato te falta para llamar?','Quel renseignement te manque pour appeler ?','need',[
  ['el número','le numéro','Te lo escribo aquí.','Je te le note ici.'],
  ['el prefijo','l’indicatif','El del país es más cincuenta y siete.','Celui du pays est le plus cinquante-sept.'],
  ['la extensión','le poste','Pregunta por el doscientos.','Demande le deux cents.']
 ],'send'),
 set(38,'news','Choisir le sujet du jour','¿De qué quieres hablar en el programa?','De quoi veux-tu parler dans l’émission ?','choose',[
  ['la tecnología','la technologie','Podemos mostrar el nuevo celular.','On peut montrer le nouveau téléphone.'],
  ['la informática','l’informatique','Tengo un ejemplo de código.','J’ai un exemple de code.'],
  ['la ciencia','la science','Hay un experimento muy bueno.','Il y a une expérience très intéressante.'],
  ['la publicidad','la publicité','Podemos comparar dos anuncios.','On peut comparer deux publicités.']
 ],'when'),
 set(38,'press','Inviter un spécialiste à la radio','¿A quién llamamos para el programa?','Qui appelle-t-on pour l’émission ?','call',[
  ['el científico','au scientifique','Puede explicar el estudio.','Il peut expliquer l’étude.','al científico','El científico.'],
  ['el periodista','au journaliste','Puede contar la historia.','Il peut raconter l’histoire.','al periodista','El periodista.'],
  ['el informático','à l’informaticien','Puede hablar de seguridad.','Il peut parler de sécurité.','al informático','El informático.'],
  ['el presentador','à l’animateur','Conoce bien al público.','Il connaît bien le public.','al presentador','El presentador.']
 ],interview),
 set(38,'fix','Signaler une panne au bureau','¿Qué me traes para revisar?','Que m’apportes-tu à vérifier ?','take',[
  ['el teléfono','le téléphone','Voy a probar la línea.','Je vais tester la ligne.'],
  ['el computador','l’ordinateur','Tengo otro teclado para probar.','J’ai un autre clavier à essayer.'],
  ['la pantalla','l’écran','Voy a mirar el cable.','Je vais regarder le câble.'],
  ['el fax','le télécopieur','Voy a poner más papel.','Je vais ajouter du papier.']
 ],'when'),
 set(39,'materials','Emprunter du matériel en classe','¿Qué te presto para la clase?','Que puis-je te prêter pour le cours ?','need',[
  ['el cuaderno','le cahier','Las notas están al final.','Les notes sont à la fin.'],
  ['el lápiz','le crayon','Le acabo de sacar punta.','Je l’ai taillé à l’instant.'],
  ['el bolígrafo','le stylo','Solo tengo uno azul.','Je n’en ai qu’un bleu.','el bolígrafo','Un esfero.','El esfero.'],
  ['la goma','la gomme','Borra bien si no aprietas mucho.','Elle efface bien si tu n’appuies pas trop.'],
  ['la regla','la règle','Esta mide treinta centímetros.','Celle-ci mesure trente centimètres.'],
  ['la hoja','la feuille','Te doy una en blanco.','Je t’en donne une vierge.']
 ],'when'),
 set(39,'copies','Obtenir un document pour un dossier','¿Qué documento necesitas para completar la solicitud?','Quel document te faut-il pour terminer la demande ?','need',[
  ['el certificado','le certificat','Falta la firma del director.','Il manque la signature du directeur.'],
  ['el diploma','le diplôme','Ya lo tengo en mi oficina.','Je l’ai déjà à mon bureau.'],
  ['el examen','l’examen','Tengo que pedirle el original al profesor.','Je dois demander l’original au professeur.'],
  ['la fotocopia','la photocopie','El original está en el archivo.','L’original est aux archives.']
 ],format),
 set(39,'room','Trouver le lieu du cours','¿Qué lugar estás buscando?','Quel endroit cherches-tu ?','seek',[
  ['el aula','la salle de classe','Está en el segundo piso.','Elle est au deuxième étage.'],
  ['la biblioteca','la bibliothèque','Sigue hasta el patio.','Continue jusqu’à la cour.'],
  ['el instituto','l’institut','Es el edificio blanco.','C’est le bâtiment blanc.']
 ],'company'),
 set(39,'machines','Préparer le cours de demain','¿Qué equipo te hace falta para la clase?','De quel matériel as-tu besoin pour le cours ?','need',[
  ['la pizarra','le tableau','Voy a borrar la fecha de ayer.','Je vais effacer la date d’hier.'],
  ['la fotocopiadora','la photocopieuse','Hay una al lado de la dirección.','Il y en a une à côté de la direction.'],
  ['la impresora','l’imprimante','Tengo que cambiar la tinta.','Je dois changer l’encre.']
 ],'help'),
 set(39,'office','Choisir un témoin pour le journal étudiant','¿A quién llamamos para hablar de la nueva clase?','Qui appelle-t-on pour parler du nouveau cours ?','call',[
  ['el director','au directeur','Él sabe cuánto cuesta el proyecto.','Il sait combien coûte le projet.','al director','El director.'],
  ['el profesor','au professeur','Puede explicar el método.','Il peut expliquer la méthode.','al profesor','El profesor.','Al profe.'],
  ['el estudiante','à l’étudiant','Puede contar cómo fue el primer día.','Il peut raconter comment s’est passée la première journée.','al estudiante','El estudiante.']
 ],interview),
 set(40,'clothes','S’habiller pour le premier jour','¿Qué llevas para el primer día de trabajo?','Que portes-tu le premier jour de travail ?','wear',[
  ['el uniforme','l’uniforme','Ya tienes el logo de la empresa.','Tu as déjà le logo de l’entreprise.'],
  ['la corbata','la cravate','Tengo una camisa que combina bien.','J’ai une chemise qui va bien avec.'],
  ['el traje','le costume','No olvides los zapatos.','N’oublie pas les chaussures.']
 ],directions),
 set(40,'workplace','Organiser une visite professionnelle','¿Qué parte de la empresa quieres conocer primero?','Quelle partie de l’entreprise veux-tu découvrir en premier ?','visit',[
  ['la oficina','le bureau','Te presento al equipo.','Je te présente à l’équipe.'],
  ['la fábrica','l’usine','Te consigo un casco.','Je te trouve un casque.'],
  ['el despacho','le bureau privé','Le aviso a la directora.','Je préviens la directrice.']
 ],'when'),
 set(40,'guest','Inviter un témoin du monde du travail','¿A quién llamamos para hablar del trabajo en la región?','Qui appelle-t-on pour parler du travail dans la région ?','call',[
  ['el funcionario','au fonctionnaire','Conoce los programas públicos.','Il connaît les programmes publics.','al funcionario','El funcionario.'],
  ['el agricultor','à l’agriculteur','Puede hablar de la cosecha.','Il peut parler de la récolte.','al agricultor','El agricultor.'],
  ['el empresario','au chef d’entreprise','Puede hablar de los nuevos empleos.','Il peut parler des nouveaux emplois.','al empresario','El empresario.'],
  ['el comercial','au représentant commercial','Conoce a todos los clientes.','Il connaît tous les clients.','al comercial','El comercial.']
 ],interview),
 set(47,'museum','Se retrouver dans une exposition','¿Qué obra quieres ver primero?','Quelle œuvre veux-tu voir en premier ?','see',[
  ['la fotografía','la photographie','Está junto a la ventana.','Elle est près de la fenêtre.'],
  ['el cuadro','le tableau','Está en la sala de pintura.','Il est dans la salle de peinture.'],
  ['el dibujo','le dessin','Está entre los retratos.','Il est parmi les portraits.'],
  ['la estatua','la statue','Tenemos que salir al patio.','Il faut sortir dans la cour.']
 ],'company'),
 set(47,'guests','Préparer un portrait pour le festival','¿A quién llamamos para el festival?','Qui appelle-t-on pour le festival ?','call',[
  ['el actor','au comédien','Está ensayando en el teatro.','Il répète au théâtre.','al actor','El actor.'],
  ['la actriz','à la comédienne','Termina de grabar a las cinco.','Elle termine le tournage à cinq heures.','a la actriz','La actriz.'],
  ['el fotógrafo','au photographe','Puede mostrar su mejor foto.','Il peut montrer sa meilleure photo.','al fotógrafo','El fotógrafo.'],
  ['el arquitecto','à l’architecte','Conoce la historia del edificio.','Il connaît l’histoire du bâtiment.','al arquitecto','El arquitecto.'],
  ['el escritor','à l’écrivain','Acaba de publicar un libro.','Il vient de publier un livre.','al escritor','El escritor.']
 ],interview),
 set(47,'books','Choisir une lecture pour le voyage','¿Qué quieres leer durante el viaje?','Que veux-tu lire pendant le voyage ?','reads',[
  ['la novela','le roman','Tiene más de trescientas páginas.','Il fait plus de trois cents pages.'],
  ['el cuento','le conte','Lo puedes acabar en el bus.','Tu peux le finir dans le bus.'],
  ['el libro','le livre de photos','Incluye fotos de todo el país.','Il contient des photos de tout le pays.','el libro de fotos','El libro.']
 ],format),
 set(55,'memoir','Commencer un récit personnel','¿Con qué vas a abrir tu historia?','Avec quoi vas-tu ouvrir ton récit ?','begin',[
  ['la imagen','l’image','Ponemos la foto al principio.','On met la photo au début.'],
  ['la voz','la voix de ma grand-mère','Busco la grabación.','Je cherche l’enregistrement.','la voz de mi abuela','La voz.'],
  ['el diario','le journal intime','Elige una página para leer.','Choisis une page à lire.'],
  ['la aventura','l’aventure','Empezamos en medio de la acción.','On démarre au milieu de l’action.']
 ],'when'),
 set(56,'pitch','Ouvrir une présentation en équipe','¿Con qué empiezas la presentación?','Par quoi commences-tu la présentation ?','begin',[
  ['el equipo','l’équipe','Muéstrales una foto del grupo.','Montre-leur une photo du groupe.'],
  ['la idea','l’idée','Usa un ejemplo sencillo.','Utilise un exemple simple.'],
  ['el problema','le problème','Tengo datos para explicarlo.','J’ai des données pour l’expliquer.'],
  ['el cambio','le changement','Comparemos el antes y el después.','Comparons l’avant et l’après.'],
  ['el acuerdo','l’accord','Voy a traer el documento.','Je vais apporter le document.']
 ],'help'),
 set(56,'schedule','Annoncer son arrivée à l’équipe','¿Cuándo llegas para preparar la reunión?','Quand arrives-tu pour préparer la réunion ?','arrival',[
  ['por la mañana','dans la matinée','Podemos preparar el café.','On peut préparer le café.'],
  ['por la tarde','dans l’après-midi','Ya habrá gente en la sala.','Il y aura déjà du monde dans la salle.','por la tarde','En la tarde.','Llego en la tarde.'],
  ['más tarde','plus tard que prévu','Voy adelantando el trabajo.','Je vais avancer le travail.','más tarde de lo previsto','Más tarde.','Llego más tarde.']
 ],reminder),
 set(57,'hotel','Choisir le style d’un hôtel','¿Qué tipo de hotel prefieres?','Quel genre d’hôtel préfères-tu ?',
 ['preferir','Prefiero un hotel','Je préfère un hôtel','Quiero un hotel'],[
  ['antiguo','ancien','Hay uno en una casa colonial.','Il y en a un dans une maison coloniale.'],
  ['moderno','moderne','Tengo uno con una piscina en la terraza.','J’en ai un avec une piscine sur le toit.'],
  ['enorme','immense','Hay uno con cuatro torres.','Il y en a un avec quatre tours.'],
  ['tradicional','traditionnel','Hay uno con muebles de la región.','Il y en a un avec des meubles de la région.']
 ],'send'),
 set(62,'internet','Demander une intervention à domicile','¿Qué necesitas para volver a tener internet?','De quoi as-tu besoin pour retrouver Internet ?', 'need',[
  ['la asistencia','l’assistance technique','Abro una solicitud de soporte.','J’ouvre une demande d’assistance.','asistencia técnica','La asistencia.','Necesito asistencia.'],
  ['la reparación','la réparation du câble','Llevamos un cable nuevo.','On apporte un câble neuf.','la reparación del cable','La reparación.'],
  ['el técnico','le technicien','Hay uno disponible en tu zona.','Il y en a un de libre dans ton secteur.','al técnico','El técnico.','Necesito un técnico.']
 ],'when'),
 set(62,'network','Résoudre une panne de connexion','¿Qué quieres hacer con el equipo?','Que veux-tu faire avec le matériel ?', ['querer','Quiero','Je veux','Voy a'],[
  ['desconectar','débrancher le modem','Mira el cable negro.','Regarde le câble noir.','desconectar el módem','Desconectar.'],
  ['reemplazar','remplacer l’appareil','Tengo otro en la oficina.','J’en ai un autre au bureau.','reemplazar el aparato','Reemplazar.']
 ],'help')
];
