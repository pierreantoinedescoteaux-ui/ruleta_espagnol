import { replyForms } from './phrase-variants.js';
import { packs, inFrench } from './free-data.js';

export const line = (es,fr,...alternatives) => alternatives.length ? {es,fr,alternatives} : {es,fr};
export const grammar = (inf,person=3,tense='pres') => ({inf,person,tense});
const days = [line('el sábado','samedi'),line('el domingo','dimanche'),line('el lunes','lundi')];
const datePrompt = line('¿Qué día te queda bien?', 'Quel jour te convient ?');
const repeatDay = day => line('¿Y si mejor nos vemos '+day.es+'?', 'Et si on se voyait plutôt '+day.fr+' ?');
const proposeDay = day => ({...repeatDay(day), alternatives:['¿Qué tal '+day.es+'?','¿Nos vemos '+day.es+'?']});
const confirm = day => line('¡Listo! Nos vemos '+day.es+'.', 'Ça marche ! On se voit '+day.fr+'.');

// One expression at a time. Geography, relationship and purpose stay
// distinct, so a neutral alternative can convey exactly the same intent.
const accept = {es:'¡De una!', fr:'Carrément !', neutral:'¡Claro que sí!',
  region:'Colombie', register:'familier', relationship:'entre amis', function:'accepter avec enthousiasme'};
const react = {es:'¡Qué chévere!', fr:'Trop bien !', neutral:'¡Qué bien!',
  region:'Colombie et autres pays d’Amérique latine', register:'familier', relationship:'entre proches',
  function:'réagir à une bonne nouvelle'};
const cool = {es:'¡Qué bacano!', fr:'Trop cool !', neutral:'¡Qué bien!',
  region:'Colombie', register:'familier', relationship:'entre amis', function:'montrer son enthousiasme'};
const hello = {es:'¿Qué más?', fr:'Ça va ?', neutral:'¿Cómo estás?',
  region:'Colombie', register:'familier', relationship:'entre amis', function:'saluer'};
function withExpression(local, phrase) {
  return {...line(local.es+' '+phrase.es,local.fr+' '+phrase.fr,
    phrase.es,local.neutral+' '+phrase.es,...(phrase.alternatives || [])),local};
}

const practiceAims = {
  run:['Rendez-vous','Choisir une allure'],
  coffee:['Choisir une table','Commander ensemble'],
  feel:['Nommer une émotion','Demander du soutien'],
};
const gentle = item => ['a un ritmo suave','a tu ritmo'].includes(item.es);
const phases = [practiceAims.run, ['Faire une pause','Récupération'], ['Après la course','Garder le contact']];
const chapters = {
  run: phases,
  feel:[practiceAims.feel, ['Retrouver son calme','Apaiser le stress'], ['État du moment']],
  coffee:[practiceAims.coffee, ['Donner son avis','Partager'], ['Parler de musique','Se revoir']],
};
function phaseAt(sequence) {
  // The first two exchanges practise both sides of the invitation.
  return sequence === 0 ? 0 : (sequence-1)%phases.length;
}
function supported(pack, aims) {
  return pack.groups.filter(g=>aims.includes(g.aim)).flatMap(g=>
    g.words.map(([,es,key])=>({es,key})).filter(x=>g.aim!=='Choisir une allure' || gentle(x)).map(x=>x.key || x.es));
}
// A batch may contain one symptom, two places and a pace. Prefer an
// exchange with several compatible goals over the first matching card.
export function bestStory(id,cards){
  const pack=packs.find(p=>p.id===id);
  if(!pack)return;
  let count=0,anchor;
  for(const aims of chapters[id]){
    const compatible=aims.map(aim=>supported(pack,[aim]));
    const slots=compatible.filter(list=>cards.some(c=>list.includes(c.es)));
    if(slots.length<=count)continue;
    count=slots.length;
    anchor=cards.find(c=>slots.some(list=>list.includes(c.es)));
  }
  return anchor;
}
export function talkWords(id,{sequence}={}) {
  const pack = packs.find(p=>p.id===id);
  if (!pack) return [];
  const aims = sequence == null ? chapters[id].flat() : chapters[id][id==='run' ? phaseAt(sequence) : sequence%3];
  return supported(pack,aims);
}

