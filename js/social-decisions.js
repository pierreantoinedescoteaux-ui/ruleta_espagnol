// Short encounters in Cali. The two opening meanings travel with their own
// replies when the lesson prioritises one of them. Later turns can ask the
// learner to recover a detail that was given *before* a change of plan.
import {book,pair,step} from './decisions.js';
import {line as l,grammar as g} from './exchange.js';

const why=(line,...note)=>({...line,note});
const remember=turn=>({...turn,recallFact:true});

// Describing someone. Distinguish a lasting feature from a temporary state,
// and check which person a detail belongs to before acting on it.
const person='theme-50';
const height=pair(person,[
  ['es alto','il est grand de taille',why(l('Es alto.','Il est grand.','Él es alto.','Es bastante alto.','Es muy alto.','Alto.'),
    'Pourquoi « alto » ?','Pour la taille d’une personne, grand se dit alto. Grande peut évoquer l’âge ou la carrure.'),
    l('Veo a dos altos.','J’en vois deux de grande taille.')],
  ['es bajo','il est petit de taille',l('Es bajo.','Il est petit.','Él es bajo.','Es bajito.','Es de baja estatura.','Bajo.','Bajito.'),
    l('Hay dos bajitos.','Il y en a deux de petite taille.')]
]);
const colour=step(
  l('{reaction} ¿De qué color es su camiseta?','{reaction} Son t-shirt est de quelle couleur ?'),
  'Précise si son t-shirt est jaune ou bleu.',g('ser',2),
  [l('Es amarilla.','Il est jaune.','Amarilla.','La camiseta es amarilla.','Tiene una camiseta amarilla.','Lleva una camiseta amarilla.','De color amarillo.'),
   l('Es azul.','Il est bleu.','Azul.','La camiseta es azul.','Lleva una camiseta azul.','Tiene una camiseta azul.')],
  [l('¡Ya lo vi! El de amarillo.','Je l’ai vu ! Celui en jaune.'),l('El de azul nos está saludando.','Celui en bleu nous fait signe.')]);
const accessories=pair(person,[
  ['la gorra','la casquette',l('Es el de la gorra.','C’est celui à la casquette.','El de la gorra.','El de gorra.','El que lleva gorra.','Tiene una gorra.','Lleva una gorra.','Es el de gorra.','El que tiene gorra.','El que tiene la gorra.'),
    l('El de la gorra ya me vio.','Celui à la casquette m’a vu.')],
  ['las gafas','les lunettes',l('Es el de las gafas.','C’est celui à lunettes.','El de las gafas.','El de gafas.','El que lleva gafas.','El que tiene gafas.','El que tiene las gafas.','Tiene gafas.','Lleva gafas.','Es el de gafas.','El de los lentes.'),
    l('El de las gafas viene para acá.','Celui à lunettes vient par ici.')]
]);
const greet=step(
  l('{reaction} ¿Me lo presentas?','{reaction} Tu me le présentes ?'),
  'Présente-le comme ton frère ou ton ami.',g('ser',2),
  [l('Claro, es mi hermano.','Bien sûr, c’est mon frère.','Es mi hermano.','Te presento a mi hermano.','Él es mi hermano.','Sí, es mi hermano.'),
   l('Sí, es un amigo mío.','Oui, c’est un ami à moi.','Es mi amigo.','Es un amigo.','Es un amigo mío.','Te presento a mi amigo.','Él es mi amigo.')],
  [l('Ahora veo que se parecen.','Maintenant je vois que vous vous ressemblez.'),l('¡Por fin conozco a tu amigo!','Je fais enfin la connaissance de ton ami !')]);
const hair=pair(person,[
  ['liso','lisse',l('Tiene el pelo liso.','Il a les cheveux lisses.','El pelo liso.','Liso.','Es liso.','Tiene el cabello liso.','Lo tiene liso.'),
   l('Listo, sin rizos.','Compris, sans boucles.')],
  ['rizado','bouclé',why(l('Tiene el pelo rizado.','Il a les cheveux bouclés.','El pelo rizado.','Rizado.','Es rizado.','Tiene el cabello rizado.','Tiene el pelo crespo.','Lo tiene rizado.'),
    'Pourquoi « el pelo » ?','Pour la chevelure, l’espagnol emploie souvent le singulier. El pelo rizado se traduit par « les cheveux bouclés ».'),
   l('Le voy a dibujar unos rizos.','Je vais lui dessiner des boucles.')]
]);
const portrait=step(
  l('{reaction} ¿Y los ojos?','{reaction} Et les yeux ?'),
  'Précise s’il a les yeux clairs ou foncés.',g('tener',2),
  [l('Tiene los ojos claros.','Il a les yeux clairs.','Los ojos claros.','Claros.','Son claros.','Tiene ojos claros.','Los tiene claros.'),
   l('Tiene los ojos oscuros.','Il a les yeux foncés.','Los ojos oscuros.','Oscuros.','Son oscuros.','Tiene ojos oscuros.','Los tiene oscuros.')],
  [l('Los dejo claros.','Je les laisse clairs.'),l('Voy a usar un color oscuro.','Je vais utiliser une couleur foncée.')]);
const finishPortrait=step(
  l('Ya casi termino el dibujo. ¿Le pongo algo más?','J’ai presque fini le dessin. Je lui ajoute quelque chose ?'),
  'Demande un grand sourire ou garde le dessin tel quel.',g('querer',0),
  [l('Quiero una sonrisa grande.','Je veux un grand sourire.','Una gran sonrisa.','Una sonrisa grande.','Ponle una sonrisa grande.','Una sonrisa.'),
   l('Así está bien.','C’est bien comme ça.','No, así está bien.','Déjalo así.','Está bien así.','No, gracias.')],
  [l('¡Ahora sí parece feliz!','Là, il a vraiment l’air heureux !'),l('Listo, ya puedes llevarte el dibujo.','Voilà, tu peux emporter le dessin.')]);
const state=pair(person,[
  ['cansado','fatigué',l('Está cansado.','Il est fatigué.','Se ve cansado.','Parece cansado.','Cansado.','Está muy cansado.'),
   l('Lleva todo el día aquí.','Il est là depuis le début de la journée.')],
  ['nervioso','nerveux',why(l('Está nervioso.','Il est nerveux.','Se ve nervioso.','Parece nervioso.','Nervioso.','Está un poco nervioso.'),
   'Pourquoi « está » ?','Está nervioso décrit son état du moment. Es nervioso décrit plutôt son tempérament.'),
   l('Es su primera carrera.','C’est sa première course.')]
]);
const help=step(
  l('{reaction} ¿Qué podemos hacer por él?','{reaction} Qu’est-ce qu’on peut faire pour lui ?'),
  'Suggère de lui apporter de l’eau ou de lui laisser un moment.',g('poder',3),
  [l('Podemos llevarle agua.','On peut lui apporter de l’eau.','Llevémosle agua.','Vamos a llevarle agua.','Le podemos llevar agua.','Podemos darle agua.'),
   l('Podemos darle un momento.','On peut lui laisser un moment.','Démosle un momento.','Vamos a darle un momento.','Dejémoslo tranquilo.','Hay que darle un momento.')],
  [l('Tengo una botella en el bolso.','J’ai une bouteille dans mon sac.'),l('Dejemos que respire.','Laissons-le souffler.')]);
