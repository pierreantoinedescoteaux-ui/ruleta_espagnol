// New contexts. Each exchange has a narrow decision if help is requested.
// Full replies are local to a single meaning. Never accept a bare form as a reply.
const exchanges={
  impersonnel:['¿Puedo pagar con tarjeta?','Oui, ici on accepte les cartes.','Sí, aquí se [aceptan] tarjetas.','acepta|aceptar','Tarjetas est au pluriel. L’accord se fait avec les cartes que l’on accepte.',['Aquí se aceptan tarjetas','Sí, se aceptan tarjetas','Sí, acá se aceptan tarjetas','Sí, se aceptan tarjetas aquí','Sí, aquí se aceptan las tarjetas']],
  negation:['¿Hay alguien en casa?','Non, il n’y a personne.','No, no hay [nadie].','alguien|nada','Avec hay, place no avant le verbe et nadie après. Le premier no répond à la question.',['No hay nadie','No hay nadie en casa','No, no hay nadie en casa','En casa no hay nadie']],
  questions:['¿Quieres una de estas camisetas?','Laquelle est la moins chère ?','¿[Cuál] es la más barata?','qué|quién','Tu choisis un seul t-shirt parmi ceux qu’on te propose. Utilise cuál.',['¿Cuál cuesta menos?','¿Cuál es la más económica?','¿Cuál de estas es la más barata?','¿Cuál es la menos cara?']],
  articles:['¿Qué necesitas para el viaje?','Il me faut la carte de Cali.','Necesito [el] mapa de Cali.','la|los','« La carte » se dit ici el mapa. Malgré le a final, ce nom est masculin.',['Yo necesito el mapa de Cali','Me hace falta el mapa de Cali']],
  comparer:['¿Qué tal los dos hoteles?','Le deuxième est aussi bon que le premier.','El segundo es [tan] bueno como el primero.','tanto|más','Tu les trouves aussi bons l’un que l’autre. Utilise tan devant bueno et como devant el primero.',['El segundo es igual de bueno que el primero','El segundo hotel es tan bueno como el primero','El segundo es tan bueno como el primer hotel']],
  futur:['¿Qué vas a hacer el domingo?','Je vais rendre visite à ma grand-mère.','Voy [a] visitar a mi abuela.','de|que','Le premier a introduit l’action prévue, visitar. Le second introduit la personne, mi abuela.',['Yo voy a visitar a mi abuela','Voy a visitar a mi abuela el domingo','El domingo voy a visitar a mi abuela','Voy a ir a ver a mi abuela']],
  lieux:['¿De dónde vienes?','Je viens de Cali.','Vengo [de] Cali.','a|en','De indique ton point de départ.',['Yo vengo de Cali']],
  temps:['¿Desde cuándo vives aquí?','J’habite ici depuis mars.','Vivo aquí [desde] marzo.','hace|hasta','Mars est le point de départ. Une durée prendrait desde hace.',['Yo vivo aquí desde marzo','Desde marzo vivo aquí','Vivo acá desde marzo']],
  regime:['¿Qué haces?','Je pense à toi.','Pienso [en] ti.','a|de','Après pensar, emploie en même si le français dit « à toi ».',['Yo pienso en ti','En ti pienso']],
  para:['¿Para quién es el libro?','Le livre est pour toi.','El libro es [para] ti.','por|de','Tu en es le destinataire. Es por ti voudrait dire « C’est à cause de toi » ou « C’est grâce à toi ».',['Es para ti']],
  gustar:['¿Te gusta el cine?','J’aime le cinéma.','[Me] gusta el cine.','le|te','Le cinéma me plaît. Place me devant gusta.',['A mí me gusta el cine','Sí, me gusta el cine']],
  objets:['¿Tienes la llave?','Je l’ai.','[La] tengo.','le|lo','La llave est féminin. Place la avant tengo.',['Yo la tengo','Sí, la tengo','La tengo yo']],
  reflexifs:['¿A qué hora te levantas?','Je me lève à sept heures.','[Me] levanto a las siete.','se|te','C’est moi qui me lève. Me précède levanto.',['Yo me levanto a las siete','A las siete me levanto']],
  possessifs:['¿De quién es el libro?','Il est à moi.','Es [mío].','mía|mi','El libro est masculin. Après es, choisis mío.',['El libro es mío','Es el mío']],
  accords:['¿Cuándo corres?','Je cours tous les jours.','Corro [todos] los días.','todo|todas','Días est masculin pluriel, donc todos los días.',['Todos los días corro','Yo corro todos los días','Corro cada día','Cada día corro']],
  auxiliaires:['¿Puedes salir?','Je dois travailler.','Tengo [que] trabajar.','de|a','Entre tener et un infinitif, ajoute que.',['Yo tengo que trabajar','Debo trabajar','Yo debo trabajar']],
  liens:['¿Qué idiomas hablas?','Je parle français et anglais.','Hablo francés [e] inglés.','y|o','Devant le son i de inglés, y devient e.',['Yo hablo francés e inglés']],
  expressions:['¿Qué quieres hacer?','J’ai envie de voyager.','Tengo ganas [de] viajar.','a|en','Pour « avoir envie de », pense au bloc tener ganas de.',['Yo tengo ganas de viajar','Me dan ganas de viajar']]
};
// A later encounter changes the situation and the reply, while keeping
// the same construction. The original exchanges and IDs remain stable.
const laterExchanges={
  lieux:['¿Adónde vas?','Je vais au marché.','Voy [al] mercado.','a el|del','Pour aller à el mercado, réunis a et el en al.',['Yo voy al mercado','Me voy al mercado','Yo me voy al mercado']],
  temps:['¿Hasta qué hora trabajas hoy?','Je travaille jusqu’à quatre heures.','Trabajo [hasta] las cuatro.','desde|en','Hasta indique quand tu finis. Desde indiquerait le début.',['Yo trabajo hasta las cuatro','Hoy trabajo hasta las cuatro','Trabajo hasta las cuatro de la tarde']],
  regime:['¿Quién decide?','Ça dépend de toi.','Depende [de] ti.','a|en','Après depender, garde de. Pour « toi », utilise ti.',['Eso depende de ti','Todo depende de ti','De ti depende']],
  para:['¿Por qué no saliste?','Je suis resté à la maison à cause du froid.','Me quedé en casa [por] el frío.','para|a','Le froid explique pourquoi tu es resté chez toi. Pour la cause, prends por.',['Yo me quedé en casa por el frío','Por el frío me quedé en casa','Me quedé en la casa por el frío','Me quedé en casa porque hacía frío']],
  gustar:['¿Qué te gusta comer?','J’aime les empanadas.','Me [gustan] las empanadas.','gusta|gustas','L’accord se fait avec las empanadas, au pluriel.',['A mí me gustan las empanadas','Las empanadas me gustan']],
  objets:['¿Le mandaste el mensaje a Ana?','Oui, je le lui ai envoyé.','Sí, [se] lo mandé.','le|la','Se remplace le devant lo. Le message est masculin en espagnol.',['Se lo mandé','Sí, se lo envié','Se lo envié','Sí, ya se lo mandé','Sí, ya se lo envié']],
  reflexifs:['¿Cuándo te duchas?','Je me douche le soir.','[Me] ducho por la noche.','te|se','Avec yo, me indique que tu fais l’action sur toi-même.',['Yo me ducho por la noche','Por la noche me ducho','Me ducho en la noche','Me baño por la noche','Me baño en la noche','Me ducho de noche']],
  possessifs:['¿Es tu mochila?','Non, la mienne est bleue.','No, la [mía] es azul.','mi|mío','Devant es azul, la mía reprend la mochila, un nom féminin.',['La mía es azul','No, mi mochila es azul','Mi mochila es azul']],
  accords:['¿Dónde corres los domingos?','Je cours dans le même parc.','Corro en el [mismo] parque.','misma|mismos','Même s’accorde avec el parque. Choisis mismo au masculin singulier.',['Yo corro en el mismo parque','Los domingos corro en el mismo parque','Corro en el mismo parque los domingos']],
  auxiliaires:['¿Podemos ir sin reserva?','Il faut réserver une table.','Hay [que] reservar una mesa.','de|a','Pour une obligation générale, pense à hay que suivi de l’infinitif.',['Hay que reservar mesa','No, hay que reservar una mesa','Se tiene que reservar una mesa','Tenemos que reservar una mesa']],
  liens:['¿Qué vas a traer?','Je vais apporter du pain et du fromage.','Voy a traer pan [y] queso.','e|o','Queso commence par le son k. Le « et » ordinaire, y, convient.',['Yo voy a traer pan y queso','Voy a llevar pan y queso','Traeré pan y queso']],
  expressions:['¿Cuándo nos vemos?','On se voit vendredi.','Nos vemos [el] viernes.','los|en','El viernes désigne un vendredi précis. Los viernes signalerait une habitude.',['El viernes nos vemos','Nos vemos este viernes','Este viernes nos vemos']],
  impersonnel:['¿Es tranquilo el barrio?','Oui, ici on dort bien.','Sí, aquí [se] duerme bien.','me|te','Se duerme bien décrit ce que les gens vivent en général.',['Aquí se duerme bien','Sí, acá se duerme bien','Acá se duerme bien','Sí, se duerme bien aquí','Se duerme bien aquí']],
  negation:['¿Todavía juegas al fútbol?','Je ne joue plus.','Ya [no] juego.','sí|también','Ya no indique que tu as arrêté. Ya juego voudrait dire que tu joues déjà.',['Yo ya no juego','Ya no juego al fútbol','Ya no juego fútbol','No, ya no juego','No juego más']],
  questions:['¿Vas a venir a la fiesta?','À quelle heure commence-t-elle ?','¿A [qué] hora empieza?','cuál|quién','Pour demander l’heure, retiens le groupe ¿A qué hora…?',['¿A qué hora comienza?','¿A qué hora empieza la fiesta?','¿A qué hora comienza la fiesta?']],
  articles:['¿Está fría el agua?','L’eau est tiède.','[El] agua está tibia.','la|lo','Juste devant agua, dis el. Garde tibia au féminin.',['El agua está templada','Está tibia el agua','No, el agua está tibia','No, el agua está templada']],
  comparer:['¿Cómo va tu español?','Je parle mieux qu’avant.','Hablo [mejor] que antes.','peor|menos','Mejor indique que ta façon de parler a progressé.',['Yo hablo mejor que antes','Ahora hablo mejor que antes','Hablo español mejor que antes','Hablo mejor español que antes']],
  futur:['¿Qué van a hacer mañana?','Nous allons courir dans le parc.','Vamos [a] correr en el parque.','de|en','Pour annoncer ce que vous allez faire, ajoute a entre vamos et correr.',['Nosotros vamos a correr en el parque','Nosotras vamos a correr en el parque','Mañana vamos a correr en el parque','Vamos a correr en el parque mañana']]
};
export function exchangeFor(lesson,variant='first'){
  const later=variant==='later';
  const data=(later?laterExchanges:exchanges)[lesson.id];
  if(!data)return;
  const [partner,fr,line,others,why,replies]=data;
  const answer=line.match(/\[(.+?)\]/)[1].toLowerCase();
  return {lesson,item:{id:lesson.id+(later?'-rappel':'-dialogo'),partner,fr,cue:fr,why,replies,
    es:line.replace(/[\[\]]/g,''),prompt:line.replace(/\[.+?\]/,'___'),
    answer,choices:[answer,...others.split('|')]}};
}

