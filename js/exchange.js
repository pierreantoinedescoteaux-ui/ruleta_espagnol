import { packs } from './free-data.js';

const line = (es,fr,...alternatives) => alternatives.length ? {es,fr,alternatives} : {es,fr};
const grammar = (inf,person=3,tense='pres') => ({inf,person,tense});
const days = [line('el sábado','samedi'),line('el domingo','dimanche'),line('el lunes','lundi')];
const datePrompt = line('¿Qué día te queda bien?', 'Quel jour te convient ?');
const repeatDay = day => line('¿Y si mejor nos vemos '+day.es+'?', 'Et si on se voyait plutôt '+day.fr+' ?');
const confirm = day => line('¡Listo! Nos vemos '+day.es+'.', 'Ça marche ! On se voit '+day.fr+'.');

const practiceAims = {
  run:['Rendez-vous','Choisir une allure'],
  coffee:['Choisir une table','Commander ensemble'],
  feel:['Nommer une émotion','Demander du soutien'],
};
const gentle = item => ['a un ritmo suave','a tu ritmo'].includes(item.es);
export function talkWords(id) {
  const pack = packs.find(p=>p.id===id);
  if (!pack) return [];
  return pack.groups.filter(g=>practiceAims[id].includes(g.aim)).flatMap(g=>
    g.words.map(([,es,key])=>({es,key})).filter(x=>g.aim!=='Choisir une allure' || gentle(x)).map(x=>x.key || x.es));
}

