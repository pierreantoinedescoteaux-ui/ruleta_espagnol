// A skill is a decision in context. The authored IDs distinguish identical
// spellings (a person, a destination, a time, an infinitive). New situations
// use the same keys as existing lessons, including both conversation turns.
import { lessons } from './rule-data.js';
import { exchangeFor } from './grammar-use.js';
import { uniqueCards } from './catalog.js';

export const labels = {};
export const families = {};
const byItem = new Map();
function family(id, rows){
  for(const [key,label,targets={}] of rows){
    labels[key]=label;
    families[key]=id;
    for(const [lesson,keys] of Object.entries(targets)){
      for(const item of keys.split(' ')) byItem.set(lesson+'-'+item,key);
    }
  }
}
family('prep',[
  ['destination','A · destination',{lieux:'aller ecole'}],
  ['destination-al','Al · aller au…',{lieux:'parc rappel'}],
  ['location','En · être quelque part',{lieux:'etre maison'}],
  ['origin','De · point de départ',{lieux:'venir dialogo'}],
  ['origin-del','Del · sortir du…',{lieux:'cafe'}],
  ['personal-a','A · une personne précise',{lieux:'ana'}],
  ['route','Por · trajet',{para:'parque'}],
  ['cause','Por · cause',{para:'lluvia rappel'}],
  ['thanks','Gracias por',{para:'ayuda'}],
  ['purpose','Para · but',{para:'viaje salir'}],
  ['recipient','Para · destinataire',{para:'regalo cafe dialogo'}],
  ['payment','Por · prix',{para:'precio'}],
  ['deadline','Para · échéance',{para:'plazo'}],
  ['since','Desde · depuis quand ?',{temps:'janvier matin dialogo'}],
  ['until','Hasta · jusqu’à quand ?',{temps:'heures rappel'}],
  ['range','De… a… · intervalle',{temps:'lundi'}],
  ['duration','Desde hace · depuis combien de temps ?',{temps:'annee'}],
  ['ago','Hace · il y a combien de temps ?',{temps:'passe'}],
  ['appointment','A · à quelle heure ?'],
  ['pensar','Pensar en',{regime:'penser dialogo'}],
  ['sonar','Soñar con',{regime:'rever'}],
  ['depender','Depender de',{regime:'dependre rappel'}],
  ['contar','Contar con',{regime:'compter'}],
  ['verb-a','Empezar a · ayudar a',{regime:'commencer aider'}],
  ['company','Con · avec qui ?',{regime:'moi toi'}],
  ['ingredient','Con ou sin · avec ou sans ?'],
  ['transport','En · moyen de transport'],
  ['duration-during','Durante · pendant'],
  ['spatial','Entre ou sobre · position'],
  ['direction','Hacia ou hasta · direction ou limite'],
  ['noun-link','De ou del · lien entre deux noms'],
  ['distance','Cerca ou lejos de · proximité']
]);
family('det',[
  ['article','El ou la · genre',{articles:'jour probleme main photo dialogo'}],
  ['plural','Los ou las · pluriel',{articles:'pluriel'}],
  ['stressed','El agua · féminin devant a tonique',{articles:'eau rappel'}],
  ['indefinite','Un ou una · singulier'],
  ['indefinite-plural','Unos ou unas · pluriel'],
  ['clock','La una ou las dos · heure',{temps:'une huit'}],
  ['day','El ou los · jour ou habitude',{expressions:'jour rappel'}],
  ['possessive','Mi, tu, su · devant le nom',{possessifs:'mon ton son nos'}],
  ['demonstrative','Este ou ese · désigner',{accords:'este ce',articles:'cette'}],
  ['quantity','Cada ou todo · quantité',{accords:'jour tous semaines dialogo'}],
  ['agreement','Accord avec le nom',{accords:'meme propre rappel',articles:'froide'}],
  ['position','Gran ou grande · place de l’adjectif',{accords:'grand taille'}]
]);
family('pron',[
  ['subject','Él, ella · sujet'],
  ['object','Lo, la, los, las · objet direct',{objets:'valise billets cle dialogo'}],
  ['indirect','Le ou les · à qui ?',{objets:'message parents'}],
  ['double','Se lo, se la · deux pronoms',{objets:'donner envoyer rappel'}],
  ['pronoun-before','Pronom devant le verbe conjugué'],
  ['infinitive','Pronom et infinitif',{objets:'voir',futur:'avant fin'}],
  ['reflexive','Me, te, se · verbe pronominal',{reflexifs:'je tu elle nous elles infinitif dialogo rappel'}],
  ['gustar','Me gusta · à qui ça plaît ?',{gustar:'moi toi elle nous eux dialogo'}],
  ['mine','Mío, suyo · remplacer le nom',{possessifs:'mien sien dialogo rappel'}],
  ['after-prep','Mí ou ti · après une préposition',{possessifs:'moi toi'}],
  ['experience','¿Cómo te fue? · raconter une expérience',{reflexifs:'soir aller'}]
]);
family('verb',[
  ['gustar-number','Gusta ou gustan · accord',{gustar:'pluriel activite rappel'}],
  ['gustar-past','Gustó · expérience passée',{gustar:'hier'}],
  ['future','Ir a · futur proche',{futur:'je tu pluie nous amis infinitif dialogo rappel'}],
  ['habit','Soler · habitude',{auxiliaires:'je elle nous'}],
  ['obligation','Tener que ou hay que',{auxiliaires:'il-faut obligation dialogo rappel'}],
  ['haber','Haber + participe',{auxiliaires:'deja avoir'}],
  ['existence','Hay · existence',{auxiliaires:'chose'}],
  ['impersonal','Se · dire « on »',{impersonnel:'vivre dire manger aider accueil rappel'}],
  ['passive','Se vende ou se venden',{impersonnel:'velo livres maisons dialogo'}],
  ['desire','Tener ganas de',{expressions:'envie dialogo'}]
]);
family('link',[
  ['and','Y ou e · enchaîner deux sons',{liens:'et langue glace dialogo rappel'}],
  ['que','Que · relier deux idées',{liens:'que'}],
  ['more','Más de ou más que',{liens:'plus comparaison nombre'}],
  ['equal','Tan, tanto… como · égalité',{comparer:'aussi vite temps questions dialogo'}],
  ['compare','Comparer deux éléments',{comparer:'moins mieux pire accord rappel'}],
  ['negation','No, nada, nadie, nunca',{negation:'rien personne avant apres jamais dialogo'}],
  ['still','Ya no, todavía no, tampoco',{negation:'nonplus plus encore rappel'}]
]);
family('other',[
  ['mente','Former un adverbe en -mente'],
  ['idad','De -ité à -idad'],
  ['cion','De -tion à -ción'],
  ['en-ant-ante','De -ant à -ante'],
  ['en-ent-ente','De -ent à -ente'],
  ['trap-fr-large','Largo ou ancho'],
  ['trap-fr-subir','Subir ou sufrir'],
  ['trap-fr-vase','Vaso ou florero'],
  ['trap-fr-prouver','Probar en contexte'],
  ['trap-fr-entendre','Entendre ou comprendre'],
  ['trap-en-actual','Réel ou actuel'],
  ['question','Qué ou cuál · quelle chose ?',{questions:'quoi nom choix billets bus dialogo rappel'}],
  ['who','Quién · quelle personne ?',{questions:'personne ami proprietaire'}],
  ['sequence','Siguiente ou último · ordre',{expressions:'suivant dernier'}],
  ['expressions','Expressions courantes',{expressions:'bonjour attendre aie ah',liens:'seulement'}]
]);

