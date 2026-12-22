// Each row has a cue (lemma), a single answer span and its contextual translation.
// The stable key uses the construction and lemma. Changing wording keeps history.
export const uses = [
  ['pres',1,'Présent','Presente','Une habitude ou un fait. « Entiendo » est le présent de entender, même si la fin ressemble à un gérondif.',
    'Entiendo la pregunta.','Je comprends la question.',[
      ['entender','No [entiendo] esta palabra.','Je ne comprends pas ce mot.'],
      ['correr','Nosotros [corremos] los domingos.','Nous courons le dimanche.'],
      ['vivir','¿Dónde [vives] tú?','Où habites-tu ?'],
      ['hablar','Mis padres [hablan] español.','Mes parents parlent espagnol.']]],
  ['ongoing',1,'Action en cours','Estar + gerundio','« Être en train de ». Pour former le gérondif, remplace -ar par -ando ou -er et -ir par -iendo. Avec llevar et une durée, on traduit par « depuis ».',
    'Estoy enviando un mensaje.','Je suis en train d’envoyer un message.',[
      ['enviar','Estoy [enviando] una foto.','Je suis en train d’envoyer une photo.'],
      ['leer','¿Qué estás [leyendo]?','Qu’est-ce que tu lis en ce moment ?'],
      ['dormir','El niño está [durmiendo].','L’enfant est en train de dormir.'],
      ['correr','Estaba [corriendo] cuando empezó a llover.','Je courais quand il a commencé à pleuvoir.'],
      ['estudiar','Llevo dos horas [estudiando].','J’étudie depuis deux heures.']]],
  ['irA',1,'Futur proche','Ir a + infinitivo','Un projet. Conjugue ir, puis ajoute a et le verbe à l’infinitif.',
    'Voy a salir.','Je vais sortir.',[
      ['comer','Yo [voy a comer] aquí.','Je vais manger ici.'],
      ['llamar','¿Tú [vas a llamar] a Ana?','Tu vas appeler Ana ?'],
      ['caminar','Nosotros [vamos a caminar] hasta el río.','Nous allons marcher jusqu’à la rivière.'],
      ['llegar','Ellos [van a llegar] tarde.','Ils vont arriver en retard.']]],
  ['pret',1,'Passé terminé','Pretérito indefinido','Un événement délimité, souvent rendu par le passé composé en français.',
    'Ayer corrí.','Hier, j’ai couru.',[
      ['hablar','Ayer yo [hablé] con Ana.','Hier, j’ai parlé avec Ana.'],
      ['comer','¿Qué [comiste] ayer?','Qu’as-tu mangé hier ?'],
      ['salir','El sábado [salimos] temprano.','Samedi, nous sommes sortis tôt.'],
      ['ir','Ellas [fueron] a Cali el lunes.','Elles sont allées à Cali lundi.']]],
  ['impf',2,'Imparfait','Pretérito imperfecto','Le décor ou une habitude passée. Compare avec « Ayer corrí », hier j’ai couru.',
    'Antes corría los domingos.','Avant, je courais le dimanche.',[
      ['correr','Antes yo [corría] por el parque.','Avant, je courais dans le parc.'],
      ['ser','Cuando [eras] niño, ¿dónde vivías?','Quand tu étais petit, où habitais-tu ?'],
      ['ir','Nosotros [íbamos] a pie.','Nous y allions à pied.'],
      ['ver','De niñas ellas [veían] el mar cada día.','Petites, elles voyaient la mer chaque jour.']]],
  ['perfect',2,'Passé composé','Pretérito perfecto compuesto','Haber au présent et un participe passé. Pour une expérience liée au présent. En Colombie, le passé simple espagnol est aussi courant.',
    'Nunca he corrido una maratón.','Je n’ai jamais couru de marathon.',[
      ['hacer','Nunca [he hecho] eso.','Je n’ai jamais fait ça.'],
      ['ver','¿Alguna vez [has visto] el mar?','As-tu déjà vu la mer ?'],
      ['llegar','Ana ya [ha llegado].','Ana est déjà arrivée.'],
      ['comer','Nosotros ya [hemos comido].','Nous avons déjà mangé.'],
      ['vivir','Siempre [han vivido] aquí.','Ils ont toujours vécu ici.']]],
  ['command',2,'Impératif','Imperativo','Une consigne. Le choix entre tú et usted change la forme. Avec no, utilise le subjonctif.',
    'Gira a la derecha.','Tourne à droite.',[
      ['girar · usted','[Gire] a la derecha.','Tournez à droite.'],
      ['venir · tú','[Ven] conmigo.','Viens avec moi.'],
      ['correr · tú','No [corras] aquí.','Ne cours pas ici.'],
      ['pasar · ustedes','[Pasen], por favor.','Entrez, s’il vous plaît.'],
      ['salir · nosotros','[Salgamos] ahora.','Sortons maintenant.']]],
  ['fut',3,'Futur simple','Futuro simple','Une prévision ou une promesse. Ajoute la terminaison à l’infinitif ou au radical irrégulier.',
    'Te llamaré mañana.','Je t’appellerai demain.',[
      ['volver','Yo [volveré] pronto.','Je reviendrai bientôt.'],
      ['tener','¿[Tendrás] tiempo el lunes?','Auras-tu le temps lundi ?'],
      ['salir','[Saldremos] a las seis.','Nous partirons à six heures.'],
      ['venir','Ellos [vendrán] mañana.','Ils viendront demain.']]],
  ['cond',3,'Conditionnel','Condicional simple','Une hypothèse ou une demande polie. Reprends le radical du futur.',
    'Me gustaría volver.','J’aimerais revenir.',[
      ['ir','Yo [iría] en bus.','J’irais en bus.'],
      ['poder','¿Me [podrías] ayudar?','Tu pourrais m’aider ?'],
      ['hacer','¿Qué [harían] ustedes?','Que feriez-vous ?'],
      ['vivir','Nosotros [viviríamos] aquí.','Nous habiterions ici.']]],
  ['subj',3,'Présent du subjonctif','Presente de subjuntivo','Après un souhait ou une nécessité. Aussi après cuando pour un événement à venir, même si le français utilise le futur.',
    'Quiero que vengas.','Je veux que tu viennes.',[
      ['llegar','Cuando yo [llegue], te aviso.','Quand j’arriverai, je te préviendrai.'],
      ['venir','Espero que [vengas] mañana.','J’espère que tu viendras demain.'],
      ['estar','Quiero que Ana [esté] aquí.','Je veux qu’Ana soit ici.'],
      ['salir','Es mejor que [salgamos] ya.','Il vaut mieux que nous partions maintenant.'],
      ['tener','Ojalá [tengan] tiempo.','Pourvu qu’ils aient le temps.']]],
  ['prior',3,'Plus-que-parfait','Pretérito pluscuamperfecto','Un événement déjà terminé au moment d’un autre. Haber à l’imparfait et un participe passé.',
    'Ya había salido.','J’étais déjà parti.',[
      ['comer','Cuando llamaste, yo ya [había comido].','Quand tu as appelé, j’avais déjà mangé.'],
      ['ver','¿Ya [habías visto] esta película?','Avais-tu déjà vu ce film ?'],
      ['llegar','Nosotros ya [habíamos llegado].','Nous étions déjà arrivés.'],
      ['hacer','Ellas ya [habían hecho] la reserva.','Elles avaient déjà fait la réservation.']]],
  ['hypothesis',3,'Imparfait du subjonctif','Imperfecto de subjuntivo','Pour imaginer une situation avec si. Le français emploie ici l’imparfait de l’indicatif. Les formes en -ra et en -se sont possibles.',
    'Si tuviera tiempo, iría.','Si j’avais le temps, j’irais.',[
      ['tener','Si yo [tuviera] dinero, viajaría.','Si j’avais de l’argent, je voyagerais.','tuviese'],
      ['poder','Si [pudieras], ¿vendrías?','Si tu pouvais, viendrais-tu ?','pudieses'],
      ['vivir','Si [viviéramos] cerca, iríamos a pie.','Si nous habitions près d’ici, nous irions à pied.','viviésemos'],
      ['ser','Si ellos [fueran] mis amigos, me llamarían.','Si c’étaient mes amis, ils m’appelleraient.','fuesen']]]
].map(([id,level,title,name,rule,es,fr,rows])=>({
  id,level,title,name,rule,es,fr,
  tasks:rows.map(([lemma,line,task,...alternatives])=>({
    id:'uso-'+id+'-'+lemma.split(' ')[0],skill:'form',title,lemma,task,alternatives,
    input:line.replace(/\[.+?\]/,'___'), model:line.match(/\[(.+?)\]/)[1], solution:line.replace(/[\[\]]/g,'')
  }))
}));
