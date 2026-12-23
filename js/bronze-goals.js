// Bronze. Being a noun in the right unit is necessary but not sufficient.
// Keep a reviewed bilingual allowlist per role and a stable order for replay.
import { grammar as g, line as l } from './exchange.js';
import { slotTerms, senseFor, conceptCards } from './connections.js';
import { synonymGroups } from './phrase-variants.js';

function role(context,category,pairs,pos='Nom'){
  const terms=slotTerms({context,category,pos,...(pos==='Nom'?{singular:true,number:'singular'}:{})});
  return pairs.map(([es,fr])=>{
    const source=terms.find(c=>c.es===es && c.fr===fr);
    if(!source)throw Error('Unresolved Bronze role '+context+' / '+es+' / '+fr);
    if(pos==='Nom'){
      const {article,genders}=senseFor(source);
      if(genders.length!==1 || article!==(genders[0]==='f'?'la':'el'))throw Error('Check agreement for '+es);
    }
    return {...l(es,fr),source,key:es};
  });
}

const pharmacy='theme-32';
const part=role(pharmacy,'Parties du corps',[
  ['la muñeca','le poignet'],['la rodilla','le genou'],['el tobillo','la cheville'],
  ['la garganta','la gorge'],['la mano','la main'],['el codo','le coude']
]);
const since=role(pharmacy,'À la pharmacie',[
  ['desde ayer','depuis hier'],['desde esta mañana','depuis ce matin']
],'Expression');
const service=role(pharmacy,'À la pharmacie',[
  ['el centro de salud','le centre de santé'],['el hospital','l’hôpital']
]);

const directions={
  id:pharmacy+'-directions',title:'Expliquer une douleur et demander une adresse',level:1,
  focusSlot:'part',slots:{part,since,service},
  steps:[
    {
      prompts:[
        l('Buenos días. ¿Qué le duele?','Bonjour. Qu’est-ce qui vous fait mal ?'),
        l('Hola, ¿dónde le duele?','Bonjour, où avez-vous mal ?'),
        l('¿Dónde siente el dolor?','Où ressentez-vous la douleur ?'),
        l('¿Qué parte del cuerpo le duele?','Quelle partie du corps vous fait mal ?'),
        l('Buenas tardes. ¿Qué le pasa?','Bonjour. Qu’est-ce qui vous arrive ?'),
        l('¿En qué parte siente dolor?','Où ressentez-vous la douleur ?'),
        l('¿Dónde le duele exactamente?','Où avez-vous mal exactement ?')
      ],
      cue:'Dis ce qui te fait mal · {part} ou {part2}.',
      answers:['Me duele','Tengo dolor en'].map((verb,i)=>['{part}','{part2}'].map(v=>
        l(verb+' '+v+'.',i?'Ce qui me fait mal, c’est '+v+'.':'C’est '+v+' qui me fait mal.',
          'Me duele '+v,'Tengo dolor en '+v,v))),
      grammar:[g('doler',2),g('tener',0)],select:{pain:['part','part2']}
    },
    {
      prompts:[
        l('¿Desde cuándo le duele {pain}?','Depuis quand est-ce que {pain} vous fait mal ?'),
        l('Entiendo. ¿Cuándo empezó el dolor?','Je comprends. Quand la douleur a-t-elle commencé ?')
      ],
      cue:'Réponds « {since} » ou « {since2} », puis demande où se trouve {service} le plus proche.',
      answers:['Me duele','Tengo este dolor'].map((verb,i)=>['{since}','{since2}'].map(v=>
        l(verb+' '+v+'. ¿Dónde queda {service} más cercano?',(i?'Je ressens cette douleur ':'J’ai mal ')+v+'. Où se trouve {service} le plus proche ?',
          v+'. ¿Dónde queda {service}?',v+'. ¿Dónde está {service} más cercano?',v+'. ¿Dónde está {service}?'))),
      grammar:[g('doler',2),g('tener',0)]
    },
    {
      prompts:[
        l('Mire, {service} queda junto al parque. ¿Algo más?','Alors, {service} se trouve à côté du parc. Autre chose ?'),
        l('Aquí cerca, frente al parque. ¿Necesita más información?','Tout près, en face du parc. Vous avez besoin d’autres renseignements ?')
      ],
      cue:'Demande de répéter ou demande une autre adresse si c’est fermé.',
      answers:[
        [l('¿Me puede repetir la dirección?','Vous pouvez me répéter l’adresse ?','¿Puede repetir la dirección?','¿Puede repetir?'),
          l('Si está cerrado, ¿me puede decir dónde hay otro?','Si c’est fermé, vous pouvez me dire où il y en a un autre ?','¿Y si está cerrado?','¿Dónde hay otro?')],
        [l('¿Puede repetir más despacio, por favor?','Vous pouvez répéter plus lentement, s’il vous plaît ?','¿Me puede repetir la dirección?','¿Puede repetir?'),
          l('¿Me puede dar otra dirección si está cerrado?','Vous pouvez me donner une autre adresse si c’est fermé ?','¿Y si está cerrado?','¿Dónde hay otro?')]
      ],
      grammar:g('poder',2),
      reactions:[l('Claro. En la calle diez, cerca del parque.','Bien sûr. Dans la rue 10, près du parc.'),
        l('Hay otro en la plaza. Está abierto hasta las seis.','Il y en a un autre sur la place. C’est ouvert jusqu’à six heures.')]
    }
  ]
};

