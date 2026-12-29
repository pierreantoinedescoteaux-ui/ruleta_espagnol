import { meaningLabel } from './word-building.js';
import { wordReading, gerundFor } from './sentence-memory.js';
import { sentenceTerms } from "./sentence-terms.js";
import { ruleButton } from './rules.js';
import { wordRule } from './rule-links.js';
import { uniqueCards, places } from './catalog.js';
import { catalogVerbs } from './verb-roster.js';
import { verbButton } from './verb-sheet.js';
import { supplemental } from './rule-words.js';
import { observe, evidenceFor } from './review.js';
import { TENSES } from './verbs.js';
import { conjugate } from './conjugate.js';
import { speak, hasVoice } from './audio.js';
import { pauseVoice } from './voice-input.js';
import { wordHints } from './word-hints.js';

const normalize = word => word.toLowerCase().normalize('NFC').trim();
const subjects = ['yo','tú','él / ella / usted','nosotros','ellos / ellas / ustedes'];
const common = {
  // Conversation choices and callbacks
  revisa:'vérifie · vérifie-le',ronda:'série · tour',ubicación:'emplacement',calentamiento:'échauffement',muestre:'que je montre',
  demostración:'démonstration',posición:'position',pies:'pieds',detalles:'détails',
  whatsapp:'WhatsApp · messagerie',acompáñame:'accompagne-moi',espérame:'attends-moi',
  presencial:'en personne',pedirle:'lui demander',profe:'prof · familier',logo:'logo',retratos:'portraits',
  trescientas:'trois cents · féminin',muéstrales:'montre-leur',cucharadita:'petite cuillerée',quedarnos:'rester · nous',
  verduras:'légumes',chalet:'villa',ducharme:'prendre ma douche',afeitarme:'me raser',lavarme:'me laver',
  peinarme:'me coiffer',manguera:'tuyau souple',mandarte:'t’envoyer',videollamada:'appel vidéo',
  tubo:'tube · tuyau',manojo:'botte · bouquet',yogurt:'yaourt',probarme:'essayer un vêtement',
  quitarme:'enlever un vêtement',probadores:'cabines d’essayage',pesarla:'la peser',escojas:'que tu choisisses',
  marrano:'cochon',mostrarte:'te montrer',oaxaca:'Oaxaca · ville du Mexique',tatacoa:'Tatacoa · désert de Colombie',
  material:'matériel',balón:'ballon',gradas:'gradins',llámenme:'appelez-moi',puedas:'que tu puisses',
  imprimirla:'l’imprimer',invitemos:'invitons',llamemos:'appelons',
  // Spoken forms for the neighborhood, social and grammar conversations.
  alta:'haute · en voz alta, à voix haute',
  andrés:'Andrés · prénom',
  anotarlo:'anotar + lo · le noter',
  anotaron:'anotar · ils ou elles ont noté',
  aplaudiendo:'aplaudir · en applaudissant',
  audios:'messages vocaux',
  audífonos:'écouteurs ou casque',
  bajito:'de petite taille',
  bajitos:'de petite taille (pluriel)',
  buga:'Buga · ville du Valle del Cauca',
  campus:'campus universitaire',
  cinta:'bande · cinta de correr, tapis de course',
  cometes:'cometer · tu commets',
  compartirlas:'compartir + las · les partager',
  concentrarte:'concentrarse · te concentrer',
  conduce:'conducir · il ou elle conduit',
  conectarte:'conectarse · te connecter',
  conocernos:'conocer + nos · faire connaissance, nous connaître',
  corrija:'corregir · que je corrige, corrigez',
  corrijas:'corregir · que tu corriges',
  corrijo:'corregir · je corrige',
  corrígeme:'corregir + me · corrige-moi',
  cómpralos:'comprar + los · achète-les',
  darle:'dar + le · lui donner',
  decida:'decidir · que je décide, qu’il ou elle décide',
  decirme:'decir + me · me dire',
  dejarle:'dejar + le · lui laisser',
  demostrar:'montrer, démontrer',
  despacio:'lentement',
  despedidas:'adieux, au revoir',
  despedirme:'despedirse · dire au revoir, prendre congé',
  diego:'Diego · prénom',
  difíciles:'difficiles',
  dilo:'decir + lo · dis-le',
  domicilio:'domicile · a domicilio, à domicile',
  dárselas:'dar + se + las · les lui donner, les leur donner',
  dárselo:'dar + se + lo · le lui donner, le leur donner',
  déjame:'dejar + me · laisse-moi',
  démosle:'dar + le · donnons-lui',
  dúo:'duo',
  ejemplar:'exemplaire',
  ejemplares:'exemplaires',
  ejercicios:'exercices',
  enviarme:'enviar + me · m’envoyer',
  enviársela:'enviar + se + la · la lui envoyer, la leur envoyer',
  envíala:'enviar + la · envoie-la',
  esas:'ces …-là, celles-là',
  escojo:'escoger · je choisis',
  escribirles:'escribir + les · leur écrire',
  esfero:'stylo à bille (Colombie)',
  espejos:'miroirs',
  explicarle:'explicar + le · lui expliquer',
  explicarlo:'explicar + lo · l’expliquer',
  explícale:'explicar + le · explique-lui',
  falta:'manquer · hace falta, il faut',
  felicidad:'bonheur',
  fernando:'Fernando · prénom, San Fernando est un quartier de Cali',
  fotos:'photos',
  frustra:'frustrar · me frustra, ça me frustre',
  frustrada:'frustrée',
  frustrado:'frustré',
  fíjate:'fijarse · regarde bien, fais attention',
  guardarla:'guardar + la · la garder',
  guardarme:'guardar + me · me garder, me réserver',
  guárdala:'guardar + la · garde-la',
  gym:'salle de sport (familier)',
  hablemos:'hablar · parlons',
  hagámosla:'hacer + la · faisons-la',
  imprimirlas:'imprimir + las · les imprimer',
  inmediato:'immédiat · de inmediato, tout de suite',
  interrumpirte:'interrumpir + te · t’interrompre',
  invitarla:'invitar + la · l’inviter',
  irnos:'irse · nous en aller',
  letrero:'pancarte, panneau',
  llamarlos:'llamar + los · les appeler',
  llamarme:'llamar + me · m’appeler',
  llevarle:'llevar + le · lui apporter',
  llevarte:'llevar + te · t’emmener, emporter avec toi',
  llevémosle:'llevar + le · apportons-lui',
  lloras:'llorar · tu pleures',
  lloro:'llorar · je pleure',
  llévalo:'llevar + lo · emporte-le',
  lágrimas:'larmes',
  madera:'bois (matériau)',
  mandarme:'mandar + me · m’envoyer',
  mandármela:'mandar + me + la · me l’envoyer',
  mandársela:'mandar + se + la · la lui envoyer, la leur envoyer',
  manos:'mains',
  mires:'mirar · que tu regardes',
  movimiento:'mouvement',
  muéstrame:'mostrar + me · montre-moi',
  mándale:'mandar + le · envoie-lui',
  mándasela:'mandar + se + la · envoie-la-lui, envoie-la-leur',
  notas:'notes · tomar notas, prendre des notes',
  oiga:'oír · que j’entende, écoutez',
  otras:'autres (féminin pluriel)',
  palabras:'mots',
  palmira:'Palmira · ville du Valle del Cauca',
  parlante:'haut-parleur, enceinte',
  pena:'gêne, peine · me da pena, ça me gêne',
  pendiente:'en attente · quedo pendiente, je reste à l’affût',
  pidamos:'pedir · demandons, commandons',
  plana:'plate, sans dénivelé',
  ponle:'poner + le · mets-lui, ajoute-lui',
  precios:'prix',
  pregúntale:'preguntar + le · demande-lui',
  presentarla:'presentar + la · la présenter',
  presentarnos:'presentarse · nous présenter',
  presentémonos:'presentarse · présentons-nous',
  presto:'prestar · je prête',
  preséntale:'presentar + le · présente-lui',
  propongamos:'proponer · proposons',
  recibirlos:'recibir + los · les accueillir, les recevoir',
  recogerte:'recoger + te · venir te chercher',
  repitamos:'repetir · répétons',
  reunir:'réunir, rassembler',
  reunirnos:'reunirse · nous réunir',
  revisar:'vérifier, examiner',
  rizos:'boucles de cheveux',
  ruido:'bruit',
  sentarte:'sentarse · t’asseoir',
  silencio:'silence',
  sofía:'Sofía · prénom',
  tamales:'papillotes de pâte de maïs garnie et cuite dans des feuilles',
  termine:'terminar · que je termine, qu’il ou elle termine',
  termines:'terminar · que tu termines',
  tomemos:'tomar · prenons',
  turnos:'tours de passage, créneaux',
  u:'la U · la fac, l’université (familier)',
  vengan:'venir · venez',
  verlos:'ver + los · les voir, vous voir',
  dejémoslo:'dejar + lo · laissons-le', guardémoslo:'guardar + lo · gardons-le',
  reunieron:'reunirse · ils ou elles se sont retrouvés',
  averiguar:'se renseigner, chercher à savoir', preguntarle:'preguntar + le · lui demander',
  mismito:'ici même · ici, forme familière de mismo dans aquí mismito',
  entregarlo:'entregar + lo · le remettre', recogerlo:'recoger + lo · le récupérer',
  déjalo:'dejar + lo · laisse-le', guardarlo:'guardar + lo · le garder',
  guárdalo:'guardar + lo · garde-le', tenga:'tener · que je l’aie, qu’il ou elle ait',
  llevársela:'llevar + se + la · la lui apporter', llevárselo:'llevar + se + lo · le lui apporter',
  escribámosle:'escribir + le · écrivons-lui',
  repetirlo:'repetir + lo · le répéter', avisarles:'avisar + les · les prévenir',
  conocerlo:'conocer + lo · le rencontrer ou le connaître', comprarlos:'comprar + los · les acheter',
  buscarte:'buscar + te · te chercher', dejarlo:'dejar + lo · le laisser, le reporter (para mañana)',
  volvamos:'volver · rentrons, revenons', presentártelo:'presentar + te + lo · te le présenter',
  salúdalo:'saludar + lo · salue-le', mandarle:'mandar + le · lui envoyer',
  e:"et · devant le son i",
  verlo:"le voir", levantarme:"me lever", mía:"la mienne / à moi", suya:"la sienne / à lui ou à elle",
  solemos:"soler · nous avons l’habitude de",
  impide:'empêche (impedir)', jueza:'juge (féminin)', audio:'audio', perú:'Pérou',
  aplaude:"applaudit (aplaudir)", emotiva:"émouvante", alegra:"réjouit (me alegra = ça me fait plaisir)", sea:"soit (ser) · o sea = c’est-à-dire",
  radiografía:'radiographie',late:'il ou elle bat (latir)',cultivos:'cultures agricoles',
  comerla:'la manger',laura:'Laura (prénom)',
  cupos:'places disponibles', comprarla:'l’acheter', comprarlo:'l’acheter (masculin)', comprarlas:'les acheter (féminin)',
  llamarte:'llamar + te · t’appeler', tiquete:'billet (Colombie)', tiquetes:'billets (Colombie)',
  camisetas:'t-shirts', usados:'d’occasion, usagés', empanadas:'chaussons farcis',
  arriendan:'arrendar · louer (Colombie)', habitaciones:'chambres', aguas:'eaux', claras:'claires',
  tibia:'tiède', templada:'tempérée, tiède', fría:'froide', frías:'froides', tantas:'autant de (féminin pluriel)', mejores:'meilleurs, meilleures',
  duchas:'te duchas · tu te douches', ducho:'me ducho · je me douche',
  reportar:'signaler', wifi:'Wi-Fi', micrófono:'microphone',
  repartimos:"nous répartissons (répartir)",
  delicioso:'délicieux', velitas:'petites bougies', mudarse:'déménager', carné:'carte, carte de membre',
  pdf:'PDF, format de document', cd:'disque compact', rom:'mémoire en lecture seule (CD-ROM)',
  york:'York (nom propre)', nailon:'nylon', josé:'José (prénom)', alá:'Allah', recién:'tout juste',
  zumo:'jus (Espagne)', patatas:'pommes de terre (Espagne)', repente:'de repente = tout à coup',
  gran:'grand, grande (devant un nom)', rodear:'entourer, contourner', decirlo:'le dire', variar:'varier',
  amueblar:'meubler', cepillarse:'se brosser',
  bomberos:'pompiers', turistas:'touristes',
  email:'courriel',mail:'courriel',básquetbol:'basket',básquet:'basket',reporte:'rapport',
  datáfono:'terminal de paiement',darme:'dar + me · me donner',b:'B · ici, le plan de secours',
  avisarle:'avisar + le · le ou la prévenir',avísale:'préviens-le ou préviens-la',
  dile:'dis-lui',diles:'dis-leur',aclararlo:'clarifier cela',leerlo:'le lire',varias:'plusieurs (féminin)',
  dime:'dis-moi (decir)', telefónica:'téléphonique', enviarte:'t’envoyer', dvd:'DVD',
  verla:'la voir', turístico:'touristique', universitaria:'universitaire',
  web:'web (site ou page Internet)', vídeo:'vidéo', eme:'nom de la lettre M', peatonal:'piétonne',
  olas:'vagues', primer:'premier (devant un nom masculin)', sevilla:'Séville',
  pon:'mets (poner)', bancaria:'bancaire', recojo:'je récupère (recoger)',
  escríbelo:'écris-le (escribir)', pérez:'nom de famille', mesero:'serveur',
  res:'bœuf (viande)', madrid:'Madrid, capitale de l’Espagne', rodajas:'tranches / rondelles',
  pásame:'passe-moi (pasar)', mangos:'mangues / manches', pétalos:'pétales',
  primos:'cousins', demoro:'je mets du temps (demorar)', garcía:'nom de famille',
  pizzas:'pizzas', ayudarme:'m’aider (ayudar)',
  // Everyday objectives. Keep verbs and attached pronouns together.
  cambiarlo:'cambiar + lo · le changer', caminatas:'randonnées, marches', club:'club',
  conmovió:'conmover · a ému', decidió:'decidir · a décidé', decidí:'decidir · j’ai décidé',
  demora:'se demora · prend du temps', empacar:'faire ses bagages, emballer',
  envíenle:'enviar + le · envoyez-lui', escucharme:'escuchar + me · m’écouter',
  esté:'estar · que je sois, qu’il ou elle soit', gratis:'gratuitement, gratuit',
  hacerlo:'hacer + lo · le faire', invitarme:'invitar + me · m’inviter',
  irme:'irse · partir (moi)', kilos:'kilos', lavaplatos:'évier (en Colombie) ou lave-vaisselle',
  mío:'le mien, à moi', ni:'ni', paciente:'patient, patiente', parques:'parcs',
  quienes:'ceux ou celles qui', quitarles:'quitar + les · leur enlever',
  recibirme:'recibir + me · m’accueillir', resbaloso:'glissant',
  reservarlo:'reservar + lo · le réserver', rock:'rock (musique)',
  tengan:'tener · qu’ils ou elles aient, que vous ayez',
  hubiera:'haber · auxiliaire au subjonctif imparfait',
  m:'M · taille moyenne ou mètre', s:'S · petite taille ou seconde',
  camila:'Camila · prénom', carlos:'Carlos · prénom', inés:'Inés · prénom', juan:'Juan · prénom',
  lina:'Lina · prénom', luisa:'Luisa · prénom', marta:'Marta · prénom', mateo:'Mateo · prénom',
  nico:'Nico · prénom', paula:'Paula · prénom', tomás:'Tomás · prénom',
  ibagué:'Ibagué · ville de Colombie', manizales:'Manizales · ville de Colombie',
  neiva:'Neiva · ville de Colombie', pereira:'Pereira · ville de Colombie', tunja:'Tunja · ville de Colombie',
  he:'haber · j’ai (auxiliaire)', has:'haber · tu as (auxiliaire)', ha:'haber · a (auxiliaire)',
  hemos:'haber · nous avons (auxiliaire)', han:'haber · ont, vous avez (auxiliaire)',
  había:'haber · avais, avait ou il y avait', habías:'haber · tu avais (auxiliaire)',
  habíamos:'haber · nous avions (auxiliaire)', habían:'haber · avaient, vous aviez (auxiliaire)',
  corras:'correr · que tu coures, no corras = ne cours pas', pasen:'pasar · entrez, passez',
  gire:'girar · tournez', vengas:'venir · que tu viennes', fueran:'ser ou ir · soient ou aillent (hypothèse)',
  pudieras:'poder · si pudieras = si tu pouvais', viviéramos:'vivir · si viviéramos = si nous habitions',
  visto:'ver · vu', hecho:'hacer · fait', vivido:'vivir · vécu, habité', llegado:'llegar · arrivé',
  comido:'comer · mangé', salido:'salir · sorti, parti', corrido:'correr · couru',
  anoto:'anotar · je note',
  fresa:'fraise · jugo de fresa = jus de fraise',
  vuelva:'volver · cuando vuelva = quand je reviendrai (subjonctif)',
  confírmeme:'confirmar · confirmez-moi (usted)',
  galletas:'galleta · biscuits', evitemos:'evitar · évitons',
  detrás:'derrière · detrás de', lunes:'lundi', infancia:'enfance', enero:'janvier',
  elegiste:'elegir · tu as choisi', forma:'forme', dolía:'doler · me dolía = j’avais mal',
  repetir:'répéter / recommencer', energía:'énergie', desayunar:'prendre le petit déjeuner',
  favorito:'préféré', mal:'mal', principio:'début · al principio = au début',
  allí:'là, là-bas', problema:'le problème',
  mejor:'mieux / meilleur', mucho:'beaucoup / beaucoup de', otro:'autre', lejos:'loin',
  temprano:'tôt', entonces:'alors / donc', llover:'pleuvoir',
  mándame:'mandar + me · envoie-moi', envíame:'enviar + me · envoie-moi',
  llámame:'llamar + me · appelle-moi', quedarme:'quedar + me · rester / garder (avec con)',
  sentémonos:'sentarse · asseyons-nous',
  salimos:'salir · on sort', conocemos:'conocer · on découvre / on connaît', visitamos:'visitar · on visite',
  utilizar:'utiliser', acabaste:'acabar · tu as fini', perdón:'pardon', acabó:'acabar · il ou elle a fini',
  nueva:'nouvelle', arrancamos:'arrancar · on démarre', disculpa:'excuse-moi', vale:'d’accord',
  practicar:'pratiquer / s’entraîner', comienza:'comenzar · commence',
  pida:'pedir · que je commande / que je demande · subjonctif',
  tenía:'tener · j’avais / il ou elle avait · imparfait', solamente:'seulement',
  vernos:'ver + nos · nous voir / se voir', traerme:'traer + me · m’apporter',
  conmigo:'avec moi', contigo:'avec toi', tal:'tel · ¿qué tal? = comment ça va ? / que dirais-tu de… ?',
  listo:'prêt · ¡listo! = d’accord !', allá:'là-bas', antes:'avant', sobre:'sur / à propos de',
  todo:'tout · sobre todo = surtout', amanecer:'l’aube / se lever (jour)', idea:'une idée', poco:'peu',
  ese:'ce…-là', este:'ce…-ci / cet…-ci', final:'final, à la fin', todavía:'encore / toujours',
  completo:'complet, entier', mostrar:'montrer', mostrarme:'me montrer · mostrar + me', claro:'clair / bien sûr',
  mapa:'la carte', recorrido:'le parcours', metro:'le métro / le mètre', perfecto:'parfait',
  aviso:'aviso · je préviens / un avis', cuando:'quand, lorsque', mismo:'même · ahora mismo = tout de suite',
  velocidad:'la vitesse', promedio:'la moyenne · velocidad promedio = vitesse moyenne', grupo:'le groupe',
  clasificación:'le classement', terraza:'la terrasse', cómodo:'confortable, à l’aise',
  favor:'un service · por favor = s’il te plaît', junto:'près de (junto a)', ventana:'la fenêtre',
  tanto:'tant, autant', elección:'le choix', sed:'la soif · tengo sed = j’ai soif',
  hambre:'la faim · tengo hambre = j’ai faim', porción:'une part', mitad:'la moitié', algo:'quelque chose',
  lugar:'le lieu, l’endroit', luego:'ensuite, plus tard', fondo:'le fond', coco:'la noix de coco',
  sombra:'l’ombre', casi:'presque', mercado:'le marché', museo:'le musée',
  ay:'ah ! / aïe !', alivio:'le soulagement', uy:'oh ! / ouh !', suerte:'la chance',
  cuento:'contar · je raconte / un conte', chévere:'chouette, super (familier)',
  enteraste:'te enteraste · tu as appris la nouvelle (enterarse)', público:'public · en público = en public',
  avión:'l’avion', superar:'surmonter, dépasser', estrés:'le stress', rato:'un moment',
  preocupa:'preocupar · inquiète · me preocupa = ça m’inquiète', solo:'seul / seulement',
  respirar:'respirer', hondo:'profond · respirar hondo = respirer profondément',
  tómate:'tomar · prends pour toi · tómate tu tiempo = prends ton temps',
  relajarte:'relajarse · te détendre', cometer:'commettre', error:'une erreur',
  delante:'devant (delante de)', demás:'les autres (los demás)', aire:'l’air', fresco:'frais', calma:'le calme',
  hola:'salut, bonjour', plan:'le programme, le projet', propones:'proponer · tu proposes',
  después:'après, ensuite', frente:'devant (frente a) / le front', estadio:'le stade',
  cerca:'près', puente:'le pont', lado:'le côté', fuente:'la fontaine / la source',
  chocolate:'le chocolat', queso:'le fromage', maracuyá:'le fruit de la passion',
  cómoda:'confortable, à l’aise (féminin de cómodo)', dudas:'des doutes · la duda',
  gratuita:'gratuite', hospitalización:'hospitalisation', alguna:'une / quelque',
  ampliamente:'largement', buenamente:'de bon gré / du mieux possible',
  sara:'Sara · prénom', pablo:'Pablo · prénom', lucía:'Lucía · prénom',
  libres:'libres / disponibles', ahorrando:'ahorrar · économiser · gérondif',
  cancelaron:'cancelar · ils ont annulé', trancones:'embouteillages (Colombie)', tiquetes:'billets (Colombie)',
  seguramente:'probablement / sans doute', segura:'sûre, certaine', lenta:'lente',
  último:'dernier', últimamente:'dernièrement',
  alternar:'alterner / se relayer', banco:'banc / banque', gusto:'goût / plaisir',
  usando:'usar · en train d’utiliser', acabé:'acabar · j’ai fini', dale:'vas-y / d’accord',
  buenos:'bons · buenos días = bonjour', sentarme:'sentarse · m’asseoir',
  muchas:'beaucoup de · muchas gracias = merci beaucoup', descanses:'descansar · que tu te reposes',
  disfruta:'disfrutar · profiter de · il ou elle profite / profite !', disfrutar:'profiter de / apprécier',
  disfrutes:'disfrutar · que tu profites', pasada:'passée / dernière',
  unirme:'unirse · me joindre', linda:'jolie',
  avisarte:'avisar · te prévenir', pensemos:'pensar · réfléchissons',
  press:'développé (musculation)', banca:'banc · press de banca = développé couché',
  aperturas:'écartés (musculation)', extensiones:'extensions', pecho:'poitrine / pectoraux',
  dani:'Dani · prénom', martes:'mardi', antoja:'se te antoja · tu as envie de',
  afán:'empressement · sin afán = sans se presser',
  gustan:'gustar · plaire au pluriel · me gustan = j’aime', conciertos:'concerts',
  quedamos:'quedar · on se donne rendez-vous', pase:'pasar · passe (subjonctif)',
  cuesta:'costar · coûte', cuestan:'costar · coûtent', probamos:'probar · on goûte / on essaie',
  preparo:'preparar · je prépare', despierta:'despertar · réveille',
  planes:'projets / plans', platos:'assiettes / plats', colombiano:'colombien',
  series:'séries', faltan:'faltar · il en manque / il en reste à faire', tintos:'cafés noirs',
  tarda:'tardar · met du temps', cumple:'cumplir · fête son anniversaire / accomplit',
  sillas:'chaises', segundos:'secondes', personas:'personnes', pedaleamos:'pedalear · nous pédalons / avons pédalé',
  entradas:'billets d’entrée / entrées', pesos:'pesos (monnaie)', guantes:'gants', kilo:'kilogramme',
  corriste:'correr · tu as couru',
  tan:'si / aussi · devant un adjectif', preguntarle:'lui demander', quedarte:'rester (toi)',
  grande:'grand / grande', última:'dernière', encantó:'encantar · me encantó = j’ai adoré',
  quedan:'quedar · il reste (au pluriel)', tardo:'tardar · je mets du temps', mediodía:'midi',
  quedo:'quedar · me quedo = je reste', corro:'correr · je cours', media:'demie / moitié',
  medianoche:'minuit', madrugada:'fin de la nuit, avant l’aube', cuarto:'quart / quatrième / chambre',
  tenis:'chaussures de sport / tennis', medias:'chaussettes', hija:'fille (parenté)',
  quedas:'quedar · te quedas = tu restes',
  aprovechar:'profiter de', despejar:'dégager · despejar la mente = se changer les idées',
  así:'ainsi / comme ça', contar:'compter / raconter', vueltas:'tours', suelo:'soler · j’ai l’habitude de',
  sueles:'soler · tu as l’habitude de', suele:'soler · il / elle a l’habitude de',
  quede:"quedarse · que je reste", quédate:"quedarse · reste", solas:"a solas · en tête-à-tête / seul",
  quieras:"querer · quand tu veux (cuando quieras)", llamémosla:"llamar · appelons-la",
  escribirle:"écrire à quelqu’un / lui écrire", marcando:"marcar · en train de composer un numéro",
  invitamos:"invitar · on invite", invítalos:"invitar · invite-les", seamos:"ser · que nous soyons",
  bacano:'super / cool · familier en Colombie',
  corrí:'correr · j’ai couru', prestas:'prestar · tu prêtes',
  decides:'decidir · tu décides', aparece:'aparecer · apparaît', regresamos:'regresar · on revient / on est revenus',
  caminemos:'caminar · marchons', repetimos:'repetir · on répète / on a répété', hagamos:'hacer · faisons',
  comparamos:'comparar · on compare / on a comparé', tuyo:'le tien / à toi', mando:'mandar · j’envoie',
  mándamela:'mandar · envoie-la-moi', búscame:'buscar · cherche-moi', escríbeme:'escribir · écris-moi',
  resultados:'résultats', sepa:'saber · que je sache / qu’il ou elle sache', terminamos:'terminar · on finit / on a fini',
  querías:'querer · tu voulais', sentiste:'sentir · tu as ressenti', encontré:'encontrar · j’ai trouvé',
  esperas:'esperar · tu attends / tu espères',
  llueve:'llover · il pleut', larga:'longue', gira:'girar · tourne', indica:'indicar · indique',
  pesa:'pesar · pèse', cupo:'place disponible', paramos:'parar · on s’arrête / on s’est arrêtés',
  estas:'ces …-ci (féminin)', luis:'Luis · prénom', conocerte:'conocer · faire ta connaissance',
  gustas:'gustar · me gustas = tu me plais', tengas:'tener · que tu aies',
  decírmelo:'decir · me le dire',
  el:'le', la:'la', los:'les', las:'les', un:'un', una:'une', unos:'des', unas:'des',
  al:'à + le (a + el)', del:'de + le (de + el)', de:'de', a:'à / vers', en:'à / dans / en',
  y:'et', o:'ou', que:'que / qui', no:'ne… pas / non', sí:'oui', si:'si',
  mi:'mon / ma', mis:'mes', tu:'ton / ta', tus:'tes', su:'son / sa / votre / leur',
  sus:'ses / vos / leurs', muy:'très', ya:'déjà / maintenant', aquí:'ici', ahí:'là',
  hoy:'aujourd’hui', mañana:'demain / matin', ayer:'hier', anoche:'hier soir', siempre:'toujours',
  todos:'tous', todas:'toutes', días:'jours', noche:'nuit / soir', con:'avec', sin:'sans',
  también:'aussi', ahora:'maintenant', café:'café', amigos:'amis', tiempo:'temps',
  esta:'cette …-ci', esa:'cette …-là', estos:'ces …-ci', otra:'une autre',
  veces:'fois', próxima:'prochaine', horas:'heures', llaves:'clés', piernas:'jambes',
  buses:'bus (pluriel)', frutas:'fruits', caminata:'randonnée / marche', documentos:'documents',
  gusta:'gustar · plaire · me gusta = j’aime', gustaría:'gustar · plaire · me gustaría = j’aimerais',
  encanta:'encantar · enchanter · me encanta = j’adore', queda:'quedar · rester / se situer / convenir',
  corremos:'correr · courir · présent · nosotros', paremos:'parar · arrêtons-nous',
  sentamos:'sentar · asseoir · nos sentamos = on s’assoit / on s’est assis',
  compartimos:'compartir · partager · présent ou passé · nosotros',
  incluye:'incluir · inclure', duele:'doler · faire mal', tuviéramos:'tener · avoir · imparfait du subjonctif · nosotros',
  bogotá:'Bogotá · capitale de la Colombie', cali:'Cali · ville de Colombie',
  medellín:'Medellín · ville de Colombie', cartagena:'Carthagène · ville de Colombie', colombia:'Colombie',
  reservado:'réservé', dura:'durar · durer / dure', esquina:'coin de rue', guardé:'guardar · j’ai rangé',
  cuadras:'pâtés de maisons', verte:'ver + te · te voir', lloviendo:'llover · en train de pleuvoir',
  llueva:'llover · qu’il pleuve', viajando:'viajar · en voyageant', algún:'un certain / quelque',
  tuviera:'tener · avoir · si tuviera = si j’avais / si la personne avait',
  arepas:'galettes de maïs', instrucciones:'consignes', gastos:'dépenses', desayuno:'petit déjeuner',
  prevista:'prévue', noches:'nuits / soirées', vendedora:'vendeuse', recomendó:'recomendar · a recommandé',
  organizadora:'organisatrice', mandó:'mandar · a envoyé / a ordonné', olvidé:'olvidar · j’ai oublié',
  cargador:'chargeur', mostró:'mostrar · a montré', avanzaba:'avanzar · avançait / j’avançais',
  lleguemos:'llegar · que nous arrivions', atendió:'atender · a servi / a accueilli', amablemente:'aimablement',
  pasajes:'billets de transport', cafés:'cafés', tiendas:'magasins', maletas:'valises', buñuelos:'beignets',
  regala:'regalar · offrir · ¿Me regala…? = Je pourrais avoir… ?', lulo:'fruit acidulé des Andes',
  incluida:'incluse', enseñas:'enseñar · tu montres / tu enseignes', prepara:'preparar · préparer',
  repeticiones:'répétitions', animas:'animar · encourager · ¿Te animas? = Ça te dit ?',
  duelen:'doler · faire mal (au pluriel)', torcí:'torcer · j’ai tordu', estiro:'estirar · j’étire',
  brazos:'bras', tardamos:'tardar · mettre du temps · nosotros', loros:'perroquets',
  cóndores:'condors', cuántos:'combien de', monos:'singes', huellas:'traces / empreintes',
  salgamos:'salir · sortons', sirve:'servir · convient / sert', parece:'parecer · semble',
  cuentas:'contar · tu racontes / tu comptes', compartamos:'compartir · partageons',
  seis:'six', kilómetro:'kilomètre', cada:'chaque', vez:'fois',
  kilómetros:'kilomètres', metros:'mètres', corredores:'coureurs', años:'ans / années', consejos:'conseils',
  equivocarme:'equivocarse · me tromper', torta:'gâteau', limonada:'citronnade',
  salento:'Salento · ville de Colombie', san:'saint', antonio:'Antonio · nom propre',
  ana:'Ana · prénom', montreal:'Montréal', strava:'Strava · application de sport',
  instagram:'Instagram · réseau social',
  llegue:'llegar · arriver · cuando llegue = quand j’arriverai',
  avísame:'avisar + me · préviens-moi', probemos:'probar · essayons', buena:'bonne',
  dame:'dar + me · donne-moi', minutos:'minutes', juntos:'ensemble',
  descansemos:'descansar · reposons-nous', muestras:'mostrar · tu montres',
  corres:'correr · tu cours', eso:'ça / cela', contármelo:'contar + me + lo · me le raconter',
  llamarla:'llamar + la · l’appeler', contó:'contar · a raconté / a dit', ti:'toi', mí:'moi',
  relajarme:'relajarse · me détendre', funciona:'funcionar · ça marche',
  esperaba:'esperar · j’attendais / j’espérais', esos:'ces …-là', momentos:'moments',
  daba:'dar · donnait · me daba miedo = ça me faisait peur', apenas:'à peine / tout juste',
  meses:'mois', mudarme:'mudarse · déménager', trabajabas:'trabajar · tu travaillais',
  buen:'bon · devant un nom masculin', invito:'invitar · j’invite / c’est moi qui paie',
  quisiera:'querer · je voudrais (demande polie)', gustó:'gustar · a plu (passé)',
  agua:'eau', bien:'bien', gracias:'merci', más:'plus', hay:'il y a',
  // Dialogue turns, including partner-only lines and polite alternatives.
  presentarte:'presentar + te · te présenter quelqu’un', presentarle:'presentar + le · lui présenter quelqu’un / vous présenter quelqu’un',
  encantaría:'encantar · me encantaría = j’aimerais beaucoup', murales:'fresques murales', preciosos:'magnifiques',
  decidimos:'decidir · on décide / on a décidé', fines:'fins · fines de semana = week-ends',
  hagámoslo:'hacer + lo · faisons-le', constante:'constant / régulier', íbamos:'ir · nous allions',
  opinas:'opinar · ¿qué opinas? = qu’en penses-tu ?', prefiriendo:'preferir · sigo prefiriendo = je préfère toujours',
  acompaño:'acompañar · j’accompagne', ocurre:'ocurrir · ¿qué se te ocurre? = tu as une idée ?',
  primera:'première', había:'haber · il y avait / auxiliaire au passé', venido:'venir · venu',
  buenas:'bonnes · buenas tardes = bonjour', tardes:'après-midis · buenas tardes = bonjour (l’après-midi)',
  recomiendas:'recomendar · tu conseilles', recomiendo:'recomendar · je conseille', recomienda:'recomendar · conseille / vous conseillez',
  cuéntame:'contar + me · raconte-moi', interesa:'interesar · intéresse', saltos:'sauts', pequeñas:'petites',
  cuidemos:'cuidar · prenons soin de', sirven:'servir · on sert / ils servent', llena:'pleine',
  mucha:'beaucoup de · devant un nom féminin', lenta:'lente', perfecta:'parfaite', cerrada:'fermée',
  quería:'querer · je voulais / il ou elle voulait', flash:'flash (photo)', árboles:'arbres',
  guiada:'guidée', zoom:'zoom (photo)', míos:'les miens', ponerme:'poner + me · ponerme en forma = me remettre en forme',
  corta:'courte', muscular:'musculaire', dedicamos:'dedicar · on consacre / on a consacré',
};
const entries = new Map();
function record(key, value) {
  if (!entries.has(key)) entries.set(key,new Set());
  entries.get(key).add(value);
}
const verbs = new Map(catalogVerbs.map(v => [v.inf,v]));
for(const c of sentenceTerms)if(c.pos==="Verbe")verbs.set(c.es,{inf:c.es,fr:c.fr});
for (const {verb,verbFr} of places) {
  if (!verbs.has(verb)) verbs.set(verb,{inf:verb,fr:verbFr});
}
const forms=new Map();
function indexForm(text,inf,tense,person){
  if(text.includes(' '))return;
  if(!forms.has(text))forms.set(text,[]);
  forms.get(text).push({inf,tense,person});
}
for (const v of verbs.values()) {
  if(!v.fr)continue;
  const {text:gerund,parts}=gerundFor(v.inf);
  indexForm(v.inf,v.inf,'pres');
  indexForm(gerund,v.inf,'gerund');
  record(gerund,v.inf+' · '+v.fr+' · gérondif'+parts);
  record(v.inf, v.fr);
  for (const [tense, {fr}] of Object.entries(TENSES)) {
    conjugate(v,tense).forEach((form,i) => {
      indexForm(form,v.inf,tense,i);
      record(form,v.inf + ' · ' + v.fr + ' · ' + fr + ' · ' + subjects[i]);
    });
  }
}
const verbForms = new Set(entries.keys());
for (const [word,fr] of Object.entries(common)) {
  if (!entries.has(word)) record(word,fr);
}

