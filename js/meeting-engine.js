import { exchangeSequence, grammar, line } from './exchange.js';

export const levels = ['Débutant','Intermédiaire','Maîtrise','Libre'];
export const lengths = [3,5,8];

// Each slot is an independently editable pair, including its preposition.
// The engine carries the selected facts forward instead of redrawing on a branch.
const meeting = {
  outing: [
    line('ir al cine','aller au cinéma'), line('tomar un café','prendre un café'),
    line('comer un helado','manger une glace'), line('dar una vuelta','faire un tour'),
  ],
  spot: [
    line('al lado de la fuente','à côté de la fontaine'),line('en la plaza','sur la place'),
    line('a la salida del metro','à la sortie du métro'),line('frente a la iglesia','devant l’église'),
  ],
  decisions: [
    {
      prompt:line('¿Invitamos a Ana?', 'On invite Ana ?'),
      instruction:'Invite Ana ou propose de rester à deux.',
      options:[
        line('Sí, yo le aviso.','Oui, je lui dis.','¡Claro!','Sí.','Sí, claro.'),
        line('Mejor solo tú y yo.','Plutôt juste toi et moi.','Prefiero que seamos solo dos.','Mejor los dos.'),
      ],
      reactions:[line('¡Qué bien!', 'Super !'),line('Listo, solo tú y yo.', 'D’accord, rien que nous deux.')],
    },
    {
      prompt:line('¿Y si comemos algo después?', 'Et si on mangeait un morceau après ?'),
      instruction:'Accepte ou explique que tu dois rentrer.',
      options:[
        line('Sí, con mucho gusto.','Oui, avec grand plaisir.','¡De una!','Sí.','Claro.'),
        line('Después tengo que volver a casa.','Après, je dois rentrer chez moi.','Tengo que volver a casa.'),
      ],
      reactions:[line('Conozco un buen lugar.','Je connais un bon endroit.'),line('Está bien, otro día.','D’accord, une autre fois.')],
    },
  ],
};

const shared={
  hour: [line('a las tres','à 15 h'),line('a las cuatro','à 16 h'),line('a las cinco','à 17 h'),line('a las seis','à 18 h')],
  day: [line('el viernes','vendredi'),line('el sábado','samedi'),line('el domingo','dimanche'),line('el jueves','jeudi')],
  repair:['day','hour'],
  complication:['social','distance'],
  opening: [line('¿Te animas a','Tu veux bien'),line('¿Quieres','Tu veux'),line('¿Tienes tiempo para','Tu peux')],
};

// Persist only the drawn indices, before the first turn. Even an abandoned
// conversation rotates. Never save typed, dictated or chosen replies here.
export function drawSlots(bank, previous={}, random=Math.random) {
  const indices={}, pairs={};
  for(const [key,values] of Object.entries(bank)) {
    const draw=except=>{
      const candidates=values.map((_,i)=>i).filter(i=>i!==except);
      return candidates[Math.floor(random()*candidates.length)] ?? 0;
    };
    const i=indices[key]=draw(previous?.[key]);
    pairs[key]=[values[i],values[draw(i)]];
  }
  return {indices,pairs};
}

export function meetingGrammar(level,length=5) {
  const list=[grammar('poder',0),grammar('preferir',0)];
  if(length>=5 || level>0)list.push(grammar('quedar'));
  if(length===8)list.push(grammar('ir',0),grammar('salir',0));
  if(level>=2) list.push(grammar('decir',3,'pret'));
  return list;
}

const ask=(prompt,instruction,options,verb)=>({prompt,instruction,options,grammar:verb});

// Generate short confirmations from the facts that the partner actually
// offered. A different date, time or destination is never discarded as filler.
const confirmations=phrases=>phrases.flatMap(text=>[text,'Sí, '+text]);
const proposals=value=>['Prefiero '+value,'Mejor '+value,'¿Qué tal '+value+'?','¿Nos vemos '+value+'?'];
const together=(a,b)=>line(a.es+' '+b.es,a.fr+' '+b.fr);
const location=(prompt,spot)=>ask(prompt,'Propose un lieu · '+spot.map(x=>x.fr).join(' ou ')+'.',
  spot.map(x=>line('Quedamos '+x.es+'.','On se retrouve '+x.fr+'.',x.es,...proposals(x.es))),grammar('quedar'));