export function decisionFor(lesson,item){
  if(Object.hasOwn(labels,item?.key))return item.key;
  return byItem.get(item?.id);
}

// The French cue fixes the intended reading. Keep the smallest decision
// visible in square brackets. A reply can vary while proving the same use.
export const contrasts=[];
function line(key,text,fr,others,why,replies=[]){
  const [,before,answer,after]=text.match(/^([^[]*)\[([^\]]+)\](.*)$/u);
  const es=before+answer+after;
  contrasts.push({key,es,fr,start:before.length,end:before.length+answer.length,
    choices:[answer,...others.split('|')],why,replies});
}

// These are short contrast exercises. A sentence alone cannot establish
// which source languages a learner already knows.
line('pronoun-before','El mapa, [lo guardo] aquí.','La carte, je la range ici.','guardo lo|guardolo','Devant le verbe conjugué, le pronom se détache.');
line('pronoun-before','Las entradas, [las compro] hoy.','Les billets, je les achète aujourd’hui.','compro las|comprolas','Avec compro, place las devant le verbe.');
line('mente','El equipo avanza [lentamente].','L’équipe avance lentement.','lentas|lentitud','Lenta + mente indique la manière.');
line('mente','El tren se detuvo [suavemente].','Le train s’est arrêté en douceur.','suavidad|suaves','Suave reste identique au féminin. Ajoute -mente.');
line('idad','Entreno en la [universidad].','Je m’entraîne à l’université.','université|universición','Université donne universidad.');
line('idad','Cruzar con [seguridad] es importante.','Traverser en sécurité est important.','segurité|seguración','Sécurité donne seguridad. Vérifie aussi le radical.');
line('cion','Ya pagué la [inscripción].','J’ai déjà payé l’inscription.','inscripta|inscribidad','Inscription devient inscripción, avec un accent sur le ó.');
line('cion','Acepto la [invitación].','J’accepte l’invitation.','invitidad|invita','Invitation devient invitación.');
line('en-ant-ante','El precio es [importante].','Le prix est important.','important|importancia','En anglais important, en espagnol importante.');
line('en-ant-ante','Es una tienda [elegante].','C’est une boutique élégante.','elegant|elegancia','Elegant donne elegante.');
line('en-ent-ente','Este autobús es [diferente].','Ce bus est différent.','different|diferencia','Different donne diferente, avec un seul f.');
line('en-ent-ente','Es un corredor [excelente].','C’est un excellent coureur.','excellent|excelencia','Excellent donne excelente, avec un seul l.');
line('trap-fr-large','El puente es muy [largo].','Le pont est très long.','ancho|alto','Largo indique la longueur. Ancho indique la largeur.');
line('trap-fr-large','Necesito un asiento más [ancho].','Il me faut un siège plus large.','largo|alto','Pour la largeur, emploie ancho.');
line('trap-fr-subir','Vamos a [subir] al segundo piso.','On va monter au deuxième étage.','sufrir|salir','Subir signifie monter.');
line('trap-fr-subir','No quiero [sufrir] otra lesión.','Je ne veux pas subir une autre blessure.','subir|bajar','Subir une blessure se dit sufrir una lesión.');
line('trap-fr-vase','Pongo las flores en el [florero].','Je mets les fleurs dans le vase.','vaso|plato','Pour les fleurs, on dit florero.');
line('trap-fr-vase','Tomo un [vaso] de leche.','Je bois un verre de lait.','florero|plato','Un vaso sert à boire.');
line('trap-fr-prouver','Quiero [probar] la sopa.','Je veux goûter la soupe.','demostrar|ver','Pour un plat, probar signifie goûter.');
line('trap-fr-prouver','Voy a [probar] esta bicicleta.','Je vais essayer ce vélo.','demostrar|creer','Probar peut aussi vouloir dire essayer.');
line('trap-fr-entendre','Desde aquí [oigo] la música.','D’ici, j’entends la musique.','entiendo|leo','Oír signifie entendre un son. Entender signifie comprendre.');
line('trap-fr-entendre','No [entiendo] la explicación escrita.','Je ne comprends pas l’explication écrite.','oigo|escucho','Entender signifie comprendre, même à l’écrit.');
line('trap-en-actual','¿Cuál es el precio [real]?','Quel est le prix réel ?','actual|diario','En anglais actual veut dire réel. En espagnol actual signifie actuel.');
line('trap-en-actual','Su entrenador [actual] vive en Cali.','Son entraîneur actuel vit à Cali.','real|anterior','Actual en espagnol veut dire actuel, comme current en anglais.');