// Only credit reviewed surface forms in the learner's accepted utterance.
// Use whole tokens, keep accents and exclude every partner utterance.
const surface = text => ' '+text.toLowerCase().normalize().replace(/[^\p{L}]+/gu,' ').trim()+' ';
const variants = {
  'tus consejos':['tu consejo'],
  sentir:['sentí','sientes'], salir:['salimos'], poder:['puedo','puedes'], pedir:['pides'],
  hacer:['hacemos','hagamos'], necesitar:['necesito','necesitas'], preferir:['prefiero'],
  querer:['quiero'], parar:['paremos'], descansar:['descansemos'], buscar:['busco'],
};
// Use the reviewed article-free form only inside the matching feeling frame.
const feelingForms=new Map(packs.find(p=>p.id==='feel').groups
  .find(g=>g.aim==='Nommer une émotion').words.map(([,form,key])=>[key,form]));
function evidence(pack,option) {
  const lines = [option.es,...(option.alternatives || [])].map(surface);
  const hits = [];
  for (const {es} of pack.items) {
    const forms = [es,...(variants[es] || [])];
    if (pack.id==='feel' && feelingForms.has(es) && lines[0].includes(' sentí ')) forms.push(feelingForms.get(es));
    if (lines.every(text=>forms.some(form=>text.includes(surface(form))))) hits.push(es);
  }
  return hits;
}

