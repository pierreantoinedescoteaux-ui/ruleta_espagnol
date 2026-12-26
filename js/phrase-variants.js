import {wordAlternatives, sentenceAlternatives} from './accepted-answers.js';

// Each family has stable named members. The same spelling can occur in
// several groups. Never infer a connection by walking through that spelling.
export const synonymGroups={
  flight:{fly:'volar'},
  theft:{steal:'robar',withoutForce:{es:'hurtar',only:'unnoticed'}},
  walking:{walk:'caminar',go:'andar'},
  working:{work:'funcionar'},
  understanding:{understand:'entender',grasp:'comprender'},
  inclusion:{include:'incluir',comprise:'comprender'},
  response:{respond:'responder',answer:'contestar'},
  beauty:{pretty:'bonito',nice:'lindo'},
  backpack:{colombia:'el morral',general:'la mochila'},
  wallet:{colombia:'la billetera',general:'la cartera'},
  complaint:{file:'poner una denuncia',submit:'presentar una denuncia'},
  admission:{entry:'la entrada',colombia:'la boleta',ticket:'el boleto'},
  transport:{bus:'el boleto',fare:'el pasaje'},
  money:{note:'el billete'},
  starter:{dish:'la entrada'},
  visitRoute:{path:'el recorrido',plan:'el itinerario',route:'la ruta'},
  password:{password:'la contraseña',code:'la clave'},
  physicalKey:{key:'la llave'},
  replacement:{replace:'reemplazar',substitute:'sustituir',change:{es:'cambiar',only:'cable'}}
};

// The first level identifies the intended word sense. The explicit group
// link determines what can be said for it. A cue can name a specific member.
export const meaningFamilies={
  voler:{
    flight:{cues:['voler (dans les airs)'],group:'flight'},
    theft:{cues:['voler (dérober)'],group:'theft'}
  },
  marcher:{
    foot:{cues:['marcher'],group:'walking'},
    function:{cues:['marcher (fonctionner)','fonctionner'],group:'working'}
  },
  comprendre:{
    understand:{cues:['comprendre'],group:'understanding'},
    include:{cues:['comprendre (inclure)'],group:'inclusion'}
  },
  répondre:{reply:{cues:['répondre'],group:'response'}},
  joli:{appearance:{cues:['joli'],group:'beauty'}},
  sac:{backpack:{cues:['le sac à dos','le sac à dos (Colombie)'],group:'backpack',report:true}},
  portefeuille:{wallet:{cues:['le portefeuille','le portefeuille (Colombie)'],group:'wallet',report:true}},
  plainte:{file:{cues:['porter plainte'],group:'complaint'}},
  billet:{
    admission:{cues:['le billet d’entrée'],group:'admission'},
    bus:{cues:['le billet de bus'],group:'transport',member:'bus'},
    transport:{cues:['le billet de transport'],group:'transport',member:'fare'},
    money:{cues:['le billet de banque'],group:'money'}
  },
  entrée:{dish:{cues:['l’entrée (premier plat)'],group:'starter'}},
  parcours:{visit:{cues:['le parcours de la visite'],group:'visitRoute',member:'path'}},
  itinéraire:{visit:{cues:['l’itinéraire de la visite'],group:'visitRoute',member:'plan'}},
  code:{wifi:{cues:['le code du Wi-Fi'],group:'password',member:'code'}},
  motDePasse:{account:{cues:['le mot de passe'],group:'password',member:'password'}},
  clé:{physical:{cues:['la clé'],group:'physicalKey'}},
  remplacer:{substitute:{cues:['remplacer'],group:'replacement'}}
};
const formsFor=(group,usage)=>Object.values(synonymGroups[group]).flatMap(member=>
  typeof member==='string'?[member]:member.only===usage?[member.es]:[]);
const prompts=new Map(),reports=new Map();
const reportFrames=['J’ai perdu','Je crois avoir perdu','On m’a volé','À moi, on m’a volé'];
const promptKey=(es,fr)=>JSON.stringify([es,fr]);
for(const [parent,children] of Object.entries(meaningFamilies)){
  for(const [child,{cues,group,member,report}] of Object.entries(children)){
    const forms=formsFor(group),sense={id:parent+'.'+child,group,forms};
    const anchors=member?[synonymGroups[group][member]]:forms;
    for(const fr of cues)for(const es of anchors){
      const key=promptKey(es,fr);
      if(!forms.includes(es) || prompts.has(key))throw Error('Invalid meaning '+key);
      prompts.set(key,sense);
    }
    if(report)for(const intro of reportFrames)reports.set(intro+' '+cues[0]+'.',forms);
  }
}
const meaningOf=({es,fr})=>prompts.get(promptKey(es,fr));
export const senseOf=card=>meaningOf(card)?.id;
export const synonymGroupOf=card=>meaningOf(card)?.group;
// Include every approved alternative in the choice exclusion set. A word
// shared by two sets is never evidence that the sets are interchangeable.
export const answerForms=card=>meaningOf(card)?.forms || variants(card.es,card.fr);

