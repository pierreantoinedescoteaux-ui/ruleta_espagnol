// New contexts. Each exchange has a narrow decision if help is requested.
// Full replies are local to a single meaning. Never accept a bare form as a reply.
const exchanges={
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
export function exchangeFor(lesson){
  const data=exchanges[lesson.id];
  if(!data)return;
  const [partner,fr,line,others,why,replies]=data;
  const answer=line.match(/\[(.+?)\]/)[1].toLowerCase();
  return {lesson,item:{id:lesson.id+'-dialogo',partner,fr,cue:fr,why,replies,
    es:line.replace(/[\[\]]/g,''),prompt:line.replace(/\[.+?\]/,'___'),
    answer,choices:[answer,...others.split('|')]}};
}

// Only illustrate verified readings, never manufacture a translation for
// a nonsensical substitution.
const readings={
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
