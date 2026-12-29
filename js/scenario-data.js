import {transferBooks} from './transfer-dialogue.js';
import {city} from './transfer-city.js';
import {everyday} from './transfer-everyday.js';
import {outings} from './transfer-outings.js';
import {grammarDecisions} from './grammar-decisions.js';
import {socialDecisions} from './social-decisions.js';
import {cityDecisions} from './city-decisions.js';
import { decisionGoals } from './decisions.js';
import { conversationGoals } from './conversation-goals.js';
import { sharedGoals } from './dialogue-tasks.js';
import { bronzeGoals } from './bronze-goals.js';
import { batches } from './content-batches.js';
import { orderGoals } from './order-goals.js';
import { grammar as g, line as l } from './exchange.js';
import { packs } from './free-data.js';

// Pull from reviewed slots, never an entire grammatical class. Preserve the
// standalone sense key even when an article drops inside a sentence.
const words=(id,aim)=>{
  const pack=packs.find(p=>p.id===id);
  return pack.groups.find(a=>a.aim===aim).words.map(([fr,es,key,gloss])=>{
    const entry={...l(es,fr),key:key||es};
    // A noun used without its article still belongs to one exact bilingual card.
    if(id==='feel' && aim==='Nommer une émotion'){
      entry.source=pack.items.find(c=>c.es===key && c.fr===gloss);
      if(!entry.source)throw Error('Missing feeling sense '+key);
    }
    return entry;
  });
};

const days=[l('el viernes','vendredi'),l('el sábado','samedi'),l('el domingo','dimanche'),l('el lunes','lundi')];
const hours=[l('a las seis','à six heures'),l('a las siete','à sept heures'),
  l('a las ocho','à huit heures'),l('a las nueve','à neuf heures')];

// The grammatical gender of a landmark can differ between languages.
// Keep whole prepositional frames together, including al/del and au/du.
const landmarks=meetingPlaces().map(source=>{
  const {es,fr}=source;
  const de=es.startsWith('el ')?'del '+es.slice(3):'de '+es;
  const a=es.startsWith('el ')?'al '+es.slice(3):'a '+es;
  const du=fr.startsWith('le ')?'du '+fr.slice(3):'de '+fr;
  return {es,fr,source,variants:[l('frente '+a,'devant '+fr),l('cerca '+de,'près '+du),
    l('al lado '+de,'à côté '+du),l('detrás '+de,'derrière '+fr)]};
});
const time={
  prompts:[
    l('¿Te animas a {activity} {day} {hour}?','Ça te dit {activity} {day} {hour} ?'),
    l('¿Tienes tiempo para {activity} {day} {hour}?','Tu as le temps {activity} {day} {hour} ?'),
    l('¿Qué tal si salimos {day} {hour}? Tengo ganas de {activity}.','On sort {day} {hour} ? J’ai envie {activity}.'),
  ],
  cue:'Confirme {hour} ou propose {hour2}.',
  answers:[
    [l('Sí, puedo {hour}.','Oui, je peux {hour}.','Sí, puedo.','Sí.','Listo.','{hour}'),
      l('No puedo a esa hora. ¿Qué tal {hour2}?','Je ne peux pas à cette heure-là. Et {hour2} ?','Mejor {hour2}.','Puedo {hour2}.','{hour2}')],
    [l('Claro, {hour} puedo.','Bien sûr, je peux {hour}.','Puedo {hour}.','Sí.','Sí, puedo.','{hour}'),
      l('Mejor {hour2}.','Plutôt {hour2}.','¿Qué tal {hour2}?','Puedo {hour2}.','{hour2}')],
  ],
  select:{when:['hour','hour2']},grammar:g('poder',0),
  reactions:[l('¡Perfecto!','Parfait !'),l('A esa hora también puedo.','Je peux aussi à cette heure-là.')],
};
const location={
  prompts:[l('¿Dónde quedamos?','Où est-ce qu’on se retrouve ?'),l('¿Dónde nos vemos?','On se voit où ?'),
    l('Nos vemos {when}. ¿En qué lugar?','On se voit {when}. À quel endroit ?')],
  cue:'Donne rendez-vous {place} ou {place2}.',
  answers:['Quedamos','Nos vemos'].map(verb=>['{place}','{place2}'].map(place=>
    l(verb+' '+place+'.','On se retrouve '+place+'.',place,'Quedamos '+place,'Nos vemos '+place,'¿Qué tal '+place+'?'))),
  select:{where:['place','place2'],alternate:['place2','place']},grammar:[g('quedar'),g('ver')],
};
const objection={
  prompts:[
    l('Me queda lejos. ¿Y si nos vemos {alternate}?','C’est loin pour moi. Et si on se voyait {alternate} ?'),
    l('¿No hay mucha gente {where}? Mejor {alternate}, ¿no?','Il n’y a pas trop de monde {where} ? Plutôt {alternate}, non ?'),
  ],
  cue:'Accepte le changement ou défends ton premier choix.',
  answers:[
    [l('De acuerdo, nos vemos {alternate}.','D’accord, on se voit {alternate}.','De acuerdo.','Sí.','Mejor {alternate}.'),
      l('Prefiero quedar {where} porque vivo cerca.','Je préfère qu’on se retrouve {where} parce que j’habite à côté.','Prefiero {where}.')],
    [l('Sí, mejor {alternate}.','Oui, plutôt {alternate}.','Bueno.','Sí.','Mejor {alternate}.'),
      l('Prefiero {where}. Es más fácil para mí.','Je préfère {where}. C’est plus facile pour moi.','Prefiero {where}.')],
  ],
  select:{where:['alternate','where']},grammar:g('preferir',0),
};
const repair={
  prompts:[
    l('Entonces, ¿nos vemos {day2} {when}?','Alors, on se voit {day2} {when} ?'),
    l('Espera, ¿no dijimos {day2}?','Attends, on n’avait pas dit {day2} ?'),
  ],
  cue:'Rectifie le jour convenu.',
  answers:[[
    l('No, dijimos {day}.','Non, on a dit {day}.','No, {day}.','{day}','Dijimos {day}.'),
    l('No, quedamos {day} {when}.','Non, on se retrouve {day} {when}.','{day} {when}','Nos vemos {day} {when}.'),
  ]],grammar:g('decir',3,'pret'),
};