// Strip a single noun article only. Never translate a whole expression as one of its words.
function headword(es) {
  return normalize(es).replace(/^(?:el|la|los|las|un|una) /,'');
}
const reserved = new Set(entries.keys());
// Keep noun meanings even when a conjugation has already claimed the spelling.
// Expression components below are reviewed senses, never machine-split glosses.
const nouns = new Map();
function noun(es,fr) {
  const key = headword(es);
  if (!nouns.has(key)) nouns.set(key,{es, meanings:new Set()});
  nouns.get(key).meanings.add(fr);
}
for (const card of [...uniqueCards,...supplemental,...sentenceTerms]) {
  const key = headword(card.es);
  if (!/^\p{L}+$/u.test(key)) continue;
  const fr = meaningLabel(card);
  if (!fr) continue;
  if (key !== normalize(card.es)) noun(card.es,fr);
  if (!reserved.has(key)) record(key,fr);
  // Reuse the inflections in the translated examples, including accents.
  for (const [form,meaning] of card.agreement || []) record(form,meaning);
}
for (const [es,fr] of [
  ['el jueves','jeudi'],['el domingo','dimanche'],['el acuerdo','l’accord'],
  ['el tráfico','la circulation'],['el mensaje','le message'],['el momento','le moment'],
  ['la opción','l’option'],['la clase','le cours / la classe'],
  ['el paso','le pas / l’allure'],['el camino','le chemin'],['el trabajo','le travail'],
  ['la pregunta','la question'],['la ayuda','l’aide'],['la cocina','la cuisine'],
  ['el encuentro','la rencontre'],['el pago','le paiement'],['el juego','le jeu'],
  ['el recuerdo','le souvenir'],['la mañana','le matin'],['el suelo','le sol'],
  ['el estudio','l’étude / le studio'],['el uso','l’utilisation'],['la espera','l’attente'],
  ['la orilla','le bord / la rive'],['el barrio','le quartier'],['la carrera','la course'],
  ['la pista','la piste'],['el apoyo','le soutien'],['el tiempo','le temps'],['el café','le café'],
]) {
  noun(es,fr);
  if (!reserved.has(headword(es))) record(headword(es),fr);
}