// Keep gender, contraction, and the French preposition together. Avoid the
// trap of practising al in ten consecutive copies of one sentence.
for(const [noun,to,from] of [
  ['gimnasio','à la salle de sport','de la salle de sport'],
  ['estadio','au stade','du stade'],
  ['hotel','à l’hôtel','de l’hôtel']
]){
  line('destination-al','Voy [al] '+noun+'.','Je vais '+to+'.','a el|en el',
    'Pour aller à el '+noun+', réunis a et el en al.',['Yo voy al '+noun,'Me voy al '+noun]);
  line('location','Estoy [en] el '+noun+'.','Je suis '+to+'.','el|a',
    'Tu es déjà sur place. En indique le lieu, el accompagne '+noun+'.',['Yo estoy en el '+noun]);
  line('origin-del','Salgo [del] '+noun+'.','Je sors '+from+'.','de el|al',
    'Tu quittes el '+noun+'. La contraction de + el donne del.',['Yo salgo del '+noun]);
}
for(const [noun,to,from] of [
  ['farmacia','à la pharmacie','de la pharmacie'],
  ['biblioteca','à la bibliothèque','de la bibliothèque']
]){
  line('destination','Vamos [a la] '+noun+'.','Nous allons '+to+'.','al|en la',
    'Avec la '+noun+', garde a et la séparés. Seul a + el devient al.',['Nosotros vamos a la '+noun,'Nosotras vamos a la '+noun]);
  line('origin','Vengo [de] la '+noun+'.','Je viens '+from+'.','a|en',
    'La '+noun+' est ton point de départ. Garde de et la séparés.',['Yo vengo de la '+noun]);
}
line('article','Busco [el] hotel.','Je cherche l’hôtel.','en|la','L’hôtel est ce que tu cherches. Mets son article el.',['Yo busco el hotel']);
line('location','Trabajo [en] el hotel.','Je travaille à l’hôtel.','el|a','Le lieu du travail se construit avec en.',['Yo trabajo en el hotel']);
line('article','Veo [el] parque.','Je vois le parc.','en|al','Parque est un nom masculin et désigne un lieu. Ici, voir le parc ne demande pas a.',['Yo veo el parque']);
line('personal-a','Veo [a] mi hermana.','Je vois ma sœur.','en|de','Avec ver, ajoute a devant une personne précise. Le français ne met rien ici.',['Yo veo a mi hermana']);
line('personal-a','Busco [a] Juan.','Je cherche Juan.','al|en','Juan est une personne précise. Devant son prénom, emploie a sans article.',['Yo busco a Juan']);
line('personal-a','Espero [al] médico.','J’attends le médecin.','a el|el','Le médecin est une personne précise. Ici, le a personnel se combine avec el.',['Yo espero al médico']);
line('subject','Ella camina y [él] corre.','Elle marche et lui, il court.','en|ella','On oppose deux sujets. Le pronom él porte un accent.');
line('subject','Él canta y [ella] baila.','Il chante et elle danse.','la|le','Elle fait l’action de danser. Dis ella.');
line('object','¿La foto? [La] veo.','La photo ? Je la vois.','Le|Lo','La remplace la foto, objet direct féminin.',['La foto la veo','La veo']);
line('object','¿Los mapas? [Los] tengo.','Les cartes géographiques ? Je les ai.','Las|Les','Mapa est masculin en espagnol. Pour les remplacer, dis los.',['Los mapas los tengo','Los tengo']);
line('reflexive','Ana [se] levanta temprano.','Ana se lève tôt.','te|me','Ana fait l’action. Choisis se avec la troisième personne.');
line('indirect','[Les] escribo a mis amigas.','J’écris à mes amies.','Las|Le','On écrit à quelqu’un. Les reprend les destinataires au pluriel.',['Yo les escribo a mis amigas']);
line('double','¿El café? [Se lo] llevo a Ana.','Le café ? Je le lui apporte, à Ana.','Le lo|Lo se','Le devient se devant lo. Le destinataire vient en premier.',['Se lo llevo a Ana']);
line('plural','Busco [las] llaves.','Je cherche les clés.','los|la','Llaves est féminin pluriel. Devant ce nom, utilise las.',['Yo busco las llaves']);
line('plural','Necesito [los] mapas.','Il me faut les cartes géographiques.','las|el','Mapa est masculin. Au pluriel, choisis los.',['Yo necesito los mapas','Me hacen falta los mapas']);
line('article','¿Dónde está [la] bicicleta?','Où est le vélo ?','el|las','Le vélo se dit la bicicleta. Le genre change en espagnol.',['Dónde queda la bicicleta']);
line('stressed','[El] aula está vacía.','La salle de classe est vide.','La|Los','Le premier a de aula est tonique. Mets el juste devant ce nom féminin et garde vacía au féminin.');
line('agreement','El agua está [limpia].','L’eau est propre.','limpio|limpias','Agua reste féminin malgré el. L’adjectif prend donc le féminin singulier.');
line('indefinite','Necesito [un] mapa.','J’ai besoin d’une carte géographique.','una|el','Mapa se termine par a mais prend un au masculin.',['Yo necesito un mapa','Me hace falta un mapa']);
line('indefinite','Quiero [una] foto.','Je veux une photo.','un|la','Foto est féminin. Une première photo non précisée prend una.',['Yo quiero una foto']);
line('indefinite','Hay [un] problema.','Il y a un problème.','una|unos','Dis un problema, malgré la terminaison en a.');
line('indefinite','Busco [una] bicicleta.','Je cherche un vélo.','un|la','En espagnol, bicicleta est féminin. Tu cherches un vélo sans préciser lequel.',['Yo busco una bicicleta']);
line('indefinite-plural','Compré [unos] libros.','J’ai acheté quelques livres.','unas|un','Libros est masculin pluriel. Unos évoque ici quelques livres.',['Yo compré unos libros','Compré algunos libros']);
line('indefinite-plural','Necesito [unas] fotos.','Il me faut quelques photos.','unos|una','Fotos reste féminin au pluriel. Accorde unas.',['Yo necesito unas fotos','Necesito algunas fotos']);
line('possessive','Busco [mis] zapatos.','Je cherche mes chaussures.','mi|su','Mis prend le pluriel de zapatos. Le genre du nom ne change rien ici.',['Yo busco mis zapatos']);
line('possessive','Aquí está [mi] maleta.','Voici ma valise.','mis|tu','Mi accompagne un nom singulier, masculin ou féminin.',['Aquí tengo mi maleta']);
line('demonstrative','Quiero [estas] flores.','Je veux ces fleurs-ci.','esta|estos','Flores est féminin pluriel. Pour montrer ce qui est près de toi, choisis estas.',['Yo quiero estas flores']);
line('quantity','Entreno [cada] lunes.','Je m’entraîne chaque lundi.','todos|todas','Cada reste invariable et précède le jour au singulier.',['Entreno todos los lunes','Yo entreno cada lunes']);
line('day','Corro [los] domingos.','Je cours le dimanche, chaque semaine.','el|las','L’habitude prend le pluriel los domingos. El domingo désignerait un seul dimanche.',['Yo corro los domingos','Corro todos los domingos','Los domingos corro']);
line('day','Llegamos [el] martes.','Nous arrivons mardi.','los|en','Un mardi précis prend el, même si le français ne met pas d’article.',['El martes llegamos']);
line('clock','Es [la] una y cuarto.','Il est une heure et quart.','las|el','Avec une heure, garde le singulier es la una.');
line('clock','Son [las] tres y cuarto.','Il est trois heures et quart.','la|los','Horas est féminin pluriel. À trois heures, dis son las tres.');
line('clock','Son [las] cinco menos cuarto.','Il est cinq heures moins le quart.','los|la','Pour cinq heures, l’article reste las, même avec menos cuarto.');
line('clock','Nos vemos a [la] una.','On se voit à une heure.','las|el','Une seule heure. Après a, emploie la una.',['A la una nos vemos']);
line('appointment','Nos vemos [a] las seis.','On se voit à six heures.','en|al','Pour fixer une heure, utilise a et laisse las devant le nombre.',['A las seis nos vemos']);
line('since','Vivo en Cali [desde] enero.','J’habite à Cali depuis janvier.','durante|hasta','Enero est la date de départ. Desde hace introduirait une durée.',['Desde enero vivo en Cali','Yo vivo en Cali desde enero']);
line('duration','Corro desde [hace] tres meses.','Je cours depuis trois mois.','hasta|en','L’activité continue. Avec une durée, dis desde hace.',['Desde hace tres meses corro','Hace tres meses que corro']);
line('until','La tienda está abierta [hasta] las seis.','Le magasin est ouvert jusqu’à six heures.','desde|durante','Hasta indique la fin. Desde donnerait le début.');
line('duration-during','Descanso [durante] la pausa.','Je me repose pendant la pause.','desde|hasta','Durante situe le repos dans la pause. Hasta en ferait la limite.',['Durante la pausa descanso','Yo descanso durante la pausa']);
line('route','Camino [por] el centro.','Je me promène dans le centre-ville.','para|al','Por indique la zone que tu parcours. Al centro voudrait dire que tu t’y rends.',['Yo camino por el centro','Paseo por el centro']);
line('cause','No salimos [por] la lluvia.','Nous ne sortons pas à cause de la pluie.','para|sin','La pluie explique la décision. Pour cette cause, utilise por.',['Por la lluvia no salimos']);
line('purpose','Entreno [para] correr más rápido.','Je m’entraîne pour courir plus vite.','por|desde','Courir plus vite est le but de l’entraînement. Mets para devant l’infinitif.',['Yo entreno para correr más rápido','Para correr más rápido entreno']);
line('recipient','El café es [para] Ana.','Le café est destiné à Ana.','por|de','Ana est la destinataire. De Ana exprimerait la possession.');
line('thanks','Gracias [por] venir.','Merci d’être venu.','para|de','Malgré le de français, on remercie avec gracias por.');
line('transport','Voy [en] bus.','Je me déplace en bus.','al|el','En présente le moyen de transport. Al bus exprimerait la destination.',['Yo voy en bus','Me muevo en bus']);
line('ingredient','Quiero café [sin] azúcar.','Je veux du café sans sucre.','con|por','Sin marque l’absence de sucre. Con indiquerait le contraire.',['Yo quiero café sin azúcar','Quiero un café sin azúcar']);
line('ingredient','Quiero café [con] leche.','Je veux du café avec du lait.','sin|para','Le lait s’ajoute au café. Choisis con.',['Yo quiero café con leche','Quiero un café con leche']);
line('company','Viajo [con] mi hermana.','Je voyage avec ma sœur.','sin|para','Ma sœur voyage aussi. Con introduit la personne qui m’accompagne.',['Yo viajo con mi hermana']);
line('pensar','Pienso [en] el viaje.','Je pense au voyage.','al|el','En français on pense à, mais en espagnol on dit pensar en.',['Yo pienso en el viaje']);
line('sonar','Sueño [con] la playa.','Je rêve de la plage.','de|en','Pour évoquer le contenu de ton rêve, dis soñar con.',['Yo sueño con la playa']);
line('depender','Todo depende [del] clima.','Tout dépend du temps qu’il fait.','de el|al','Depender demande de. Avec el clima, de + el donne del.');
line('distance','Vivo cerca [del] parque.','J’habite près du parc.','de el|al','Cerca se construit avec de. Devant el parque, utilise del.',['Yo vivo cerca del parque']);
line('noun-link','Busco la entrada [del] hotel.','Je cherche l’entrée de l’hôtel.','de el|al','Pour préciser de quel hôtel il s’agit, réunis de et el en del.',['Yo busco la entrada del hotel']);
line('direction','Caminamos [hacia] el norte.','Nous marchons vers le nord.','desde|sin','Hacia donne une direction. Desde indiquerait le point de départ.',['Nosotros caminamos hacia el norte','Nosotras caminamos hacia el norte']);
line('direction','Corro [hasta] el puente.','Je cours jusqu’au pont.','desde|entre','Hasta marque la limite du parcours. Desde indiquerait le départ.',['Yo corro hasta el puente']);
line('spatial','Estoy [entre] Ana y Juan.','Je suis entre Ana et Juan.','sobre|sin','Entre situe la personne par rapport aux deux autres.',['Yo estoy entre Ana y Juan']);
line('spatial','El libro está [sobre] la mesa.','Le livre est sur la table.','entre|desde','Sobre situe le livre au-dessus de la table, ici posé dessus.',['El libro está encima de la mesa','El libro está en la mesa']);
line('future','Vamos [a] entrenar hoy.','Nous allons nous entraîner aujourd’hui.','en|de','Ici, a relie ir et l’action prévue. Le mot qui suit est un infinitif.',['Hoy vamos a entrenar','Nosotros vamos a entrenar hoy']);
line('obligation','Hay [que] comprar pan.','Il faut acheter du pain.','a|de','L’obligation générale se dit hay que suivi d’un infinitif.');
line('and','Hablo español [y] francés.','Je parle espagnol et français.','e|o','Devant le son f, garde y. Il devient e devant le son i.',['Yo hablo español y francés']);
line('and','Compro pan [e] higos.','J’achète du pain et des figues.','y|o','Le h de higos est muet. Juste avant le son i, y devient e.',['Yo compro pan e higos']);
line('negation','No necesito [nada].','Je n’ai besoin de rien.','nadie|algo','Après le verbe nié, nada signifie rien et nadie signifie personne.',['Yo no necesito nada']);
line('question','¿[Qué] hora es?','Quelle heure est-il ?','Quién|Cuánto','Pour demander l’heure, retiens ¿Qué hora es?');
line('who','¿Con [quién] corres?','Avec qui cours-tu ?','qué|cuándo','Pour demander quelle personne court avec toi, garde con avant quién.');