const checkIn=step(
  l('El grupo ya se va. ¿Quién se queda con él?','Le groupe s’en va déjà. Qui reste avec lui ?'),
  'Propose de rester avec lui ou demande à ton amie de rester.',g('quedar',0),
  [l('Yo me quedo con él.','Je reste avec lui.','Me quedo con él.','Yo me quedo.','Me quedo yo.','Yo.'),
   l('¿Te quedas tú con él?','Tu restes avec lui ?','¿Te puedes quedar con él?','¿Puedes quedarte con él?','¿Te quedas tú?','¿Tú puedes?','Tú.')],
  [l('Gracias, te espero con los demás.','Merci, je t’attends avec les autres.'),l('Claro, me quedo yo.','Bien sûr, je reste.')]);
const moustache=pair(person,[
  ['la barba','la barbe',l('Lo puedes reconocer por la barba.','Tu peux le reconnaître à sa barbe.','Por la barba.','Es el de la barba.','El de la barba.','El de barba.','Tiene barba.','El que tiene barba.','Lleva barba.'),
    l('El de la barba está en la primera foto.','Celui qui a une barbe est sur la première photo.')],
  ['el bigote','la moustache',l('Lo puedes reconocer por el bigote.','Tu peux le reconnaître à sa moustache.','Por el bigote.','Es el del bigote.','El del bigote.','El de bigote.','Tiene bigote.','El que tiene bigote.','Lleva bigote.'),
    l('El del bigote está en la segunda foto.','Celui qui a une moustache est sur la deuxième photo.')]
]);
const consent=step(
  l('{reaction} {name} solo quiere la foto para él. ¿Cómo se la mando?','{reaction} {name} veut la photo juste pour lui. Comment je la lui envoie ?'),
  'Retiens sa demande. Propose un message privé ou un courriel.',g('poder',1),
  [l('Puedes mandársela por privado.','Tu peux la lui envoyer en privé.','Por privado.','En un mensaje privado.','Por mensaje privado.','Mándasela por privado.'),
   l('Puedes enviársela por correo.','Tu peux la lui envoyer par courriel.','Por correo.','Por correo electrónico.','Mándasela por correo.','Envíala por correo.')],
  [l('Ya abrí el chat con él.','J’ai ouvert la discussion avec lui.'),l('Tengo su correo por aquí.','J’ai son adresse quelque part.')]);
const resolution=step(
  l('¿Le mando la foto original? Pesa bastante.','Je lui envoie l’original ? La photo est assez lourde.'),
  'Choisis l’original ou une version plus légère.',g('ser',2),
  [l('Sí, la original es mejor.','Oui, l’original est mieux.','La original.','Sí, la original.','Sí.','Mándale la original.','Mejor la original.'),
   l('Mejor una versión más ligera.','Plutôt une version plus légère.','Una más ligera.','Una más liviana.','Una versión más ligera.','Mejor una más pequeña.')],
  [l('Entonces va la original.','Alors je garde toute la qualité.'),l('Voy a reducir el tamaño.','Je vais réduire la taille.')]);
const privacy=remember(step(
  l('¿Y si también la subo al grupo?','Et si je la mettais aussi dans le groupe ?'),
  'Rappelle ce qu’il a demandé ou propose de lui demander d’abord.',g('querer',2),
  [l('Solo la quiere para él.','Il la veut juste pour lui.','No, solo la quiere para él.','No, es solo para él.','Solo para él.','La quiere solo para él.','No, solo para él.'),
   l('Primero hay que preguntarle.','Il faut d’abord lui demander.','Pregúntale primero.','Hay que preguntarle primero.','Mejor pregúntale.','Primero pregúntale.')],
  [l('Tienes razón. No la voy a subir.','Tu as raison. Je ne la publierai pas.'),l('Acaba de decirme que prefiere que no.','Il vient de me dire qu’il préfère éviter.')]));
const substitute=step(
  l('Nos piden un recuerdo para el grupo. ¿Qué mandamos?','On nous demande un souvenir pour le groupe. Qu’est-ce qu’on envoie ?'),
  'Propose une photo du paysage ou un dessin.',g('mandar',3),
  [l('Mandamos una foto del paisaje.','On envoie une photo du paysage.','Una foto del paisaje.','Una del paisaje.','El paisaje.','Una foto sin gente.'),
   l('Mandamos un dibujo.','On envoie un dessin.','Un dibujo.','Podemos mandar un dibujo.','Un dibujo del lugar.')],
  [l('Tengo una del río.','J’en ai une de la rivière.'),l('Voy a dibujar el puente.','Je vais dessiner le pont.')]);
const roles=pair(person,[
  ['responsable','responsable',l('Es muy responsable.','Il est très responsable.','Es responsable.','Responsable.','Es una persona muy responsable.'),
    l('Entonces puede coordinar la salida.','Il peut donc coordonner la sortie.')],
  ['divertido','amusant',l('Es muy divertido.','Il est très drôle.','Es divertido.','Divertido.','Es muy gracioso.','Es gracioso.'),
    l('Entonces puede animar al grupo.','Alors il peut mettre de l’ambiance.')]
]);
const welcome=step(
  l('{reaction} {name} llega {hour}. ¿Quién recibe a la gente mientras tanto?','{reaction} {name} arrive {hour}. En attendant, qui accueille les gens ?'),
  'Retiens son heure d’arrivée. Propose de les accueillir ou demande à ton ami de le faire.',g('recibir',0),
  [l('Yo los recibo.','Je les accueille.','Los recibo yo.','Los recibo.','Yo puedo recibirlos.','Yo.'),
   l('¿Puedes recibirlos tú?','Tu peux les accueillir, toi ?','¿Los recibes tú?','¿Puedes recibirlos?','¿Los puedes recibir tú?','Tú.')],
  [l('Te paso la lista.','Je te passe la liste.'),l('Sí, yo me encargo.','Oui, je m’en charge.')]);
const sign=step(
  l('¿Cómo van a reconocer a la persona que los recibe?','Comment vont-ils reconnaître la personne qui les accueille ?'),
  'Propose une casquette verte ou une pancarte.',g('poder',2),
  [l('Puede llevar una gorra verde.','Elle peut porter une casquette verte.','Una gorra verde.','Con una gorra verde.','Que lleve una gorra verde.'),
   l('Puede llevar un cartel.','Elle peut porter une pancarte.','Un cartel.','Con un cartel.','Un letrero.','Con un letrero.')],
  [l('Tengo una verde.','J’en ai une verte.'),l('Escribo el nombre del grupo.','J’écris le nom du groupe.')]);
const correctArrival=remember(step(
  l('Me preguntan si {name} llega {late}.','On me demande si {name} arrive {late}.'),
  'Rectifie l’heure d’arrivée ou demande confirmation de la bonne heure.',g('llegar',2),
  [l('Llega {hour}.','Il arrive {hour}.','No, {hour}.','{hour}.','{name} llega {hour}.'),
   l('¿No llegaba {hour}?','Il ne devait pas arriver {hour} ?','¿No era {hour}?','¿No iba a llegar {hour}?','¿No llega {hour}?')],
  [l('Gracias, corrijo la hora.','Merci, je corrige l’heure.'),l('Ya confirmé. Tienes razón.','J’ai vérifié, tu as raison.')]));
