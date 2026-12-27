// A tier is a difficulty band. The conversation's purpose and its legal
// action complements are independent of that band. All outcomes below use
// the ordinary scene interpreter, including saved draws and branch replay.
import { line as l, grammar as g } from './exchange.js';
import { variants } from './phrase-variants.js';
import { domains } from './dialogue-domains.js';
import { sources } from './connections.js';

const me=(inf,tense)=>g(inf,0,tense);
const pair=(es,fr)=>['{x}','{x2}'].map(k=>l(es.replace('@',k),fr.replace('@',k)));
const choose={plan:['x','x2'],other:['x2','x']};
const swap={plan:['plan','other'],other:['other','plan']};
const times={
  prompts:[l('¿Cuándo puedes?','Quand es-tu disponible ?'),l('¿Tienes tiempo hoy?','Tu as le temps aujourd’hui ?')],
  cue:'Propose un moment ou reporte à demain.',
  answers:[[l('Puedo esta tarde.','Je peux cet après-midi.','Esta tarde.'),l('Hoy no puedo. ¿Mañana?','Je ne peux pas aujourd’hui. Demain ?','Mañana.')]],
  reactions:[l('Esta tarde me queda bien.','Cet après-midi, ça me va.'),l('Mañana también puedo.','Demain aussi, je peux.')],
  grammar:me('poder')
};
const invite={
  prompts:[l('¿Quieres que te acompañe?','Tu veux que je t’accompagne ?'),l('¿Voy contigo?','Je viens avec toi ?')],
  cue:'Accepte la compagnie ou propose de vous retrouver après.',
  answers:[[l('Sí, vamos juntos.','Oui, allons-y ensemble.','Sí, ven conmigo.'),
    l('Mejor nos vemos después.','Retrouvons-nous plutôt après.','Nos vemos después.')]],
  reactions:[l('¡Listo! Voy contigo.','Ça marche ! Je viens avec toi.'),
    l('Bueno, me llamas después.','D’accord, appelle-moi après.')],grammar:g('ir',3)
};
const detail={
  prompts:[l('¿Quieres que te mande los detalles?','Tu veux que je t’envoie les détails ?'),
    l('¿Cómo te paso la información?','Comment je te transmets les infos ?')],
  cue:'Demande un message ou un appel.',
  answers:[[l('¿Me puedes mandar un mensaje?','Tu peux m’envoyer un message ?','Por mensaje, por favor.'),
    l('¿Me puedes llamar?','Tu peux m’appeler ?','Por teléfono, por favor.')]],
  reactions:[l('Claro, ya te escribo.','Bien sûr, je t’écris tout de suite.'),l('Listo, ya te llamo.','Ça marche, je t’appelle tout de suite.')],
  grammar:g('poder',1)
};
// The second decision belongs to the situation, even within the same
// conversation family. Each has its own feedback and grammar evidence.
const pay={
  prompts:[l('¿Cómo quieres pagar?','Tu veux payer comment ?'),l('¿En efectivo o con tarjeta?','En espèces ou par carte ?')],
  cue:'Choisis le moyen de paiement.',
  answers:[[l('Pago en efectivo.','Je paie en espèces.','En efectivo.'),l('Pago con tarjeta.','Je paie par carte.','Con tarjeta.')]],
  reactions:[l('Tengo cambio.','J’ai de la monnaie.'),l('Aquí tienes el datáfono.','Voici le terminal de paiement.')],
  grammar:me('pagar')
};
const meal={
  prompts:[l('¿Es para llevar?','C’est à emporter ?'),l('¿Para aquí o para llevar?','Sur place ou à emporter ?')],
  cue:'Choisis de rester ou de partir avec la commande.',
  answers:[[l('Me quedo aquí.','Je reste ici.','Para aquí, por favor.'),l('Es para llevar.','C’est à emporter.','Para llevar, por favor.')]],
  reactions:[l('Hay una mesa libre al fondo.','Il y a une table libre au fond.'),l('Te doy una bolsa.','Je te donne un sac.')],
  grammar:g('ser',2)
};
const example={
  prompts:[l('¿Cómo te puedo ayudar?','Comment puis-je t’aider ?'),l('¿Qué te ayudaría más?','Qu’est-ce qui t’aiderait le plus ?')],
  cue:'Demande un exemple ou propose de parler plus lentement.',
  answers:[[l('¿Puedes darme un ejemplo?','Peux-tu me donner un exemple ?','Dame un ejemplo, por favor.'),
    l('¿Puedes hablar más despacio?','Peux-tu parler plus lentement ?','Más despacio, por favor.')]],
  reactions:[l('Claro, vamos a ver un ejemplo.','Bien sûr, voyons un exemple.'),l('Sí, voy a hablar más despacio.','Oui, je vais parler plus lentement.')],
  grammar:g('poder',1)
};
const help={
  prompts:[l('¿Por dónde empezamos?','Par où commence-t-on ?'),l('¿Quieres que empiece yo?','Tu veux que je commence ?')],
  cue:'Propose de commencer ou laisse l’autre personne commencer.',
  answers:[[l('Yo puedo empezar.','Je peux commencer.','Empiezo yo.'),l('Empieza tú, por favor.','Commence, s’il te plaît.','Puedes empezar tú.')]],
  reactions:[l('Te sigo.','Je te suis.'),l('Bueno, mira cómo lo hago.','D’accord, regarde comment je fais.')],
  grammar:me('poder')
};
function followUp(verb){
  if(['comprar','reservar','color'].includes(verb))return pay;
  if(['pedir','cantidad'].includes(verb))return meal;
  if(['repasar','repetir'].includes(verb))return example;
  if(['fotografiar','visitar','observar','tomar','buscar','-'].includes(verb))return invite;
  if(['limpiar','mover','grabar','practicar','describir','revisar'].includes(verb))return help;
  if(verb==='descansar')return {
    prompts:[l('¿Dónde paramos?','Où s’arrête-t-on ?')],cue:'Choisis entre le soleil et l’ombre.',
    answers:[[l('Prefiero estar a la sombra.','Je préfère être à l’ombre.','A la sombra.'),l('Prefiero estar al sol.','Je préfère être au soleil.','Al sol.')]],
    reactions:[l('Hay un árbol cerca.','Il y a un arbre à proximité.'),l('Aquí se está bien.','On est bien ici.')],grammar:me('preferir')
  };
  return detail;
}
const check={
  prompts:[l('Entonces, ¿vamos a {other}?','Alors, on va {other} ?'),l('A ver si entendí bien. ¿Quieres {other}?','Voyons si j’ai bien compris. Tu veux {other} ?')],
  cue:'Corrige le malentendu ou accepte finalement de changer.',
  answers:[[l('No, quiero {plan}.','Non, je veux {plan}.','No, prefiero {plan}.'),
    l('Bueno, cambiemos. Quiero {other}.','Bon, changeons. Je veux {other}.','Sí, quiero {other}.')]],
  select:swap,grammar:me('querer')
};