export function localGloss(word, cards = []) {
  const key = normalize(word);
  const values = new Set(entries.get(key));
  for (const card of cards) {
    if (headword(card.es) === key) values.add('Mes ajouts · ' + card.fr);
  }
  return [...values];
}

// Reuse the same verified form index for French prompts and verb tables.
export function glossForms(word,inf) {
  return (forms.get(normalize(word)) || []).filter(form=>form.inf===inf);
}

// Read the words surrounding this occurrence, including a repeated word with
// a different sense. Punctuation breaks the link to a preceding determiner.
export function readingGloss({word,before='',after=''}, cards=[]) {
  const key = normalize(word);
  // Proper names must not grant credit for pasto (grass), sol (sun), etc.
  const city=word==='Pasto' || word==='Armenia' || (word==='Santa' && after.trimStart().startsWith('Marta')) ||
    (word==='Marta' && before.trimEnd().endsWith('Santa'));
  if(city || (word==='Sol' && before.trimEnd().endsWith(','))){
    const fr=city?'Ville de Colombie':'Prénom';
    return {lines:[fr],hint:{es:word,fr}};
  }
  const {hint,card,determined,readings}=wordReading({word,before,after},cards);
  if(readings)return {lines:readings,hint,card};
  const lines = localGloss(word,cards);
  const personal=lines.filter(line=>line.startsWith('Mes ajouts · '));
  if(hint)return {lines:[hint.fr,...personal],hint,card};
  const entry = nouns.get(key);
  const verb = verbForms.has(key) || key==='suelo';
  if (entry && (!verb || determined)) {
    return {card,lines:[...entry.meanings,...personal],hint:{es:entry.es,fr:[...entry.meanings][0],pos:'Nom'}};
  }
  const inf=forms.get(key)?.[0]?.inf;
  return {card,lines,hint:{es:inf||word,fr:inf ? verbs.get(inf)?.fr : lines[0],pos:verb?'Verbe':undefined}};
}