// In a correction, “No, llega…” and “No llega…” assert opposite facts.
// Keep the second one for comparison, along with ambiguous speech guesses.
correctArrival.ambiguous=/^no\s+(?:llega|llegaba|era|iba)\b(?!.*\?)/iu;
const handoff=step(
  l('Ya son {hourNow}. Ahí está. ¿Le presento al grupo o le explico el recorrido primero?','Il est {hourNow}. Le voilà. Je lui présente le groupe ou je lui explique d’abord le parcours ?'),
  'Commence par le groupe ou le parcours.',g('ser',2),
  [l('Es mejor presentarle al grupo.','Il vaut mieux lui présenter le groupe.','El grupo primero.','Primero el grupo.','Preséntale al grupo.','El grupo.'),
   l('Es mejor explicarle el recorrido.','Il vaut mieux lui expliquer le parcours.','El recorrido.','El recorrido primero.','Primero el recorrido.','Explícale el recorrido.')],
  [l('¡Vengan a conocer a {name}!','Venez faire la connaissance de {name} !'),l('Voy a sacar el mapa.','Je vais sortir la carte.')]);
const people=book(person,[
  {name:l('Luis','Luis'),place:l('en la entrada','à l’entrée'),hourNow:l('las ocho','huit heures'),hour:l('a las ocho','à huit heures'),late:l('a las nueve','à neuf heures')},
  {name:l('Diego','Diego'),place:l('en el parque','au parc'),hourNow:l('las nueve','neuf heures'),hour:l('a las nueve','à neuf heures'),late:l('a las diez','à dix heures')},
  {name:l('Andrés','Andrés'),place:l('en el puente','sur le pont'),hourNow:l('las siete','sept heures'),hour:l('a las siete','à sept heures'),late:l('a las ocho','à huit heures')}
],[
  ['height','Repérer le guide dans la foule',1,height,[
    l('Estoy {place}. ¿Cómo es el guía?','Je suis {place}. Comment est le guide ?'),
    l('Hay mucha gente {place}. ¿De qué estatura es {name}, el guía?','Il y a du monde {place}. Quelle taille fait {name}, le guide ?')],
    'Dis s’il est grand ou petit de taille.',g('ser',2),colour],
  ['friend','Présenter un proche au groupe',1,accessories,[
    l('Veo a dos hombres {place}. ¿Cuál es {name}?','Je vois deux hommes {place}. Lequel est {name} ?'),
    l('Los dos nos saludan. ¿Quién es {name}?','Les deux nous font signe. Qui est {name} ?')],
    'Désigne celui à la casquette ou celui à lunettes.',g('ser',2),greet],
  ['portrait','Guider un portrait au crayon',2,hair,
    l('Voy a dibujar a {name}. ¿Cómo tiene el pelo?','Je vais dessiner {name}. Comment sont ses cheveux ?'),
    'Il a les cheveux lisses ou bouclés.',g('tener',2),portrait,finishPortrait],
  ['runner','Aider un coureur avant le départ',2,state,
    l('{name} está muy callado. ¿Cómo lo ves?','{name} ne dit presque rien. Comment tu le trouves ?'),
    'Il est fatigué ou nerveux.',g('estar',2),help,checkIn],
  ['privacy','Respecter une demande de discrétion',3,moustache,
    l('Tengo dos fotos de la carrera. ¿Cómo reconozco a {name}?','J’ai deux photos de la course. Comment je reconnais {name} ?'),
    'Dis qu’on le reconnaît à sa barbe ou à sa moustache.',g('poder',1),consent,resolution,privacy,substitute],
  ['reception','Choisir qui accueille les nouveaux',3,roles,
    l('Necesitamos ayuda para la salida. ¿Cómo es {name}?','On a besoin d’aide pour la sortie. Comment est {name} ?'),
    'Dis qu’il est responsable ou qu’il est drôle.',g('ser',2),welcome,sign,correctArrival,handoff]
]);


// Meeting people. An invitation can be turned down without ending the
// conversation. A later rehearsal gives the learner a new role as host.
const cali='theme-30';
const fromHere=pair(cali,[
  ['soy de aquí','je suis d’ici',l('Soy de aquí.','Je suis d’ici.','Sí, soy de aquí.','Soy de Cali.','De aquí.','Soy de acá.','Sí, soy de Cali.'),
   l('Entonces tú me puedes recomendar un plan.','Alors tu peux me conseiller une sortie.')],
  ['es mi primera vez','c’est ma première fois',l('Es mi primera vez en Cali.','C’est ma première fois à Cali.','Es mi primera vez.','Es la primera vez que vengo.','Es la primera vez.','No, es mi primera vez.','Vengo por primera vez.'),
   l('¡Bienvenido a Cali!','Bienvenue à Cali !')]
]);
const stroll=step(
  l('{reaction} ¿Qué hacemos después?','{reaction} Qu’est-ce qu’on fait après ?'),
  'Propose une balade au bord de la rivière ou une sortie salsa.',g('ir',3),
  [l('Vamos a caminar por el río.','Allons marcher au bord de la rivière.','Vamos al río.','Caminemos por el río.','Una vuelta por el río.','A caminar por el río.','Podemos caminar por el río.'),
   l('Vamos a bailar salsa.','Allons danser la salsa.','Bailemos salsa.','A bailar salsa.','¿Bailamos salsa?','Podemos ir a bailar salsa.')],
  [l('El Bulevar del Río queda cerca.','Le Bulevar del Río est tout près.'),l('Conozco un lugar con música en vivo.','Je connais un endroit avec de la musique en direct.')]);
const invitation=pair(cali,[
  ['me encantaría','ça me ferait très plaisir',l('Sí, me encantaría.','Oui, avec grand plaisir.','Me encantaría.','Claro, me encantaría.','Sí, claro.','Sí, con mucho gusto.','¡De una!','Sí.'),
    l('¡Qué bien! Vamos los dos.','Super ! On y va tous les deux.')],
  ['prefiero que seamos amigos','je préfère qu’on reste amis',why(l('Prefiero que seamos amigos.','Je préfère qu’on reste amis.','Mejor como amigos.','Prefiero que seamos solo amigos.','Mejor seamos amigos.','Solo como amigos.','Solo quiero que seamos amigos.'),
    'Pourquoi « seamos » ?','Quand tu exprimes un souhait pour vous deux, prefiero que appelle le subjonctif. On dit prefiero que seamos amigos.'),
    l('Claro, como amigos. Invitemos al grupo.','Bien sûr, en amis. Invitons le groupe.')]
]);
const snack=step(
  l('{reaction} ¿Dónde nos vemos mañana?','{reaction} On se voit où demain ?'),
  'Propose le café ou la place du quartier.',g('ver',3),
  [l('Nos vemos en el café.','On se voit au café.','En el café.','En la cafetería.','En un café.'),
   l('Nos vemos en la plaza del barrio.','On se voit sur la place du quartier.','En la plaza.','En la plaza del barrio.','La plaza del barrio.')],
  [l('Ahí sirven un café muy rico.','On y sert un excellent café.'),l('Hay música en la plaza.','Il y a de la musique sur la place.')]);