const trail='theme-33';
const closures=role(trail,'Randonnée',[
  ['el camino','le chemin'],['el puente','le pont'],['el sendero','le sentier'],
  ['la subida','la montée'],['la bajada','la descente']
]).map(({source,key,es,fr})=>{
  // Agreement is computed separately for each language. The isolated noun
  // stays attached for selection, weighting, and following up a recall batch.
  const esEnding=senseFor(source).genders[0]==='f'?'a':'o';
  const frEnding=fr.startsWith('la ')?'e':'';
  return {...l(es+' está cerrad'+esEnding,fr+' est fermé'+frEnding),source,key};
});
const period=role(trail,'Moments de la journée',[
  ['por la mañana','dans la matinée'],['por la tarde','dans l’après-midi']
],'Expression');
const bypass=role(trail,'Un sentier fermé',[
  ['el pueblo','le village'],['el refugio','le refuge']
]);

const detour={
  id:trail+'-detour',title:'Trouver un détour vers la cascade',level:1,
  focusSlot:'closure',slots:{closure:closures,period,bypass},
  steps:[
    {
      prompts:[
        l('Buenos días. ¿Tiene alguna pregunta sobre la ruta?','Bonjour. Vous avez une question sur l’itinéraire ?'),
        l('¿Va a la cascada? ¿Qué necesita saber?','Vous allez à la cascade ? Que voulez-vous savoir ?'),
        l('Buenos días. ¿En qué le puedo ayudar?','Bonjour. Comment puis-je vous aider ?'),
        l('¿Tiene dudas sobre el camino a la cascada?','Vous avez des doutes sur le chemin de la cascade ?'),
        l('Hay un desvío hoy. ¿Qué quiere saber?','Il y a un détour aujourd’hui. Que voulez-vous savoir ?'),
        l('Aquí tiene el mapa. ¿Alguna pregunta?','Voici la carte. Une question ?'),
        l('¿Busca información sobre la ruta?','Vous cherchez des renseignements sur l’itinéraire ?')
      ],
      cue:'Demande si c’est vrai · {closure} ou {closure2}.',
      answers:['verdad','cierto'].map(word=>['{closure}','{closure2}'].map(v=>
        l('¿Es '+word+' que '+v+'?','C’est vrai que '+v+' ?','¿Es verdad que '+v+'?','¿Es cierto que '+v+'?',v))),
      grammar:g('ser',2),select:{blocked:['closure','closure2']}
    },
    {
      prompts:[
        l('Sí, {blocked}. ¿A qué hora quiere salir?','Oui, {blocked}. À quelle heure voulez-vous partir ?'),
        l('Así es, {blocked}. ¿Cuándo piensa salir?','C’est ça, {blocked}. Quand pensez-vous partir ?')
      ],
      cue:'Choisis ton départ · {period} ou {period2}.',
      answers:['Quiero salir','Voy a salir'].map((verb,i)=>['{period}','{period2}'].map(v=>
        l(verb+' '+v+'.',(i?'Je vais partir ':'Je voudrais partir ')+v+'.','Quiero salir '+v,'Voy a salir '+v,v))),
      grammar:[g('querer',0),g('ir',0)],select:{departure:['period','period2']}
    },
    {
      prompts:[
        l('Para ir a la cascada {departure}, puede pasar por {bypass} o por {bypass2}. ¿Qué prefiere?',
          'Pour aller à la cascade {departure}, vous pouvez passer par {bypass} ou par {bypass2}. Que préférez-vous ?'),
        l('Si sale {departure}, tiene dos opciones. ¿Quiere ir por {bypass} o por {bypass2}?',
          'Si vous partez {departure}, vous avez deux possibilités. Vous voulez passer par {bypass} ou par {bypass2} ?')
      ],
      cue:'Choisis ton détour · {bypass} ou {bypass2}. Demande le temps de marche.',
      answers:['Prefiero pasar por','¿Puedo ir a la cascada por'].map((verb,i)=>['{bypass}','{bypass2}'].map(v=>
        l(verb+' '+v+(i?'?':'.')+' ¿Cuánto tiempo se tarda caminando?',
          (i?'Je peux aller à la cascade en passant par ':'Je préfère passer par ')+v+(i?' ?':'.')+' Ça prend combien de temps à pied ?',
          verb+' '+v+(i?'?':'.')+' ¿Cuánto tiempo se tarda a pie?',
          'Por '+v+'. ¿Cuánto se tarda a pie?','¿Cuánto tiempo se tarda por '+v+'?'))),
      grammar:[g('preferir',0),g('poder',0)],select:{via:['bypass','bypass2']}
    }
  ],
  end:[
    l('Son veinte minutos. En el cruce, siga la señal hacia {via}.','Il faut vingt minutes. Au croisement, suivez le panneau vers {via}.'),
    l('Media hora caminando. Aquí está el desvío por {via}.','Une demi-heure à pied. Voici le détour par {via}.')
  ]
};