function start(context,questions){
  return questions.map(([es,fr])=>l(context.es+' '+es,context.fr+' '+fr));
}
function options(context){
  return {
    prompts:start(context,[
      ['¿Qué prefieres: {x} o {x2}?','Tu préfères {x} ou {x2} ?'],
      ['Podemos {x} o {x2}. ¿Qué te parece?','On peut {x} ou {x2}. Tu en penses quoi ?'],
      ['¿Te gustaría {x}? También podemos {x2}.','Tu aimerais {x} ? On peut aussi {x2}.']]),
    cue:'Choisis entre « {x} » et « {x2} ».',
    answers:[pair('Prefiero @.','Je préfère @.'),pair('Quiero @.','Je veux @.')].map(row=>
      row.map((option,i)=>{
        const k=i?'x2':'x';
        const short='{'+k+'Object}';
        return {...option,alternatives:['Prefiero {'+k+'}.','Quiero {'+k+'}.',
          ...(['llamar','descansar','-'].includes(context.verb)?[]:['Prefiero '+short+'.','Quiero '+short+'.']),short,'{'+k+'}']};
      })),
    select:choose,grammar:[me('preferir'),me('querer')]
  };
}
function message(context){
  return {
    prompts:start(context,[
      ['Ana me dejó un mensaje. ¿Quiere {x} o {x2}?','Ana m’a laissé un message. Elle veut {x} ou {x2} ?'],
      ['No escuché bien a Ana. ¿Va a {x} o a {x2}?','J’ai mal entendu Ana. Elle va {x} ou {x2} ?'],
      ['¿Qué dijo Ana? ¿Quiere {x} o prefiere {x2}?','Qu’a dit Ana ? Elle veut {x} ou elle préfère {x2} ?']]),
    cue:'Joue le rôle de son ami. Choisis son projet et réponds pour elle.',
    answers:[pair('Ella quiere @.','Elle veut @.'),pair('Ana va a @.','Ana va @.')].map(row=>
      row.map((option,i)=>{
        const k=i?'{x2}':'{x}';
        return {...option,alternatives:['Ana quiere '+k,'Ella quiere '+k,'Quiere '+k,
          'Ana va a '+k,'Ella va a '+k,'Va a '+k]};
      })),
    grammar:[g('querer',2),g('ir',2)],select:choose
  };
}
const join={
  prompts:[l('¿Y tú qué vas a hacer?','Et toi, qu’est-ce que tu vas faire ?')],
  cue:'Fais comme Ana ou choisis l’autre possibilité.',
  answers:[[l('Yo también voy a {plan}.','Moi aussi, je vais {plan}.'),
    l('Yo voy a {other}.','Moi, je vais {other}.')]],grammar:me('ir'),
  reactions:[l('Entonces los dos quieren {plan}.','Alors vous voulez tous les deux {plan}.'),
    l('Entiendo. Ana va a {plan} y tú vas a {other}.','Je comprends. Ana va {plan} et toi, tu vas {other}.')]
};
const constraint={
  prompts:[l('Para {plan} tenemos que esperar hasta mañana. Hoy sí podemos {other}. ¿Qué hacemos?','Pour {plan}, il faut attendre demain. Aujourd’hui, on peut {other}. On fait quoi ?'),
    l('Hoy solo podemos {other}. ¿Cambiamos o esperamos hasta mañana?','Aujourd’hui, on peut seulement {other}. On change ou on attend demain ?')],
  cue:'Garde ton choix pour demain ou change de plan pour aujourd’hui.',
  answers:[[l('Podemos esperar hasta mañana para {plan}.','On peut attendre demain pour {plan}.'),
    l('Podemos {other} hoy.','On peut {other} aujourd’hui.')]],grammar:g('poder',3),
  select:swap,reactions:[l('Mañana tengo tiempo.','Demain, j’ai le temps.'),l('Eso sí se puede hacer hoy.','Ça, on peut le faire aujourd’hui.')]
};
// Amounts, colours and durations have no inherent scheduling constraint.
// Give another participant a different preference instead.
const negotiate={
  prompts:[l('Tú quieres {plan}, pero Luis prefiere {other}. ¿Qué hacemos?',
    'Tu veux {plan}, mais Luis préfère {other}. On fait quoi ?'),
    l('Luis propone {other}. ¿Cambiamos de idea?','Luis propose de {other}. On change d’avis ?')],
  cue:'Défends ton choix ou accepte la proposition de Luis.',
  answers:[[l('Podemos {plan}, como dijimos.','On peut {plan}, comme prévu.','Prefiero {plan}.'),
    l('Bueno, podemos {other}.','Bon, on peut {other}.','Podemos {other}.')]],
  grammar:g('poder',3),select:swap,
  reactions:[l('Entiendo.','Je comprends.'),l('Bueno, como dice Luis.','D’accord, comme le dit Luis.')]
};
const delegate={
  prompts:[l('¿Quién va a avisarle a Ana?','Qui va prévenir Ana ?'),l('Ana todavía no sabe nada. ¿Quién le cuenta?','Ana n’est pas au courant. Qui le lui dit ?')],
  cue:'Propose de prévenir Ana ou demande à ton ami de le faire.',
  answers:[[l('Yo puedo avisarle.','Je peux la prévenir.','Yo le aviso.'),l('¿Puedes avisarle tú?','Tu peux la prévenir, toi ?','Avísale tú, por favor.')]],
  grammar:me('poder'),reactions:[l('Gracias. Dile que vamos a {plan}.','Merci. Dis-lui qu’on va {plan}.'),
    l('Claro. Le digo que vamos a {plan}.','Bien sûr. Je lui dis qu’on va {plan}.')]
};
const reported={
  prompts:[l('Perdón, ¿dijiste que Ana quería {other}?','Pardon, tu as dit qu’Ana voulait {other} ?')],
  cue:'Rectifie le message ou annonce un changement.',
  answers:[[l('No, ella quiere {plan}.','Non, elle veut {plan}.'),l('Cambió de opinión. Ahora quiere {other}.','Elle a changé d’avis. Elle veut maintenant {other}.')]],
  grammar:g('querer',2),select:swap
};
const why={
  prompts:[l('¿Por qué lo dices?','Pourquoi dis-tu ça ?'),l('¿Cómo lo sabes?','Comment le sais-tu ?')],
  cue:'Précise si tu as parlé à Ana ou si tu as lu son message.',
  answers:[[l('Hablé con ella esta mañana.','Je lui ai parlé ce matin.'),
    l('No hablé con ella, pero leí su mensaje.','Je ne lui ai pas parlé, mais j’ai lu son message.')]],grammar:me('hablar','pret'),
  reactions:[l('Gracias por aclararlo.','Merci pour la précision.'),l('Gracias, voy a leerlo también.','Merci, je vais le lire aussi.')]
};
function past(){
  return {
    prompts:[['Ayer había dos ideas: {x} y {x2}. ¿Cuál era el plan al principio?',
      'Hier, on avait deux idées, {x} et {x2}. Quel était le projet au départ ?'],
      ['Ayer hablamos de dos cosas: {x} y {x2}. ¿Qué querías hacer primero?',
        'Hier, on a parlé de deux choses, {x} et {x2}. Que voulais-tu faire en premier ?']].map(([es,fr])=>l(es,fr)),
    cue:'Décris ton intention de départ.',
    answers:[pair('Al principio quería @.','Au début, je voulais @.'),pair('Mi idea era @.','Je voulais @ au départ.')].map(row=>
      row.map((option,i)=>{
        const k=i?'{x2}':'{x}';
        return {...option,alternatives:['Mi idea era '+k,'Al principio quería '+k,'Quería '+k]};
      })),
    grammar:[me('querer','impf'),g('ser',2,'impf')],select:choose
  };
}
const change={
  prompts:[l('¿Y qué pasó al final?','Et finalement, que s’est-il passé ?')],
  cue:'Raconte si tu as pu suivre ton plan ou si tu as dû changer.',
  answers:[[l('Al final pude {plan}.','Finalement, j’ai pu {plan}.'),
    l('No pude {plan}. Tuve que {other}.','Je n’ai pas pu {plan}. J’ai dû {other}.')]],
  grammar:me('poder','pret'),select:swap
};
const result={
  prompts:[l('¿Qué tal te fue?','Comment ça s’est passé ?')],
  cue:'Donne ton avis en expliquant la difficulté.',
  answers:[[l('Me fue bien porque tuve ayuda.','Ça s’est bien passé parce que j’ai eu de l’aide.'),
    l('Me costó mucho porque no tuve tiempo.','J’ai eu du mal parce que je n’ai pas eu le temps.')]],
  grammar:me('tener','pret'),reactions:[l('Qué bueno que te ayudaron.','Tant mieux si on t’a aidé.'),l('Con tan poco tiempo es difícil.','Avec si peu de temps, c’est difficile.')]
};
const again={
  prompts:[l('¿Y si pudieras volver a empezar?','Et si tu pouvais recommencer ?')],
  cue:'Garde ton choix final ou explique ce que tu changerais.',
  answers:[[l('Volvería a {plan}.','Je choisirais à nouveau de {plan}.'),l('Esta vez preferiría {other}.','Cette fois, je préférerais {other}.')]],
  grammar:me('preferir','cond'),select:swap
};
const advice={
  prompts:[l('Ana y Luis también tienen que elegir. ¿Qué les aconsejas?','Ana et Luis doivent choisir aussi. Que leur conseilles-tu ?')],
  cue:'Conseille-leur une option ou propose-leur d’attendre.',
  answers:[[l('Ellos deberían {plan}.','Ils devraient {plan}.'),l('Deberían esperar un poco.','Ils devraient attendre un peu.')]],
  grammar:g('deber',4,'cond'),reactions:[l('Les voy a proponer eso.','Je vais leur proposer ça.'),l('Les diré que no hay prisa.','Je leur dirai que ça ne presse pas.')]
};
const fallback={
  prompts:[l('Y si no podemos {plan} sin ayuda, ¿qué hacemos?','Et si on ne peut pas {plan} sans aide, on fait quoi ?')],
  cue:'Propose une solution de rechange ou demande de l’aide.',
  answers:[[l('En ese caso, podríamos {other}.','Dans ce cas, on pourrait {other}.'),
    l('Podríamos pedir ayuda para {plan}.','On pourrait demander de l’aide pour {plan}.')]],
  grammar:g('poder',3,'cond'),select:{backup:['other','help']},
  reactions:[l('Anoto la segunda opción.','Je note la deuxième option.'),l('Podemos llamar a Luis.','On peut appeler Luis.')]
};
const groupBackup={
  prompts:[l('Y si los demás no quieren {plan}, ¿qué hacemos?',
    'Et si les autres ne veulent pas {plan}, on fait quoi ?')],
  cue:'Change de proposition ou suggère de voter.',
  answers:[[l('En ese caso, podríamos {other}.','Dans ce cas, on pourrait {other}.'),
    l('Podríamos votar.','On pourrait voter.')]],
  grammar:g('poder',3,'cond'),select:{backup:['other','vote']},
  reactions:[l('Anoto la segunda opción.','Je note la deuxième option.'),l('Así todos pueden opinar.','Comme ça, chacun peut donner son avis.')]
};
const decide={
  prompts:[l('Entonces, si hay un problema, podemos {backup}. ¿Qué les digo a los demás?',
    'Donc, en cas de problème, on peut {backup}. Que dois-je dire aux autres ?')],
  cue:'Confirme la priorité ou demande un délai avant de décider.',
  answers:[[l('Diles que queremos {backup} si hay un problema.','Dis-leur qu’on veut {backup} en cas de problème.'),
    l('Todavía no sabemos. Te aviso esta noche.','On ne sait pas encore. Je te préviens ce soir.')]],
  grammar:g('querer',3),reactions:[l('Listo. Les cuento cuál es el plan B.','D’accord. Je leur explique le plan B.'),
    l('De acuerdo. Espero tu mensaje esta noche.','D’accord. J’attends ton message ce soir.')]
};

