// [] is the grammatical decision. {} expands it to a short spoken chunk.
// The French cue fixes the intended reading. Alternatives stay local to the row.
function usage(id,title,art,terms,topics,steps,boundary,example,rows){
  const items=rows.map(([key,template,fr,others,why,accept=[],wideAccept=[]])=>{
    const [,block,focus]=template.match(/\{([^{}]*\[([^\]]+)\][^{}]*)\}/);
    const clean=s=>s.replace(/[{}[\]]/g,'');
    const es=clean(template);
    const wide=clean(block);
    return {id:id+'-'+key.replace('!',''),kind:key.startsWith('!')?'limit':'regular',
      es,fr,cue:fr,answer:focus.toLowerCase(),choices:[focus.toLowerCase(),...others.split('|')],
      prompt:clean(template.replace('['+focus+']','___')),why,accept,
      transfer:{prompt:template.replace('{'+block+'}','___'),answer:wide.toLowerCase(),
        accept:wideAccept}};
  });
  const [es,fr]=example;
  return {id,title,short:title,art,type:'usage',group:'En phrase',terms,topics,
    aliases:[title,...terms],summary:steps[0],guide:steps[0],steps,boundary,
    model:{es,fr},formula:terms.slice(0,3),items};
}

export const grammarPatterns=[
  usage('lieux','A, en ou de ?', 'motion',['a','en','de','al','del','prépositions'],['Relier les idées'],[
    'En français, tu vas à Cali et tu es à Cali. En espagnol, la destination prend « a » et le lieu où tu es prend « en ».',
    'Pour le point de départ, pense à « de ». Devant « el », a + el donne al et de + el donne del.'
  ],'Devant une personne précise, « a » peut aussi indiquer qui tu vois. Veo a Ana signifie « Je vois Ana ».',
  ['Voy a Cali. Ya estoy en Cali.','Je vais à Cali. Je suis déjà à Cali.'],[
    ['aller','{Voy [a]} Bogotá mañana.','Je vais à Bogotá demain.','en|de','Après ir, a introduit la destination.'],
    ['etre','{Estoy [en]} Cali ahora.','Je suis à Cali maintenant.','a|de','Tu te trouves déjà sur place. Avec estar, emploie en.'],
    ['venir','{Vengo [de]} Medellín.','Je viens de Medellín.','en|a','De indique d’où tu viens.'],
    ['ecole','{Vamos [a]} la escuela.','Nous allons à l’école.','al|en','La destination prend a. Garde la devant escuela.'],
    ['maison','{Vivo [en]} una casa pequeña.','J’habite dans une petite maison.','a|de','Un lieu de résidence prend en.'],
    ['!parc','{Voy [al]} parque.','Je vais au parc.','a el|del','Le parc se dit el parque. A et el se contractent en al.'],
    ['!cafe','{Salgo [del]} café.','Je sors du café.','de el|al','Pour quitter el café, combine de et el en del.'],
    ['!ana','{Veo [a]} Ana en la plaza.','Je vois Ana sur la place.','en|de','Ana est une personne précise. Ici, ajoute a même si le français ne met rien.']
  ]),
  usage('regime','Penser à, rêver de…', 'link',['pensar en','soñar con','depender de','contar con','prépositions'],['Relier les idées'],[
    'Apprends le verbe avec sa préposition. « Penser à toi » se dit pensar en ti, « rêver de toi » se dit soñar contigo.',
    'Pour dire « commencer à » ou « aider à » faire quelque chose, garde a devant l’infinitif.'
  ],'Pour « compter sur moi », dis contar conmigo. Après con, mí et ti deviennent conmigo et contigo.',
  ['Pienso en mi familia.','Je pense à ma famille.'],[
    ['penser','{Pienso [en]} mis amigos.','Je pense à mes amis.','a|de','Pour dire ce qui occupe tes pensées, associe pensar et en.'],
    ['rever','{Sueño [con]} un viaje a Cali.','Je rêve d’un voyage à Cali.','de|en','En français tu rêves de quelque chose. En espagnol, dis soñar con.'],
    ['dependre','Todo {depende [de]} ti.','Tout dépend de toi.','a|con','Ici le français t’aide. Depender et dépendre prennent tous deux de.'],
    ['commencer','{Empiezo [a]} trabajar mañana.','Je commence à travailler demain.','de|en','Pour commencer à faire quelque chose, utilise empezar a puis l’infinitif.'],
    ['aider','Te {ayudo [a]} buscar las llaves.','Je t’aide à chercher les clés.','de|con','Devant une action, pense à ayudar a puis à l’infinitif.'],
    ['compter','{Cuento [con]} mi hermana.','Je compte sur ma sœur.','sobre|de','Pour compter sur une personne, utilise contar con, même si le français dit « sur ».'],
    ['!moi','Puedes {contar [conmigo]}.','Tu peux compter sur moi.','con mí|sobre mí','Avec moi se dit conmigo, en un seul mot.'],
    ['!toi','A veces {sueño [contigo]}.','Parfois, je rêve de toi.','con ti|de ti','Avec toi se dit contigo. Garde le con de soñar con dans contigo.']
  ]),
  usage('temps','Depuis, de… à, jusqu’à','clock',['desde','hasta','hace','durante','horaire'],['Quand et où ?'],[
    'Pour « depuis », distingue le début (desde enero) de la durée écoulée (desde hace dos meses).',
    'Pour les bornes, associe de… a ou desde… hasta. Une heure se dit la una, les autres prennent las.'
  ],'« Il y a deux ans » situe un événement passé. Dis hace dos años, sans desde.',
  ['Vivo aquí desde hace un año.','J’habite ici depuis un an.'],[
    ['janvier','Trabajo aquí {[desde] enero}.','Je travaille ici depuis janvier.','hace|a','Enero donne le point de départ, donc desde.'],
    ['annee','Vivo aquí {desde [hace]} dos años.','J’habite ici depuis deux ans.','en|a','C’est une durée. Après desde, ajoute hace.'],
    ['lundi','La tienda abre de lunes {[a] viernes}.','La boutique ouvre du lundi au vendredi.','en|desde','Pour relier les deux jours, utilise de… a.'],
    ['heures','Trabajo desde las ocho {[hasta] las cinco}.','Je travaille de huit heures à cinq heures.','desde|por','Hasta indique la fin de l’intervalle commencé avec desde.'],
    ['matin','Espero aquí {[desde] las ocho}.','J’attends ici depuis huit heures du matin.','a|hace','Il s’agit de l’heure de départ, donc desde las ocho.'],
    ['!passe','Llegué {[hace] dos días}.','Je suis arrivé il y a deux jours.','desde|durante','L’arrivée est passée. Hace dit combien de temps s’est écoulé.'],
    ['!une','La clase empieza a {[la] una}.','Le cours commence à une heure.','las|el','Une seule heure, donc la una.'],
    ['!huit','El bus sale a {[las] ocho}.','Le bus part à huit heures.','la|los','Ocho horas est au féminin pluriel. On garde las.']
  ]),
  usage('gustar','Me gusta ou me gustó ?', 'tastes',['gustar','gusta','gustan','gustó','plaire'],['Émotions','Donner son avis'],[
    'Pense à « ça me plaît ». La personne qui ressent vient avant gustar. Me pour moi, te pour toi, le pour lui ou elle.',
    'Ce qui plaît commande le verbe. Gusta avec une chose ou une action, gustan avec plusieurs choses.'
  ],'Me gustó veut dire « ça m’a plu ». Sans accent, me gusto signifie « je me plais ». Écoute la syllabe accentuée.',
  ['Me gustan las frutas.','J’aime les fruits.'],[
    ['moi','{[Me] gusta} el café.','J’aime le café.','le|te','Le café me plaît. Place me avant gusta.'],
    ['toi','¿{[Te] gusta} correr?','Tu aimes courir ?','me|le','Te représente la personne à qui tu poses la question en la tutoyant.'],
    ['elle','A Ana {[le] gusta} la música.','Ana aime la musique.','me|les','La musique plaît à Ana. Même si tu dis A Ana, garde le.'],
    ['nous','{[Nos] gusta} bailar.','Nous aimons danser.','les|me','Nos signifie « à nous ». L’action bailar commande le singulier.'],
    ['eux','A mis amigos {[les] gusta} viajar.','Mes amis aiment voyager.','le|nos','Les renvoie aux amis. Une seule action leur plaît.'],
    ['!pluriel','Me {[gustan] los libros}.','J’aime les livres.','gusta|gustamos','Los libros est pluriel, donc gustan.'],
    ['!hier','Ayer {me [gustó]} mucho la película.','Hier, le film m’a beaucoup plu.','gusta|gustaron','Un film, une réaction passée. Accentue la fin de gustó.'],
    ['!activite','¿Te {[gusta] nadar}?','Tu aimes nager ?','gustan|gustaron','Une action exprimée à l’infinitif prend gusta.']
  ]),
  usage('objets','Le, la, lui… dans quel ordre ?', 'pronouns',['le','les','lo','la','se','pronoms compléments','se lo'],['Les pronoms compléments'],[
    '« Je la vois » donne la veo. Pour une chose ou une personne vue, choisis lo, la, los ou las. Pour le destinataire, le ou les.',
    '« Je le lui donne » change d’ordre. Le destinataire vient d’abord. Le ou les devient se devant lo, la, los ou las.'
  ],'Avec un infinitif, tu peux aussi attacher les pronoms à la fin. Lo quiero ver et quiero verlo signifient « je veux le voir ».',
  ['El libro, se lo doy a Ana.','Le livre, je le donne à Ana.'],[
    ['valise','¿La maleta? {[La] tengo} aquí.','La valise ? Je l’ai ici.','le|lo','Maleta est féminin singulier. La remplace la valise.'],
    ['billets','¿Los boletos? {[Los] tengo} aquí.','Les billets ? Je les ai ici.','les|las','J’ai les billets. Los remplace un objet masculin pluriel.'],
    ['message','{[Le] escribo} a mi madre.','J’écris à ma mère.','la|lo','Ta mère reçoit le message. Pour « à elle », choisis le.'],
    ['parents','{[Les] escribo} a mis padres.','J’écris à mes parents.','los|le','Les représente plusieurs destinataires, comme « leur » en français.'],
    ['cle','¿Las llaves? No {[las] veo}.','Les clés ? Je ne les vois pas.','les|los','Las llaves est féminin pluriel. Place las entre no et veo.'],
    ['!donner','¿El mapa? {[Se lo] doy} a Ana.','La carte ? Je la donne à Ana.','le lo|lo se','El mapa est masculin. Le devient se devant lo, dans cet ordre.'],
    ['!envoyer','¿La foto? {[Se la] mando} a mis padres.','La photo ? Je l’envoie à mes parents.','les la|la se','Même au pluriel, les devient se devant la.'],
    ['!voir','Quiero {[verlo] hoy}.','Je veux le voir aujourd’hui.','lo ver|ver lo','Après quiero, attache lo à ver. Tu peux aussi dire lo quiero ver hoy.',['lo quiero ver hoy'],['lo quiero ver hoy']]
  ]),
  usage('reflexifs','Me, te, se… qui agit ?', 'daily',['me','te','nos','reflexivos','se lever','verbes pronominaux','pasaste'],['La toilette et les soins'],[
    'Comme dans « je me lève », regarde qui fait l’action. Yo me, tú te, él ou ella se, nosotros nos, ellos se.',
    'Place le pronom juste avant le verbe conjugué, après la négation. À la fin d’un infinitif, écris le tout en un mot.'
  ],'En Colombie, « Tu as passé un bon moment ? » se dit ¿La pasaste bien? Ici, la fait partie de l’expression pasarla bien.',
  ['Ella se levanta temprano.','Elle se lève tôt.'],[
    ['je','{[Me] levanto} a las seis.','Je me lève à six heures.','te|se','La terminaison de levanto indique yo. Ajoute me.'],
    ['tu','¿A qué hora {[te] levantas}?','À quelle heure te lèves-tu ?','me|se','Avec tú, place te devant levantas.'],
    ['elle','Ana {[se] lava} las manos.','Ana se lave les mains.','me|le','Ana lave ses propres mains. Se renvoie à Ana.'],
    ['nous','{[Nos] quedamos} en casa hoy.','Nous restons chez nous aujourd’hui.','se|te','Pour dire rester, quedarse prend un pronom même si le français n’en a pas.'],
    ['elles','Ellas no {[se] levantan} temprano.','Elles ne se lèvent pas tôt.','nos|les','Se reste identique au pluriel et se place après no.'],
    ['!infinitif','Voy a {[levantarme] temprano}.','Je vais me lever tôt.','me levantar|levantar me','Tu peux dire voy a levantarme ou me voy a levantar.',['me voy a levantar temprano'],['me voy a levantar temprano']],
    ['!soir','¿Cómo {[la] pasaste} en la fiesta?','Comment as-tu trouvé la fête ? (avec pasar)','se|le','En Colombie, on entend souvent ¿Cómo la pasaste? La fait partie de l’expression. On dit aussi ¿Cómo lo pasaste?',['lo','te lo','cómo lo pasaste en la fiesta','cómo te lo pasaste en la fiesta'],['lo pasaste','te lo pasaste','cómo lo pasaste en la fiesta','cómo te lo pasaste en la fiesta']],
    ['!aller','¿Cómo {[te] fue} en la entrevista?','Comment s’est passé ton entretien ? (avec ir)','me|nos','Dans ¿Cómo te fue?, te désigne la personne qui a vécu l’expérience.']
  ]),
  usage('possessifs','Mon, le mien, le leur','people',['mi','tu','su','mío','suyo','nuestro','mí','ti','possessifs'],['Les pronoms sujets','Parler des autres'],[
    'Devant le nom, utilise mi, tu, su. À la différence du français, « mon » et « ma » donnent tous les deux mi.',
    'Après le verbe, accorde mío, tuyo ou suyo avec ce qui est possédé. Avec nosotros, accorde aussi nuestro devant le nom.'
  ],'Après para, « moi » devient mí et « toi » devient ti. Mi sans accent devant un nom veut dire « mon » ou « ma ».',
  ['Mi casa es pequeña.','Ma maison est petite.'],[
    ['mon','Aquí está {[mi] libro}.','Voici mon livre.','su|tu','On parle du livre qui est à moi. Mi précède le nom.'],
    ['ton','¿Dónde está {[tu] mochila}?','Où est ton sac à dos ?','mi|su','Tu exprime la possession. Tú avec accent désigne la personne.'],
    ['son','Ana busca {[su] teléfono}.','Ana cherche son téléphone.','mi|tu','Su peut signifier son ou sa. Ici, Ana est la propriétaire.'],
    ['nos','Este es {[nuestro] barrio}.','Voici notre quartier.','nuestra|nuestros','Barrio est masculin singulier, donc nuestro.'],
    ['mien','Este libro {es [mío]}.','Ce livre est à moi. (avec ser)','mi|mía','Après es, prends la forme longue mío pour libro.'],
    ['!sien','Ese bolso es de Ana. {Es [suyo]}.','Ce sac appartient à Ana. C’est le sien. (avec ser)','su|suya','Suyo s’accorde avec bolso, même si la propriétaire est une femme.'],
    ['!moi','Este regalo es {para [mí]}.','Ce cadeau est pour moi.','yo|me','Après para, emploie mí avec l’accent.'],
    ['!toi','Tengo algo {para [ti]}.','J’ai quelque chose pour toi.','tú|te','Après para, le tutoiement donne ti, sans accent.']
  ]),
  usage('accords','Chaque, tout, le même','agreement',['cada','todo','mismo','gran','este','ese','propio','accords'],['Les adjectifs et les accords'],[
    'Regarde le nom qui suit. Cada reste tel quel. Todo, mismo et les démonstratifs changent avec le nom.',
    'Grande avant un nom singulier devient gran, au masculin comme au féminin. La position peut changer le sens.'
  ],'Una gran casa peut être une maison remarquable. Una casa grande insiste sur sa taille.',
  ['Cada día aprendo algo.','Chaque jour, j’apprends quelque chose.'],[
    ['este','Quiero {[este] mapa}.','Je veux cette carte-ci.','esta|estos','Mapa est masculin malgré sa terminaison. Pour montrer cette carte près de toi, dis este mapa.'],
    ['jour','Corro {[cada] mañana}.','Je cours chaque matin.','otras|todas','Chaque matin se dit cada mañana. Cada ne varie pas.'],
    ['tous','Trabajo {[todo] el día}.','Je travaille toute la journée.','toda|todos','El día est masculin singulier, donc todo.'],
    ['meme','Tomamos el {[mismo] bus}.','Nous prenons le même bus.','misma|mismos','Mismo reprend le genre et le nombre de bus.'],
    ['ce','Quiero {[ese] libro}.','Je veux ce livre-là.','esa|esos','Ese indique un livre masculin singulier.'],
    ['propre','Tengo mi {[propio] cuarto}.','J’ai ma propre chambre.','propia|propios','Cuarto est masculin. Propio s’accorde avec lui.'],
    ['!grand','Es una {[gran] idea}.','C’est une excellente idée. (avec grande)','grande|grandes','Avant idea au singulier, grande se raccourcit en gran.'],
    ['!taille','Necesito una {casa [grande]}.','J’ai besoin d’une maison de grande taille.','gran|grandes','Après casa, garde la forme entière grande.'],
    ['!semaines','Viajo {[todas] las semanas}.','Je voyage toutes les semaines.','todos|toda','Semanas est féminin pluriel. Avec todas, garde aussi las.']
  ]),
  usage('auxiliaires','Habitude, obligation ou passé ?', 'time',['haber','hay que','que','soler','auxiliaires','infinitif'],['Quel temps choisir ?'],[
    'Pour une habitude, soler prend un infinitif. Devant un infinitif, hay que veut dire « il faut » et tengo que « je dois ».',
    'Pour un passé composé, conjugue haber et ajoute le participe. He comido signifie « j’ai mangé ».'
  ],'En Colombie, tu entendras souvent le passé simple aussi. Pour ces défis, utilise la construction indiquée.',
  ['Suelo caminar por la mañana.','J’ai l’habitude de marcher le matin.'],[
    ['je','{[Suelo] correr} los domingos.','J’ai l’habitude de courir le dimanche. (soler)','suele|suelo que','Avec yo, le o de soler devient ue. Ajoute directement l’infinitif.'],
    ['elle','Ana {[suele] leer} aquí.','Ana a l’habitude de lire ici. (soler)','suelo|suele que','Pour Ana, choisis suele suivi de leer.'],
    ['il-faut','Hay {[que] esperar}.','Il faut attendre. (haber)','de|a','Hay que exprime une obligation générale, sans préciser qui attend.'],
    ['obligation','Tengo {[que] salir}.','Je dois sortir. (tener)','a|en','Pour une obligation personnelle, conjugue tener puis ajoute que et l’infinitif.'],
    ['deja','Ya {[he] comido}.','J’ai déjà mangé. (passé composé)','tengo|hay','L’auxiliaire de ce passé est haber, même si « avoir » se traduit souvent par tener.'],
    ['!nous','{[Solemos] comer} juntos.','Nous avons l’habitude de manger ensemble. (soler)','suelo|suelen','Avec nosotros, le o de soler reste o.'],
    ['!avoir','Después de {[haber] comido}, salí.','Après avoir mangé, je suis sorti.','tener|hay','Après después de, garde haber à l’infinitif devant le participe.'],
    ['!chose','{[Hay] dos parques} aquí.','Il y a deux parcs ici. (haber)','hay que|han','Ici tu annonces ce qui existe. Hay reste inchangé, même pour deux parcs.']
  ]),
  usage('liens','Relier deux idées', 'link',['y','e','que','más','sólo','conjonctions','comparaison'],['Se faire comprendre'],[
    '« Et » se dit y. Devant le son i, il devient e. Pour préciser une idée après creo ou pienso, ajoute que.',
    'Pour comparer, utilise más… que. Pour une quantité supérieure à un nombre, choisis más de.'
  ],'Devant le son de hielo, garde y. L’oreille décide, même quand le mot commence par un h.',
  ['Tengo dos hijos y una hija.','J’ai deux fils et une fille.'],[
    ['et','Compro pan {[y] leche}.','J’achète du pain et du lait.','e|o','Leche commence par le son l. Garde y pour relier les deux achats.'],
    ['que','{Creo [que]} tienes razón.','Je crois que tu as raison.','de|si','Creo que introduit le contenu de ta pensée.'],
    ['plus','Necesito {[más] tiempo}.','J’ai besoin de plus de temps.','menos|muy','En espagnol, il suffit de mettre más devant tiempo.'],
    ['comparaison','Cali es {más [que]} una ciudad.','Cali est plus qu’une ville.','de|a','Après más, que introduit ici un deuxième terme, sans nombre.'],
    ['seulement','{[Solo] tengo} dos minutos.','J’ai seulement deux minutes. (avec solo)','ya|siempre','Solo signifie ici « seulement ». Tu peux aussi rencontrer la graphie sólo.',['sólo','solamente','solamente tengo dos minutos'],['solamente tengo','sólo tengo','solamente tengo dos minutos']],
    ['!nombre','Somos {más [de]} diez personas.','Nous sommes plus de dix personnes.','que|a','Devant le seuil numérique, utilise más de.'],
    ['!langue','Hablo español {[e] inglés}.','Je parle espagnol et anglais.','y|o','Inglés commence par le son i. La conjonction devient e.'],
    ['!glace','Quiero agua {[y] hielo}.','Je veux de l’eau et des glaçons.','e|o','Hielo commence par une semi-consonne, comme le début de « yaourt ». Garde y.']
  ]),
  usage('expressions','Les petites expressions', 'meet',['rato','tal','ganas','último','siguiente','ah','ay','el'],['Au quotidien en Colombie'],[
    'Repère le petit groupe qui porte le sens. ¿Qué tal? veut dire « Ça va ? ». Tener ganas de indique une envie.',
    'Pour situer un moment, distingue un rato (un moment), el último (le dernier) et el siguiente (le suivant).'
  ],'Ah marque souvent une prise de conscience. Ay peut exprimer la douleur, comme « aïe ».',
  ['¿Qué tal el viaje?','Le voyage s’est bien passé ?'],[
    ['bonjour','¿{Qué [tal]}, Ana?','Ça va, Ana ? (avec qué)','bien|como','Qué tal fonctionne comme un seul groupe pour prendre des nouvelles.'],
    ['attendre','Espera {un [rato]}, por favor.','Attends un moment, s’il te plaît.','tarde|año','Un rato indique une courte durée sans donner de chiffre.'],
    ['envie','Tengo {[ganas] de} bailar.','J’ai envie de danser. (avec tener)','sueño|hambre','Dans cette expression courante en Colombie, retiens le pluriel ganas de.'],
    ['suivant','Este es el {[siguiente] paso}.','Voici l’étape suivante.','último|primer','Siguiente indique ce qui vient juste après.'],
    ['dernier','Es el {[último] bus} del día.','C’est le dernier bus de la journée.','siguiente|primer','Último annonce la fin de la série.'],
    ['!jour','Nos vemos {[el] lunes}.','On se voit lundi.','los|en','El lunes désigne ici un lundi précis. Los lunes serait chaque lundi.'],
    ['!aie','¡{[Ay], me duele} el pie!','Aïe, j’ai mal au pied !','ah|hay','Pour ce cri de douleur, dis ay. Hay signifie « il y a ».'],
    ['!ah','¡{[Ah], ya entiendo}!','Ah, je comprends maintenant !','ay|hay','Ah signale que tu viens de comprendre.']
  ]),
  usage('impersonnel','Comment dire « on » ?', 'market',['se','se vende','se venden','impersonnel','passif'],['Se faire comprendre'],[
    'Pour une habitude générale, pense à se avec un verbe au singulier. Aquí se vive bien signifie « Ici, on vit bien ».',
    'Sur une annonce, regarde ce qui est proposé. Se vende una casa, mais se venden dos casas. En français, « on vend » ne change pas.'
  ],'Devant une personne introduite par a, garde le singulier. Se ayuda a los niños signifie « On aide les enfants ».',
  ['Se alquilan dos habitaciones.','On loue deux chambres.'],[
    ['vivre','Aquí {[se] vive} bien.','Ici, on vit bien.','me|te','On parle des gens en général, sans dire qui. Utilise se vive.',['se vive bien aquí','acá se vive bien'],['se vive bien aquí','acá se vive bien']],
    ['dire','¿Cómo {[se] dice} eso en español?','Comment dit-on ça en espagnol ?','te|nos','Pour demander comment on dit quelque chose, retiens ¿Cómo se dice…?'],
    ['manger','En esta casa {se [come]} temprano.','Dans cette maison, on mange tôt.','comen|comemos','On décrit une habitude. Il n’y a rien à accorder au pluriel.'],
    ['velo','{Se [vende]} una bicicleta.','On vend un vélo.','venden|vender','Une seule chose est à vendre. Le verbe reste au singulier.'],
    ['livres','Aquí {se [venden]} libros usados.','Ici, on vend des livres d’occasion.','vende|vendemos','Les livres sont à vendre. Avec libros, le verbe passe au pluriel.'],
    ['maisons','{Se [alquilan]} dos casas.','On loue deux maisons.','alquila|alquilar','Dos casas appelle le pluriel. Sur une annonce, tu verras se alquilan.',['arriendan','se arriendan dos casas'],['se arriendan','se arriendan dos casas']],
    ['!aider','Aquí {se [ayuda]} a los niños.','Ici, on aide les enfants.','ayudan|ayudamos','Le a de a los niños introduit les personnes aidées. Le verbe reste au singulier.'],
    ['!accueil','{Se [atiende]} a los clientes por la mañana.','On reçoit les clients le matin.','atienden|atender','Les clients sont introduits par a. Même avec los clientes, dis se atiende.']
  ]),
  usage('negation','Rien, personne, jamais','daily',['no','nada','nadie','nunca','tampoco','négation'],['Relier les idées'],[
    'Après le verbe, rien et personne vont avec no. « Je ne vois rien » se dit no veo nada.',
    'Si le mot négatif vient en premier, il suffit. Nadie viene et no viene nadie veulent tous deux dire « Personne ne vient ».'
  ],'Ya no veut dire « ne… plus ». Todavía no veut dire « pas encore ».',
  ['Nunca voy en carro.','Je n’y vais jamais en voiture.'],[
    ['rien','No {quiero [nada]}.','Je ne veux rien.','algo|nadie','Pour une chose, associe no et nada.'],
    ['personne','No veo {a [nadie]}.','Je ne vois personne.','alguien|nada','Après veo, garde a devant la personne. Nadie signifie « personne ».'],
    ['avant','{[Nadie] responde}.','Personne ne répond.','alguien|nadie no','Nadie vient avant le verbe. N’ajoute pas no.',['no responde nadie','nadie contesta'],['no responde nadie','nadie contesta','no contesta nadie']],
    ['apres','{[No] funciona} nada.','Rien ne fonctionne.','nada|nadie','Nada suit le verbe. Commence par no.',['nada funciona'],['nada funciona']],
    ['jamais','No {corro [nunca]} de noche.','Je ne cours jamais la nuit.','siempre|ya','Nunca suit le verbe. On garde no au début.',['jamás','nunca corro de noche','jamás corro de noche','no corro jamás de noche'],['corro jamás','nunca corro de noche','jamás corro de noche','no corro jamás de noche']],
    ['!nonplus','Yo {[tampoco] tomo} café.','Moi non plus, je ne bois pas de café.','también|tampoco no','Pour une réponse négative en écho, utilise tampoco sans no devant tomo.',['tampoco tomo café','yo tampoco bebo café'],['tampoco bebo','tampoco tomo café','yo tampoco bebo café']],
    ['!plus','{[Ya] no} vivo aquí.','Je n’habite plus ici.','todavía|aún','Ya no marque la fin d’une situation.',['ya no vivo acá','yo ya no vivo aquí'],['ya no vivo acá','yo ya no vivo aquí']],
    ['!encore','{[Todavía] no} tengo el boleto.','Je n’ai pas encore le billet.','ya|siempre','Le billet peut encore arriver. Todavía no et aún no conviennent.',['aún','aún no tengo el boleto','todavía no tengo el pasaje','todavía no tengo el tiquete'],['aún no','aún no tengo el boleto','todavía no tengo el pasaje','todavía no tengo el tiquete']]
  ]),
  usage('questions','Qué, cuál ou quién ?', 'questions',['qué','cuál','quién','cuáles','questions','interrogatifs'],['Poser des questions'],[
    'Pour demander une définition, dis ¿Qué es…? Pour identifier une réponse ou choisir parmi plusieurs possibilités, pense à cuál.',
    'Pour une personne, choisis quién. Au pluriel, quiénes signifie « qui » et cuáles signifie « lesquels » ou « lesquelles ».'
  ],'Devant un nom, qué est très courant. En Colombie, tu entendras aussi ¿Cuál bus…? Pour demander à qui appartient un objet, utilise de quién.',
  ['¿Cuál es tu número?','Quel est ton numéro ?'],[
    ['quoi','¿{[Qué] es} eso?','Qu’est-ce que c’est ?','quién|cuándo','Tu demandes ce que c’est. Pour une définition ou une explication, choisis qué.'],
    ['nom','¿{[Cuál] es} tu apellido?','Quel est ton nom de famille ?','quién|dónde','Tu attends le nom lui-même. Dis cuál es.'],
    ['choix','De estos dos, ¿{[cuál] prefieres}?','De ces deux-là, lequel préfères-tu ?','quién|cuáles','Tu choisis un seul élément parmi les deux. Utilise cuál.'],
    ['personne','¿{[Quién] llama}?','Qui appelle ?','qué|cuándo','Tu veux identifier la personne qui appelle.'],
    ['ami','¿{Con [quién]} viajas?','Avec qui voyages-tu ?','qué|cuándo','Con vient avant quién, comme « avec » avant « qui ». Pour plusieurs personnes, quiénes convient aussi.',['quiénes','con quiénes viajas'],['con quiénes','con quiénes viajas']],
    ['!billets','¿{[Cuáles] son} tus boletos?','Quels sont tes billets ?','cuál|quiénes','On identifie plusieurs billets. Cuál devient cuáles.',['cuáles son tus tiquetes','cuáles son tus pasajes'],['cuáles son tus tiquetes','cuáles son tus pasajes']],
    ['!proprietaire','¿{De [quién]} es esta maleta?','À qui appartient cette valise ?','qué|cuándo','Le français dit « à qui ». Pour le propriétaire, dis de quién.'],
    ['!bus','¿{[Qué] bus} va al centro?','Quel bus va au centre-ville ?','quién|cuánto','Devant bus, qué convient. En Colombie, cuál bus est également courant.',['cuál','cuál bus va al centro','qué autobús va al centro'],['cuál bus','qué autobús','cuál bus va al centro','qué autobús va al centro']]
  ]),
  usage('articles','El agua, la mano…', 'objects',['el','la','los','las','genre','articles','féminin'],['Les adjectifs et les accords'],[
    'Apprends le nom avec son article. Une terminaison ne suffit pas. Dis el día et el problema, mais la mano et la foto.',
    'Certains noms féminins commencent par un a accentué à l’oral. Juste devant eux, au singulier, dis el agua ou el hambre.'
  ],'Agua reste féminin. On dit el agua fría, esta agua et, au pluriel, las aguas.',
  ['El agua está limpia.','L’eau est propre.'],[
    ['jour','Es {[el] día} de la fiesta.','C’est le jour de la fête.','la|los','Même avec sa terminaison en a, día est masculin.'],
    ['probleme','¿Cuál es {[el] problema}?','Quel est le problème ?','la|lo','Apprends le groupe el problema au masculin.'],
    ['main','Levanta {[la] mano}.','Lève la main.','el|las','Mano est féminin malgré le o final.'],
    ['photo','¿Dónde está {[la] foto}?','Où est la photo ?','el|lo','Foto est la forme courte de fotografía. Elle garde le féminin.'],
    ['eau','¿Dónde está {[el] agua}?','Où est l’eau ?','la|lo','Le premier a est accentué à l’oral. Juste devant agua au singulier, utilise el.'],
    ['!froide','El agua {está [fría]}.','L’eau est froide.','frío|frías','Le mot agua reste féminin. L’adjectif s’accorde au féminin singulier.'],
    ['!pluriel','{[Las] aguas} del río están claras.','Les eaux de la rivière sont claires.','los|el','Au pluriel, l’article féminin ordinaire revient. Dis las aguas.'],
    ['!cette','{[Esta] agua} es para ti.','Cette eau est pour toi.','este|estos','La forme spéciale el ne change pas le genre. Devant agua, choisis esta.',['esa','esa agua es para ti'],['esa agua','esa agua es para ti']]
  ]),
  usage('comparer','Aussi, autant, mieux','quantities',['tan','tanto','como','menos','mejor','peor','comparaison'],['Donner son avis'],[
    'Aussi… que devient tan… como devant un adjectif ou un adverbe. Pour comparer des quantités, utilise tanto, tanta, tantos ou tantas selon le nom.',
    'Pour une différence, utilise menos… que. « Mieux » se dit mejor et « pire » se dit peor.'
  ],'Devant un nom, mejor et peor peuvent se mettre au pluriel. Avec un verbe, garde mejor ou peor. Ellos corren mejor signifie « Ils courent mieux ».',
  ['Ana corre tan rápido como yo.','Ana court aussi vite que moi.'],[
    ['aussi','Este café es {[tan] bueno} como el otro.','Ce café est aussi bon que l’autre.','tanto|muy','Bueno est un adjectif. Pour dire « aussi bon », utilise tan bueno.'],
    ['vite','Camino tan rápido {[como] tú}.','Je marche aussi vite que toi.','que|de','Après tan, introduis le deuxième terme avec como.',['yo camino tan rápido como tú'],['yo camino tan rápido como tú']],
    ['temps','Tengo {[tanto] tiempo} como tú.','J’ai autant de temps que toi.','tan|tantos','Tiempo est un nom masculin singulier, donc tanto tiempo.',['yo tengo tanto tiempo como tú'],['yo tengo tanto tiempo como tú']],
    ['questions','Tengo {[tantas] preguntas} como tú.','J’ai autant de questions que toi.','tan|tantos','Accorde « autant de » avec preguntas, féminin pluriel.'],
    ['moins','El bus es {[menos] caro} que el taxi.','Le bus est moins cher que le taxi.','más|tan','Moins cher se dit menos caro. On peut aussi dire más barato.',['el bus es más barato que el taxi'],['más barato','el bus es más barato que el taxi']],
    ['!mieux','Ahora {duermo [mejor]} que antes.','Maintenant, je dors mieux qu’avant.','peor|más mejor','Mejor exprime déjà l’idée de mieux. Inutile d’ajouter más.'],
    ['!pire','El tráfico {es [peor]} que ayer.','La circulation est pire qu’hier.','mejor|más peor','Peor suffit pour dire « pire ».',['el tráfico está peor que ayer'],['está peor','el tráfico está peor que ayer']],
    ['!accord','Son {[mejores] opciones} para viajar.','Ce sont de meilleures options pour voyager.','mejor|mejoras','Mejor décrit ici plusieurs options. Passe au pluriel avec mejores.']
  ]),
  usage('futur','Je vais… + infinitif','time',['ir a','voy a','vas a','vamos a','futur proche','projets'],['Quel temps choisir ?'],[
    'En français, tu dis « je vais partir ». En espagnol, glisse a entre le verbe ir et l’infinitif. Voy a salir.',
    'Seul ir change selon la personne. Voy, vas, va, vamos, van. Garde ensuite a et le verbe à l’infinitif.'
  ],'« Je vais t’appeler » se dit te voy a llamar ou voy a llamarte. Le pronom se place avant voy ou se colle à l’infinitif.',
  ['Vamos a viajar mañana.','On va voyager demain.'],[
    ['je','Mañana {[voy] a viajar}.','Demain, je vais voyager.','vas|va','Pour yo, prends voy. Viajar reste à l’infinitif.',['voy a viajar mañana','mañana yo voy a viajar','yo voy a viajar mañana'],['voy a viajar mañana','mañana yo voy a viajar','yo voy a viajar mañana']],
    ['tu','¿A qué hora {[vas] a salir}?','À quelle heure vas-tu partir ?','voy|vamos','Avec tú, dis vas a salir.'],
    ['pluie','Esta noche {va [a] llover}.','Ce soir, il va pleuvoir.','de|que','Même avec la météo, garde a avant l’infinitif.',['va a llover esta noche'],['va a llover esta noche']],
    ['nous','Hoy {[vamos] a cocinar}.','Aujourd’hui, nous allons cuisiner.','van|voy','Pour nous, choisis vamos a.',['vamos a cocinar hoy','hoy nosotros vamos a cocinar'],['vamos a cocinar hoy','hoy nosotros vamos a cocinar']],
    ['amis','Mis amigos {[van] a venir}.','Mes amis vont venir.','va|vas','Avec plusieurs amis, ir prend la forme van.'],
    ['!infinitif','No voy {a [trabajar]} mañana.','Je ne vais pas travailler demain.','trabajo|trabajando','Voy indique déjà qui parle. Après a, garde trabajar à l’infinitif.',['mañana no voy a trabajar'],['mañana no voy a trabajar']],
    ['!avant','{[Te] voy a llamar} esta tarde.','Je vais t’appeler cet après-midi.','me|nos','Le pronom te peut venir avant voy. Autre possibilité, voy a llamarte.',['voy a llamarte esta tarde','esta tarde te voy a llamar','esta tarde voy a llamarte'],['voy a llamarte','voy a llamarte esta tarde','esta tarde te voy a llamar','esta tarde voy a llamarte']],
    ['!fin','¿La mochila? Voy {a [comprarla]} mañana.','Le sac à dos ? Je vais l’acheter demain.','comprarlo|comprarlas','Mochila est féminin. Colle la à comprar ou dis la voy a comprar.',['la voy a comprar mañana','voy a comprarla mañana','la mochila la voy a comprar mañana'],['la voy a comprar mañana','voy a comprarla mañana','la mochila la voy a comprar mañana']]
  ])
];
