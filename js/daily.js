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

export const dailyFamilies={
  'Famille et amis':people.map(([es])=>es).join('|'),
  'Vie de quartier':places.map(([es])=>es).join('|'),
};
export const dailyTopic={
  title:'Mon quartier et mes proches',
  intro:'Parle de ta famille, décris ton quartier et propose un lieu de rencontre.',
  relatedCategories:['Repères en ville','Invitations'],
  starters:['la ciudad','el barrio','la casa','la familia','el amigo','la amiga','la gente','el país',
    'la calle','el parque','el nombre','la hermana','el hermano','el trabajo','la tienda','grande','pequeño','bonito','bueno','ocupado'],
  items:[...people,...places].map(([es,fr,en,example,translation,es2,fr2,tip])=>({
    es,fr,en,example,translation,tip,pos:/^(el|la) /.test(es)?'Nom':'Adjectif',moreExamples:[[es2,fr2]]
  })),
};
