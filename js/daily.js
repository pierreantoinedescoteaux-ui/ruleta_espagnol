// Two short contexts per sense. Each adjective keeps its citation form in
// both prompts. Feminine forms are introduced separately as agreement tips.
const people=[
  ['la persona','la personne','person','¿Quién es esa persona?','Qui est cette personne ?','Falta una persona.','Il manque une personne.'],
  ['la gente','les gens','people','La gente de aquí es muy amable.','Les gens d’ici sont très aimables.','¿Hay gente en el parque?','Il y a du monde au parc ?','« La gente » est un collectif. Le verbe reste au singulier.'],
  ['el amigo','l’ami','friend (male)','Voy a correr con un amigo.','Je vais courir avec un ami.','¿Tu amigo también baila salsa?','Ton ami danse aussi la salsa ?'],
  ['la amiga','l’amie','friend (female)','Voy a bailar con una amiga.','Je vais danser avec une amie.','¿Dónde vive tu amiga?','Où habite ton amie ?'],
  ['la familia','la famille','family','Mi familia vive en Montreal.','Ma famille habite à Montréal.','¿Tu familia es de aquí?','Ta famille est d’ici ?'],
  ['la madre','la mère','mother','Mi madre es de Cali.','Ma mère est de Cali.','¿Cómo está tu madre?','Comment va ta mère ?','Dans une conversation familière, on entend souvent « mi mamá ».'],
  ['el padre','le père','father','Mi padre toca la guitarra.','Mon père joue de la guitare.','¿A tu padre le gusta bailar?','Ton père aime danser ?','À l’oral, tu peux aussi dire « mi papá ».'],
  ['la hermana','la sœur','sister','¿Tienes una hermana?','Tu as une sœur ?','Mi hermana trabaja cerca de aquí.','Ma sœur travaille près d’ici.'],
  ['el hermano','le frère','brother','Mi hermano y yo salimos a correr.','Mon frère et moi, on sort courir.','¿Cómo se llama tu hermano?','Comment s’appelle ton frère ?'],
  ['el niño','le garçon','boy','¿Cuántos años tiene el niño?','Quel âge a le garçon ?','El niño juega en el parque.','Le garçon joue au parc.'],
  ['la niña','la petite fille','girl','La niña va en bicicleta.','La petite fille se déplace à vélo.','¿La niña ya va a la escuela?','La petite fille va déjà à l’école ?'],
  ['el nombre','le nom','name','¿Cuál es tu nombre?','Quel est ton nom ?','¿Cómo se escribe tu nombre?','Comment s’écrit ton nom ?','Pour demander le prénom de quelqu’un, « ¿Cómo te llamas? » est très naturel.'],
  ['ocupado','occupé','busy','Hoy estoy ocupado.','Aujourd’hui, je suis occupé.','¿Estás ocupado esta tarde?','Tu es occupé cet après-midi ?','Au féminin, dis « estoy ocupada ».'],
  ['cansado','fatigué','tired','Estoy cansado de tanto caminar.','Je suis fatigué d’avoir tant marché.','¿Sigues cansado?','Tu es toujours fatigué ?','Au féminin, dis « estoy cansada ».'],
  ['importante','important','important','Mi familia es muy importante para mí.','Ma famille est très importante pour moi.','¿Es importante para ti vivir cerca?','C’est important pour toi d’habiter à proximité ?'],
];
const places=[
  ['la casa','la maison','house','Mi casa queda cerca del parque.','Ma maison est près du parc.','¿Vamos a tu casa?','On va chez toi ?','« En casa » peut vouloir dire « chez soi ».'],
  ['la ciudad','la ville','city','¿En qué ciudad vives?','Dans quelle ville habites-tu ?','Me encanta esta ciudad.','J’adore cette ville.'],
  ['el barrio','le quartier','neighborhood','¿Qué te gusta de tu barrio?','Qu’est-ce que tu aimes dans ton quartier ?','Vivo en un barrio tranquilo.','J’habite dans un quartier tranquille.'],
  ['el país','le pays','country','¿De qué país eres?','De quel pays viens-tu ?','Quiero conocer tu país.','Je veux découvrir ton pays.'],
  ['la calle','la rue','street','¿Cómo se llama esta calle?','Comment s’appelle cette rue ?','Mi hermano vive en esta calle.','Mon frère habite dans cette rue.'],
  ['el parque','le parc','park','¿Nos vemos en el parque?','On se retrouve au parc ?','Corro por el parque los domingos.','Je cours dans le parc le dimanche.'],
  ['la tienda','le magasin','shop','Voy a la tienda de la esquina.','Je vais au magasin du coin.','¿A qué hora abre la tienda?','À quelle heure ouvre le magasin ?','En Colombie, « la tienda de la esquina » désigne souvent la petite épicerie du coin.'],
  ['la escuela','l’école','school','La escuela queda a dos cuadras.','L’école est à deux pâtés de maisons.','¿Hay una escuela cerca?','Il y a une école près d’ici ?'],
  ['el trabajo','le travail','work','¿Cómo te va en el trabajo?','Comment ça va au travail ?','Paso por aquí después del trabajo.','Je passe ici après le travail.'],
  ['la bicicleta','le vélo','bicycle','Voy al trabajo en bicicleta.','Je vais au travail à vélo.','¿Dónde puedo dejar la bicicleta?','Où puis-je laisser le vélo ?'],
  ['el carro','la voiture','car','¿Viniste en carro?','Tu es venu en voiture ?','No necesito el carro hoy.','Je n’ai pas besoin de la voiture aujourd’hui.','En Colombie, « carro » est un mot courant pour « voiture ».'],
  ['grande','grand','big','¿Es muy grande tu ciudad?','Ta ville est très grande ?','El parque es grande.','Le parc est grand.','Après le nom, « grande » garde la même forme au féminin.'],
  ['pequeño','petit','small','Vivo en un apartamento pequeño.','J’habite dans un petit appartement.','Mi barrio es pequeño.','Mon quartier est petit.','Au féminin, dis « una casa pequeña ».'],
  ['bonito','joli','pretty','¡Qué barrio tan bonito!','Quel joli quartier !','Este parque es muy bonito.','Ce parc est très joli.','Au féminin, dis « una calle bonita ».'],
  ['nuevo','nouveau','new','Hay un café nuevo en mi calle.','Il y a un nouveau café dans ma rue.','¿Ya conoces el parque nuevo?','Tu connais déjà le nouveau parc ?','Au féminin, dis « una tienda nueva ».'],
  ['bueno','bon','good','¿Es bueno el café de aquí?','Le café d’ici est bon ?','El transporte público es bueno.','Les transports en commun sont bons.','Devant un nom masculin singulier, « bueno » devient « buen ». Compare « un buen café » et « el café es bueno ».'],
  ['caro','cher','expensive','¿Es caro vivir aquí?','Ça coûte cher d’habiter ici ?','El arriendo es muy caro.','Le loyer est très cher.','En Colombie, « el arriendo » est courant pour parler du loyer.'],
  ['abierto','ouvert','open','¿Está abierto el supermercado?','Le supermarché est ouvert ?','El café sigue abierto.','Le café est encore ouvert.','Au féminin, dis « la tienda está abierta ».'],
  ['cerrado','fermé','closed','El parque ya está cerrado.','Le parc est déjà fermé.','¿Está cerrado el gimnasio los domingos?','La salle de sport est fermée le dimanche ?','Au féminin, dis « la tienda está cerrada ».'],
  ['diferente','différent','different','Mi barrio es diferente de noche.','Mon quartier est différent la nuit.','¿En qué es diferente tu ciudad?','En quoi ta ville est-elle différente ?'],
];