line('appointment','La carrera empieza [a] las ocho.','La course commence à huit heures.','en|por','Pour indiquer l’heure de départ, dis a las ocho.',['A las ocho empieza la carrera','La carrera comienza a las ocho']);
line('duration-during','Leo [durante] el viaje.','Je lis pendant le voyage.','desde|hasta','Durante présente le voyage comme la période où tu lis.',['Yo leo durante el viaje','Durante el viaje leo']);
line('transport','Viajamos [en] tren.','Nous voyageons en train.','el|al','Ici le train est le moyen de transport, donc en tren.',['Nosotros viajamos en tren','Nosotras viajamos en tren']);
line('distance','Estamos lejos [de] la estación.','Nous sommes loin de la gare.','del|a','Lejos se construit avec de. Garde la devant estación.',['Nosotros estamos lejos de la estación','Nosotras estamos lejos de la estación']);
line('noun-link','¿Dónde está la llave [de] la habitación?','Où est la clé de la chambre ?','del|en','De relie la clé à la chambre. Habitación est féminin, garde de la.');
line('payment','Pagué diez mil pesos [por] el almuerzo.','J’ai payé dix mille pesos pour le déjeuner.','para|en','Por marque ce que tu obtiens en échange du prix payé.',['Yo pagué diez mil pesos por el almuerzo','Por el almuerzo pagué diez mil pesos']);
line('deadline','Necesito la respuesta [para] mañana.','Il me faut la réponse pour demain.','por|desde','Avec para, demain est la date limite.',['Yo necesito la respuesta para mañana','Para mañana necesito la respuesta']);
line('contar','¿Puedo contar [con] Juan?','Je peux compter sur Juan ?','sobre|en','Contrairement au français, compter sur quelqu’un se dit contar con alguien.',['Yo puedo contar con Juan']);
line('range','Trabajo de martes [a] sábado.','Je travaille du mardi au samedi.','al|en','Pour un intervalle régulier de jours, emploie de… a… sans article.',['Yo trabajo de martes a sábado','De martes a sábado trabajo']);
line('ago','Salí [hace] una hora.','Je suis parti il y a une heure.','desde|hasta','Pour situer un départ passé, place hace devant le temps écoulé.',['Yo salí hace una hora','Hace una hora salí']);
line('gustar-past','Me [gustó] el concierto de ayer.','Le concert d’hier m’a plu.','gustaron|gusta','L’événement est terminé. El concierto est singulier, donc gustó.',['El concierto de ayer me gustó','A mí me gustó el concierto de ayer']);
line('existence','[Hay] dos bancos en la plaza.','Il y a deux bancs sur la place.','Son|Tiene','Hay annonce leur présence et reste invariable au pluriel.',['En la plaza hay dos bancos']);
line('que','Pienso [que] tienes razón.','Je pense que tu as raison.','en|de','Que introduit la proposition tienes razón. En introduirait ce à quoi tu penses.',['Yo pienso que tienes razón','Creo que tienes razón']);
line('desire','Tengo ganas [de] nadar.','J’ai envie de nager.','a|en','Devant l’infinitif, utilise le groupe tener ganas de.',['Yo tengo ganas de nadar','Me dan ganas de nadar']);