// One metadata record gives two distinct learning objectives. Short plans
// stay short. Negotiation adds a change of place and a repair, not filler.
export function planGoals({pack,activity,detail,titles}) {
  const slots={activity,day:days,hour:hours,place:landmarks,detail:detail.items};
  const preference={
    prompts:detail.prompts,cue:detail.cue,answers:detail.answers,
    grammar:detail.grammar,select:{agreed:['detail','detail2']},
    reactions:[l('Me gusta la idea.','Ça me plaît.'),l('Bueno, como quieras.','D’accord, comme tu veux.')],
  };
  const end=[
    l('¡Listo! Nos vemos {day} {when}, {where}. {summary}','D’accord ! On se voit {day} {when}, {where}. {summary}'),
    l('Perfecto, quedamos {where} {day} {when}. {summary}','Parfait, on se retrouve {where} {day} {when}. {summary}'),
  ].map(pair=>l(pair.es.replace('{summary}',detail.summary.es),pair.fr.replace('{summary}',detail.summary.fr)));
  return {pack,scenarios:[
    {id:pack+'-plan',title:titles[0],level:1,slots,steps:[time,location,preference],end},
    {id:pack+'-adjust',title:titles[1],level:2,slots,steps:[time,location,objection,preference,repair],end},
  ]};
}

const running=planGoals({
  pack:'run',titles:['Prévoir une sortie de course','Négocier le rendez-vous'],
  activity:[l('correr','de courir'),l('trotar','de trottiner'),l('salir a correr','de sortir courir')],
  detail:{
    grammar:g('preferir',0),items:[...words('run','Choisir une allure').filter(w=>w.es!=='a tu ritmo'),
      l('a seis minutos por kilómetro','à six minutes par kilomètre'),
      l('a cinco minutos por kilómetro','à cinq minutes par kilomètre')],
    prompts:[l('Listo, {where}. ¿A qué ritmo corremos?','D’accord, {where}. À quelle allure on court ?'),
      l('Bueno, {where}. ¿Cómo quieres empezar?','Bon, {where}. Comment tu veux commencer ?')],
    cue:'Propose ton allure · {detail} ou {detail2}.',
    answers:['Prefiero correr','Prefiero empezar'].map(verb=>['{detail}','{detail2}'].map(v=>
      l(verb+' '+v+'.',(verb==='Prefiero correr'?'Je préfère courir ':'Je préfère commencer ')+v+'.',v,
        'Prefiero correr '+v,'Prefiero empezar '+v,'¿Corremos '+v+'?','¿Qué tal '+v+'?'))),
    summary:l('Empezamos {agreed}.','On commence {agreed}.'),
  },
});
const coffee=planGoals({
  pack:'coffee',titles:['Prendre un verre','Changer de rendez-vous'],
  activity:[l('tomar algo','de prendre un verre'),l('ir al café','d’aller au café'),l('ir a la terraza','d’aller en terrasse')],
  detail:{
    grammar:[g('preferir',0),g('querer',0)],items:words('coffee','Commander ensemble'),
    prompts:[l('Nos vemos {where}. ¿Qué vas a pedir?','On se retrouve {where}. Tu vas commander quoi ?'),
      l('Entonces, {where}. ¿Qué te gustaría tomar?','Alors, {where}. Qu’est-ce que tu aimerais boire ?')],
    cue:'Choisis ta boisson · {detail} ou {detail2}.',
    answers:['Prefiero','Quiero'].map(verb=>['{detail}','{detail2}'].map(v=>
      l(verb+' '+v+'.',(verb==='Prefiero'?'Je préfère ':'Je veux ')+v+'.',v,'Prefiero '+v,'Quiero '+v,'Voy a pedir '+v))),
    summary:l('Para ti, {agreed}.','Pour toi, {agreed}.'),
  },
});