const team='theme-56';
const documentPool=role(team,'Projets en équipe',[
  ['la propuesta','la proposition'],['el informe','le rapport'],
  ['la presentación','la présentation'],['el presupuesto','le budget']
]);
const workPeriod=role(team,'Moments de la journée',[
  ['por la mañana','dans la matinée'],['por la tarde','dans l’après-midi']
],'Expression');
const project={
  id:team+'-project',title:'Répartir le travail avant une réunion',level:1,
  focusSlot:'document',slots:{document:documentPool,period:workPeriod},
  steps:[
    {
      prompts:[
        l('Tenemos una reunión el viernes. ¿Qué puedes preparar?','On a une réunion vendredi. Que peux-tu préparer ?'),
        l('¿Qué prefieres preparar para la reunión del lunes?','Que préfères-tu préparer pour la réunion de lundi ?'),
        l('¿Cómo repartimos el trabajo para la reunión?','Comment on se répartit le travail pour la réunion ?'),
        l('Necesito ayuda con la reunión. ¿Qué prefieres hacer?','J’ai besoin d’aide pour la réunion. Que préfères-tu faire ?'),
        l('La reunión es mañana. ¿Qué puedes preparar hoy?','La réunion est demain. Que peux-tu préparer aujourd’hui ?'),
        l('¿Tienes tiempo para preparar algo para la reunión?','Tu as le temps de préparer quelque chose pour la réunion ?'),
        l('¿Qué puedes hacer antes de la reunión del jueves?','Qu’est-ce que tu peux faire avant la réunion de jeudi ?')
      ],
      cue:'Choisis ta tâche · {document} ou {document2}.',
      answers:['Puedo preparar','Prefiero preparar'].map((verb,i)=>['{document}','{document2}'].map(v=>
        l(verb+' '+v+'.',(i?'Je préfère préparer ':'Je peux préparer ')+v+'.',v,'Puedo preparar '+v,'Prefiero preparar '+v))),
      grammar:[g('poder',0),g('preferir',0)],select:{mine:['document','document2'],yours:['document2','document']}
    },
    {
      prompts:[
        l('Yo preparo {yours}. ¿Cuándo puedes hacer {mine}?','Je prépare {yours}. Quand peux-tu faire {mine} ?'),
        l('Entonces yo hago {yours}. ¿Cuándo tienes tiempo para preparar {mine}?','Alors je fais {yours}. Quand as-tu le temps de préparer {mine} ?')
      ],
      cue:'Indique quand tu es disponible · {period} ou {period2}.',
      answers:['Tengo tiempo','Puedo trabajar'].map((verb,i)=>['{period}','{period2}'].map(v=>
        l(verb+' '+v+'.',(i?'Je peux travailler ':'J’ai du temps ')+v+'.',v,'Tengo tiempo '+v,'Puedo trabajar '+v))),
      grammar:[g('tener',0),g('poder',0)],select:{when:['period','period2']}
    },
    {
      prompts:[
        l('Bien, trabajas {when}. ¿Cómo quieres compartir {mine}?','Bien, tu travailles {when}. Comment veux-tu partager {mine} ?'),
        l('Perfecto, {when}. ¿Cómo vas a compartir {mine} con el equipo?','Parfait, {when}. Comment vas-tu partager {mine} avec l’équipe ?')
      ],
      cue:'Propose un envoi par mail ou apporte le document à la réunion.',
      answers:['Quiero','Prefiero'].map((verb,i)=>[
        l(verb+' enviar {mine} por correo electrónico.',(i?'Je préfère':'Je veux')+' envoyer {mine} par mail.','Envío {mine} por correo electrónico.','Por correo electrónico.'),
        l(verb+' llevar {mine} a la reunión.',(i?'Je préfère':'Je veux')+' apporter {mine} à la réunion.','Llevo {mine} a la reunión.','A la reunión.')
      ]),
      grammar:[g('querer',0),g('preferir',0)],
      reactions:[
        l('Gracias, espero tu correo con {mine}.','Merci, j’attends ton mail avec {mine}.'),
        l('De acuerdo, vemos {mine} en la reunión.','D’accord, on regarde {mine} en réunion.')
      ]
    }
  ]
};
// Keep the report type, the chosen item and its last known location through the handoff.
const lost='theme-60';
const lostCategory='Objets perdus et trouvés';
const belongings=role(lost,lostCategory,[
  ['el morral','le sac à dos (Colombie)'],['la billetera','le portefeuille (Colombie)'],
  ['el estuche','l’étui'],['el llavero','le porte-clés']
]).map(v=>({...v,fr:v.fr.replace(' (Colombie)','')}));
const places=role(lost,lostCategory,[
  ['en la sala de espera','dans la salle d’attente'],['en la cafetería','à la cafétéria'],
  ['en el baño','aux toilettes'],['en el avión','dans l’avion']
],'Expression');
// Apply only a reviewed equivalent for this exact meaning. The topic
// slot stays anchored to its original source and never changes its index.
function nounVariant(source,es){
  const {concept}=senseFor(source);
  if(!concept || !Object.values(synonymGroups[concept] || {}).includes(es))return;
  return conceptCards(concept).find(c=>c.es===es && senseFor(c).number==='singular' && senseFor(c).pos==='Nom');
}
function reportWording(other,colour){
  return facts=>{
    for(const key of ['item','item2']){
      const base=facts[key],{concept}=senseFor(base.source);
      const alternative=concept==='backpack'?synonymGroups.backpack.general:
        concept==='wallet'?synonymGroups.wallet.general:null;
      const peer=alternative && nounVariant(base.source,alternative);
      const forms=[base.source,...(peer?[peer]:[])].map(c=>{
        const gender=senseFor(c).genders[0];
        return c.es+(colour?(gender==='f'?' negra':' negro'):'');
      });
      if(other && peer)forms.reverse();
      facts[key]={...base,es:forms[0],fr:base.fr+(colour?' noir':''),otherForms:forms.slice(1)};
    }
  };
}
const report={
  id:lost+'-report',title:'Signaler une perte ou un vol',level:1,focusSlot:'item',
  slots:{item:belongings,place:places},sharedTerms:['item','item2'],
  wordings:[()=>{},reportWording(true,true),reportWording(false,true),reportWording(true,false)],
  steps:[
    {
      prompts:[
        l('Buenos días. ¿En qué le puedo ayudar?','Bonjour. Que puis-je faire pour vous ?'),
        l('Buenas tardes. ¿Qué pasó?','Bonjour. Que s’est-il passé ?'),
        l('¿Perdió algo en el aeropuerto?','Vous avez perdu quelque chose à l’aéroport ?'),
        l('Hola. ¿Qué quiere reportar?','Bonjour. Que souhaitez-vous signaler ?'),
        l('¿Necesita ayuda con su equipaje?','Vous avez besoin d’aide avec vos bagages ?'),
        l('¿Qué le pasó? ¿Necesita ayuda?','Que vous est-il arrivé ? Besoin d’aide ?')
      ],
      cue:'Signale une perte ou dépose plainte pour vol.',
      answers:['Quiero','Necesito'].map((verb,i)=>[
        l(verb+' reportar una pérdida.',(i?'Je dois':'Je veux')+' signaler une perte.',
          'Quiero reportar una pérdida.','Necesito reportar una pérdida.','Perdí algo.'),
        l(verb+' poner una denuncia por robo.',(i?'Je dois':'Je veux')+' porter plainte pour vol.',
          'Quiero poner una denuncia por robo.','Necesito poner una denuncia por robo.','Quiero denunciar un robo.')
      ]),
      grammar:[g('querer',0),g('necesitar',0)]
    },
    {branches:[
      {
        prompts:[l('¿Qué perdió?','Qu’avez-vous perdu ?'),l('Vamos a ver. ¿Qué perdió?','Voyons voir. Qu’avez-vous perdu ?')],
        cue:'Indique ce que tu as perdu · {item} ou {item2}.',
        answers:['Perdí','Creo que perdí'].map((verb,i)=>['{item}','{item2}'].map(v=>
          l(verb+' '+v+'.',(i?'Je crois avoir perdu ':'J’ai perdu ')+v+'.','Perdí '+v,'Creo que perdí '+v,v))),
        select:{thing:['item','item2']},grammar:g('perder',0,'pret'),
        reactions:[0,1].map(()=>l('Vamos a buscar {thing}.','On va chercher {thing}.'))
      },{
        prompts:[l('¿Qué le robaron?','Que vous a-t-on volé ?'),l('Lo siento. ¿Qué le quitaron?','Je suis désolé. Que vous a-t-on pris ?')],
        cue:'Précise ce qu’on t’a volé · {item} ou {item2}.',
        answers:['Me robaron','A mí me robaron'].map((verb,i)=>['{item}','{item2}'].map(v=>
          l(verb+' '+v+'.',(i?'À moi, on m’a volé ':'On m’a volé ')+v+'.','Me robaron '+v,'A mí me robaron '+v,v))),
        select:{thing:['item','item2']},grammar:g('robar',4,'pret'),
        reactions:[0,1].map(()=>l('Anoto que le robaron {thing}.','Je note qu’on vous a volé {thing}.'))
      }
    ]},
    {
      prompts:[l('¿Dónde fue?','C’était où ?'),l('¿Recuerda dónde pasó?','Vous vous souvenez du lieu ?')],
      cue:'Situe l’incident · {place} ou {place2}.',
      answers:['Fue','Creo que fue'].map((verb,i)=>['{place}','{place2}'].map(v=>
        l(verb+' '+v+'.',(i?'Je crois que c’était ':'C’était ')+v+'.','Fue '+v,'Creo que fue '+v,v))),
      select:{where:['place','place2']},grammar:g('ser',2,'pret')
    },
    {
      prompts:[
        l('Entonces fue {where}. ¿Quiere dejar un teléfono o volver mañana?',
          'Donc c’était {where}. Vous voulez laisser un numéro ou revenir demain ?'),
        l('De acuerdo, fue {where}. ¿Cómo podemos seguir en contacto?',
          'D’accord, c’était {where}. Comment pouvons-nous rester en contact ?')
      ],
      cue:'Laisse ton numéro ou propose de revenir demain.',
      answers:['Prefiero','Quiero'].map((verb,i)=>[
        l(verb+' dejar mi número.',(i?'Je veux':'Je préfère')+' laisser mon numéro.','Quiero dejar mi número.','Prefiero dejar mi número.'),
        l(verb+' volver mañana.',(i?'Je veux':'Je préfère')+' revenir demain.','Quiero volver mañana.','Prefiero volver mañana.')
      ]),grammar:[g('preferir',0),g('querer',0)],
      reactions:[
        l('Le llamamos si aparece {thing}.','On vous appelle si on retrouve {thing}.'),
        l('Vuelva mañana y pregunte por {thing} en este mostrador.','Revenez demain à ce comptoir pour demander si on a retrouvé {thing}.')
      ]
    }
  ]
};

