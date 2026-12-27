import { SUBJECTS } from './verbs.js';

// Each cue is a pair: the learner sees the same situation before and after recall.
// A second pair adds variety without combining unrelated times and places.
const cues = {
  acabar: ['terminer', 'el capítulo', 'le chapitre', 'la tarea', 'le devoir'],
  acercar: ['rapprocher', 'la silla de la mesa', 'la chaise de la table', 'el sofá de la ventana', 'le canapé de la fenêtre'],
  alquilar: ['louer', 'un apartamento', 'un appartement', 'una habitación', 'une chambre'],
  aparecer: ['apparaître', 'en una foto', 'sur une photo', 'en el video', 'dans la vidéo'],
  añadir: ['ajouter', 'sal a la sopa', 'du sel à la soupe', 'agua a la mezcla', 'de l’eau au mélange'],
  caer: ['tomber', 'al agua', 'dans l’eau', 'en la trampa', 'dans le piège'],
  cansar: ['fatiguer', 'a los niños', 'les enfants', 'al equipo', 'l’équipe'],
  casar: ['marier', 'a una pareja', 'un couple', 'a dos amigos', 'deux amis'],
  celebrar: ['fêter', 'el cumpleaños de Ana', 'l’anniversaire d’Ana', 'la victoria', 'la victoire'],
  comunicar: ['communiquer', 'la noticia', 'la nouvelle', 'los resultados', 'les résultats'],
  conectar: ['brancher', 'el computador', 'l’ordinateur', 'el micrófono', 'le micro'],
  conseguir: ['obtenir', 'ayuda', 'de l’aide', 'un permiso', 'une autorisation'],
  conservar: ['préserver', 'la naturaleza', 'la nature', 'el centro histórico', 'le centre historique'],
  construir: ['construire', 'una casa', 'une maison', 'un puente', 'un pont'],
  contar: ['raconter', 'una historia', 'une histoire', 'una anécdota', 'une anecdote'],
  convertir: ['convertir', 'el archivo a PDF', 'le fichier en PDF', 'el texto en audio', 'le texte en audio'],
  crear: ['créer', 'un grupo', 'un groupe', 'una página', 'une page'],
  culpabilizar: ['blâmer', 'al equipo por el error', 'l’équipe pour cette erreur', 'a Ana por el retraso', 'Ana pour ce retard'],
  dedicar: ['consacrer', 'una hora al proyecto', 'une heure au projet', 'tiempo a la lectura', 'du temps à la lecture'],
  desear: ['souhaiter', 'buena suerte al grupo', 'bonne chance au groupe', 'un buen viaje a Ana', 'un bon voyage à Ana'],
  dirigir: ['diriger', 'la reunión', 'la réunion', 'un equipo', 'une équipe'],
  disfrutar: ['profiter', 'del viaje', 'du voyage', 'de la playa', 'de la plage'],
  divertir: ['amuser', 'a los niños', 'les enfants', 'al público', 'le public'],
  echar: ['verser', 'agua en la olla', 'de l’eau dans la casserole', 'leche en la taza', 'du lait dans la tasse'],
  elegir: ['choisir', 'una opción', 'une option', 'el lugar', 'l’endroit'],
  enamorar: ['séduire', 'al público', 'le public', 'a todo el mundo', 'tout le monde'],
  esconder: ['cacher', 'la llave', 'la clé', 'el regalo', 'le cadeau'],
  existir: ['exister', 'en el cuento', 'dans le conte', 'en la imaginación de Ana', 'dans l’imagination d’Ana'],
  formar: ['former', 'un equipo', 'une équipe', 'un grupo', 'un groupe'],
  freír: ['faire', 'un huevo', 'un œuf', 'las papas', 'les pommes de terre', 'frire'],
  guardar: ['enregistrer', 'el archivo', 'le fichier', 'la foto', 'la photo'],
  importar: ['importer', 'café de Colombia', 'du café de Colombie', 'fruta de Perú', 'des fruits du Pérou'],
  incluir: ['inclure', 'el transporte', 'le transport', 'los gastos', 'les frais'],
  informar: ['informer', 'al grupo', 'le groupe', 'a los clientes', 'les clients'],
  intentar: ['essayer', 'terminar a tiempo', 'de finir à temps', 'resolver el problema', 'de résoudre le problème'],
  interesar: ['intéresser', 'al público', 'le public', 'a los estudiantes', 'les étudiants'],
  levantar: ['lever', 'la mano', 'la main', 'los brazos', 'les bras'],
  mantener: ['maintenir', 'el contacto', 'le contact', 'el mismo ritmo', 'le même rythme'],
  mostrar: ['montrer', 'una foto', 'une photo', 'un ejemplo', 'un exemple'],
  observar: ['observer', 'las aves', 'les oiseaux', 'el paisaje', 'le paysage'],
  ocupar: ['occuper', 'un asiento', 'une place assise', 'la primera fila', 'le premier rang'],
  ofrecer: ['offrir', 'ayuda', 'de l’aide', 'una solución', 'une solution'],
  parecer: ['sembler', 'de otra época', 'venir d’une autre époque', 'de aquí', 'venir d’ici'],
  participar: ['participer', 'en la reunión', 'à la réunion', 'en el proyecto', 'au projet'],
  preocupar: ['inquiéter', 'al equipo', 'l’équipe', 'a los vecinos', 'les voisins'],
  preparar: ['préparer', 'el informe', 'le rapport', 'la reunión', 'la réunion'],
  presentar: ['présenter', 'el proyecto', 'le projet', 'una propuesta', 'une proposition'],
  producir: ['produire', 'café', 'du café', 'chocolate', 'du chocolat'],
  proponer: ['proposer', 'una fecha', 'une date', 'otra idea', 'une autre idée'],
  proteger: ['protéger', 'al grupo', 'le groupe', 'a los niños', 'les enfants'],
  realizar: ['réaliser', 'una encuesta', 'un sondage', 'el proyecto', 'le projet'],
  recoger: ['récupérer', 'un paquete', 'un colis', 'las llaves', 'les clés'],
  relacionar: ['relier', 'las dos ideas', 'les deux idées', 'las palabras con las imágenes', 'les mots aux images'],
  relajar: ['détendre', 'los hombros', 'les épaules', 'los músculos', 'les muscles'],
  reservar: ['réserver', 'una mesa', 'une table', 'una habitación', 'une chambre'],
  reír: ['rire', 'con los amigos', 'avec les amis', 'en el cine', 'au cinéma'],
  rodear: ['faire', 'el lago', 'du lac', 'el parque', 'du parc', 'le tour'],
  sacar: ['retirer', 'dinero', 'de l’argent', 'cien mil pesos', 'cent mille pesos'],
  sentar: ['faire', 'al niño en la silla', 'l’enfant sur la chaise', 'a los invitados a la mesa', 'les invités à table', 'asseoir'],
  servir: ['servir', 'la comida', 'le repas', 'el desayuno', 'le petit-déjeuner'],
  significar: ['compter', 'mucho para el equipo', 'beaucoup pour l’équipe', 'mucho para Ana', 'beaucoup pour Ana'],
  situar: ['situer', 'la ciudad en el mapa', 'la ville sur la carte', 'el pueblo al norte del río', 'le village au nord de la rivière'],
  sonar: ['avoir', 'como un robot', 'une voix de robot', 'como una estrella de rock', 'une voix de star du rock'],
  sorprender: ['surprendre', 'a los invitados', 'les invités', 'al público', 'le public'],
  tocar: ['jouer', 'la guitarra', 'de la guitare', 'el piano', 'du piano'],
  utilizar: ['utiliser', 'un ejemplo', 'un exemple', 'otra palabra', 'un autre mot'],
  valer: ['valoir', 'más de lo previsto', 'plus que prévu', 'el doble en este juego', 'le double dans ce jeu'],
  variar: ['varier', 'el ritmo', 'le rythme', 'los ejemplos', 'les exemples'],
  vestir: ['habiller', 'al bebé', 'le bébé', 'a los niños', 'les enfants'],
  desaparecer: ['disparaître', 'entre los árboles', 'entre les arbres', 'en la niebla', 'dans le brouillard'],
  descubrir: ['découvrir', 'un lugar tranquilo', 'un endroit calme', 'una canción nueva', 'une nouvelle chanson'],
  imaginar: ['imaginer', 'otra solución', 'une autre solution', 'el viaje', 'le voyage'],
  aceptar: ['accepter', 'la invitación', 'l’invitation', 'la oferta', 'l’offre'],
  decidir: ['décider', 'salir temprano', 'de partir tôt', 'tomar el bus', 'de prendre le bus'],
  funcionar: ['fonctionner', 'mejor en equipo', 'mieux en équipe', 'mejor con un plan', 'mieux avec un plan'],
  acompañar: ['accompagner', 'a Ana al médico', 'Ana chez le médecin', 'al grupo', 'le groupe'],
  cuidar: ['prendre', 'a los niños', 'soin des enfants', 'a los abuelos', 'soin des grands-parents'],
  gritar: ['crier', 'en el estadio', 'au stade', 'de alegría', 'de joie'],
  explicar: ['expliquer', 'el problema', 'le problème', 'la regla', 'la règle'],
  perdonar: ['pardonner', 'el error', 'l’erreur', 'el retraso', 'le retard'],
  organizar: ['organiser', 'una carrera', 'une course', 'una salida', 'une sortie'],
  atender: ['servir', 'a un cliente', 'un client', 'a los clientes', 'les clients'],
  desacelerar: ['ralentir', 'en la cuesta', 'dans la montée', 'al final', 'à la fin'],
  parar: ['s’arrêter', 'para tomar agua', 'pour boire de l’eau', 'en el puente', 'sur le pont'],
  correr: ['courir', 'por el parque', 'dans le parc', 'con el grupo', 'avec le groupe'],
  trotar: ['trottiner', 'a paso suave', 'à une allure tranquille', 'junto al río', 'au bord de la rivière'],
  estirar: ['étirer', 'las piernas', 'les jambes', 'los brazos', 'les bras'],
  calentar: ['s’échauffer', 'antes de correr', 'avant de courir', 'con el equipo', 'avec l’équipe'],
  gustar: ['plaire', 'al público', 'au public', 'al jurado', 'au jury'],
  quedar: ['retrouver', 'con Ana a las seis', 'Ana à six heures', 'con el grupo en el parque', 'le groupe au parc'],
  probar: ['goûter', 'el café', 'le café', 'la sopa', 'la soupe'],
  despertar: ['réveiller', 'al bebé', 'le bébé', 'a los niños', 'les enfants'],
  ser: ['faire', 'parte del grupo', 'partie du groupe', 'parte del equipo', 'partie de l’équipe'],
  estar: ['être', 'en Medellín', 'à Medellín', 'en la playa', 'à la plage'],
  tener: ['avoir', 'hambre', 'faim', 'tiempo libre', 'du temps libre'],
  hacer: ['faire', 'ejercicio', 'du sport', 'planes', 'des projets'],
  ir: ['aller', 'a Cartagena', 'à Carthagène', 'a la playa', 'à la plage'],
  poder: ['pouvoir', 'venir', 'venir', 'pagar con tarjeta', 'payer par carte'],
  decir: ['dire', 'la verdad', 'la vérité', 'que sí', 'oui'],
  querer: ['vouloir', 'bailar', 'danser', 'probar el café', 'goûter le café'],
  saber: ['savoir', 'la respuesta', 'la réponse', 'dónde está el hotel', 'où se trouve l’hôtel'],
  venir: ['venir', 'a la fiesta', 'à la fête', 'con amigos', 'avec des amis'],
  dar: ['donner', 'un regalo', 'un cadeau', 'una propina', 'un pourboire'],
  ver: ['voir', 'el mar', 'la mer', 'una película', 'un film'],
  poner: ['mettre', 'música', 'de la musique', 'la mesa', 'la table'],
  salir: ['sortir', 'a bailar esta noche', 'danser ce soir', 'con amigos', 'avec des amis'],
  llegar: ['arriver', 'a Bogotá', 'à Bogotá', 'al hotel', 'à l’hôtel'],
  pasar: ['passer', 'la noche en Cali', 'la nuit à Cali', 'el día en la playa', 'la journée à la plage'],
  deber: ['devoir', 'pagar la cuenta', 'payer l’addition', 'salir temprano', 'partir tôt'],
  llevar: ['apporter', 'un regalo', 'un cadeau', 'el pasaporte', 'le passeport'],
  dejar: ['laisser', 'una propina', 'un pourboire', 'la maleta aquí', 'la valise ici'],
  hablar: ['parler', 'español', 'espagnol', 'con la gente', 'avec les gens'],
  comer: ['manger', 'arepas', 'des arepas', 'en casa', 'à la maison'],
  vivir: ['vivre', 'en Medellín', 'à Medellín', 'cerca del mar', 'près de la mer'],
  tomar: ['prendre', 'un tinto', 'un café noir', 'el bus', 'le bus'],
  beber: ['boire', 'agua', 'de l’eau', 'un jugo de mango', 'un jus de mangue'],
  trabajar: ['travailler', 'en un café', 'dans un café', 'en Cali', 'à Cali'],
  estudiar: ['étudier', 'español', 'l’espagnol', 'gramática', 'la grammaire'],
  entrenar: ['s’entraîner', 'en el parque', 'au parc', 'con amigos', 'avec des amis'],
  bailar: ['danser', 'salsa', 'la salsa', 'bachata', 'la bachata'],
  cantar: ['chanter', 'una canción', 'une chanson', 'en la ducha', 'sous la douche'],
  comprar: ['acheter', 'fruta', 'des fruits', 'café', 'du café'],
  pagar: ['payer', 'la cuenta', 'l’addition', 'en efectivo', 'en espèces'],
  pedir: ['demander', 'la cuenta', 'l’addition', 'ayuda', 'de l’aide'],
  buscar: ['chercher', 'un hostal', 'une auberge', 'el baño', 'les toilettes'],
  encontrar: ['trouver', 'las llaves', 'les clés', 'un taxi', 'un taxi'],
  pensar: ['penser', 'en el viaje', 'au voyage', 'en la familia', 'à la famille'],
  volver: ['revenir', 'al hotel', 'à l’hôtel', 'a Colombia', 'en Colombie'],
  empezar: ['commencer', 'el viaje', 'le voyage', 'a entender', 'à comprendre'],
  dormir: ['dormir', 'en la hamaca', 'dans le hamac', 'en un hostal', 'dans une auberge'],
  sentir: ['sentir', 'el calor', 'la chaleur', 'el viento', 'le vent'],
  conocer: ['connaître', 'Cartagena', 'Carthagène', 'la ciudad', 'la ville'],
  entender: ['comprendre', 'la pregunta', 'la question', 'el mensaje', 'le message'],
  jugar: ['jouer', 'fútbol', 'au foot', 'cartas', 'aux cartes'],
  viajar: ['voyager', 'por Colombia', 'en Colombie', 'en bus', 'en bus'],
  llamar: ['appeler', 'un taxi', 'un taxi', 'al hotel', 'l’hôtel'],
  escuchar: ['écouter', 'música', 'de la musique', 'la radio', 'la radio'],
  mirar: ['regarder', 'el mapa', 'la carte', 'las montañas', 'les montagnes'],
  esperar: ['attendre', 'el bus', 'le bus', 'un momento', 'un instant'],
  abrir: ['ouvrir', 'la puerta', 'la porte', 'la ventana', 'la fenêtre'],
  escribir: ['écrire', 'un mensaje', 'un message', 'una carta', 'une lettre'],
  leer: ['lire', 'el menú', 'le menu', 'las noticias', 'les nouvelles'],
  aprender: ['apprendre', 'español', 'l’espagnol', 'a bailar', 'à danser'],
  necesitar: ['avoir', 'ayuda', 'besoin d’aide', 'un taxi', 'besoin d’un taxi'],
  traer: ['apporter', 'la cuenta', 'l’addition', 'café', 'du café'],
  oír: ['entendre', 'un ruido', 'un bruit', 'las olas', 'les vagues'],
  caminar: ['marcher', 'por el centro', 'dans le centre', 'hasta la playa', 'jusqu’à la plage'],
  cocinar: ['cuisiner', 'arroz', 'du riz', 'un sancocho', 'un sancocho'],
  usar: ['utiliser', 'el metro', 'le métro', 'la aplicación', 'l’application'],
  ayudar: ['aider', 'a un amigo', 'un ami', 'en la cocina', 'en cuisine'],
  preguntar: ['demander', 'el precio', 'le prix', 'la dirección', 'l’adresse'],
  creer: ['croire', 'esa historia', 'cette histoire', 'en la suerte', 'à la chance'],
  perder: ['perdre', 'las llaves', 'les clés', 'el partido', 'le match'],
  seguir: ['suivre', 'las instrucciones', 'les instructions', 'el camino', 'le chemin'],
  preferir: ['préférer', 'el café', 'le café', 'caminar', 'marcher'],
  recordar: ['se rappeler', 'el camino', 'le chemin', 'la dirección', 'l’adresse'],
  manejar: ['conduire', 'por la ciudad', 'en ville', 'con cuidado', 'prudemment'],
  visitar: ['visiter', 'el museo', 'le musée', 'Medellín', 'Medellín'],
  nadar: ['nager', 'en el mar', 'dans la mer', 'en la piscina', 'dans la piscine'],
  descansar: ['se reposer', 'en la hamaca', 'dans le hamac', 'en casa', 'à la maison'],
  almorzar: ['dîner', 'con amigos', 'avec des amis', 'en el centro', 'dans le centre'],
  terminar: ['terminer', 'la sesión', 'la séance', 'el trabajo', 'le travail'],
  cambiar: ['changer', 'de planes', 'de programme', 'de mesa', 'de table'],
  lavar: ['laver', 'la ropa', 'le linge', 'los platos', 'la vaisselle'],
  limpiar: ['nettoyer', 'la cocina', 'la cuisine', 'la mesa', 'la table'],
  vender: ['vendre', 'fruta', 'des fruits', 'café colombiano', 'du café colombien'],
  recibir: ['recevoir', 'un mensaje', 'un message', 'una invitación', 'une invitation'],
  subir: ['monter', 'al bus', 'dans le bus', 'al mirador', 'au belvédère'],
  bajar: ['descendre', 'del bus', 'du bus', 'en el centro', 'au centre-ville'],
  cerrar: ['fermer', 'la puerta', 'la porte', 'la tienda', 'le magasin'],
  entrar: ['entrer', 'al gimnasio', 'dans la salle de sport', 'al museo', 'dans le musée'],
  responder: ['répondre', 'al mensaje', 'au message', 'a la pregunta', 'à la question'],
  ganar: ['gagner', 'el partido', 'le match', 'la carrera', 'la course'],
  gastar: ['dépenser', 'diez mil pesos', 'dix mille pesos', 'menos dinero', 'moins d’argent'],
  arreglar: ['réparer', 'la bici', 'le vélo', 'la máquina', 'la machine'],
  olvidar: ['oublier', 'las llaves', 'les clés', 'la dirección', 'l’adresse'],
  enseñar: ['enseigner', 'español', 'l’espagnol', 'salsa', 'la salsa'],
  enviar: ['envoyer', 'una foto', 'une photo', 'la ubicación', 'la position'],
  compartir: ['partager', 'la cuenta', 'l’addition', 'una arepa', 'une arepa'],
  regresar: ['rentrer', 'a casa', 'à la maison', 'al hotel', 'à l’hôtel'],
  devolver: ['rendre', 'las llaves', 'les clés', 'el libro', 'le livre'],
  invitar: ['inviter', 'a Ana al concierto', 'Ana au concert', 'a Luis a cenar', 'Luis à dîner'],
  regalar: ['offrir', 'un libro', 'un livre', 'flores', 'des fleurs'],
  cruzar: ['traverser', 'la calle', 'la rue', 'el puente', 'le pont'],
  nacer: ['naître', 'en el primer capítulo', 'au premier chapitre', 'en la primera escena', 'dans la première scène'],
  firmar: ['signer', 'el contrato', 'le contrat', 'la carta', 'la lettre'],
  crecer: ['grandir', 'en Colombia', 'en Colombie', 'en una ciudad pequeña', 'dans une petite ville'],
  confirmar: ['confirmer', 'la visita de mañana', 'la visite de demain', 'la fecha por teléfono', 'la date par téléphone'],
  cancelar: ['annuler', 'la cita', 'le rendez-vous', 'la visita al museo', 'la visite du musée'],
  activar: ['activer', 'el servicio', 'le service', 'el micrófono', 'le micro'],
  desconectar: ['déconnecter', 'el teléfono', 'le téléphone', 'el computador', 'l’ordinateur'],
  reemplazar: ['remplacer', 'el cable', 'le câble', 'el aparato', 'l’appareil'],
  volar: ['voler', 'a Bogotá', 'vers Bogotá', 'sobre el mar', 'au-dessus de la mer'],
  robar: ['voler', 'un cuadro en el juego', 'un tableau dans le jeu', 'el tesoro en la película', 'le trésor dans le film'],
  recuperar: ['récupérer', 'las llaves', 'les clés', 'el equipaje', 'les bagages'],
  chatear: ['discuter', 'con amigos', 'en ligne avec des amis', 'por la noche', 'en ligne le soir'],
  comprender: ['comprendre', 'el problema', 'le problème', 'las reglas', 'les règles'],
  practicar: ['pratiquer', 'español', 'l’espagnol', 'un deporte', 'un sport'],
  repetir: ['répéter', 'la frase', 'la phrase', 'el número', 'le numéro'],
  adivinar: ['deviner', 'la palabra', 'le mot', 'la respuesta', 'la réponse'],
  aprobar: ['réussir', 'el examen', 'l’examen', 'la prueba', 'l’épreuve'],
  completar: ['compléter', 'la frase', 'la phrase', 'el formulario', 'le formulaire'],
  contestar: ['répondre', 'el teléfono', 'au téléphone', 'la pregunta', 'à la question'],
  suspender: ['échouer', 'el examen de historia', 'à l’examen d’histoire', 'la prueba de inglés', 'à l’épreuve d’anglais'],
  morir: ['mourir', 'al final del juego', 'à la fin du jeu', 'en la última escena', 'dans la dernière scène'],
  odiar: ['détester', 'el ruido', 'le bruit', 'esperar', 'attendre'],
  // A meal is already implicit in those Spanish verbs. Keep the extra
  // French object out of the vocabulary gloss for the time or location.
  desayunar: ['prendre', 'en casa', 'à la maison', 'en el hotel', 'à l’hôtel', 'le petit-déjeuner'],
  merendar: ['prendre', 'en el parque', 'au parc', 'a las cuatro', 'à quatre heures', 'un goûter'],
  cenar: ['dîner', 'en familia', 'en famille', 'a las ocho', 'à huit heures'],
  pesar: ['peser', 'la fruta', 'les fruits', 'la maleta', 'la valise'],
  andar: ['marcher', 'por la ciudad', 'en ville', 'hasta el parque', 'jusqu’au parc'],
  coger: ['prendre', 'el metro en Madrid', 'le métro à Madrid', 'el tren a Sevilla', 'le train pour Séville'],
  pasear: ['se promener', 'por el parque', 'dans le parc', 'por la playa', 'sur la plage'],
  esquiar: ['skier', 'en la montaña', 'à la montagne', 'con amigos', 'avec des amis'],
  dibujar: ['dessiner', 'una casa', 'une maison', 'un gato', 'un chat'],
  pintar: ['peindre', 'la pared', 'le mur', 'un paisaje', 'un paysage'],
};