const boundary=step(
  l('¿Te escribo por la noche para confirmar?','Je t’écris ce soir pour confirmer ?'),
  'Accepte un message ce soir ou propose de confirmer demain.',g('confirmar',3),
  [l('Sí, escríbeme esta noche.','Oui, écris-moi ce soir.','Sí.','Sí, claro.','Esta noche.','Escríbeme esta noche.','Sí, por favor.'),
   l('Mejor confirmamos mañana.','On confirme plutôt demain.','Mejor mañana.','Mañana.','Confirmamos mañana.','Prefiero que confirmemos mañana.')],
  [l('Listo, te escribo más tarde.','Ça marche, je t’écris plus tard.'),l('Bueno, hablamos mañana.','D’accord, on se parle demain.')]);
const curious=pair(cali,[
  ['¿Vienes seguido?','Tu viens souvent ?',l('¿Vienes seguido?','Tu viens souvent ?','¿Vienes mucho por aquí?','¿Vienes a menudo?','¿Vienes aquí a menudo?','¿Vienes a menudo por aquí?','¿Vienes seguido por aquí?','¿Vienes con frecuencia?','¿Vienes seguido acá?'),
    l('Sí, todos los jueves.','Oui, tous les jeudis.')],
  ['¿Qué te gusta hacer?','Qu’est-ce que tu aimes faire ?',l('¿Qué te gusta hacer?','Qu’est-ce que tu aimes faire ?','¿Y a ti qué te gusta hacer?','¿Qué te gusta hacer en tu tiempo libre?','¿Qué te gusta hacer a ti?'),
    l('Me gusta tocar el piano.','J’aime jouer du piano.')]
]);
const host=step(
  l('{reaction} Mañana traigo a mi hermana {guest} al ensayo. ¿Quién la recibe?','{reaction} Demain, j’amène ma sœur {guest} à la répétition. Qui l’accueille ?'),
  'Retiens son prénom. Propose de l’accueillir ou de la présenter au groupe.',g('recibir',0),
  [l('Yo la recibo en la puerta.','Je l’accueille à la porte.','Yo la recibo.','La recibo yo.','La recibo en la puerta.','La espero en la puerta.'),
   l('Yo la presento al grupo.','Je la présente au groupe.','La presento al grupo.','Yo puedo presentarla al grupo.','La voy a presentar al grupo.')],
  [l('Le digo que te busque en la puerta.','Je lui dis de te chercher à la porte.'),l('Así conoce a todos.','Comme ça, elle fera connaissance avec tout le monde.')]);
const offerMusic=step(
  l('Ella canta muy bien. ¿Le pedimos una canción?','Elle chante très bien. On lui demande une chanson ?'),
  'Propose de chanter avec elle ou de lui laisser le choix.',g('poder',0),
  [l('Puedo cantar con ella.','Je peux chanter avec elle.','Yo canto con ella.','Canto con ella.','Podemos cantar juntos.','Yo puedo cantar con ella.'),
   l('Mejor que decida ella.','Laissons-la décider.','Que decida ella.','Dejemos que ella decida.','Ella decide.','Si ella quiere.')],
  [l('¡Un dúo! Le va a gustar.','Un duo ! Ça va lui plaire.'),l('Sí, sin presión.','Oui, sans pression.')]);
const introduction=remember(step(
  l('Ya estamos en el ensayo. Esta es mi hermana. ¿Te acuerdas de su nombre?','On est à la répétition. Voici ma sœur. Tu te souviens de son prénom ?'),
  'Salue-la par son prénom ou vérifie son prénom avec elle.',g('ser',1),
  [l('Hola, {guest}, mucho gusto.','Bonjour {guest}, enchanté.','Hola, {guest}.','Mucho gusto, {guest}.','{guest}, mucho gusto.','{guest}.'),
   l('¿Tú eres {guest}, cierto?','Tu es {guest}, c’est ça ?','¿Eres {guest}?','¿Tú eres {guest}?','¿Te llamas {guest}?','¿{guest}, cierto?')],
  [l('¡Hola! Qué gusto conocerte.','Bonjour ! Enchantée !'),l('Sí, soy {guest}.','Oui, c’est moi, {guest}.')]));
const welcomeMusic=step(
  l('¿Qué hacemos primero?','Qu’est-ce qu’on fait d’abord ?'),
  'Propose de faire connaissance ou de commencer par une chanson.',g('poder',3),
  [l('Podemos conocernos primero.','On peut d’abord faire connaissance.','Primero nos presentamos.','Vamos a conocernos.','Presentémonos.','Podemos presentarnos.'),
   l('Podemos empezar con una canción.','On peut commencer par une chanson.','Una canción.','Empecemos con una canción.','Primero una canción.')],
  [l('Bueno, te cuento un poco de mí.','Alors, je te parle un peu de moi.'),l('¡Yo sé una buenísima!','J’en connais une super !')]);
const friends=book(cali,[
  {place:l('en San Antonio','à San Antonio'),guest:l('Laura','Laura')},
  {place:l('en el centro','dans le centre'),guest:l('Ana','Ana')},
  {place:l('en el barrio','dans le quartier'),guest:l('Sofía','Sofía')}
],[
  ['local','Trouver une sortie avec quelqu’un du coin',1,fromHere,[
    l('Hoy hay música {place}. ¿Ya conoces Cali?','Aujourd’hui, il y a de la musique {place}. Tu connais déjà Cali ?'),
    l('Nos invitaron a una fiesta {place}. ¿Conoces bien la ciudad?','On nous a invités à une fête {place}. Tu connais bien la ville ?')],
    'Dis que tu es d’ici ou que tu viens pour la première fois.',g('ser',0),stroll],
  ['date','Préciser ses intentions',2,invitation,
    l('Me caes muy bien. ¿Te gustaría salir conmigo mañana {place}, en plan de cita?','Je t’aime bien. Ça te dirait de sortir avec moi demain {place}, pour un rendez-vous amoureux ?'),
    'Accepte avec plaisir ou précise que tu préfères rester amis.',g('preferir',0),snack,boundary],
  ['rehearsal','Accueillir une chanteuse à la répétition',3,curious,
    l('¡Qué bueno verte {place}! Soy del grupo de música.','Ça fait plaisir de te voir {place} ! Je fais partie du groupe de musique.'),
    'Demande si la personne vient souvent ou ce qu’elle aime faire.',g('venir',1),host,offerMusic,introduction,welcomeMusic]
]);

// Sharing the gym. The learner can finish a set without giving up a turn,
// ask for precise feedback and take a head count when a room closes.
const gym='theme-18';
const equipment=pair(gym,[
  ['las pesas','les poids',l('Estoy usando las pesas.','J’utilise les poids.','Las pesas.','Uso las pesas.','Estoy con las pesas.','Yo uso las pesas.'),
    l('Quiero usar esas pesas.','Je voudrais utiliser ces poids.')],
  ['la caminadora','le tapis de course',l('Estoy usando la caminadora.','J’utilise le tapis de course.','La caminadora.','Uso la caminadora.','Estoy en la caminadora.','La cinta de correr.'),
    l('Estoy esperando la caminadora.','J’attends le tapis de course.')]
]);
const almost=step(
  l('{reaction} ¿Te falta mucho?','{reaction} Tu en as encore pour longtemps ?'),
  'Dis que tu as fini ou qu’il te reste cinq minutes.',g('terminar',0,'pret'),
  [l('Ya terminé.','J’ai fini.','Terminé.','Ya acabé.','No, ya terminé.','Acabo de terminar.','Ya está libre.'),
   why(l('Me faltan cinco minutos.','Il me reste cinq minutes.','Cinco minutos.','Cinco minutos más.','Me quedan cinco minutos.','Unos cinco minutos.'),
    'Pourquoi « faltan » ?','Le sujet, c’est ce qui reste. Me falta un minuto, mais me faltan cinco minutos.')],
  [l('Gracias, sigo yo.','Merci, c’est à moi.'),l('Bueno, mientras tanto voy a calentar.','D’accord, je vais m’échauffer en attendant.')]);