// The counteroffer for a pair uses the other time, never the full departure.
const visit='theme-61';
const windows=role(visit,'Visites et réservations',[
  ['por la mañana temprano','tôt le matin'],['antes del almuerzo','avant le déjeuner'],
  ['después del almuerzo','après le déjeuner'],['al final de la tarde','en fin d’après-midi']
],'Expression');
function chooseTime(prompts){
  return {
    prompts,cue:'Choisis un créneau · {time} ou {time2}.',
    answers:['Quiero ir','Prefiero ir'].map((v,i)=>['{time}','{time2}'].map(t=>
      l(v+' '+t+'.',(i?'Je préfère y aller ':'Je veux y aller ')+t+'.',t,'Quiero ir '+t,'Prefiero ir '+t))),
    grammar:[g('querer',0),g('preferir',0)],select:{chosen:['time','time2'],other:['time2','time']}
  };
}
function booking(prompts,time){
  return {
    prompts,cue:'Confirme la visite '+time+' ou demande une autre date.',
    answers:['Quiero','Prefiero'].map((v,i)=>[
      l(v+' confirmar la visita '+time+'.',(i?'Je préfère':'Je veux')+' confirmer la visite '+time+'.',
        'Confirmo la visita '+time+'.','Quiero confirmar la visita '+time+'.','Prefiero confirmar la visita '+time+'.'),
      l(v+' cambiar la fecha.',(i?'Je préfère':'Je veux')+' changer la date.','Quiero cambiar la fecha.','Prefiero cambiar la fecha.')
    ]),grammar:[g('querer',0),g('preferir',0)],
    reactions:[
      l('Listo. Nos vemos '+time+' en el punto de encuentro del museo.','C’est confirmé. On se retrouve '+time+' au point de rendez-vous du musée.'),
      l('Claro. Le envío las fechas disponibles por mensaje.','Bien sûr. Je vous envoie les dates disponibles par message.')
    ]
  };
}
const museum={
  id:visit+'-booking',title:'Réserver une visite au musée',level:1,focusSlot:'time',
  slots:{time:windows},steps:[
    {
      prompts:[
        l('Buenos días. ¿Ya tiene su entrada para el museo?','Bonjour. Vous avez déjà votre billet pour le musée ?'),
        l('¿Ya compró la entrada para la visita guiada?','Vous avez déjà acheté le billet pour la visite guidée ?'),
        l('Buenas tardes. ¿Necesita una entrada?','Bonjour. Vous avez besoin d’un billet ?'),
        l('¿Viene a comprar una entrada o ya tiene una?','Vous venez acheter un billet ou vous en avez déjà un ?'),
        l('¿Tiene la entrada o quiere comprarla aquí?','Vous avez le billet ou vous voulez l’acheter ici ?'),
        l('Hola. ¿Le falta la entrada para la visita?','Bonjour. Il vous manque le billet pour la visite ?')
      ],
      cue:'Achète un billet pour le musée ou précise que tu en as déjà un.',
      answers:['Quiero','Necesito'].map((v,i)=>[
        l(v+' comprar la entrada para el museo.',(i?'Je dois':'Je veux')+' acheter le billet d’entrée pour le musée.',
          'Quiero comprar la entrada para el museo.','Necesito comprar la entrada para el museo.'),
        l('Ya tengo la entrada para la visita.','J’ai déjà mon billet d’entrée pour la visite.','Ya tengo la entrada.')
      ]),grammar:[g('querer',0),g('necesitar',0)]
    },
    {branches:[
      chooseTime([l('La entrada incluye una visita guiada. ¿Cuándo quiere ir?','Le billet comprend une visite guidée. Quand voulez-vous y aller ?'),
        l('Con la entrada puede elegir la hora. ¿Qué horario prefiere?','Avec le billet, vous pouvez choisir l’heure. Quel horaire préférez-vous ?')]),
      chooseTime([l('Perfecto, no tiene que pagar de nuevo. ¿Qué horario prefiere?','Parfait, pas besoin de repayer. Quel horaire préférez-vous ?'),
        l('Muy bien. Con su entrada puede elegir un horario. ¿Cuándo quiere ir?','Très bien. Votre billet vous permet de choisir un horaire. Quand voulez-vous y aller ?')])
    ]},
    {
      prompts:[l('Solo queda un cupo {chosen}. ¿Cuántas personas vienen?','Il ne reste qu’une place {chosen}. Vous venez à combien ?'),
        l('Queda una plaza {chosen}. ¿Viene con alguien?','Il reste une place {chosen}. Vous venez avec quelqu’un ?')],
      cue:'Explique si tu viens seul ou avec une autre personne.',
      answers:[[l('Voy sin compañía.','Je viens seul.','Voy solo.','Voy sola.','Solo yo.'),
        l('Voy con otra persona.','Je viens avec une autre personne.','Somos dos.','Vamos dos.')]],grammar:g('ir',0)
    },
    {branches:[
      booking([l('Hay un cupo para usted {chosen}. ¿Confirmamos?','Il y a une place pour vous {chosen}. On confirme ?')],'{chosen}'),
      booking([l('Para dos personas hay cupos {other}. ¿Les sirve?','Pour deux personnes, il reste des places {other}. Ça vous convient ?')],'{other}')
    ]}
  ]
};