// The generator pauses on the actual question. Looking up help or rejecting
// a transcript cannot draw a new slot or commit a proposed change.
export function createExchange(id,{random=Math.random,initiator=true,focus='',batch=[],profile={},level,sequence=0}={}) {
  const pack = packs.find(p=>p.id===id);
  if (!pack) throw new RangeError('Thème inconnu');
  const advanced = level===2 || level===3 || level===0;
  const regional = level!=null && (sequence%2===0 || level===3);
  function respond(local,phrase) {
    if (!advanced || !regional) return phrase;
    const option = withExpression(local,phrase);
    // Acceptance alone commits to the plan. A positive reaction alone does not.
    if (local===accept) option.alternatives.push(local.es,local.neutral);
    return option;
  }
  const pick = list => list[Math.floor(random()*list.length)];
  const rest = (list,first) => list.filter(x=>x!==first);
  const slots = aim => pack.groups.find(g=>g.aim===aim).words.map(([fr,es,key])=>({es,fr,key}));
  const focused = item => item.es===focus || item.key===focus;
  // Keep the anchor, then prefer other recalled senses in compatible slots.
  // The caller supplies only reviewed cards from this exact topic.
  const practiced = new Set(batch.map(c=>c.es));
  const prefer = list => list.find(focused) || list.find(x=>practiced.has(x.key || x.es)) || pick(list);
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
      // Only a constrained intention has a target to revisit. Never infer a
      // missed concept from a partner line or an open decision.
      const targets=evidence(pack,{es:options[i].es});
      turn.targets=targets.filter(es=>pack.items.find(item=>item.es===es)?.pos!=='Verbe');
    }
    return turn;
  }

  // The partner misheard a previously agreed detail. Keep the correction
  // grounded in what the learner actually selected in this conversation.
  function* clarify(prompt,right,wrong) {
    if (level !== 3 && !(level===0 && sequence%2===1)) return;
    const clarifyLine = x=>line('No, dije '+x.es+'.','Non, j’ai dit « '+x.fr+' ».','Dije '+x.es+'.');
    yield ask('Clarifier un détail',prompt,'Corrige le malentendu en reprenant ton choix.',
      [clarifyLine(right),clarifyLine(wrong)],grammar('decir',0,'pret'),0);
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
        '¿Te animas a correr '+d.es+'?', '¿Quieres salir a correr '+d.es+'?')),grammar('salir'));
      return first[choice];
    }
    const proposed = invite(offered);
    const answer = yield ask(aim,greet(proposed.es,proposed.fr),'Accepte ou décline la date proposée.',[
      id==='feel' && initiator
        ? respond(accept,line('Sí, me queda bien.','Oui, ça me convient.','Sí, puedo.'))
        : line('Sí, me queda bien.','Oui, ça me convient.','¡De una!','Sí, puedo.'),
      line('Ese día no puedo.','Ce jour-là, je ne peux pas.','No puedo '+offered.es+'.'),
    ],grammar('poder',0));
    if (answer===0) return offered;
    const index = yield ask('Changer de jour',datePrompt,'Propose une autre date.',other.map(proposeDay),grammar('ver'));
    return other[index];
  }

  function* running() {
    let day = yield* plan('Proposer une sortie','Salimos a correr','On va courir',initiator);
    const easy = slots('Choisir une allure').filter(gentle);
    // Offer a concrete pace when the partner explicitly requests one.
    const pace = prefer([...easy,line('a seis minutos por kilómetro','à six minutes au kilomètre')]);
    const pacePrompt = pace.es==='a seis minutos por kilómetro'
      ? line('Esta vez quiero hacer cada kilómetro en seis minutos. ¿Te parece?',
        'Cette fois, je veux faire chaque kilomètre en six minutes. Ça te va ?')
      : line('Pero estoy cansada. ¿Podemos ir más despacio?',
      'Mais je suis fatiguée. On peut ralentir un peu ?');
    const paceLine = regional ? withExpression(accept,pacePrompt)
      : line('¡Listo! '+pacePrompt.es,'Ça marche ! '+pacePrompt.fr);
    yield ask('Adapter l’allure',paceLine,'Propose de courir '+pace.fr+'.',[
      line('Claro, vamos '+pace.es+'.','Bien sûr, on y va '+pace.fr+'.','Vamos '+pace.es+'.','¿Corremos '+pace.es+'?'),
      line('Prefiero ir más rápido.','Je préfère aller plus vite.'),
      line('Mejor no salgamos.','Mieux vaut ne pas sortir.'),
    ],grammar('ir'),0);

    const places = [...slots('Rendez-vous'),line('junto al río','au bord de la rivière'),line('en la entrada del parque','à l’entrée du parc')];
    const first = prefer(places);
    const second = prefer(rest(places,first));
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
        respond(accept,line('Sí, así está bien.','Oui, c’est bon comme ça.','Sí, perfecto.')),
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

  function* during() {
    const problems = slots('Faire une pause');
    // The outing returns once every three chapters. Cycle its reason even
    // after reopening a session, unless Mix requested a specific meaning.
    const first = problems.findIndex(x=>x.es==='me duele la rodilla');
    const visit = Math.floor(sequence / chapters.run.length);
    const pain = problems.find(focused) || problems[(Math.max(0,first)+visit)%problems.length];
    const other = pick(rest(problems,pain));
    const symptom = x => line('Paremos un momento, '+x.es+'.','Arrêtons-nous un instant, '+x.fr+'.',
      'Necesito parar, '+x.es+'.');
    yield ask('Signaler une gêne',initiator ? undefined : greet('¿Todo bien? ¿Qué pasa?', 'Ça va ? Qu’est-ce qui se passe ?'),
      'Pendant la course, demande une pause pour cette raison · '+pain.fr+'.',
      [symptom(pain),symptom(other)],undefined,0);

    const recovery = slots('Récupération');
    const action = prefer(recovery);
    const opening = pain.es==='tengo sed'
      ? line('Tengo agua. ¿Qué prefieres hacer después de la pausa?', 'J’ai de l’eau. Tu préfères faire quoi après la pause ?')
      : line('Descansemos aquí. ¿Qué prefieres hacer después?', 'Reposons-nous ici. Tu préfères faire quoi après ?');
    const choices=[action,pick(rest(recovery,action))];
    const response=yield ask('Adapter la sortie',regional ? withExpression(accept,opening) : opening,
      'Dis ce que tu préfères faire maintenant.',choices.map(x=>
        line('Prefiero '+x.es+'.','Je préfère '+x.fr+'.','Mejor vamos a '+x.es+'.')),grammar('preferir',0));
    // Negotiate a future outing. A sore knee never leads to a request to keep running.
    const limits = [line('dos kilómetros','deux kilomètres'),line('la mitad del recorrido','la moitié du parcours')];
    const solution = {
      caminar:line('Caminemos.', 'Marchons.'),
      descansar:line('Descansemos aquí.', 'Reposons-nous ici.'),
      parar:line('Paremos aquí.', 'Arrêtons-nous ici.'),
      desacelerar:line('Bueno, sin afán.', 'D’accord, sans se presser.'),
    }[choices[response].es];
    const adjustment = yield ask('Réduire la distance',
      line(solution.es+' La próxima vez, ¿repetimos los seis kilómetros?',solution.fr+' La prochaine fois, on refait les six kilomètres ?'),
      'Propose une sortie plus courte.',limits.map(x=>line('¿Y si hacemos solo '+x.es+'?',
        'Et si on faisait seulement '+x.fr+' ?', 'Hagamos solo '+x.es+'.')),grammar('hacer'));
    const distance = limits[adjustment];
    yield* clarify(line('¿Dijiste seis kilómetros?', 'Tu as dit six kilomètres ?'),
      distance,limits[1-adjustment]);
    const confirmPlan = yield ask('Confirmer ou attendre',
      line('Entonces, '+distance.es+' la próxima vez. ¿Te parece?', 'Alors, '+distance.fr+' la prochaine fois. Ça te va ?'),
      'Accepte le nouveau plan ou attends de voir comment tu te sens.',[
        respond(accept,line('Me parece bien.','Ça me va.','Sí, me parece bien.')),
        line('Prefiero decidir mañana.', 'Je préfère décider demain.'),
      ],grammar('preferir',0));
    if (confirmPlan) return line('Claro, mañana hablamos.', 'Bien sûr, on en parle demain.');
    return line('Listo, la próxima vez hacemos '+distance.es+'.', 'Ça marche, la prochaine fois, on fait '+distance.fr+'.');
  }

  function* after() {
    const stats = slots('Après la course');
    const first = prefer(stats);
    const pair = [first,pick(rest(stats,first))];
    const question = line('Terminamos. ¿Qué quieres comparar?', 'On a fini. Qu’est-ce que tu veux comparer ?');
    const selected = yield ask('Comparer les résultats',initiator ? undefined : question,
      'Après la course, propose de comparer vos résultats.',
      pair.map(x=>line('¿Comparamos '+x.es+'?', 'On compare '+x.fr+' ?', '¿Podemos comparar '+x.es+'?')));
    const stat = pair[selected];
    yield* clarify(line('Perdón, ¿dijiste '+pair[1-selected].es+'?', 'Pardon, tu as dit « '+pair[1-selected].fr+' » ?'),
      stat,pair[1-selected]);
    const result = line('Mi reloj no muestra '+stat.es+'. ¿Me muestras el tuyo?',
      'Ma montre n’affiche pas '+stat.fr+'. Tu me montres la tienne ?');
    const channel = yield ask('Partager les données',result,'Montre ta montre ou propose une photo.',[
      line('Sí, mira mi reloj.', 'Oui, regarde ma montre.'),
      line('Mejor te mando una foto.', 'Je préfère t’envoyer une photo.'),
    ]);
    const contact = slots('Garder le contact');
    const where = prefer(contact);
    // A leaderboard can help identify a runner but is not a messaging service.
    const contactLine = channel ? line('Mándamela más tarde. ¿Dónde te busco?',
      'Envoie-la-moi plus tard. Où est-ce que je te cherche ?')
      : line('Quiero comparar los resultados. ¿Dónde te busco?', 'Je veux comparer les résultats. Où est-ce que je te cherche ?');
    const target = line('Búscame '+where.es+'.', 'Cherche-moi '+where.fr+'.',
      'Me encuentras '+where.es+'.');
    yield ask('Se retrouver après la course',regional ? withExpression(accept,contactLine) : contactLine,
      'Dis où te trouver · '+where.fr+'.',[target,
        line('Mejor te llamo mañana.','Je préfère t’appeler demain.')],undefined,0);
    const ranked=where.es==='en la clasificación';
    const followUp=ranked
      ? line('Ya vi tu nombre. ¿Me pasas tu número para avisarte de la próxima carrera?',
        'J’ai vu ton nom. Tu me donnes ton numéro pour que je te prévienne de la prochaine course ?')
      : line('Ya te encontré. ¿Te escribo para la próxima carrera?',
        'Je t’ai trouvé. Je t’écris pour la prochaine course ?');
    const connect = yield ask('Garder le contact',followUp,
      'Accepte ou propose de vous revoir au parc.',[
        respond(accept,ranked ? line('Sí, te lo paso.', 'Oui, je te le donne.','Sí, claro.')
          : line('Sí, escríbeme.', 'Oui, écris-moi.','Sí, gracias.')),
        line('Mejor nos vemos en el parque.', 'Retrouvons-nous plutôt au parc.'),
      ],grammar('ver'));
    return connect ? line('Bueno, nos vemos en el parque.', 'D’accord, on se voit au parc.')
      : line('¡Listo! Te aviso cuando sepa la fecha.', 'Ça marche ! Je te préviens dès que je connais la date.');
  }

  function* coffee() {
    const reaction = sequence%4>=2 ? cool : react;
    const seats = slots('Choisir une table');
    const first = prefer(seats);
    const options = [first,pick(rest(seats,first))];
    const selected = yield ask('Choisir une table',initiator ? undefined : greet('¿Dónde nos sentamos?', 'Où est-ce qu’on s’assoit ?'),
      'Au café, propose un endroit pour vous asseoir.',options.map(s=>line('¿Nos sentamos '+s.es+'?', 'On s’assoit '+s.fr+' ?')));
    const seat = options[selected];
    const drinks = slots('Commander ensemble');
    const drink = prefer(drinks);
    const other = pick(rest(drinks,drink));
    const table = line('Hay una mesa '+seat.es+'. ¿Qué te pido?', 'Il y a une table '+seat.fr+'. Je te commande quoi ?');
    yield ask('Commander ensemble',regional ? withExpression(reaction,table) : table,
      'Demande '+drink.fr+'.',[
        line('¿Me pides '+drink.es+'?', 'Tu me commandes '+drink.fr+' ?',drink.es+', por favor.'),
        line('¿Me pides '+other.es+'?', 'Tu me commandes '+other.fr+' ?'),
      ],grammar('pedir',1),0);
    yield* clarify(line('Perdón, ¿querías '+other.es+'?', 'Pardon, tu voulais '+other.fr+' ?'),drink,other);
    const food = prefer(slots('Partager'));
    const share = yield ask('Partager ou refuser',line('¿Compartimos '+food.es+'?', 'On partage '+food.fr+' ?'),
      'Accepte ou refuse poliment.',[
        line('Sí, compartamos.','Oui, partageons.','Sí, gracias.'),
        line('No, gracias. Solo quiero la bebida.', 'Non merci. Je veux juste la boisson.','No, gracias.'),
      ],grammar('querer',0));
    const next = prefer(slots('Parler de ses projets'));
    const invitation = line('Después del café, ¿te gustaría '+next.es+'?', inFrench('Après le café, ça te dirait de @ ?',next.fr));
    const when = yield ask('Proposer la suite',invitation,'Accepte, reporte à demain ou décline.',[
      respond(reaction,line('Sí, vamos después del café.', 'Oui, allons-y après le café.','Sí, vamos.')),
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
    const greeting = greet('¿Qué sentiste al escuchar la noticia?', 'Qu’as-tu ressenti en apprenant la nouvelle ?');
    const mood = choices[yield ask('Raconter une émotion',initiator ? undefined :
      regional ? withExpression(hello,greeting) : greeting,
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
    const needPrompt = talk
      ? line('Hablamos después. ¿Qué necesitas por ahora?', 'On en parlera plus tard. De quoi as-tu besoin pour le moment ?')
      : line('¿Qué necesitas?', 'De quoi as-tu besoin ?');
    const support = x=>line('Solo necesito '+x.es+'.',inFrench('J’ai juste besoin de @.',x.fr),
      'Necesito '+x.es+'.','Lo que necesito '+(x.es==='tus consejos'?'son ':'es ')+x.es+'.','Ahora mismo necesito '+x.es+'.',
      'Necesito '+x.es+', por favor.',...(x.es==='tus consejos'
        ? ['Me vendrían bien tus consejos.', '¿Me das tus consejos?', 'Quisiera escuchar tus consejos.',
           'Necesito tu consejo.', 'Solo necesito tu consejo.', '¿Me das tu consejo?', 'Me gustaría escuchar tus consejos.'] : []));
    yield ask('Demander du soutien',regional && initiator ? withExpression(accept,needPrompt) : needPrompt,
      'Exprime ton besoin · '+need.fr+'.',[support(need),support(other)],grammar('necesitar',0),0);
    yield* clarify(line('Perdón, no te escuché bien. ¿Dijiste «'+other.es+'»?',
      'Pardon, j’ai mal entendu. Tu as dit « '+other.fr+' » ?'),need,other);
    if (talk===0) {
      const supportReply={
        'un abrazo':line('Ven, te doy un abrazo.', 'Viens, je te fais un câlin.'),
        'un poco de calma':line('Claro, aquí no hay afán.', 'Bien sûr, on a tout le temps.'),
        'tus consejos':line('Claro, pensemos juntos en lo que puedes hacer.', 'Bien sûr, réfléchissons ensemble à ce que tu peux faire.'),
      }[need.es] || line('Cuenta conmigo.', 'Compte sur moi.');
      const askBack = yield ask('Prendre des nouvelles',supportReply,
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

  function pair(aim) {
    const pool=slots(aim);
    const first=prefer(pool);
    return [first,pick(rest(pool,first))];
  }

  function* stress() {
    const causes=pair('Retrouver son calme');
    const issue=causes[yield ask('Parler de ses difficultés',initiator ? undefined :
      greet('¿Qué te cuesta manejar estos días?', 'Qu’est-ce qui est difficile à gérer ces jours-ci ?'),
      'Dis ce que tu as du mal à gérer.',causes.map(x=>line('Me cuesta manejar '+x.es+'.',
        'J’ai du mal à gérer '+x.fr+'.','Me cuesta mucho manejar '+x.es+'.')))];
    const relief=pair('Apaiser le stress');
    const answer=x=>line('Me ayuda '+x.es+'.',inFrench('Ça m’aide de @.',x.fr),'Para relajarme prefiero '+x.es+'.');
    const reply = issue.es==='el cansancio'
      ? line('¿Y qué te ayuda a descansar?', 'Et qu’est-ce qui t’aide à te reposer ?')
      : line('¿Qué te ayuda en esos momentos?', 'Qu’est-ce qui t’aide dans ces moments-là ?');
    yield ask('Se détendre',reply,'Explique ce qui t’aide · '+relief[0].fr+'.',relief.map(answer),undefined,0);
    const together=yield ask('Accepter une présence',line('¿Quieres que me quede contigo?', 'Tu veux que je reste avec toi ?'),
      'Accepte ou demande un moment pour toi.',[
        line('Sí, quédate un rato.', 'Oui, reste un moment.', 'Sí, por favor.'),
        line('Necesito un poco de calma.', 'J’ai besoin d’un peu de calme.', 'Prefiero estar a solas.'),
      ]);
    return together ? line('Claro. Escríbeme cuando quieras.', 'Bien sûr. Écris-moi quand tu veux.')
      : line('Aquí estoy. No hay afán.', 'Je suis là. On a le temps.');
  }

  function* family() {
    const moods=pair('État du moment');
    const mood=moods[yield ask('Donner des nouvelles',initiator ? undefined :
      greet('¿Cómo está tu hermana hoy?', 'Comment va ta sœur aujourd’hui ?'),
      'Décris l’état de ta sœur aujourd’hui.',moods.map(x=>line('Mi hermana está '+x.es+'.',
        'Ma sœur est '+x.fr+'.','Hoy está '+x.es+'.','Mi hermana se siente '+x.es+'.')),grammar('estar',2))];
    const calm=['feliz','tranquila'].includes(mood.es);
    const prompt=calm ? line('¡Qué bueno! ¿La llamamos?', 'Tant mieux ! On l’appelle ?')
      : line('¿La llamamos para ver si necesita algo?', 'On l’appelle pour voir si elle a besoin de quelque chose ?');
    const call=yield ask('Prendre contact',prompt,'Propose un appel ou un message.',[
      line('Sí, llamémosla.', 'Oui, appelons-la.', 'Sí, vamos a llamarla.'),
      line('Prefiero escribirle.', 'Je préfère lui écrire.', 'Mejor le escribimos.'),
    ],grammar('preferir',0));
    const later=yield ask('Choisir le moment',call ? line('¿Le escribimos ahora?', 'On lui écrit maintenant ?')
      : line('¿La llamamos ahora?', 'On l’appelle maintenant ?'),'Dis si tu es disponible.',[
        line('Sí, tengo tiempo.', 'Oui, j’ai le temps.', 'Sí, ahora.'),
        line('Mejor esta noche.', 'Plutôt ce soir.', 'Esta noche.'),
      ],grammar('tener',0));
    return later ? line('Listo, esta noche.', 'D’accord, ce soir.') :
      call ? line('Ya le escribí.', 'Je viens de lui écrire.') : line('Ya estoy marcando.', 'Je compose son numéro.');
  }

  function* tasting() {
    const flavors=pair('Donner son avis');
    const flavor=flavors[yield ask('Goûter le café',initiator ? undefined :
      greet('¿Qué tal el café?', 'Il est comment, le café ?'),'Décris le goût de ton café.',
      flavors.map(x=>line('Este café está muy '+x.es+'.','Ce café est très '+x.fr+'.','Está muy '+x.es+'.')),grammar('estar',2))];
    const change=yield ask('Ajuster sa commande',line('¿Te gusta así de '+flavor.es+'?', 'Tu l’aimes aussi '+flavor.fr+' ?'),
      'Garde ton café ou demande du lait.',[
        line('Sí, así me gusta.', 'Oui, je l’aime comme ça.', 'Así está bien.'),
        line('¿Me traes un poco de leche?', 'Tu m’apportes un peu de lait ?', 'Un poco de leche, por favor.'),
      ]);
    const snacks=pair('Partager');
    const model=x=>line('¿Compartimos '+x.es+'?', 'On partage '+x.fr+' ?', '¿Quieres compartir '+x.es+'?');
    yield ask('Partager un goûter',change ? line('Ya te traigo la leche. ¿Pedimos algo de comer?', 'Je t’apporte le lait. On commande à manger ?')
      : line('¿Pedimos algo de comer?', 'On commande à manger ?'),'Propose de partager '+snacks[0].fr+'.',snacks.map(model),undefined,0);
    return line('¡De una! Voy a pedir '+snacks[0].es+'.', 'Carrément ! Je vais commander '+snacks[0].fr+'.');
  }

  function* music() {
    const styles=pair('Parler de musique');
    const style=styles[yield ask('Parler de musique',initiator ? undefined :
      greet('¿Qué música te gusta?', 'Quelle musique aimes-tu ?'),'Au café, parle de tes goûts musicaux.',
      styles.map(x=>line('Me gusta '+x.es+'.','J’aime '+x.fr+'.','Me encanta '+x.es+'.')))];
    const dates=pair('Se revoir');
    const invite=line('Aquí ponen '+style.es.split(' ')[1]+' a menudo. ¿Cuándo volvemos?',
      'Ici, on passe souvent '+style.fr.replace(/^la /,'de la ').replace(/^le /,'du ')+'. On revient quand ?');
    const date=dates[yield ask('Se revoir',regional ? withExpression(cool,invite) : invite,
      'Propose un moment pour revenir.',dates.map(x=>line('¿Volvemos '+x.es+'?', 'On revient '+x.fr+' ?', '¿Qué tal '+x.es+'?')),grammar('volver'))];
    const more=yield ask('Inviter des amis',line('Perfecto. ¿Invitamos a mis amigos?', 'Parfait. On invite mes amis ?'),
      'Accepte ou propose de rester à deux.',[
        respond(cool,line('Sí, invítalos.', 'Oui, invite-les.', 'Sí, claro.')),
        line('Prefiero que seamos solo dos.', 'Je préfère qu’on reste à deux.', 'Mejor solo tú y yo.'),
      ],grammar('preferir',0));
    return line('Nos vemos '+date.es+'. '+(more?'Solo tú y yo.':'Les aviso.'),
      'On se voit '+date.fr+'. '+(more?'Rien que nous deux.':'Je les préviens.'));
  }

  const focusedPhase=chapters[id].findIndex(aims=>supported(pack,aims).includes(focus));
  const phase=focusedPhase<0 ? (id==='run' ? phaseAt(sequence) : sequence%3) : focusedPhase;
  const scene = {run:[running,during,after],feel:[feelings,stress,family],coffee:[coffee,tasting,music]}[id][phase]();
  return exchangeSequence(scene,{pack,level,focus});
}

// Shared protocol for a branching conversation. Only an allowed decision
// resumes the generator. Scenes without a pack never award pack progress.
export function exchangeSequence(scene,{pack,level,focus}={}) {
  let current = scene.next();
  return {
    get turn() { return current.done ? null : current.value; },
    choose(index,spoken) {
      if (current.done || !Number.isInteger(index)) return null;
      const {options,target} = current.value;
      if (!options[index] || (target != null && target!==index)) return null;
      const option=options[index];
      // Reviewed alternatives can preserve the decision but change the words.
      const used=spoken && replyForms(option).find(s=>surface(s)===surface(spoken));
      const hits=pack ? evidence(pack,used ? {es:used} : option) : [];
      for(const {form,source,also=[]} of option.bindings || []){
        // A contraction is valid only for this slot and this accepted reply.
        const words=surface(used || option.es);
        if([form,...also].some(f=>words.includes(surface(f))) && !hits.includes(source.es))hits.push(source.es);
      }
      current = scene.next(index);
      const result = current.done ? {reply:current.value} : {};
      if (hits.length && (level!=null || hits.includes(focus))) result.hits=hits;
      if (focus && hits.includes(focus)) result.focusHit=true;
      return result;
    },
  };
}