// Only illustrate verified readings, never manufacture a translation for
// a nonsensical substitution.
const readings={
  'temps-rappel':['desde','Trabajo desde las cuatro.','Je travaille depuis quatre heures. Ici, quatre heures indique le début.'],
  'expressions-rappel':['los','Nos vemos los viernes.','On se voit le vendredi, chaque semaine.'],
  'comparer-rappel':['peor','Hablo peor que antes.','Je parle moins bien qu’avant. Peor inverse le sens.'],
  'negation-plus':['todavía','Todavía no vivo aquí.','Je n’habite pas encore ici. Ya no exprimerait la fin d’une habitude.'],
  'negation-encore':['ya','Ya no tengo el boleto.','Je n’ai plus le billet. Avec ya no, je l’avais avant.'],
  'negation-nonplus':['también','Yo también tomo café.','Moi aussi, je bois du café. También confirme une phrase affirmative.'],
  'negation-dialogo':['nada','No, no hay nada.','Non, il n’y a rien. La question portait sur les personnes.'],
  'questions-personne':['cuándo','¿Cuándo llama?','Quand appelle-t-il ou appelle-t-elle ? La question porte sur le moment.'],
  'comparer-moins':['más','El bus es más caro que el taxi.','Le bus est plus cher que le taxi. Más inverse la comparaison.'],
  'comparer-mieux':['peor','Ahora duermo peor que antes.','Je dors moins bien qu’avant. Peor exprime une dégradation.'],
  'futur-je':['vas','Mañana vas a viajar.','Demain, tu vas voyager. Vas correspond à tú.'],
  'lieux-venir':['a','Vengo a Medellín.','Je viens à Medellín. La ville est ma destination.'],
  'lieux-dialogo':['a','Vengo a Cali.','Je viens à Cali. La ville est ma destination.'],
  'lieux-cafe':['al','Salgo al café.','Je sors pour aller au café.'],
  'temps-matin':['a','Espero aquí a las ocho.','J’attends ici à huit heures. Il s’agit d’un rendez-vous.'],
  'para-cafe':['de','¿De quién es este café?','À qui appartient ce café ?'],
  'para-lluvia':['antes de','Cancelaron el partido antes de la lluvia.','Ils ont annulé le match avant la pluie.'],
  'gustar-moi':['le','Le gusta el café.','Il ou elle aime le café.']
};
export function otherReading(item,input){
  const reading=readings[item.id];
  if(!reading)return;
  const [word,es,fr]=reading;
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[¿?.!]/g,'').trim();
  const said=clean(input);
  if([word,es,es.replace(/ (Medellín|Cali)\.$/,'')].some(form=>clean(form)===said))return {es,fr};
}