const help='theme-62';
const devices=role(help,'Communication et technologie',[
  ['el celular','le téléphone portable'],['el computador','l’ordinateur']
]);
function deviceQuestion(prompts){
  return {
    prompts,cue:'Indique ton appareil · {device} ou {device2}.',
    answers:['Uso','Estoy usando'].map((v,i)=>['{device}','{device2}'].map(d=>
      l(v+' '+d+'.',(i?'Je suis en train d’utiliser ':'J’utilise ')+d+'.',d,'Uso '+d,'Estoy usando '+d))),
    grammar:[g('usar',0),g('estar',0)],select:{chosen:['device','device2']}
  };
}
// The code must designate Wi-Fi access. A physical key cannot fill the slot.
const wifiCode=role(help,'Connexion et dépannage',[
  ['la contraseña','le mot de passe'],['la clave','le code du Wi-Fi']
]);
function wifiWording(index){
  return facts=>{
    const value=wifiCode[index];
    if(senseFor(value.source).concept!=='password')throw Error('Unreviewed access term');
    facts.code={...value,fr:'le mot de passe'};
  };
}
const repair={
  id:help+'-connection',title:'Rétablir la connexion',level:1,focusSlot:'device',
  slots:{device:devices},wordings:[wifiWording(0),wifiWording(1)],steps:[
    {
      prompts:[
        l('Soporte técnico, buenos días. ¿En qué le puedo ayudar?','Assistance technique, bonjour. Que puis-je faire pour vous ?'),
        l('¿Qué problema tiene con el wifi?','Quel problème avez-vous avec le Wi-Fi ?'),
        l('Hola. ¿Cómo le puedo ayudar con su conexión?','Bonjour. Comment puis-je vous aider avec votre connexion ?'),
        l('Buenas tardes. ¿Tiene problemas con la red?','Bonjour. Vous avez des soucis avec le réseau ?'),
        l('¿Necesita ayuda con {code} o con la señal?','Vous avez besoin d’aide pour le mot de passe ou pour le signal ?'),
        l('Servicio de internet. ¿Qué está pasando?','Service Internet. Que se passe-t-il ?')
      ],
      cue:'Demande à changer le mot de passe ou signale une perte de connexion.',
      answers:['Quiero','Necesito'].map((v,i)=>[
        l(v+' cambiar {code} del wifi.',(i?'Je dois':'Je veux')+' changer le mot de passe du Wi-Fi.',
          'Quiero cambiar la contraseña del wifi.','Necesito cambiar la contraseña del wifi.'),
        l('La conexión se corta cada cinco minutos.','La connexion se coupe toutes les cinq minutes.','Se corta la conexión.','No tengo conexión.')
      ]),grammar:[g('querer',0),g('necesitar',0)]
    },
    {branches:[
      deviceQuestion([l('Le envío un enlace para cambiar {code}. ¿Qué aparato usa?','Je vous envoie un lien pour changer le mot de passe. Quel appareil utilisez-vous ?'),
        l('Vamos a cambiar la clave. ¿Qué aparato tiene a mano?','On va changer le code. Quel appareil avez-vous sous la main ?')]),
      deviceQuestion([l('Vamos a revisar la señal. ¿Qué aparato usa?','On va vérifier le signal. Quel appareil utilisez-vous ?'),
        l('¿En qué aparato se corta la conexión?','Sur quel appareil la connexion se coupe-t-elle ?')])
    ]},
    {
      prompts:[l('Vuelva a conectar {chosen} al wifi. ¿Ya funciona?','Reconnectez {chosen} au Wi-Fi. Ça marche maintenant ?'),
        l('Pruebe el wifi otra vez en {chosen}. ¿Cómo le va?','Essayez à nouveau le Wi-Fi sur {chosen}. Ça donne quoi ?')],
      cue:'Dis si ça marche à présent ou si la panne continue.',
      answers:[[l('Ya funciona.','Ça marche maintenant.','Sí, ya funciona.','Ya tengo conexión.'),
        l('Todavía no funciona.','Ça ne marche toujours pas.','No funciona.','Sigo sin conexión.')]],grammar:g('funcionar',2)
    },
    {branches:[
      {
        prompts:[l('Qué bien. ¿Quiere recibir un resumen por mensaje o por correo?','Tant mieux. Vous voulez recevoir un résumé par message ou par mail ?')],
        cue:'Choisis comment recevoir le résumé.',
        answers:[[l('Prefiero un mensaje.','Je préfère un message.','Por mensaje.'),
          l('Prefiero un correo.','Je préfère un mail.','Por correo.')]],grammar:g('preferir',0),
        reactions:[l('Le envío el resumen por mensaje. ¡Hasta luego!','Je vous envoie le résumé par message. Au revoir !'),
          l('Le envío el resumen por correo. ¡Hasta luego!','Je vous envoie le résumé par mail. Au revoir !')]
      },{
        prompts:[l('Lo siento. ¿Prefiere una llamada o una visita del técnico?','Désolé. Vous préférez un appel ou le passage du technicien ?')],
        cue:'Demande un appel ou une visite du technicien.',
        answers:[[l('Prefiero una llamada.','Je préfère un appel.','Una llamada.'),
          l('Prefiero una visita del técnico.','Je préfère que le technicien passe.','Una visita del técnico.')]],grammar:g('preferir',0),
        reactions:[l('Le llamamos hoy para revisar {chosen}.','On vous rappelle aujourd’hui pour vérifier {chosen}.'),
          l('El técnico va mañana a revisar {chosen}.','Le technicien passera demain pour vérifier {chosen}.')]
      }
    ]}
  ]
};

export const bronzeGoals=[
  {pack:pharmacy,scenarios:[directions]},{pack:trail,scenarios:[detour]},{pack:team,scenarios:[project]},
  {pack:lost,scenarios:[report]},{pack:visit,scenarios:[museum]},{pack:help,scenarios:[repair]}
];