// Additional senses stay outside the initial twenty. The last field, when
// present, selects the observed present-tense person in each reviewed line.
const plans=[
  ['gustar','plaire','to like (to be pleasing)','Me gusta bailar salsa.','J’aime danser la salsa.','Me gustan los conciertos.','J’aime les concerts.','Ce qui plaît commande le verbe. « Me gusta » avec un infinitif ou un nom singulier, « me gustan » avec un nom pluriel.',[2,4]],
  ['quedar','se donner rendez-vous','to arrange to meet','¿Quedamos en el parque?','On se donne rendez-vous au parc ?','Podemos quedar a las cinco.','On peut se donner rendez-vous à cinq heures.','« Quedar con alguien » pour voir quelqu’un. Pour fixer le lieu, dis « quedar en… ».',[3,null]],
  ['la estación','la station','station','¿Nos vemos en la estación?','On se retrouve à la station ?','La estación queda cerca de mi casa.','La station est près de chez moi.'],
  ['el teléfono','le téléphone','phone','¿Me das tu número de teléfono?','Tu me donnes ton numéro de téléphone ?','Dejé mi teléfono en casa.','J’ai laissé mon téléphone à la maison.','En Colombie, un téléphone portable se dit souvent « el celular ».'],
  ['el minuto','la minute','minute','Dame un minuto.','Donne-moi une minute.','Llego en un minuto.','J’arrive dans une minute.'],
  ['la mañana','le matin','morning','Corro por la mañana.','Je cours le matin.','¿Estás libre esta mañana?','Tu es libre ce matin ?','« La mañana » désigne le matin. « Mañana » sans article peut vouloir dire « demain ».'],
  ['la tarde','l’après-midi','afternoon','¿Qué haces esta tarde?','Tu fais quoi cet après-midi ?','Trabajo por la tarde.','Je travaille l’après-midi.','Sans article, « tarde » peut aussi vouloir dire « tard ».'],
  ['la noche','la nuit','night','Esta noche vamos a bailar.','Ce soir, on va danser.','El barrio es tranquilo por la noche.','Le quartier est calme la nuit.','« Esta noche » peut aussi se traduire par « ce soir ».'],
  ['el tiempo','le temps','time','¿Tienes tiempo para un café?','Tu as le temps de prendre un café ?','¿Cuánto tiempo tenemos?','On a combien de temps ?'],
  ['el sol','le soleil','sun','Hoy hace sol.','Il y a du soleil aujourd’hui.','¿Nos sentamos al sol?','On s’assoit au soleil ?'],
  ['la lluvia','la pluie','rain','Me gusta correr bajo la lluvia.','J’aime courir sous la pluie.','Esperamos a que pase la lluvia.','On attend que la pluie passe.'],
  ['difícil','difficile','difficult','Es difícil encontrar la estación.','C’est difficile de trouver la station.','¿Es difícil aprender salsa?','C’est difficile d’apprendre la salsa ?'],
  ['rápido','rapide','fast','Este bus es rápido.','Ce bus est rapide.','¿Hay un camino más rápido?','Il y a un chemin plus rapide ?'],
  ['lento','lent','slow','El tráfico está lento.','La circulation est lente.','Prefiero un ritmo lento.','Je préfère un rythme lent.'],
  ['igual','pareil','the same','El precio es igual.','Le prix est le même.','Mi teléfono es igual al tuyo.','Mon téléphone est pareil au tien.'],
];
const meals=[
  ['costar','coûter','to cost','¿Cuánto cuesta el desayuno?','Combien coûte le petit-déjeuner ?','¿Cuánto cuestan dos cafés?','Combien coûtent deux cafés ?','« Cuesta » pour une chose, « cuestan » pour plusieurs.',[2,4]],
  ['probar','goûter','to taste','Quiero probar el café de aquí.','Je veux goûter le café d’ici.','¿Probamos la sopa?','On goûte la soupe ?','Avec un vêtement ou une activité, « probar » peut aussi signifier « essayer ».',[null,3]],
  ['el café','le café','coffee','¿Cómo te gusta el café?','Comment aimes-tu ton café ?','¿Quieres un café?','Tu veux un café ?','En Colombie, « un tinto » est un café noir.'],
  ['la comida','la nourriture','food','Me encanta la comida colombiana.','J’adore la cuisine colombienne.','¿Qué comida te gusta?','Quel genre de nourriture aimes-tu ?'],
  ['el desayuno','le petit-déjeuner','breakfast','¿A qué hora es el desayuno?','Le petit-déjeuner est à quelle heure ?','Yo preparo el desayuno.','C’est moi qui prépare le petit-déjeuner.'],
  ['la cena','le repas du soir','dinner','Gracias por la cena.','Merci pour le repas du soir.','¿Qué hacemos para la cena?','On prépare quoi pour le repas du soir ?','Au Québec, on dit aussi « le souper ».'],
  ['la mesa','la table','table','¿Hay una mesa para dos?','Il y a une table pour deux ?','Nos vemos en la mesa del fondo.','On se retrouve à la table du fond.'],
  ['la silla','la chaise','chair','¿Está libre esta silla?','Cette chaise est libre ?','Falta una silla.','Il manque une chaise.'],
  ['el dinero','l’argent','money','No tengo dinero en efectivo.','Je n’ai pas d’argent liquide.','¿Cuánto dinero necesitas?','Il te faut combien d’argent ?','En Colombie, « la plata » s’entend souvent pour parler d’argent.'],
  ['el precio','le prix','price','¿Cuál es el precio?','Quel est le prix ?','El precio incluye el desayuno.','Le prix comprend le petit-déjeuner.'],
  ['frío','froid','cold','Prefiero el café frío.','Je préfère le café froid.','El jugo está frío.','Le jus est froid.'],
  ['caliente','chaud','hot','El café está muy caliente.','Le café est très chaud.','¿Quieres algo caliente?','Tu veux quelque chose de chaud ?'],
  ['rico','délicieux','delicious','¡Qué rico está el café!','Qu’est-ce qu’il est bon, ce café !','El desayuno está rico.','Le petit-déjeuner est délicieux.','Pour une boisson ou un plat, « rico » exprime ici le plaisir de goûter.'],
  ['vacío','vide','empty','Mi vaso está vacío.','Mon verre est vide.','El restaurante está vacío.','Le restaurant est vide.'],
  ['malo','mauvais','bad','El servicio es malo.','Le service est mauvais.','El café no está malo.','Le café n’est pas mauvais.','Devant un nom masculin singulier, « malo » devient « mal », comme dans « un mal día ».'],
];
const routine=[
  ['despertar','réveiller','to wake someone up','No quiero despertar a mi hermana.','Je ne veux pas réveiller ma sœur.','El ruido me despierta.','Le bruit me réveille.','« Despertar a alguien » veut dire réveiller quelqu’un. Pour se réveiller, dis « despertarse ».',[null,2]],
  ['doler','faire mal','to hurt','Me duele la cabeza.','J’ai mal à la tête.','Me duelen las piernas.','J’ai mal aux jambes.','La partie du corps détermine l’accord. « Me duele » au singulier, « me duelen » au pluriel.',[2,4]],
  ['la cabeza','la tête','head','Me duele la cabeza después de correr.','J’ai mal à la tête après avoir couru.','¿Te duele la cabeza?','Tu as mal à la tête ?','Dis « me duele la cabeza » pour parler d’un mal de tête.'],
  ['el cuerpo','le corps','body','Me duele todo el cuerpo.','J’ai mal partout.','Mi cuerpo necesita descansar.','Mon corps a besoin de repos.'],
  ['la cama','le lit','bed','Todavía estoy en la cama.','Je suis encore au lit.','Me voy a la cama.','Je vais me coucher.'],
  ['el baño','les toilettes','bathroom','¿Dónde está el baño?','Où sont les toilettes ?','¿Puedo usar el baño?','Je peux utiliser les toilettes ?'],
  ['la llave','la clé','key','No encuentro la llave.','Je ne trouve pas la clé.','¿Tienes la llave de la casa?','Tu as la clé de la maison ?'],
  ['la puerta','la porte','door','Dejé la llave en la puerta.','J’ai laissé la clé dans la porte.','¿Puedes abrir la puerta?','Tu peux ouvrir la porte ?'],
  ['triste','triste','sad','Hoy estoy un poco triste.','Aujourd’hui, je suis un peu triste.','¿Por qué estás triste?','Pourquoi es-tu triste ?'],
];
const morePeople=[
  ['el hombre','l’homme','man','¿Quién es ese hombre?','Qui est cet homme ?','El hombre de la foto es mi hermano.','L’homme sur la photo, c’est mon frère.'],
  ['la mujer','la femme','woman','La mujer de la foto es mi hermana.','La femme sur la photo, c’est ma sœur.','¿Conoces a esa mujer?','Tu connais cette femme ?'],
  ['el idioma','la langue','language','¿Qué idioma hablas en casa?','Quelle langue parles-tu à la maison ?','Quiero aprender otro idioma.','Je veux apprendre une autre langue.','Malgré sa terminaison en « a », « el idioma » est masculin.'],
];
const morePlaces=[
  ['viejo','vieux','old','Vivo en un edificio viejo.','J’habite dans un vieil immeuble.','Mi carro es viejo.','Ma voiture est vieille.'],
  ['feo','laid','ugly','El edificio es feo.','L’immeuble est laid.','Ese puente me parece feo.','Je trouve ce pont laid.'],
  ['alto','haut','high','¿Cuál es el edificio más alto?','Quel est l’immeuble le plus haut ?','Ese edificio es muy alto.','Cet immeuble est très haut.'],
  ['bajo','bas','low','El techo es bajo.','Le plafond est bas.','Este edificio es más bajo.','Cet immeuble est plus bas.'],
];