// A longer goal needs different speech acts. Giving the other person a turn
// to tell their story is part of the task, even on a short-answer route.
running.scenarios.push({
  id:'run-story',title:'Raconter ses débuts',level:3,
  slots:{
    injury:[l('la rodilla','au genou'),l('el pie','au pied'),l('la espalda','au dos')],
    rest:[l('dos días','deux jours'),l('tres días','trois jours'),l('unos días','quelques jours')],
    day:days,since:words('run','Faire connaissance'),habit:words('run','Habitudes'),
    route:words('run','Choisir un itinéraire'),
    reason:[l('estar en forma','être en forme'),l('conocer gente','rencontrer du monde'),
      l('tener más energía','avoir plus d’énergie'),l('pasar tiempo con mis amigos','passer du temps avec mes amis')],
    partner:[l('hace un mes','il y a un mois'),l('hace tres años','il y a trois ans'),
      l('hace seis meses','il y a six mois')],
    distance:[l('dos kilómetros','deux kilomètres'),l('tres kilómetros','trois kilomètres'),
      l('cinco kilómetros','cinq kilomètres'),l('diez kilómetros','dix kilomètres')],
  },
  steps:[
    {
      prompts:[l('¿Desde cuándo corres?','Depuis quand tu cours ?'),
        l('Oye, ¿desde cuándo sales a correr?','Dis, depuis quand tu vas courir ?')],
      cue:'Dis depuis quand tu cours et retourne la question · {since} ou {since2}.',
      answers:['Corro','Salgo a correr'].map(verb=>['{since}','{since2}'].map(v=>
        l(verb+' '+v+'. ¿Y tú?',(verb==='Corro'?'Je cours ':'Je vais courir ')+v+'. Et toi ?',
          'Corro '+v+'. ¿Y tú?','Salgo a correr '+v+'. ¿Y tú?',v+'. ¿Y tú?'))),
      grammar:[g('correr',0),g('salir',0)],
    },
    {
      prompts:[l('Yo empecé {partner} para salir de casa. ¿Por qué empezaste tú?','J’ai commencé {partner} pour sortir de chez moi. Et toi, pourquoi tu as commencé ?'),
        l('Empecé a correr {partner} con mi hermana. ¿Y tú, por qué elegiste correr?','J’ai commencé à courir {partner} avec ma sœur. Et toi, pourquoi avoir choisi la course ?')],
      cue:'Explique ce qui t’a motivé · {reason} ou {reason2}.',
      answers:[['{reason}','{reason2}'].map(v=>l('Empecé a correr para '+v+'.','J’ai commencé à courir pour '+v+'.',
        'Empecé para '+v+'.','Para '+v+'.'))],
      grammar:g('empezar',0,'pret'),
    },
    {
      prompts:[l('¿Y ahora cuándo sales a correr?','Et maintenant, quand vas-tu courir ?'),
        l('¿En qué momento te gusta correr?','À quel moment tu aimes courir ?')],
      cue:'Parle de tes habitudes · {habit} ou {habit2}.',
      answers:[['{habit}','{habit2}'].map(v=>l('Casi siempre salgo a correr '+v+'.','Je vais presque toujours courir '+v+'.',
        'Salgo a correr '+v+'.','Corro '+v+'.',v))],
      grammar:g('salir',0),
    },
    {
      prompts:[l('¿Y por dónde corres?','Et par où tu cours ?'),
        l('¿Tienes un recorrido favorito?','Tu as un parcours préféré ?')],
      cue:'Décris ton trajet et demande le sien · {route} ou {route2}.',
      answers:[['{route}','{route2}'].map(v=>l('Prefiero correr '+v+'. ¿Y tú?','Je préfère courir '+v+'. Et toi ?',
        'Corro '+v+'. ¿Y tú?',v+'. ¿Y tú?'))],
      grammar:g('preferir',0),select:{otherRoute:['route2','route']},
    },
    {
      prompts:[l('Yo corro {otherRoute}. ¿Cómo te fue la última vez?','Moi, je cours {otherRoute}. Comment ça s’est passé la dernière fois ?'),
        l('Me gusta correr {otherRoute}. ¿Qué tal tu última salida?','J’aime courir {otherRoute}. Comment s’est passée ta dernière sortie ?')],
      cue:'Raconte ta dernière sortie · {distance} sans problème ou une pause forcée pour une douleur {injury}.',
      answers:[[
        l('Me fue muy bien. Hice {distance} sin parar.','Ça s’est très bien passé. J’ai fait {distance} sans m’arrêter.','Hice {distance} sin parar.'),
        l('Tuve que parar porque me dolía {injury}.','J’ai dû m’arrêter parce que j’avais mal {injury}.','Me dolía {injury} y tuve que parar.'),
      ]],
      grammar:g('hacer',0,'pret'),
    },
    {branches:[
      {
        prompts:[l('¡Qué bien! ¿Quieres probar otra distancia?','Super ! Tu veux essayer une autre distance ?'),
          l('¡Muy bien! ¿Cuántos kilómetros quieres hacer la próxima vez?','Bravo ! Combien de kilomètres veux-tu faire la prochaine fois ?')],
        cue:'Garde la même distance ou propose {distance2}.',
        answers:[[
          l('Prefiero hacer {distance} otra vez.', 'Je préfère refaire {distance}.','Quiero repetir los {distance}.','{distance}'),
          l('Prefiero probar otra distancia. ¿Hacemos {distance2}?','Je préfère essayer une autre distance. On fait {distance2} ?','¿Hacemos {distance2}?','{distance2}'),
        ]],grammar:g('preferir',0),select:{next:['distance','distance2']},
        reactions:[l('¡Listo! Hacemos {next}.','D’accord ! On fait {next}.'),l('¡Vamos! Probemos con {next}.','Allons-y ! Essayons {next}.')],
      },
      {
        prompts:[l('¡Qué mal! ¿Cómo estás ahora?','Ah mince ! Comment ça va maintenant ?'),
          l('¡Uy! ¿Todavía te duele?','Aïe ! Tu as encore mal ?')],
        cue:'Ça va mieux et tu proposes une marche, ou tu te reposes {rest}.',
        answers:[[
          l('Ya estoy mejor. Prefiero caminar contigo {day}.','Ça va mieux. Je préfère marcher avec toi {day}.','Ya estoy mejor. ¿Caminamos {day}?'),
          l('Todavía me duele. Prefiero descansar {rest}.','J’ai encore mal. Je préfère me reposer {rest}.','Me duele y prefiero descansar.'),
        ]],grammar:g('preferir',0),
        reactions:[l('De acuerdo, caminamos {day}.','D’accord, on marche {day}.'),l('Claro, que descanses.','Bien sûr, repose-toi bien.')],
      },
    ]},
  ],
});