// French uses “vous” for both usted and ustedes. Keep number for agreement.
const people = {
  yo: ['je', 0], tú: ['tu', 1], él: ['il', 2], ella: ['elle', 2],
  usted: ['vous', 4], nosotros: ['nous', 3], ellos: ['ils', 5],
  ellas: ['elles', 5], ustedes: ['vous', 4],
};

// Present, past participle, future stem. Regular -er forms are derived below.
const verbs = {
  apparaître: ['apparais apparais apparaît apparaissons apparaissez apparaissent', 'apparu', 'apparaîtr'],
  obtenir: ['obtiens obtiens obtient obtenons obtenez obtiennent', 'obtenu', 'obtiendr'],
  construire: ['construis construis construit construisons construisez construisent', 'construit', 'construir'],
  convertir: ['convertis convertis convertit convertissons convertissez convertissent', 'converti', 'convertir'],
  diriger: ['dirige diriges dirige dirigeons dirigez dirigent'],
  choisir: ['choisis choisis choisit choisissons choisissez choisissent', 'choisi', 'choisir'],
  séduire: ['séduis séduis séduit séduisons séduisez séduisent', 'séduit', 'séduir'],
  inclure: ['inclus inclus inclut incluons incluez incluent', 'inclus', 'inclur'],
  essayer: ['essaie essaies essaie essayons essayez essaient', 'essayé', 'essaier'],
  lever: ['lève lèves lève levons levez lèvent', 'levé', 'lèver'],
  maintenir: ['maintiens maintiens maintient maintenons maintenez maintiennent', 'maintenu', 'maintiendr'],
  inquiéter: ['inquiète inquiètes inquiète inquiétons inquiétez inquiètent'],
  produire: ['produis produis produit produisons produisez produisent', 'produit', 'produir'],
  protéger: ['protège protèges protège protégeons protégez protègent'],
  détendre: ['détends détends détend détendons détendez détendent', 'détendu', 'détendr'],
  rire: ['ris ris rit rions riez rient', 'ri', 'rir'],
  surprendre: ['surprends surprends surprend surprenons surprenez surprennent', 'surpris', 'surprendr'],
  valoir: ['vaux vaux vaut valons valez valent', 'valu', 'vaudr'],
  disparaître: ['disparais disparais disparaît disparaissons disparaissez disparaissent', 'disparu', 'disparaîtr'],
  servir: ['sers sers sert servons servez servent', 'servi', 'servir'],
  ralentir: ['ralentis ralentis ralentit ralentissons ralentissez ralentissent', 'ralenti', 'ralentir'],
  courir: ['cours cours court courons courez courent', 'couru', 'courr'],
  plaire: ['plais plais plaît plaisons plaisez plaisent', 'plu', 'plair'],
  être: ['suis es est sommes êtes sont', 'été', 'ser'],
  avoir: ['ai as a avons avez ont', 'eu', 'aur'],
  faire: ['fais fais fait faisons faites font', 'fait', 'fer'],
  aller: ['vais vas va allons allez vont', 'allé', 'ir'],
  pouvoir: ['peux peux peut pouvons pouvez peuvent', 'pu', 'pourr'],
  dire: ['dis dis dit disons dites disent', 'dit', 'dir'],
  vouloir: ['veux veux veut voulons voulez veulent', 'voulu', 'voudr'],
  savoir: ['sais sais sait savons savez savent', 'su', 'saur'],
  venir: ['viens viens vient venons venez viennent', 'venu', 'viendr'],
  voir: ['vois vois voit voyons voyez voient', 'vu', 'verr'],
  mettre: ['mets mets met mettons mettez mettent', 'mis', 'mettr'],
  sortir: ['sors sors sort sortons sortez sortent', 'sorti', 'sortir'],
  devoir: ['dois dois doit devons devez doivent', 'dû', 'devr'],
  manger: ['mange manges mange mangeons mangez mangent'],
  vivre: ['vis vis vit vivons vivez vivent', 'vécu', 'vivr'],
  prendre: ['prends prends prend prenons prenez prennent', 'pris', 'prendr'],
  boire: ['bois bois boit buvons buvez boivent', 'bu', 'boir'],
  acheter: ['achète achètes achète achetons achetez achètent', 'acheté', 'achèter'],
  revenir: ['reviens reviens revient revenons revenez reviennent', 'revenu', 'reviendr'],
  commencer: ['commence commences commence commençons commencez commencent'],
  dormir: ['dors dors dort dormons dormez dorment', 'dormi', 'dormir'],
  sentir: ['sens sens sent sentons sentez sentent', 'senti', 'sentir'],
  connaître: ['connais connais connaît connaissons connaissez connaissent', 'connu', 'connaîtr'],
  découvrir: ['découvre découvres découvre découvrons découvrez découvrent', 'découvert', 'découvrir'],
  comprendre: ['comprends comprends comprend comprenons comprenez comprennent', 'compris', 'comprendr'],
  voyager: ['voyage voyages voyage voyageons voyagez voyagent'],
  appeler: ['appelle appelles appelle appelons appelez appellent', 'appelé', 'appeller'],
  attendre: ['attends attends attend attendons attendez attendent', 'attendu', 'attendr'],
  ouvrir: ['ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'ouvert', 'ouvrir'],
  écrire: ['écris écris écrit écrivons écrivez écrivent', 'écrit', 'écrir'],
  lire: ['lis lis lit lisons lisez lisent', 'lu', 'lir'],
  apprendre: ['apprends apprends apprend apprenons apprenez apprennent', 'appris', 'apprendr'],
  entendre: ['entends entends entend entendons entendez entendent', 'entendu', 'entendr'],
  croire: ['crois crois croit croyons croyez croient', 'cru', 'croir'],
  perdre: ['perds perds perd perdons perdez perdent', 'perdu', 'perdr'],
  suivre: ['suis suis suit suivons suivez suivent', 'suivi', 'suivr'],
  préférer: ['préfère préfères préfère préférons préférez préfèrent'],
  rappeler: ['rappelle rappelles rappelle rappelons rappelez rappellent', 'rappelé', 'rappeller'],
  conduire: ['conduis conduis conduit conduisons conduisez conduisent', 'conduit', 'conduir'],
  nager: ['nage nages nage nageons nagez nagent'],
  remplacer: ['remplace remplaces remplace remplaçons remplacez remplacent'],
  changer: ['change changes change changeons changez changent'],
  nettoyer: ['nettoie nettoies nettoie nettoyons nettoyez nettoient', 'nettoyé', 'nettoier'],
  vendre: ['vends vends vend vendons vendez vendent', 'vendu', 'vendr'],
  recevoir: ['reçois reçois reçoit recevons recevez reçoivent', 'reçu', 'recevr'],
  descendre: ['descends descends descend descendons descendez descendent', 'descendu', 'descendr'],
  répondre: ['réponds réponds répond répondons répondez répondent', 'répondu', 'répondr'],
  envoyer: ['envoie envoies envoie envoyons envoyez envoient', 'envoyé', 'enverr'],
  partager: ['partage partages partage partageons partagez partagent'],
  rendre: ['rends rends rend rendons rendez rendent', 'rendu', 'rendr'],
  offrir: ['offre offres offre offrons offrez offrent', 'offert', 'offrir'],
  naître: ['nais nais naît naissons naissez naissent', 'né', 'naîtr'],
  répéter: ['répète répètes répète répétons répétez répètent'],
  grandir: ['grandis grandis grandit grandissons grandissez grandissent', 'grandi', 'grandir'],
  récupérer: ['récupère récupères récupère récupérons récupérez récupèrent', 'récupéré', 'récupérer'],
  réussir: ['réussis réussis réussit réussissons réussissez réussissent', 'réussi', 'réussir'],
  compléter: ['complète complètes complète complétons complétez complètent'],
  mourir: ['meurs meurs meurt mourons mourez meurent', 'mort', 'mourr'],
  peser: ['pèse pèses pèse pesons pesez pèsent', 'pesé', 'pèser'],
  promener: ['promène promènes promène promenons promenez promènent', 'promené', 'promèner'],
  peindre: ['peins peins peint peignons peignez peignent', 'peint', 'peindr'],
};

function french(inf, tense, subject, prefix) {
  const [pronoun, i] = people[subject];
  const verb = inf.replace(/^s(?:e |’)/, '');
  const reflexive = inf !== verb ? ['me ', 'te ', 'se ', 'nous ', 'vous ', 'se '][i] : '';
  const stem = verb.slice(0, -2);
  const [present, part = stem + 'é', future = verb] = verbs[verb] || [];
  let form;
  if (tense === 'impf') {
    // The French imperfect uses the present nous stem, except for être.
    const base = verb === 'être' ? 'ét' : present ? present.split(' ')[3].slice(0,-3) : stem;
    const root = i===3 || i===4 ? base.replace(/ge$/,'g').replace(/ç$/,'c')
      : base.replace(/g$/,'ge').replace(/c$/,'ç');
    form = reflexive + root + ['ais','ais','ait','ions','iez','aient'][i];
  } else if (tense === 'irA') {
    form = verbs.aller[0].split(' ')[i] + ' ' + reflexive + verb;
  } else if (tense === 'pret') {
    const etre = reflexive || ['aller', 'venir', 'revenir', 'sortir', 'arriver', 'entrer', 'monter', 'descendre', 'rentrer', 'naître', 'mourir', 'apparaître', 'tomber'].includes(verb);
    const aux = verbs[etre ? 'être' : 'avoir'][0].split(' ')[i];
    const feminine = ['ella', 'ellas'].includes(subject) ? 'e' : '';
    const plural = ['nosotros', 'ellos', 'ellas', 'ustedes'].includes(subject) ? 's' : '';
    // In “se rappeler le chemin”, the direct object follows the verb.
    const agreement = etre && verb !== 'rappeler' ? feminine + plural : '';
    form = reflexive + aux + ' ' + part + agreement;
  } else if (tense === 'fut' || tense === 'cond') {
    const endings = tense === 'cond' ? ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'] : ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
    form = reflexive + future + endings[i];
  } else {
    form = reflexive + (present ? present.split(' ')[i] : stem + ['e', 'es', 'e', 'ons', 'ez', 'ent'][i]);
  }
  return ((prefix ?? pronoun) + ' ' + form).replace(/\b(je|me|te|se) (?=[aeiouéê]|habill)/g, (_, word) => word[0] + '’');
}

// Align a Spanish form with a French word already present in a bilingual
// prompt. Reuse the lesson paradigms, including participle agreements.
export function frenchVerbWords(inf,tense,person) {
  if(person==null || !Object.hasOwn(cues,inf))return [];
  // The auxiliary alone in « avoir besoin de » cannot identify necesitar.
  if(inf==='necesitar')return ['besoin'];
  if(['ser','desayunar','merendar','cuidar','sentar','freír','rodear','sonar'].includes(inf))return [];
  const variants={llevar:['porter','emporter','apporter'],vivir:['vivre','habiter'],regresar:['rentrer','revenir']};
  const labels=variants[inf] || [cues[inf][0]];
  const people=SUBJECTS.filter(s=>s.f===person);
  return labels.flatMap(label=>people.map(({s})=>french(label,tense,s).split(/[ ’]/u).at(-1)));
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);

// An expression uses the same five-person conjugations and exercise keys.
// The two voices also supply the searchable model and reply in the table.
export const verbExchanges = {
  pasar:{
    label:'pasarla bien',fr:'passer un bon moment',region:'Colombie',tense:'pret',
    note:'En Colombie, « la » fait partie de cette expression. Le pronom se colle à l’infinitif et passe devant au prétérit. Compare « tú pasaste » (-aste) et « yo pasé » (-é).',
    lines:[
      {subject:'tú',before:'¿Cómo la ',after:'?',fr:'Comment ça s’est passé pour toi ?',
        vocabulary:'Cómo = Comment',aliases:['pasarla','la pasaste'],action:'Question'},
      {subject:'yo',before:'La ',after:' muy bien.',fr:'J’ai passé un très bon moment.',
        vocabulary:'muy = très',aliases:['la pasé bien'],action:'Réponse'},
    ],
  },
};

// The item being priced or the body part determines Spanish agreement.
// Even on the usted(es) row the French subject is a noun, never « vous ».
const nounSubjects = {
  costar: {
    2: [['el desayuno', 'le petit-déjeuner'], ['el pasaje', 'le billet de transport']],
    4: [['dos cafés', 'deux cafés'], ['los pasajes', 'les billets de transport']],
    usage: 'Pour un prix, accorde le verbe avec ce qu’on achète.',
    model: '« ¿Cuánto cuesta? » (Combien ça coûte ?)',
  },
  doler: {
    2: [['la cabeza', 'à la tête'], ['la rodilla', 'au genou']],
    4: [['las piernas', 'aux jambes'], ['los brazos', 'aux bras']],
    usage: 'Pour une douleur, accorde le verbe avec la partie du corps.',
    model: '« Me duele la cabeza. » (J’ai mal à la tête.)',
  },
};

function nounExample(inf, tense, subject, form, variant) {
  const data = nounSubjects[inf];
  const person = subject.f ?? SUBJECTS.find(p => p.s === subject.s)?.f;
  if (!data[person]) {
    // Leave the cloze empty outside the usual construction. A different
    // form is a usage note only, never the target in sentence practice.
    const before = subject.s + ' ';
    return { before, after: '', es: before + form,
      fr: 'Forme rare. ' + data.usage + ' ' + data.model, vocabulary: data.usage };
  }
  const [noun, meaning] = data[person][variant];
  const price = inf === 'costar';
  const before = price ? '¿Cuánto ' : 'Me ';
  const after = ' ' + noun + (price ? '?' : '.');
  const fr = price
    ? french('coûter', tense, person === 2 ? 'él' : 'ellos', 'Combien') + ' ' + meaning + ' ?'
    : cap(french('avoir', tense, 'yo')) + ' mal ' + meaning + '.';
  const vocabulary = price ? noun + ' = ' + meaning
    : noun.split(' ').at(-1) + ' = ' + meaning.split(' ').at(-1);
  return { before, after, es: before + form + after, fr, vocabulary };
}

// With encantar, the Spanish subject is what someone loves. In French
// the person doing the loving is the subject and the object comes first
// when it is a pronoun. Keep even yo/tú/nosotros in this sense of the verb.
function delightExample(tense, subject, form, variant){
  const person=subject.f ?? SUBJECTS.find(p=>p.s===subject.s)?.f;
  if(person===2 || person===4){
    const items=person===2 ? [['el chocolate','le chocolat'],['la música','la musique']]
      : [['las flores','les fleurs'],['los gatos','les chats']];
    const [noun,meaning]=items[variant];
    const before='Me ',after=' '+noun+'.';
    return {before,after,es:before+form+after,fr:cap(french('adorer',tense,'yo'))+' '+meaning+'.',
      vocabulary:noun+' = '+meaning};
  }
  const object={yo:'m’',tú:'t’',nosotros:'nous '}[subject.s];
  const before=variant?'Les ':'Le ',after=variant?' a los niños.':' al público.';
  const who=variant?'Les enfants ':'Le public ';
  const phrase=french('adorer',tense,variant?'ellos':'él','').trim();
  const verb=tense==='irA' ? phrase.replace('adorer',object+'adorer') :
    object+phrase+(tense==='pret' && person===3?'s':'');
  return {before,after,es:before+form+after,fr:who+verb+'.',
    vocabulary:variant?'niños = enfants':'público = public'};
}

export const hasExample=inf=>Object.hasOwn(cues,inf) || Object.hasOwn(nounSubjects,inf) || inf==='encantar';

export function example(v, tense, subject, form, variant = Math.floor(Math.random() * 2)) {
  if (v.inf==='encantar') return delightExample(tense,subject,form,variant);
  if (Object.hasOwn(nounSubjects, v.inf)) return nounExample(v.inf, tense, subject, form, variant);
  const { s } = subject;
  const exchange=verbExchanges[v.inf];
  const turn=!variant && exchange?.tense===tense && exchange.lines.find(row=>row.subject===s);
  if(turn){
    const {before,after,fr,vocabulary}=turn;
    return {before,after,fr,vocabulary,es:before+form+after};
  }
  // A completed event can mean finding out or discovering a place, whereas
  // the present expresses knowledge or familiarity with it.
  // Personal past-tense birth stories are natural. A fictional character
  // supplies the context for unusual first-person future and present forms.
  const cue = tense === 'pret' && v.inf === 'nacer'
    ? ['naître', 'en Bogotá', 'à Bogotá', 'en Colombia', 'en Colombie']
    : tense === 'pret' && v.inf === 'saber'
    ? ['apprendre', 'la verdad', 'la vérité', 'lo que pasó', 'ce qui s’est passé']
    : cues[v.inf];
  const frVerb = v.inf === 'conocer' && !['pres','impf'].includes(tense) ? 'découvrir' : cue[0];
  let esTail = cue[1 + variant * 2];
  let frTail = cue[2 + variant * 2];
  if (v.inf === 'salir' && !variant && tense === 'pret') {
    esTail = 'a bailar anoche';
    frTail = 'danser hier soir';
  }
  const ask = ['tú', 'usted', 'ustedes'].includes(s);
  const before = ask ? '¿' : ['yo', 'nosotros'].includes(s) ? '' : cap(s) + ' ';
  const after = (ask && s !== 'tú' ? ' ' + s : '') + ' ' + esTail + (ask ? '?' : '.');
  const answer = before === '' || ask ? cap(form) : form;
  const fr = [cap(french(frVerb, tense, s)),cue[5],frTail].filter(Boolean).join(' ') + (ask ? ' ?' : '.');
  return { before, after, es: before + answer + after, fr, vocabulary: esTail + ' = ' + frTail };
}