const technique=pair(gym,[
  ['las sentadillas','les squats',l('Quiero revisar las sentadillas.','Je veux revoir les squats.','Las sentadillas.','Sentadillas.','Quiero hacer sentadillas.','Quiero practicar las sentadillas.'),
   l('Voy a mirar cómo bajas.','Je vais regarder comment tu descends.')],
  ['las flexiones','les pompes',l('Quiero revisar las flexiones.','Je veux revoir les pompes.','Las flexiones.','Flexiones.','Quiero hacer flexiones.','Quiero practicar las flexiones.'),
   l('Voy a mirar dónde pones las manos.','Je vais regarder où tu poses les mains.')]
]);
const feedback=step(
  l('{reaction} ¿Te muestro primero o quieres probar?','{reaction} Je te montre d’abord ou tu veux essayer ?'),
  'Demande une démonstration ou propose d’essayer.',g('querer',0),
  [l('Muéstrame primero, por favor.','Montre-moi d’abord, s’il te plaît.','Muéstrame.','Muéstrame primero.','¿Me muestras primero?','¿Me puedes mostrar?','Tú primero.'),
   l('Quiero probar primero.','Je veux d’abord essayer.','Quiero probar.','Yo primero.','Déjame probar.','Prefiero probar primero.','Voy a probar.')],
  [l('Fíjate en este movimiento.','Regarde bien ce mouvement.'),l('Dale, te estoy mirando.','Vas-y, je te regarde.')]);
const slower=step(
  l('¿Repetimos el movimiento?','On refait le mouvement ?'),
  'Propose de le refaire plus lentement ou demande une pause.',g('hacer',3),
  [l('Lo hacemos más despacio.','On le refait plus lentement.','Más despacio.','Más lento.','Hagámoslo más despacio.','Repitamos más despacio.','Sí, más despacio.'),
   l('Hacemos una pausa.','On fait une pause.','Una pausa.','¿Hacemos una pausa?','Necesito un descanso.','Prefiero hacer una pausa.','Descansemos.')],
  [l('Voy a contar hasta tres.','Je vais compter jusqu’à trois.'),l('Listo, descansa un rato.','D’accord, repose-toi un peu.')]);
const venue=pair(gym,[
  ['el gimnasio','la salle de sport',l('Estamos en el gimnasio.','On est à la salle de sport.','En el gimnasio.','En el gym.','Estamos en el gym.','El gimnasio.'),
    l('Ya los veo en la sala.','Je vous vois dans la salle.')],
  ['en la entrada del parque','à l’entrée du parc',l('Estamos en la entrada del parque.','On est à l’entrée du parc.','En la entrada del parque.','A la entrada del parque.','En la puerta del parque.'),
    l('Ya los veo junto al parque.','Je vous vois près du parc.')]
]);
const group=step(
  l('{reaction} Está lloviendo. Reservé un salón para {count} personas. ¿Qué hacemos allí?','{reaction} Il pleut. J’ai réservé une salle pour {count} personnes. On y fait quoi ?'),
  'Retiens pour combien de personnes. Choisis des exercices au sol ou un cours de danse.',g('hacer',3),
  [l('Hacemos ejercicios en el piso.','On fait des exercices au sol.','Ejercicios en el piso.','Ejercicios en el suelo.','Hacemos ejercicios en el suelo.','En el piso.'),
   l('Hacemos una clase de baile.','On fait un cours de danse.','Una clase de baile.','Clase de baile.','Una clase de salsa.','Vamos a bailar.')],
  [l('El piso es de madera.','Le sol est en bois.'),l('El salón tiene espejos.','La salle a des miroirs.')]);
const equipmentPlan=step(
  l('No hay música en el salón. ¿Qué hacemos?','Il n’y a pas de musique dans la salle. Qu’est-ce qu’on fait ?'),
  'Propose de la musique sur ton téléphone ou de compter à voix haute.',g('poder',0),
  [l('Puedo poner música en mi celular.','Je peux mettre de la musique sur mon téléphone.','Pongo música en mi celular.','Con mi celular.','Con mi teléfono.','Puedo poner música con mi celular.'),
   l('Puedo contar en voz alta.','Je peux compter à voix haute.','Cuento en voz alta.','Contamos en voz alta.','Vamos a contar en voz alta.')],
  [l('Tengo un parlante.','J’ai une enceinte.'),l('Yo te ayudo con el ritmo.','Je t’aide pour le rythme.')]);
const capacity=remember(step(
  l('En recepción anotaron {wrong} personas. ¿Está bien?','À l’accueil, ils ont inscrit {wrong} personnes. C’est bien ça ?'),
  'Rétablis le nombre de personnes ou demande confirmation du bon nombre.',g('ser',3),
  [l('Somos {count}.','On est {count}.','No, somos {count}.','Son {count} personas.','No, son {count} personas.','No, son {count}.','Son {count}.','No, {count}.','{count}.','La reserva es para {count}.','Para {count} personas.'),
   l('¿No era para {count}?','Ce n’était pas pour {count} ?','¿No éramos {count}?','¿No eran {count}?','¿No era para {count} personas?')],
  [l('Lo corrijo.','Je corrige.'),l('Sí, acabo de mirar. Son {count}.','Oui, je viens de vérifier. C’est {count}.')]));
capacity.ambiguous=/^no\s+(?:somos|son|era|éramos|eramos|eran)\b(?!.*\?)/iu;
const extra=step(
  l('Una amiga más quiere venir. ¿Qué le digo?','Une amie de plus veut venir. Qu’est-ce que je lui dis ?'),
  'Propose de demander une place de plus ou de l’inviter la prochaine fois.',g('poder',3),
  [l('Podemos pedir un cupo más.','On peut demander une place de plus.','Pidamos otro cupo.','Podemos pedir otro cupo.','Una plaza más.','Un cupo más.','Voy a preguntar si hay otro cupo.'),
   l('Podemos invitarla la próxima vez.','On peut l’inviter la prochaine fois.','La próxima vez.','La invitamos la próxima vez.','Mejor la próxima vez.')],
  [l('Voy a preguntar en recepción.','Je vais demander à l’accueil.'),l('Le escribo para la próxima.','Je lui écris pour la prochaine fois.')]);