// A complete sentence requires a reviewed bilingual frame. Keep agreement,
// intent and the rest of the sentence fixed, even for the same group.
const frames=new Map();
function frame(group,es,fr,usage,inflect=s=>s){
  const forms=formsFor(group,usage).map(form=>es.replace('@',inflect(form)));
  for(const form of forms)frames.set(promptKey(form,fr),forms);
}
frame('theft','Me @ la billetera sin que me diera cuenta.','On m’a volé mon portefeuille sans que je m’en rende compte.','unnoticed',v=>v.slice(0,-2)+'aron');
frame('replacement','Tengo que @ el cable.','Je dois remplacer le câble.','cable');
frame('visitRoute','Quiero cambiar @ de la visita.','Je veux changer le parcours de la visite.');
frame('admission','¿Dónde compro @ para el museo?','Où acheter le billet d’entrée pour le musée ?');
frame('admission','Ya tengo @ para la visita.','J’ai déjà mon billet d’entrée pour la visite.');
frame('password','Necesito @ del wifi.','J’ai besoin du mot de passe du Wi-Fi.');
frame('password','¿Me puede dar @ del wifi?','Vous pouvez me donner le code du Wi-Fi ?');
// Either lead-in can be a reviewed paraphrase of the same requested action.
for(const es of ['Quiero','Necesito'])for(const fr of ['Je veux','Je dois']){
  frame('admission',es+' comprar @ para el museo.',fr+' acheter le billet d’entrée pour le musée.');
  frame('password',es+' cambiar @ del wifi.',fr+' changer le mot de passe du Wi-Fi.');
}

// Reviewed constructions, never a global thesaurus. Each group needs a
// French sense cue and complete Spanish spans. One substitution per turn.
export const equivalents=[
  [/porter plainte/iu,...formsFor('complaint')],
  [/allure tranquille/iu, 'a paso suave','a un paso suave','a un ritmo suave','a ritmo suave'],
  [/à ton rythme/iu, 'a tu ritmo','a tu paso'],
  [/même allure qu[’']hier/iu, 'al mismo ritmo que ayer','al mismo paso que ayer'],
  [/allure régulière/iu, 'a un ritmo constante','a ritmo constante','a paso constante','a un paso constante'],
  [/gare routière/iu, 'la terminal de transporte','la estación de autobuses'],
  [/arrêt de bus/iu, 'el paradero','la parada de autobús'],
  [/jeune homme/iu, 'el chico','el muchacho'],
  [/place principale/iu, 'la plaza mayor','la plaza principal']
];
export function variants(es,fr){
  if(!es || !fr)return [];
  const key=promptKey(es,fr);
  const forms=prompts.get(key)?.forms || frames.get(key);
  if(forms)return forms.filter(form=>form!==es);
  const standalone=wordAlternatives(es,fr);
  if(standalone.length)return standalone;
  const items=reports.get(fr);
  if(items){
    const match=es.match(/^((?:Creo que perdí |Perdí |(?:A mí )?me robaron )?)(.+?)(\.?)$/iu);
    if(match && items.includes(match[2]))return items.filter(v=>v!==match[2]).map(v=>match[1]+v+match[3]);
  }
  const alternatives=sentenceAlternatives(es,fr);
  for(const [sense,...forms] of equivalents){
    if(!sense.test(fr))continue;
    const match=es.match(new RegExp('(?<![\\p{L}\\p{N}])(?:'+forms.join('|')+')(?![\\p{L}\\p{N}])','iu'));
    if(!match)continue;
    const span=match[0],prefix=es.slice(0,match.index),tail=es.slice(match.index+span.length);
    return forms.filter(f=>f!==span.toLowerCase()).map(f=>prefix+
      (span[0]===span[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f)+tail).concat(alternatives);
  }
  return alternatives;
}
export function replyForms(option){
  const all=[option.es,...(option.alternatives || [])];
  // Multiple frames may name the same spoken form for ONE intent.
  // Deduplicate only inside that intent. Competing choices stay ambiguous.
  const unique=new Map();
  for(const form of [...all,...all.flatMap(es=>variants(es,option.fr))]){
    const key=form.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    if(!unique.has(key))unique.set(key,form);
  }
  return [...unique.values()];
}