// lookup also searches French, prefixes and accent variants. Only exact Spanish
// headwords can supply a gloss. Keep multiple senses instead of inferring one.
export async function dictionaryGloss(word) {
  const dictionary = await import('./dictionary.js');
  const key = normalize(word);
  const senses = dictionary.exactSenses(key);
  const inflections=senses.length?[]:dictionary.translatedForms(key);
  if(!senses.length && !inflections.length)return null;
  const source=senses.length?key:inflections[0].es;
  return {
    lines:[...new Set(senses.length?senses.map(row=>row.pos+' · '+row.fr):
      inflections.map(row=>row.es+' · '+row.fr))],
    hint:senses[0] || inflections[0],
    credit:dictionary.credits,
    license:dictionary.licenseURL,
    source:dictionary.sourceURL(source),
    history:dictionary.historyURL(source),
  };
}

export function tokenAt(text,offset) {
  for (const match of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
    const end = match.index + match[0].length;
    if (match.index <= offset && offset <= end) return {word:match[0],start:match.index,end};
  }
}

// Resolve only a tap inside the word's actual rectangle. Never rewrite lesson
// nodes, disturb selection, or intercept a live answer or control.
const exclude = 'button:not(:disabled),a,input,textarea,select,label,[role=button],[contenteditable],[data-no-gloss],.word-gloss';
function tappedWord(event) {
  const target = event.target;
  if (target.closest(exclude) || !document.getSelection()?.isCollapsed) return;
  const summary = target.closest('summary');
  // Verb headings toggle the card. Example words still open the gloss.
  if (summary && !target.closest('details[open]:not([data-verb-entry]) > summary b[lang|=es]')) return;
  const host = target.closest('[lang],[data-gloss]');
  if (!host?.matches('[lang|=es],[data-gloss]')) return;
  const {clientX:x,clientY:y} = event;
  const point = document.caretPositionFromPoint?.(x,y) || document.caretRangeFromPoint?.(x,y);
  const node = point?.offsetNode || point?.startContainer;
  if (node?.nodeType !== Node.TEXT_NODE || !host.contains(node)) return;
  // Corrections and verb endings are highlighted inside a word. Resolve the
  // complete token across inline nodes, while keeping table cells separate.
  const line = target.closest('td') || host;
  if (!line.contains(node)) return;
  const range = document.createRange();
  range.selectNodeContents(line);
  range.setEnd(node,point.offset ?? point.startOffset);
  const text = line.textContent;
  const token = tokenAt(text,range.toString().length);
  if (!token) return;
  const nodes = document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
  let offset = 0;
  for (let part=nodes.nextNode();part;part=nodes.nextNode()) {
    const end = offset + part.length;
    if (offset <= token.start && token.start < end) range.setStart(part,token.start-offset);
    if (token.end <= end) {
      range.setEnd(part,token.end-offset);
      break;
    }
    offset = end;
  }
  const rect = [...range.getClientRects()].find(r=>x>=r.left && x<=r.right && y>=r.top && y<=r.bottom);
  if (!rect) return;
  if (summary) event.preventDefault();
  const prefix=host.dataset.glossBefore || '';
  const suffix=host.dataset.glossAfter || '';
  return {word:token.word,rect,before:prefix+text.slice(0,token.start),after:text.slice(token.end)+suffix};
}