const training=book(gym,[
  {slot:l('esta mañana','ce matin'),count:l('cuatro','quatre'),wrong:l('seis','six')},
  {slot:l('esta tarde','cet après-midi'),count:l('seis','six'),wrong:l('cinco','cinq')},
  {slot:l('esta noche','ce soir'),count:l('cinco','cinq'),wrong:l('cuatro','quatre')}
],[
  ['turn','Libérer une machine ou finir sa série',1,equipment,[
    l('Hay mucha gente {slot}. ¿Qué estás usando?','Il y a du monde {slot}. Tu utilises quoi ?'),
    l('Solo tengo media hora {slot}. ¿Qué equipo estás usando?','Je n’ai qu’une demi-heure {slot}. Quel équipement utilises-tu ?')],
    'Tu utilises les poids ou le tapis de course.',g('estar',0),almost],
  ['coach','Faire vérifier un mouvement',2,technique,
    l('Tenemos diez minutos {slot}. ¿Qué ejercicio quieres revisar?','On a dix minutes {slot}. Quel exercice veux-tu revoir ?'),
    'Demande à revoir les squats ou les pompes.',g('querer',0),feedback,slower],
  ['booking','Mettre le groupe à l’abri de la pluie',3,venue,
    l('Vengo a entrenar con ustedes {slot}. ¿Dónde está el grupo?','Je viens m’entraîner avec vous {slot}. Le groupe est où ?'),
    'Le groupe est à la salle de sport ou à l’entrée du parc.',g('estar',3),group,equipmentPlan,capacity,extra]
]);

// Feelings change a friend's next action. Saying how something felt, asking
// for feedback and choosing whether to go on stage are separate decisions.
const feel='feel';
const tears=pair(feel,[
  ['la alegría','la joie',l('Es la alegría de verlos.','C’est la joie de les voir.','La alegría.','De alegría.','Es de alegría.','De felicidad.','Estoy feliz.','Lloro de alegría.'),
    l('¡Cuánto tiempo sin verlos!','Ça faisait si longtemps !')],
  ['la tristeza','la tristesse',l('Es la tristeza de despedirme.','C’est la tristesse de dire au revoir.','La tristeza.','De tristeza.','Es de tristeza.','Estoy triste.','Lloro de tristeza.'),
    l('Las despedidas son difíciles.','Les au revoir sont difficiles.')]
]);
const souvenir=step(
  l('{reaction} ¿Qué tal una foto con ellos?','{reaction} On prend une photo avec eux ?'),
  'Accepte la photo ou demande un moment sans appareil.',g('preferir',0),
  [l('Sí, tomemos una foto.','Oui, prenons une photo.','Sí.','Sí, claro.','Sí, una foto.','Una foto.','Sí, por favor.','Hagamos una foto.'),
   l('Prefiero un momento sin fotos.','Je préfère un moment sans photos.','Sin fotos, por favor.','No, gracias.','Prefiero que no.','Ahora no.','Mejor sin fotos.','No.')],
  [l('¡Vengan todos!','Venez tous !'),l('Claro, guardo el celular.','Bien sûr, je range mon téléphone.')]);
const struggling=pair(feel,[
  ['la vergüenza','la honte',l('Me pesa la vergüenza.','La honte me pèse.','La vergüenza.','Me da vergüenza.','Siento vergüenza.','Tengo vergüenza.','Me da pena.'),
    l('A mí también me da pena a veces.','Moi aussi, je suis parfois gêné.')],
  ['la frustración','la frustration',l('Me pesa la frustración.','La frustration me pèse.','La frustración.','Me frustra.','Siento frustración.','Estoy frustrado.','Estoy frustrada.'),
    l('Entiendo, llevas tiempo practicando.','Je comprends, ça fait longtemps que tu t’entraînes.')]
]);
const correction=step(
  l('{reaction} ¿Cuándo quieres que te corrija?','{reaction} Quand veux-tu que je te corrige ?'),
  'Demande une correction immédiate ou à la fin.',g('preferir',0),
  [l('Prefiero que me corrijas de una vez.','Je préfère que tu me corriges tout de suite.','De una vez.','En el momento.','Ahora.','Ahora mismo.','Corrígeme enseguida.','De inmediato.'),
   l('Prefiero que me corrijas al final.','Je préfère que tu me corriges à la fin.','Al final.','Al final de la conversación.','Corrígeme al final.','Cuando termine.')],
  [l('Te aviso cuando oiga un error.','Je te préviens dès que j’entends une erreur.'),l('Voy a tomar notas sin interrumpirte.','Je vais prendre des notes sans t’interrompre.')]);
const askAgain=step(
  l('¿Y si digo algo que no entiendes?','Et si je dis quelque chose que tu ne comprends pas ?'),
  'Demande de répéter ou d’expliquer autrement.',g('poder',1),
  [l('¿Puedes repetirlo?','Tu peux le répéter ?','¿Puedes repetir?','¿Lo puedes repetir?','¿Me lo repites?','Repite, por favor.','¿Puedes repetir eso?'),
   l('¿Puedes decirlo de otra manera?','Tu peux le dire autrement ?','¿Lo puedes decir de otra manera?','¿Puedes explicarlo de otra forma?','Dilo de otra manera.','¿Puedes decirlo con otras palabras?')],
  [l('Claro, lo repito más despacio.','Bien sûr, je répète plus lentement.'),l('Listo, busco otras palabras.','D’accord, je cherche d’autres mots.')]);
const nerves=pair(feel,[
  ['el miedo a equivocarme','la peur de me tromper',why(l('Es el miedo a equivocarme.','C’est la peur de me tromper.','El miedo a equivocarme.','Tengo miedo a equivocarme.','Tengo miedo de equivocarme.','Me da miedo equivocarme.','Me preocupa equivocarme.'),
    'Pourquoi « a » ou « de » ?','On entend el miedo a equivocarme et tengo miedo de equivocarme. Dans les deux cas, c’est moi qui risque de me tromper.'),
   l('Podemos practicar una vez más.','On peut répéter une fois de plus.')],
  ['la presión','la pression',l('Me preocupa la presión.','La pression m’inquiète.','La presión.','Siento mucha presión.','Siento presión.','Me preocupa la presión del grupo.'),
   l('No tienes que demostrar nada.','Tu n’as rien à prouver.')]
]);
const backup=step(
  l('{reaction} Si necesitas parar, di «{signal}». ¿Quieres salir conmigo al escenario?','{reaction} Si tu as besoin d’arrêter, dis «{signal}». Tu veux monter sur scène avec moi ?'),
  'Retiens le mot convenu. Propose d’y aller ensemble ou de passer en premier.',g('preferir',0),
  [l('Prefiero que salgamos juntos.','Je préfère qu’on y aille ensemble.','Juntos.','Vamos juntos.','Salgamos juntos.','Sí, contigo.','Sí.'),
   l('Prefiero salir primero.','Je préfère passer en premier.','Yo primero.','Salgo primero.','Prefiero pasar primero.','Primero yo.')],
  [l('Te acompaño desde el principio.','Je t’accompagne dès le début.'),l('Te sigo cuando me mires.','Je te rejoins quand tu me regardes.')]);
const lights=step(
  l('Hay mucha gente. ¿Qué te ayuda a concentrarte?','Il y a beaucoup de monde. Qu’est-ce qui t’aide à te concentrer ?'),
  'Dis que tu as besoin de silence ou d’un peu de musique.',g('necesitar',0),
  [l('Necesito silencio.','J’ai besoin de silence.','Silencio.','Un poco de silencio.','Necesito un poco de silencio.'),
   l('Necesito un poco de música.','J’ai besoin d’un peu de musique.','Música.','Un poco de música.','Necesito música.','Escuchar música.')],
  [l('Cierro la puerta.','Je ferme la porte.'),l('Te presto mis audífonos.','Je te prête mes écouteurs.')]);