// Preserve the exact span of every authored prompt. Resolve the catalogue
// lazily so importing the scorer does not initialize the full app at startup.
let models,nouns;
const options=new Map();
// Only an authored contrast can establish a mistake such as "le lo"
// for "se lo" where a plain text diff would identify half the decision.
export function reviewedGap(es,{start,end}){
  if(!models)prepare();
  return options.get(es+'|'+start+'|'+end);
}
const lower=s=>s.normalize('NFC').toLowerCase();
function prepare(){
  models=new Map();
  function remember(es,key,start,end,choices){
    options.set(es+'|'+start+'|'+end,{key,choices});
    const rows=models.get(es.toLowerCase()) || [];
    rows.push({key,start,end});
    models.set(es.toLowerCase(),rows);
  }
  for(const lesson of lessons){
    if(lesson.type!=='usage' && lesson.id!=='para')continue;
    for(const item of [...lesson.items,exchangeFor(lesson)?.item,exchangeFor(lesson,'later')?.item]){
      const key=decisionFor(lesson,item);
      if(!key)continue;
      const start=item.prompt.indexOf('___');
      remember(item.es,key,start,start+item.answer.length,item.choices);
    }
  }
  for(const row of contrasts)remember(row.es,row.key,row.start,row.end,row.choices);
  // Only recognize reviewed noun heads, never infer gender from the suffix.
  nouns=new Set();
  for(const {es} of uniqueCards){
    const match=lower(es).match(/^(el|la|los|las|un|una) (\p{L}+)(?: |$)/u);
    if(!match || /^(?:poco|que|mismo|misma|más|menos|tres|una|dos|primero|último|cada|mejor)$/u.test(match[2]))continue;
    nouns.add(match[2]);
  }
  for(const word of 'llaves pasajes zapatos amigos amigas fotos parques mapas libros flores galletas padres hermanos lunes martes miércoles jueves viernes sábado domingo sábados domingos semanas meses años horas minutos aguas niñas niños empanadas tenis'.split(' '))nouns.add(word);
}