export const dailyFamilies={
  'Goûts et sorties':plans.map(([es])=>es).join('|'),
  'Repas entre amis':meals.map(([es])=>es).join('|'),
  'Routine du matin':routine.map(([es])=>es).join('|'),
  'Famille et amis':[...people,...morePeople].map(([es])=>es).join('|'),
  'Vie de quartier':[...places,...morePlaces].map(([es])=>es).join('|'),
};
export const dailyTopic={
  title:'Mon quartier et mes proches',
  intro:'Parle de tes proches, partage tes goûts et propose une sortie dans ton quartier.',
  relatedCategories:['Repères en ville','Invitations'],
  starters:['la ciudad','el barrio','la casa','la familia','el amigo','la amiga','la gente','el país',
    'la calle','el parque','el nombre','la hermana','el hermano','el trabajo','la tienda','grande','pequeño','bonito','bueno','ocupado',
    'gustar','quedar','el teléfono','la tarde','el tiempo','el café','costar','el precio'],
  items:[...people,...places,...plans,...meals,...routine,...morePeople,...morePlaces].map(([es,fr,en,example,translation,es2,fr2,tip,persons])=>({
    es,fr,en,example,translation,tip,pos:persons?'Verbe':/^(el|la) /.test(es)?'Nom':'Adjectif',
    examplePersons:persons,moreExamples:[[es2,fr2]]
  })),
};