// The generator pauses on the actual question. Looking up help or rejecting
// a transcript cannot draw a new slot or commit a proposed change.
export function createExchange(id,{random=Math.random,initiator=true,focus='',profile={}}={}) {
  const pack = packs.find(p=>p.id===id);
  if (!pack) throw new RangeError('Thème inconnu');
  const pick = list => list[Math.floor(random()*list.length)];
  const rest = (list,first) => list.filter(x=>x!==first);
  const slots = aim => pack.groups.find(g=>g.aim===aim).words.map(([fr,es,key])=>({es,fr,key}));
  const focused = item => item.es===focus || item.key===focus;
  const prefer = list => list.find(focused) || pick(list);
  const name = profile?.name?.trim();
  const city = profile?.city?.trim();
  const personal = (name || city) && random()<0.35;
  const greet = (es,fr) => personal && name ? line(name+', '+es,name+', '+fr) : line(es,fr);

  function ask(aim,prompt,instruction,options,form,correct) {
    const turn = {aim,prompt,instruction,options};
    if (form) turn.grammar=form;
    if (correct != null) {
      // Only shuffle constrained answers. Decision indices carry meaning.
      const i = Math.floor(random()*options.length);
      [options[correct],options[i]] = [options[i],options[correct]];
      turn.target=i;
    }
    return turn;
  }

  // A declined invitation leaves the date open. The partner asks for a
  // replacement before accepting anything. A later change touches only day.
  function* plan(aim,action,actionFr,start) {
    const offered = pick(days);
    const invite = day => line('¿'+action+' '+day.es+'?',actionFr+' '+day.fr+' ?');
    const other = rest(days,offered);
    if (start) {
      const first = [offered,...other];
      const choice = yield ask(aim,undefined,'Invite ton amie à courir et propose un jour.',first.map(d => line(invite(d).es,invite(d).fr,
        '¿Te animas a correr '+d.es+'?')),grammar('salir'));
      return first[choice];
    }
    const proposed = invite(offered);
    const answer = yield ask(aim,greet(proposed.es,proposed.fr),'Accepte ou décline la date proposée.',[
      line('Sí, me queda bien.','Oui, ça me convient.','¡De una!'),
      line('Ese día no puedo.','Ce jour-là, je ne peux pas.','No puedo '+offered.es+'.'),
    ],grammar('poder',0));
    if (answer===0) return offered;
    const index = yield ask('Changer de jour',datePrompt,'Propose une autre date.',other.map(repeatDay),grammar('ver'));
    return other[index];
  }

  function* running() {
    let day = yield* plan('Proposer une sortie','Salimos a correr','On va courir',initiator);
    const easy = slots('Choisir une allure').filter(gentle);
    // Offer a concrete pace when the partner explicitly requests one.
    const pace = prefer([...easy,line('a seis minutos por kilómetro','à six minutes au kilomètre')]);
    const pacePrompt = pace.es==='a seis minutos por kilómetro'
      ? line('¡Listo! Esta vez quiero hacer cada kilómetro en seis minutos. ¿Te parece?',
        'Ça marche ! Cette fois, je veux faire chaque kilomètre en six minutes. Ça te va ?')
      : line('¡Listo! Pero estoy cansada. ¿Podemos ir más despacio?',
      'Ça marche ! Mais je suis fatiguée. On peut ralentir un peu ?');
    yield ask('Adapter l’allure',pacePrompt,'Propose de courir '+pace.fr+'.',[
      line('Claro, vamos '+pace.es+'.','Bien sûr, on y va '+pace.fr+'.','Vamos '+pace.es+'.','¿Corremos '+pace.es+'?'),
      line('Prefiero ir más rápido.','Je préfère aller plus vite.'),
      line('Mejor no salgamos.','Mieux vaut ne pas sortir.'),
    ],grammar('ir'),0);

    const places = [...slots('Rendez-vous'),line('junto al río','au bord de la rivière'),line('en la entrada del parque','à l’entrée du parc')];
    const first = prefer(places);
    const second = pick(rest(places,first));
    const meeting = [first,second];
    const placePrompt = personal && city
      ? line('¡Perfecto! ¿Dónde nos vemos en '+city+'?', 'Parfait ! Où se retrouve-t-on à '+city+' ?')
      : line('¡Perfecto! ¿Dónde nos vemos?', 'Parfait ! Où se retrouve-t-on ?');
    const selected = yield ask('Fixer le rendez-vous',placePrompt,'Propose un point de rencontre.',
      meeting.map(p=>line('¿Nos vemos '+p.es+'?', 'On se retrouve '+p.fr+' ?', '¿Qué tal '+p.es+'?')),grammar('ver'));
    let place = meeting[selected];
    const alternative = meeting[1-selected];
    const newDay = pick(rest(days,day));
    const change = yield ask('Ajuster le rendez-vous',
      line('Entonces, '+day.es+' '+place.es+'. ¿Te sirve?', 'Donc, '+day.fr+' '+place.fr+'. Ça te va ?'),
      'Confirme ou change un seul détail.',[
        line('Sí, así está bien.','Oui, c’est bon comme ça.','Sí, perfecto.'),
        line('Mejor nos vemos '+alternative.es+'.','Retrouvons-nous plutôt '+alternative.fr+'.'),
        repeatDay(newDay),
      ],grammar('ver'));
    if (change===1) place=alternative;
    if (change===2) day=newDay;
    // "A tu ritmo" changes perspective when repeated by the partner.
    const slow = pace.es==='a tu ritmo';
    return line('¡Hecho! Nos vemos '+day.es+' '+place.es+' y vamos '+(slow?'a mi ritmo':pace.es)+'.',
      'Marché conclu ! On se voit '+day.fr+' '+place.fr+' et on court '+(slow?'à mon rythme':pace.fr)+'.');
  }

  function* coffee() {
    const seats = slots('Choisir une table');
    const first = prefer(seats);
    const options = [first,pick(rest(seats,first))];
    const selected = yield ask('Choisir une table',initiator ? undefined : greet('¿Dónde nos sentamos?', 'Où est-ce qu’on s’assoit ?'),
      'Au café, propose un endroit pour vous asseoir.',options.map(s=>line('¿Nos sentamos '+s.es+'?', 'On s’assoit '+s.fr+' ?')));
    const seat = options[selected];
    const drinks = slots('Commander ensemble');
    const drink = prefer(drinks);
    const other = pick(rest(drinks,drink));
    yield ask('Commander ensemble',
      line('¡Listo! Hay una mesa '+seat.es+'. ¿Qué te pido?', 'Parfait ! Il y a une table '+seat.fr+'. Je te commande quoi ?'),
      'Demande '+drink.fr+'.',[
        line('¿Me pides '+drink.es+'?', 'Tu me commandes '+drink.fr+' ?',drink.es+', por favor.'),
        line('¿Me pides '+other.es+'?', 'Tu me commandes '+other.fr+' ?'),
      ],grammar('pedir',1),0);
    const food = prefer(slots('Partager'));
    const share = yield ask('Partager ou refuser',line('¿Compartimos '+food.es+'?', 'On partage '+food.fr+' ?'),
      'Accepte ou refuse poliment.',[
        line('Sí, compartamos.','Oui, partageons.','Sí, gracias.'),
        line('No, gracias. Solo quiero la bebida.', 'Non merci. Je veux juste la boisson.','No, gracias.'),
      ],grammar('querer',0));
    const next = prefer(slots('Parler de ses projets'));
    const invitation = line('Después del café, ¿te gustaría '+next.es+'?', 'Après le café, ça te dirait de '+next.fr+' ?');
    const when = yield ask('Proposer la suite',invitation,'Accepte, reporte à demain ou décline.',[
      line('Sí, vamos después del café.', 'Oui, allons-y après le café.','Sí, vamos.'),
      line('Hoy no puedo. ¿Vamos mañana?', 'Aujourd’hui, je ne peux pas. On y va demain ?'),
      line('Gracias, pero prefiero volver a casa.', 'Merci, mais je préfère rentrer chez moi.'),
    ],grammar('ir'));
    const order = share===0 ? line(drink.es+' y '+food.es+' para compartir',drink.fr+' et '+food.fr+' à partager') : drink;
    const plans = [line('Vamos después del café.','On y va après le café.'),line('Vamos mañana.','On y va demain.'),line('No hay problema.','Pas de souci.')];
    return line(plans[when].es+' Ya pedí '+order.es+'.',plans[when].fr+' J’ai commandé '+order.fr+'.');
  }

  function* feelings() {
    const moods = slots('Nommer une émotion');
    const start = prefer(moods);
    const choices = [start,pick(rest(moods,start))];
    const mood = choices[yield ask('Raconter une émotion',initiator ? undefined :
      greet('¿Qué sentiste al escuchar la noticia?', 'Qu’as-tu ressenti en apprenant la nouvelle ?'),
      'Dis ce que tu as ressenti en apprenant la nouvelle.',choices.map(x=>line('Al escuchar la noticia, sentí '+x.es+'.',
        'En apprenant la nouvelle, j’ai ressenti '+x.fr+'.','Sentí '+x.es+'.')),grammar('sentir',0,'pret'))];
    const positive = mood.es==='alegría';
    const talk = yield ask('Choisir quand en parler',positive
      ? line('¡Qué alegría! ¿Me cuentas más?', 'Quelle joie ! Tu m’en dis plus ?')
      : line('Gracias por contármelo. ¿Quieres hablar de eso?', 'Merci de me le raconter. Tu veux en parler ?'),
      'Choisis de parler maintenant ou plus tard.',[
        line('Sí, quiero hablar ahora.', 'Oui, je veux parler maintenant.'),
        line('Prefiero hablar después.', 'Je préfère en parler plus tard.'),
      ],grammar('querer',0));
    const needs = slots('Demander du soutien');
    const need = prefer(needs);
    const other = pick(rest(needs,need));
    yield ask('Demander du soutien',line('Claro. ¿Qué necesitas?', 'Bien sûr. De quoi as-tu besoin ?'),
      'Exprime ton besoin · '+need.fr+'.',[
        line('Solo necesito '+need.es+'.', 'J’ai juste besoin de '+need.fr+'.','Necesito '+need.es+'.'),
        line('Solo necesito '+other.es+'.', 'J’ai juste besoin de '+other.fr+'.'),
      ],grammar('necesitar',0),0);
    if (talk===0) {
      const askBack = yield ask('Prendre des nouvelles', line('Cuenta conmigo.', 'Compte sur moi.'),
        'Pose une question en retour.',[
          line('¿Y tú, cómo te sientes?', 'Et toi, comment te sens-tu ?'),
          line('¿Y tú, qué necesitas?', 'Et toi, de quoi as-tu besoin ?'),
        ],grammar('sentir',1));
      return askBack===0 ? line('Hoy me siento bien, gracias.', 'Aujourd’hui, je me sens bien, merci.')
        : line('Un poco de tiempo para mí.', 'Un peu de temps pour moi.');
    }
    const day = yield* plan('Prévoir un moment pour parler','Salimos a caminar','On va marcher',false);
    return confirm(day);
  }

  const scene = ({run:running,feel:feelings,coffee})[id]();
  let current = scene.next();
  return {
    get turn() { return current.done ? null : current.value; },
    choose(index) {
      if (current.done || !Number.isInteger(index)) return null;
      const {options,target} = current.value;
      if (!options[index] || (target != null && target!==index)) return null;
      current = scene.next(index);
      return current.done ? {reply:current.value} : {};
    },
  };
}