const feelings={pack:'feel',scenarios:[{
  id:'feel-talk',title:'Parler de ses émotions',level:1,
  slots:{
    feeling:words('feel','Nommer une émotion'),support:words('feel','Demander du soutien'),
    activity:words('feel','Apaiser le stress'),event:[...words('feel','Partager une bonne nouvelle').filter(w=>w.es!=='la victoria'),
      l('la conversación','la conversation')],
  },
  steps:[
    {
      prompts:[l('¿Cómo te sentiste después de {event}?','Qu’est-ce que tu as ressenti après {event} ?'),
        l('Cuéntame, ¿qué sentiste después de {event}?','Dis-moi, qu’est-ce que tu as ressenti après {event} ?')],
      cue:'Dis ce que tu as ressenti · {feeling} ou {feeling2}.',
      answers:['Sentí','Al principio sentí'].map(verb=>['{feeling}','{feeling2}'].map(v=>
        l(verb+' '+v+'.',(verb==='Sentí'?'J’ai ressenti ':'Au début, j’ai ressenti ')+v+'.','Sentí '+v+'.','Al principio sentí '+v+'.',v))),
      grammar:g('sentir',0,'pret'),select:{emotion:['feeling','feeling2']},
    },
    {
      prompts:[l('¿Y ahora qué necesitas?','Et maintenant, de quoi as-tu besoin ?'),
        l('Gracias por contármelo. ¿Qué necesitas ahora?','Merci de me l’avoir raconté. De quoi as-tu besoin maintenant ?')],
      cue:'Demande {support} ou {support2}.',
      answers:['Necesito','Solo necesito'].map(verb=>['{support}','{support2}'].map(v=>
        l(verb+' '+v+'.',(verb==='Necesito'?'J’ai besoin de ':'J’ai juste besoin de ')+v+'.','Necesito '+v+'.','Solo necesito '+v+'.',v))),
      grammar:g('necesitar',0),
      reactions:[l('Claro, cuenta conmigo.','Bien sûr, compte sur moi.'),l('Entiendo.','Je comprends.')],
    },
    {
      prompts:[l('¿Qué te hace bien en esos momentos?','Qu’est-ce qui te fait du bien dans ces moments-là ?'),
        l('¿Qué te ayuda cuando sientes {emotion}?','Qu’est-ce qui t’aide quand tu ressens {emotion} ?')],
      cue:'Dis ce que tu préfères faire · {activity} ou {activity2}.',
      answers:[['{activity}','{activity2}'].map(v=>l('Prefiero '+v+'.','Je préfère '+v+'.','Me ayuda '+v+'.',v))],
      grammar:g('preferir',0),
    },
  ],
  end:[l('Gracias por contármelo. Aquí estoy para ti.','Merci de me l’avoir raconté. Je suis là pour toi.'),
    l('Está bien. Tómate tu tiempo.','D’accord. Prends ton temps.')],
}]};