// Each beat decides the next one from live facts. The data can change what
// the two speakers need to discuss without copying any control flow.
function* planOuting({day,outing,hour,spot,opening,decisions,repair,complication},level,length) {
  const advanced=level>=2;
  const options=[
    line('Sí, puedo '+day[0].es+'.','Oui, je peux '+day[0].fr+'.','Sí, puedo.','Sí, claro.','¡De una!','Sí.','Listo.',
      ...confirmations([day[0].es+' puedo','puedo '+day[0].es+' sin problema',day[0].es+' me sirve','perfecto']),
      'Puedo '+day[0].es),
    line('No puedo '+day[0].es+'. ¿Qué tal '+day[1].es+'?','Je ne peux pas '+day[0].fr+'. Et '+day[1].fr+' ?',
      ...proposals(day[1].es),'Puedo '+day[1].es,day[1].es+' puedo'),
  ];
  if(level===3)options.push(line('Prefiero '+outing[1].es+'.','Je préfère '+outing[1].fr+'.','Mejor '+outing[1].es+'.'));
  const intro=together(opening[0],outing[0]);
  const plan=yield ask(line(intro.es+' '+day[0].es+'?',intro.fr+' '+day[0].fr+' ?'),
    level===3?'Accepte, propose '+day[1].fr+' ou change de plan ('+outing[1].fr+').':'Accepte ou propose '+day[1].fr+'.',options,grammar('poder',0));
  const date=day[plan===1?1:0];
  let activity=outing[plan===2?1:0];
  const yes=plan===1 ? line('Ese día también puedo.','Ce jour-là aussi, je peux.') :
    plan===2 ? line('¡Me gusta más tu idea!','Je préfère ton idée !') : line('¡Qué bien!','Super !');

  // At level 1 respond to a concrete offer. At level 2 produce a time.
  // Later the partner objects and the learner can push back or compromise.
  const proposed=level===0 ? line('¿Te sirve '+hour[0].es+'?', 'Ça te va '+hour[0].fr+' ?')
    : level===1 ? line('¿A qué hora quedamos?', 'On se retrouve à quelle heure ?')
    : line('Tengo clase ese día. ¿Puedes '+hour[0].es+'?', 'J’ai cours ce jour-là. Tu peux '+hour[0].fr+' ?');
  const times=level===1 ? hour.map(h=>line('Quedamos '+h.es+'.','On se retrouve '+h.fr+'.',h.es,...proposals(h.es),'Puedo '+h.es)) : [
    line('Sí, me sirve.','Oui, ça me va.','Sí.','Sí, claro.','Sí, puedo.','Perfecto.','Listo.','Sí, '+hour[0].es+'.',
      ...confirmations([hour[0].es+' me sirve','me sirve '+hour[0].es,'puedo '+hour[0].es,hour[0].es+' puedo','nos vemos '+hour[0].es]),
      hour[0].es),
    line('Prefiero vernos '+hour[1].es+'.','Je préfère qu’on se voie '+hour[1].fr+'.',...proposals(hour[1].es),'¿Quedamos '+hour[1].es+'?',hour[1].es),
  ];
  const pick=yield ask(together(yes,proposed),level===1?'Propose '+hour[0].fr+' ou '+hour[1].fr+'.':'Confirme ou propose '+hour[1].fr+'.',
    times,level===1?grammar('quedar'):grammar('preferir',0));
  let time=hour[pick], place=advanced?null:spot[0];
  let response;
  if(length>=5) {
    const pickPlace=yield location(line('Listo, nos vemos '+time.es+'. ¿Dónde quedamos?', 'D’accord, on se voit '+time.fr+'. Où se retrouve-t-on ?'),spot);
    place=spot[pickPlace];
    if(advanced && (length===5 || complication[0]==='distance')) {
      const alternative=spot[1-pickPlace];
      const complaint=line('Me queda lejos. ¿Y si nos vemos '+alternative.es+'?', 'C’est loin pour moi. Et si on se voyait '+alternative.fr+' ?');
      const move=yield ask(complaint,'Accepte ou défends ton choix.',[
        line('Bueno, nos vemos allá.','D’accord, on se voit là-bas.','Sí.','De acuerdo.','Bueno.'),
        line('Prefiero '+place.es+' porque queda cerca de mi casa.','Je préfère '+place.fr+' parce que c’est près de chez moi.','Mejor '+place.es+'.'),
      ],grammar('preferir',0));
      if(!move)place=alternative;
      response=line('Bueno, '+place.es+'.','D’accord, '+place.fr+'.');
    } else {
      const fork=decisions[0];
      const decision=yield ask(together(line('Perfecto, '+place.es+'.','Parfait, '+place.fr+'.'),fork.prompt),
        fork.instruction,fork.options);
      response=fork.reactions[decision];
    }
    if(length===8) {
      const bus=yield ask(together(response,line('¿Cómo vas a llegar?', 'Comment vas-tu venir ?')),
        'À pied ou en bus ?',[
          line('Voy a pie.','Je viens à pied.','Voy caminando.','A pie.'),
          line('Voy en bus.','Je viens en bus.','En bus.','Voy a tomar el bus.'),
        ],grammar('ir',0));
      const trouble=bus ? line('A esa hora hay mucho tráfico.','À cette heure-là, il y a beaucoup de circulation.') :
        line('Parece que va a llover.','On dirait qu’il va pleuvoir.');
      const delay=yield ask(line(trouble.es+' ¿Cambiamos la hora?',trouble.fr+' On change d’heure ?'),
        'Garde l’heure ou décale de trente minutes.',[
          line('No, salgo más temprano.','Non, je pars plus tôt.','No, salgo antes.','No, gracias.'),
          line('Sí, media hora más tarde.','Oui, une demi-heure plus tard.','Media hora más tarde.'),
        ],grammar('salir',0));
      if(delay) time=line(time.es+' y media',time.fr+' 30');
      const notify=yield ask(line('Entonces, '+time.es+'. Si hay algún cambio, ¿cómo te aviso?', 'Alors, '+time.fr+'. Si ça change, comment je te préviens ?'),
        'Demande un message ou un appel.',[
          line('Mándame un mensaje.','Envoie-moi un message.','Escríbeme.','Envíame un mensaje.'),
          line('Llámame, por favor.','Appelle-moi, s’il te plaît.','Llámame.'),
        ]);
      response=notify ? line('Te llamo.', 'Je t’appelle.') : line('Te escribo.', 'Je t’écris.');
    }
  }
  const facts=()=>line(date.es+' '+time.es+(place?', '+place.es:''),date.fr+' '+time.fr+(place?', '+place.fr:''));
  const last=prompt=>response?together(response,prompt):prompt;
  const summary=facts();
  if(advanced) {
    // Misremember one agreed fact. Never silently replace the chosen plan.
    const wrongDay=repair[0]==='day';
    const wrong=wrongDay?day[plan===1?0:1]:hour[1-pick];
    const correct=wrongDay?date:time;
    const detail=wrongDay?together(wrong,time):together(date,wrong);
    const challenge=last(line('Un momento, ¿no dijimos '+detail.es+'?', 'Attends, on n’avait pas dit '+detail.fr+' ?'));
    const options=[
      line('No, dijimos '+correct.es+'.','Non, on a dit '+correct.fr+'.','No, '+correct.es+'.','Dijimos '+correct.es+'.'),
      line('No, quedamos '+summary.es+'.','Non, on se voit '+summary.fr+'.','Quedamos '+summary.es+'.'),
    ];
    const other=activity===outing[0]?outing[1]:outing[0];
    if(level===3)options.push(line('No, dijimos '+correct.es+'. Pero ahora prefiero '+other.es+'.',
      'Non, on a dit '+correct.fr+'. Mais maintenant, je préfère '+other.fr+'.'));
    const task=wrongDay?'Rectifie le jour.':'Rectifie l’heure.';
    const fixed=yield ask(challenge,task+(level===3?' Tu peux aussi changer le programme.':''),options,grammar('decir',3,'pret'));
    if(fixed===2)activity=other;
  } else if(level===1 && length===3) {
    place=spot[yield location(line('Perfecto. ¿Dónde quedamos?', 'Parfait. Où se retrouve-t-on ?'),spot)];
  } else if(level===1) {
    const alternative=place===spot[0]?spot[1]:spot[0];
    const move=yield ask(last(line('Hay mucha gente '+place.es+'. ¿Y si nos vemos '+alternative.es+'?',
      'Il y a beaucoup de monde '+place.fr+'. Et si on se voyait '+alternative.fr+' ?')),
      'Accepte ou insiste pour garder le lieu prévu.',[
        line('Sí, mejor.','Oui, c’est mieux.','De acuerdo.','Sí.','Claro.'),
        line('Prefiero quedarme con la primera opción.','Je préfère garder la première option.','Mejor '+place.es+'.'),
      ],grammar('preferir',0));
    if(!move)place=alternative;
  } else {
    yield ask(last(line('¿Nos vemos '+summary.es+'?', 'On se voit '+summary.fr+' ?')),'Confirme le rendez-vous.',[
      line('Sí, nos vemos allá.','Oui, on se voit là-bas.','Sí.','Sí, claro.','¡De una!','¡Listo!',
        'Sí, perfecto.',...confirmations(['nos vemos allí','nos vemos '+summary.es,'nos vemos '+time.es]),
        'Nos vemos allá.'),
      line('Perfecto, hasta '+date.es+'.','Parfait, à '+date.fr+' !','Perfecto.','Hasta '+date.es+'.'),
    ]);
  }
  const confirmed=facts();
  return line('¡Listo! Nos vemos '+confirmed.es+' para '+activity.es+'.','D’accord ! On se voit '+confirmed.fr+' pour '+activity.fr+'.');
}

// A scenario is content, not a new renderer or a transcript. Fail fast if
// an author supplies an unpaired decision or an incomplete language slot.
export function outingScenario({outing,spot,decisions}) {
  for(const list of [outing,spot]) {
    if(!Array.isArray(list) || list.length<2 || list.some(v=>!v.es || !v.fr) ||
      new Set(list.map(v=>v.es)).size!==list.length)throw new TypeError('Two distinct bilingual values required');
  }
  if(!decisions?.length || decisions.some(d=>!d.instruction || d.options.length<2 ||
    d.options.length!==d.reactions.length || [d.prompt,...d.options,...d.reactions].some(v=>!v.es || !v.fr))) {
    throw new TypeError('Each decision needs a prompt and a reaction per option');
  }
  const bank={...shared,outing,spot,decisions};
  return function start({level=0,length=5,previous,random}={}) {
    if(!levels[level] || !Number.isInteger(level))level=0;
    if(!lengths.includes(length))length=5;
    const {indices,pairs}=drawSlots(bank,previous,random);
    return Object.assign(exchangeSequence(planOuting(pairs,level,length)),{indices,level,length});
  };
}

export const createMeeting=outingScenario(meeting);