const password=remember(step(
  l('Antes de salir, ¿qué palabra vas a usar si necesitas parar?','Avant de monter sur scène, quel mot utiliseras-tu si tu as besoin d’arrêter ?'),
  'Donne le mot convenu ou vérifie-le avec ton ami.',g('decir',0),
  [l('Digo «{signal}».','Je dis «{signal}».','{signal}.','Voy a decir {signal}.','La palabra es {signal}.'),
   l('¿No era «{signal}»?','Ce n’était pas «{signal}» ?','¿Quedamos en {signal}?','¿Era {signal}?')],
  [l('Listo, voy a estar pendiente.','D’accord, je serai attentif.'),l('Sí, esa es la palabra.','Oui, c’est ce mot-là.')]));
password.ambiguous=/^no\s+era\b(?!.*\?)/iu;
const choice=step(
  l('Todavía podemos cambiar de plan. ¿Seguimos?','On peut encore changer de programme. On continue ?'),
  'Décide de monter sur scène ou de laisser ta place.',g('querer',0),
  [l('Sí, quiero salir.','Oui, je veux y aller.','Sí.','Seguimos.','Vamos.','Quiero salir al escenario.','Sí, seguimos.'),
   l('Quiero dejarle mi lugar a otra persona.','Je veux céder ma place à quelqu’un d’autre.','No.','Prefiero no salir.','Prefiero dejar mi lugar.','No quiero salir.')],
  [l('¡Vamos! La gente ya está aplaudiendo.','Allez ! Les gens applaudissent déjà.'),l('Tranquilo, yo aviso al grupo.','Pas de souci, je préviens le groupe.')]);
const feelings=book(feel,[
  {place:l('en el aeropuerto','à l’aéroport'),signal:l('azul','azul'),time:l('hoy','aujourd’hui')},
  {place:l('en la estación','à la gare'),signal:l('luna','luna'),time:l('esta tarde','cet après-midi')},
  {place:l('en el parque','au parc'),signal:l('sol','sol'),time:l('esta noche','ce soir')}
],[
  ['tears','Expliquer des larmes devant ses proches',1,tears,[
    l('Ya están todos {place}. ¿Por qué lloras?','Ils sont tous là {place}. Pourquoi tu pleures ?'),
    l('Están tus amigos {place}. ¿Son lágrimas de alegría o de tristeza?','Tes amis sont là {place}. Tu pleures de joie ou de tristesse ?')],
    'Tu pleures de joie ou de tristesse.',g('ser',2),souvenir],
  ['mistakes','Décider quand se faire corriger',2,struggling,
    l('Hablemos español {time}. Cuando cometes un error, ¿qué te pesa más?','Parlons espagnol {time}. Quand tu fais une erreur, qu’est-ce qui te pèse le plus ?'),
    'Explique si c’est la honte ou la frustration.',g('pesar',2),correction,askAgain],
  ['stage','Convenir d’un signal avant le spectacle',3,nerves,
    l('Nos toca bailar {time}. ¿Qué te preocupa?','C’est à nous de danser {time}. Qu’est-ce qui t’inquiète ?'),
    'Parle de la peur de te tromper ou de la pression.',g('preocupar',2),backup,lights,password,choice]
]);

// A fresh draw rotates both the partner's question and the model answers.
// Both phrasings stay valid on either draw. The same branch carries the
// reaction, the teaching note and any fact remembered from an earlier turn.
function replay(turn,prompt,a,b){
  const first=turn.answers[0];
  const second=[a,b].map((line,i)=>{
    const original=first[i];
    const forms=new Set([original.es,...original.alternatives || [],line.es]);
    const rest=label=>[...forms].filter(s=>s!==label);
    original.alternatives=rest(original.es);
    return {...original,...line,alternatives:rest(line.es)};
  });
  turn.prompts.push(prompt);
  turn.answers.push(second);
}

replay(almost,l('{reaction} ¿Cuánto tiempo te falta?','{reaction} Il te reste combien de temps ?'),
  l('Por hoy ya terminé.','J’ai fini pour aujourd’hui.'),
  l('Me quedan cinco minutos.','Il me reste cinq minutes.'));
replay(feedback,l('{reaction} ¿Quién empieza?','{reaction} Qui commence ?'),
  l('¿Me muestras primero?','Tu me montres d’abord ?'),
  l('Quiero probar.','Je veux essayer.'));
replay(slower,l('¿Hacemos otra repetición?','On fait une répétition de plus ?'),
  l('¿Lo hacemos más lento?','On le refait plus lentement ?'),
  l('Mejor hacemos una pausa.','On ferait mieux de faire une pause.'));
replay(group,l('{reaction} Por la lluvia tenemos un salón para {count} personas. ¿Qué actividad hacemos?','{reaction} À cause de la pluie, on a une salle pour {count} personnes. On fait quelle activité ?'),
  l('Hacemos ejercicios en el suelo.','On fait des exercices au sol.'),
  l('Una clase de baile.','Un cours de danse.'));
replay(equipmentPlan,l('¿Y el ritmo? No tenemos música.','Et pour le rythme ? On n’a pas de musique.'),
  l('Puedo poner música con mi celular.','Je peux mettre de la musique avec mon téléphone.'),
  l('Yo cuento en voz alta.','Je compte à voix haute.'));
replay(capacity,l('Me dicen que la reserva es para {wrong}. ¿Es así?','On me dit que la réservation est pour {wrong} personnes. C’est bien ça ?'),
  l('No, somos {count}.','Non, on est {count}.'),
  l('¿No éramos {count}?','On n’était pas {count} ?'));
replay(extra,l('Mi amiga también quiere entrenar. ¿Qué hacemos?','Mon amie veut aussi s’entraîner. On fait quoi ?'),
  l('Podemos pedir otro cupo.','On peut demander une autre place.'),
  l('La invitamos la próxima vez.','On l’invite la prochaine fois.'));

replay(souvenir,l('{reaction} ¿Tomamos una foto juntos?','{reaction} On prend une photo ensemble ?'),
  l('Sí, una foto.','Oui, une photo.'),
  l('Prefiero que no.','Je préfère éviter.'));
replay(correction,l('{reaction} ¿Te corrijo ya o cuando termines?','{reaction} Je te corrige maintenant ou quand tu as fini ?'),
  l('Prefiero que me corrijas ahora.','Je préfère que tu me corriges maintenant.'),
  l('Al final de la conversación.','À la fin de la conversation.'));
replay(askAgain,l('Si no me entiendes, ¿qué me puedes pedir?','Si tu ne me comprends pas, que peux-tu me demander ?'),
  l('¿Lo puedes repetir?','Tu peux le répéter ?'),
  l('¿Puedes decirlo con otras palabras?','Tu peux le dire avec d’autres mots ?'));
replay(backup,l('{reaction} Para parar, di «{signal}». ¿Cómo salimos al escenario?','{reaction} Pour arrêter, dis «{signal}». Comment on fait notre entrée sur scène ?'),
  l('Salgamos juntos.','Allons-y ensemble.'),
  l('Prefiero pasar primero.','Je préfère passer en premier.'));