// Shared pattern. Body parts require a context link and a singular subject
// of duele. The modifier agrees with dolor / douleur regardless of the body part.
import { meetingPlaces, slotTerms } from './connections.js';
import { sentenceTerms } from './sentence-terms.js';
const intensity=slotTerms({pos:'Adjectif',category:'Intensité',gender:'m',number:'singular'},sentenceTerms)
  .map(source=>({...l(source.es,source.fr==='léger'?'légère':source.fr),source}));
const painSteps=[
  {
    prompts:[l('¿Dónde te duele?','Où est-ce que tu as mal ?'),
      l('¿Qué te duele?','Qu’est-ce qui te fait mal ?')],
    cue:'Dis que tu as mal {part} ou {part2}.',
    answers:['Me duele','Ahora me duele'].map((verb,i)=>['{part}','{part2}'].map(part=>
      l(verb+' '+part+'.',(i?'Maintenant, j’ai':'J’ai')+' mal '+part+'.','Me duele '+part,part))),
    grammar:g('doler',2),
  },
  {
    prompts:[l('¿Te duele mucho?','Tu as très mal ?'),l('¿Cómo es el dolor?','Comment est la douleur ?')],
    cue:'Décris la douleur, {severity} ou {severity2}.',
    answers:['Es un dolor','El dolor es'].map((verb,i)=>['{severity}','{severity2}'].map(adj=>
      l(verb+' '+adj+'.',(i?'La douleur est':'C’est une douleur')+' '+adj+'.',adj,'Es un dolor '+adj,'El dolor es '+adj))),
    grammar:g('ser',2),
  },
  {
    prompts:[l('¿Hacemos una pausa?','On fait une pause ?'),l('¿Quieres descansar un poco?','Tu veux te reposer un peu ?')],
    cue:'Demande une pause ou propose de rentrer.',
    answers:[
      [l('Sí, quiero descansar.','Oui, je veux me reposer.','Sí.','Quiero descansar.'),l('Quiero volver a casa.','Je veux rentrer chez moi.','Volver a casa.')],
      [l('Prefiero hacer una pausa.','Je préfère faire une pause.','Sí.','Una pausa.'),l('Prefiero volver a casa.','Je préfère rentrer chez moi.','Volver a casa.')],
    ],
    grammar:[g('querer',0),g('preferir',0)],
    reactions:[l('Claro, paramos aquí.','Bien sûr, on s’arrête ici.'),l('Vamos a casa, entonces.','Alors on rentre.')],
  },
];
function pain(pack){
  const part=slotTerms({pos:'Nom',category:'Parties du corps',context:pack,singular:true})
    .map(source=>({...l(source.es,('à '+source.fr).replace(/^à le /,'au ')),source}));
  return {pack,scenarios:[{id:pack+'-pain',title:'Signaler une douleur',level:2,
    slots:{part,severity:intensity},steps:painSteps}]};
}

export const goals=[running,coffee,feelings,pain('run'),pain('theme-18'),
  ...batches.filter(b=>b.pattern==='order').map(b=>orderGoals(b,hours)),...bronzeGoals,...sharedGoals,...conversationGoals,...decisionGoals,...cityDecisions,...socialDecisions,...grammarDecisions,...transferBooks([...city,...everyday,...outings])];