export function setupGloss(st,save) {
  let box;
  function close() {
    box?.remove();
    box = null;
  }
  function show(token,host) {
    pauseVoice();
    const {word,rect}=token;
    const panel = document.createElement('aside');
    box = panel;
    panel.className = 'word-gloss';
    panel.setAttribute('aria-label','Aide en français');
    panel.innerHTML = '<div><b lang="es"></b><button type="button" aria-label="Écouter"><svg width="21" height="21" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg></button><button type="button" aria-label="Fermer la définition">×</button></div><div role="status"></div>';
    panel.querySelector('b').textContent = word;
    const [play,exit] = panel.querySelectorAll('button');
    play.hidden = !hasVoice();
    play.onclick = () => { pauseVoice(); speak(word,st.settings.rate); };
    exit.onclick = close;
    const result = panel.querySelector('[role=status]');
    const lesson=wordRule(word);
    if(lesson && save && !host.closest('.rule-room')){
      const ref=ruleButton(st,save,lesson,'Voir la règle');
      ref.addEventListener('click',close,{capture:true});
      panel.append(ref);
    }
    function position() {
      const width = panel.offsetWidth, height = panel.offsetHeight;
      const left = Math.max(8, Math.min(innerWidth-width-8, (rect.left+rect.right-width)/2));
      const topOfCue=token.cueTop-height-6;
      const above=topOfCue>=8 ? topOfCue : rect.top-height-6;
      const top = token.reading && above>=8 ? above :
        rect.bottom+6+height < innerHeight ? rect.bottom+6 : Math.max(8,above);
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
    }
    function render(lines,hint) {
      result.replaceChildren();
      for (const line of lines) {
        const p = document.createElement('p');
        p.textContent = line;
        result.append(p);
      }
      const hints = hint && wordHints(hint);
      if (hints) {
        const origin = hints.querySelector('.word-origin');
        if (origin) {
          const row = document.createElement('span');
          row.className = 'word-hints';
          row.append(origin);
          result.append(row);
        }
        panel.querySelector('b').append(hints);
      }
    }
    function link(label,url) {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = label;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }
    const {lines,hint,card} = token.reading || (token.card
      ? {lines:[token.card.fr],hint:token.card,card:token.card}
      : readingGloss(token,st.notebook?.cards));
    const form=token.form || (hint.pos==='Verbe' && glossForms(word,hint.es)[0]);
    if(form){
      const table=verbButton(form.inf,{tense:form.tense==='gerund'?'pres':form.tense,person:form.person,onOpen:close});
      exit.before(table);
    }
    // A lookup only exposes the same reviewed sense as the sentence.
    if(card && save){
      if(!evidenceFor(st,card).shown || evidenceFor(st,card).incidental){
        observe(st,card,'shown');
        save();
        document.dispatchEvent(new Event('wordschange'));
      }
    }
    const missing = 'Pas de traduction vérifiée pour ce mot.';
    const contrast=hint.pos==='Verbe' && (hint.es==='llevar' ? 'Llegar = arriver.' :
      hint.es==='llegar' ? 'Llevar = porter, emporter.' : '');
    const meanings=contrast ? [...lines,contrast] : lines;
    render(meanings.length ? meanings : ['Recherche…'],lines.length && hint);
    if (panel.showPopover) panel.popover = 'manual';
    host.append(panel);
    panel.showPopover?.();
    position();
    if (!lines.length) dictionaryGloss(word).catch(()=>null).then(data => {
      if (box !== panel) return;
      render(data?.lines || [missing],data?.hint);
      if (data) {
        const footer = document.createElement('small');
        footer.append(link(data.credit,data.license),' · ',link('Source',data.source),' · ',link('Historique',data.history));
        result.append(footer);
      }
      position();
    });
  }
  document.addEventListener('click', event => {
    if (box?.contains(event.target)) return;
    close();
    const prompt=event.target.closest('button[data-prompt-term]');
    if(prompt?.revealTerm){
      const {es,reading,form}=prompt.revealTerm(st.notebook?.cards);
      const cueTop=prompt.parentElement.getBoundingClientRect().top;
      show({word:es,reading,form,rect:prompt.getBoundingClientRect(),cueTop},prompt.closest('dialog[open]') || document.body);
      return;
    }
    const term=event.target.closest('button[data-study-term]');
    const token = term?.meaning ? {card:term.meaning,word:term.meaning.es,rect:term.getBoundingClientRect()} : tappedWord(event);
    if (token) show(token,event.target.closest('dialog[open]') || document.body);
  });
  document.addEventListener('keydown',event => {
    if (box && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  },true);
  document.addEventListener('scroll',event => {
    if (!box?.contains(event.target)) close();
  },true);
  document.addEventListener('close',close,true);
  window.addEventListener('hashchange',close);
  window.addEventListener('resize',close);
}