replay(lights,l('Hay mucho ruido. ¿Qué necesitas ahora?','Il y a beaucoup de bruit. De quoi as-tu besoin maintenant ?'),
  l('Necesito un poco de silencio.','J’ai besoin d’un peu de silence.'),
  l('Necesito música.','J’ai besoin de musique.'));
replay(password,l('¿Qué vas a decir para que yo sepa que quieres parar?','Qu’est-ce que tu vas dire pour que je sache que tu veux arrêter ?'),
  l('Yo digo «{signal}».','Moi, je dis «{signal}».'),
  l('¿Era «{signal}»?','C’était «{signal}» ?'));
replay(choice,l('Es hora de salir. ¿Todavía quieres bailar?','C’est l’heure de monter sur scène. Tu veux toujours danser ?'),
  l('Quiero salir al escenario.','Je veux monter sur scène.'),
  l('Prefiero dejar mi lugar.','Je préfère céder ma place.'));

replay(colour,l('{reaction} ¿Qué color de camiseta busco?','{reaction} Je cherche un t-shirt de quelle couleur ?'),
  l('La camiseta es amarilla.','Le t-shirt est jaune.'),
  l('Lleva una camiseta azul.','Il porte un t-shirt bleu.'));
replay(greet,l('{reaction} ¿Tú lo conoces?','{reaction} Tu le connais ?'),
  l('Él es mi hermano.','C’est mon frère.'),
  l('Es mi amigo.','C’est mon ami.'));
replay(portrait,l('{reaction} ¿Cómo tiene los ojos?','{reaction} Comment sont ses yeux ?'),
  l('Tiene ojos claros.','Il a les yeux clairs.'),
  l('Los tiene oscuros.','Il les a foncés.'));
replay(finishPortrait,l('¿Qué le falta al dibujo?','Il manque quoi au dessin ?'),
  l('Quiero una gran sonrisa.','Je voudrais un grand sourire.'),
  l('Está bien así.','C’est bien comme ça.'));
replay(help,l('{reaction} ¿Cómo lo ayudamos?','{reaction} Comment on l’aide ?'),
  l('Le podemos llevar agua.','On peut lui apporter de l’eau.'),
  l('Démosle un momento.','Laissons-lui un moment.'));
replay(checkIn,l('Los demás ya se van. ¿Te quedas tú con él o me quedo yo?','Les autres partent déjà. Tu restes avec lui ou je reste ?'),
  l('Me quedo yo.','C’est moi qui reste.'),
  l('¿Puedes quedarte con él?','Tu peux rester avec lui ?'));
replay(consent,l('{reaction} {name} quiere que la foto sea solo para él. ¿Cómo se la envío?','{reaction} {name} veut que la photo reste juste pour lui. Je la lui envoie comment ?'),
  l('Puedes enviársela por privado.','Tu peux la lui envoyer en privé.'),
  l('Por correo electrónico.','Par courriel.'));
replay(resolution,l('El archivo es grande. ¿Qué versión le paso?','Le fichier est lourd. Je lui envoie quelle version ?'),
  l('Es mejor la original.','L’original est mieux.'),
  l('Una más liviana.','Une plus légère.'));
replay(privacy,l('El grupo pide la foto. ¿La comparto?','Le groupe demande la photo. Je la partage ?'),
  l('La quiere solo para él.','Il la veut pour lui seul.'),
  l('Pregúntale primero.','Demande-lui d’abord.'));
replay(substitute,l('¿Qué otra cosa podemos mandar al grupo?','Qu’est-ce qu’on peut envoyer d’autre au groupe ?'),
  l('Les mandamos una foto del paisaje.','On leur envoie une photo du paysage.'),
  l('Podemos mandar un dibujo.','On peut envoyer un dessin.'));
replay(welcome,l('{reaction} {name} viene {hour}. Antes de eso, ¿quién recibe al grupo?','{reaction} {name} vient {hour}. D’ici là, qui accueille le groupe ?'),
  l('Los recibo yo.','C’est moi qui les accueille.'),
  l('¿Los recibes tú?','Tu les accueilles ?'));
replay(sign,l('¿Qué puede llevar esa persona para que la vean?','Que peut porter cette personne pour qu’on la voie ?'),
  l('Una gorra verde.','Une casquette verte.'),
  l('Puede llevar un letrero.','Elle peut porter une pancarte.'));
replay(correctArrival,l('En el grupo dicen que {name} viene {late}. ¿Es así?','Dans le groupe, on dit que {name} vient {late}. C’est ça ?'),
  l('{name} llega {hour}.','{name} arrive {hour}.'),
  l('¿No iba a llegar {hour}?','Il ne devait pas arriver {hour} ?'));
replay(handoff,l('Ya son {hourNow}. Ahí viene. ¿Qué hago primero?','Il est {hourNow}. Le voilà. Je fais quoi d’abord ?'),
  l('Es mejor empezar por el grupo.','Il vaut mieux commencer par le groupe.'),
  l('Primero el recorrido.','D’abord le parcours.'));

replay(stroll,l('{reaction} ¿Qué plan te gusta para hoy?','{reaction} Qu’est-ce qui te plairait pour aujourd’hui ?'),
  l('Vamos a dar una vuelta por el río.','Allons faire un tour au bord de la rivière.'),
  l('¿Bailamos salsa?','On danse la salsa ?'));
replay(snack,l('{reaction} ¿En qué lugar nos encontramos mañana?','{reaction} À quel endroit on se retrouve demain ?'),
  l('En el café.','Au café.'),
  l('Nos vemos en la plaza.','On se voit sur la place.'));
replay(boundary,l('¿Confirmamos esta noche por mensaje?','On confirme ce soir par message ?'),
  l('Sí, esta noche.','Oui, ce soir.'),
  l('Confirmamos mañana.','On confirme demain.'));
replay(host,l('{reaction} Mi hermana {guest} viene al ensayo mañana. ¿Qué puedes hacer para que se sienta bien?','{reaction} Ma sœur {guest} vient à la répétition demain. Que peux-tu faire pour la mettre à l’aise ?'),
  l('La recibo en la puerta.','Je l’accueille à la porte.'),
  l('La voy a presentar al grupo.','Je vais la présenter au groupe.'));
replay(offerMusic,l('Le encanta cantar. ¿La invitamos a cantar con nosotros?','Elle adore chanter. On lui propose de chanter avec nous ?'),
  l('Yo puedo cantar con ella.','Moi, je peux chanter avec elle.'),
  l('Ella decide.','C’est elle qui décide.'));
replay(introduction,l('¡Llegamos al ensayo! Te presento a mi hermana. ¿Recuerdas cómo se llama?','Nous voilà à la répétition ! Je te présente ma sœur. Tu te souviens de son prénom ?'),
  l('Mucho gusto, {guest}.','Enchanté, {guest}.'),
  l('¿Tú eres {guest}?','C’est toi, {guest} ?'));
replay(welcomeMusic,l('Bueno, ¿por dónde empezamos?','Alors, par quoi on commence ?'),
  l('Podemos presentarnos.','On peut se présenter.'),
  l('Empecemos con una canción.','Commençons par une chanson.'));

export const socialDecisions=[people,friends,training,feelings];