function purposes(context){
  const pick=options(context), relay=message(context);
  const scheduled=['tomar','enviar','confirmar','reservar','visitar','llamar'].includes(context.verb);
  const needsHelp=['tomar','revisar','limpiar','buscar','enviar','grabar','describir','repasar'].includes(context.verb);
  return [
    ['prefer','Exprimer une préférence',1,[pick,followUp(context.verb)]],
    ['relay','Transmettre un message',1,[relay,join]],
    ['compromise','Trouver un compromis',2,[pick,scheduled?constraint:negotiate,check,delegate]],
    ['clarify','Lever un malentendu',2,[relay,reported,why,join]],
    ['account','Raconter un changement',3,[past(),change,result,again,advice]],
    ['backup','Prévoir un plan B',3,[pick,times,check,needsHelp?fallback:groupBackup,decide]]
  ];
}

// Article contractions are part of the verb frame. Never infer agreement
// across languages. The heading and action travel together on every draw.
function action(source,es,fr,variant){
  if(es==='-')return l(source.es,source.fr);
  if(es==='cantidad')return l('pedir '+source.es+' arepas','commander '+source.fr+' arepas');
  if(es==='descansar')return l('descansar '+source.es,'faire une pause de '+source.fr);
  if(es==='color'){
    const c=source.es,f=source.fr;
    const fem={bleu:'bleue',noir:'noire',blanc:'blanche',vert:'verte',gris:'grise',violet:'violette'};
    return variant?l('comprar la gorra '+c.replace(/o$/,'a'),'acheter la casquette '+(fem[f]||f)):
      l('comprar el bolso '+c,'acheter le sac '+f);
  }
  const obj=es==='llamar'?source.es.replace(/^el /,'al '):source.es;
  return l(es+' '+obj,fr+' '+source.fr.replace(/ \([^)]*\)$/,''));
}

