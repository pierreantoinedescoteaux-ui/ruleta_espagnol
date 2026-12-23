// The French heading is a way to find meanings, never permission to replace a word.
// A child owns its exact bilingual prompts. A sentence needs its own reviewed use.
// These particular reports end with the item, so changing noun gender
// cannot leave a dangling adjective or pronoun with the wrong agreement.
const reportFrames=['J’ai perdu','Je crois avoir perdu','On m’a volé','À moi, on m’a volé'];
export const meaningFamilies={
  voler:{
    flight:{cues:['voler (dans les airs)'],forms:['volar']},
    theft:{cues:['voler (dérober)'],forms:['robar'],uses:[
      [/^On m[’']a volé mon portefeuille sans que je m[’']en rende compte\.?$/iu,
        'me robaron la billetera sin que me diera cuenta','me hurtaron la billetera sin que me diera cuenta']
    ]}
  },
  marcher:{
    foot:{cues:['marcher'],forms:['caminar','andar']},
    function:{cues:['marcher (fonctionner)','fonctionner'],forms:['funcionar']}
  },
  comprendre:{
    understand:{cues:['comprendre'],forms:['entender','comprender']},
    include:{cues:['comprendre (inclure)'],forms:['incluir','comprender']}
  },
  répondre:{reply:{cues:['répondre'],forms:['responder','contestar']}},
  joli:{appearance:{cues:['joli'],forms:['bonito','lindo']}},
  sac:{backpack:{cues:['le sac à dos','le sac à dos (Colombie)'],forms:['el morral','la mochila'],report:true}},
  portefeuille:{wallet:{cues:['le portefeuille','le portefeuille (Colombie)'],forms:['la billetera','la cartera'],report:true}},
  plainte:{file:{cues:['porter plainte'],forms:['poner una denuncia','presentar una denuncia'],uses:[
    [/porter plainte/iu,'poner una denuncia','presentar una denuncia']
  ]}}
};
const prompts=new Map(),reports=new Map(),uses=[];
for(const [parent,children] of Object.entries(meaningFamilies)){
  for(const [child,{cues,forms,report,uses:contexts=[]}] of Object.entries(children)){
    const sense={id:parent+'.'+child,forms};
    for(const fr of cues)for(const es of forms){
      const key=fr+'|'+es;
      if(prompts.has(key))throw Error('Ambiguous meaning '+key);
      prompts.set(key,sense);
    }
    if(report)for(const intro of reportFrames)reports.set(intro+' '+cues[0]+'.',forms);
    uses.push(...contexts);
  }
}
export const senseOf=({es,fr})=>prompts.get(fr+'|'+es)?.id;

// Reviewed constructions, never a global thesaurus. Each group needs a
// French sense cue and complete Spanish spans. One substitution per turn.
export const equivalents=[
  ...uses,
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
  const meaning=prompts.get(fr+'|'+es);
  if(meaning)return meaning.forms.filter(form=>form!==es);
  const items=reports.get(fr);
  if(items){
    const match=es.match(/^((?:Creo que perdí |Perdí |(?:A mí )?me robaron )?)(.+?)(\.?)$/iu);
    if(match && items.includes(match[2]))return items.filter(v=>v!==match[2]).map(v=>match[1]+v+match[3]);
  }
  for(const [sense,...forms] of equivalents){
    if(!sense.test(fr))continue;
    const match=es.match(new RegExp('(?<![\\p{L}\\p{N}])(?:'+forms.join('|')+')(?![\\p{L}\\p{N}])','iu'));
    if(!match)continue;
    const span=match[0],prefix=es.slice(0,match.index),tail=es.slice(match.index+span.length);
    return forms.filter(f=>f!==span.toLowerCase()).map(f=>prefix+
      (span[0]===span[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f)+tail);
  }
  return [];
}
export function replyForms(option){
  const all=[option.es,...(option.alternatives || [])];
  return [...all,...all.flatMap(es=>variants(es,option.fr))];
}
