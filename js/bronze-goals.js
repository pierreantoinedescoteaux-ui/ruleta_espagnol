// Bronze. Being a noun in the right unit is necessary but not sufficient.
// Keep a reviewed bilingual allowlist per role and a stable order for replay.
import { grammar as g, line as l } from './exchange.js';
import { slotTerms, senseFor } from './connections.js';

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
export const bronzeGoals=[
  {pack:pharmacy,scenarios:[directions]},{pack:trail,scenarios:[detour]},{pack:team,scenarios:[project]}
];