// Only complete, reviewed complements can be swapped in the action.
// The beginner article-free answer is not necessarily grammatical here.
// Pin the reviewed surface list so future word imports require a new check.
const equivalents=new Set([
  'un café negro','una infusión','danzar','andar','el autobús','el emparedado','el papagayo','el mico',
  'naranja','rosa','violeta','café','el almacén','la senda','el descenso','el cuarto','el corredor',
  'el aseo','la tarjeta postal','el email','el e-mail','el fichero','la exhibición','el básquetbol','el básquet',
  'el reporte','la atmósfera','el lugar','el vocablo','la contestación','la mochila','la cartera','el punto de reunión'
]);
export function domainGoals([i,title,es,fr,verb,verbFr,terms]){
  const pack='theme-'+i;
  const items=sources.find(r=>r.id===pack).group.items;
  const pool=terms.map(([a,b])=>{
    const source=items.find(c=>c.es===a && c.fr===b);
    if(!source)throw Error('Unknown bilingual role '+pack+' '+a);
    const forms=variants(a,b).filter(s=>equivalents.has(s) ||
      (a.startsWith('un jugo de ') && s===a.replace('jugo','zumo')));
    return {es:a,fr:b,key:a,source,forms};
  });
  const wording=variant=>facts=>{
    facts.vote=l('votar','voter');
    facts.help=l('pedir ayuda','demander de l’aide');
    for(const k of ['x','x2']){
      const {source,forms}=facts[k];
      const value=action(source,verb,verbFr,variant);
      const short=['-','descansar'].includes(verb)?source.es:value.es.slice(value.es.indexOf(' ')+1);
      value.binding={source,form:short,forms};
      const substitute=es=>forms.map(v=>es.slice(0,-source.es.length)+v);
      value.otherForms=substitute(value.es);
      facts[k]=value;
      facts[k+'Object']={...l(short,source.fr),otherForms:substitute(short)};
    }
  };
  const wordings=verb==='color'?[wording(0),wording(1)]:[wording(0)];
  return {pack,scenarios:purposes({es,fr,verb}).map(([name,aim,level,steps])=>({
    id:pack+'-task-'+name,title:aim+' · '+title,level,steps,slots:{x:pool},focusSlot:'x',wordings,task:name
  }))};
}
export const sharedGoals=domains.map(domainGoals);