const place=/^(?:bogotá|medellín|cali|cartagena|bogota|colombia|méxico|canadá|barranquilla|casa|clase|parís|madrid)$/u;
const site=/^(?:parque|centro|hotel|mercado|escuela|casa|cine|oficina|trabajo|gimnasio|aeropuerto|estación|playa|plaza|tienda|hospital|aula|restaurante|baño|baños|estadio|supermercado|clase|fiesta|colegio|universidad|farmacia|biblioteca|bar|banco|museo|ciudad|cafetería|café|calle|barrio|piscina|puente|meta|montaña|costa|río|parada|puerto|frontera|pueblo|entrada|iglesia|terminal|isla|taller|bosque|pista|curso|carrera)$/u;
const person=/^(?:ana|juan|maría|pedro|sara|carlos|sofía|luis|amig[oa]s?|familia|mamá|papá|herman[oa]s?|padres|primos?|hij[oa]s?|niñ[oa]s?|compañer[oa]s?|abuel[oa]s?|médic[oa]s?|profe|profesor(?:a|es|as)?|clientes?|equipo|grupo|club)$/u;
const determinant=/^(?:el|la|los|las|un|una|unos|unas|mi|tu|su|mis|tus|sus|nuestr[oa]s?|est[ae]s?|es[ae]s?)$/u;
const number=/^(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\d{1,2})$/u;
const weekday=/^(?:lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)$/u;
const month=/^(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/u;
const infinitive=/^\p{L}{2,}(?:ar|er|ir|ír)(?:me|te|se|nos|la|lo|las|los|le|les)?$/u;
const go=/^(?:voy|vas|va|vamos|van|iba|iban|fuimos|ir|iremos|yendo|llego|llegas|llega|llegamos|llegan|llegué|llegar|viajo|viaja|viajamos|viajar|vuelvo|vuelve|vuelven|volvemos|volver|regreso|regresar|regresamos|camino|caminamos|corro|corremos)$/u;
const personal=/^(?:veo|ves|ve|vemos|ven|ver|vi|visito|visité|visitamos|visitar|busco|busca|buscar|conozco|conoces|conocer|conocí|espero|esperamos|esperar|ayudar|ayuda|ayudo|atiende|atiendo|invito|invitar|llamo|llamar)$/u;
const origin=/^(?:vengo|vienes|viene|venimos|vienen|venir|salgo|sales|sale|salimos|salen|salir|vuelvo|volvemos|vuelve|volver|regreso|regresamos|regresar)$/u;
const stressed=/^(?:agua|águila|alma|arma|área|aula|ala|acta|hambre|hacha|haba|hada|ave|ancla|arpa)$/u;
const objectVerb=/^(?:tengo|tienes|tiene|tenemos|tienen|veo|ves|vemos|vio|vi|compré|dejé|dejo|llevo|lleva|conozco|quiero|quieres|busco|buscas|encuentro|encontré|uso|necesito|hice|tomo|pido|entiendo|recuerdo|prefiero|escucho|llamé|visito|espero|invito|leo|traigo|perdí|guardo|puedo|voy)$/u;
function classify(prev,w,next,other,before){
  const head=determinant.test(next)?other:next;
  const isTime=/^(?:la|las)$/u.test(next) && number.test(other);
  if(/^(?:la|las|el|los|un|una|unos|unas|lo)$/u.test(w)){
    if((w==='la'||w==='las') && number.test(next) && /^(?:a|es|son|desde|hasta|de|entre|y)$/u.test(prev))return 'clock';
    if((w==='el'||w==='los') && weekday.test(next))return 'day';
    if(w==='el' && stressed.test(next))return 'stressed';
    if(w!=='el' && /^(?:lo|la|los|las)$/u.test(w) && objectVerb.test(next))return 'object';
    if(w==='lo' || !nouns.has(next) || /^(?:me|te|se|nos)$/u.test(prev))return;
    if(['la','las','los'].includes(w) && /^(?:yo|tú|ella|él|nosotros|ustedes|ellos|ellas|usted)$/u.test(prev))return;
    // Avoid ambiguous pairs like la firma (signature or signs it).
    if(w==='la' && /^(?:firma|llama|cuenta|ayuda|falta|cena|compra|muestra|marca|lleva|pasa|visita|prueba|carga|paga|busca|guarda|cambia|corta|cita|reserva|guía|camina|fecha|toma|escucha|mira)$/u.test(next) && !/^(?:en|a|de|por|para|hasta|desde|con|sin|es|está|esta|dónde)$/u.test(prev))return;
    if(w==='el'||w==='la')return 'article';
    if(w==='los'||w==='las')return 'plural';
    return w==='un'||w==='una'?'indefinite':'indefinite-plural';
  }
  if(w==='a'||w==='al'){
    if(w==='a' && (isTime || next==='qué' && other==='hora'))return 'appointment';
    if(w==='a' && weekday.test(next) && weekday.test(prev))return 'range';
    if(w==='a' && infinitive.test(next) && !site.test(next)){
      if(/^(?:voy|vas|va|vamos|van|iba|iban|ir)$/u.test(prev))return 'future';
      if(/^(?:empiezo|empieza|empezar|empezamos|ayuda|ayudar|ayudo)$/u.test(prev))return 'verb-a';
    }
    if(personal.test(prev) && person.test(head) && !(prev==='ayuda' && /^(?:la|tu|su|mi|ofrecer|prestar)$/u.test(before)))return 'personal-a';
    if(go.test(prev) && (place.test(next) || site.test(head)))return w==='al'?'destination-al':'destination';
  }
  if(w==='en'){
    if(/^(?:pienso|piensas|piensa|pensamos|piensan|pensar)$/u.test(prev))return 'pensar';
    if(/^(?:bus|metro|taxi|tren|carro|avión|bicicleta|moto|barco|auto)$/u.test(next))return 'transport';
    if(place.test(next) || site.test(head) || /^(?:estoy|estás|está|estamos|están|estar|vivo|vive|vives|vivimos|viven)$/u.test(prev) && determinant.test(next) && nouns.has(other))return 'location';
  }
  if(w==='de'||w==='del'){
    if(/^depend(?:o|e|es|en|emos|er)$/u.test(prev))return 'depender';
    if(prev==='ganas')return 'desire';
    if(prev==='cerca'||prev==='lejos')return 'distance';
    if(origin.test(prev) && (place.test(next)||site.test(head)) || /^(?:soy|somos|eres|son)$/u.test(prev) && place.test(next))return w==='del'?'origin-del':'origin';
    if(nouns.has(prev) && !['vez','lado','final','inicio','principio','frente'].includes(prev) && !(place.test(next) && other==='a') && (site.test(head)||person.test(head)||place.test(next)))return 'noun-link';
  }
  if(w==='por'){
    if(prev==='gracias')return 'thanks';
    if(/^(?:lluvia|frío|tráfico|tormenta|calor)$/u.test(head))return 'cause';
    if(/^(?:corro|paso|pasa|camino|caminamos|corremos|pasamos|pasar|caminar|correr)$/u.test(prev) && site.test(head))return 'route';
    if(/^(?:pesos|euros|dólares)$/u.test(prev))return 'payment';
  }
  if(w==='para'){
    if(weekday.test(head)||head==='mañana')return 'deadline';
    if(next==='quién' || prev && !/^(?:importante|difícil|interesante|fácil|mejor|peor|bueno|malo|útil)$/u.test(prev) && (person.test(head) || /^(?:mí|ti|ella|él|ellos|ellas|nosotros|nosotras|usted|ustedes)$/u.test(next)))return 'recipient';
    if(infinitive.test(next) && !/^(?:lugar|hogar|bar|taller|mujer|ayer|primer|sur|mar)$/u.test(next))return 'purpose';
  }
  if(w==='desde' && (month.test(next)||weekday.test(head)||isTime||/^(?:ayer|hoy|anoche|entonces|enero|siempre|infancia)$/u.test(head)))return 'since';
  if(w==='hasta' && (isTime || month.test(next)||weekday.test(head)||/^(?:ayer|hoy|mañana|ahora)$/u.test(next)))return 'until';
  if(w==='hace' && /^(?:horas?|días?|semanas?|mes(?:es)?|años?|minutos?)$/u.test(other))return prev==='desde'?'duration':'ago';
  if(w==='durante' && next)return 'duration-during';
  if(w==='con'||w==='sin'){
    if(w==='con' && /^(?:sueño|sueña|sueñas|soñar|soñamos)$/u.test(prev))return 'sonar';
    if(w==='con' && /^(?:cuento|cuenta|cuentas|contamos|contar)$/u.test(prev))return 'contar';
    if(/^(?:hielo|leche|azúcar|gas|carne|queso|pollo|tomate|limón|sal|alcohol|cebolla|café|agua)$/u.test(head))return 'ingredient';
    if(w==='con' && person.test(head))return 'company';
  }
  if(w==='contigo'||w==='conmigo')return 'company';
  if((w==='hasta'||w==='hacia') && site.test(head))return 'direction';
  if(w==='sobre' && /^(?:mesa|cama|suelo|piso|silla)$/u.test(head) || w==='entre' && (site.test(head)||person.test(head)))return 'spatial';
  if(/^(?:mis?|tus?|sus?|nuestr[oa]s?)$/u.test(w) && (nouns.has(next)||person.test(next)||site.test(next)))return 'possessive';
  if(/^(?:est[ea]s?|es[ea]s?)$/u.test(w) && (nouns.has(next)||stressed.test(next)))return 'demonstrative';
  if(w==='cada' && next && next!=='cuánto' || /^tod[oa]s?$/u.test(w) && determinant.test(next))return 'quantity';
  if(/^mism[oa]s?$/u.test(w) && determinant.test(prev))return 'agreement';
  if(/^(?:mí|ti)$/u.test(w) && /^(?:para|de|a|en|por|sin)$/u.test(prev))return 'after-prep';
  if(/^(?:mío|mía|míos|mías|suyo|suyos|suya|suyas)$/u.test(w) && /^(?:es|son|el|la|los|las)$/u.test(prev))return 'mine';
  if(/^(?:me|te|se|le|les|nos)$/u.test(w)){
    if(/^gust(?:a|an|ó|aron|aría|arían)$/u.test(next))return 'gustar';
    // Match the subject as well. Me quedo and me queda are different.
    const endings=next.match(/^(?:levant|duch|bañ|lav|despiert|qued|acuest|vist|llam)(o|as|a|amos|an|é|aste|ó|aron)$/u);
    if(endings && ({me:['o','é'],te:['as','aste'],se:['a','an','ó','aron'],nos:['amos']})[w]?.includes(endings[1]))return 'reflexive';
    if(w==='se' && /^(?:lo|la|los|las)$/u.test(next) && other)return 'double';
    if(w==='se' && /^(?:vive|duerme|trabaja)$/u.test(next))return 'impersonal';
    if((w==='le'||w==='les') && /^(?:escrib[oe]|digo|dice|cuento|cuenta|mando|manda|envío|envía|doy|da)$/u.test(next))return 'indirect';
  }
  if(/^(?:gusta|gustan|gustó|gustaron)$/u.test(w) && /^(?:me|te|le|les|nos)$/u.test(prev))return w.endsWith('ó')||w==='gustaron'?'gustar-past':'gustar-number';
  if(w==='hay' && next && next!=='que')return 'existence';
  if(w==='que' && /^(?:hay|tengo|tienes|tiene|tenemos|tienen|tener)$/u.test(prev) && infinitive.test(next))return 'obligation';
  if(w==='que' && /^(?:creo|digo|pienso|sé|parece|dice|dicen)$/u.test(prev))return 'que';
  if(/^(?:suelo|sueles|suele|solemos|suelen)$/u.test(w) && infinitive.test(next))return 'habit';
  if(w==='y'||w==='e')return prev && next && !number.test(prev) && !number.test(next)?'and':undefined;
  if(w==='no' && (prev==='ya'||prev==='todavía') || w==='tampoco')return 'still';
  if(/^(?:nadie|nada|nunca)$/u.test(w) && (prev==='no'||before==='no'||!prev && next))return 'negation';
  if(w==='quién'||w==='quiénes')return 'who';
  if(w==='qué' && !['por','para'].includes(prev)||w==='cuál'||w==='cuáles')return 'question';
}

// Operate on reviewed model text only. Leave unknown or isolated tokens
// unassigned. Never normalize the source string before slicing JS offsets.
export function decisions(es){
  if(typeof es!=='string' || !es || es.length>1200 || es.includes('___'))return [];
  const words=[...es.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
  if(words.length<2)return [];
  if(!models)prepare();
  const found=(models.get(es.toLowerCase()) || []).map(row=>({...row}));
  const token=words.map(m=>lower(m[0]));
  const joined=words.map((m,i)=>i>0 && /^\s+$/u.test(es.slice(words[i-1].index+words[i-1][0].length,m.index)));
  for(let i=0;i<words.length;i++){
    const start=words[i].index,end=start+words[i][0].length;
    if(found.some(d=>start<d.end && end>d.start))continue;
    const key=classify(joined[i]?token[i-1]:'',token[i],joined[i+1]?token[i+1]:'',
      joined[i+1] && joined[i+2]?token[i+2]:'',joined[i] && joined[i-1]?token[i-2]:'');
    if(key)found.push({key,start,end});
  }
  return found.sort((a,b)=>a.start-b.start);
}
